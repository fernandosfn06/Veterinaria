require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const app = express();
app.use(cors({ origin: '*' }));
app.use(express.json());

app.use('/api/auth', require('./routes/auth'));
app.use('/api/patients', require('./routes/patients'));
app.use('/api/consultations', require('./routes/consultations'));
app.use('/api/appointments', require('./routes/appointments'));
app.use('/api/stats', require('./routes/stats'));
app.get('/api/health', (req, res) => res.json({ status: 'ok', time: new Date() }));

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/veterinaria';
const PORT = process.env.PORT || 5000;

const connectWithRetry = async () => {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('✓ MongoDB conectado');

    const seed = require('./seed');
    await seed();

    app.listen(PORT, () => console.log(`✓ Servidor en puerto ${PORT}`));
  } catch (err) {
    console.error('✗ MongoDB no disponible, reintentando en 5s...', err.message);
    setTimeout(connectWithRetry, 5000);
  }
};

connectWithRetry();
