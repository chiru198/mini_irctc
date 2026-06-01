const bcrypt = require('bcryptjs');
const jwt    = require('jsonwebtoken');
const db     = require('../config/db');

// ── VALIDATION HELPERS ─────────────────────────────────
const validateEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

const validatePassword = (password) => {
  // At least 8 chars, 1 uppercase, 1 lowercase, 1 number, 1 special char
  const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;
  return passwordRegex.test(password);
};

const formatUserData = (user) => ({
  id: user.id,
  name: user.name,
  email: user.email
});

// ── REGISTER ───────────────────────────────────────────
const register = async (req, res) => {
  const { name, email, password } = req.body;

  // Input validation
  if (!name || !email || !password) {
    return res.status(400).json({ 
      success: false,
      message: 'All fields are required.' 
    });
  }

  const trimmedName = name.trim();
  const trimmedEmail = email.trim().toLowerCase();

  if (trimmedName.length < 2) {
    return res.status(400).json({ 
      success: false,
      message: 'Name must be at least 2 characters.' 
    });
  }

  if (!validateEmail(trimmedEmail)) {
    return res.status(400).json({ 
      success: false,
      message: 'Invalid email format.' 
    });
  }

  if (!validatePassword(password)) {
    return res.status(400).json({ 
      success: false,
      message: 'Password must be at least 8 characters with uppercase, lowercase, number, and special character.' 
    });
  }

  try {
    const hashedPassword = await bcrypt.hash(password, 10);

    await db.query(
      'INSERT INTO users (name, email, password) VALUES ($1, $2, $3)',
      [trimmedName, trimmedEmail, hashedPassword]
    );

    res.status(201).json({ 
      success: true,
      message: 'Account created successfully! Please login.' 
    });

  } catch (err) {
    // Handle duplicate email (PostgreSQL error code 23505)
    if (err.code === '23505') {
      return res.status(400).json({ 
        success: false,
        message: 'Email already registered.' 
      });
    }

    console.error('Registration error:', err);
    res.status(500).json({ 
      success: false,
      message: 'Server error. Please try again later.' 
    });
  }
};

// ── LOGIN ──────────────────────────────────────────────
const login = async (req, res) => {
  const { email, password } = req.body;

  // Input validation
  if (!email || !password) {
    return res.status(400).json({ 
      success: false,
      message: 'Email and password required.' 
    });
  }

  const trimmedEmail = email.trim().toLowerCase();

  try {
    const result = await db.query(
      'SELECT id, name, email, password FROM users WHERE email = $1',
      [trimmedEmail]
    );

    const users = result.rows;

    if (users.length === 0) {
      return res.status(401).json({ 
        success: false,
        message: 'Invalid email or password.' 
      });
    }

    const user = users[0];

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ 
        success: false,
        message: 'Invalid email or password.' 
      });
    }

    // Validate JWT_SECRET exists
    if (!process.env.JWT_SECRET) {
      throw new Error('JWT_SECRET not configured');
    }

    const token = jwt.sign(
      formatUserData(user),
      process.env.JWT_SECRET,
      { expiresIn: '30m' }
    );

    res.status(200).json({
      success: true,
      message: 'Login successful',
      token,
      user: formatUserData(user)
    });

  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ 
      success: false,
      message: 'Server error. Please try again later.' 
    });
  }
};

module.exports = { register, login };
