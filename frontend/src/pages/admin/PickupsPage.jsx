/**
 * frontend/src/pages/admin/PickupsPage.jsx
 * ----------------------------------------
 * إدارة طلبات الجمع، جدولة المواعيد، وتوجيه الشاحنات والسائقين الميدانيين.
 */

import React, { useEffect, useState } from 'react';
import { pickupService } from '../../services/pickupService';
import { userService } from '../../services/userService';
import Modal from '../../components/common/Modal';
import StatusBadge from '../../components/common/StatusBadge';
import {
  Truck,
  Filter,
  Calendar,
  Building2,
  User,
  Save,
  RefreshCw,
  FileText,
  CheckCircle2,
  MapPin,
  Scale
} from 'lucide-react';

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
      {/* Header */}
      <div className="page-header">
        <div className="page-title-group">
          <h1 className="page-title">
            <Truck className="title-icon" />
            <span>طلبات الجمع واللوجستيات الميدانية</span>
          </h1>
          <p className="page-subtitle">
            جدولة المواعيد، تتبع الشحنات، وتوجيه شاحنات الجمع المخصصة للعيادات والمخابر
          </p>
        </div>

        <div className="page-actions">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Filter size={16} color="#64748b" />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="form-select"
              style={{ width: 'auto', minWidth: '180px' }}
            >
              <option value="">جميع الحالات</option>
              <option value="REQUESTED">طلب جديد (بانتظار الإسناد)</option>
              <option value="TRUCK_DISPATCHED">الشاحنة في المسار</option>
              <option value="COLLECTED">تم الاستلام الميداني (BSD)</option>
              <option value="RECEIVED_AT_FACILITY">وصلت لمركز المعالجة</option>
              <option value="TREATED_INCINERATED">تمت المعالجة والحرق (+1200°C)</option>
            </select>
          </div>
        </div>
      </div>

      {/* Pickups Table Card */}
      <div className="card">
        <div style={{ padding: 0 }}>
          <table className="data-table">
            <thead>
              <tr>
                <th>رقم الطلب</th>
                <th>المنشأة الصحية</th>
                <th>المدينة</th>
                <th>الوزن والحاويات</th>
                <th>الموعد المحدد</th>
                <th>السائق والشاحنة</th>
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
                      <span>جاري تحميل طلبات الجمع الميداني...</span>
                    </div>
                  </td>
                </tr>
              ) : pickups.length > 0 ? (
                pickups.map((p) => (
                  <tr key={p.id}>
                    <td className="cell-code">{p.request_number}</td>
                    <td className="cell-primary">{p.facility_name}</td>
                    <td>{p.client_city}</td>
                    <td>
                      {p.actual_weight_kg ? (
                        <strong style={{ color: '#059669', fontFamily: 'var(--font-latin)' }}>
                          {p.actual_weight_kg} KG (فعلي)
                        </strong>
                      ) : (
                        <span style={{ color: '#64748b', fontSize: '0.85rem' }}>
                          {p.estimated_weight_kg} KG (تقديري - {p.estimated_containers_count} حاوية)
                        </span>
                      )}
                    </td>
                    <td style={{ fontFamily: 'var(--font-latin)' }}>{p.scheduled_date || 'غير محدد'}</td>
                    <td>
                      {p.driver_name ? (
                        <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                          <Truck size={14} color="#0284c7" />
                          <span style={{ fontWeight: 600, fontSize: '0.85rem' }}>{p.driver_name}</span>
                          <span style={{ color: '#64748b', fontSize: '0.75rem' }}>({p.vehicle_plate})</span>
                        </div>
                      ) : (
                        <span style={{ color: '#dc2626', fontSize: '0.82rem', fontWeight: 600 }}>لم تُسند بعد</span>
                      )}
                    </td>
                    <td>
                      <StatusBadge status={p.status} />
                    </td>
                    <td>
                      {p.status === 'REQUESTED' || p.status === 'SCHEDULED' ? (
                        <button
                          onClick={() => handleOpenAssign(p)}
                          className="btn btn-primary btn-sm"
                        >
                          <Truck size={13} />
                          <span>توجيه الشاحنة</span>
                        </button>
                      ) : (
                        <span style={{ fontSize: '0.82rem', color: '#64748b', fontFamily: 'var(--font-latin)' }}>
                          {p.bsd_number ? `BSD: ${p.bsd_number}` : 'قيد المتابعة'}
                        </span>
                      )}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="8" style={{ textAlign: 'center', padding: '2.5rem', color: '#94a3b8' }}>
                    لا توجد طلبات جمع مطابقة لمعايير التصفية
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Assign Driver Modal */}
      <Modal
        isOpen={isAssignModalOpen}
        onClose={() => setIsAssignModalOpen(false)}
        title={`إسناد شاحنة وسائق للطلب: ${selectedPickup?.request_number}`}
        maxWidth="540px"
      >
        <form onSubmit={handleAssignSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <div style={{ background: '#f8fafc', padding: '0.85rem 1rem', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
              <span style={{ color: '#64748b', fontSize: '0.85rem' }}>المنشأة الصحية:</span>
              <strong style={{ color: '#0f766e' }}>{selectedPickup?.facility_name}</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: '#64748b', fontSize: '0.85rem' }}>المدينة / الموقع:</span>
              <span>{selectedPickup?.client_city}</span>
            </div>
          </div>

          <div className="form-group">
            <label className="form-label required">السائق الميداني المسؤول</label>
            <select
              value={assignData.driver_id}
              onChange={(e) => setAssignData({ ...assignData, driver_id: e.target.value })}
              className="form-select"
              required
            >
              {drivers.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.full_name} ({d.phone})
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label className="form-label required">شاحنة الجمع المخصصة (معزولة ومرخصة)</label>
            <select
              value={assignData.vehicle_id}
              onChange={(e) => setAssignData({ ...assignData, vehicle_id: e.target.value })}
              className="form-select"
            >
              <option value="1">Renault Master Isotherme (01452-124-18) - معزولة</option>
              <option value="2">Iveco Daily Benne Fermée (03891-122-18) - مغلقة</option>
              <option value="3">Hyundai H350 Fourgon Spécial (02119-125-18) - مطابقة</option>
            </select>
          </div>

          <div className="form-group">
            <label className="form-label required">تاريخ الجمع الميداني المحدد</label>
            <input
              type="date"
              required
              value={assignData.scheduled_date}
              onChange={(e) => setAssignData({ ...assignData, scheduled_date: e.target.value })}
              className="form-input"
            />
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '0.5rem' }}>
            <button
              type="button"
              onClick={() => setIsAssignModalOpen(false)}
              className="btn btn-secondary"
            >
              إلغاء
            </button>
            <button
              type="submit"
              className="btn btn-primary"
            >
              <Truck size={16} />
              <span>تأكيد الإسناد وإرسال المهمة</span>
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default PickupsPage;
