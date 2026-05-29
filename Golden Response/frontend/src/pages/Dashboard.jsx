import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import {
  TrendingUp,
  TrendingDown,
  Scale,
  Calendar,
  AlertCircle,
  PlusCircle,
  ChevronRight,
  ArrowRight
} from 'lucide-react';

const Dashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchDashboardData = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get('/analytics/dashboard');
      if (res.data.success) {
        setData(res.data.data);
      }
    } catch (err) {
      console.error('Error fetching dashboard data:', err);
      setError(err.response?.data?.message || 'Failed to load dashboard metrics.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  if (loading) {
    return (
      <div className="flex-1 flex items-center justify-center p-8 bg-brand-bg">
        <div className="flex flex-col items-center">
          <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-brand-accent mb-4"></div>
          <p className="text-sm font-medium text-gray-500">Calculating financial overview...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex-1 p-6 md:p-8 bg-brand-bg">
        <div className="p-4 bg-red-50 border border-red-200 rounded-lg flex items-start space-x-3 max-w-2xl mx-auto mt-12">
          <AlertCircle className="text-red-500 flex-shrink-0 mt-0.5" size={20} />
          <div>
            <h3 className="font-semibold text-red-800">Connection Error</h3>
            <p className="text-sm text-red-700 mt-1">{error}</p>
            <button
              onClick={fetchDashboardData}
              className="mt-3 px-3 py-1.5 bg-red-600 hover:bg-red-700 text-white rounded text-xs font-semibold transition-colors"
            >
              Try Again
            </button>
          </div>
        </div>
      </div>
    );
  }

  const {
    totalIncome,
    totalExpense,
    balance,
    recentIncomes,
    recentExpenses,
    budgetStatus,
    topCategories
  } = data;

  // Merge, label, and sort recent transactions
  const combinedTransactions = [
    ...recentIncomes.map((inc) => ({
      id: inc._id,
      type: 'income',
      label: inc.source,
      category: inc.category,
      amount: inc.amount,
      date: new Date(inc.date),
      notes: inc.notes
    })),
    ...recentExpenses.map((exp) => ({
      id: exp._id,
      type: 'expense',
      label: exp.description,
      category: exp.category,
      amount: exp.amount,
      date: new Date(exp.date),
      notes: exp.notes
    }))
  ];

  // Sort by date descending
  combinedTransactions.sort((a, b) => b.date - a.date);
  const recentTransactions = combinedTransactions.slice(0, 5);

  const isDataEmpty = totalIncome === 0 && totalExpense === 0;

  // Formatting helper
  const formatCurrency = (value) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(value);
  };

  const getMonthName = (m) => {
    return new Date(2000, m - 1).toLocaleString('default', { month: 'long' });
  };

  return (
    <div className="flex-1 p-6 md:p-8 space-y-8 bg-brand-bg max-w-7xl mx-auto w-full">
      {/* 1. Header / Date info */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-4 sm:space-y-0 border-b border-gray-200 pb-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 tracking-tight">Financial Summary</h2>
          <p className="text-sm text-gray-500 mt-1">Real-time breakdown of your capital flow.</p>
        </div>
        <div className="flex items-center space-x-2 text-sm text-gray-500 bg-white border border-gray-200 rounded-md px-3 py-1.5 shadow-sm self-start">
          <Calendar size={16} className="text-gray-400" />
          <span>Today: {new Date().toLocaleDateString('default', { dateStyle: 'medium' })}</span>
        </div>
      </div>

      {/* Empty State Guidance */}
      {isDataEmpty ? (
        <div className="bg-white border border-gray-200 rounded-lg p-12 text-center shadow-sm max-w-3xl mx-auto">
          <Scale className="mx-auto text-brand-accent mb-4" size={48} />
          <h3 className="text-xl font-bold text-gray-900">Welcome to ExpensePro!</h3>
          <p className="text-gray-500 text-sm max-w-md mx-auto mt-2 leading-relaxed">
            Configure your cash flow by logging your initial earnings or recording shopping receipts. Set budgets to keep track of spending goals.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-4">
            <Link to="/income" className="btn-primary flex items-center">
              <PlusCircle size={16} className="mr-2" />
              Add Income
            </Link>
            <Link to="/expenses" className="btn-secondary flex items-center">
              <PlusCircle size={16} className="mr-2" />
              Add Expense
            </Link>
            <Link to="/budgets" className="btn-secondary flex items-center">
              <PlusCircle size={16} className="mr-2" />
              Configure Budget
            </Link>
          </div>
        </div>
      ) : (
        <>
          {/* 2. Key Metric Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Total Income Card */}
            <div className="finance-card flex items-start justify-between">
              <div className="space-y-2">
                <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Total Income</p>
                <p className="text-2xl font-bold text-emerald-600">{formatCurrency(totalIncome)}</p>
                <p className="text-xs text-gray-400">All-time lifetime earnings</p>
              </div>
              <div className="p-3 bg-emerald-50 rounded-md text-emerald-600">
                <TrendingUp size={20} />
              </div>
            </div>

            {/* Total Expense Card */}
            <div className="finance-card flex items-start justify-between">
              <div className="space-y-2">
                <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Total Expenses</p>
                <p className="text-2xl font-bold text-red-600">{formatCurrency(totalExpense)}</p>
                <p className="text-xs text-gray-400">All-time lifetime expenditures</p>
              </div>
              <div className="p-3 bg-red-50 rounded-md text-red-600">
                <TrendingDown size={20} />
              </div>
            </div>

            {/* Net Balance Card */}
            <div className="finance-card flex items-start justify-between">
              <div className="space-y-2">
                <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Net Balance</p>
                <p className={`text-2xl font-bold ${balance >= 0 ? 'text-brand-accent' : 'text-red-700'}`}>
                  {formatCurrency(balance)}
                </p>
                <p className="text-xs text-gray-400">Assets net surplus</p>
              </div>
              <div className="p-3 bg-indigo-50 rounded-md text-brand-accent">
                <Scale size={20} />
              </div>
            </div>
          </div>

          {/* 3. Budget Status & Category Distribution */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Monthly Budget Utilization */}
            <div className="finance-card flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between pb-4 border-b border-gray-100">
                  <h3 className="font-bold text-gray-900 text-base">
                    Budget Cap — {getMonthName(budgetStatus.month)} {budgetStatus.year}
                  </h3>
                  <Link
                    to="/budgets"
                    className="text-xs font-semibold text-brand-accent hover:text-brand-accentHover flex items-center"
                  >
                    Manage Budgets <ChevronRight size={14} className="ml-0.5" />
                  </Link>
                </div>

                <div className="mt-6 space-y-4">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">Monthly Spending:</span>
                    <span className="font-semibold text-gray-900">
                      {formatCurrency(budgetStatus.spent)}{' '}
                      <span className="font-normal text-gray-400">
                        of {budgetStatus.limit > 0 ? formatCurrency(budgetStatus.limit) : 'Not Configured'}
                      </span>
                    </span>
                  </div>

                  {/* Progress bar */}
                  {budgetStatus.limit > 0 ? (
                    <div>
                      <div className="w-full bg-gray-100 rounded-full h-3.5 overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all duration-500 ${
                            budgetStatus.percentage >= 100
                              ? 'bg-red-600'
                              : budgetStatus.percentage >= 85
                              ? 'bg-amber-500'
                              : 'bg-brand-accent'
                          }`}
                          style={{ width: `${Math.min(budgetStatus.percentage, 100)}%` }}
                        ></div>
                      </div>
                      <div className="flex justify-between items-center mt-2">
                        <span className="text-xs text-gray-400">{budgetStatus.percentage}% consumed</span>
                        {budgetStatus.percentage >= 100 && (
                          <span className="text-xs font-semibold text-red-600 flex items-center">
                            <AlertCircle size={12} className="mr-1" /> Budget exceeded!
                          </span>
                        )}
                      </div>
                    </div>
                  ) : (
                    <div className="p-4 bg-gray-50 border border-gray-100 rounded-md text-center">
                      <p className="text-sm text-gray-500">
                        You have not established a spending target for {getMonthName(budgetStatus.month)}.
                      </p>
                      <Link to="/budgets" className="mt-2 inline-block text-xs font-bold text-brand-accent hover:underline">
                        Create Monthly Budget
                      </Link>
                    </div>
                  )}
                </div>
              </div>

              <div className="mt-6 pt-4 border-t border-gray-100 text-xs text-gray-400">
                Resets automatically at the start of each month.
              </div>
            </div>

            {/* Top Spending Categories List */}
            <div className="finance-card flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between pb-4 border-b border-gray-100">
                  <h3 className="font-bold text-gray-900 text-base">Top Categories</h3>
                  <Link
                    to="/analytics"
                    className="text-xs font-semibold text-brand-accent hover:text-brand-accentHover flex items-center"
                  >
                    View Breakdown <ChevronRight size={14} className="ml-0.5" />
                  </Link>
                </div>

                <div className="mt-6 space-y-4">
                  {topCategories.length > 0 ? (
                    topCategories.slice(0, 4).map((cat, index) => {
                      const maxAmount = topCategories[0]?.amount || 1;
                      const percentOfMax = (cat.amount / maxAmount) * 100;
                      return (
                        <div key={cat.category} className="space-y-1.5">
                          <div className="flex justify-between text-sm">
                            <span className="font-medium text-gray-700">{cat.category}</span>
                            <span className="font-semibold text-gray-900">{formatCurrency(cat.amount)}</span>
                          </div>
                          <div className="w-full bg-gray-100 rounded-full h-2 overflow-hidden">
                            <div
                              className="h-full bg-gray-400 rounded-full transition-all duration-300"
                              style={{ width: `${percentOfMax}%` }}
                            ></div>
                          </div>
                        </div>
                      );
                    })
                  ) : (
                    <div className="py-8 text-center text-sm text-gray-400">
                      No expense breakdowns to list yet.
                    </div>
                  )}
                </div>
              </div>

              <div className="mt-6 pt-4 border-t border-gray-100 text-xs text-gray-400">
                Totals computed based on overall expenses.
              </div>
            </div>
          </div>

          {/* 4. Recent Transactions Table */}
          <div className="finance-card">
            <div className="flex items-center justify-between pb-4 border-b border-gray-100 mb-6">
              <div>
                <h3 className="font-bold text-gray-900 text-base">Recent Ledger Records</h3>
                <p className="text-xs text-gray-400 mt-0.5">Quick lookup of your last 5 transactions.</p>
              </div>
              <div className="flex space-x-3">
                <Link
                  to="/income"
                  className="px-3 py-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 rounded text-xs font-semibold transition-colors flex items-center"
                >
                  Manage Income
                </Link>
                <Link
                  to="/expenses"
                  className="px-3 py-1.5 bg-red-50 hover:bg-red-100 text-red-700 rounded text-xs font-semibold transition-colors flex items-center"
                >
                  Manage Expenses
                </Link>
              </div>
            </div>

            {recentTransactions.length > 0 ? (
              <div className="finance-table-wrapper">
                <table className="finance-table">
                  <thead>
                    <tr>
                      <th>Date</th>
                      <th>Reference Label</th>
                      <th>Category</th>
                      <th>Transaction Type</th>
                      <th className="numeric">Amount</th>
                    </tr>
                  </thead>
                  <tbody>
                    {recentTransactions.map((tx) => (
                      <tr key={tx.id}>
                        <td>{tx.date.toLocaleDateString(undefined, { dateStyle: 'medium' })}</td>
                        <td className="font-medium text-gray-900">
                          <div>
                            <p>{tx.label}</p>
                            {tx.notes && <p className="text-xs text-gray-400 mt-0.5 font-normal">{tx.notes}</p>}
                          </div>
                        </td>
                        <td>
                          <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-700 border border-gray-200">
                            {tx.category}
                          </span>
                        </td>
                        <td>
                          <span
                            className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-semibold ${
                              tx.type === 'income'
                                ? 'bg-emerald-50 text-emerald-700 border border-emerald-100'
                                : 'bg-red-50 text-red-700 border border-red-100'
                            }`}
                          >
                            {tx.type === 'income' ? 'Income' : 'Expense'}
                          </span>
                        </td>
                        <td className={`numeric ${tx.type === 'income' ? 'text-emerald-600' : 'text-red-600'}`}>
                          {tx.type === 'income' ? '+' : '-'}
                          {formatCurrency(tx.amount)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="py-8 text-center text-sm text-gray-400">
                No ledger transactions recorded yet.
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
};

export default Dashboard;
