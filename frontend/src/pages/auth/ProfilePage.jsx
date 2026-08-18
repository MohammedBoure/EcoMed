/**
 * frontend/src/pages/auth/ProfilePage.jsx
 * ---------------------------------------
 * عرض الملف الشخصي للمستخدم الحالي وتغيير كلمة المرور.
 */

import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { authService } from '../../services/authService';

export const ProfilePage = () => {
  const { user } = useAuth();
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [statusMsg, setStatusMsg] = useState(null);
  const [errorMsg, setErrorMsg] = useState(null);

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      setErrorMsg('كلمة المرور الجديدة غير متطابقة مع التأكيد');
      return;
    }

    setLoading(true);
    setStatusMsg(null);
    setErrorMsg(null);

    try {
      await authService.changePassword(oldPassword, newPassword);
      setStatusMsg('تم تحديث كلمة المرور بنجاح!');
      setOldPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err) {
      setErrorMsg(err.response?.data?.detail || 'فشل تغيير كلمة المرور');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ maxWidth: '700px', margin: '0 auto' }}>
      <div style={{ background: '#ffffff', padding: '1.8rem', borderRadius: '10px', boxShadow: '0 2px 4px rgba(0,0,0,0.05)', marginBottom: '1.5rem' }}>
        <h2 style={{ color: '#0f5132', marginTop: 0 }}>👤 الملف الشخصي</h2>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
          <div>
            <strong style={{ color: '#64748b' }}>الاسم الكامل:</strong>
            <p style={{ margin: '4px 0', fontSize: '1.1rem' }}>{user?.full_name}</p>
          </div>
          <div>
            <strong style={{ color: '#64748b' }}>اسم المستخدم:</strong>
            <p style={{ margin: '4px 0', fontSize: '1.1rem' }}>{user?.username}</p>
          </div>
          <div>
            <strong style={{ color: '#64748b' }}>الدور في المنظومة:</strong>
            <p style={{ margin: '4px 0', fontWeight: 'bold', color: '#047857' }}>{user?.role}</p>
          </div>
          <div>
            <strong style={{ color: '#64748b' }}>البريد الإلكتروني:</strong>
            <p style={{ margin: '4px 0' }}>{user?.email || 'غير مسجل'}</p>
          </div>
          {user?.facility_name && (
            <div style={{ gridColumn: 'span 2' }}>
              <strong style={{ color: '#64748b' }}>المنشأة الصحية المرتبطة:</strong>
              <p style={{ margin: '4px 0', fontWeight: 'bold' }}>{user.facility_name} ({user.client_code})</p>
            </div>
          )}
        </div>
      </div>

      <div style={{ background: '#ffffff', padding: '1.8rem', borderRadius: '10px', boxShadow: '0 2px 4px rgba(0,0,0,0.05)' }}>
        <h3 style={{ color: '#0f172a', marginTop: 0 }}>🔒 تغيير كلمة المرور</h3>

        {statusMsg && (
          <div style={{ background: '#dcfce7', color: '#166534', padding: '10px 14px', borderRadius: '6px', marginBottom: '1rem' }}>
            ✅ {statusMsg}
          </div>
        )}
        {errorMsg && (
          <div style={{ background: '#fee2e2', color: '#991b1b', padding: '10px 14px', borderRadius: '6px', marginBottom: '1rem' }}>
            ⚠️ {errorMsg}
          </div>
        )}

        <form onSubmit={handlePasswordChange} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div>
            <label style={{ display: 'block', fontWeight: 'bold', marginBottom: '4px' }}>كلمة المرور الحالية</label>
            <input
              type="password"
              required
              value={oldPassword}
              onChange={(e) => setOldPassword(e.target.value)}
              style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1' }}
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div>
              <label style={{ display: 'block', fontWeight: 'bold', marginBottom: '4px' }}>كلمة المرور الجديدة</label>
              <input
                type="password"
                required
                minLength={6}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1' }}
              />
            </div>
            <div>
              <label style={{ display: 'block', fontWeight: 'bold', marginBottom: '4px' }}>تأكيد كلمة المرور الجديدة</label>
              <input
                type="password"
                required
                minLength={6}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1' }}
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            style={{
              backgroundColor: '#0f5132',
              color: '#ffffff',
              padding: '10px 20px',
              borderRadius: '6px',
              border: 'none',
              fontWeight: 'bold',
              cursor: 'pointer',
              alignSelf: 'flex-start',
            }}
          >
            {loading ? 'جاري الحفظ...' : 'تحديث كلمة المرور 💾'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default ProfilePage;
