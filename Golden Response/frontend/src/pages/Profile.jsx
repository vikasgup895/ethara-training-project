import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { User, ShieldAlert, KeyRound, AlertCircle, CheckCircle, Image } from 'lucide-react';

const Profile = () => {
  const { user, updateProfile, error: authError } = useAuth();

  // Form 1: Personal Details states
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [avatar, setAvatar] = useState('');
  const [detailsLoading, setDetailsLoading] = useState(false);
  const [detailsSuccess, setDetailsSuccess] = useState(null);
  const [detailsError, setDetailsError] = useState(null);

  // Form 2: Password Change states
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [pwLoading, setPwLoading] = useState(false);
  const [pwSuccess, setPwSuccess] = useState(null);
  const [pwError, setPwError] = useState(null);

  // Validation sub-errors
  const [detailsFieldErrors, setDetailsFieldErrors] = useState({});
  const [pwFieldErrors, setPwFieldErrors] = useState({});

  // Sync profile details on user changes
  useEffect(() => {
    if (user) {
      setName(user.name || '');
      setEmail(user.email || '');
      setAvatar(user.avatar || '');
    }
  }, [user]);

  const validateDetails = () => {
    const errors = {};
    if (!name.trim()) {
      errors.name = 'Full name cannot be empty';
    }
    if (!email) {
      errors.email = 'Email address is required';
    } else if (!/^\S+@\S+\.\S+$/.test(email)) {
      errors.email = 'Please provide a valid email format';
    }
    if (avatar && !/^https?:\/\/.+/.test(avatar)) {
      errors.avatar = 'Avatar must be a valid HTTPS image link';
    }
    setDetailsFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleDetailsSubmit = async (e) => {
    e.preventDefault();
    if (!validateDetails()) return;

    setDetailsLoading(true);
    setDetailsSuccess(null);
    setDetailsError(null);

    const successFlag = await updateProfile({ name, email, avatar });
    setDetailsLoading(false);

    if (successFlag) {
      setDetailsSuccess('Account credentials updated successfully.');
    } else {
      setDetailsError(authError || 'Could not update profile details.');
    }
  };

  const validatePassword = () => {
    const errors = {};
    if (!password) {
      errors.password = 'New password is required';
    } else if (password.length < 8) {
      errors.password = 'Password must be at least 8 characters long';
    }
    if (!confirmPassword) {
      errors.confirmPassword = 'Please confirm the new password';
    } else if (password !== confirmPassword) {
      errors.confirmPassword = 'Passwords do not match';
    }
    setPwFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    if (!validatePassword()) return;

    setPwLoading(true);
    setPwSuccess(null);
    setPwError(null);

    const successFlag = await updateProfile({ password });
    setPwLoading(false);

    if (successFlag) {
      setPwSuccess('Password changed successfully.');
      setPassword('');
      setConfirmPassword('');
    } else {
      setPwError(authError || 'Failed to update account password.');
    }
  };

  return (
    <div className="flex-1 p-6 md:p-8 space-y-8 bg-brand-bg max-w-7xl mx-auto w-full">
      {/* Page Title */}
      <div className="border-b border-gray-200 pb-4">
        <h2 className="text-2xl font-bold text-gray-900 tracking-tight">Account Profile</h2>
        <p className="text-sm text-gray-500 mt-1">Configure profile details, avatar URLs, and security credentials.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
        
        {/* Card 1: Account Particulars Form */}
        <div className="finance-card flex flex-col justify-between">
          <div>
            <div className="flex items-center space-x-2 pb-4 border-b border-gray-100 mb-6">
              <User className="text-brand-accent" size={18} />
              <h3 className="font-bold text-gray-950 text-base">Account Information</h3>
            </div>

            <form onSubmit={handleDetailsSubmit} className="space-y-4" noValidate>
              {/* Full Name */}
              <div>
                <label htmlFor="profile-name" className="form-label">
                  Full Name
                </label>
                <input
                  id="profile-name"
                  type="text"
                  disabled={detailsLoading}
                  className={`form-input ${detailsFieldErrors.name ? 'border-red-300 focus:ring-red-500' : ''}`}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
                {detailsFieldErrors.name && (
                  <p className="mt-1 text-xs font-semibold text-red-600">{detailsFieldErrors.name}</p>
                )}
              </div>

              {/* Email Address */}
              <div>
                <label htmlFor="profile-email" className="form-label">
                  Email Address
                </label>
                <input
                  id="profile-email"
                  type="email"
                  disabled={detailsLoading}
                  className={`form-input ${detailsFieldErrors.email ? 'border-red-300 focus:ring-red-500' : ''}`}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
                {detailsFieldErrors.email && (
                  <p className="mt-1 text-xs font-semibold text-red-600">{detailsFieldErrors.email}</p>
                )}
              </div>

              {/* Avatar URL */}
              <div>
                <label htmlFor="profile-avatar" className="form-label">
                  Avatar Image URL
                </label>
                <div className="relative rounded-md shadow-sm">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400">
                    <Image size={16} />
                  </div>
                  <input
                    id="profile-avatar"
                    type="url"
                    disabled={detailsLoading}
                    className={`form-input pl-8 ${detailsFieldErrors.avatar ? 'border-red-300 focus:ring-red-500' : ''}`}
                    value={avatar}
                    onChange={(e) => setAvatar(e.target.value)}
                    placeholder="https://example.com/avatar.png"
                  />
                </div>
                {detailsFieldErrors.avatar && (
                  <p className="mt-1 text-xs font-semibold text-red-600">{detailsFieldErrors.avatar}</p>
                )}
              </div>

              {/* Independent Status States for Form 1 */}
              {detailsSuccess && (
                <div className="p-3 bg-emerald-50 border border-emerald-100 rounded-md flex items-center space-x-2 text-emerald-800 text-xs font-semibold">
                  <CheckCircle size={14} className="flex-shrink-0" />
                  <span>{detailsSuccess}</span>
                </div>
              )}
              {detailsError && (
                <div className="p-3 bg-red-50 border border-red-100 rounded-md flex items-center space-x-2 text-red-800 text-xs font-semibold">
                  <AlertCircle size={14} className="flex-shrink-0" />
                  <span>{detailsError}</span>
                </div>
              )}

              {/* Submit Button */}
              <div className="pt-2">
                <button type="submit" disabled={detailsLoading} className="btn-primary w-full">
                  {detailsLoading ? 'Updating credentials...' : 'Save Profile Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>

        {/* Card 2: Security Change Password Form */}
        <div className="finance-card flex flex-col justify-between">
          <div>
            <div className="flex items-center space-x-2 pb-4 border-b border-gray-100 mb-6">
              <KeyRound className="text-brand-accent" size={18} />
              <h3 className="font-bold text-gray-950 text-base">Change Password</h3>
            </div>

            <form onSubmit={handlePasswordSubmit} className="space-y-4" noValidate>
              {/* New Password */}
              <div>
                <label htmlFor="profile-password" className="form-label">
                  New Password <span className="text-gray-400 font-normal">(min. 8 characters)</span>
                </label>
                <input
                  id="profile-password"
                  type="password"
                  disabled={pwLoading}
                  className={`form-input ${pwFieldErrors.password ? 'border-red-300 focus:ring-red-500' : ''}`}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
                {pwFieldErrors.password && (
                  <p className="mt-1 text-xs font-semibold text-red-600">{pwFieldErrors.password}</p>
                )}
              </div>

              {/* Confirm Password */}
              <div>
                <label htmlFor="profile-confirmPassword" className="form-label">
                  Confirm New Password
                </label>
                <input
                  id="profile-confirmPassword"
                  type="password"
                  disabled={pwLoading}
                  className={`form-input ${pwFieldErrors.confirmPassword ? 'border-red-300 focus:ring-red-500' : ''}`}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                />
                {pwFieldErrors.confirmPassword && (
                  <p className="mt-1 text-xs font-semibold text-red-600">{pwFieldErrors.confirmPassword}</p>
                )}
              </div>

              {/* Independent Status States for Form 2 */}
              {pwSuccess && (
                <div className="p-3 bg-emerald-50 border border-emerald-100 rounded-md flex items-center space-x-2 text-emerald-800 text-xs font-semibold">
                  <CheckCircle size={14} className="flex-shrink-0" />
                  <span>{pwSuccess}</span>
                </div>
              )}
              {pwError && (
                <div className="p-3 bg-red-50 border border-red-100 rounded-md flex items-center space-x-2 text-red-800 text-xs font-semibold">
                  <AlertCircle size={14} className="flex-shrink-0" />
                  <span>{pwError}</span>
                </div>
              )}

              {/* Submit Button */}
              <div className="pt-2">
                <button type="submit" disabled={pwLoading} className="btn-primary w-full bg-brand-active hover:bg-gray-800 focus:ring-brand-active">
                  {pwLoading ? 'Updating credentials...' : 'Reset Password'}
                </button>
              </div>
            </form>
          </div>
        </div>

      </div>
    </div>
  );
};

export default Profile;
