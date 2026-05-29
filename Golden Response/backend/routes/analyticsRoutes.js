const express = require('express');
const {
  getDashboardData,
  getMonthlyAnalytics,
  getCategoryAnalytics
} = require('../controllers/analyticsController');
const { protect } = require('../middleware/auth');

const router = express.Router();

// Protect all routes
router.use(protect);

router.get('/dashboard', getDashboardData);
router.get('/monthly', getMonthlyAnalytics);
router.get('/category', getCategoryAnalytics);

module.exports = router;
