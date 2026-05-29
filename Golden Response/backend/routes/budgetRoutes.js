const express = require('express');
const { body } = require('express-validator');
const {
  getBudget,
  getAllBudgets,
  createBudget,
  updateBudget
} = require('../controllers/budgetController');
const { protect } = require('../middleware/auth');

const router = express.Router();

// Enforce authentication for all endpoints
router.use(protect);

router.route('/')
  .get(getBudget)
  .post(
    [
      body('month').isInt({ min: 1, max: 12 }).withMessage('Month must be an integer between 1 and 12'),
      body('year').isInt({ min: 2000 }).withMessage('Year must be an integer greater than or equal to 2000'),
      body('amount').isFloat({ min: 0 }).withMessage('Amount must be a non-negative number')
    ],
    createBudget
  );

router.get('/list', getAllBudgets);

router.put(
  '/:id',
  [
    body('amount').isFloat({ min: 0 }).withMessage('Amount must be a non-negative number')
  ],
  updateBudget
);

module.exports = router;
