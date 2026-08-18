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
    terms_and_conditions: 'عقد معالجة وحرق نفايات طبية معتمد رسمياً يضمن الامتثال البيئي.',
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
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
        <div>
          <h2 style={{ color: '#0f5132', margin: 0 }}>📜 الاتفاقيات والعقود السنوية</h2>
          <small style={{ color: '#64748b' }}>إدارة تجديد العقود وحماية تراخيص المنشآت الصحية</small>
        </div>
        <button
          onClick={() => setIsAddModalOpen(true)}
          style={{ background: '#0f5132', color: '#ffffff', border: 'none', padding: '10px 18px', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer' }}
        >
          ➕ إبرام اتفاقية جديدة
        </button>
      </div>

      {/* Expiring Conventions 30-Day Alert Banner */}
      {expiringAlerts.length > 0 && (
        <div style={{ background: '#fffbeb', border: '1px solid #f59e0b', borderRadius: '10px', padding: '1.2rem', marginBottom: '2rem' }}>
          <h3 style={{ color: '#b45309', margin: '0 0 8px 0' }}>
            ⚠️ تنبيهات تجديد الاتفاقيات ({expiringAlerts.length} عقود ستنتهي خلال 30 يوماً)
          </h3>
          <p style={{ color: '#92400e', fontSize: '0.9rem', margin: '0 0 10px 0' }}>
            يجب إخطار هذه المنشآت لتجديد العقد فوراً لتفادي تعليق ترخيصهم لدى مفتشية الصحة والبيئة.
          </p>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '10px' }}>
            {expiringAlerts.map((alert) => (
              <div key={alert.id} style={{ background: '#ffffff', padding: '10px', borderRadius: '6px', border: '1px solid #fed7aa' }}>
                <strong>{alert.facility_name}</strong>
                <div style={{ fontSize: '0.85rem', color: '#64748b' }}>
                  رقم العقد: {alert.convention_number} | هاتف: {alert.phone}
                </div>
                <div style={{ color: '#dc2626', fontWeight: 'bold', fontSize: '0.85rem', marginTop: '4px' }}>
                  ينتهي خلال: {alert.days_remaining} يوم ({alert.end_date})
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Conventions Table */}
      <div style={{ background: '#ffffff', borderRadius: '10px', boxShadow: '0 2px 4px rgba(0,0,0,0.05)', overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'right' }}>
          <thead>
            <tr style={{ background: '#f8fafc', borderBottom: '2px solid #e2e8f0', color: '#475569' }}>
              <th style={{ padding: '12px' }}>رقم الاتفاقية</th>
              <th style={{ padding: '12px' }}>المنشأة الصحية</th>
              <th style={{ padding: '12px' }}>المدينة</th>
              <th style={{ padding: '12px' }}>تاريخ البداية</th>
              <th style={{ padding: '12px' }}>تاريخ الانتهاء</th>
              <th style={{ padding: '12px' }}>الأيام المتبقية</th>
              <th style={{ padding: '12px' }}>الاشتراك السنوي</th>
              <th style={{ padding: '12px' }}>الحالة</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan="8" style={{ textAlign: 'center', padding: '2rem' }}>جاري التحميل...</td>
              </tr>
            ) : conventions.length > 0 ? (
              conventions.map((c) => (
                <tr key={c.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                  <td style={{ padding: '12px', fontWeight: 'bold' }}>{c.convention_number}</td>
                  <td style={{ padding: '12px' }}>{c.facility_name}</td>
                  <td style={{ padding: '12px' }}>{c.city}</td>
                  <td style={{ padding: '12px' }}>{c.start_date}</td>
                  <td style={{ padding: '12px' }}>{c.end_date}</td>
                  <td style={{ padding: '12px', fontWeight: 'bold', color: c.days_remaining <= 30 ? '#dc2626' : '#047857' }}>
                    {c.days_remaining > 0 ? `${c.days_remaining} يوم` : 'منتهي'}
                  </td>
                  <td style={{ padding: '12px' }}>{Number(c.fixed_annual_fee || 0).toLocaleString()} دج</td>
                  <td style={{ padding: '12px' }}>
                    <StatusBadge status={c.status} />
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="8" style={{ textAlign: 'center', padding: '2rem', color: '#94a3b8' }}>
                  لا توجد اتفاقيات مسجلة حالياً
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Add Convention Modal */}
      <Modal isOpen={isAddModalOpen} onClose={() => setIsAddModalOpen(false)} title="إبرام اتفاقية معالجة سنوية جديدة">
        <form onSubmit={handleCreateConvention} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div>
            <label style={{ display: 'block', fontWeight: 'bold', marginBottom: '4px' }}>المنشأة الصحية المتعاقدة *</label>
            <select
              value={formData.client_id}
              onChange={(e) => setFormData({ ...formData, client_id: e.target.value })}
              style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1' }}
              required
            >
              {clients.map((cli) => (
                <option key={cli.id} value={cli.id}>
                  {cli.facility_name} ({cli.client_code}) - {cli.city}
                </option>
              ))}
            </select>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div>
              <label style={{ display: 'block', fontWeight: 'bold', marginBottom: '4px' }}>تاريخ سريان العقد *</label>
              <input
                type="date"
                required
                value={formData.start_date}
                onChange={(e) => setFormData({ ...formData, start_date: e.target.value })}
                style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1' }}
              />
            </div>
            <div>
              <label style={{ display: 'block', fontWeight: 'bold', marginBottom: '4px' }}>تاريخ نهاية العقد *</label>
              <input
                type="date"
                required
                value={formData.end_date}
                onChange={(e) => setFormData({ ...formData, end_date: e.target.value })}
                style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1' }}
              />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div>
              <label style={{ display: 'block', fontWeight: 'bold', marginBottom: '4px' }}>المبلغ السنوي الثابت (دج)</label>
              <input
                type="number"
                value={formData.fixed_annual_fee}
                onChange={(e) => setFormData({ ...formData, fixed_annual_fee: e.target.value })}
                style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1' }}
              />
            </div>
            <div>
              <label style={{ display: 'block', fontWeight: 'bold', marginBottom: '4px' }}>السعر الافتراضي للكيلوغرام (دج/كغ)</label>
              <input
                type="number"
                value={formData.default_rate_per_kg}
                onChange={(e) => setFormData({ ...formData, default_rate_per_kg: e.target.value })}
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
              إبرام الاتفاقية 📜
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default ConventionsPage;
