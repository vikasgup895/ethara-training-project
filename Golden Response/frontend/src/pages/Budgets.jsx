import React, { useState, useEffect } from 'react';
import api from '../api/axios';
import {
  Wallet,
  PlusCircle,
  Edit2,
  Calendar,
  DollarSign,
  RefreshCw,
  AlertCircle
} from 'lucide-react';

const Budgets = () => {
  const [budgets, setBudgets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitLoading, setSubmitLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);

  // Form states
  const [formId, setFormId] = useState(null); // null = create, id = edit
  const [month, setMonth] = useState(new Date().getMonth() + 1); // 1-12
  const [year, setYear] = useState(new Date().getFullYear());
  const [amount, setAmount] = useState('');

  const [formErrors, setFormErrors] = useState({});

  const months = [
    { value: 1, label: 'January' },
    { value: 2, label: 'February' },
    { value: 3, label: 'March' },
    { value: 4, label: 'April' },
    { value: 5, label: 'May' },
    { value: 6, label: 'June' },
    { value: 7, label: 'July' },
    { value: 8, label: 'August' },
    { value: 9, label: 'September' },
    { value: 10, label: 'October' },
    { value: 11, label: 'November' },
    { value: 12, label: 'December' }
  ];

  const fetchBudgets = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get('/budget/list');
      if (res.data.success) {
        setBudgets(res.data.data);
      }
    } catch (err) {
      console.error('Error fetching budgets:', err);
      setError(err.response?.data?.message || 'Failed to retrieve budgets list.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBudgets();
  }, []);

  const validate = () => {
    const errors = {};
    if (!amount || isNaN(amount) || parseFloat(amount) < 0) {
      errors.amount = 'Please enter a non-negative numeric amount';
    }
    if (!year || isNaN(year) || parseInt(year, 10) < 2000) {
      errors.year = 'Please enter a valid year (>= 2000)';
    }
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setSubmitLoading(true);
    setError(null);
    setSuccess(null);

    try {
      if (formId) {
        // Edit mode (PUT)
        const res = await api.put(`/budget/${formId}`, { amount: parseFloat(amount) });
        if (res.data.success) {
          setSuccess('Budget limit modified successfully.');
          resetForm();
          fetchBudgets();
        }
      } else {
        // Create mode (POST)
        const res = await api.post('/budget', {
          month: parseInt(month, 10),
          year: parseInt(year, 10),
          amount: parseFloat(amount)
        });
        if (res.data.success) {
          setSuccess('Monthly budget cap created successfully.');
          resetForm();
          fetchBudgets();
        }
      }
    } catch (err) {
      console.error('Error establishing budget:', err);
      if (err.response && err.response.status === 409) {
        // Specific 409 response handling redirecting the client to modify existing limits
        setError(err.response.data.message || 'A budget already exists for this date. Please locate the entry below and edit its amount.');
      } else {
        setError(err.response?.data?.message || 'Could not save budget.');
      }
    } finally {
      setSubmitLoading(false);
    }
  };

  const handleEditClick = (item) => {
    setFormId(item._id);
    setMonth(item.month);
    setYear(item.year);
    setAmount(item.amount.toString());
    setFormErrors({});
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const resetForm = () => {
    setFormId(null);
    setMonth(new Date().getMonth() + 1);
    setYear(new Date().getFullYear());
    setAmount('');
    setFormErrors({});
  };

  const getMonthName = (m) => {
    return months.find((item) => item.value === m)?.label || 'Month';
  };

  const formatCurrency = (val) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(val);
  };

  return (
    <div className="flex-1 p-6 md:p-8 space-y-8 bg-brand-bg max-w-7xl mx-auto w-full">
      {/* Page Header */}
      <div className="border-b border-gray-200 pb-4">
        <h2 className="text-2xl font-bold text-gray-900 tracking-tight">Monthly Budgets</h2>
        <p className="text-sm text-gray-500 mt-1">Configure expense limitations, allocate capital, and restrict excessive shopping patterns.</p>
      </div>

      {/* Alert Notices */}
      {success && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-lg text-emerald-800 text-sm font-semibold">
          {success}
        </div>
      )}
      {error && (
        <div className="p-4 bg-red-50 border border-red-200 rounded-lg flex items-start space-x-2 text-red-800 text-sm font-semibold">
          <AlertCircle size={18} className="flex-shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        {/* Left Column: Form Card */}
        <div className="finance-card lg:col-span-1">
          <h3 className="text-lg font-bold text-gray-900 border-b border-gray-100 pb-3 mb-4">
            {formId ? 'Modify Budget Cap' : 'Define Spending Cap'}
          </h3>

          <form onSubmit={handleFormSubmit} className="space-y-4" noValidate>
            {/* Month (disabled in edit mode to preserve compound key) */}
            <div>
              <label htmlFor="month" className="form-label">
                Month
              </label>
              <select
                id="month"
                disabled={submitLoading || formId !== null}
                className="form-input disabled:bg-gray-100 disabled:text-gray-500"
                value={month}
                onChange={(e) => setMonth(e.target.value)}
              >
                {months.map((m) => (
                  <option key={m.value} value={m.value}>
                    {m.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Year (disabled in edit mode to preserve compound key) */}
            <div>
              <label htmlFor="year" className="form-label">
                Year
              </label>
              <div className="relative rounded-md shadow-sm">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400">
                  <Calendar size={16} />
                </div>
                <input
                  id="year"
                  type="number"
                  min="2000"
                  disabled={submitLoading || formId !== null}
                  className={`form-input pl-8 ${
                    formErrors.year ? 'border-red-300 focus:ring-red-500' : ''
                  } disabled:bg-gray-100 disabled:text-gray-500`}
                  value={year}
                  onChange={(e) => setYear(e.target.value)}
                />
              </div>
              {formErrors.year && (
                <p className="mt-1 text-xs font-semibold text-red-600">{formErrors.year}</p>
              )}
            </div>

            {/* Amount */}
            <div>
              <label htmlFor="amount" className="form-label">
                Spending Limit (USD)
              </label>
              <div className="relative rounded-md shadow-sm">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400">
                  <DollarSign size={16} />
                </div>
                <input
                  id="amount"
                  type="number"
                  step="0.01"
                  min="0.00"
                  disabled={submitLoading}
                  className={`form-input pl-8 ${formErrors.amount ? 'border-red-300 focus:ring-red-500' : ''}`}
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="0.00"
                />
              </div>
              {formErrors.amount && (
                <p className="mt-1 text-xs font-semibold text-red-600">{formErrors.amount}</p>
              )}
            </div>

            {/* Form Action Controls */}
            <div className="flex space-x-3 pt-2">
              <button type="submit" disabled={submitLoading} className="btn-primary flex-1">
                {submitLoading ? 'Saving...' : formId ? 'Update Limit' : 'Establish Limit'}
              </button>
              {formId && (
                <button
                  type="button"
                  onClick={resetForm}
                  disabled={submitLoading}
                  className="btn-secondary"
                >
                  Cancel
                </button>
              )}
            </div>
          </form>
        </div>

        {/* Right Column: Budgets Listings */}
        <div className="lg:col-span-2">
          <div className="finance-card">
            <h3 className="text-lg font-bold text-gray-900 border-b border-gray-100 pb-3 mb-6">
              Active Budgets
            </h3>

            {loading ? (
              <div className="py-12 flex justify-center items-center">
                <RefreshCw className="animate-spin text-brand-accent mr-3" size={24} />
                <span className="text-gray-500 text-sm font-semibold">Updating budget limits...</span>
              </div>
            ) : budgets.length > 0 ? (
              <div className="space-y-4">
                {budgets.map((item) => (
                  <div
                    key={item._id}
                    className="p-5 border border-gray-200 rounded-lg bg-gray-50/50 flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-4 sm:space-y-0"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center space-x-2">
                        <Wallet className="text-gray-400" size={16} />
                        <h4 className="font-bold text-gray-900 text-sm">
                          {getMonthName(item.month)} {item.year}
                        </h4>
                      </div>
                      <p className="text-xs text-gray-500">
                        Monthly Spending Limit:{' '}
                        <span className="font-semibold text-gray-700">{formatCurrency(item.amount)}</span>
                      </p>
                    </div>

                    <div className="flex items-center space-x-4 self-start sm:self-auto">
                      <button
                        onClick={() => handleEditClick(item)}
                        className="px-3 py-1.5 bg-white border border-gray-300 rounded text-xs font-semibold text-gray-700 hover:bg-gray-100 transition-colors flex items-center"
                      >
                        <Edit2 size={12} className="mr-1.5" /> Edit Amount
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="py-12 text-center text-gray-500">
                <Wallet size={40} className="mx-auto text-gray-300 mb-3" />
                <h4 className="font-bold text-gray-900">No Budgets Defined Yet</h4>
                <p className="text-sm text-gray-400 mt-1 max-w-xs mx-auto">
                  You have not set any spending targets. Use the form on the left to get started.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Budgets;
