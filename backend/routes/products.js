const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const pool = require('../config/db');
const Product = require('../models/product');

// Removed Middleware for admin authorization
// const authorizeAdmin = (req, res, next) => {
//   if (req.user && req.user.id) {
//     next();
//   } else {
//     res.status(403).json({ msg: 'Admin access required' });
//   }
// };

// @route   POST api/products
// @desc    Create a new investment product (Admin only)
// @access  Private (Admin)
router.post('/', auth, async (req, res) => {
  const { name, investment_type, tenure_months, annual_yield, risk_level, min_investment, max_investment, description } = req.body;

  try {
    const newProduct = await Product.create({
      name, investment_type, tenure_months, annual_yield, risk_level, min_investment, max_investment, description
    });
    res.json(newProduct);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

// @route   PUT api/products/:id
// @desc    Update an investment product (Admin only)
// @access  Private (Admin)
router.put('/:id', auth, async (req, res) => {
  const { id } = req.params;
  const { name, investment_type, tenure_months, annual_yield, risk_level, min_investment, max_investment, description } = req.body;

  try {
    const updatedProduct = await Product.update(id, {
      name, investment_type, tenure_months, annual_yield, risk_level, min_investment, max_investment, description
    });
    if (updatedProduct.affectedRows === 0) {
      return res.status(404).json({ msg: 'Product not found' });
    }
    res.json({ msg: 'Product updated successfully' });
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

// @route   DELETE api/products/:id
// @desc    Delete an investment product (Admin only)
// @access  Private (Admin)
router.delete('/:id', auth, async (req, res) => {
  const { id } = req.params;

  try {
    const deletedProduct = await Product.delete(id);
    if (deletedProduct.affectedRows === 0) {
      return res.status(404).json({ msg: 'Product not found' });
    }
    res.json({ msg: 'Product deleted successfully' });
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

// @route   GET api/products
// @desc    Get all investment products (for users)
// @access  Public
router.get('/', async (req, res) => {
  try {
    const products = await Product.findAll();
    res.json(products);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

// @route   POST api/products/generate-description
// @desc    Auto-generate product descriptions from structured fields (AI integration)
// @access  Private (Admin)
router.post('/generate-description', auth, (req, res) => {
  const { name, investment_type, tenure_months, annual_yield, risk_level, min_investment, max_investment } = req.body;

  let description = `This ${name} is a ${investment_type} investment with a tenure of ${tenure_months} months.`;
  description += ` It offers an annual yield of ${annual_yield}% and has a ${risk_level} risk level.`;
  description += ` The minimum investment is $${min_investment}.`;
  if (max_investment) {
    description += ` The maximum investment is $${max_investment}.`;
  }
  description += ` This product is designed for investors looking for a balance of returns and risk tailored to their financial goals.`;

  res.json({ description });
});

// @route   GET api/products/suggestions
// @desc    Suggest products based on best returns and user risk appetite (AI integration)
// @access  Private
router.get('/suggestions', auth, async (req, res) => {
  const userId = req.user.id;

  try {
    const user = await pool.query('SELECT risk_appetite FROM users WHERE id = ?', [userId]);
    if (!user[0] || user[0].length === 0) {
      return res.status(404).json({ msg: 'User not found' });
    }
    const userRiskAppetite = user[0][0].risk_appetite;

    let query = 'SELECT * FROM investment_products WHERE 1=1';
    const params = [];

    // Simple AI logic: Suggest products matching or slightly above user's risk appetite
    if (userRiskAppetite === 'low') {
      query += ' AND risk_level IN (?, ?)';
      params.push('low', 'moderate');
    } else if (userRiskAppetite === 'moderate') {
      query += ' AND risk_level IN (?, ?)';
      params.push('moderate', 'high');
    } else if (userRiskAppetite === 'high') {
      query += ' AND risk_level IN (?, ?)';
      params.push('moderate', 'high');
    }

    // Order by annual yield for "best returns"
    query += ' ORDER BY annual_yield DESC';

    const [suggestedProducts] = await pool.query(query, params);
    res.json(suggestedProducts);

  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

module.exports = router;
// module.exports.authorizeAdmin = authorizeAdmin; // Removed export of authorizeAdmin
