import React, { createContext, useState, useEffect, useContext } from 'react';
import api from '../api/axios';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [authError, setAuthError] = useState(null);
  const [authSuccess, setAuthSuccess] = useState(null);

  // Restore session from localStorage on mount
  useEffect(() => {
    const initializeAuth = async () => {
      const storedToken = localStorage.getItem('token');
      const storedUser = localStorage.getItem('user');

      if (storedToken && storedUser) {
        try {
          setUser(JSON.parse(storedUser));
          // Dynamic sync with DB
          const res = await api.get('/auth/profile');
          if (res.data.success) {
            setUser(res.data.data);
            localStorage.setItem('user', JSON.stringify(res.data.data));
          }
        } catch (err) {
          console.error('Failed to sync session on mount:', err.message);
          // 401 response interceptor will clear token automatically if invalid
        }
      }
      setLoading(false);
    };

    initializeAuth();
  }, []);

  const login = async (email, password) => {
    setLoading(true);
    setAuthError(null);
    setAuthSuccess(null);
    try {
      const res = await api.post('/auth/login', { email, password });
      if (res.data.success) {
        const { token, user: userData } = res.data.data;
        localStorage.setItem('token', token);
        localStorage.setItem('user', JSON.stringify(userData));
        setUser(userData);
        setAuthSuccess('Successfully logged in.');
        return true;
      }
    } catch (err) {
      setAuthError(err.response?.data?.message || 'Login failed. Please review your email and password.');
      return false;
    } finally {
      setLoading(false);
    }
  };

  const register = async (name, email, password, avatar) => {
    setLoading(true);
    setAuthError(null);
    setAuthSuccess(null);
    try {
      const res = await api.post('/auth/register', { name, email, password, avatar });
      if (res.data.success) {
        const { token, user: userData } = res.data.data;
        localStorage.setItem('token', token);
        localStorage.setItem('user', JSON.stringify(userData));
        setUser(userData);
        setAuthSuccess('Registration successful.');
        return true;
      }
    } catch (err) {
      setAuthError(err.response?.data?.message || 'Registration failed. Email may already be associated with an account.');
      return false;
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
    setAuthError(null);
    setAuthSuccess(null);
  };

  const updateProfile = async (profileData) => {
    setLoading(true);
    setAuthError(null);
    setAuthSuccess(null);
    try {
      const res = await api.put('/auth/profile', profileData);
      if (res.data.success) {
        const { token, user: userData } = res.data.data;
        if (token) {
          localStorage.setItem('token', token);
        }
        localStorage.setItem('user', JSON.stringify(userData));
        setUser(userData);
        setAuthSuccess('Account profile updated successfully.');
        return true;
      }
    } catch (err) {
      setAuthError(err.response?.data?.message || 'Could not update profile information.');
      return false;
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        error: authError,
        success: authSuccess,
        setError: setAuthError,
        setSuccess: setAuthSuccess,
        login,
        register,
        logout,
        updateProfile
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
