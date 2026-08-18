/**
 * frontend/src/pages/client/ClientPortalPage.jsx
 * ----------------------------------------------
 * بوابة العميل (العيادات، المخابر، الصيدليات) - نظرة شاملة على الاتفاقية والنفايات والرصيد.
 */

import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { dashboardService } from '../../services/dashboardService';
import StatusBadge from '../../components/common/StatusBadge';

export const ClientPortalPage = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadPortalData();
  }, []);

  const loadPortalData = async () => {
    setLoading(true);
    try {
      const res = await dashboardService.getClientPortalDashboard();
      setData(res);
    } catch (err) {
      console.error('Failed to load client portal:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div>جاري تحميل بوابة المنشأة الصحية...</div>;
  }

  const facility = data?.facility || {};
  const convention = data?.convention || {};

  return (
    <div style={{ maxWidth: '1000px', margin: '0 auto' }}>
      {/* Header Banner */}
      <div
        style={{
          background: 'linear-gradient(135deg, #0f5132 0%, #064e3b 100%)',
          color: '#ffffff',
          padding: '1.8rem 2rem',
          borderRadius: '12px',
          marginBottom: '1.5rem',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '1rem',
        }}
      >
        <div>
          <span style={{ background: 'rgba(255,255,255,0.2)', padding: '3px 8px', borderRadius: '4px', fontSize: '0.85rem' }}>
            كود المنشأة: {facility.client_code}
          </span>
          <h2 style={{ margin: '8px 0 4px 0', fontSize: '1.8rem' }}>{facility.facility_name}</h2>
          <p style={{ margin: 0, color: '#d1fae5', fontSize: '0.95rem' }}>
            📍 {facility.address} - {facility.city} | مسؤول: {facility.director_name || 'طاقم المنشأة'}
          </p>
        </div>

        <Link
          to="/client/new-pickup"
          style={{
            backgroundColor: '#10b981',
            color: '#ffffff',
            padding: '12px 24px',
            borderRadius: '8px',
            textDecoration: 'none',
            fontWeight: 'bold',
            fontSize: '1rem',
          }}
        >
          ➕ طلب جمع نفايات جديد
        </Link>
      </div>

      {/* 3 Metric Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1rem', marginBottom: '2rem' }}>
        {/* Convention Status Card */}
        <div style={{ background: '#ffffff', padding: '1.2rem', borderRadius: '10px', boxShadow: '0 2px 4px rgba(0,0,0,0.05)', borderRight: '4px solid #0f5132' }}>
          <span style={{ color: '#64748b', fontSize: '0.85rem' }}>حالة الاتفاقية السنوية:</span>
          <div style={{ margin: '6px 0' }}>
            <StatusBadge status={convention.status || 'ACTIVE'} />
          </div>
          <p style={{ margin: '4px 0', fontSize: '0.9rem', color: '#0f172a' }}>
            رقم العقد: <strong>{convention.convention_number || 'CONV-2026-001'}</strong>
          </p>
          <small style={{ color: convention.days_remaining <= 30 ? '#dc2626' : '#047857', fontWeight: 'bold' }}>
            ينتهي خلال: {convention.days_remaining || 180} يوماً ({convention.end_date})
          </small>
        </div>

        {/* Total Destroyed Waste */}
        <div style={{ background: '#ffffff', padding: '1.2rem', borderRadius: '10px', boxShadow: '0 2px 4px rgba(0,0,0,0.05)', borderRight: '4px solid #0284c7' }}>
          <span style={{ color: '#64748b', fontSize: '0.85rem' }}>إجمالي النفايات المعالجة والمحروقة:</span>
          <h3 style={{ margin: '6px 0 0 0', fontSize: '1.6rem', color: '#0284c7' }}>
            {Number(data?.total_destroyed_waste_kg || 0).toLocaleString()} <span style={{ fontSize: '0.9rem' }}>KG</span>
          </h3>
          <small style={{ color: '#64748b' }}>حرق معتمد في درجة حرارة +1200°C</small>
        </div>

        {/* Financial Balance */}
        <div style={{ background: '#ffffff', padding: '1.2rem', borderRadius: '10px', boxShadow: '0 2px 4px rgba(0,0,0,0.05)', borderRight: '4px solid #dc2626' }}>
          <span style={{ color: '#64748b', fontSize: '0.85rem' }}>الرصيد المالي الحالي المستحق:</span>
          <h3 style={{ margin: '6px 0 0 0', fontSize: '1.6rem', color: '#dc2626' }}>
            {Number(data?.account_balance || 0).toLocaleString()} <span style={{ fontSize: '0.9rem' }}>دج</span>
          </h3>
          <Link to="/client/statement" style={{ color: '#0f5132', fontSize: '0.85rem', textDecoration: 'none', fontWeight: 'bold' }}>
            عرض كشف الحساب ↗
          </Link>
        </div>
      </div>

      {/* Quick Access Tiles */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem', marginBottom: '2rem' }}>
        <Link
          to="/client/new-pickup"
          style={{ background: '#ffffff', padding: '1.2rem', borderRadius: '10px', textDecoration: 'none', color: '#0f172a', border: '1px solid #e2e8f0' }}
        >
          <span style={{ fontSize: '1.5rem' }}>🚚</span>
          <h4 style={{ margin: '8px 0 4px 0', color: '#0f5132' }}>طلب جمع نفايات</h4>
          <p style={{ margin: 0, fontSize: '0.85rem', color: '#64748b' }}>إرسال شاحنة لاستلام النفايات الطبية في موعد محدد.</p>
        </Link>

        <Link
          to="/client/archive"
          style={{ background: '#ffffff', padding: '1.2rem', borderRadius: '10px', textDecoration: 'none', color: '#0f172a', border: '1px solid #e2e8f0' }}
        >
          <span style={{ fontSize: '1.5rem' }}>🗄️</span>
          <h4 style={{ margin: '8px 0 4px 0', color: '#0f5132' }}>أرشيف الـ BSD الرقمي</h4>
          <p style={{ margin: 0, fontSize: '0.85rem', color: '#64748b' }}>سجل كامل لكافة وصولات الاستلام الميدانية الموقعة.</p>
        </Link>

        <Link
          to="/client/certificates"
          style={{ background: '#ffffff', padding: '1.2rem', borderRadius: '10px', textDecoration: 'none', color: '#0f172a', border: '1px solid #e2e8f0' }}
        >
          <span style={{ fontSize: '1.5rem' }}>🏅</span>
          <h4 style={{ margin: '8px 0 4px 0', color: '#0f5132' }}>شهادات الإتلاف الرسمية</h4>
          <p style={{ margin: 0, fontSize: '0.85rem', color: '#64748b' }}>تحميل الشهادات المعتمدة بـ QR Code لمفتشية الصحة.</p>
        </Link>

        <Link
          to="/client/statement"
          style={{ background: '#ffffff', padding: '1.2rem', borderRadius: '10px', textDecoration: 'none', color: '#0f172a', border: '1px solid #e2e8f0' }}
        >
          <span style={{ fontSize: '1.5rem' }}>💳</span>
          <h4 style={{ margin: '8px 0 4px 0', color: '#0f5132' }}>الفواتير والمدفوعات</h4>
          <p style={{ margin: 0, fontSize: '0.85rem', color: '#64748b' }}>متابعة الفواتير التفصيلية وسندات السداد.</p>
        </Link>
      </div>

      {/* Recent Manifests Table */}
      <div style={{ background: '#ffffff', padding: '1.5rem', borderRadius: '10px', boxShadow: '0 2px 4px rgba(0,0,0,0.05)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
          <h3 style={{ margin: 0, color: '#0f172a' }}>📄 أحدث شحنات الاستلام (BSDs)</h3>
          <Link to="/client/archive" style={{ color: '#0f5132', fontSize: '0.9rem', textDecoration: 'none' }}>
            عرض كل الأرشيف ↗
          </Link>
        </div>

        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'right' }}>
          <thead>
            <tr style={{ borderBottom: '2px solid #f1f5f9', color: '#64748b' }}>
              <th style={{ padding: '8px' }}>رقم استمارة BSD</th>
              <th style={{ padding: '8px' }}>تاريخ الاستلام</th>
              <th style={{ padding: '8px' }}>الوزن الموزون (KG)</th>
              <th style={{ padding: '8px' }}>الصنف</th>
              <th style={{ padding: '8px' }}>حالة المعالجة</th>
            </tr>
          </thead>
          <tbody>
            {data?.recent_manifests?.length > 0 ? (
              data.recent_manifests.map((m) => (
                <tr key={m.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                  <td style={{ padding: '10px 8px', fontWeight: 'bold' }}>{m.bsd_number}</td>
                  <td style={{ padding: '10px 8px' }}>{m.collection_date}</td>
                  <td style={{ padding: '10px 8px', fontWeight: 'bold', color: '#047857' }}>{m.certified_weight_kg} KG</td>
                  <td style={{ padding: '10px 8px' }}>{m.waste_type_name_ar}</td>
                  <td style={{ padding: '10px 8px' }}>
                    <StatusBadge status={m.status || 'COLLECTED'} />
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="5" style={{ textAlign: 'center', padding: '1.5rem', color: '#94a3b8' }}>
                  لا توجد شحنات مسجلة حديثاً
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default ClientPortalPage;
