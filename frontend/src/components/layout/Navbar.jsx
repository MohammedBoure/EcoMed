/**
 * frontend/src/components/layout/Navbar.jsx
 * -----------------------------------------
 * شريط التنقل العلوي الرسمي (New Classic Professional Navbar)
 * بهوية حادة (Zero Border Radius)، دعم ازدواجية اللغة (AR / FR)،
 * وبوابة الوصول السريع لمفتشي البيئة والصحة.
 */

import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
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
  LogIn,
  Languages,
  Camera
} from 'lucide-react';

export const Navbar = () => {
  const { user, isAuthenticated, logout, isAdmin, isDriver, isClient } = useAuth();
  const { t, language, toggleLanguage } = useLanguage();
  const location = useLocation();

  const isActivePath = (path) => location.pathname === path;

  return (
    <header
      style={{
        backgroundColor: '#0f172a',
        color: '#ffffff',
        borderBottom: '1px solid #334155',
        boxShadow: '0 2px 8px rgba(0, 0, 0, 0.25)',
        position: 'sticky',
        top: 0,
        zIndex: 100,
      }}
    >
      <div
        style={{
          maxWidth: '1440px',
          margin: '0 auto',
          padding: '0.65rem 1.5rem',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: '1.25rem',
        }}
      >
        {/* Brand Identity */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '1.75rem' }}>
          <Link
            to="/"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.75rem',
              color: '#ffffff',
              textDecoration: 'none',
              fontWeight: 900,
              fontSize: '1.3rem',
              letterSpacing: '-0.02em',
            }}
          >
            <div
              style={{
                width: '38px',
                height: '38px',
                backgroundColor: '#047857',
                border: '1px solid #059669',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                borderRadius: '0px',
              }}
            >
              <ShieldCheck size={24} color="#ffffff" strokeWidth={2.4} />
            </div>
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <span style={{ lineHeight: 1.1, fontSize: '1.2rem', fontFamily: 'monospace', fontWeight: 900 }}>
                {t('brandName', 'EcoMed')}
              </span>
              <span style={{ fontSize: '0.66rem', color: '#2dd4bf', fontWeight: 600, letterSpacing: '0.02em' }}>
                {t('brandSubtitle', 'المنظومة الوطنية لمعالجة وحرق النفايات الطبية')}
              </span>
            </div>
          </Link>

          {/* Public Nav Links */}
          <nav style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
            <Link
              to="/"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.35rem',
                padding: '0.45rem 0.75rem',
                fontSize: '0.85rem',
                fontWeight: 600,
                color: isActivePath('/') ? '#ffffff' : '#cbd5e1',
                backgroundColor: isActivePath('/') ? '#1e293b' : 'transparent',
                border: `1px solid ${isActivePath('/') ? '#475569' : 'transparent'}`,
                borderRadius: '0px',
                textDecoration: 'none',
              }}
            >
              {t('navHome', 'الرئيسية')}
            </Link>

            <Link
              to="/calculator"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.35rem',
                padding: '0.45rem 0.75rem',
                fontSize: '0.85rem',
                fontWeight: 600,
                color: isActivePath('/calculator') ? '#ffffff' : '#cbd5e1',
                backgroundColor: isActivePath('/calculator') ? '#1e293b' : 'transparent',
                border: `1px solid ${isActivePath('/calculator') ? '#475569' : 'transparent'}`,
                borderRadius: '0px',
                textDecoration: 'none',
              }}
            >
              <Calculator size={15} color="#2dd4bf" />
              <span>{t('navCalculator', 'حاسبة التكاليف')}</span>
            </Link>

            <Link
              to="/request-quote"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.35rem',
                padding: '0.45rem 0.75rem',
                fontSize: '0.85rem',
                fontWeight: 600,
                color: isActivePath('/request-quote') ? '#ffffff' : '#cbd5e1',
                backgroundColor: isActivePath('/request-quote') ? '#1e293b' : 'transparent',
                border: `1px solid ${isActivePath('/request-quote') ? '#475569' : 'transparent'}`,
                borderRadius: '0px',
                textDecoration: 'none',
              }}
            >
              <FileText size={15} color="#38bdf8" />
              <span>{t('navQuote', 'طلب تسعيرة (Devis)')}</span>
            </Link>

            <Link
              to="/verify"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.35rem',
                padding: '0.45rem 0.75rem',
                fontSize: '0.85rem',
                fontWeight: 600,
                color: isActivePath('/verify') ? '#ffffff' : '#cbd5e1',
                backgroundColor: isActivePath('/verify') ? '#1e293b' : 'transparent',
                border: `1px solid ${isActivePath('/verify') ? '#475569' : 'transparent'}`,
                borderRadius: '0px',
                textDecoration: 'none',
              }}
            >
              <Camera size={15} color="#fbbf24" />
              <span>{t('navInspectorScan', 'بوابة التفتيش (QR)')}</span>
            </Link>
          </nav>
        </div>

        {/* Right Section: Language Switcher + User Navigation */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          {/* Language Switcher Button */}
          <button
            onClick={toggleLanguage}
            title={language === 'ar' ? 'Basculer vers le Français (LTR)' : 'التبديل إلى اللغة العربية (RTL)'}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.4rem',
              backgroundColor: '#1e293b',
              color: '#f8fafc',
              border: '1px solid #475569',
              padding: '0.4rem 0.75rem',
              fontSize: '0.82rem',
              fontWeight: 800,
              cursor: 'pointer',
              borderRadius: '0px',
              fontFamily: 'monospace',
            }}
          >
            <Languages size={15} color="#2dd4bf" />
            <span>{language === 'ar' ? 'FR' : 'عربي'}</span>
          </button>

          {isAuthenticated ? (
            <>
              {/* Role Shortcut */}
              {isAdmin && (
                <Link
                  to="/admin/dashboard"
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.35rem',
                    padding: '0.45rem 0.85rem',
                    fontSize: '0.82rem',
                    fontWeight: 700,
                    backgroundColor: '#047857',
                    color: '#ffffff',
                    border: '1px solid #065f46',
                    borderRadius: '0px',
                    textDecoration: 'none',
                  }}
                >
                  <LayoutDashboard size={15} />
                  <span>{t('navDashboard', 'لوحة الإدارة')}</span>
                </Link>
              )}

              {isDriver && (
                <Link
                  to="/driver/dashboard"
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.35rem',
                    padding: '0.45rem 0.85rem',
                    fontSize: '0.82rem',
                    fontWeight: 700,
                    backgroundColor: '#0369a1',
                    color: '#ffffff',
                    border: '1px solid #0284c7',
                    borderRadius: '0px',
                    textDecoration: 'none',
                  }}
                >
                  <Truck size={15} />
                  <span>{t('navDriverApp', 'بوابة السائق')}</span>
                </Link>
              )}

              {isClient && (
                <Link
                  to="/client/portal"
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.35rem',
                    padding: '0.45rem 0.85rem',
                    fontSize: '0.82rem',
                    fontWeight: 700,
                    backgroundColor: '#0f766e',
                    color: '#ffffff',
                    border: '1px solid #14b8a6',
                    borderRadius: '0px',
                    textDecoration: 'none',
                  }}
                >
                  <Building2 size={15} />
                  <span>{t('navMyPortal', 'بوابة العميل')}</span>
                </Link>
              )}

              {/* User Profile Badge */}
              <Link
                to="/profile"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  backgroundColor: '#1e293b',
                  border: '1px solid #334155',
                  padding: '0.35rem 0.75rem',
                  color: '#ffffff',
                  fontSize: '0.82rem',
                  textDecoration: 'none',
                  borderRadius: '0px',
                }}
              >
                <User size={15} color="#2dd4bf" />
                <span style={{ fontWeight: 600 }}>{user?.full_name || user?.username}</span>
                <span
                  style={{
                    fontSize: '0.68rem',
                    backgroundColor: '#334155',
                    padding: '1px 5px',
                    color: '#2dd4bf',
                    fontFamily: 'monospace',
                    fontWeight: 700,
                    borderRadius: '0px',
                  }}
                >
                  {user?.role}
                </span>
              </Link>

              {/* Logout Button */}
              <button
                onClick={logout}
                title={t('navLogout', 'تسجيل الخروج')}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.35rem',
                  backgroundColor: '#991b1b',
                  color: '#ffffff',
                  border: '1px solid #b91c1c',
                  padding: '0.42rem 0.75rem',
                  cursor: 'pointer',
                  fontSize: '0.82rem',
                  fontWeight: 700,
                  borderRadius: '0px',
                }}
              >
                <LogOut size={15} />
                <span>{t('navLogout', 'خروج')}</span>
              </button>
            </>
          ) : (
            <Link
              to="/login"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.45rem',
                backgroundColor: '#047857',
                color: '#ffffff',
                border: '1px solid #065f46',
                padding: '0.45rem 1rem',
                fontSize: '0.85rem',
                fontWeight: 700,
                textDecoration: 'none',
                borderRadius: '0px',
              }}
            >
              <LogIn size={15} />
              <span>{t('navLogin', 'تسجيل الدخول')}</span>
            </Link>
          )}
        </div>
      </div>
    </header>
  );
};

export default Navbar;
