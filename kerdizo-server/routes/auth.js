const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const rateLimit = require('express-rate-limit');
const { OAuth2Client } = require('google-auth-library');
const pool = require('../db');
const { attachUser } = require('../middleware/session');

const router = express.Router();
const googleClient = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);
const isProd = process.env.NODE_ENV === 'production';
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const DUMMY_HASH = bcrypt.hashSync('not-a-real-password', 12);

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many attempts. Please try again in a few minutes.' },
});

const COOKIE = { httpOnly: true, sameSite: 'lax', secure: isProd, path: '/' };

const publicUser = (u) => ({
  id: u.id,
  fullName: u.full_name,
  email: u.email,
  avatarUrl: u.avatar_url,
  createdAt: u.created_at,
});

function startSession(res, user, remember) {
  const token = jwt.sign({ sub: user.id }, process.env.JWT_SECRET, {
    expiresIn: remember ? '30d' : '7d',
  });
  res.cookie('kdz_session', token, {
    ...COOKIE,
    ...(remember ? { maxAge: 30 * 24 * 60 * 60 * 1000 } : {}),
  });
}

const serverError = (res, label, err) => {
  console.error(label, err);
  res.status(500).json({ error: 'Something went wrong on our side. Please try again.' });
};

router.post('/register', limiter, async (req, res) => {
  try {
    const fullName = String(req.body.fullName || '').trim();
    const email = String(req.body.email || '').trim().toLowerCase();
    const password = String(req.body.password || '');

    if (fullName.length < 2) return res.status(400).json({ error: 'Please enter your full name.' });
    if (!EMAIL_RE.test(email)) return res.status(400).json({ error: 'Enter a valid email address.' });
    if (password.length < 8) return res.status(400).json({ error: 'Password must be at least 8 characters.' });

    const hash = await bcrypt.hash(password, 12);
    const { rows } = await pool.query(
      `INSERT INTO users (full_name, email, password_hash, last_login_at)
       VALUES ($1, $2, $3, now()) RETURNING *`,
      [fullName, email, hash]
    );
    startSession(res, rows[0], true);
    res.status(201).json({ user: publicUser(rows[0]), isNew: true });
  } catch (err) {
    if (err.code === '23505') {
      return res.status(409).json({ error: 'An account with this email already exists. Try signing in.' });
    }
    serverError(res, 'register', err);
  }
});

router.post('/login', limiter, async (req, res) => {
  try {
    const email = String(req.body.email || '').trim().toLowerCase();
    const password = String(req.body.password || '');
    const remember = !!req.body.remember;

    const { rows } = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
    const user = rows[0];

    if (user && !user.password_hash) {
      return res.status(400).json({ error: 'This account uses Google sign-in. Use "Continue with Google" instead.' });
    }
    const ok = await bcrypt.compare(password, user ? user.password_hash : DUMMY_HASH);
    if (!user || !ok) return res.status(401).json({ error: 'Incorrect email or password.' });

    await pool.query('UPDATE users SET last_login_at = now() WHERE id = $1', [user.id]);
    startSession(res, user, remember);
    res.json({ user: publicUser(user), isNew: false });
  } catch (err) {
    serverError(res, 'login', err);
  }
});

router.post('/google', limiter, async (req, res) => {
  try {
    const { credential } = req.body;
    if (!credential) return res.status(400).json({ error: 'Missing Google credential.' });

    const ticket = await googleClient.verifyIdToken({
      idToken: credential,
      audience: process.env.GOOGLE_CLIENT_ID,
    });
    const p = ticket.getPayload();
    if (!p.email || !p.email_verified) {
      return res.status(401).json({ error: 'Your Google email address is not verified.' });
    }
    const email = p.email.toLowerCase();

    const found = await pool.query(
      `SELECT * FROM users WHERE google_id = $1 OR email = $2
       ORDER BY (google_id = $1) DESC NULLS LAST LIMIT 1`,
      [p.sub, email]
    );

    let user, isNew = false;
    if (found.rows[0]) {
      const upd = await pool.query(
        `UPDATE users
         SET google_id = COALESCE(google_id, $2),
             avatar_url = COALESCE(avatar_url, $3),
             last_login_at = now()
         WHERE id = $1 RETURNING *`,
        [found.rows[0].id, p.sub, p.picture || null]
      );
      user = upd.rows[0];
    } else {
      const ins = await pool.query(
        `INSERT INTO users (full_name, email, google_id, avatar_url, last_login_at)
         VALUES ($1, $2, $3, $4, now()) RETURNING *`,
        [p.name || email.split('@')[0], email, p.sub, p.picture || null]
      );
      user = ins.rows[0];
      isNew = true;
    }

    startSession(res, user, true);
    res.json({ user: publicUser(user), isNew });
  } catch (err) {
    if (/token|audience|signature|expired/i.test(String(err.message))) {
      return res.status(401).json({ error: 'Google sign-in could not be verified. Please try again.' });
    }
    serverError(res, 'google', err);
  }
});

router.get('/me', attachUser, (req, res) => {
  res.json({ user: req.user ? publicUser(req.user) : null });
});

router.post('/logout', (_req, res) => {
  res.clearCookie('kdz_session', COOKIE);
  res.json({ ok: true });
});

module.exports = router;