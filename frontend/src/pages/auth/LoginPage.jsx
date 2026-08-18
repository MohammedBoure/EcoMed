/**
 * frontend/src/pages/auth/LoginPage.jsx
 * -------------------------------------
 * صفحة تسجيل الدخول الموحدة لكافة أطراف المنظومة (إدارة، سائقين، ومنشآت صحية).
 */

import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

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
    <div style={{ maxWidth: '440px', margin: '3rem auto', background: '#ffffff', padding: '2.5rem', borderRadius: '12px', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }}>
      <div style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
        <h2 style={{ color: '#0f5132', margin: '0 0 6px 0' }}>🔐 تسجيل الدخول</h2>
        <p style={{ color: '#64748b', fontSize: '0.9rem', margin: 0 }}>
          المنظومة الرقمية لمعالجة وحرق النفايات الطبية والصيدلانية
        </p>
      </div>

      {errorMessage && (
        <div style={{ background: '#fee2e2', color: '#991b1b', padding: '10px 14px', borderRadius: '6px', marginBottom: '1rem', fontSize: '0.9rem' }}>
          ⚠️ {errorMessage}
        </div>
      )}

      <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: '1.2rem' }}>
        <div>
          <label style={{ display: 'block', fontWeight: 'bold', marginBottom: '4px', fontSize: '0.9rem' }}>
            اسم المستخدم أو البريد الإلكتروني
          </label>
          <input
            type="text"
            required
            value={usernameOrEmail}
            onChange={(e) => setUsernameOrEmail(e.target.value)}
            style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '0.95rem' }}
          />
        </div>

        <div>
          <label style={{ display: 'block', fontWeight: 'bold', marginBottom: '4px', fontSize: '0.9rem' }}>
            كلمة المرور
          </label>
          <input
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '0.95rem' }}
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          style={{
            backgroundColor: '#0f5132',
            color: '#ffffff',
            padding: '12px',
            borderRadius: '6px',
            border: 'none',
            fontWeight: 'bold',
            fontSize: '1rem',
            cursor: 'pointer',
            marginTop: '0.5rem',
          }}
        >
          {loading ? 'جاري التحقق...' : 'دخول للمنظومة 🚀'}
        </button>
      </form>

      <div style={{ marginTop: '1.5rem', paddingTop: '1rem', borderTop: '1px solid #f1f5f9', fontSize: '0.85rem', color: '#64748b', textAlign: 'center' }}>
        <p style={{ margin: '4px 0' }}>
          حساب المشرف الافتراضي: <code>admin</code> / <code>admin123</code>
        </p>
      </div>
    </div>
  );
};

export default LoginPage;
