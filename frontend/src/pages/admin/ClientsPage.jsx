/**
 * frontend/src/pages/admin/ClientsPage.jsx
 * ----------------------------------------
 * إدارة المنشآت الصحية (مستشفيات، عيادات، مخابر، صيدليات) والتسجيل الجديد.
 */

import React, { useEffect, useState } from 'react';
import { clientService } from '../../services/clientService';
import Modal from '../../components/common/Modal';
import StatusBadge from '../../components/common/StatusBadge';

export const ClientsPage = () => {
  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [facilityTypeFilter, setFacilityTypeFilter] = useState('');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [selectedClient, setSelectedClient] = useState(null);

  // Form State
  const [formData, setFormData] = useState({
    facility_name: '',
    facility_type: 'CLINIC',
    phone: '',
    address: '',
    city: 'Jijel',
    state_wilaya: 'Jijel',
    director_name: '',
    license_number: '',
    email: '',
    tax_id_nif: '',
    commercial_reg_rc: '',
    notes: '',
  });

  useEffect(() => {
    loadClients();
  }, [facilityTypeFilter]);

  const loadClients = async () => {
    setLoading(true);
    try {
      const params = {};
      if (facilityTypeFilter) params.facility_type = facilityTypeFilter;
      if (searchTerm) params.search = searchTerm;
      const data = await clientService.getClients(params);
      setClients(data);
    } catch (err) {
      console.error('Failed to load clients:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    loadClients();
  };

  const handleCreateClient = async (e) => {
    e.preventDefault();
    try {
      await clientService.createClient(formData);
      setIsAddModalOpen(false);
      setFormData({
        facility_name: '',
        facility_type: 'CLINIC',
        phone: '',
        address: '',
        city: 'Jijel',
        state_wilaya: 'Jijel',
        director_name: '',
        license_number: '',
        email: '',
        tax_id_nif: '',
        commercial_reg_rc: '',
        notes: '',
      });
      loadClients();
    } catch (err) {
      alert(err.response?.data?.detail || 'فشل تسجيل المنشأة');
    }
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
        <div>
          <h2 style={{ color: '#0f5132', margin: 0 }}>🏥 دليل وإدارة المنشآت الصحية</h2>
          <small style={{ color: '#64748b' }}>إدارة العيادات، المخابر، الصيدليات والمستشفيات المتعاقدة</small>
        </div>
        <button
          onClick={() => setIsAddModalOpen(true)}
          style={{ background: '#0f5132', color: '#ffffff', border: 'none', padding: '10px 18px', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer' }}
        >
          ➕ تسجيل منشأة صحية جديدة
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div style={{ background: '#ffffff', padding: '1rem', borderRadius: '8px', marginBottom: '1.5rem', display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
        <form onSubmit={handleSearch} style={{ display: 'flex', gap: '8px', flex: 1 }}>
          <input
            type="text"
            placeholder="بحث بالاسم، الكود، الطبيب، أو الهاتف..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{ flex: 1, padding: '8px 12px', borderRadius: '6px', border: '1px solid #cbd5e1' }}
          />
          <button type="submit" style={{ padding: '8px 16px', background: '#334155', color: '#ffffff', border: 'none', borderRadius: '6px', cursor: 'pointer' }}>
            بحث 🔍
          </button>
        </form>

        <select
          value={facilityTypeFilter}
          onChange={(e) => setFacilityTypeFilter(e.target.value)}
          style={{ padding: '8px 12px', borderRadius: '6px', border: '1px solid #cbd5e1' }}
        >
          <option value="">جميع أنواع المنشآت</option>
          <option value="CLINIC">عيادة خاصة</option>
          <option value="LABORATORY">مخبر تحاليل طبية</option>
          <option value="PHARMACY">صيدلية</option>
          <option value="HOSPITAL">مستشفى</option>
          <option value="DENTAL_OFFICE">عيادة أسنان</option>
          <option value="VETERINARY">عيادة بيطرية</option>
        </select>
      </div>

      {/* Clients Table */}
      <div style={{ background: '#ffffff', borderRadius: '10px', boxShadow: '0 2px 4px rgba(0,0,0,0.05)', overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'right' }}>
          <thead>
            <tr style={{ background: '#f8fafc', borderBottom: '2px solid #e2e8f0', color: '#475569' }}>
              <th style={{ padding: '12px' }}>كود المنشأة</th>
              <th style={{ padding: '12px' }}>اسم المنشأة الصحية</th>
              <th style={{ padding: '12px' }}>النوع</th>
              <th style={{ padding: '12px' }}>المدير / الطبيب</th>
              <th style={{ padding: '12px' }}>المدينة / الهاتف</th>
              <th style={{ padding: '12px' }}>الاتفاقية</th>
              <th style={{ padding: '12px' }}>الرصيد المالي</th>
              <th style={{ padding: '12px' }}>إجراءات</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan="8" style={{ textAlign: 'center', padding: '2rem' }}>جاري التحميل...</td>
              </tr>
            ) : clients.length > 0 ? (
              clients.map((c) => (
                <tr key={c.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                  <td style={{ padding: '12px', fontWeight: 'bold' }}>{c.client_code}</td>
                  <td style={{ padding: '12px', fontWeight: '600' }}>{c.facility_name}</td>
                  <td style={{ padding: '12px' }}>
                    <span style={{ background: '#f1f5f9', padding: '3px 8px', borderRadius: '4px', fontSize: '0.85rem' }}>
                      {c.facility_type}
                    </span>
                  </td>
                  <td style={{ padding: '12px' }}>{c.director_name || '-'}</td>
                  <td style={{ padding: '12px' }}>{c.city} • {c.phone}</td>
                  <td style={{ padding: '12px' }}>
                    {c.convention_number ? (
                      <StatusBadge status={c.convention_status || 'ACTIVE'} customLabel={c.convention_number} />
                    ) : (
                      <span style={{ color: '#94a3b8', fontSize: '0.85rem' }}>بدون عقد</span>
                    )}
                  </td>
                  <td style={{ padding: '12px', fontWeight: 'bold', color: c.account_balance > 0 ? '#dc2626' : '#16a34a' }}>
                    {Number(c.account_balance).toLocaleString()} دج
                  </td>
                  <td style={{ padding: '12px' }}>
                    <button
                      onClick={() => setSelectedClient(c)}
                      style={{ padding: '4px 10px', background: '#e0f2fe', color: '#0369a1', border: 'none', borderRadius: '4px', cursor: 'pointer', fontSize: '0.85rem' }}
                    >
                      تفاصيل 🔍
                    </button>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="8" style={{ textAlign: 'center', padding: '2rem', color: '#94a3b8' }}>
                  لا توجد منشآت صحية مطابقة لمعايير البحث
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Add Client Modal */}
      <Modal isOpen={isAddModalOpen} onClose={() => setIsAddModalOpen(false)} title="تسجيل منشأة صحية جديدة" maxWidth="680px">
        <form onSubmit={handleCreateClient} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div>
            <label style={{ display: 'block', fontWeight: 'bold', marginBottom: '4px' }}>اسم المنشأة الصحية / المخبر / العيادة *</label>
            <input
              type="text"
              required
              value={formData.facility_name}
              onChange={(e) => setFormData({ ...formData, facility_name: e.target.value })}
              style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1' }}
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div>
              <label style={{ display: 'block', fontWeight: 'bold', marginBottom: '4px' }}>نوع المنشأة *</label>
              <select
                value={formData.facility_type}
                onChange={(e) => setFormData({ ...formData, facility_type: e.target.value })}
                style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1' }}
              >
                <option value="CLINIC">عيادة خاصة (Clinique)</option>
                <option value="LABORATORY">مخبر تحاليل طبية (Laboratoire)</option>
                <option value="PHARMACY">صيدلية (Pharmacie)</option>
                <option value="HOSPITAL">مستشفى (Hôpital)</option>
                <option value="DENTAL_OFFICE">عيادة أسنان (Dentaire)</option>
                <option value="VETERINARY">عيادة بيطرية (Vétérinaire)</option>
              </select>
            </div>
            <div>
              <label style={{ display: 'block', fontWeight: 'bold', marginBottom: '4px' }}>اسم المدير المسؤول / الطبيب</label>
              <input
                type="text"
                value={formData.director_name}
                onChange={(e) => setFormData({ ...formData, director_name: e.target.value })}
                style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1' }}
              />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div>
              <label style={{ display: 'block', fontWeight: 'bold', marginBottom: '4px' }}>رقم الهاتف *</label>
              <input
                type="tel"
                required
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

          <div>
            <label style={{ display: 'block', fontWeight: 'bold', marginBottom: '4px' }}>العنوان التفصيلي *</label>
            <input
              type="text"
              required
              value={formData.address}
              onChange={(e) => setFormData({ ...formData, address: e.target.value })}
              style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1' }}
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '1rem' }}>
            <div>
              <label style={{ display: 'block', fontWeight: 'bold', marginBottom: '4px' }}>المدينة</label>
              <input
                type="text"
                value={formData.city}
                onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1' }}
              />
            </div>
            <div>
              <label style={{ display: 'block', fontWeight: 'bold', marginBottom: '4px' }}>الولاية</label>
              <input
                type="text"
                value={formData.state_wilaya}
                onChange={(e) => setFormData({ ...formData, state_wilaya: e.target.value })}
                style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1' }}
              />
            </div>
            <div>
              <label style={{ display: 'block', fontWeight: 'bold', marginBottom: '4px' }}>رقم الاعتماد الصحي</label>
              <input
                type="text"
                value={formData.license_number}
                onChange={(e) => setFormData({ ...formData, license_number: e.target.value })}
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
              حفظ المنشأة 💾
            </button>
          </div>
        </form>
      </Modal>

      {/* Client Details Modal */}
      {selectedClient && (
        <Modal isOpen={Boolean(selectedClient)} onClose={() => setSelectedClient(null)} title={`تفاصيل المنشأة: ${selectedClient.facility_name}`}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div>
              <strong>الكود التعريفي:</strong> <p style={{ margin: '4px 0' }}>{selectedClient.client_code}</p>
            </div>
            <div>
              <strong>النوع:</strong> <p style={{ margin: '4px 0' }}>{selectedClient.facility_type}</p>
            </div>
            <div>
              <strong>الهاتف:</strong> <p style={{ margin: '4px 0' }}>{selectedClient.phone}</p>
            </div>
            <div>
              <strong>العنوان:</strong> <p style={{ margin: '4px 0' }}>{selectedClient.address} ({selectedClient.city})</p>
            </div>
            <div>
              <strong>الرصيد المالي:</strong> <p style={{ margin: '4px 0', fontWeight: 'bold', color: '#dc2626' }}>{selectedClient.account_balance} دج</p>
            </div>
            <div>
              <strong>إجمالي النفايات المعالجة:</strong> <p style={{ margin: '4px 0', fontWeight: 'bold', color: '#047857' }}>{selectedClient.total_waste_kg || 0} KG</p>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};

export default ClientsPage;
