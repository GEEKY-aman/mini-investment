const pool = require('../config/db');

const logger = async (req, res, next) => {
  const start = Date.now();
  const { method, originalUrl } = req;

  res.on('finish', async () => {
    const { statusCode } = res;
    let errorMessage = null;

    // Capture error messages if available
    if (statusCode >= 400 && req.error) {
      errorMessage = req.error.message;
    }

    let userIdToLog = null;
    let emailToLog = null;

    if (req.user && req.user.id) { // If auth middleware populated req.user
      try {
        // Re-enable DB interaction in logger
        const [users] = await pool.query('SELECT id, email FROM users WHERE id = ?', [req.user.id]);
        if (users.length > 0) {
          userIdToLog = users[0].id;
          emailToLog = users[0].email;
        }
      } catch (dbErr) {
        console.error('Logger DB error fetching user:', dbErr.message);
        // If there's a DB error while fetching user, we proceed with NULLs
      }
    }

    // Re-enable DB interaction in logger
    await pool.query(
      'INSERT INTO transaction_logs (user_id, email, endpoint, http_method, status_code, error_message) VALUES (?, ?, ?, ?, ?, ?)',
      [userIdToLog, emailToLog, originalUrl, method, statusCode, errorMessage]
    );
  });

  next();
};

module.exports = logger;



