require('dotenv').config();
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const Token = require('./models/Token');
const Clinic = require('./models/Clinic');
const twilio = require('twilio');
const twilioClient = twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN);
const TWILIO_WHATSAPP_NUMBER = process.env.TWILIO_WHATSAPP_NUMBER;
const app = express();
const PORT = process.env.PORT || 5000;
const MessagingResponse = twilio.twiml.MessagingResponse;

// Middleware
app.use(cors());

// To parse JSON bodies (API clients)
app.use(express.json());

// To parse URL-encoded bodies (Twilio webhook sends URL-encoded)
app.use(express.urlencoded({ extended: false }));

// Test route — check if server runs
app.get('/', (req, res) => {
  res.send('QueueAway backend running!');
});

// Connect to MongoDB
mongoose.connect(process.env.MONGODB_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
.then(() => {
  console.log('MongoDB connected');
  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
})
.catch(err => {
  console.error('MongoDB connection error:', err);
});

// API: Get queue tokens for a clinic
app.get('/clinic/:clinicId/queue', async (req, res) => {
  try {
    const clinicId = req.params.clinicId;
    const tokens = await Token.find({ clinicId, status: 'waiting' }).sort({ createdAt: 1 });
    res.json(tokens);
  } catch (error) {
    console.error('Error fetching queue:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// API: Create a new token via standard JSON API (e.g., postman, frontend)
app.post('/api/book', async (req, res) => {
  try {
    const { clinicId, name, phone } = req.body;
    if (!clinicId || !name || !phone) {
      return res.status(400).json({ message: 'clinicId, name, and phone are required' });
    }

    const tokenCount = await Token.countDocuments({ clinicId });
    const tokenNumber = tokenCount + 1;

    const newToken = new Token({ clinicId, tokenNumber, name, phone, status: 'waiting' });
    await newToken.save();

    res.json({ message: `Token booked successfully! Your token number is ${tokenNumber}`, token: newToken });
  } catch (error) {
    console.error('Error booking token:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// API: Call next token for clinic (advance queue)
app.post('/clinic/:clinicId/next', async (req, res) => {
  try {
    const { clinicId } = req.params;

    let clinic = await Clinic.findOne({ clinicId });
    if (!clinic) {
      clinic = new Clinic({ clinicId, name: clinicId, currentToken: 0 });
      await clinic.save();
    }

    const nextTokenNumber = (clinic.currentToken || 0) + 1;

    const tokenToCall = await Token.findOneAndUpdate(
      { clinicId, tokenNumber: nextTokenNumber, status: 'waiting' },
      { status: 'called' },
      { new: true }
    );

    if (!tokenToCall) {
      return res.status(404).json({ message: 'No next token to call' });
    }

    clinic.currentToken = nextTokenNumber;
    await clinic.save();

    res.json({ message: `Called token number ${nextTokenNumber}`, token: tokenToCall });
  } catch (error) {
    console.error('Error calling next token:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// webhook: Twilio WhatsApp incoming messages
app.post('/webhook/whatsapp', async (req, res) => {
  const twiml = new MessagingResponse();
  try {
    const incomingMsg = req.body.Body ? req.body.Body.trim() : '';
    const fromNumber = req.body.From || '';

    // parse message like "book John Doe 9876543210"
    const [command, ...rest] = incomingMsg.split(' ');
    if (command.toLowerCase() === 'book') {
      let name = 'Unknown';
      let phone = fromNumber;

      if (rest.length >= 2) {
        // Last word assumed phone, rest combined as name
        phone = rest[rest.length - 1];
        name = rest.slice(0, rest.length -1).join(' ');
      }

      const clinicId = 'clinic123';
      const tokenCount = await Token.countDocuments({ clinicId });
      const tokenNumber = tokenCount + 1;

      const newToken = new Token({
        clinicId,
        tokenNumber,
        name,
        phone,
        status: 'waiting',
      });
      await newToken.save();

      twiml.message(`Thanks ${name}! Your token is ${tokenNumber}. Please wait for your turn.`);
    } else {
      twiml.message("Send 'book YourName YourPhoneNumber' to join the queue.");
    }
  } catch (error) {
    console.error('WhatsApp webhook error:', error);
    twiml.message('Sorry, something went wrong.');
  }

  res.writeHead(200, { 'Content-Type': 'text/xml' });
  res.end(twiml.toString());
});
// app.post('/webhook/whatsapp', (req, res) => {
//   console.log("Minimal webhook received:", req.body);
//   const twiml = new MessagingResponse();
//   twiml.message("This is a test reply.");
//   res.writeHead(200, { 'Content-Type': 'text/xml' });
//   res.end(twiml.toString());
// });
app.post('/clinic/:clinicId/next', async (req, res) => {
  try {
    const { clinicId } = req.params;

    // Find or create clinic document
    let clinic = await Clinic.findOne({ clinicId });
    if (!clinic) {
      clinic = new Clinic({ clinicId, name: clinicId, currentToken: 0 });
      await clinic.save();
    }

    const nextTokenNumber = (clinic.currentToken || 0) + 1;

    // Find next patient token
    const tokenToCall = await Token.findOneAndUpdate(
      { clinicId, tokenNumber: nextTokenNumber, status: 'waiting' },
      { status: 'called' },
      { new: true }
    );

    if (!tokenToCall) {
      return res.status(404).json({ message: 'No next token to call' });
    }

    clinic.currentToken = nextTokenNumber;
    await clinic.save();

    // Make sure phone starts with whatsapp:
    let toNumber = tokenToCall.phone.startsWith('whatsapp:')
      ? tokenToCall.phone
      : `whatsapp:${tokenToCall.phone}`;

    // Send WhatsApp message to patient
    await twilioClient.messages.create({
      from: TWILIO_WHATSAPP_NUMBER,
      to: toNumber,
      body: `Hello ${tokenToCall.name || 'Patient'}, it is your turn now! Please proceed to the counter.`,
    });

    res.json({ message: `Called token number ${nextTokenNumber}`, token: tokenToCall });
  } catch (error) {
    console.error('Error calling next token:', error);
    res.status(500).json({ message: 'Server error' });
  }
});
