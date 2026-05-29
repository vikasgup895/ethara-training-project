const { validationResult } = require('express-validator');
const Budget = require('../models/Budget');

// @desc    Get budget for a specific month and year
// @route   GET /api/budget
// @access  Private
const getBudget = async (req, res, next) => {
  const month = parseInt(req.query.month, 10);
  const year = parseInt(req.query.year, 10);

  if (!month || !year || month < 1 || month > 12 || year < 2000) {
    return res.status(400).json({
      success: false,
      message: 'Please provide a valid month (1-12) and year (>= 2000) as query parameters'
    });
  }

  try {
    const budget = await Budget.findOne({ userId: req.user.id, month, year });
    res.json({
      success: true,
      data: budget || null
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all budgets for user
// @route   GET /api/budget/list
// @access  Private
const getAllBudgets = async (req, res, next) => {
  try {
    const budgets = await Budget.find({ userId: req.user.id }).sort({ year: -1, month: -1 });
    res.json({
      success: true,
      data: budgets
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create budget for a specific month and year
// @route   POST /api/budget
// @access  Private
const createBudget = async (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: errors.array().map(err => err.msg).join(', ')
    });
  }

  const { month, year, amount } = req.body;

  try {
    // Check if duplicate exists before saving to satisfy the custom 409 conflict requirement
    const duplicate = await Budget.findOne({ userId: req.user.id, month, year });
    if (duplicate) {
      return res.status(409).json({
        success: false,
        message: 'A budget has already been established for this month and year. Please update the existing budget amount instead.'
      });
    }

    const budget = await Budget.create({
      userId: req.user.id,
      month,
      year,
      amount
    });

    res.status(201).json({
      success: true,
      data: budget
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update budget amount
// @route   PUT /api/budget/:id
// @access  Private
const updateBudget = async (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: errors.array().map(err => err.msg).join(', ')
    });
  }

  const { amount } = req.body;

  try {
    let budget = await Budget.findOne({ _id: req.params.id, userId: req.user.id });
    if (!budget) {
      return res.status(404).json({
        success: false,
        message: 'Budget record not found'
      });
    }

    budget.amount = amount;
    const updatedBudget = await budget.save();

    res.json({
      success: true,
      data: updatedBudget
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getBudget,
  getAllBudgets,
  createBudget,
  updateBudget
};
