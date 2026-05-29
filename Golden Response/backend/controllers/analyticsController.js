const mongoose = require('mongoose');
const Income = require('../models/Income');
const Expense = require('../models/Expense');
const Budget = require('../models/Budget');

// @desc    Get dashboard metrics (cards, lists, recent records)
// @route   GET /api/analytics/dashboard
// @access  Private
const getDashboardData = async (req, res, next) => {
  try {
    const userIdObj = new mongoose.Types.ObjectId(req.user.id);

    // 1. Calculate overall totals (using aggregate)
    const incomeAgg = await Income.aggregate([
      { $match: { userId: userIdObj } },
      { $group: { _id: null, total: { $sum: '$amount' } } }
    ]);

    const expenseAgg = await Expense.aggregate([
      { $match: { userId: userIdObj } },
      { $group: { _id: null, total: { $sum: '$amount' } } }
    ]);

    const totalIncome = incomeAgg[0]?.total || 0;
    const totalExpense = expenseAgg[0]?.total || 0;
    const balance = totalIncome - totalExpense;

    // 2. Fetch 5 recent income and 5 recent expense records
    const recentIncomes = await Income.find({ userId: req.user.id })
      .sort({ date: -1, createdAt: -1 })
      .limit(5);

    const recentExpenses = await Expense.find({ userId: req.user.id })
      .sort({ date: -1, createdAt: -1 })
      .limit(5);

    // 3. Current month budget status
    const currentDate = new Date();
    const currentMonth = currentDate.getMonth() + 1; // 1-12
    const currentYear = currentDate.getFullYear();

    const budget = await Budget.findOne({
      userId: req.user.id,
      month: currentMonth,
      year: currentYear
    });

    const startOfMonth = new Date(currentYear, currentMonth - 1, 1);
    const endOfMonth = new Date(currentYear, currentMonth, 0, 23, 59, 59, 999);

    const currentMonthExpensesAgg = await Expense.aggregate([
      {
        $match: {
          userId: userIdObj,
          date: { $gte: startOfMonth, $lte: endOfMonth }
        }
      },
      {
        $group: {
          _id: null,
          total: { $sum: '$amount' }
        }
      }
    ]);
    const currentMonthSpent = currentMonthExpensesAgg[0]?.total || 0;

    const budgetStatus = {
      month: currentMonth,
      year: currentYear,
      limit: budget ? budget.amount : 0,
      spent: currentMonthSpent,
      percentage: budget && budget.amount > 0 ? parseFloat(((currentMonthSpent / budget.amount) * 100).toFixed(2)) : 0
    };

    // 4. Top expense categories for all-time
    const topCategoriesAgg = await Expense.aggregate([
      { $match: { userId: userIdObj } },
      { $group: { _id: '$category', total: { $sum: '$amount' } } },
      { $sort: { total: -1 } }
    ]);

    const topCategories = topCategoriesAgg.map(cat => ({
      category: cat._id,
      amount: cat.total
    }));

    res.json({
      success: true,
      data: {
        totalIncome,
        totalExpense,
        balance,
        recentIncomes,
        recentExpenses,
        budgetStatus,
        topCategories
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get monthly income vs expense aggregations for a specific year
// @route   GET /api/analytics/monthly
// @access  Private
const getMonthlyAnalytics = async (req, res, next) => {
  const year = parseInt(req.query.year, 10) || new Date().getFullYear();

  try {
    const userIdObj = new mongoose.Types.ObjectId(req.user.id);
    const startOfYear = new Date(year, 0, 1);
    const endOfYear = new Date(year, 11, 31, 23, 59, 59, 999);

    // Aggregate income by month
    const incomeMonthly = await Income.aggregate([
      {
        $match: {
          userId: userIdObj,
          date: { $gte: startOfYear, $lte: endOfYear }
        }
      },
      {
        $group: {
          _id: { $month: '$date' },
          total: { $sum: '$amount' }
        }
      }
    ]);

    // Aggregate expense by month
    const expenseMonthly = await Expense.aggregate([
      {
        $match: {
          userId: userIdObj,
          date: { $gte: startOfYear, $lte: endOfYear }
        }
      },
      {
        $group: {
          _id: { $month: '$date' },
          total: { $sum: '$amount' }
        }
      }
    ]);

    // Format output data into 12 months array
    const monthlySummary = Array.from({ length: 12 }, (_, i) => {
      const monthNum = i + 1;
      const monthName = new Date(year, i).toLocaleString('default', { month: 'short' });
      return {
        month: monthNum,
        monthName,
        income: 0,
        expense: 0
      };
    });

    incomeMonthly.forEach(item => {
      if (item._id >= 1 && item._id <= 12) {
        monthlySummary[item._id - 1].income = item.total;
      }
    });

    expenseMonthly.forEach(item => {
      if (item._id >= 1 && item._id <= 12) {
        monthlySummary[item._id - 1].expense = item.total;
      }
    });

    res.json({
      success: true,
      data: monthlySummary
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get category-wise breakdown of expenses for a month and year
// @route   GET /api/analytics/category
// @access  Private
const getCategoryAnalytics = async (req, res, next) => {
  const month = parseInt(req.query.month, 10) || (new Date().getMonth() + 1);
  const year = parseInt(req.query.year, 10) || new Date().getFullYear();

  if (month < 1 || month > 12 || year < 2000) {
    return res.status(400).json({
      success: false,
      message: 'Please provide a valid month (1-12) and year (>= 2000)'
    });
  }

  try {
    const userIdObj = new mongoose.Types.ObjectId(req.user.id);
    const startOfMonth = new Date(year, month - 1, 1);
    const endOfMonth = new Date(year, month, 0, 23, 59, 59, 999);

    const categoryAgg = await Expense.aggregate([
      {
        $match: {
          userId: userIdObj,
          date: { $gte: startOfMonth, $lte: endOfMonth }
        }
      },
      {
        $group: {
          _id: '$category',
          total: { $sum: '$amount' }
        }
      },
      {
        $sort: { total: -1 }
      }
    ]);

    const formattedData = categoryAgg.map(cat => ({
      category: cat._id,
      amount: cat.total
    }));

    res.json({
      success: true,
      data: formattedData
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getDashboardData,
  getMonthlyAnalytics,
  getCategoryAnalytics
};
