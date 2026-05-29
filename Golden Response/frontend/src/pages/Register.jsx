import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Register = () => {
  const { register, user, loading, error, setError, setSuccess } = useAuth();
  
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [avatar, setAvatar] = useState('');

  // Field validation error states
  const [nameError, setNameError] = useState('');
  const [emailError, setEmailError] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [confirmPasswordError, setConfirmPasswordError] = useState('');
  const [avatarError, setAvatarError] = useState('');

  const navigate = useNavigate();

  // Clear global error states on mount
  useEffect(() => {
    setError(null);
    setSuccess(null);
  }, [setError, setSuccess]);

  // Redirect if already authenticated
  useEffect(() => {
    if (user) {
      navigate('/dashboard', { replace: true });
    }
  }, [user, navigate]);

  const validate = () => {
    let isValid = true;
    setNameError('');
    setEmailError('');
    setPasswordError('');
    setConfirmPasswordError('');
    setAvatarError('');

    if (!name.trim()) {
      setNameError('Full name is required');
      isValid = false;
    }

    if (!email) {
      setEmailError('Email address is required');
      isValid = false;
    } else if (!/^\S+@\S+\.\S+$/.test(email)) {
      setEmailError('Please enter a valid email address');
      isValid = false;
    }

    if (!password) {
      setPasswordError('Password is required');
      isValid = false;
    } else if (password.length < 8) {
      setPasswordError('Password must be at least 8 characters long');
      isValid = false;
    }

    if (!confirmPassword) {
      setConfirmPasswordError('Please confirm your password');
      isValid = false;
    } else if (password !== confirmPassword) {
      setConfirmPasswordError('Passwords do not match');
      isValid = false;
    }

    if (avatar && !/^https?:\/\/.+/.test(avatar)) {
      setAvatarError('Avatar must be a valid HTTPS URL (e.g. image link)');
      isValid = false;
    }

    return isValid;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    const success = await register(name, email, password, avatar);
    if (success) {
      navigate('/dashboard', { replace: true });
    }
  };

  return (
    <div className="min-h-screen flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8 bg-brand-bg">
      <div className="sm:mx-auto w-full sm:max-w-md">
        <div className="flex justify-center mb-6">
          <div className="w-12 h-12 rounded-lg bg-brand-accent flex items-center justify-center font-bold text-white text-xl shadow-sm">
            ET
          </div>
        </div>
        <h2 className="text-center text-3xl font-extrabold text-gray-900 tracking-tight">
          Create your account
        </h2>
        <p className="mt-2 text-center text-sm text-gray-600">
          Or{' '}
          <Link
            to="/login"
            className="font-medium text-brand-accent hover:text-brand-accentHover transition-colors"
          >
            log in to existing account
          </Link>
        </p>
      </div>

      <div className="mt-6 sm:mx-auto w-full sm:max-w-md">
        <div className="bg-white py-8 px-4 border border-gray-100 rounded-lg shadow-sm sm:px-10">
          <form className="space-y-4" onSubmit={handleSubmit} noValidate>
            {/* Full Name */}
            <div>
              <label htmlFor="name" className="form-label">
                Full Name
              </label>
              <input
                id="name"
                name="name"
                type="text"
                disabled={loading}
                className={`form-input ${nameError ? 'border-red-300 focus:ring-red-500 focus:border-red-500' : ''}`}
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
              {nameError && (
                <p id="name-error" className="mt-1 text-xs font-semibold text-red-600">
                  {nameError}
                </p>
              )}
            </div>

            {/* Email Address */}
            <div>
              <label htmlFor="email" className="form-label">
                Email Address
              </label>
              <input
                id="email"
                name="email"
                type="email"
                disabled={loading}
                className={`form-input ${emailError ? 'border-red-300 focus:ring-red-500 focus:border-red-500' : ''}`}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
              {emailError && (
                <p id="email-error" className="mt-1 text-xs font-semibold text-red-600">
                  {emailError}
                </p>
              )}
            </div>

            {/* Avatar URL */}
            <div>
              <label htmlFor="avatar" className="form-label">
                Avatar Image URL <span className="text-gray-400 font-normal">(Optional)</span>
              </label>
              <input
                id="avatar"
                name="avatar"
                type="url"
                disabled={loading}
                className={`form-input ${avatarError ? 'border-red-300 focus:ring-red-500 focus:border-red-500' : ''}`}
                value={avatar}
                onChange={(e) => setAvatar(e.target.value)}
                placeholder="https://example.com/avatar.jpg"
              />
              {avatarError && (
                <p id="avatar-error" className="mt-1 text-xs font-semibold text-red-600">
                  {avatarError}
                </p>
              )}
            </div>

            {/* Password */}
            <div>
              <label htmlFor="password" className="form-label">
                Password <span className="text-gray-400 font-normal">(min. 8 characters)</span>
              </label>
              <input
                id="password"
                name="password"
                type="password"
                disabled={loading}
                className={`form-input ${passwordError ? 'border-red-300 focus:ring-red-500 focus:border-red-500' : ''}`}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
              {passwordError && (
                <p id="password-error" className="mt-1 text-xs font-semibold text-red-600">
                  {passwordError}
                </p>
              )}
            </div>

            {/* Confirm Password */}
            <div>
              <label htmlFor="confirmPassword" className="form-label">
                Confirm Password
              </label>
              <input
                id="confirmPassword"
                name="confirmPassword"
                type="password"
                disabled={loading}
                className={`form-input ${confirmPasswordError ? 'border-red-300 focus:ring-red-500 focus:border-red-500' : ''}`}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
              />
              {confirmPasswordError && (
                <p id="confirm-password-error" className="mt-1 text-xs font-semibold text-red-600">
                  {confirmPasswordError}
                </p>
              )}
            </div>

            {/* Global API Auth Errors */}
            {error && (
              <div className="p-3 bg-red-50 border border-red-100 rounded-md">
                <p id="register-error" className="text-xs font-semibold text-red-600 leading-normal">
                  {error}
                </p>
              </div>
            )}

            {/* Submit Button */}
            <div className="pt-2">
              <button
                type="submit"
                disabled={loading}
                className="w-full flex justify-center py-2.5 px-4 border border-transparent rounded-md shadow-sm text-sm font-semibold text-white bg-brand-accent hover:bg-brand-accentHover focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-brand-accent disabled:opacity-50 transition-colors"
              >
                {loading ? 'Registering Account...' : 'Sign Up'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Register;
