const mongoose = require('mongoose');

const vaccineSchema = new mongoose.Schema({
  name: { type: String, required: true },
  date: Date,
  nextDue: Date,
  lot: String
});

const patientSchema = new mongoose.Schema({
  name: { type: String, required: true },
  breed: { type: String, required: true },
  age: { type: Number, required: true },
  weight: Number,
  sex: { type: String, enum: ['Macho', 'Hembra'], required: true },
  color: String,
  microchip: String,
  sterilized: { type: Boolean, default: false },
  bloodType: String,
  ownerName: { type: String, required: true },
  ownerPhone: String,
  ownerEmail: String,
  ownerAddress: String,
  status: {
    type: String,
    enum: ['Estable', 'Enfermo', 'Grave', 'En tratamiento', 'Fallecido'],
    default: 'Estable'
  },
  allergies: String,
  vaccines: [vaccineSchema],
  notes: String
}, { timestamps: true });

module.exports = mongoose.model('Patient', patientSchema);
