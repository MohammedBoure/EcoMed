/**
 * frontend/src/context/AuthContext.jsx
 * ------------------------------------
 * سياق المصادقة وإدارة حالة الجلسة والأدوار في كافة أرجاء التطبيق.
 */

import React, { createContext, useContext, useState, useEffect } from 'react';
import { authService } from '../services/authService';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => authService.getCurrentUser());
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const initAuth = async () => {
      if (authService.isAuthenticated()) {
        try {
          const profile = await authService.getProfile();
          setUser(profile);
          localStorage.setItem('ecomed_user', JSON.stringify(profile));
        } catch (error) {
          console.error('Session verification failed:', error);
          authService.logout();
          setUser(null);
        }
      } else {
        setUser(null);
      }
      setLoading(false);
    };

    initAuth();
  }, []);

  const login = async (usernameOrEmail, password) => {
    const data = await authService.login(usernameOrEmail, password);
    setUser(data.user);
    return data.user;
  };

  const logout = () => {
    authService.logout();
    setUser(null);
    window.location.href = '/login';
  };

  const refreshUserProfile = async () => {
    if (authService.isAuthenticated()) {
      try {
        const profile = await authService.getProfile();
        setUser(profile);
        localStorage.setItem('ecomed_user', JSON.stringify(profile));
        return profile;
      } catch (err) {
        console.error('Error refreshing profile:', err);
      }
    }
    return null;
  };

  const value = {
    user,
    loading,
    isAuthenticated: Boolean(user),
    role: user?.role || null,
    isAdmin: user?.role === 'Admin',
    isPlantManager: user?.role === 'PlantManager',
    isDriver: user?.role === 'Driver',
    isClient: user?.role === 'ClientUser',
    isInspector: user?.role === 'Inspector',
    login,
    logout,
    refreshUserProfile,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export default AuthContext;
