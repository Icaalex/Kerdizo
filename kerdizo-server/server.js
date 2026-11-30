require('dotenv').config(); // must stay the very first line

const express = require('express');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const pool = require('./db');

// Stop immediately, with a clear message, if the .env is incomplete
for (const key of ['DATABASE_URL', 'JWT_SECRET']) {
  if (!process.env[key]) {
    console.error(`Missing ${key} in .env. Add it, save, then restart the server.`);
    process.exit(1);
  }
}

const app = express();

app.use(cors({
  origin: process.env.CLIENT_ORIGIN || 'http://localhost:5173',
  credentials: true, // lets the browser send the session cookie
}));
app.use(express.json());
app.use(cookieParser());

app.get('/api/health', (_req, res) => res.json({ ok: true }));
app.use('/api/auth', require('./routes/auth'));

// Catches bad requests so the server never crashes or leaks details
app.use((err, _req, res, _next) => {
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'Invalid request.' });
  }
  console.error(err);
  res.status(500).json({ error: 'Something went wrong on our side.' });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`API running on http://localhost:${PORT}`));

pool.query('SELECT 1')
  .then(() => console.log('Database connected'))
  .catch((err) => console.error('Database connection FAILED:', err.message));