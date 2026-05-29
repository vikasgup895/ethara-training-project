const express = require('express');
const { body } = require('express-validator');
const {
  getIncomes,
  getIncomeById,
  createIncome,
  updateIncome,
  deleteIncome
} = require('../controllers/incomeController');
const { protect } = require('../middleware/auth');

const router = express.Router();

// Enforce authentication for all endpoints
router.use(protect);

router.route('/')
  .get(getIncomes)
  .post(
    [
      body('amount').isFloat({ gt: 0 }).withMessage('Amount must be a positive number'),
      body('category').isIn(['Salary', 'Freelance', 'Investment', 'Business', 'Other']).withMessage('Invalid income category'),
      body('source').trim().notEmpty().withMessage('Source is required'),
      body('date').isISO8601().withMessage('Please provide a valid ISO 8601 date')
    ],
    createIncome
  );

router.route('/:id')
  .get(getIncomeById)
  .put(
    [
      body('amount').optional().isFloat({ gt: 0 }).withMessage('Amount must be a positive number'),
      body('category').optional().isIn(['Salary', 'Freelance', 'Investment', 'Business', 'Other']).withMessage('Invalid income category'),
      body('source').optional().trim().notEmpty().withMessage('Source cannot be empty'),
      body('date').optional().isISO8601().withMessage('Please provide a valid ISO 8601 date')
    ],
    updateIncome
  )
  .delete(deleteIncome);

module.exports = router;
