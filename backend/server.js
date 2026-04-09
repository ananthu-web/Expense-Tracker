const express = require('express');
const https = require('https');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');
const authRoutes = require('./routes/auth');
const transactionRoutes = require('./routes/transactions');
const analyticsRoutes = require('./routes/analytics');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

const allowedOrigins = [
  'https://expense-tracker-xi-mauve-74.vercel.app',
  'http://localhost:5173',
  'http://localhost:3000'
];

app.use(cors({
  origin: function (origin, callback) {
    if (!origin || allowedOrigins.indexOf(origin) !== -1) {
      callback(null, true);
    } else {
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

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
  console.log('🔄 Attempting to connect to MongoDB...');
  mongoose.connect(process.env.MONGO_URI)
    .then(() => {
      console.log('✅ MongoDB Connected Successfully');
      app.listen(PORT, '0.0.0.0', () => {
        console.log(`🚀 Server running on port ${PORT}`);
        console.log(`🌍 API URL: http://0.0.0.0:${PORT}`);
      });
    })
    .catch(err => {
      console.error('❌ Database connection error details:');
      console.error(err.message);
      if (err.name === 'Error' && err.message.includes('ENOTFOUND')) {
        console.error('💡 Hint: The MONGO_URI might be incorrect or the database is unreachable.');
      }
      process.exit(1);
    });
}

// ─────────────────────────────────────────────────────────────────────────────
// SELF-PING HEARTBEAT (Keep Render server awake)
// ─────────────────────────────────────────────────────────────────────────────
const BACKEND_URL = process.env.BACKEND_URL;
if (BACKEND_URL && !BACKEND_URL.includes('localhost')) {
  console.log(`💓 Heartbeat initialized for: ${BACKEND_URL}`);
  setInterval(() => {
    https.get(`${BACKEND_URL}/ping`, (res) => {
      console.log(`💓 Heartbeat: ${res.statusCode === 200 ? 'SUCCESS' : 'FAILED'}`);
    }).on('error', (err) => {
      console.error('❌ Heartbeat Error:', err.message);
    });
  }, 14 * 60 * 1000); // 14 Minutes
} else {
  console.log('💡 Heartbeat skipped: BACKEND_URL not set or running locally.');
}
