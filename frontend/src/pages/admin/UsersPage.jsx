/**
 * frontend/src/pages/admin/UsersPage.jsx
 * --------------------------------------
 * إدارة المستخدمين، الأدوار، والصلاحيات (RBAC) وحسابات العيادات والسائقين.
 */

import React, { useEffect, useState } from 'react';
import { useLanguage } from '../../context/LanguageContext';
import { userService } from '../../services/userService';
import { clientService } from '../../services/clientService';
import StatusBadge from '../../components/common/StatusBadge';
import Modal from '../../components/common/Modal';
import {
  Users,
  Plus,
  Search,
  KeyRound,
  UserX,
  UserCheck,
  RefreshCw,
  Save,
  CheckCircle2,
  Building2
} from 'lucide-react';

export const UsersPage = () => {
  const { t } = useLanguage();
  const [users, setUsers] = useState([]);
  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState('');

  // Modals
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isResetPwdModalOpen, setIsResetPwdModalOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);

  // Add User Form
  const [addForm, setAddForm] = useState({
    username: '',
    password: '',
    full_name: '',
    role: 'ClientUser',
    client_id: '',
    phone: '',
    email: '',
  });

  // Reset Password Form
  const [newPassword, setNewPassword] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const [usersData, clientsData] = await Promise.all([
        userService.getAllUsers(),
        clientService.getAllClients(),
      ]);
      setUsers(usersData);
      setClients(clientsData);
    } catch (err) {
      console.error('Failed to load users:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateUser = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await userService.createUser({
        ...addForm,
        client_id: addForm.client_id ? Number(addForm.client_id) : null,
      });

      alert(t('addUserSuccessAlert'));
      setIsAddModalOpen(false);
      setAddForm({
        username: '',
        password: '',
        full_name: '',
        role: 'ClientUser',
        client_id: '',
        phone: '',
        email: '',
      });
      loadData();
    } catch (err) {
      alert(err.response?.data?.detail || t('addUserFailAlert'));
    } finally {
      setSaving(false);
    }
  };

  const handleToggleStatus = async (user) => {
    try {
      if (user.is_active) {
        await userService.deactivateUser(user.id);
      } else {
        await userService.activateUser(user.id);
      }
      loadData();
    } catch (err) {
      alert(err.response?.data?.detail || t('userToggleStatusFail'));
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await userService.resetPassword(selectedUser.id, newPassword);
      alert(t('resetPwdSuccessAlert'));
      setIsResetPwdModalOpen(false);
      setNewPassword('');
    } catch (err) {
      alert(err.response?.data?.detail || t('resetPwdFailAlert'));
    } finally {
      setSaving(false);
    }
  };

  const filteredUsers = users.filter((u) => {
    const matchSearch =
      u.username?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      u.full_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      u.facility_name?.toLowerCase().includes(searchQuery.toLowerCase());

    const matchRole = roleFilter ? u.role === roleFilter : true;
    return matchSearch && matchRole;
  });

  return (
    <div>
      {/* Header */}
      <div className="page-header">
        <div className="page-title-group">
          <h1 className="page-title">
            <Users className="title-icon" />
            <span>{t('usersTitle')}</span>
          </h1>
          <p className="page-subtitle">
            {t('usersSubtitle')}
          </p>
        </div>

        <div className="page-actions">
          <button onClick={loadData} className="btn btn-secondary btn-sm" style={{ borderRadius: '0px' }}>
            <RefreshCw size={14} />
            <span>{t('btnRefreshArchive')}</span>
          </button>
          <button onClick={() => setIsAddModalOpen(true)} className="btn btn-primary" style={{ borderRadius: '0px' }}>
            <Plus size={16} />
            <span>{t('btnAddUser')}</span>
          </button>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div style={{ display: 'flex', gap: '1rem', marginBottom: '1.5rem', flexWrap: 'wrap' }}>
        <div className="search-bar" style={{ flex: 1, minWidth: '260px', marginBottom: 0, borderRadius: '0px' }}>
          <Search size={18} className="search-icon" />
          <input
            type="text"
            placeholder={t('usersSearchPlaceholder')}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="search-input"
            style={{ borderRadius: '0px' }}
          />
        </div>

        <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
          <button
            onClick={() => setRoleFilter('')}
            className={`btn btn-sm ${roleFilter === '' ? 'btn-primary' : 'btn-secondary'}`}
            style={{ borderRadius: '0px' }}
          >
            {t('usersFilterAll')}
          </button>
          <button
            onClick={() => setRoleFilter('ClientUser')}
            className={`btn btn-sm ${roleFilter === 'ClientUser' ? 'btn-primary' : 'btn-secondary'}`}
            style={{ borderRadius: '0px' }}
          >
            {t('usersFilterClients')}
          </button>
          <button
            onClick={() => setRoleFilter('Driver')}
            className={`btn btn-sm ${roleFilter === 'Driver' ? 'btn-primary' : 'btn-secondary'}`}
            style={{ borderRadius: '0px' }}
          >
            {t('usersFilterDrivers')}
          </button>
          <button
            onClick={() => setRoleFilter('Admin')}
            className={`btn btn-sm ${roleFilter === 'Admin' ? 'btn-primary' : 'btn-secondary'}`}
            style={{ borderRadius: '0px' }}
          >
            {t('usersFilterAdmins')}
          </button>
        </div>
      </div>

      {/* Users Table Card */}
      <div className="card" style={{ borderRadius: '0px' }}>
        <div style={{ padding: 0 }}>
          <table className="data-table">
            <thead>
              <tr>
                <th>{t('thLoginUsername')}</th>
                <th>{t('thFullName')}</th>
                <th>{t('thRolePermissions')}</th>
                <th>{t('thLinkedFacility')}</th>
                <th>{t('thContactInfo')}</th>
                <th>{t('thAccountStatus')}</th>
                <th>{t('thAccountControls')}</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="7" style={{ textAlign: 'center', padding: '2.5rem', color: '#64748b' }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}>
                      <RefreshCw size={18} className="spin" />
                      <span>{t('usersLoading')}</span>
                    </div>
                  </td>
                </tr>
              ) : filteredUsers.length > 0 ? (
                filteredUsers.map((u) => (
                  <tr key={u.id}>
                    <td className="cell-primary" style={{ fontFamily: 'var(--font-latin)' }}>
                      {u.username}
                    </td>
                    <td><strong>{u.full_name}</strong></td>
                    <td>
                      <span className="badge badge-info" style={{ borderRadius: '0px' }}>{u.role}</span>
                    </td>
                    <td>
                      {u.facility_name ? (
                        <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                          <Building2 size={14} color="#0f766e" />
                          <span>{u.facility_name}</span>
                        </div>
                      ) : (
                        <span style={{ color: '#94a3b8' }}>---</span>
                      )}
                    </td>
                    <td style={{ fontSize: '0.84rem' }}>
                      <div>{u.phone || '---'}</div>
                      <div style={{ color: '#64748b', fontSize: '0.78rem' }}>{u.email || ''}</div>
                    </td>
                    <td>
                      <StatusBadge status={u.is_active ? 'ACTIVE' : 'INACTIVE'} />
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: '0.4rem' }}>
                        <button
                          onClick={() => {
                            setSelectedUser(u);
                            setIsResetPwdModalOpen(true);
                          }}
                          className="btn btn-secondary btn-sm"
                          title={t('btnResetPassword')}
                          style={{ borderRadius: '0px' }}
                        >
                          <KeyRound size={13} />
                          <span>{t('btnResetPassword')}</span>
                        </button>
                        <button
                          onClick={() => handleToggleStatus(u)}
                          className="btn btn-secondary btn-sm"
                          title={u.is_active ? t('btnDeactivate') : t('btnActivate')}
                          style={{ color: u.is_active ? '#dc2626' : '#059669', borderRadius: '0px' }}
                        >
                          {u.is_active ? <UserX size={13} /> : <UserCheck size={13} />}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="7" style={{ textAlign: 'center', padding: '2.5rem', color: '#94a3b8' }}>
                    {t('usersNoMatches')}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add User Modal */}
      <Modal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        title={t('addUserModalTitle')}
        maxWidth="620px"
      >
        <form onSubmit={handleCreateUser} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <div className="form-grid-2">
            <div className="form-group">
              <label className="form-label required">{t('addUserUsername')}</label>
              <input
                type="text"
                required
                placeholder={t('addUserUsernamePlaceholder')}
                value={addForm.username}
                onChange={(e) => setAddForm({ ...addForm, username: e.target.value })}
                className="form-input"
                style={{ borderRadius: '0px' }}
              />
            </div>

            <div className="form-group">
              <label className="form-label required">{t('addUserPassword')}</label>
              <input
                type="password"
                required
                minLength={6}
                placeholder="••••••••"
                value={addForm.password}
                onChange={(e) => setAddForm({ ...addForm, password: e.target.value })}
                className="form-input"
                style={{ borderRadius: '0px' }}
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label required">{t('addUserFullName')}</label>
            <input
              type="text"
              required
              placeholder={t('addUserFullNamePlaceholder')}
              value={addForm.full_name}
              onChange={(e) => setAddForm({ ...addForm, full_name: e.target.value })}
              className="form-input"
              style={{ borderRadius: '0px' }}
            />
          </div>

          <div className="form-grid-2">
            <div className="form-group">
              <label className="form-label required">{t('addUserRole')}</label>
              <select
                value={addForm.role}
                onChange={(e) => setAddForm({ ...addForm, role: e.target.value })}
                className="form-select"
                style={{ borderRadius: '0px' }}
              >
                <option value="ClientUser">{t('roleClientUser')}</option>
                <option value="Driver">{t('roleDriver')}</option>
                <option value="PlantManager">{t('rolePlantManager')}</option>
                <option value="Admin">{t('roleAdmin')}</option>
                <option value="Inspector">{t('roleInspector')}</option>
              </select>
            </div>

            {addForm.role === 'ClientUser' ? (
              <div className="form-group">
                <label className="form-label required">{t('addUserFacility')}</label>
                <select
                  value={addForm.client_id}
                  onChange={(e) => setAddForm({ ...addForm, client_id: e.target.value })}
                  className="form-select"
                  style={{ borderRadius: '0px' }}
                >
                  <option value="">-- اختر المنشأة --</option>
                  {clients.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.facility_name} ({c.client_code})
                    </option>
                  ))}
                </select>
              </div>
            ) : (
              <div className="form-group">
                <label className="form-label">{t('addUserFacility')}</label>
                <input
                  type="text"
                  disabled
                  value={t('addUserNoFacility')}
                  className="form-input"
                  style={{ background: '#f1f5f9', borderRadius: '0px' }}
                />
              </div>
            )}
          </div>

          <div className="form-grid-2">
            <div className="form-group">
              <label className="form-label">{t('addUserPhone')}</label>
              <input
                type="tel"
                placeholder="0550 00 00 00"
                value={addForm.phone}
                onChange={(e) => setAddForm({ ...addForm, phone: e.target.value })}
                className="form-input"
                style={{ borderRadius: '0px' }}
              />
            </div>

            <div className="form-group">
              <label className="form-label">{t('addUserEmail')}</label>
              <input
                type="email"
                placeholder="user@ecomed.dz"
                value={addForm.email}
                onChange={(e) => setAddForm({ ...addForm, email: e.target.value })}
                className="form-input"
                style={{ borderRadius: '0px' }}
              />
            </div>
          </div>

          <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end', marginTop: '0.5rem' }}>
            <button
              type="button"
              onClick={() => setIsAddModalOpen(false)}
              className="btn btn-secondary"
              style={{ borderRadius: '0px' }}
            >
              {t('btnCancel')}
            </button>
            <button
              type="submit"
              disabled={saving}
              className="btn btn-primary"
              style={{ borderRadius: '0px' }}
            >
              <Save size={16} />
              <span>{saving ? t('profileSaving') : t('addUserSubmit')}</span>
            </button>
          </div>
        </form>
      </Modal>

      {/* Reset Password Modal */}
      <Modal
        isOpen={isResetPwdModalOpen}
        onClose={() => setIsResetPwdModalOpen(false)}
        title={`${t('resetPwdModalTitle')}${selectedUser?.username}`}
        maxWidth="480px"
      >
        <form onSubmit={handleResetPassword} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <p style={{ color: '#64748b', fontSize: '0.88rem', margin: 0 }}>
            {t('resetPwdNotice')} <strong>{selectedUser?.full_name}</strong>.
          </p>

          <div className="form-group">
            <label className="form-label required">{t('resetPwdNewPassword')}</label>
            <input
              type="password"
              required
              minLength={6}
              placeholder={t('resetPwdPlaceholder')}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="form-input"
              style={{ borderRadius: '0px' }}
            />
          </div>

          <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end', marginTop: '0.5rem' }}>
            <button
              type="button"
              onClick={() => setIsResetPwdModalOpen(false)}
              className="btn btn-secondary"
              style={{ borderRadius: '0px' }}
            >
              {t('btnCancel')}
            </button>
            <button
              type="submit"
              disabled={saving}
              className="btn btn-primary"
              style={{ borderRadius: '0px' }}
            >
              <KeyRound size={16} />
              <span>{saving ? t('profileSaving') : t('resetPwdSubmit')}</span>
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default UsersPage;
