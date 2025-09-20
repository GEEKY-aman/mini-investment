const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const pool = require('../config/db');
// const authorizeAdmin = require('./products').authorizeAdmin; // Removed admin middleware import

// @route   GET api/logs
// @desc    Fetch transaction logs by user ID or email (Admin only - now user only)
// @access  Private
router.get('/', auth, async (req, res) => {
  const { userId, email } = req.query;
  let query = 'SELECT * FROM transaction_logs';
  const params = [];

  if (userId) {
    query += ' WHERE user_id = ?';
    params.push(userId);
  } else if (email) {
    query += ' WHERE email = ?';
    params.push(email);
  }

  try {
    const [logs] = await pool.query(query, params);
    res.json(logs);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

// @route   GET api/logs/me
// @desc    Fetch current user's transaction logs
// @access  Private
router.get('/me', auth, async (req, res) => {
  try {
    const [logs] = await pool.query('SELECT * FROM transaction_logs WHERE user_id = ? ORDER BY created_at DESC', [req.user.id]);
    res.json(logs);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

// @route   GET api/logs/errors/summary
// @desc    Summarize errors per user using AI (Admin only - now user only)
// @access  Private
router.get('/errors/summary', auth, async (req, res) => {
  try {
    const [errorLogs] = await pool.query('SELECT user_id, email, error_message FROM transaction_logs WHERE error_message IS NOT NULL');

    const errorsByUser = {};
    errorLogs.forEach(log => {
      const userKey = log.user_id || log.email || 'unknown';
      if (!errorsByUser[userKey]) {
        errorsByUser[userKey] = [];
      }
      errorsByUser[userKey].push(log.error_message);
    });

    const summary = {};
    for (const userKey in errorsByUser) {
      const uniqueErrors = [...new Set(errorsByUser[userKey])];
      // Simple AI for summarization: count unique errors and list them.
      summary[userKey] = {
        errorCount: uniqueErrors.length,
        errorMessages: uniqueErrors,
        aiSummary: `This user encountered ${uniqueErrors.length} distinct errors, including: ${uniqueErrors.slice(0, 3).join(', ')}${uniqueErrors.length > 3 ? '...' : '.'}`
      };
    }

    res.json(summary);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

module.exports = router;



