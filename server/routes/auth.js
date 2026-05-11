const express = require('express');
const bcrypt = require('bcrypt');
const pool = require('../db/connection');
const { requireAuth, signToken, authCookieOptions } = require('../middleware/auth');

const router = express.Router();
const roles = new Set(['farmer', 'veterinarian', 'agri_officer']);

router.post('/register', async (req, res) => {
  const { name, farmName, email, password, role = 'farmer' } = req.body;
  if (!name || !farmName || !email || !password) return res.status(400).json({ message: 'All fields are required' });
  if (!roles.has(role)) return res.status(400).json({ message: 'Invalid role' });
  if (password.length < 8) return res.status(400).json({ message: 'Password must be at least 8 characters' });

  try {
    const passwordHash = await bcrypt.hash(password, 12);
    const [result] = await pool.execute(
      'INSERT INTO users (name, email, password_hash, role, farm_name) VALUES (?, ?, ?, ?, ?)',
      [name.trim(), email.toLowerCase().trim(), passwordHash, role, farmName.trim()]
    );
    const user = { id: result.insertId, name, email, role };
    res.cookie('farmsecure_token', signToken(user), authCookieOptions());
    res.status(201).json({ user });
  } catch (error) {
    console.error('Registration failed:', error);
    if (error.code === 'ER_DUP_ENTRY') return res.status(409).json({ message: 'Email already registered' });
    res.status(500).json({ message: 'Unable to register user' });
  }
});

router.post('/login', async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) return res.status(400).json({ message: 'Email and password are required' });

  const [rows] = await pool.execute('SELECT * FROM users WHERE email = ?', [email.toLowerCase().trim()]);
  const user = rows[0];
  if (!user || !(await bcrypt.compare(password, user.password_hash))) {
    return res.status(401).json({ message: 'Invalid email or password' });
  }
  const payload = { id: user.id, name: user.name, email: user.email, role: user.role };
  res.cookie('farmsecure_token', signToken(payload), authCookieOptions());
  res.json({ user: payload });
});

router.post('/logout', (req, res) => {
  res.clearCookie('farmsecure_token');
  res.json({ message: 'Logged out' });
});

router.get('/me', requireAuth, async (req, res) => {
  const [rows] = await pool.execute('SELECT id, name, email, role, farm_name FROM users WHERE id = ?', [req.user.id]);
  res.json({ user: rows[0] });
});

module.exports = router;
