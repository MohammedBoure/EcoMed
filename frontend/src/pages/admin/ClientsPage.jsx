/**
 * frontend/src/pages/admin/ClientsPage.jsx
 * ----------------------------------------
 * إدارة المنشآت الصحية، المخابر، الصيدليات، والمستشفيات المسجلة بالمنظومة.
 */

import React, { useEffect, useState } from 'react';
import { clientService } from '../../services/clientService';
import Modal from '../../components/common/Modal';
import StatusBadge from '../../components/common/StatusBadge';
import {
  Building2,
  Plus,
  Search,
  Edit3,
  Save,
  Phone,
  MapPin,
  User,
  Mail,
  Layers,
  AlertCircle,
  CheckCircle2,
  RefreshCw,
  Eye
} from 'lucide-react';

export const ClientsPage = () => {
  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingClient, setEditingClient] = useState(null);
  const [selectedClient, setSelectedClient] = useState(null);

  const [formData, setFormData] = useState({
    facility_name: '',
    facility_type: 'CLINIC',
    contact_person: '',
    phone: '',
    email: '',
    address: '',
    city: 'جيجل',
    state: 'Jijel',
    is_active: true,
  });

  useEffect(() => {
    loadClients();
  }, []);

  const loadClients = async () => {
    setLoading(true);
    try {
      const data = await clientService.getAll();
      setClients(data);
    } catch (err) {
      console.error('Failed to load clients:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenAdd = () => {
    setEditingClient(null);
    setFormData({
      facility_name: '',
      facility_type: 'CLINIC',
      contact_person: '',
      phone: '',
      email: '',
      address: '',
      city: 'جيجل',
      state: 'Jijel',
      is_active: true,
    });
    setIsModalOpen(true);
  };

  const handleOpenEdit = (client) => {
    setEditingClient(client);
    setFormData({
      facility_name: client.facility_name,
      facility_type: client.facility_type,
      contact_person: client.contact_person,
      phone: client.phone,
      email: client.email || '',
      address: client.address || '',
      city: client.city || 'جيجل',
      state: client.state || 'Jijel',
      is_active: client.is_active,
    });
    setIsModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingClient) {
        await clientService.update(editingClient.id, formData);
      } else {
        await clientService.create(formData);
      }
      setIsModalOpen(false);
      loadClients();
    } catch (err) {
      alert(err.response?.data?.detail || 'حدث خطأ أثناء حفظ بيانات المنشأة');
    }
  };

  const filteredClients = clients.filter(
    (c) =>
      c.facility_name?.toLowerCase().includes(search.toLowerCase()) ||
      c.client_code?.toLowerCase().includes(search.toLowerCase()) ||
      c.contact_person?.toLowerCase().includes(search.toLowerCase()) ||
      c.city?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div>
      {/* Header */}
      <div className="page-header">
        <div className="page-title-group">
          <h1 className="page-title">
            <Building2 className="title-icon" />
            <span>سجل المنشآت والعملاء الصحيين</span>
          </h1>
          <p className="page-subtitle">
            إدارة بيانات العيادات، المخابر، الصيدليات، والمستشفيات المتعاقدة
          </p>
        </div>

        <div className="page-actions">
          <button onClick={handleOpenAdd} className="btn btn-primary">
            <Plus size={16} />
            <span>تسجيل منشأة جديدة</span>
          </button>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="card" style={{ marginBottom: '1.5rem' }}>
        <div className="card-body" style={{ padding: '1rem 1.25rem' }}>
          <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
            <div style={{ position: 'relative', flex: 1, maxWidth: '420px' }}>
              <input
                type="text"
                placeholder="بحث بالاسم، الكود التعريفي، المسؤول، أو البلدية..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="form-input"
                style={{ paddingRight: '2.5rem' }}
              />
              <Search
                size={16}
                color="#94a3b8"
                style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)' }}
              />
            </div>
            <div style={{ color: '#64748b', fontSize: '0.85rem' }}>
              إجمالي النتائج: <strong>{filteredClients.length}</strong> منشأة
            </div>
          </div>
        </div>
      </div>

      {/* Table Card */}
      <div className="card">
        <div style={{ padding: 0 }}>
          <table className="data-table">
            <thead>
              <tr>
                <th>كود المنشأة</th>
                <th>اسم المنشأة الصحية</th>
                <th>النوع</th>
                <th>المسؤول المباشر</th>
                <th>الهاتف</th>
                <th>المدينة</th>
                <th>الحالة</th>
                <th>إجراءات</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="8" style={{ textAlign: 'center', padding: '2.5rem', color: '#64748b' }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}>
                      <RefreshCw size={18} className="spin" />
                      <span>جاري تحميل بيانات المنشآت...</span>
                    </div>
                  </td>
                </tr>
              ) : filteredClients.length > 0 ? (
                filteredClients.map((client) => (
                  <tr key={client.id}>
                    <td className="cell-code">{client.client_code}</td>
                    <td className="cell-primary">{client.facility_name}</td>
                    <td>
                      <span className="badge badge-info" style={{ fontSize: '0.75rem' }}>
                        {client.facility_type}
                      </span>
                    </td>
                    <td>{client.contact_person}</td>
                    <td style={{ fontFamily: 'var(--font-latin)' }}>{client.phone}</td>
                    <td>{client.city}</td>
                    <td>
                      <StatusBadge status={client.is_active ? 'ACTIVE' : 'INACTIVE'} />
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: '6px' }}>
                        <button
                          onClick={() => setSelectedClient(client)}
                          className="btn btn-secondary btn-sm"
                          title="عرض التفاصيل"
                        >
                          <Eye size={13} />
                        </button>
                        <button
                          onClick={() => handleOpenEdit(client)}
                          className="btn btn-secondary btn-sm"
                          title="تعديل المنشأة"
                        >
                          <Edit3 size={13} />
                          <span>تعديل</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="8" style={{ textAlign: 'center', padding: '2.5rem', color: '#94a3b8' }}>
                    لم يتم العثور على منشآت صحية مطابقة لمعايير البحث
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add / Edit Client Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingClient ? `تعديل بيانات المنشأة: ${editingClient.facility_name}` : 'تسجيل منشأة صحية جديدة'}
        maxWidth="680px"
      >
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <div className="form-group">
            <label className="form-label required">اسم المنشأة الصحية / المخبر / الصيدلية</label>
            <input
              type="text"
              required
              value={formData.facility_name}
              onChange={(e) => setFormData({ ...formData, facility_name: e.target.value })}
              className="form-input"
            />
          </div>

          <div className="form-grid-2">
            <div className="form-group">
              <label className="form-label required">نوع المنشأة</label>
              <select
                value={formData.facility_type}
                onChange={(e) => setFormData({ ...formData, facility_type: e.target.value })}
                className="form-select"
              >
                <option value="CLINIC">عيادة خاصة (Clinique)</option>
                <option value="LABORATORY">مخبر تحاليل (Laboratoire)</option>
                <option value="PHARMACY">صيدلية (Pharmacie)</option>
                <option value="HOSPITAL">مستشفى (Hôpital)</option>
                <option value="DENTAL_OFFICE">عيادة أسنان (Cabinet Dentaire)</option>
                <option value="CABINET">عيادة فردية (Cabinet Médical)</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label required">اسم الطبيب أو الشخص المسؤول</label>
              <input
                type="text"
                required
                value={formData.contact_person}
                onChange={(e) => setFormData({ ...formData, contact_person: e.target.value })}
                className="form-input"
              />
            </div>
          </div>

          <div className="form-grid-2">
            <div className="form-group">
              <label className="form-label required">رقم الهاتف</label>
              <input
                type="tel"
                required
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

          <div className="form-grid-2">
            <div className="form-group">
              <label className="form-label required">البلدية</label>
              <input
                type="text"
                required
                value={formData.city}
                onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                className="form-input"
              />
            </div>

            <div className="form-group">
              <label className="form-label required">الولاية</label>
              <input
                type="text"
                required
                value={formData.state}
                onChange={(e) => setFormData({ ...formData, state: e.target.value })}
                className="form-input"
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">العنوان الجغرافي التفصيلي</label>
            <input
              type="text"
              value={formData.address}
              onChange={(e) => setFormData({ ...formData, address: e.target.value })}
              className="form-input"
            />
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginTop: '0.25rem' }}>
            <input
              type="checkbox"
              id="is_active"
              checked={formData.is_active}
              onChange={(e) => setFormData({ ...formData, is_active: e.target.checked })}
              style={{ accentColor: '#0f766e', width: '16px', height: '16px' }}
            />
            <label htmlFor="is_active" style={{ fontSize: '0.88rem', fontWeight: 600, color: '#334155', cursor: 'pointer' }}>
              الحساب نشط ويحق له طلبات الجمع واستخراج الشهادات
            </label>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '1rem' }}>
            <button
              type="button"
              onClick={() => setIsModalOpen(false)}
              className="btn btn-secondary"
            >
              إلغاء
            </button>
            <button
              type="submit"
              className="btn btn-primary"
            >
              <Save size={16} />
              <span>{editingClient ? 'تحديث البيانات' : 'حفظ المنشأة'}</span>
            </button>
          </div>
        </form>
      </Modal>

      {/* View Details Modal */}
      {selectedClient && (
        <Modal
          isOpen={Boolean(selectedClient)}
          onClose={() => setSelectedClient(null)}
          title={`تفاصيل المنشأة: ${selectedClient.facility_name}`}
        >
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
            <div style={{ padding: '0.85rem', background: '#f8fafc', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
              <span style={{ color: '#64748b', fontSize: '0.8rem' }}>الكود التعريفي:</span>
              <p style={{ margin: '4px 0 0', fontWeight: 700, fontFamily: 'var(--font-latin)' }}>{selectedClient.client_code}</p>
            </div>

            <div style={{ padding: '0.85rem', background: '#f8fafc', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
              <span style={{ color: '#64748b', fontSize: '0.8rem' }}>نوع النشاط:</span>
              <p style={{ margin: '4px 0 0', fontWeight: 700 }}>{selectedClient.facility_type}</p>
            </div>

            <div style={{ padding: '0.85rem', background: '#f8fafc', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
              <span style={{ color: '#64748b', fontSize: '0.8rem' }}>رقم الهاتف:</span>
              <p style={{ margin: '4px 0 0', fontWeight: 700, fontFamily: 'var(--font-latin)' }}>{selectedClient.phone}</p>
            </div>

            <div style={{ padding: '0.85rem', background: '#f8fafc', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
              <span style={{ color: '#64748b', fontSize: '0.8rem' }}>العنوان والبلدية:</span>
              <p style={{ margin: '4px 0 0' }}>{selectedClient.address || '-'} ({selectedClient.city})</p>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};

export default ClientsPage;
