const pool = require('../config/db');

const User = {
  findByEmail: async (email) => {
    const [rows] = await pool.query('SELECT * FROM users WHERE email = ?', [email]);
    return rows[0];
  },
  findById: async (id) => {
    const [rows] = await pool.query('SELECT * FROM users WHERE id = ?', [id]);
    return rows[0];
  },
  findByEmailWithPassword: async (email) => {
    const [rows] = await pool.query('SELECT id, password_hash FROM users WHERE email = ?', [email]);
    return rows[0];
  },
  create: async ({ first_name, last_name, email, password_hash, risk_appetite = 'moderate' }) => {
    const [result] = await pool.query(
      'INSERT INTO users (first_name, last_name, email, password_hash, risk_appetite, balance) VALUES (?, ?, ?, ?, ?, ?)',
      [first_name, last_name, email, password_hash, risk_appetite, 10000.00] // Default balance of 10,000
    );
    // After insertion, fetch the newly created user to get the UUID
    const [rows] = await pool.query('SELECT id, first_name, last_name, email, risk_appetite, balance FROM users WHERE email = ?', [email]);
    return rows[0];
  },
  updatePassword: async (id, password_hash) => {
    await pool.query('UPDATE users SET password_hash = ? WHERE id = ?', [password_hash, id]);
  },
  updateRiskAppetite: async (id, risk_appetite) => {
    await pool.query('UPDATE users SET risk_appetite = ? WHERE id = ?', [risk_appetite, id]);
  }
};

module.exports = User;
