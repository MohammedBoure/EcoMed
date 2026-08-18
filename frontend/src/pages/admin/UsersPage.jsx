/**
 * frontend/src/pages/admin/UsersPage.jsx
 * --------------------------------------
 * إدارة حسابات المستخدمين والصلاحيات والأدوار (Admin, PlantManager, Driver, ClientUser).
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
  Mail,
  Phone,
  Save,
  User,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';

export const UsersPage = () => {
  const [users, setUsers] = useState([]);
  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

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
      alert('تم إنشاء المستخدم وتفعيل الصلاحيات بنجاح!');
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

  return (
    <div>
      {/* Header */}
      <div className="page-header">
        <div className="page-title-group">
          <h1 className="page-title">
            <Users className="title-icon" />
            <span>إدارة المستخدمين والصلاحيات</span>
          </h1>
          <p className="page-subtitle">
            إدارة حسابات المشرفين، مسؤولي التشغيل، السائقين، وممثلي المنشآت الطبية
          </p>
        </div>

        <div className="page-actions">
          <button onClick={() => setIsAddModalOpen(true)} className="btn btn-primary">
            <UserPlus size={16} />
            <span>إضافة مستخدم جديد</span>
          </button>
        </div>
      </div>

      {/* Users Table Card */}
      <div className="card">
        <div style={{ padding: 0 }}>
          <table className="data-table">
            <thead>
              <tr>
                <th>اسم المستخدم</th>
                <th>الاسم الكامل</th>
                <th>الدور والصلاحيات</th>
                <th>المنشأة المرتبطة</th>
                <th>الهاتف والبريد</th>
                <th>الحالة</th>
                <th>إجراءات</th>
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
              ) : users.length > 0 ? (
                users.map((u) => (
                  <tr key={u.id}>
                    <td className="cell-primary" style={{ fontFamily: 'var(--font-latin)' }}>
                      {u.username}
                    </td>
                    <td style={{ fontWeight: 600 }}>{u.full_name}</td>
                    <td>{getRoleBadge(u.role)}</td>
                    <td>{u.facility_name || '-'}</td>
                    <td style={{ fontFamily: 'var(--font-latin)' }}>{u.phone || u.email || '-'}</td>
                    <td>
                      <StatusBadge status={u.is_active ? 'ACTIVE' : 'INACTIVE'} />
                    </td>
                    <td>
                      <button
                        onClick={() => toggleUserStatus(u)}
                        className={`btn ${u.is_active ? 'btn-danger' : 'btn-success'} btn-sm`}
                        style={{ fontSize: '0.75rem', padding: '3px 8px' }}
                      >
                        {u.is_active ? 'تعطيل الحساب' : 'تفعيل الحساب'}
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="7" style={{ textAlign: 'center', padding: '2.5rem', color: '#94a3b8' }}>
                    لا يوجد مستخدمين مسجلين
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
              <label className="form-label required">اسم المستخدم (Username)</label>
              <input
                type="text"
                required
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
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                className="form-input"
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label required">الاسم الكامل</label>
            <input
              type="text"
              required
              value={formData.full_name}
              onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
              className="form-input"
            />
          </div>

          <div className="form-grid-2">
            <div className="form-group">
              <label className="form-label required">الدور في المنظومة</label>
              <select
                value={formData.role}
                onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                className="form-select"
              >
                <option value="Admin">مدير عام للنظام (Admin)</option>
                <option value="PlantManager">مسؤول المحرقة والتشغيل (PlantManager)</option>
                <option value="Driver">سائق ومندوب جمع ميداني (Driver)</option>
                <option value="ClientUser">ممثل منشأة صحية / عيادة / مخبر (ClientUser)</option>
                <option value="Inspector">مفتش رقابي بيئي / صحي (Inspector)</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">المنشأة المرتبطة (إن كان عميلاً)</label>
              <select
                value={formData.client_id}
                onChange={(e) => setFormData({ ...formData, client_id: e.target.value })}
                className="form-select"
              >
                <option value="">بدون منشأة (طاقم داخلي)</option>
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
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                className="form-input"
              />
            </div>
            <div className="form-group">
              <label className="form-label">البريد الإلكتروني</label>
              <input
                type="email"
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
    </div>
  );
};

export default UsersPage;
