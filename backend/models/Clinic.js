const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const ClinicSchema = new Schema({
  clinicId: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  currentToken: { type: Number, default: 0 },
  avgServiceMins: { type: Number, default: 10 }
});

module.exports = mongoose.model('Clinic', ClinicSchema);
