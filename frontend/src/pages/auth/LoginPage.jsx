/**
 * frontend/src/pages/auth/LoginPage.jsx
 * -------------------------------------
 * صفحة تسجيل الدخول الموحدة لكافة أطراف المنظومة (إدارة، سائقين، ومنشآت صحية).
 */

import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  ShieldCheck,
  Lock,
  User,
  LogIn,
  AlertCircle,
  KeyRound
} from 'lucide-react';

export const LoginPage = () => {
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
      setErrorMessage(err.response?.data?.detail || 'اسم المستخدم أو كلمة المرور غير صحيحة');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ maxWidth: '460px', margin: '3.5rem auto' }}>
      <div className="card" style={{ boxShadow: 'var(--shadow-lg)' }}>
        <div style={{ padding: '2rem 2.25rem 1.5rem', textAlign: 'center', borderBottom: '1px solid #f1f5f9' }}>
          <div
            style={{
              width: '48px',
              height: '48px',
              borderRadius: '12px',
              background: 'linear-gradient(135deg, #0d9488 0%, #047857 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 1rem',
              boxShadow: '0 4px 10px rgba(13, 148, 136, 0.3)',
            }}
          >
            <ShieldCheck size={28} color="#ffffff" strokeWidth={2.2} />
          </div>

          <h2 style={{ fontSize: '1.4rem', fontWeight: 800, color: '#0f172a', margin: '0 0 0.35rem 0' }}>
            تسجيل الدخول للمنظومة
          </h2>
          <p style={{ color: '#64748b', fontSize: '0.86rem', margin: 0 }}>
            المنظومة الوطنية لمعالجة وحرق النفايات الطبية والصيدلانية
          </p>
        </div>

        <div className="card-body" style={{ padding: '2rem 2.25rem' }}>
          {errorMessage && (
            <div className="alert-box alert-danger" style={{ marginBottom: '1.25rem' }}>
              <AlertCircle className="alert-icon" />
              <div>{errorMessage}</div>
            </div>
          )}

          <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: '1.2rem' }}>
            <div className="form-group">
              <label className="form-label required">اسم المستخدم أو البريد الإلكتروني</label>
              <div style={{ position: 'relative' }}>
                <input
                  type="text"
                  required
                  value={usernameOrEmail}
                  onChange={(e) => setUsernameOrEmail(e.target.value)}
                  className="form-input"
                  style={{ paddingRight: '2.5rem' }}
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
              <label className="form-label required">كلمة المرور</label>
              <div style={{ position: 'relative' }}>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="form-input"
                  style={{ paddingRight: '2.5rem' }}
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
              style={{ width: '100%', marginTop: '0.5rem' }}
            >
              <LogIn size={18} />
              <span>{loading ? 'جاري التحقق من الصلاحيات...' : 'دخول المنظومة'}</span>
            </button>
          </form>

          <div
            style={{
              marginTop: '1.5rem',
              paddingTop: '1.25rem',
              borderTop: '1px solid #f1f5f9',
              fontSize: '0.82rem',
              color: '#64748b',
              textAlign: 'center',
              backgroundColor: '#f8fafc',
              padding: '0.85rem',
              borderRadius: '8px',
            }}
          >
            <span>بيانات الدخول التجريبية للمشرف العام: </span>
            <code style={{ background: '#e2e8f0', padding: '2px 6px', borderRadius: '4px', color: '#0f172a' }}>admin</code>
            <span> / </span>
            <code style={{ background: '#e2e8f0', padding: '2px 6px', borderRadius: '4px', color: '#0f172a' }}>admin123</code>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;

