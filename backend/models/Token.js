const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const TokenSchema = new Schema({
  clinicId: { type: String, required: true },
  tokenNumber: { type: Number, required: true },
  name: { type: String },
  phone: { type: String },
  status: { type: String, enum: ['waiting', 'called', 'done', 'cancelled'], default: 'waiting' },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Token', TokenSchema);
