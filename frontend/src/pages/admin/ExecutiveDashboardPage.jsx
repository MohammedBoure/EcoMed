/**
 * frontend/src/pages/admin/ExecutiveDashboardPage.jsx
 * ---------------------------------------------------
 * لوحة القيادة التنفيذية (Executive Dashboard) للمدير العام والمسؤولين.
 */

import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { dashboardService } from '../../services/dashboardService';
import StatusBadge from '../../components/common/StatusBadge';

export const ExecutiveDashboardPage = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboard();
  }, []);

  const loadDashboard = async () => {
    setLoading(true);
    try {
      const res = await dashboardService.getExecutiveKPIs();
      setData(res);
    } catch (err) {
      console.error('Failed to load executive KPIs:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div>جاري تحميل مؤشرات الأداء الحيوية...</div>;
  }

  const overview = data?.overview || {};

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
        <div>
          <h2 style={{ color: '#0f5132', margin: 0 }}>📊 لوحة القيادة ومؤشرات الأداء التنفيذية</h2>
          <small style={{ color: '#64748b' }}>متابعة فورية للأوزان المعالجة، العقود، طلبات الجمع، والامتثال البيئي</small>
        </div>
        <button
          onClick={loadDashboard}
          style={{ padding: '8px 16px', background: '#0f5132', color: '#ffffff', border: 'none', borderRadius: '6px', cursor: 'pointer' }}
        >
          تحديث البيانات 🔄
        </button>
      </div>

      {/* KPI Cards Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem', marginBottom: '2rem' }}>
        <div style={{ background: '#ffffff', padding: '1.2rem', borderRadius: '10px', boxShadow: '0 2px 4px rgba(0,0,0,0.05)', borderRight: '4px solid #0f5132' }}>
          <span style={{ color: '#64748b', fontSize: '0.85rem' }}>المنشآت الصحية النشطة</span>
          <h3 style={{ margin: '8px 0 0 0', fontSize: '1.8rem', color: '#0f172a' }}>{overview.active_clients_count || 0}</h3>
          <small style={{ color: '#047857' }}>{overview.active_conventions_count || 0} اتفاقية سارية</small>
        </div>

        <div style={{ background: '#ffffff', padding: '1.2rem', borderRadius: '10px', boxShadow: '0 2px 4px rgba(0,0,0,0.05)', borderRight: '4px solid #0284c7' }}>
          <span style={{ color: '#64748b', fontSize: '0.85rem' }}>طلبات الجمع المعلقة / قيد النقل</span>
          <h3 style={{ margin: '8px 0 0 0', fontSize: '1.8rem', color: '#0284c7' }}>{overview.pending_pickups_count || 0}</h3>
          <small style={{ color: '#64748b' }}>بانتظار الإسناد أو وصول الشاحنة</small>
        </div>

        <div style={{ background: '#ffffff', padding: '1.2rem', borderRadius: '10px', boxShadow: '0 2px 4px rgba(0,0,0,0.05)', borderRight: '4px solid #16a34a' }}>
          <span style={{ color: '#64748b', fontSize: '0.85rem' }}>إجمالي النفايات المحروقة (+1200°C)</span>
          <h3 style={{ margin: '8px 0 0 0', fontSize: '1.8rem', color: '#16a34a' }}>
            {Number(overview.total_incinerated_weight_kg || 0).toLocaleString()} <span style={{ fontSize: '1rem' }}>KG</span>
          </h3>
          <small style={{ color: '#047857' }}>{overview.total_bsd_count || 0} استمارة BSD موثقة</small>
        </div>

        <div style={{ background: '#ffffff', padding: '1.2rem', borderRadius: '10px', boxShadow: '0 2px 4px rgba(0,0,0,0.05)', borderRight: '4px solid #d97706' }}>
          <span style={{ color: '#64748b', fontSize: '0.85rem' }}>شهادات الإتلاف الرسمية المعتمدة</span>
          <h3 style={{ margin: '8px 0 0 0', fontSize: '1.8rem', color: '#d97706' }}>{overview.total_certificates_issued || 0}</h3>
          <small style={{ color: '#b45309' }}>مزودة برمز QR مشفر</small>
        </div>

        <div style={{ background: '#ffffff', padding: '1.2rem', borderRadius: '10px', boxShadow: '0 2px 4px rgba(0,0,0,0.05)', borderRight: '4px solid #dc2626' }}>
          <span style={{ color: '#64748b', fontSize: '0.85rem' }}>إجمالي الديون والمستحقات المالية</span>
          <h3 style={{ margin: '8px 0 0 0', fontSize: '1.5rem', color: '#dc2626' }}>
            {Number(overview.total_client_debt_dzd || 0).toLocaleString()} <span style={{ fontSize: '0.9rem' }}>دج</span>
          </h3>
          <small style={{ color: '#991b1b' }}>مستحقة لدى المنشآت الطبية</small>
        </div>
      </div>

      {/* Quick Actions Bar */}
      <div style={{ background: '#ffffff', padding: '1rem 1.5rem', borderRadius: '10px', marginBottom: '2rem', display: 'flex', gap: '1rem', flexWrap: 'wrap', alignItems: 'center' }}>
        <strong>إجراءات سريعة:</strong>
        <Link to="/admin/clients" style={{ background: '#ecfdf5', color: '#047857', padding: '6px 14px', borderRadius: '6px', textDecoration: 'none', fontWeight: 'bold' }}>
          ➕ تسجيل منشأة جديدة
        </Link>
        <Link to="/admin/pickups" style={{ background: '#e0f2fe', color: '#0284c7', padding: '6px 14px', borderRadius: '6px', textDecoration: 'none', fontWeight: 'bold' }}>
          🚚 إرسال وتوجيه شاحنة
        </Link>
        <Link to="/admin/treatment" style={{ background: '#fef3c7', color: '#b45309', padding: '6px 14px', borderRadius: '6px', textDecoration: 'none', fontWeight: 'bold' }}>
          🔥 بدء دفعة حرق جديدة
        </Link>
        <Link to="/admin/certificates" style={{ background: '#ede9fe', color: '#7c3aed', padding: '6px 14px', borderRadius: '6px', textDecoration: 'none', fontWeight: 'bold' }}>
          🏅 إصدار شهادة إتلاف
        </Link>
        <Link to="/admin/invoices" style={{ background: '#f1f5f9', color: '#334155', padding: '6px 14px', borderRadius: '6px', textDecoration: 'none', fontWeight: 'bold' }}>
          💰 إنشاء فاتورة
        </Link>
      </div>

      {/* Main Sections: Recent Pickups & Waste Breakdown */}
      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '1.5rem' }}>
        {/* Recent Pickups Table */}
        <div style={{ background: '#ffffff', padding: '1.5rem', borderRadius: '10px', boxShadow: '0 2px 4px rgba(0,0,0,0.05)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
            <h3 style={{ margin: 0, color: '#0f172a' }}>📦 أحدث طلبات الجمع</h3>
            <Link to="/admin/pickups" style={{ color: '#0f5132', fontSize: '0.9rem', textDecoration: 'none' }}>
              عرض كل الطلبات ↗
            </Link>
          </div>

          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'right' }}>
            <thead>
              <tr style={{ borderBottom: '2px solid #f1f5f9', color: '#64748b' }}>
                <th style={{ padding: '8px' }}>رقم الطلب</th>
                <th style={{ padding: '8px' }}>المنشأة الصحية</th>
                <th style={{ padding: '8px' }}>المدينة</th>
                <th style={{ padding: '8px' }}>الموعد</th>
                <th style={{ padding: '8px' }}>الحالة</th>
              </tr>
            </thead>
            <tbody>
              {data?.recent_pickups?.length > 0 ? (
                data.recent_pickups.map((item) => (
                  <tr key={item.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                    <td style={{ padding: '10px 8px', fontWeight: 'bold' }}>{item.request_number}</td>
                    <td style={{ padding: '10px 8px' }}>{item.facility_name}</td>
                    <td style={{ padding: '10px 8px' }}>{item.city}</td>
                    <td style={{ padding: '10px 8px' }}>{item.scheduled_date}</td>
                    <td style={{ padding: '10px 8px' }}>
                      <StatusBadge status={item.status} />
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="5" style={{ textAlign: 'center', padding: '1.5rem', color: '#94a3b8' }}>
                    لا توجد طلبات جمع مسجلة حالياً
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Waste Distribution */}
        <div style={{ background: '#ffffff', padding: '1.5rem', borderRadius: '10px', boxShadow: '0 2px 4px rgba(0,0,0,0.05)' }}>
          <h3 style={{ margin: '0 0 1rem 0', color: '#0f172a' }}>🧪 توزيع النفايات حسب الصنف</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {data?.waste_distribution?.map((item, idx) => (
              <div key={idx} style={{ padding: '10px', background: '#f8fafc', borderRadius: '8px', borderRight: '3px solid #0f5132' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <strong>{item.name_ar}</strong>
                  <span style={{ color: '#047857', fontWeight: 'bold' }}>{Number(item.total_weight_kg || 0).toLocaleString()} KG</span>
                </div>
                <small style={{ color: '#64748b' }}>{item.manifests_count} شحنة مستلمة</small>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ExecutiveDashboardPage;
