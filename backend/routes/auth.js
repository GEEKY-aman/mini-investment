const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const pool = require('../config/db');
const User = require('../models/user');

// @route   POST api/auth/signup
// @desc    Register user
// @access  Public
router.post('/signup', async (req, res) => {
  console.log('[Backend Signup] Received signup request body:', req.body);
  const { first_name, last_name, email, password } = req.body;

  try {
    let [users] = await pool.query('SELECT id FROM users WHERE email = ?', [email]);

    if (users.length > 0) {
      return res.status(400).json({ msg: 'User already exists' });
    }

    const salt = await bcrypt.genSalt(10);
    const password_hash = await bcrypt.hash(password, salt);

    const newUser = await User.create({ first_name, last_name, email, password_hash });

    const payload = {
      user: {
        id: newUser.id,
      }
    };

    jwt.sign(
      payload,
      process.env.JWT_SECRET,
      { expiresIn: '1h' },
      (err, token) => {
        if (err) throw err;
        res.json({ token });
      }
    );
  } catch (err) {
    console.error('[Backend Signup] Error during signup:', err);
    res.status(500).send('Server error');
  }
});

// @route   PUT api/auth/me
// @desc    Update user profile
// @access  Private
router.put('/me', require('../middleware/auth'), async (req, res) => {
  const { first_name, last_name, phone, address, date_of_birth, occupation, risk_appetite } = req.body;
  const userId = req.user.id;

  try {
    const [result] = await pool.query(
      'UPDATE users SET first_name = ?, last_name = ?, phone = ?, address = ?, date_of_birth = ?, occupation = ?, risk_appetite = ? WHERE id = ?',
      [first_name, last_name, phone, address, date_of_birth, occupation, risk_appetite, userId]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ msg: 'User not found or no changes made' });
    }

    res.json({ msg: 'Profile updated successfully' });
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

// @route   POST api/auth/login
// @desc    Authenticate user & get token
// @access  Public
router.post('/login', async (req, res) => {
  const { email, password } = req.body;

  try {
    let [users] = await pool.query('SELECT id, password_hash FROM users WHERE email = ?', [email]);

    if (users.length === 0) {
      return res.status(400).json({ msg: 'Invalid credentials' });
    }

    const user = users[0];

    const isMatch = await bcrypt.compare(password, user.password_hash);

    if (!isMatch) {
      return res.status(400).json({ msg: 'Invalid credentials' });
    }

    const payload = {
      user: {
        id: user.id,
      }
    };

    jwt.sign(
      payload,
      process.env.JWT_SECRET,
      { expiresIn: '1h' },
      (err, token) => {
        if (err) throw err;
        res.json({ token });
      }
    );
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

// @route   POST api/auth/forgot-password
// @desc    Request password reset (OTP/email-based)
// @access  Public
router.post('/forgot-password', async (req, res) => {
  const { email } = req.body;

  try {
    const user = await User.findByEmail(email);
    if (!user) {
      return res.status(404).json({ msg: 'User not found' });
    }

    const resetToken = crypto.randomBytes(32).toString('hex');
    const resetTokenExpiry = Date.now() + 3600000; // 1 hour

    await pool.query('UPDATE users SET reset_password_token = ?, reset_password_expires = ? WHERE id = ?', [resetToken, new Date(resetTokenExpiry), user.id]);

    // In a real application, send this token via email to the user
    console.log(`Password Reset Token for ${email}: ${resetToken}`);

    res.json({ msg: 'Password reset token sent to email' });
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

// @route   POST api/auth/reset-password/:token
// @desc    Reset password with token
// @access  Public
router.post('/reset-password/:token', async (req, res) => {
  const { token } = req.params;
  const { newPassword } = req.body;

  try {
    const [users] = await pool.query('SELECT id FROM users WHERE reset_password_token = ? AND reset_password_expires > ?', [token, new Date()]);

    if (users.length === 0) {
      return res.status(400).json({ msg: 'Invalid or expired reset token' });
    }

    const user = users[0];

    const salt = await bcrypt.genSalt(10);
    const password_hash = await bcrypt.hash(newPassword, salt);

    await User.updatePassword(user.id, password_hash);
    await pool.query('UPDATE users SET reset_password_token = NULL, reset_password_expires = NULL WHERE id = ?', [user.id]);

    res.json({ msg: 'Password has been reset' });
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

// @route   POST api/auth/password-strength
// @desc    Suggest password strength improvements (AI integration)
// @access  Public
router.post('/password-strength', (req, res) => {
  const { password } = req.body;
  let suggestions = [];

  if (password.length < 8) {
    suggestions.push('Password should be at least 8 characters long.');
  }
  if (!/[A-Z]/.test(password)) {
    suggestions.push('Password should contain at least one uppercase letter.');
  }
  if (!/[a-z]/.test(password)) {
    suggestions.push('Password should contain at least one lowercase letter.');
  }
  if (!/[0-9]/.test(password)) {
    suggestions.push('Password should contain at least one number.');
  }
  if (!/[^A-Za-z0-9]/.test(password)) {
    suggestions.push('Password should contain at least one special character.');
  }

  if (suggestions.length === 0) {
    res.json({ strength: 'Strong', suggestions: [] });
  } else {
    res.json({ strength: 'Weak', suggestions });
  }
});

// @route   GET api/auth/me
// @desc    Get current user profile
// @access  Private
router.get('/me', require('../middleware/auth'), async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ msg: 'User not found' });
    }
    // Exclude sensitive information like password_hash
    const { password_hash, reset_password_token, reset_password_expires, ...profile } = user;
    res.json(profile);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

module.exports = router;
