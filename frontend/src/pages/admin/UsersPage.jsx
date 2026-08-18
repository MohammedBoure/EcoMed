/**
 * frontend/src/pages/admin/UsersPage.jsx
 * --------------------------------------
 * إدارة حسابات المستخدمين، الصلاحيات، الأدوار، وإنشاء وتعيين كلمات المرور للعملاء والسائقين.
 */

import React, { useEffect, useState } from 'react';
import { userService } from '../../services/userService';
import { clientService } from '../../services/clientService';
import Modal from '../../components/common/Modal';
import StatusBadge from '../../components/common/StatusBadge';
import {
  Users,
  UserPlus,
  Shield,
  Truck,
  Building2,
  RefreshCw,
  Lock,
  Key,
  Mail,
  Phone,
  Save,
  User,
  CheckCircle2,
  AlertCircle,
  Search,
  Filter
} from 'lucide-react';

export const UsersPage = () => {
  const [users, setUsers] = useState([]);
  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('ALL');
  
  // Modals state
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [resetModalUser, setResetModalUser] = useState(null);
  const [newPassword, setNewPassword] = useState('');
  const [resetLoading, setResetLoading] = useState(false);

  const [formData, setFormData] = useState({
    username: '',
    password: '',
    full_name: '',
    role: 'ClientUser',
    email: '',
    phone: '',
    client_id: '',
  });

  useEffect(() => {
    loadUsers();
    loadClients();
  }, []);

  const loadUsers = async () => {
    setLoading(true);
    try {
      const data = await userService.getUsers();
      setUsers(data);
    } catch (err) {
      console.error('Failed to load users:', err);
    } finally {
      setLoading(false);
    }
  };

  const loadClients = async () => {
    try {
      const data = await clientService.getClients();
      setClients(data);
    } catch (err) {
      console.error('Failed to load clients:', err);
    }
  };

  const handleCreateUser = async (e) => {
    e.preventDefault();
    try {
      await userService.createUser({
        ...formData,
        client_id: formData.client_id ? Number(formData.client_id) : null,
      });
      setIsAddModalOpen(false);
      setFormData({
        username: '',
        password: '',
        full_name: '',
        role: 'ClientUser',
        email: '',
        phone: '',
        client_id: '',
      });
      loadUsers();
      alert('تم إنشاء حساب المستخدم وربطه بالمنظومة بنجاح!');
    } catch (err) {
      alert(err.response?.data?.detail || 'فشل إنشاء المستخدم');
    }
  };

  const toggleUserStatus = async (user) => {
    try {
      await userService.updateUser(user.id, { is_active: !user.is_active });
      loadUsers();
    } catch (err) {
      alert('فشل تعديل حالة الحساب');
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    if (!resetModalUser || !newPassword) return;
    setResetLoading(true);
    try {
      await userService.resetPassword(resetModalUser.id, newPassword);
      alert(`تم تعيين كلمة المرور الجديدة للحساب (${resetModalUser.username}) بنجاح!`);
      setResetModalUser(null);
      setNewPassword('');
    } catch (err) {
      alert(err.response?.data?.detail || 'فشل إعادة تعيين كلمة المرور');
    } finally {
      setResetLoading(false);
    }
  };

  const getRoleBadge = (role) => {
    switch (role) {
      case 'Admin':
        return (
          <span className="badge badge-danger">
            <Shield size={11} />
            <span>مدير عام (Admin)</span>
          </span>
        );
      case 'PlantManager':
        return (
          <span className="badge badge-warning">
            <Shield size={11} />
            <span>مدير المحرقة (PlantManager)</span>
          </span>
        );
      case 'Driver':
        return (
          <span className="badge badge-info">
            <Truck size={11} />
            <span>سائق ومندوب جمع (Driver)</span>
          </span>
        );
      case 'ClientUser':
        return (
          <span className="badge badge-success">
            <Building2 size={11} />
            <span>منشأة صحية (ClientUser)</span>
          </span>
        );
      default:
        return <span className="badge badge-neutral">{role}</span>;
    }
  };

  const filteredUsers = users.filter((u) => {
    const matchesSearch =
      u.username?.toLowerCase().includes(search.toLowerCase()) ||
      u.full_name?.toLowerCase().includes(search.toLowerCase()) ||
      u.facility_name?.toLowerCase().includes(search.toLowerCase()) ||
      u.email?.toLowerCase().includes(search.toLowerCase());

    const matchesRole = roleFilter === 'ALL' || u.role === roleFilter;

    return matchesSearch && matchesRole;
  });

  return (
    <div>
      {/* Header */}
      <div className="page-header">
        <div className="page-title-group">
          <h1 className="page-title">
            <Users className="title-icon" />
            <span>إدارة المستخدمين وحسابات المنشآت الطبية</span>
          </h1>
          <p className="page-subtitle">
            إنشاء والتحكم بحسابات مسؤولي المنشآت الصحية (Clients)، السائقين، والمدراء، مع تعيين الصلاحيات وكلمات المرور
          </p>
        </div>

        <div className="page-actions">
          <button onClick={() => setIsAddModalOpen(true)} className="btn btn-primary">
            <UserPlus size={16} />
            <span>إضافة مستخدم جديد</span>
          </button>
        </div>
      </div>

      {/* Filter and Search Bar Card */}
      <div className="card" style={{ marginBottom: '1.5rem' }}>
        <div className="card-body" style={{ padding: '1rem 1.25rem' }}>
          <div style={{ display: 'flex', gap: '1rem', alignItems: 'center', flexWrap: 'wrap', justifyContent: 'space-between' }}>
            {/* Search Input */}
            <div style={{ position: 'relative', flex: '1 1 280px' }}>
              <Search
                size={16}
                color="#64748b"
                style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)' }}
              />
              <input
                type="text"
                placeholder="البحث باسم المستخدم، الاسم الكامل، أو اسم المنشأة..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="form-input"
                style={{ paddingRight: '36px' }}
              />
            </div>

            {/* Role Filter Tabs */}
            <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
              <button
                onClick={() => setRoleFilter('ALL')}
                className={`btn btn-sm ${roleFilter === 'ALL' ? 'btn-primary' : 'btn-secondary'}`}
              >
                الكل ({users.length})
              </button>
              <button
                onClick={() => setRoleFilter('ClientUser')}
                className={`btn btn-sm ${roleFilter === 'ClientUser' ? 'btn-primary' : 'btn-secondary'}`}
              >
                المنشآت الصحية ({users.filter((u) => u.role === 'ClientUser').length})
              </button>
              <button
                onClick={() => setRoleFilter('Driver')}
                className={`btn btn-sm ${roleFilter === 'Driver' ? 'btn-primary' : 'btn-secondary'}`}
              >
                السائقين ({users.filter((u) => u.role === 'Driver').length})
              </button>
              <button
                onClick={() => setRoleFilter('Admin')}
                className={`btn btn-sm ${roleFilter === 'Admin' ? 'btn-primary' : 'btn-secondary'}`}
              >
                المدراء ({users.filter((u) => u.role === 'Admin' || u.role === 'PlantManager').length})
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Users Table Card */}
      <div className="card">
        <div style={{ padding: 0 }}>
          <table className="data-table">
            <thead>
              <tr>
                <th>اسم المستخدم (Login)</th>
                <th>الاسم الكامل</th>
                <th>الدور والصلاحيات</th>
                <th>المنشأة المرتبطة</th>
                <th>الهاتف والبريد</th>
                <th>الحالة</th>
                <th>التحكم بالحساب</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="7" style={{ textAlign: 'center', padding: '2.5rem', color: '#64748b' }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}>
                      <RefreshCw size={18} className="spin" />
                      <span>جاري تحميل قائمة المستخدمين...</span>
                    </div>
                  </td>
                </tr>
              ) : filteredUsers.length > 0 ? (
                filteredUsers.map((u) => (
                  <tr key={u.id}>
                    <td className="cell-primary" style={{ fontFamily: 'var(--font-latin)' }}>
                      {u.username}
                    </td>
                    <td style={{ fontWeight: 600 }}>{u.full_name}</td>
                    <td>{getRoleBadge(u.role)}</td>
                    <td>
                      {u.facility_name ? (
                        <div style={{ display: 'flex', alignItems: 'center', gap: '4px', color: '#0f766e', fontWeight: 600 }}>
                          <Building2 size={14} />
                          <span>{u.facility_name}</span>
                        </div>
                      ) : (
                        <span style={{ color: '#94a3b8' }}>-</span>
                      )}
                    </td>
                    <td style={{ fontFamily: 'var(--font-latin)' }}>{u.phone || u.email || '-'}</td>
                    <td>
                      <StatusBadge status={u.is_active ? 'ACTIVE' : 'INACTIVE'} />
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: '6px' }}>
                        <button
                          onClick={() => {
                            setResetModalUser(u);
                            setNewPassword('');
                          }}
                          className="btn btn-secondary btn-sm"
                          title="إعادة تعيين كلمة المرور"
                        >
                          <Key size={13} color="#0f766e" />
                          <span>كلمة المرور</span>
                        </button>
                        <button
                          onClick={() => toggleUserStatus(u)}
                          className={`btn ${u.is_active ? 'btn-danger' : 'btn-success'} btn-sm`}
                        >
                          {u.is_active ? 'تعطيل' : 'تفعيل'}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="7" style={{ textAlign: 'center', padding: '2.5rem', color: '#94a3b8' }}>
                    لا يوجد مستخدمين يطابقون خيارات البحث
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
        title="إنشاء حساب مستخدم جديد وتحديد الصلاحيات"
        maxWidth="620px"
      >
        <form onSubmit={handleCreateUser} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <div className="form-grid-2">
            <div className="form-group">
              <label className="form-label required">اسم المستخدم لتسجيل الدخول (Username)</label>
              <input
                type="text"
                required
                placeholder="مثال: dr_karim / clinic_chifa"
                value={formData.username}
                onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                className="form-input"
              />
            </div>
            <div className="form-group">
              <label className="form-label required">كلمة المرور الأولية</label>
              <input
                type="password"
                required
                minLength={6}
                placeholder="******"
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                className="form-input"
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label required">الاسم الكامل للمستخدم أو الطبيب المسؤول</label>
            <input
              type="text"
              required
              placeholder="مثال: د. كريم بلقاسم"
              value={formData.full_name}
              onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
              className="form-input"
            />
          </div>

          <div className="form-grid-2">
            <div className="form-group">
              <label className="form-label required">نوع الحساب / الدور في المنظومة</label>
              <select
                value={formData.role}
                onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                className="form-select"
              >
                <option value="ClientUser">ممثل منشأة صحية / عيادة / مخبر (ClientUser)</option>
                <option value="Driver">سائق ومندوب جمع ميداني (Driver)</option>
                <option value="PlantManager">مسؤول المحرقة والتشغيل (PlantManager)</option>
                <option value="Admin">مدير عام للنظام (Admin)</option>
                <option value="Inspector">مفتش رقابي بيئي / صحي (Inspector)</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">المنشأة الصحية المرتبطة (للعملاء)</label>
              <select
                value={formData.client_id}
                onChange={(e) => setFormData({ ...formData, client_id: e.target.value })}
                className="form-select"
              >
                <option value="">بدون منشأة (طاقم داخلي / مدير)</option>
                {clients.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.facility_name} ({c.client_code})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="form-grid-2">
            <div className="form-group">
              <label className="form-label">رقم الهاتف</label>
              <input
                type="tel"
                placeholder="0550123456"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                className="form-input"
              />
            </div>
            <div className="form-group">
              <label className="form-label">البريد الإلكتروني</label>
              <input
                type="email"
                placeholder="contact@facility.dz"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                className="form-input"
              />
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '0.5rem' }}>
            <button
              type="button"
              onClick={() => setIsAddModalOpen(false)}
              className="btn btn-secondary"
            >
              إلغاء
            </button>
            <button
              type="submit"
              className="btn btn-primary"
            >
              <Save size={16} />
              <span>إنشاء وتفعيل الحساب</span>
            </button>
          </div>
        </form>
      </Modal>

      {/* Reset Password Modal */}
      {resetModalUser && (
        <Modal
          isOpen={Boolean(resetModalUser)}
          onClose={() => setResetModalUser(null)}
          title={`إعادة تعيين كلمة المرور: ${resetModalUser.username}`}
          maxWidth="460px"
        >
          <form onSubmit={handleResetPassword} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            <div style={{ background: '#f8fafc', padding: '0.85rem', borderRadius: '8px', border: '1px solid #e2e8f0', fontSize: '0.88rem', color: '#475569' }}>
              سيتم تعيين كلمة مرور جديدة للمستخدم <strong>{resetModalUser.full_name}</strong> ({resetModalUser.username}).
            </div>

            <div className="form-group">
              <label className="form-label required">كلمة المرور الجديدة</label>
              <input
                type="password"
                required
                minLength={6}
                placeholder="أدخل كلمة المرور الجديدة (6 أحرف على الأقل)"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="form-input"
              />
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem' }}>
              <button
                type="button"
                onClick={() => setResetModalUser(null)}
                className="btn btn-secondary"
              >
                إلغاء
              </button>
              <button
                type="submit"
                disabled={resetLoading}
                className="btn btn-primary"
              >
                <Key size={15} />
                <span>{resetLoading ? 'جاري الحفظ...' : 'تعيين كلمة المرور الجديدة'}</span>
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
};

export default UsersPage;
