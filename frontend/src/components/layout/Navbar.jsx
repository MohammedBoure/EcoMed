/**
 * frontend/src/components/layout/Navbar.jsx
 * -----------------------------------------
 * شريط التنقل العلوي مع بيانات الحساب النشط وروابط الوصول السريع.
 */

import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

export const Navbar = () => {
  const { user, isAuthenticated, logout, isAdmin, isDriver, isClient } = useAuth();

  return (
    <header
      style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: '0.75rem 2rem',
        backgroundColor: '#0f5132',
        color: '#ffffff',
        boxShadow: '0 2px 4px rgba(0, 0, 0, 0.1)',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
        <Link to="/" style={{ color: '#ffffff', textDecoration: 'none', fontWeight: 'bold', fontSize: '1.3rem' }}>
          🌿 EcoMed Waste Management
        </Link>

        <nav style={{ display: 'flex', gap: '1rem', fontSize: '0.95rem' }}>
          <Link to="/" style={{ color: '#d1fae5', textDecoration: 'none' }}>
            الرئيسية
          </Link>
          <Link to="/calculator" style={{ color: '#d1fae5', textDecoration: 'none' }}>
            حاسبة التكاليف
          </Link>
          <Link to="/request-quote" style={{ color: '#d1fae5', textDecoration: 'none' }}>
            طلب تسعيرة (Devis)
          </Link>
          <Link to="/verify" style={{ color: '#d1fae5', textDecoration: 'none' }}>
            التحقق من الشهادات (QR)
          </Link>
        </nav>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
        {isAuthenticated ? (
          <>
            <span style={{ fontSize: '0.9rem', background: '#047857', padding: '4px 10px', borderRadius: '6px' }}>
              👤 {user?.full_name} ({user?.role})
            </span>

            {/* روابط البوابات المخصصة للأدوار */}
            {isAdmin && (
              <Link to="/admin/dashboard" style={{ color: '#fef08a', textDecoration: 'none', fontWeight: 'bold' }}>
                لوحة الإدارة
              </Link>
            )}
            {isDriver && (
              <Link to="/driver/dashboard" style={{ color: '#fef08a', textDecoration: 'none', fontWeight: 'bold' }}>
                واجهة السائق
              </Link>
            )}
            {isClient && (
              <Link to="/client/portal" style={{ color: '#fef08a', textDecoration: 'none', fontWeight: 'bold' }}>
                بوابة العميل
              </Link>
            )}

            <button
              onClick={logout}
              style={{
                backgroundColor: '#b91c1c',
                color: '#ffffff',
                border: 'none',
                padding: '6px 12px',
                borderRadius: '6px',
                cursor: 'pointer',
                fontSize: '0.85rem',
              }}
            >
              تسجيل الخروج
            </button>
          </>
        ) : (
          <Link
            to="/login"
            style={{
              backgroundColor: '#10b981',
              color: '#ffffff',
              padding: '6px 16px',
              borderRadius: '6px',
              textDecoration: 'none',
              fontWeight: 'bold',
            }}
          >
            تسجيل الدخول
          </Link>
        )}
      </div>
    </header>
  );
};

export default Navbar;
