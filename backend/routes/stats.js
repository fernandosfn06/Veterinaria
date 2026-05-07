const express = require('express');
const Patient = require('../models/Patient');
const Consultation = require('../models/Consultation');
const Appointment = require('../models/Appointment');
const auth = require('../middleware/auth');

const router = express.Router();

router.get('/', auth, async (req, res) => {
  try {
    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);
    const todayEnd = new Date();
    todayEnd.setHours(23, 59, 59, 999);

    const [
      totalPatients,
      stablePatients,
      sickPatients,
      criticalPatients,
      treatmentPatients,
      todayAppointments,
      recentConsultations
    ] = await Promise.all([
      Patient.countDocuments(),
      Patient.countDocuments({ status: 'Estable' }),
      Patient.countDocuments({ status: 'Enfermo' }),
      Patient.countDocuments({ status: 'Grave' }),
      Patient.countDocuments({ status: 'En tratamiento' }),
      Appointment.countDocuments({ date: { $gte: todayStart, $lte: todayEnd } }),
      Consultation.find()
        .populate('patient', 'name breed ownerName')
        .sort({ createdAt: -1 })
        .limit(5)
    ]);

    res.json({
      totalPatients,
      stablePatients,
      sickPatients,
      criticalPatients,
      treatmentPatients,
      todayAppointments,
      recentConsultations
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
