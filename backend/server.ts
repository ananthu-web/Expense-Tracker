import express from 'express';
import https from 'https';
import mongoose from 'mongoose';
import cors from 'cors';
import dotenv from 'dotenv';
import authRoutes from './routes/auth';
import transactionRoutes from './routes/transactions';
import analyticsRoutes from './routes/analytics';
import categoryRoutes from './routes/categories';

dotenv.config();

const app = express();
const PORT = Number(process.env.PORT) || 5000;

const allowedOrigins = [
  'https://expense-tracker-xi-mauve-74.vercel.app',
  'http://localhost:5173',
  'http://localhost:3000'
];

app.use(cors({
  origin: function (origin: string | undefined, callback: (err: Error | null, allow?: boolean) => void) {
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
app.use('/api/categories', categoryRoutes);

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
    .catch((err: Error) => {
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

// Only ping between 7:00 AM and 11:00 PM (in PING_TIMEZONE) so the server can
// sleep overnight and save Render instance hours. Render runs in UTC, so the
// timezone must be set explicitly.
const PING_TIMEZONE = process.env.PING_TIMEZONE || 'Asia/Kolkata';
const ACTIVE_START_MIN = 7 * 60;       // 07:00
const ACTIVE_END_MIN = 23 * 60;       // 23:00

function isActiveHours() {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: PING_TIMEZONE,
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).formatToParts(new Date());
  const hour = Number(parts.find((p) => p.type === 'hour')?.value) % 24;
  const minute = Number(parts.find((p) => p.type === 'minute')?.value);
  const now = hour * 60 + minute;
  return now >= ACTIVE_START_MIN && now <= ACTIVE_END_MIN;
}
if (BACKEND_URL && !BACKEND_URL.includes('localhost')) {
  console.log(`💓 Heartbeat initialized for: ${BACKEND_URL}`);
  setInterval(() => {
    if (!isActiveHours()) {
      console.log('😴 Heartbeat skipped: outside active hours (7:00 AM - 11:00 PM).');
      return;
    }
    https.get(`${BACKEND_URL}/ping`, (res) => {
      console.log(`💓 Heartbeat: ${res.statusCode === 200 ? 'SUCCESS' : 'FAILED'}`);
    }).on('error', (err) => {
      console.error('❌ Heartbeat Error:', err.message);
    });
  }, 14 * 60 * 1000); // 14 Minutes
} else {
  console.log('💡 Heartbeat skipped: BACKEND_URL not set or running locally.');
}
