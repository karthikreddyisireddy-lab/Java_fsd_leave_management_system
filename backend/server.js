require('dotenv').config();
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const connectDB = require('./config/db');

// Stop early if an important setting is missing
for (const key of ['MONGO_URI', 'JWT_SECRET', 'CLIENT_URL']) {
  if (!process.env[key]) {
    console.error(`Missing environment variable: ${key}`);
    process.exit(1);
  }
}

const app = express();

app.use(cors({ origin: process.env.CLIENT_URL.replace(/\/$/, '') })); // only our frontend
app.use(express.json()); // read JSON request bodies

// Public health check (used to test the server and database)
app.get('/api/health', (req, res) => {
  const connected = mongoose.connection.readyState === 1;
  res.status(connected ? 200 : 503).json({
    status: connected ? 'ok' : 'error',
    database: connected ? 'connected' : 'disconnected',
  });
});

app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/leaves', require('./routes/leaveRoutes'));

// Unknown routes
app.use((req, res) => res.status(404).json({ message: 'Route not found' }));

// Central error handler
app.use((err, req, res, next) => {
  if (!err.status) console.error(err);
  if (err.code === 11000) return res.status(409).json({ message: 'Email is already registered' });
  const status = err.status || (['ValidationError', 'CastError'].includes(err.name) ? 400 : 500);
  res.status(status).json({ message: status < 500 ? err.message : 'Server error' });
});

const PORT = process.env.PORT || 5000;

// Start listening only after the database connects
connectDB()
  .then(() => app.listen(PORT, () => console.log(`Server running on port ${PORT}`)))
  .catch((error) => {
    console.error('Database connection failed:', error.message);
    process.exit(1);
  });
