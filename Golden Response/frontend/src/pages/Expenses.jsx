import React, { useState, useEffect } from 'react';
import api from '../api/axios';
import {
  Plus,
  Edit2,
  Trash2,
  Filter,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  Calendar,
  DollarSign,
  Receipt
} from 'lucide-react';

const Expenses = () => {
  // State variables
  const [expenses, setExpenses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitLoading, setSubmitLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);

  // Form states
  const [formId, setFormId] = useState(null); // null = add, ID = edit
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('Food');
  const [description, setDescription] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [notes, setNotes] = useState('');

  // Form field validation errors
  const [formErrors, setFormErrors] = useState({});

  // Filter states
  const [filterCategory, setFilterCategory] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  // Pagination states
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [total, setTotal] = useState(0);

  // Categories list
  const categories = [
    'Food',
    'Transportation',
    'Shopping',
    'Entertainment',
    'Healthcare',
    'Bills',
    'Education',
    'Other'
  ];

  const fetchExpenses = async () => {
    setLoading(true);
    setError(null);
    try {
      const params = { page, limit: 20 };
      if (filterCategory) params.category = filterCategory;
      if (startDate) params.startDate = startDate;
      if (endDate) params.endDate = endDate;

      const res = await api.get('/expense', { params });
      if (res.data.success) {
        setExpenses(res.data.data.expenses);
        setPages(res.data.data.pagination.pages);
        setTotal(res.data.data.pagination.total);
      }
    } catch (err) {
      console.error('Error fetching expense records:', err);
      setError(err.response?.data?.message || 'Failed to retrieve expense data.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchExpenses();
  }, [page]);

  const handleFilterSubmit = (e) => {
    e.preventDefault();
    setPage(1); // Reset page on filter submit
    fetchExpenses();
  };

  const handleResetFilters = () => {
    setFilterCategory('');
    setStartDate('');
    setEndDate('');
    setPage(1);
    setLoading(true);
    api.get('/expense', { params: { page: 1, limit: 20 } })
      .then((res) => {
        if (res.data.success) {
          setExpenses(res.data.data.expenses);
          setPages(res.data.data.pagination.pages);
          setTotal(res.data.data.pagination.total);
        }
      })
      .catch((err) => setError(err.response?.data?.message || 'Failed to retrieve expenses.'))
      .finally(() => setLoading(false));
  };

  const validateForm = () => {
    const errors = {};
    if (!amount || isNaN(amount) || parseFloat(amount) <= 0) {
      errors.amount = 'Please enter a positive numeric amount';
    }
    if (!description.trim()) {
      errors.description = 'Transaction description is required';
    }
    if (!date) {
      errors.date = 'Transaction date is required';
    }
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    setSubmitLoading(true);
    setError(null);
    setSuccess(null);

    const payload = {
      amount: parseFloat(amount),
      category,
      description: description.trim(),
      date,
      notes: notes.trim()
    };

    try {
      if (formId) {
        // Edit mode
        const res = await api.put(`/expense/${formId}`, payload);
        if (res.data.success) {
          setSuccess('Expense record updated successfully.');
          resetForm();
          fetchExpenses();
        }
      } else {
        // Create mode
        const res = await api.post('/expense', payload);
        if (res.data.success) {
          setSuccess('Expense record logged successfully.');
          resetForm();
          fetchExpenses();
        }
      }
    } catch (err) {
      console.error('Error submitting expense form:', err);
      setError(err.response?.data?.message || 'Failed to submit form.');
    } finally {
      setSubmitLoading(false);
    }
  };

  const handleEditClick = (item) => {
    setFormId(item._id);
    setAmount(item.amount.toString());
    setCategory(item.category);
    setDescription(item.description);
    setDate(new Date(item.date).toISOString().split('T')[0]);
    setNotes(item.notes || '');
    setFormErrors({});
    // Scroll smoothly to form
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDeleteClick = async (id) => {
    if (!window.confirm('Are you sure you want to permanently delete this expense entry?')) return;

    setError(null);
    setSuccess(null);
    try {
      const res = await api.delete(`/expense/${id}`);
      if (res.data.success) {
        setSuccess('Expense entry deleted successfully.');
        fetchExpenses();
      }
    } catch (err) {
      console.error('Error deleting expense record:', err);
      setError(err.response?.data?.message || 'Failed to delete record.');
    }
  };

  const resetForm = () => {
    setFormId(null);
    setAmount('');
    setCategory('Food');
    setDescription('');
    setDate(new Date().toISOString().split('T')[0]);
    setNotes('');
    setFormErrors({});
  };

  const formatCurrency = (value) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(value);
  };

  return (
    <div className="flex-1 p-6 md:p-8 space-y-8 bg-brand-bg max-w-7xl mx-auto w-full">
      {/* Page Title */}
      <div className="border-b border-gray-200 pb-4">
        <h2 className="text-2xl font-bold text-gray-900 tracking-tight">Expense Logs</h2>
        <p className="text-sm text-gray-500 mt-1">Record purchases, receipts, and optimize your monthly budget.</p>
      </div>

      {/* Message Banners */}
      {success && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-lg text-emerald-800 text-sm font-semibold">
          {success}
        </div>
      )}
      {error && (
        <div className="p-4 bg-red-50 border border-red-200 rounded-lg text-red-800 text-sm font-semibold">
          {error}
        </div>
      )}

      {/* Grid Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        {/* Left Column: Form Card */}
        <div className="finance-card lg:col-span-1">
          <h3 className="text-lg font-bold text-gray-900 border-b border-gray-100 pb-3 mb-4">
            {formId ? 'Update Expense Record' : 'Record New Expense'}
          </h3>

          <form onSubmit={handleFormSubmit} className="space-y-4" noValidate>
            {/* Amount */}
            <div>
              <label htmlFor="amount" className="form-label">
                Amount (USD)
              </label>
              <div className="relative rounded-md shadow-sm">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400">
                  <DollarSign size={16} />
                </div>
                <input
                  id="amount"
                  name="amount"
                  type="number"
                  step="0.01"
                  min="0.01"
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

            {/* Category */}
            <div>
              <label htmlFor="category" className="form-label">
                Category
              </label>
              <select
                id="category"
                name="category"
                disabled={submitLoading}
                className="form-input"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              >
                {categories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            {/* Description */}
            <div>
              <label htmlFor="description" className="form-label">
                Description Reference
              </label>
              <div className="relative rounded-md shadow-sm">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400">
                  <Receipt size={16} />
                </div>
                <input
                  id="description"
                  name="description"
                  type="text"
                  disabled={submitLoading}
                  className={`form-input pl-8 ${formErrors.description ? 'border-red-300 focus:ring-red-500' : ''}`}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Grocery store, Rent payment, Taxi"
                />
              </div>
              {formErrors.description && (
                <p className="mt-1 text-xs font-semibold text-red-600">{formErrors.description}</p>
              )}
            </div>

            {/* Date */}
            <div>
              <label htmlFor="date" className="form-label">
                Date
              </label>
              <div className="relative rounded-md shadow-sm">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400">
                  <Calendar size={16} />
                </div>
                <input
                  id="date"
                  name="date"
                  type="date"
                  disabled={submitLoading}
                  className={`form-input pl-8 ${formErrors.date ? 'border-red-300' : ''}`}
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                />
              </div>
              {formErrors.date && (
                <p className="mt-1 text-xs font-semibold text-red-600">{formErrors.date}</p>
              )}
            </div>

            {/* Notes */}
            <div>
              <label htmlFor="notes" className="form-label">
                Notes <span className="text-gray-400 font-normal">(Optional)</span>
              </label>
              <textarea
                id="notes"
                name="notes"
                rows="2"
                disabled={submitLoading}
                className="form-input resize-none"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Purchase particulars..."
              />
            </div>

            {/* Buttons */}
            <div className="flex space-x-3 pt-2">
              <button type="submit" disabled={submitLoading} className="btn-primary flex-1">
                {submitLoading ? 'Saving...' : formId ? 'Update Record' : 'Record Expense'}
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

        {/* Right Column: Listing & Filtering */}
        <div className="space-y-6 lg:col-span-2">
          {/* Filters Form */}
          <div className="finance-card">
            <h4 className="text-sm font-bold text-gray-800 uppercase tracking-wider mb-4 flex items-center">
              <Filter size={16} className="mr-2 text-gray-500" /> Filter Criteria
            </h4>
            <form onSubmit={handleFilterSubmit} className="grid grid-cols-1 sm:grid-cols-4 gap-4 items-end">
              {/* Category Filter */}
              <div className="sm:col-span-1">
                <label htmlFor="filterCategory" className="form-label !mb-1 text-[10px]">
                  Category
                </label>
                <select
                  id="filterCategory"
                  className="form-input !py-1.5"
                  value={filterCategory}
                  onChange={(e) => setFilterCategory(e.target.value)}
                >
                  <option value="">All Categories</option>
                  {categories.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              {/* Start Date */}
              <div className="sm:col-span-1">
                <label htmlFor="startDate" className="form-label !mb-1 text-[10px]">
                  Start Date
                </label>
                <input
                  id="startDate"
                  type="date"
                  className="form-input !py-1.5"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                />
              </div>

              {/* End Date */}
              <div className="sm:col-span-1">
                <label htmlFor="endDate" className="form-label !mb-1 text-[10px]">
                  End Date
                </label>
                <input
                  id="endDate"
                  type="date"
                  className="form-input !py-1.5"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                />
              </div>

              {/* Buttons */}
              <div className="sm:col-span-1 flex space-x-2">
                <button type="submit" className="btn-primary !py-2 flex-1 flex justify-center items-center text-xs">
                  Apply
                </button>
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="btn-secondary !py-2 flex-1 flex justify-center items-center text-xs"
                >
                  Reset
                </button>
              </div>
            </form>
          </div>

          {/* Table list */}
          <div className="finance-card">
            {loading ? (
              <div className="py-12 flex justify-center items-center">
                <RefreshCw className="animate-spin text-brand-accent mr-3" size={24} />
                <span className="text-gray-500 text-sm font-semibold">Updating expense records...</span>
              </div>
            ) : expenses.length > 0 ? (
              <>
                <div className="finance-table-wrapper">
                  <table className="finance-table">
                    <thead>
                      <tr>
                        <th>Date</th>
                        <th>Reference Description</th>
                        <th>Category</th>
                        <th className="numeric">Amount</th>
                        <th className="text-center">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {expenses.map((item) => (
                        <tr key={item._id}>
                          <td>{new Date(item.date).toLocaleDateString(undefined, { dateStyle: 'medium' })}</td>
                          <td className="font-semibold text-gray-900">
                            <div>
                              <p>{item.description}</p>
                              {item.notes && <p className="text-xs text-gray-400 mt-0.5 font-normal">{item.notes}</p>}
                            </div>
                          </td>
                          <td>
                            <span className="px-2 py-0.5 text-xs font-semibold rounded-full bg-gray-100 text-gray-700 border border-gray-200">
                              {item.category}
                            </span>
                          </td>
                          <td className="numeric text-red-600">
                            -{formatCurrency(item.amount)}
                          </td>
                          <td className="whitespace-nowrap text-center text-sm font-medium">
                            <div className="flex justify-center space-x-3">
                              <button
                                onClick={() => handleEditClick(item)}
                                className="text-brand-accent hover:text-brand-accentHover"
                                aria-label="Edit item"
                              >
                                <Edit2 size={16} />
                              </button>
                              <button
                                onClick={() => handleDeleteClick(item._id)}
                                className="text-red-500 hover:text-red-700"
                                aria-label="Delete item"
                              >
                                <Trash2 size={16} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Pagination Controls */}
                {pages > 1 && (
                  <div className="flex items-center justify-between border-t border-gray-100 pt-4 mt-6">
                    <div className="text-xs text-gray-500">
                      Showing page <span className="font-bold text-gray-700">{page}</span> of{' '}
                      <span className="font-bold text-gray-700">{pages}</span> ({total} entries total)
                    </div>
                    <div className="flex space-x-2">
                      <button
                        onClick={() => setPage((prev) => Math.max(prev - 1, 1))}
                        disabled={page === 1}
                        className="p-1.5 border border-gray-300 rounded hover:bg-gray-50 disabled:opacity-50 transition-colors"
                        aria-label="Previous page"
                      >
                        <ChevronLeft size={16} />
                      </button>
                      <button
                        onClick={() => setPage((prev) => Math.min(prev + 1, pages))}
                        disabled={page === pages}
                        className="p-1.5 border border-gray-300 rounded hover:bg-gray-50 disabled:opacity-50 transition-colors"
                        aria-label="Next page"
                      >
                        <ChevronRight size={16} />
                      </button>
                    </div>
                  </div>
                )}
              </>
            ) : (
              <div className="py-12 text-center text-gray-500">
                <Receipt size={40} className="mx-auto text-gray-300 mb-3" />
                <h4 className="font-bold text-gray-900">No Expense Records Found</h4>
                <p className="text-sm text-gray-400 mt-1 max-w-xs mx-auto">
                  Try adjusting your filter options or record a receipt.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Expenses;
