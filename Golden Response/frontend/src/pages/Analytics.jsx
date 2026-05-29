import React, { useState, useEffect } from 'react';
import api from '../api/axios';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell
} from 'recharts';
import { BarChart3, PieChart as PieIcon, Calendar, Filter, RefreshCw, Info } from 'lucide-react';

const Analytics = () => {
  // 1. Year bar chart states
  const [monthlyYear, setMonthlyYear] = useState(new Date().getFullYear());
  const [monthlyData, setMonthlyData] = useState([]);
  const [monthlyLoading, setMonthlyLoading] = useState(true);
  const [monthlyError, setMonthlyError] = useState(null);

  // 2. Category doughnut states
  const [categoryMonth, setCategoryMonth] = useState(new Date().getMonth() + 1);
  const [categoryYear, setCategoryYear] = useState(new Date().getFullYear());
  const [categoryData, setCategoryData] = useState([]);
  const [categoryLoading, setCategoryLoading] = useState(true);
  const [categoryError, setCategoryError] = useState(null);

  const years = [2024, 2025, 2026, 2027, 2028];
  const months = [
    { value: 1, label: 'Jan' },
    { value: 2, label: 'Feb' },
    { value: 3, label: 'Mar' },
    { value: 4, label: 'Apr' },
    { value: 5, label: 'May' },
    { value: 6, label: 'Jun' },
    { value: 7, label: 'Jul' },
    { value: 8, label: 'Aug' },
    { value: 9, label: 'Sep' },
    { value: 10, label: 'Oct' },
    { value: 11, label: 'Nov' },
    { value: 12, label: 'Dec' }
  ];

  // Specific colors mapped to individual categories
  const CATEGORY_COLORS = {
    'Food': '#ef4444',          // Red
    'Transportation': '#f97316',  // Orange
    'Shopping': '#eab308',        // Yellow
    'Entertainment': '#a855f7',   // Purple
    'Healthcare': '#10b981',      // Emerald
    'Bills': '#3b82f6',           // Blue
    'Education': '#6366f1',       // Indigo
    'Other': '#6b7280'            // Gray
  };

  const fallbackColors = ['#14b8a6', '#06b6d4', '#ec4899', '#f43f5e'];

  const getCategoryColor = (catName, idx) => {
    return CATEGORY_COLORS[catName] || fallbackColors[idx % fallbackColors.length];
  };

  const fetchMonthlyData = async () => {
    setMonthlyLoading(true);
    setMonthlyError(null);
    try {
      const res = await api.get('/analytics/monthly', { params: { year: monthlyYear } });
      if (res.data.success) {
        setMonthlyData(res.data.data);
      }
    } catch (err) {
      console.error('Error fetching monthly analytics:', err);
      setMonthlyError(err.response?.data?.message || 'Failed to retrieve monthly trends.');
    } finally {
      setMonthlyLoading(false);
    }
  };

  const fetchCategoryData = async () => {
    setCategoryLoading(true);
    setCategoryError(null);
    try {
      const res = await api.get('/analytics/category', {
        params: { month: categoryMonth, year: categoryYear }
      });
      if (res.data.success) {
        setCategoryData(res.data.data);
      }
    } catch (err) {
      console.error('Error fetching category analytics:', err);
      setCategoryError(err.response?.data?.message || 'Failed to retrieve category breakout.');
    } finally {
      setCategoryLoading(false);
    }
  };

  // Trigger monthly fetch when the year changes
  useEffect(() => {
    fetchMonthlyData();
  }, [monthlyYear]);

  // Trigger category fetch when month/year changes
  useEffect(() => {
    fetchCategoryData();
  }, [categoryMonth, categoryYear]);

  const formatCurrency = (value) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(value);
  };

  return (
    <div className="flex-1 p-6 md:p-8 space-y-8 bg-brand-bg max-w-7xl mx-auto w-full">
      {/* Header */}
      <div className="border-b border-gray-200 pb-4">
        <h2 className="text-2xl font-bold text-gray-900 tracking-tight">Insights & Analytics</h2>
        <p className="text-sm text-gray-500 mt-1">Review spending categories, compare income versus expense curves, and study historical reports.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Span: Income vs Expense Monthly Bar Chart */}
        <div className="finance-card lg:col-span-2 flex flex-col justify-between">
          <div>
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between pb-4 border-b border-gray-100 mb-6 space-y-3 sm:space-y-0">
              <div className="flex items-center space-x-2">
                <BarChart3 className="text-brand-accent" size={18} />
                <h3 className="font-bold text-gray-950 text-base">Monthly Cash Flow</h3>
              </div>
              
              {/* Year Select Selector */}
              <div className="flex items-center space-x-2">
                <span className="text-xs font-semibold text-gray-500 uppercase">Year:</span>
                <select
                  disabled={monthlyLoading}
                  className="form-input !py-1 !px-2.5 !text-xs !w-auto bg-gray-50"
                  value={monthlyYear}
                  onChange={(e) => setMonthlyYear(parseInt(e.target.value, 10))}
                >
                  {years.map((y) => (
                    <option key={y} value={y}>
                      {y}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {monthlyLoading ? (
              <div className="h-80 flex items-center justify-center">
                <RefreshCw className="animate-spin text-brand-accent mr-3" size={24} />
                <span className="text-gray-500 text-sm font-semibold">Compiling monthly metrics...</span>
              </div>
            ) : monthlyError ? (
              <div className="h-80 flex items-center justify-center text-sm text-red-600 font-semibold bg-red-50/50 rounded-lg border border-red-100 p-4 text-center">
                {monthlyError}
              </div>
            ) : (
              <div className="h-80 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={monthlyData}
                    margin={{ top: 10, right: 10, left: -10, bottom: 0 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6" />
                    <XAxis dataKey="monthName" stroke="#9ca3af" fontSize={12} tickLine={false} />
                    <YAxis
                      stroke="#9ca3af"
                      fontSize={11}
                      tickLine={false}
                      axisLine={false}
                      tickFormatter={(val) => `$${val}`}
                    />
                    <Tooltip
                      formatter={(val) => [formatCurrency(val), '']}
                      contentStyle={{ border: '1px solid #f3f4f6', borderRadius: '6px' }}
                    />
                    <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '10px' }} />
                    <Bar dataKey="income" fill="#10b981" radius={[2, 2, 0, 0]} name="Income" />
                    <Bar dataKey="expense" fill="#ef4444" radius={[2, 2, 0, 0]} name="Expense" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>
          <div className="border-t border-gray-100 pt-3 mt-4 text-[11px] text-gray-400 flex items-center">
            <Info size={12} className="mr-1 text-gray-300" />
            Displays aggregate monthly cash ins vs cash outs for {monthlyYear}.
          </div>
        </div>

        {/* Right Span: Category Doughnut Chart */}
        <div className="finance-card lg:col-span-1 flex flex-col justify-between">
          <div>
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between pb-4 border-b border-gray-100 mb-6 space-y-3 sm:space-y-0">
              <div className="flex items-center space-x-2">
                <PieIcon className="text-brand-accent" size={18} />
                <h3 className="font-bold text-gray-950 text-base">Category Spend</h3>
              </div>

              {/* Month/Year selectors */}
              <div className="flex space-x-1.5 items-center">
                <select
                  disabled={categoryLoading}
                  className="form-input !py-1 !px-1.5 !text-xs !w-auto bg-gray-50"
                  value={categoryMonth}
                  onChange={(e) => setCategoryMonth(parseInt(e.target.value, 10))}
                  aria-label="Select Month"
                >
                  {months.map((m) => (
                    <option key={m.value} value={m.value}>
                      {m.label}
                    </option>
                  ))}
                </select>
                <select
                  disabled={categoryLoading}
                  className="form-input !py-1 !px-1.5 !text-xs !w-auto bg-gray-50"
                  value={categoryYear}
                  onChange={(e) => setCategoryYear(parseInt(e.target.value, 10))}
                  aria-label="Select Year"
                >
                  {years.map((y) => (
                    <option key={y} value={y}>
                      {y}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {categoryLoading ? (
              <div className="h-80 flex items-center justify-center">
                <RefreshCw className="animate-spin text-brand-accent mr-3" size={24} />
                <span className="text-gray-500 text-sm font-semibold">Loading categories...</span>
              </div>
            ) : categoryError ? (
              <div className="h-80 flex items-center justify-center text-sm text-red-600 font-semibold bg-red-50/50 rounded-lg border border-red-100 p-4 text-center">
                {categoryError}
              </div>
            ) : categoryData.length > 0 ? (
              <div className="space-y-6">
                {/* Recharts Doughnut Chart Container */}
                <div className="h-44 w-full flex justify-center">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={categoryData}
                        dataKey="amount"
                        nameKey="category"
                        cx="50%"
                        cy="50%"
                        innerRadius={50}
                        outerRadius={70}
                        paddingAngle={2}
                      >
                        {categoryData.map((entry, index) => (
                          <Cell
                            key={`cell-${index}`}
                            fill={getCategoryColor(entry.category, index)}
                          />
                        ))}
                      </Pie>
                      <Tooltip formatter={(val) => [formatCurrency(val), 'Amount']} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>

                {/* Slices legend list */}
                <div className="space-y-2 border-t border-gray-100 pt-4 overflow-y-auto max-h-36 pr-1">
                  {categoryData.map((item, idx) => (
                    <div key={item.category} className="flex items-center justify-between text-xs">
                      <div className="flex items-center space-x-2.5">
                        <span
                          className="w-2.5 h-2.5 rounded-full flex-shrink-0"
                          style={{ backgroundColor: getCategoryColor(item.category, idx) }}
                        ></span>
                        <span className="font-semibold text-gray-700">{item.category}</span>
                      </div>
                      <span className="font-mono text-gray-900 font-bold">
                        {formatCurrency(item.amount)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="h-80 flex flex-col justify-center items-center text-center text-gray-400 p-4">
                <PieIcon size={36} className="text-gray-300 mb-2" />
                <h4 className="font-bold text-gray-900 text-sm">No Expenditures Logged</h4>
                <p className="text-xs text-gray-400 mt-1 max-w-xs leading-normal">
                  There are no expenses logged for {months.find(m => m.value === categoryMonth)?.label} {categoryYear}.
                </p>
              </div>
            )}
          </div>
          <div className="border-t border-gray-100 pt-3 mt-4 text-[11px] text-gray-400 flex items-center">
            <Info size={12} className="mr-1 text-gray-300" />
            Breakdown for {months.find(m => m.value === categoryMonth)?.label} {categoryYear}.
          </div>
        </div>
      </div>
    </div>
  );
};

export default Analytics;
