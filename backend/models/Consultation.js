const mongoose = require('mongoose');

const medicationSchema = new mongoose.Schema({
  name: String,
  dose: String,
  frequency: String,
  duration: String
});

const consultationSchema = new mongoose.Schema({
  patient: { type: mongoose.Schema.Types.ObjectId, ref: 'Patient', required: true },
  date: { type: Date, default: Date.now },
  reason: { type: String, required: true },
  symptoms: String,
  diagnosis: String,
  treatment: String,
  medications: [medicationSchema],
  vetName: String,
  weight: Number,
  temperature: Number,
  heartRate: Number,
  respiratoryRate: Number,
  observations: String,
  followUpDate: Date
}, { timestamps: true });

module.exports = mongoose.model('Consultation', consultationSchema);
