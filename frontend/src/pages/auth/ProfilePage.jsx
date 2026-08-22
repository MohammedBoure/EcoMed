/**
 * frontend/src/pages/auth/ProfilePage.jsx
 * ---------------------------------------
 * عرض الملف الشخصي للمستخدم الحالي وتغيير كلمة المرور.
 */

import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import { authService } from '../../services/authService';
import {
  User,
  KeyRound,
  Save,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';

export const ProfilePage = () => {
  const { user } = useAuth();
  const { t } = useLanguage();
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [statusMsg, setStatusMsg] = useState(null);
  const [errorMsg, setErrorMsg] = useState(null);

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      setErrorMsg(t('profilePasswordMismatch'));
      return;
    }

    setLoading(true);
    setStatusMsg(null);
    setErrorMsg(null);

    try {
      await authService.changePassword(oldPassword, newPassword);
      setStatusMsg(t('profilePasswordSuccess'));
      setOldPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err) {
      setErrorMsg(err.response?.data?.detail || t('profilePasswordFailed'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ maxWidth: '780px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      {/* Profile Overview Card */}
      <div className="card" style={{ borderRadius: '0px' }}>
        <div className="card-header" style={{ borderRadius: '0px' }}>
          <div className="card-header-title">
            <User size={20} color="#0f766e" />
            <span>{t('profileTitle')}</span>
          </div>
          <span className="badge badge-success" style={{ borderRadius: '0px' }}>
            <span className="badge-dot" style={{ borderRadius: '0px' }}></span>
            <span>{t('profileActiveBadge')}</span>
          </span>
        </div>

        <div className="card-body">
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1.25rem' }}>
            <div style={{ padding: '0.85rem 1rem', background: '#f8fafc', borderRadius: '0px', border: '1px solid #e2e8f0' }}>
              <span style={{ color: '#64748b', fontSize: '0.82rem' }}>{t('profileFullName')}</span>
              <p style={{ margin: '4px 0 0 0', fontWeight: 700, fontSize: '1rem', color: '#0f172a' }}>{user?.full_name}</p>
            </div>

            <div style={{ padding: '0.85rem 1rem', background: '#f8fafc', borderRadius: '0px', border: '1px solid #e2e8f0' }}>
              <span style={{ color: '#64748b', fontSize: '0.82rem' }}>{t('profileUsername')}</span>
              <p style={{ margin: '4px 0 0 0', fontWeight: 700, fontSize: '1rem', color: '#0f172a', fontFamily: 'var(--font-latin)' }}>
                {user?.username}
              </p>
            </div>

            <div style={{ padding: '0.85rem 1rem', background: '#f8fafc', borderRadius: '0px', border: '1px solid #e2e8f0' }}>
              <span style={{ color: '#64748b', fontSize: '0.82rem' }}>{t('profileRole')}</span>
              <p style={{ margin: '4px 0 0 0', fontWeight: 700, fontSize: '0.95rem', color: '#0f766e' }}>{user?.role}</p>
            </div>

            <div style={{ padding: '0.85rem 1rem', background: '#f8fafc', borderRadius: '0px', border: '1px solid #e2e8f0' }}>
              <span style={{ color: '#64748b', fontSize: '0.82rem' }}>{t('profileEmail')}</span>
              <p style={{ margin: '4px 0 0 0', color: '#334155' }}>{user?.email || t('profileNotRegistered')}</p>
            </div>

            {user?.facility_name && (
              <div style={{ gridColumn: '1 / -1', padding: '0.85rem 1rem', background: '#f0fdfa', borderRadius: '0px', border: '1px solid #ccfbf1' }}>
                <span style={{ color: '#0f766e', fontSize: '0.82rem', fontWeight: 600 }}>{t('profileFacility')}</span>
                <p style={{ margin: '4px 0 0 0', fontWeight: 700, color: '#0f3d33' }}>
                  {user.facility_name} ({user.client_code})
                </p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Password Change Card */}
      <div className="card" style={{ borderRadius: '0px' }}>
        <div className="card-header" style={{ borderRadius: '0px' }}>
          <div className="card-header-title">
            <KeyRound size={20} color="#0f766e" />
            <span>{t('profileSecurityTitle')}</span>
          </div>
        </div>

        <div className="card-body">
          {statusMsg && (
            <div className="alert-box alert-success" style={{ borderRadius: '0px' }}>
              <CheckCircle2 className="alert-icon" />
              <div>{statusMsg}</div>
            </div>
          )}
          {errorMsg && (
            <div className="alert-box alert-danger" style={{ borderRadius: '0px' }}>
              <AlertCircle className="alert-icon" />
              <div>{errorMsg}</div>
            </div>
          )}

          <form onSubmit={handlePasswordChange} style={{ display: 'flex', flexDirection: 'column', gap: '1.2rem' }}>
            <div className="form-group">
              <label className="form-label required">{t('profileCurrentPassword')}</label>
              <input
                type="password"
                required
                value={oldPassword}
                onChange={(e) => setOldPassword(e.target.value)}
                className="form-input"
                style={{ maxWidth: '420px', borderRadius: '0px' }}
              />
            </div>

            <div className="form-grid-2">
              <div className="form-group">
                <label className="form-label required">{t('profileNewPassword')}</label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="form-input"
                  style={{ borderRadius: '0px' }}
                />
              </div>

              <div className="form-group">
                <label className="form-label required">{t('profileConfirmPassword')}</label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="form-input"
                  style={{ borderRadius: '0px' }}
                />
              </div>
            </div>

            <div>
              <button
                type="submit"
                disabled={loading}
                className="btn btn-primary"
                style={{ borderRadius: '0px' }}
              >
                <Save size={16} />
                <span>{loading ? t('profileSaving') : t('btnUpdatePassword')}</span>
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;
