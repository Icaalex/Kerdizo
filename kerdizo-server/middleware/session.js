const jwt = require('jsonwebtoken');
const pool = require('../db');

async function attachUser(req, _res, next) {
  req.user = null;
  try {
    const token = req.cookies.kdz_session;
    if (token) {
      const { sub } = jwt.verify(token, process.env.JWT_SECRET);
      const { rows } = await pool.query('SELECT * FROM users WHERE id = $1', [sub]);
      req.user = rows[0] || null;
    }
  } catch { /* invalid or expired token: treat as signed out */ }
  next();
}

function requireAuth(req, res, next) {
  if (!req.user) return res.status(401).json({ error: 'Please sign in.' });
  next();
}

module.exports = { attachUser, requireAuth };