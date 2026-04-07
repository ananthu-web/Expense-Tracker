const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');
const authRoutes = require('./routes/auth');
const transactionRoutes = require('./routes/transactions');
const analyticsRoutes = require('./routes/analytics');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

app.use('/api/auth', authRoutes);
app.use('/api/transactions', transactionRoutes);
app.use('/api/analytics', analyticsRoutes);

app.get('/', (req, res) => {
  res.send('Expense Tracker API is running...');
});

// Health check endpoint for UptimeRobot - keeps Render server awake
app.get('/ping', (req, res) => {
  res.status(200).json({ status: 'ok', message: 'pong' });
});

if (!process.env.MONGO_URI || process.env.MONGO_URI.trim() === '') {
  console.warn('⚠️  MONGO_URI is missing from .env. The server is skipping database connection.');
  app.listen(PORT, () => console.log(`Server running on port ${PORT} (NO DB MODE)`));
} else {
  mongoose.connect(process.env.MONGO_URI)
    .then(() => {
      console.log('MongoDB Connected');
      app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
    })
    .catch(err => {
      console.error('Database connection error:', err);
      process.exit(1);
    });
}
