'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import api, { setAccessToken } from '../services/api';
import toast from 'react-hot-toast';
import { useRouter } from 'next/navigation';

const AuthContext = createContext({});

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  // On mount: Try to auto-login by checking refresh token
  useEffect(() => {
    const checkUserSession = async () => {
      try {
        const res = await api.post('/auth/refresh');
        if (res.data && res.data.accessToken) {
          setAccessToken(res.data.accessToken);
          setUser(res.data.user);
        }
      } catch (err) {
        // Silent error since user is just not logged in
        console.log('No active session found.');
      } finally {
        setLoading(false);
      }
    };

    checkUserSession();
  }, []);

  // Listen for global auth-logout events from Axios interceptor
  useEffect(() => {
    const handleGlobalLogout = () => {
      setUser(null);
      setAccessToken('');
      toast.error('Session expired. Please log in again.');
      router.push('/login');
    };

    if (typeof window !== 'undefined') {
      window.addEventListener('auth-logout', handleGlobalLogout);
    }

    return () => {
      if (typeof window !== 'undefined') {
        window.removeEventListener('auth-logout', handleGlobalLogout);
      }
    };
  }, [router]);

  // Login handler
  const login = async (usernameOrEmail, password) => {
    try {
      const res = await api.post('/auth/login', { usernameOrEmail, password });
      if (res.data && res.data.accessToken) {
        setAccessToken(res.data.accessToken);
        setUser(res.data.user);
        toast.success('Successfully logged in!');
        router.push('/');
        return { success: true };
      }
    } catch (err) {
      const msg = err.response?.data?.message || 'Login failed. Please try again.';
      toast.error(msg);
      return { success: false, error: msg };
    }
  };

  // Register handler
  const register = async (fullName, username, email, password, confirmPassword) => {
    try {
      const res = await api.post('/auth/register', {
        fullName,
        username,
        email,
        password,
        confirmPassword,
      });
      if (res.data && res.data.accessToken) {
        setAccessToken(res.data.accessToken);
        setUser(res.data.user);
        toast.success('Registration successful!');
        router.push('/');
        return { success: true };
      }
    } catch (err) {
      const msg = err.response?.data?.message || 'Registration failed.';
      const errors = err.response?.data?.errors || [];
      
      // If we have detailed errors, show them
      if (errors.length > 0) {
        errors.forEach(e => toast.error(e.message));
      } else {
        toast.error(msg);
      }
      return { success: false, error: msg };
    }
  };

  // Logout handler
  const logout = async () => {
    try {
      await api.post('/auth/logout');
    } catch (err) {
      console.error('Error logging out from server', err);
    } finally {
      setAccessToken('');
      setUser(null);
      toast.success('Logged out successfully.');
      router.push('/login');
    }
  };

  // Update Profile handler
  const updateProfile = async (formData) => {
    try {
      // Must use multipart/form-data for image uploads
      const res = await api.put('/users/profile', formData);
      if (res.data && res.data.user) {
        setUser(res.data.user);
        toast.success('Profile updated successfully!');
        return { success: true };
      }
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to update profile.';
      toast.error(msg);
      return { success: false, error: msg };
    }
  };

  // Change Password handler
  const changePassword = async (currentPassword, newPassword) => {
    try {
      await api.put('/users/change-password', { currentPassword, newPassword });
      toast.success('Password changed successfully!');
      return { success: true };
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to change password.';
      toast.error(msg);
      return { success: false, error: msg };
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        register,
        logout,
        updateProfile,
        changePassword,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
