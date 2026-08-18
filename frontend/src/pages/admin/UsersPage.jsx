/**
 * frontend/src/pages/admin/UsersPage.jsx
 * --------------------------------------
 * إدارة حسابات المستخدمين والصلاحيات والأدوار (Admin, PlantManager, Driver, ClientUser).
 */

import React, { useEffect, useState } from 'react';
import { userService } from '../../services/userService';
import { clientService } from '../../services/clientService';
import Modal from '../../components/common/Modal';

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
      alert('تم إنشاء المستخدم بنجاح!');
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

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
        <div>
          <h2 style={{ color: '#0f5132', margin: 0 }}>👥 إدارة المستخدمين والصلاحيات</h2>
          <small style={{ color: '#64748b' }}>إدارة حسابات المشرفين، السائقين، ومسؤولي المنشآت الطبية</small>
        </div>

        <button
          onClick={() => setIsAddModalOpen(true)}
          style={{ background: '#0f5132', color: '#ffffff', border: 'none', padding: '10px 18px', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer' }}
        >
          ➕ إضافة مستخدم جديد
        </button>
      </div>

      {/* Users Table */}
      <div style={{ background: '#ffffff', borderRadius: '10px', boxShadow: '0 2px 4px rgba(0,0,0,0.05)', overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'right' }}>
          <thead>
            <tr style={{ background: '#f8fafc', borderBottom: '2px solid #e2e8f0', color: '#475569' }}>
              <th style={{ padding: '12px' }}>اسم المستخدم</th>
              <th style={{ padding: '12px' }}>الاسم الكامل</th>
              <th style={{ padding: '12px' }}>الدور</th>
              <th style={{ padding: '12px' }}>المنشأة الصحية المرتبطة</th>
              <th style={{ padding: '12px' }}>الهاتف / البريد</th>
              <th style={{ padding: '12px' }}>الحالة</th>
              <th style={{ padding: '12px' }}>إجراءات</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan="7" style={{ textAlign: 'center', padding: '2rem' }}>جاري التحميل...</td>
              </tr>
            ) : users.length > 0 ? (
              users.map((u) => (
                <tr key={u.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                  <td style={{ padding: '12px', fontWeight: 'bold' }}>{u.username}</td>
                  <td style={{ padding: '12px' }}>{u.full_name}</td>
                  <td style={{ padding: '12px' }}>
                    <span
                      style={{
                        background: u.role === 'Admin' ? '#fee2e2' : u.role === 'Driver' ? '#e0f2fe' : '#ecfdf5',
                        color: u.role === 'Admin' ? '#991b1b' : u.role === 'Driver' ? '#0369a1' : '#047857',
                        padding: '3px 8px',
                        borderRadius: '4px',
                        fontSize: '0.85rem',
                        fontWeight: 'bold',
                      }}
                    >
                      {u.role}
                    </span>
                  </td>
                  <td style={{ padding: '12px' }}>{u.facility_name || '-'}</td>
                  <td style={{ padding: '12px' }}>{u.phone || u.email || '-'}</td>
                  <td style={{ padding: '12px' }}>
                    <span style={{ color: u.is_active ? '#16a34a' : '#dc2626', fontWeight: 'bold' }}>
                      {u.is_active ? 'نشط' : 'معطل'}
                    </span>
                  </td>
                  <td style={{ padding: '12px' }}>
                    <button
                      onClick={() => toggleUserStatus(u)}
                      style={{
                        padding: '4px 10px',
                        background: u.is_active ? '#fee2e2' : '#dcfce7',
                        color: u.is_active ? '#991b1b' : '#166534',
                        border: 'none',
                        borderRadius: '4px',
                        cursor: 'pointer',
                        fontSize: '0.82rem',
                      }}
                    >
                      {u.is_active ? 'تعطيل' : 'تفعيل'}
                    </button>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="7" style={{ textAlign: 'center', padding: '2rem', color: '#94a3b8' }}>
                  لا يوجد مستخدمين
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Add User Modal */}
      <Modal isOpen={isAddModalOpen} onClose={() => setIsAddModalOpen(false)} title="إضافة حساب مستخدم جديد">
        <form onSubmit={handleCreateUser} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div>
              <label style={{ display: 'block', fontWeight: 'bold', marginBottom: '4px' }}>اسم المستخدم (Username) *</label>
              <input
                type="text"
                required
                value={formData.username}
                onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1' }}
              />
            </div>
            <div>
              <label style={{ display: 'block', fontWeight: 'bold', marginBottom: '4px' }}>كلمة المرور *</label>
              <input
                type="password"
                required
                minLength={6}
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1' }}
              />
            </div>
          </div>

          <div>
            <label style={{ display: 'block', fontWeight: 'bold', marginBottom: '4px' }}>الاسم الكامل *</label>
            <input
              type="text"
              required
              value={formData.full_name}
              onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
              style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1' }}
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div>
              <label style={{ display: 'block', fontWeight: 'bold', marginBottom: '4px' }}>الدور في المنظومة *</label>
              <select
                value={formData.role}
                onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1' }}
              >
                <option value="Admin">مدير عام للنظام (Admin)</option>
                <option value="PlantManager">مسؤول المحرقة والتشغيل (PlantManager)</option>
                <option value="Driver">سائق ومندوب جمع ميداني (Driver)</option>
                <option value="ClientUser">ممثل منشأة صحية / عيادة / مخبر (ClientUser)</option>
                <option value="Inspector">مفتش رقابي (Inspector)</option>
              </select>
            </div>
            <div>
              <label style={{ display: 'block', fontWeight: 'bold', marginBottom: '4px' }}>المنشأة المرتبطة (إن كان عميلاً)</label>
              <select
                value={formData.client_id}
                onChange={(e) => setFormData({ ...formData, client_id: e.target.value })}
                style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1' }}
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

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div>
              <label style={{ display: 'block', fontWeight: 'bold', marginBottom: '4px' }}>رقم الهاتف</label>
              <input
                type="tel"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1' }}
              />
            </div>
            <div>
              <label style={{ display: 'block', fontWeight: 'bold', marginBottom: '4px' }}>البريد الإلكتروني</label>
              <input
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1' }}
              />
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '1rem' }}>
            <button
              type="button"
              onClick={() => setIsAddModalOpen(false)}
              style={{ padding: '8px 16px', background: '#f1f5f9', border: '1px solid #cbd5e1', borderRadius: '6px', cursor: 'pointer' }}
            >
              إلغاء
            </button>
            <button
              type="submit"
              style={{ padding: '8px 20px', background: '#0f5132', color: '#ffffff', border: 'none', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer' }}
            >
              إنشاء الحساب 👤
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default UsersPage;
