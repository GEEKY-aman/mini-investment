const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const pool = require('../config/db');
const Investment = require('../models/investment');
const Product = require('../models/product');
const User = require('../models/user');

router.use((req, res, next) => {
  console.log(`[Investments Router] ${req.method} ${req.originalUrl}`);
  next();
});

// @route   POST api/investments
// @desc    User invests in a product
// @access  Private
router.post('/', auth, async (req, res) => {
  const { product_id, amount } = req.body;
  const user_id = req.user.id;

  try {
    // Business rule: Cannot invest more than balance
    const user = await User.findById(user_id);
    if (!user) {
      return res.status(404).json({ msg: 'User not found' });
    }
    if (user.balance < amount) {
      return res.status(400).json({ msg: 'Insufficient balance to make this investment' });
    }

    const product = await Product.findById(product_id);
    if (!product) {
      return res.status(404).json({ msg: 'Investment product not found' });
    }

    if (amount < product.min_investment) {
      return res.status(400).json({ msg: `Investment amount must be at least ${product.min_investment}` });
    }
    if (product.max_investment && amount > product.max_investment) {
      return res.status(400).json({ msg: `Investment amount cannot exceed ${product.max_investment}` });
    }

    const expected_return = amount * (product.annual_yield / 100) * (product.tenure_months / 12);
    const maturity_date = new Date();
    maturity_date.setMonth(maturity_date.getMonth() + product.tenure_months);

    const newInvestment = await Investment.create({
      user_id, product_id, amount, expected_return, maturity_date
    });

    // Deduct amount from user balance
    await pool.query('UPDATE users SET balance = balance - ? WHERE id = ?', [amount, user_id]);

    res.json(newInvestment);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

router.get('/', auth, async (req, res) => {
  try {
    const investments = await Investment.findByUserId(req.user.id);
    res.json(investments);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

// @route   GET api/investments/portfolio
// @desc    Fetch user portfolio (investments + returns)
// @access  Private
router.get('/portfolio', auth, async (req, res) => {
  const user_id = req.user.id;

  try {
    console.log(`[API] Fetching real portfolio for user: ${user_id}`);
    const investments = await Investment.getPortfolioByUserId(user_id);
    res.json(investments);
  } catch (err) {
    console.error(err.message);
    console.error(`[API] Error fetching portfolio for user ${user_id}:`, err);
    res.status(500).send('Server error');
  }
});

// @route   GET api/investments/portfolio/insights
// @desc    Generate portfolio insights (AI integration)
// @access  Private
router.get('/portfolio/insights', auth, async (req, res) => {
  const user_id = req.user.id;
  try {
    console.log(`[API] Fetching real portfolio insights for user: ${user_id}`);
    // For now, return a basic insight. Real AI integration would go here.
    const insights = await Investment.getPortfolioInsights(user_id);
    res.json({ insights });
  } catch (err) {
    console.error(err.message);
    console.error(`[API] Error fetching portfolio insights for user ${user_id}:`, err);
    res.status(500).send('Server error');
  }
});

// @route   GET api/investments/portfolio/summary
// @desc    Get portfolio summary for dashboard
// @access  Private
router.get('/portfolio/summary', auth, async (req, res) => {
  const user_id = req.user.id;
  try {
    console.log(`[API] Fetching real portfolio summary for user: ${user_id}`);
    const summary = await Investment.getPortfolioSummary(user_id);
    res.json(summary);
  } catch (err) {
    console.error(err.message);
    console.error(`[API] Error fetching portfolio summary for user ${user_id}:`, err);
    res.status(500).send('Server error');
  }
});

// @route   GET api/investments/portfolio/distribution
// @desc    Get portfolio distribution for dashboard charts
// @access  Private
router.get('/portfolio/distribution', auth, async (req, res) => {
  const user_id = req.user.id;
  try {
    console.log(`[API] Fetching real portfolio distribution for user: ${user_id}`);
    const distribution = await Investment.getPortfolioDistribution(user_id);
    res.json(distribution);
  } catch (err) {
    console.error(err.message);
    console.error(`[API] Error fetching portfolio distribution for user ${user_id}:`, err);
    res.status(500).send('Server error');
  }
});

// @route   GET api/investments/portfolio/performance
// @desc    Get portfolio performance data for dashboard charts
// @access  Private
router.get('/portfolio/performance', auth, async (req, res) => {
  const user_id = req.user.id;
  try {
    console.log(`[API] Fetching real portfolio performance for user: ${user_id}`);
    const performanceData = await Investment.getPortfolioPerformance(user_id);
    res.json(performanceData);
  } catch (err) {
    console.error(err.message);
    console.error(`[API] Error fetching portfolio performance for user ${user_id}:`, err);
    res.status(500).send('Server error');
  }
});

module.exports = router;