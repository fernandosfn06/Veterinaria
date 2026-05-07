const express = require('express');
const Consultation = require('../models/Consultation');
const auth = require('../middleware/auth');

const router = express.Router();

router.get('/patient/:patientId', auth, async (req, res) => {
  try {
    const consultations = await Consultation.find({ patient: req.params.patientId }).sort({ date: -1 });
    res.json(consultations);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.get('/recent', auth, async (req, res) => {
  try {
    const consultations = await Consultation.find()
      .populate('patient', 'name breed ownerName')
      .sort({ createdAt: -1 })
      .limit(10);
    res.json(consultations);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.get('/:id', auth, async (req, res) => {
  try {
    const c = await Consultation.findById(req.params.id).populate('patient');
    if (!c) return res.status(404).json({ message: 'Consulta no encontrada' });
    res.json(c);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post('/', auth, async (req, res) => {
  try {
    const consultation = new Consultation(req.body);
    await consultation.save();
    res.status(201).json(consultation);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

router.put('/:id', auth, async (req, res) => {
  try {
    const c = await Consultation.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!c) return res.status(404).json({ message: 'Consulta no encontrada' });
    res.json(c);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

router.delete('/:id', auth, async (req, res) => {
  try {
    await Consultation.findByIdAndDelete(req.params.id);
    res.json({ message: 'Consulta eliminada' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
