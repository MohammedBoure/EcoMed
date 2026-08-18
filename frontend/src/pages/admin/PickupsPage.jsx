/**
 * frontend/src/pages/admin/PickupsPage.jsx
 * ----------------------------------------
 * إدارة طلبات الجمع، جدولة المواعيد، وتوجيه الشاحنات والسائقين.
 */

import React, { useEffect, useState } from 'react';
import { pickupService } from '../../services/pickupService';
import { userService } from '../../services/userService';
import Modal from '../../components/common/Modal';
import StatusBadge from '../../components/common/StatusBadge';

export const PickupsPage = () => {
  const [pickups, setPickups] = useState([]);
  const [drivers, setDrivers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');
  const [selectedPickup, setSelectedPickup] = useState(null);
  const [isAssignModalOpen, setIsAssignModalOpen] = useState(false);

  const [assignData, setAssignData] = useState({
    driver_id: '',
    vehicle_id: '1',
    scheduled_date: new Date().toISOString().split('T')[0],
  });

  useEffect(() => {
    loadPickups();
    loadDrivers();
  }, [statusFilter]);

  const loadPickups = async () => {
    setLoading(true);
    try {
      const params = statusFilter ? { status: statusFilter } : {};
      const data = await pickupService.getPickups(params);
      setPickups(data);
    } catch (err) {
      console.error('Failed to load pickups:', err);
    } finally {
      setLoading(false);
    }
  };

  const loadDrivers = async () => {
    try {
      const users = await userService.getUsers({ role: 'Driver' });
      setDrivers(users);
      if (users.length > 0) {
        setAssignData((prev) => ({ ...prev, driver_id: users[0].id }));
      }
    } catch (err) {
      console.error('Failed to load drivers:', err);
    }
  };

  const handleOpenAssign = (pickup) => {
    setSelectedPickup(pickup);
    setIsAssignModalOpen(true);
  };

  const handleAssignSubmit = async (e) => {
    e.preventDefault();
    if (!selectedPickup) return;

    try {
      await pickupService.assignDriver(
        selectedPickup.id,
        Number(assignData.driver_id),
        Number(assignData.vehicle_id),
        assignData.scheduled_date
      );
      setIsAssignModalOpen(false);
      loadPickups();
    } catch (err) {
      alert(err.response?.data?.detail || 'فشل إسناد السائق والشاحنة');
    }
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
        <div>
          <h2 style={{ color: '#0f5132', margin: 0 }}>📦 طلبات الجمع واللوجستيات الميدانية</h2>
          <small style={{ color: '#64748b' }}>جدولة المواعيد وتوجيه شاحنات الجمع للعيادات والمخابر</small>
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          style={{ padding: '8px 12px', borderRadius: '6px', border: '1px solid #cbd5e1' }}
        >
          <option value="">جميع الحالات</option>
          <option value="REQUESTED">تم تقديم الطلب</option>
          <option value="TRUCK_DISPATCHED">قيد إرسال الشاحنة</option>
          <option value="COLLECTED">تم الاستلام الميداني</option>
          <option value="RECEIVED_AT_FACILITY">وصلت للمنشأة</option>
          <option value="TREATED_INCINERATED">تمت المعالجة والحرق</option>
        </select>
      </div>

      {/* Pickups Table */}
      <div style={{ background: '#ffffff', borderRadius: '10px', boxShadow: '0 2px 4px rgba(0,0,0,0.05)', overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'right' }}>
          <thead>
            <tr style={{ background: '#f8fafc', borderBottom: '2px solid #e2e8f0', color: '#475569' }}>
              <th style={{ padding: '12px' }}>رقم الطلب</th>
              <th style={{ padding: '12px' }}>المنشأة الصحية</th>
              <th style={{ padding: '12px' }}>المدينة / العنوان</th>
              <th style={{ padding: '12px' }}>الوزن والحاويات</th>
              <th style={{ padding: '12px' }}>تاريخ الموعد</th>
              <th style={{ padding: '12px' }}>السائق والشاحنة</th>
              <th style={{ padding: '12px' }}>الحالة</th>
              <th style={{ padding: '12px' }}>إجراءات</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan="8" style={{ textAlign: 'center', padding: '2rem' }}>جاري التحميل...</td>
              </tr>
            ) : pickups.length > 0 ? (
              pickups.map((p) => (
                <tr key={p.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                  <td style={{ padding: '12px', fontWeight: 'bold' }}>{p.request_number}</td>
                  <td style={{ padding: '12px', fontWeight: '600' }}>{p.facility_name}</td>
                  <td style={{ padding: '12px' }}>{p.client_city}</td>
                  <td style={{ padding: '12px' }}>
                    {p.actual_weight_kg ? (
                      <strong style={{ color: '#047857' }}>{p.actual_weight_kg} KG (فعلي)</strong>
                    ) : (
                      <span>{p.estimated_weight_kg} KG (تقديري - {p.estimated_containers_count} حاوية)</span>
                    )}
                  </td>
                  <td style={{ padding: '12px' }}>{p.scheduled_date || 'غير محدد'}</td>
                  <td style={{ padding: '12px' }}>
                    {p.driver_name ? (
                      <span>🚚 {p.driver_name} ({p.vehicle_plate})</span>
                    ) : (
                      <span style={{ color: '#dc2626' }}>لم تسند شاحنة بعد</span>
                    )}
                  </td>
                  <td style={{ padding: '12px' }}>
                    <StatusBadge status={p.status} />
                  </td>
                  <td style={{ padding: '12px' }}>
                    {p.status === 'REQUESTED' || p.status === 'SCHEDULED' ? (
                      <button
                        onClick={() => handleOpenAssign(p)}
                        style={{ padding: '6px 12px', background: '#0284c7', color: '#ffffff', border: 'none', borderRadius: '4px', cursor: 'pointer', fontSize: '0.85rem' }}
                      >
                        توجيه الشاحنة 🚚
                      </button>
                    ) : (
                      <span style={{ fontSize: '0.85rem', color: '#64748b' }}>
                        {p.bsd_number ? `BSD: ${p.bsd_number}` : 'قيد المتابعة'}
                      </span>
                    )}
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="8" style={{ textAlign: 'center', padding: '2rem', color: '#94a3b8' }}>
                  لا توجد طلبات جمع مطابقة
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Assign Driver Modal */}
      <Modal isOpen={isAssignModalOpen} onClose={() => setIsAssignModalOpen(false)} title={`إرسال شاحنة للطلب ${selectedPickup?.request_number}`}>
        <form onSubmit={handleAssignSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div>
            <strong>المنشأة:</strong> {selectedPickup?.facility_name} ({selectedPickup?.client_city})
          </div>

          <div>
            <label style={{ display: 'block', fontWeight: 'bold', marginBottom: '4px' }}>اختر السائق الميداني *</label>
            <select
              value={assignData.driver_id}
              onChange={(e) => setAssignData({ ...assignData, driver_id: e.target.value })}
              style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1' }}
              required
            >
              {drivers.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.full_name} ({d.phone})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label style={{ display: 'block', fontWeight: 'bold', marginBottom: '4px' }}>اختر شاحنة الجمع المخصصة *</label>
            <select
              value={assignData.vehicle_id}
              onChange={(e) => setAssignData({ ...assignData, vehicle_id: e.target.value })}
              style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1' }}
            >
              <option value="1">Renault Master Isotherme (01452-124-18)</option>
              <option value="2">Iveco Daily Benne Fermée (03891-122-18)</option>
              <option value="3">Hyundai H350 Fourgon Spécial (02119-125-18)</option>
            </select>
          </div>

          <div>
            <label style={{ display: 'block', fontWeight: 'bold', marginBottom: '4px' }}>تاريخ الجمع المحدد *</label>
            <input
              type="date"
              required
              value={assignData.scheduled_date}
              onChange={(e) => setAssignData({ ...assignData, scheduled_date: e.target.value })}
              style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1' }}
            />
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '1rem' }}>
            <button
              type="button"
              onClick={() => setIsAssignModalOpen(false)}
              style={{ padding: '8px 16px', background: '#f1f5f9', border: '1px solid #cbd5e1', borderRadius: '6px', cursor: 'pointer' }}
            >
              إلغاء
            </button>
            <button
              type="submit"
              style={{ padding: '8px 20px', background: '#0f5132', color: '#ffffff', border: 'none', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer' }}
            >
              تأكيد وإرسال الشاحنة 🚀
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default PickupsPage;
