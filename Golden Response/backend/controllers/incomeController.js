const { validationResult } = require('express-validator');
const Income = require('../models/Income');

// @desc    Get all incomes (with filters & pagination)
// @route   GET /api/income
// @access  Private
const getIncomes = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 20;
    const skip = (page - 1) * limit;

    // Filter by authenticated user
    const query = { userId: req.user.id };

    // Filter by category
    if (req.query.category) {
      query.category = req.query.category;
    }

    // Filter by date range
    if (req.query.startDate || req.query.endDate) {
      query.date = {};
      if (req.query.startDate) {
        query.date.$gte = new Date(req.query.startDate);
      }
      if (req.query.endDate) {
        // Set to end of the day to capture all records on that date
        const end = new Date(req.query.endDate);
        end.setHours(23, 59, 59, 999);
        query.date.$lte = end;
      }
    }

    const total = await Income.countDocuments(query);
    const incomes = await Income.find(query)
      .sort({ date: -1, createdAt: -1 })
      .skip(skip)
      .limit(limit);

    res.json({
      success: true,
      data: {
        incomes,
        pagination: {
          page,
          limit,
          total,
          pages: Math.ceil(total / limit)
        }
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single income by ID
// @route   GET /api/income/:id
// @access  Private
const getIncomeById = async (req, res, next) => {
  try {
    const income = await Income.findOne({ _id: req.params.id, userId: req.user.id });
    if (!income) {
      return res.status(404).json({
        success: false,
        message: 'Income record not found'
      });
    }

    res.json({
      success: true,
      data: income
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create income record
// @route   POST /api/income
// @access  Private
const createIncome = async (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: errors.array().map(err => err.msg).join(', ')
    });
  }

  const { amount, category, source, date, notes } = req.body;

  try {
    const income = await Income.create({
      userId: req.user.id,
      amount,
      category,
      source,
      date,
      notes
    });

    res.status(201).json({
      success: true,
      data: income
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update income record
// @route   PUT /api/income/:id
// @access  Private
const updateIncome = async (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: errors.array().map(err => err.msg).join(', ')
    });
  }

  const { amount, category, source, date, notes } = req.body;

  try {
    let income = await Income.findOne({ _id: req.params.id, userId: req.user.id });
    if (!income) {
      return res.status(404).json({
        success: false,
        message: 'Income record not found'
      });
    }

    // Update fields
    if (amount !== undefined) income.amount = amount;
    if (category) income.category = category;
    if (source) income.source = source;
    if (date) income.date = date;
    if (notes !== undefined) income.notes = notes;

    const updatedIncome = await income.save();

    res.json({
      success: true,
      data: updatedIncome
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete income record
// @route   DELETE /api/income/:id
// @access  Private
const deleteIncome = async (req, res, next) => {
  try {
    const income = await Income.findOne({ _id: req.params.id, userId: req.user.id });
    if (!income) {
      return res.status(404).json({
        success: false,
        message: 'Income record not found'
      });
    }

    await income.deleteOne();

    res.json({
      success: true,
      data: { id: req.params.id }
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getIncomes,
  getIncomeById,
  createIncome,
  updateIncome,
  deleteIncome
};
