const express = require('express');
const cors = require('cors');
const { Pool } = require('pg');
const bcrypt = require('bcryptjs');
require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json());

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

const initDB = async () => {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS users (
      id SERIAL PRIMARY KEY,
      company_name VARCHAR(100) NOT NULL,
      email VARCHAR(100) UNIQUE NOT NULL,
      password_hash VARCHAR(255) NOT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
  `);
};
initDB();

app.post('/api/auth/register', async (req, res) => {
  const { companyName, email, password } = req.body;
  
  // Debug log to check what your terminal receives
  console.log("Registration request received:", { companyName, email });

  try {
    // 1. Check if user already exists
    const userCheck = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
    if (userCheck.rows.length > 0) {
      return res.status(400).json({ error: 'An account with this email already exists.' });
    }

    // 2. Hash password securely
    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);

    // 3. Insert into database
    const newUser = await pool.query(
      'INSERT INTO users (company_name, email, password_hash) VALUES ($1, $2, $3) RETURNING id, company_name, email',
      [companyName, email, passwordHash]
    );

    res.status(201).json({ message: 'Account created successfully', user: newUser.rows[0] });
  } catch (err) {
    console.error("Database Error Details:", err.message);
    res.status(500).json({ error: 'Server error: ' + err.message });
  }
});

app.listen(process.env.PORT || 5000, () => console.log('Server running on port 5000'));


// Login Route
app.post('/api/auth/login', async (req, res) => {
  const { email, password } = req.body;

  try {
    // 1. Check if user exists
    const userCheck = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
    if (userCheck.rows.length === 0) {
      return res.status(400).json({ error: 'Invalid email or password' });
    }

    const user = userCheck.rows[0];

    // 2. Compare submitted password with stored hash
    const isMatch = await bcrypt.compare(password, user.password_hash);
    if (!isMatch) {
      return res.status(400).json({ error: 'Invalid email or password' });
    }

    // 3. Success response
    res.json({ 
      message: 'Signed in successfully', 
      user: { 
        id: user.id, 
        company_name: user.company_name, 
        email: user.email 
      } 
    });
  } catch (err) {
    console.error("Login Error:", err.message);
    res.status(500).json({ error: 'Server error' });
  }
});
// Google Auth Route (Must live in kerdizo-server/server.js)
app.post('/api/auth/google', async (req, res) => {
  const { email, companyName } = req.body;

  try {
    let userCheck = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
    
    let user;
    if (userCheck.rows.length === 0) {
      // If user doesn't exist yet, create an account automatically for them
      const newUser = await pool.query(
        'INSERT INTO users (company_name, email, password_hash) VALUES ($1, $2, $3) RETURNING id, company_name, email',
        [companyName, email, 'GOOGLE_AUTH_USER'] // Placeholder since password isn't needed for Google SSO
      );
      user = newUser.rows[0];
    } else {
      user = userCheck.rows[0];
    }

    res.json({ message: 'Google sign-in successful', user });
  } catch (err) {
    console.error("Google Auth Error:", err.message);
    res.status(500).json({ error: 'Server error during Google authentication' });
  }
});