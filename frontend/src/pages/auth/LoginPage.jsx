/**
 * frontend/src/pages/auth/LoginPage.jsx
 * -------------------------------------
 * صفحة تسجيل الدخول الموحدة لكافة أطراف المنظومة (إدارة، سائقين، ومنشآت صحية ومخابر).
 */

import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import {
  ShieldCheck,
  Lock,
  User,
  LogIn,
  AlertCircle,
  Building2,
  Truck,
  Shield
} from 'lucide-react';

export const LoginPage = () => {
  const { t } = useLanguage();
  const [usernameOrEmail, setUsernameOrEmail] = useState('admin');
  const [password, setPassword] = useState('admin123');
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState(null);

  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setErrorMessage(null);

    try {
      const user = await login(usernameOrEmail, password);
      const from = location.state?.from?.pathname;

      if (from) {
        navigate(from, { replace: true });
      } else if (user.role === 'Admin' || user.role === 'PlantManager') {
        navigate('/admin/dashboard', { replace: true });
      } else if (user.role === 'Driver') {
        navigate('/driver/dashboard', { replace: true });
      } else if (user.role === 'ClientUser') {
        navigate('/client/portal', { replace: true });
      } else {
        navigate('/', { replace: true });
      }
    } catch (err) {
      setErrorMessage(err.response?.data?.detail || t('loginError'));
    } finally {
      setLoading(false);
    }
  };

  const handleQuickFill = (u, p) => {
    setUsernameOrEmail(u);
    setPassword(p);
    setErrorMessage(null);
  };

  return (
    <div style={{ maxWidth: '480px', margin: '3.5rem auto' }}>
      <div className="card" style={{ boxShadow: 'var(--shadow-lg)', borderRadius: '0px' }}>
        <div style={{ padding: '2rem 2.25rem 1.5rem', textAlign: 'center', borderBottom: '1px solid #f1f5f9' }}>
          <div
            style={{
              width: '52px',
              height: '52px',
              borderRadius: '0px',
              background: 'linear-gradient(135deg, #0d9488 0%, #047857 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 1rem',
              boxShadow: '0 4px 12px rgba(13, 148, 136, 0.3)',
            }}
          >
            <ShieldCheck size={30} color="#ffffff" strokeWidth={2.2} />
          </div>

          <h2 style={{ fontSize: '1.45rem', fontWeight: 800, color: '#0f172a', margin: '0 0 0.35rem 0' }}>
            {t('loginTitle')}
          </h2>
          <p style={{ color: '#64748b', fontSize: '0.86rem', margin: 0 }}>
            {t('loginSubtitle')}
          </p>
        </div>

        <div className="card-body" style={{ padding: '2rem 2.25rem' }}>
          {errorMessage && (
            <div className="alert-box alert-danger" style={{ marginBottom: '1.25rem', borderRadius: '0px' }}>
              <AlertCircle className="alert-icon" />
              <div>{errorMessage}</div>
            </div>
          )}

          <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: '1.2rem' }}>
            <div className="form-group">
              <label className="form-label required">{t('loginUsernameLabel')}</label>
              <div style={{ position: 'relative' }}>
                <input
                  type="text"
                  required
                  value={usernameOrEmail}
                  onChange={(e) => setUsernameOrEmail(e.target.value)}
                  className="form-input"
                  style={{ borderRadius: '0px', paddingRight: '2.5rem' }}
                  placeholder="admin"
                />
                <User
                  size={17}
                  color="#94a3b8"
                  style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)' }}
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label required">{t('loginPasswordLabel')}</label>
              <div style={{ position: 'relative' }}>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="form-input"
                  style={{ borderRadius: '0px', paddingRight: '2.5rem' }}
                  placeholder="••••••••"
                />
                <Lock
                  size={17}
                  color="#94a3b8"
                  style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)' }}
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn btn-primary btn-lg"
              style={{ width: '100%', marginTop: '0.5rem', borderRadius: '0px' }}
            >
              <LogIn size={18} />
              <span>{loading ? t('loginLoading') : t('loginBtn')}</span>
            </button>
          </form>

          {/* Quick Demo Access Switcher */}
          <div
            style={{
              marginTop: '1.75rem',
              paddingTop: '1.25rem',
              borderTop: '1px solid #e2e8f0',
            }}
          >
            <div style={{ fontSize: '0.8rem', color: '#64748b', fontWeight: 600, marginBottom: '0.6rem', textAlign: 'center' }}>
              {t('btnQuickDemo')}
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <button
                type="button"
                onClick={() => handleQuickFill('admin', 'admin123')}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '6px 12px',
                  background: usernameOrEmail === 'admin' ? '#f0fdfa' : '#f8fafc',
                  border: `1px solid ${usernameOrEmail === 'admin' ? '#0f766e' : '#e2e8f0'}`,
                  borderRadius: '0px',
                  cursor: 'pointer',
                  fontSize: '0.82rem',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#0f766e', fontWeight: 700 }}>
                  <Shield size={14} />
                  <span>{t('loginAdminRole')}</span>
                </div>
                <code style={{ fontSize: '0.78rem', color: '#64748b' }}>admin / admin123</code>
              </button>

              <button
                type="button"
                onClick={() => handleQuickFill('lab_alchifa', 'lab123')}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '6px 12px',
                  background: usernameOrEmail === 'lab_alchifa' ? '#f0fdfa' : '#f8fafc',
                  border: `1px solid ${usernameOrEmail === 'lab_alchifa' ? '#0f766e' : '#e2e8f0'}`,
                  borderRadius: '0px',
                  cursor: 'pointer',
                  fontSize: '0.82rem',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#0369a1', fontWeight: 700 }}>
                  <Building2 size={14} />
                  <span>{t('loginLabRole')}</span>
                </div>
                <code style={{ fontSize: '0.78rem', color: '#64748b' }}>lab_alchifa / lab123</code>
              </button>

              <button
                type="button"
                onClick={() => handleQuickFill('driver_ahmed', 'driver123')}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '6px 12px',
                  background: usernameOrEmail === 'driver_ahmed' ? '#f0fdfa' : '#f8fafc',
                  border: `1px solid ${usernameOrEmail === 'driver_ahmed' ? '#0f766e' : '#e2e8f0'}`,
                  borderRadius: '0px',
                  cursor: 'pointer',
                  fontSize: '0.82rem',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#059669', fontWeight: 700 }}>
                  <Truck size={14} />
                  <span>{t('loginDriverRole')}</span>
                </div>
                <code style={{ fontSize: '0.78rem', color: '#64748b' }}>driver_ahmed / driver123</code>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
