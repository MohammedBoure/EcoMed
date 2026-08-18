/**
 * frontend/src/components/layout/Navbar.jsx
 * -----------------------------------------
 * شريط التنقل العلوي الرسمي مع بيانات الاعتماد، حالة الحساب والروابط السريعة.
 */

import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  ShieldCheck,
  Calculator,
  FileText,
  QrCode,
  User,
  LogOut,
  LayoutDashboard,
  Truck,
  Building2,
  LogIn
} from 'lucide-react';

export const Navbar = () => {
  const { user, isAuthenticated, logout, isAdmin, isDriver, isClient } = useAuth();
  const location = useLocation();

  const isActivePath = (path) => location.pathname === path;

  return (
    <header
      style={{
        backgroundColor: '#0a2e26',
        color: '#ffffff',
        borderBottom: '1px solid #134e42',
        boxShadow: '0 2px 8px rgba(0, 0, 0, 0.15)',
        position: 'sticky',
        top: 0,
        zIndex: 100,
      }}
    >
      <div
        style={{
          maxWidth: '1400px',
          margin: '0 auto',
          padding: '0.75rem 1.5rem',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: '1.5rem',
        }}
      >
        {/* Brand Identity */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '2rem' }}>
          <Link
            to="/"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.65rem',
              color: '#ffffff',
              textDecoration: 'none',
              fontWeight: 800,
              fontSize: '1.25rem',
              letterSpacing: '-0.02em',
            }}
          >
            <div
              style={{
                width: '36px',
                height: '36px',
                borderRadius: '8px',
                background: 'linear-gradient(135deg, #0d9488 0%, #047857 100%)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 2px 6px rgba(13, 148, 136, 0.3)',
              }}
            >
              <ShieldCheck size={22} color="#ffffff" strokeWidth={2.2} />
            </div>
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <span style={{ lineHeight: 1.15, fontSize: '1.15rem' }}>EcoMed</span>
              <span style={{ fontSize: '0.68rem', color: '#99f6e4', fontWeight: 500, letterSpacing: '0.02em' }}>
                المنظومة الوطنية لمعالجة النفايات الطبية
              </span>
            </div>
          </Link>

          {/* Public Nav Links */}
          <nav style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            <Link
              to="/"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.4rem',
                padding: '0.45rem 0.85rem',
                borderRadius: '6px',
                fontSize: '0.88rem',
                fontWeight: 500,
                color: isActivePath('/') ? '#ffffff' : '#ccfbf1',
                backgroundColor: isActivePath('/') ? 'rgba(255, 255, 255, 0.12)' : 'transparent',
                transition: 'all 0.15s ease',
              }}
            >
              الرئيسية
            </Link>

            <Link
              to="/calculator"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.4rem',
                padding: '0.45rem 0.85rem',
                borderRadius: '6px',
                fontSize: '0.88rem',
                fontWeight: 500,
                color: isActivePath('/calculator') ? '#ffffff' : '#ccfbf1',
                backgroundColor: isActivePath('/calculator') ? 'rgba(255, 255, 255, 0.12)' : 'transparent',
                transition: 'all 0.15s ease',
              }}
            >
              <Calculator size={16} />
              <span>حاسبة التكاليف</span>
            </Link>

            <Link
              to="/request-quote"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.4rem',
                padding: '0.45rem 0.85rem',
                borderRadius: '6px',
                fontSize: '0.88rem',
                fontWeight: 500,
                color: isActivePath('/request-quote') ? '#ffffff' : '#ccfbf1',
                backgroundColor: isActivePath('/request-quote') ? 'rgba(255, 255, 255, 0.12)' : 'transparent',
                transition: 'all 0.15s ease',
              }}
            >
              <FileText size={16} />
              <span>طلب تسعيرة (Devis)</span>
            </Link>

            <Link
              to="/verify"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.4rem',
                padding: '0.45rem 0.85rem',
                borderRadius: '6px',
                fontSize: '0.88rem',
                fontWeight: 500,
                color: isActivePath('/verify') ? '#ffffff' : '#ccfbf1',
                backgroundColor: isActivePath('/verify') ? 'rgba(255, 255, 255, 0.12)' : 'transparent',
                transition: 'all 0.15s ease',
              }}
            >
              <QrCode size={16} />
              <span>التحقق من الشهادات (QR)</span>
            </Link>
          </nav>
        </div>

        {/* User Session & Role Shortcuts */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
          {isAuthenticated ? (
            <>
              {/* Role Portal Link */}
              {isAdmin && (
                <Link
                  to="/admin/dashboard"
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.4rem',
                    padding: '0.45rem 0.85rem',
                    borderRadius: '6px',
                    fontSize: '0.85rem',
                    fontWeight: 600,
                    backgroundColor: '#115e59',
                    color: '#ffffff',
                    border: '1px solid #14b8a6',
                  }}
                >
                  <LayoutDashboard size={15} />
                  <span>لوحة الإدارة</span>
                </Link>
              )}

              {isDriver && (
                <Link
                  to="/driver/dashboard"
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.4rem',
                    padding: '0.45rem 0.85rem',
                    borderRadius: '6px',
                    fontSize: '0.85rem',
                    fontWeight: 600,
                    backgroundColor: '#0369a1',
                    color: '#ffffff',
                  }}
                >
                  <Truck size={15} />
                  <span>بوابة السائق</span>
                </Link>
              )}

              {isClient && (
                <Link
                  to="/client/portal"
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.4rem',
                    padding: '0.45rem 0.85rem',
                    borderRadius: '6px',
                    fontSize: '0.85rem',
                    fontWeight: 600,
                    backgroundColor: '#0f766e',
                    color: '#ffffff',
                  }}
                >
                  <Building2 size={15} />
                  <span>بوابة العميل</span>
                </Link>
              )}

              {/* User Profile Pill */}
              <Link
                to="/profile"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  backgroundColor: 'rgba(255, 255, 255, 0.08)',
                  border: '1px solid rgba(255, 255, 255, 0.15)',
                  padding: '0.35rem 0.75rem',
                  borderRadius: '20px',
                  color: '#ffffff',
                  fontSize: '0.84rem',
                }}
              >
                <User size={15} color="#5eead4" />
                <span>{user?.full_name || user?.username}</span>
                <span
                  style={{
                    fontSize: '0.72rem',
                    backgroundColor: 'rgba(255,255,255,0.15)',
                    padding: '1px 6px',
                    borderRadius: '4px',
                    color: '#99f6e4',
                  }}
                >
                  {user?.role}
                </span>
              </Link>

              {/* Logout Button */}
              <button
                onClick={logout}
                title="تسجيل الخروج"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.4rem',
                  backgroundColor: '#be123c',
                  color: '#ffffff',
                  border: 'none',
                  padding: '0.45rem 0.85rem',
                  borderRadius: '6px',
                  cursor: 'pointer',
                  fontSize: '0.82rem',
                  fontWeight: 600,
                  transition: 'background-color 0.15s ease',
                }}
                onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#9f1239')}
                onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = '#be123c')}
              >
                <LogOut size={15} />
                <span>خروج</span>
              </button>
            </>
          ) : (
            <Link
              to="/login"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem',
                backgroundColor: '#0d9488',
                color: '#ffffff',
                padding: '0.5rem 1.15rem',
                borderRadius: '6px',
                fontSize: '0.88rem',
                fontWeight: 600,
                boxShadow: '0 2px 4px rgba(13, 148, 136, 0.3)',
              }}
            >
              <LogIn size={16} />
              <span>تسجيل الدخول</span>
            </Link>
          )}
        </div>
      </div>
    </header>
  );
};

export default Navbar;

