/**
 * frontend/src/pages/admin/ConventionsPage.jsx
 * --------------------------------------------
 * إدارة الاتفاقيات والعقود السنوية وتنبيهات التجديد قبل 30 يوماً.
 */

import React, { useEffect, useState } from 'react';
import { conventionService } from '../../services/conventionService';
import { clientService } from '../../services/clientService';
import Modal from '../../components/common/Modal';
import StatusBadge from '../../components/common/StatusBadge';
import {
  FileText,
  Plus,
  AlertTriangle,
  Calendar,
  Building2,
  CreditCard,
  Save,
  RefreshCw,
  Clock,
  CheckCircle2,
  FileCheck
} from 'lucide-react';

export const ConventionsPage = () => {
  const [conventions, setConventions] = useState([]);
  const [expiringAlerts, setExpiringAlerts] = useState([]);
  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  const [formData, setFormData] = useState({
    client_id: '',
    start_date: new Date().toISOString().split('T')[0],
    end_date: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    fixed_annual_fee: 35000,
    default_rate_per_kg: 150,
    terms_and_conditions: 'عقد معالجة وحرق نفايات طبية معتمد رسمياً يضمن الامتثال البيئي الكامل.',
    auto_renew: true,
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const [convs, alerts, clientList] = await Promise.all([
        conventionService.getConventions(),
        conventionService.getExpiringAlerts(30),
        clientService.getClients(),
      ]);
      setConventions(convs);
      setExpiringAlerts(alerts);
      setClients(clientList);
      if (clientList.length > 0) {
        setFormData((prev) => ({ ...prev, client_id: clientList[0].id }));
      }
    } catch (err) {
      console.error('Error loading conventions:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateConvention = async (e) => {
    e.preventDefault();
    try {
      await conventionService.createConvention({
        ...formData,
        client_id: Number(formData.client_id),
        fixed_annual_fee: Number(formData.fixed_annual_fee),
        default_rate_per_kg: Number(formData.default_rate_per_kg),
      });
      setIsAddModalOpen(false);
      loadData();
    } catch (err) {
      alert(err.response?.data?.detail || 'فشل إبرام الاتفاقية');
    }
  };

  return (
    <div>
      {/* Header */}
      <div className="page-header">
        <div className="page-title-group">
          <h1 className="page-title">
            <FileText className="title-icon" />
            <span>الاتفاقيات والعقود السنوية</span>
          </h1>
          <p className="page-subtitle">
            إدارة تجديد العقود السنوية وحماية التراخيص البيئية للمنشآت الصحية
          </p>
        </div>

        <div className="page-actions">
          <button onClick={() => setIsAddModalOpen(true)} className="btn btn-primary">
            <Plus size={16} />
            <span>إبرام اتفاقية جديدة</span>
          </button>
        </div>
      </div>

      {/* Expiring Conventions 30-Day Alert Banner */}
      {expiringAlerts.length > 0 && (
        <div
          style={{
            background: '#fffbeb',
            border: '1px solid #fde68a',
            borderRadius: '12px',
            padding: '1.25rem 1.5rem',
            marginBottom: '2rem',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', marginBottom: '0.75rem' }}>
            <AlertTriangle size={20} color="#d97706" />
            <h3 style={{ margin: 0, color: '#b45309', fontSize: '1.05rem' }}>
              تنبيهات تجديد العقود ({expiringAlerts.length} اتفاقية تنتهي خلال 30 يوماً)
            </h3>
          </div>
          <p style={{ color: '#92400e', fontSize: '0.88rem', margin: '0 0 1rem 0' }}>
            يجب إخطار هذه المنشآت فوراً لتجديد الاتفاقية وتفادي تعليق ترخيص نشاطهم لدى المفتشية البيئية.
          </p>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '0.75rem' }}>
            {expiringAlerts.map((alert) => (
              <div
                key={alert.id}
                style={{
                  background: '#ffffff',
                  padding: '0.85rem 1rem',
                  borderRadius: '8px',
                  border: '1px solid #fed7aa',
                }}
              >
                <strong style={{ color: '#0f172a', fontSize: '0.92rem' }}>{alert.facility_name}</strong>
                <div style={{ fontSize: '0.8rem', color: '#64748b', marginTop: '2px' }}>
                  عقد: <span style={{ fontFamily: 'var(--font-latin)' }}>{alert.convention_number}</span> | هاتف: {alert.phone}
                </div>
                <div style={{ color: '#dc2626', fontWeight: 700, fontSize: '0.82rem', marginTop: '4px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <Clock size={13} />
                  <span>ينتهي خلال {alert.days_remaining} يوم ({alert.end_date})</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Conventions Table Card */}
      <div className="card">
        <div style={{ padding: 0 }}>
          <table className="data-table">
            <thead>
              <tr>
                <th>رقم الاتفاقية</th>
                <th>المنشأة الصحية</th>
                <th>المدينة</th>
                <th>تاريخ البداية</th>
                <th>تاريخ الانتهاء</th>
                <th>المدة المتبقية</th>
                <th>الاشتراك السنوي</th>
                <th>الحالة</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="8" style={{ textAlign: 'center', padding: '2.5rem', color: '#64748b' }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}>
                      <RefreshCw size={18} className="spin" />
                      <span>جاري تحميل الاتفاقيات والعقود...</span>
                    </div>
                  </td>
                </tr>
              ) : conventions.length > 0 ? (
                conventions.map((c) => (
                  <tr key={c.id}>
                    <td className="cell-code">{c.convention_number}</td>
                    <td className="cell-primary">{c.facility_name}</td>
                    <td>{c.city}</td>
                    <td style={{ fontFamily: 'var(--font-latin)' }}>{c.start_date}</td>
                    <td style={{ fontFamily: 'var(--font-latin)' }}>{c.end_date}</td>
                    <td>
                      <span
                        style={{
                          fontWeight: 700,
                          fontSize: '0.88rem',
                          color: c.days_remaining <= 30 ? '#dc2626' : '#059669',
                        }}
                      >
                        {c.days_remaining > 0 ? `${c.days_remaining} يوم` : 'منتهي الصلاحية'}
                      </span>
                    </td>
                    <td style={{ fontWeight: 700, color: '#0f172a', fontFamily: 'var(--font-latin)' }}>
                      {Number(c.fixed_annual_fee || 0).toLocaleString()} دج
                    </td>
                    <td>
                      <StatusBadge status={c.status} />
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="8" style={{ textAlign: 'center', padding: '2.5rem', color: '#94a3b8' }}>
                    لا توجد اتفاقيات مسجلة حالياً
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Convention Modal */}
      <Modal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        title="إبرام اتفاقية معالجة سنوية جديدة"
        maxWidth="650px"
      >
        <form onSubmit={handleCreateConvention} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <div className="form-group">
            <label className="form-label required">المنشأة الصحية المتعاقدة</label>
            <select
              value={formData.client_id}
              onChange={(e) => setFormData({ ...formData, client_id: e.target.value })}
              className="form-select"
            >
              {clients.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.facility_name} ({c.client_code}) - {c.city}
                </option>
              ))}
            </select>
          </div>

          <div className="form-grid-2">
            <div className="form-group">
              <label className="form-label required">تاريخ بداية العقد</label>
              <input
                type="date"
                required
                value={formData.start_date}
                onChange={(e) => setFormData({ ...formData, start_date: e.target.value })}
                className="form-input"
              />
            </div>

            <div className="form-group">
              <label className="form-label required">تاريخ نهاية العقد (سنة كاملة)</label>
              <input
                type="date"
                required
                value={formData.end_date}
                onChange={(e) => setFormData({ ...formData, end_date: e.target.value })}
                className="form-input"
              />
            </div>
          </div>

          <div className="form-grid-2">
            <div className="form-group">
              <label className="form-label required">الاشتراك السنوي الثابت (دج)</label>
              <input
                type="number"
                required
                min="0"
                value={formData.fixed_annual_fee}
                onChange={(e) => setFormData({ ...formData, fixed_annual_fee: e.target.value })}
                className="form-input"
              />
            </div>

            <div className="form-group">
              <label className="form-label required">سعر الكيلوغرام الإضافي (دج / كغ)</label>
              <input
                type="number"
                required
                min="0"
                value={formData.default_rate_per_kg}
                onChange={(e) => setFormData({ ...formData, default_rate_per_kg: e.target.value })}
                className="form-input"
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">شروط وبنود الاتفاقية</label>
            <textarea
              rows="3"
              value={formData.terms_and_conditions}
              onChange={(e) => setFormData({ ...formData, terms_and_conditions: e.target.value })}
              className="form-input"
            />
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginTop: '0.25rem' }}>
            <input
              type="checkbox"
              id="auto_renew"
              checked={formData.auto_renew}
              onChange={(e) => setFormData({ ...formData, auto_renew: e.target.checked })}
              style={{ accentColor: '#0f766e', width: '16px', height: '16px' }}
            />
            <label htmlFor="auto_renew" style={{ fontSize: '0.88rem', fontWeight: 600, color: '#334155', cursor: 'pointer' }}>
              التجديد التلقائي للاتفاقية سنوياً ما لم يُخطر الطرف الآخر قبل شهر
            </label>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '1rem' }}>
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
              <span>إبرام وتوثيق الاتفاقية</span>
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default ConventionsPage;
