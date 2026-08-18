/**
 * frontend/src/components/common/ProtectedRoute.jsx
 * -------------------------------------------------
 * حماية المسارات والتحقق من تسجيل الدخول وصلاحيات الأدوار المحددة.
 */

import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

export const ProtectedRoute = ({ children, allowedRoles = [] }) => {
  const { user, loading, isAuthenticated } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
        <p>جاري التحقق من الجلسة والصلاحيات...</p>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (allowedRoles.length > 0 && !allowedRoles.includes(user?.role) && user?.role !== 'Admin') {
    return (
      <div style={{ padding: '2rem', textAlign: 'center' }}>
        <h2>غير مصرح لك بالوصول</h2>
        <p>لا يمتلك حسابك الصلاحيات الكافية لعرض هذه الصفحة.</p>
      </div>
    );
  }

  return children;
};

export default ProtectedRoute;
