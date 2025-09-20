const pool = require('../config/db');

const Product = {
  create: async ({ name, investment_type, tenure_months, annual_yield, risk_level, min_investment, max_investment, description }) => {
    const [result] = await pool.query(
      'INSERT INTO investment_products (name, investment_type, tenure_months, annual_yield, risk_level, min_investment, max_investment, description) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
      [name, investment_type, tenure_months, annual_yield, risk_level, min_investment, max_investment, description]
    );
    const [newProduct] = await pool.query('SELECT * FROM investment_products WHERE id = ?', [result.insertId]);
    return newProduct[0];
  },
  update: async (id, { name, investment_type, tenure_months, annual_yield, risk_level, min_investment, max_investment, description }) => {
    const [result] = await pool.query(
      'UPDATE investment_products SET name = ?, investment_type = ?, tenure_months = ?, annual_yield = ?, risk_level = ?, min_investment = ?, max_investment = ?, description = ? WHERE id = ?',
      [name, investment_type, tenure_months, annual_yield, risk_level, min_investment, max_investment, description, id]
    );
    return result;
  },
  delete: async (id) => {
    const [result] = await pool.query('DELETE FROM investment_products WHERE id = ?', [id]);
    return result;
  },
  findAll: async () => {
    const [rows] = await pool.query('SELECT * FROM investment_products');
    return rows;
  },
  findById: async (id) => {
    const [rows] = await pool.query('SELECT * FROM investment_products WHERE id = ?', [id]);
    return rows[0];
  }
};

module.exports = Product;




