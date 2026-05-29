const express = require('express');
const { body } = require('express-validator');
const {
  getExpenses,
  getExpenseById,
  createExpense,
  updateExpense,
  deleteExpense
} = require('../controllers/expenseController');
const { protect } = require('../middleware/auth');

const router = express.Router();

// Enforce authentication for all endpoints
router.use(protect);

const validCategories = [
  'Food',
  'Transportation',
  'Shopping',
  'Entertainment',
  'Healthcare',
  'Bills',
  'Education',
  'Other'
];

router.route('/')
  .get(getExpenses)
  .post(
    [
      body('amount').isFloat({ gt: 0 }).withMessage('Amount must be a positive number'),
      body('category').isIn(validCategories).withMessage('Invalid expense category'),
      body('description').trim().notEmpty().withMessage('Description is required'),
      body('date').isISO8601().withMessage('Please provide a valid ISO 8601 date')
    ],
    createExpense
  );

router.route('/:id')
  .get(getExpenseById)
  .put(
    [
      body('amount').optional().isFloat({ gt: 0 }).withMessage('Amount must be a positive number'),
      body('category').optional().isIn(validCategories).withMessage('Invalid expense category'),
      body('description').optional().trim().notEmpty().withMessage('Description cannot be empty'),
      body('date').optional().isISO8601().withMessage('Please provide a valid ISO 8601 date')
    ],
    updateExpense
  )
  .delete(deleteExpense);

module.exports = router;
