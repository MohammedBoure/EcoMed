/**
 * frontend/src/components/common/ProtectedRoute.jsx
 * -------------------------------------------------
 * حماية المسارات والتحقق من تسجيل الدخول وصلاحيات الأدوار المحددة.
 */

import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';

export const ProtectedRoute = ({ children, allowedRoles = [] }) => {
  const { user, loading, isAuthenticated } = useAuth();
  const { isRTL } = useLanguage();
  const location = useLocation();

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', color: '#64748b' }}>
        <p>{isRTL ? 'جاري التحقق من الجلسة والصلاحيات...' : 'Vérification de la session et des autorisations...'}</p>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (allowedRoles.length > 0 && !allowedRoles.includes(user?.role) && user?.role !== 'Admin') {
    return (
      <div style={{ padding: '3rem 2rem', textAlign: 'center', maxWidth: '600px', margin: '2rem auto', background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '0px' }}>
        <h2 style={{ color: '#e11d48', margin: '0 0 0.5rem 0' }}>
          {isRTL ? 'غير مصرح لك بالوصول (Accès Refusé)' : 'Accès Non Autorisé (Accès Refusé)'}
        </h2>
        <p style={{ color: '#64748b' }}>
          {isRTL ? 'لا يمتلك حسابك الصلاحيات الكافية لعرض هذه الصفحة.' : 'Votre compte ne dispose pas des permissions requises pour accéder à cette page.'}
        </p>
      </div>
    );
  }

  return children;
};

export default ProtectedRoute;
