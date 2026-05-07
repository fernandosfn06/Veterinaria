const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const User = require('./models/User');
const Patient = require('./models/Patient');
const Appointment = require('./models/Appointment');
const Consultation = require('./models/Consultation');

const today = new Date();
const d = (offsetDays, hour = 9, min = 0) => {
  const dt = new Date(today);
  dt.setDate(dt.getDate() + offsetDays);
  dt.setHours(hour, min, 0, 0);
  return dt;
};

const seed = async () => {
  // ── Users ──────────────────────────────────────────────────────────────────
  const adminExists = await User.findOne({ username: 'admin' });
  if (!adminExists) {
    const hash = await bcrypt.hash('veterinaria2024', 10);
    await User.create({
      username: 'admin',
      password: hash,
      name: 'Dr. Administrador',
      role: 'admin',
    });
    console.log('✓ Usuario admin creado  →  admin / veterinaria2024');
  }

  const vetExists = await User.findOne({ username: 'drmiller' });
  if (!vetExists) {
    const hash = await bcrypt.hash('vet2024', 10);
    await User.create({
      username: 'drmiller',
      password: hash,
      name: 'Dr. Sarah Miller',
      role: 'veterinarian',
    });
    console.log('✓ Usuario veterinario creado  →  drmiller / vet2024');
  }

  // Si ya hay pacientes no volvemos a sembrar
  const patientCount = await Patient.countDocuments();
  if (patientCount > 0) {
    console.log('ℹ Datos de ejemplo ya existen, omitiendo seed.');
    return;
  }

  // ── Patients ───────────────────────────────────────────────────────────────
  const patients = await Patient.insertMany([
    {
      name: 'Max',
      breed: 'French Bulldog',
      age: 3,
      weight: 12,
      sex: 'Macho',
      color: 'Atigrado',
      microchip: '985141000123456',
      sterilized: false,
      bloodType: 'DEA 1.1+',
      ownerName: 'David Chen',
      ownerPhone: '555-0101',
      ownerEmail: 'david.chen@email.com',
      ownerAddress: 'Calle Roble 45, Col. Las Flores',
      status: 'Estable',
      allergies: 'Ninguna conocida',
      vaccines: [
        { name: 'Rabia', date: d(-180), nextDue: d(185), lot: 'LOT-RAB-2024' },
        { name: 'DHPP', date: d(-180), nextDue: d(185), lot: 'LOT-DHPP-2024' },
      ],
      notes: 'Paciente muy activo. Revisar respiración en verano.',
    },
    {
      name: 'Luna',
      breed: 'Gato Siamés',
      age: 5,
      weight: 4.2,
      sex: 'Hembra',
      color: 'Cream point',
      microchip: '985141000234567',
      sterilized: true,
      bloodType: 'A',
      ownerName: 'Sarah Jenkins',
      ownerPhone: '555-0202',
      ownerEmail: 'sarah.j@email.com',
      ownerAddress: 'Av. Pinos 120, Col. Santa Cruz',
      status: 'En tratamiento',
      allergies: 'Pollo',
      vaccines: [
        { name: 'Triple Felina', date: d(-90), nextDue: d(275), lot: 'LOT-TF-2024' },
        { name: 'Rabia', date: d(-90), nextDue: d(275), lot: 'LOT-RAB-2024' },
      ],
      notes: 'Post-operatorio de esterilización. Seguimiento de peso mensual.',
    },
    {
      name: 'Cooper',
      breed: 'Beagle',
      age: 2,
      weight: 10.5,
      sex: 'Macho',
      color: 'Tricolor',
      microchip: '985141000345678',
      sterilized: true,
      ownerName: 'Mark Wilson',
      ownerPhone: '555-0303',
      ownerEmail: 'mwilson@email.com',
      ownerAddress: 'Calle Cedro 8, Col. Jardines',
      status: 'Grave',
      allergies: 'Polen',
      vaccines: [
        { name: 'DHPP', date: d(-60), nextDue: d(305), lot: 'LOT-DHPP-2024' },
      ],
      notes: 'Cojera en pata delantera izquierda. Posible fractura. Radiografía pendiente.',
    },
    {
      name: 'Bella',
      breed: 'Golden Retriever',
      age: 6,
      weight: 28,
      sex: 'Hembra',
      color: 'Dorado',
      microchip: '985141000456789',
      sterilized: true,
      bloodType: 'DEA 1.1-',
      ownerName: 'Lisa Thompson',
      ownerPhone: '555-0404',
      ownerEmail: 'lisa.t@email.com',
      ownerAddress: 'Blvd. Primavera 300, Col. El Bosque',
      status: 'Estable',
      allergies: 'Ninguna',
      vaccines: [
        { name: 'Rabia', date: d(-365), nextDue: d(0), lot: 'LOT-RAB-2023' },
        { name: 'DHPP', date: d(-365), nextDue: d(0), lot: 'LOT-DHPP-2023' },
        { name: 'Bordetella', date: d(-180), nextDue: d(185), lot: 'LOT-BOR-2024' },
      ],
      notes: 'Vacunas anuales vencidas. Programar refuerzo urgente.',
    },
    {
      name: 'Milo',
      breed: 'Labrador Retriever',
      age: 4,
      weight: 32,
      sex: 'Macho',
      color: 'Negro',
      microchip: '985141000567890',
      sterilized: false,
      bloodType: 'DEA 1.1+',
      ownerName: 'Carlos Ramírez',
      ownerPhone: '555-0505',
      ownerEmail: 'carlos.r@email.com',
      ownerAddress: 'Calle Magnolia 15, Col. Rincón del Valle',
      status: 'Estable',
      allergies: 'Ninguna',
      vaccines: [
        { name: 'DHPP', date: d(-30), nextDue: d(335), lot: 'LOT-DHPP-2025' },
        { name: 'Rabia', date: d(-30), nextDue: d(335), lot: 'LOT-RAB-2025' },
      ],
      notes: 'Resultados de laboratorio cargados. Todo normal.',
    },
    {
      name: 'Daisy',
      breed: 'Gato Persa',
      age: 7,
      weight: 3.8,
      sex: 'Hembra',
      color: 'Blanco',
      microchip: '985141000678901',
      sterilized: true,
      bloodType: 'B',
      ownerName: 'Ana García',
      ownerPhone: '555-0606',
      ownerEmail: 'ana.garcia@email.com',
      ownerAddress: 'Av. Reforma 88, Col. Centro',
      status: 'En tratamiento',
      allergies: 'Mariscos',
      vaccines: [
        { name: 'Triple Felina', date: d(-45), nextDue: d(320), lot: 'LOT-TF-2025' },
      ],
      notes: 'Prescripción de Amoxicilina 50mg. Revisión en 10 días.',
    },
    {
      name: 'Toby',
      breed: 'Golden Retriever',
      age: 1,
      weight: 22,
      sex: 'Macho',
      color: 'Dorado claro',
      microchip: '985141000789012',
      sterilized: false,
      ownerName: 'Roberto Flores',
      ownerPhone: '555-0707',
      ownerEmail: 'r.flores@email.com',
      ownerAddress: 'Privada Olmos 4, Fracc. Las Palmas',
      status: 'Estable',
      allergies: 'Ninguna',
      vaccines: [
        { name: 'DHPP', date: d(-14), nextDue: d(351), lot: 'LOT-DHPP-2025' },
      ],
      notes: 'Cachorro en crecimiento. Control de peso mensual.',
    },
    {
      name: 'Coco',
      breed: 'Chihuahua',
      age: 8,
      weight: 2.1,
      sex: 'Hembra',
      color: 'Café',
      microchip: '985141000890123',
      sterilized: true,
      bloodType: 'DEA 7+',
      ownerName: 'Patricia Mendoza',
      ownerPhone: '555-0808',
      ownerEmail: 'patty.m@email.com',
      ownerAddress: 'Calle Naranjo 22, Col. Las Américas',
      status: 'Enfermo',
      allergies: 'Aspirina',
      vaccines: [
        { name: 'Rabia', date: d(-400), nextDue: d(-35), lot: 'LOT-RAB-2023' },
      ],
      notes: 'Vacuna de rabia vencida. Problemas dentales leves. Limpieza dental programada.',
    },
  ]);

  console.log(`✓ ${patients.length} pacientes creados`);

  // ── Consultations ──────────────────────────────────────────────────────────
  const consultations = await Consultation.insertMany([
    {
      patient: patients[4]._id, // Milo
      date: d(-3, 10, 0),
      reason: 'Revisión de laboratorio',
      symptoms: 'Sin síntomas, chequeo rutinario',
      diagnosis: 'Paciente sano. Todos los valores dentro del rango normal.',
      treatment: 'Ninguno requerido',
      vetName: 'Dr. Sarah Miller',
      weight: 32,
      temperature: 38.5,
      heartRate: 90,
      respiratoryRate: 18,
      observations: 'Resultados de laboratorio cargados. Próxima revisión en 6 meses.',
    },
    {
      patient: patients[1]._id, // Luna
      date: d(-7, 11, 30),
      reason: 'Post-operatorio esterilización',
      symptoms: 'Cicatriz en proceso de sanación',
      diagnosis: 'Recuperación normal post-cirugía',
      treatment: 'Collar isabelino 7 días más. Antibiótico oral.',
      medications: [
        { name: 'Amoxicilina', dose: '25mg', frequency: 'Cada 12 hrs', duration: '7 días' },
        { name: 'Meloxicam', dose: '0.5mg/kg', frequency: 'Una vez al día', duration: '5 días' },
      ],
      vetName: 'Dr. Sarah Miller',
      weight: 4.2,
      temperature: 38.3,
      heartRate: 140,
      respiratoryRate: 24,
      observations: 'Actualización de perfil completada.',
    },
    {
      patient: patients[5]._id, // Daisy
      date: d(-5, 14, 0),
      reason: 'Infección respiratoria',
      symptoms: 'Estornudos frecuentes, secreción nasal, letargo',
      diagnosis: 'Rinotraqueítis infecciosa felina',
      treatment: 'Antibiótico y reposo',
      medications: [
        { name: 'Amoxicilina', dose: '50mg', frequency: 'Cada 12 hrs', duration: '10 días' },
        { name: 'L-Lisina', dose: '500mg', frequency: 'Una vez al día', duration: '30 días' },
      ],
      vetName: 'Dr. Sarah Miller',
      weight: 3.8,
      temperature: 39.2,
      heartRate: 160,
      respiratoryRate: 28,
      observations: 'Prescripción emitida. Revisión en 10 días.',
      followUpDate: d(5, 10, 0),
    },
    {
      patient: patients[2]._id, // Cooper
      date: d(-1, 9, 0),
      reason: 'Emergencia: cojera pata delantera',
      symptoms: 'No apoya pata delantera izquierda, dolor al tacto, inflamación',
      diagnosis: 'Posible fractura o esguince grave. Radiografía requerida.',
      treatment: 'Inmovilización temporal, analgésicos',
      medications: [
        { name: 'Tramadol', dose: '2mg/kg', frequency: 'Cada 8 hrs', duration: '3 días' },
        { name: 'Carprofen', dose: '2.2mg/kg', frequency: 'Cada 12 hrs', duration: '5 días' },
      ],
      vetName: 'Dr. Sarah Miller',
      weight: 10.5,
      temperature: 38.8,
      heartRate: 110,
      respiratoryRate: 22,
      observations: 'Caso de emergencia. Radiografía pendiente. Seguimiento urgente.',
      followUpDate: d(1, 12, 0),
    },
    {
      patient: patients[0]._id, // Max
      date: d(-14, 10, 30),
      reason: 'Vacunación anual',
      symptoms: 'Sin síntomas',
      diagnosis: 'Paciente en buen estado general',
      treatment: 'Vacunación DHPP y rabia aplicada',
      vetName: 'Dr. Sarah Miller',
      weight: 12,
      temperature: 38.6,
      heartRate: 95,
      respiratoryRate: 20,
      observations: 'Próxima vacunación en 12 meses.',
    },
  ]);

  console.log(`✓ ${consultations.length} consultas creadas`);

  // ── Appointments ───────────────────────────────────────────────────────────
  const appointments = await Appointment.insertMany([
    // Hoy
    {
      patient: patients[0]._id, // Max
      date: d(0, 10, 30),
      reason: 'Vacunación anual',
      status: 'Programada',
      duration: 30,
      notes: 'Traer cartilla de vacunación',
    },
    {
      patient: patients[1]._id, // Luna
      date: d(0, 11, 15),
      reason: 'Revisión post-operatoria',
      status: 'Programada',
      duration: 45,
      notes: 'Verificar cicatriz y retirar puntos si es necesario',
    },
    {
      patient: patients[2]._id, // Cooper
      date: d(0, 12, 0),
      reason: 'Emergencia: Cojera pata delantera',
      status: 'Programada',
      duration: 60,
      notes: 'Radiografía incluida en la cita',
    },
    // Pasadas
    {
      patient: patients[4]._id, // Milo
      date: d(-3, 10, 0),
      reason: 'Revisión de resultados de laboratorio',
      status: 'Completada',
      duration: 30,
    },
    {
      patient: patients[5]._id, // Daisy
      date: d(-5, 14, 0),
      reason: 'Consulta por infección respiratoria',
      status: 'Completada',
      duration: 45,
      notes: 'Amoxicilina recetada',
    },
    {
      patient: patients[3]._id, // Bella
      date: d(-10, 9, 30),
      reason: 'Refuerzo de vacunas anuales',
      status: 'Cancelada',
      duration: 30,
      notes: 'Dueña no se presentó. Reprogramar.',
    },
    // Próximas
    {
      patient: patients[6]._id, // Toby
      date: d(2, 9, 0),
      reason: 'Control de peso y crecimiento',
      status: 'Programada',
      duration: 30,
      notes: 'Cachorro en desarrollo',
    },
    {
      patient: patients[5]._id, // Daisy
      date: d(5, 10, 0),
      reason: 'Seguimiento infección respiratoria',
      status: 'Programada',
      duration: 30,
      notes: 'Verificar respuesta al antibiótico',
    },
    {
      patient: patients[3]._id, // Bella
      date: d(3, 11, 0),
      reason: 'Vacunación DHPP y rabia — reprogramada',
      status: 'Programada',
      duration: 30,
    },
    {
      patient: patients[7]._id, // Coco
      date: d(7, 10, 30),
      reason: 'Limpieza dental y revisión general',
      status: 'Programada',
      duration: 60,
      notes: 'Ayuno de 8 horas previo',
    },
  ]);

  console.log(`✓ ${appointments.length} citas creadas`);
  console.log('✓ Base de datos lista.');
};

module.exports = seed;
