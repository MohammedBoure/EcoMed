/**
 * frontend/src/pages/client/ClientPortalPage.jsx
 * ----------------------------------------------
 * بوابة العميل (العيادات، المخابر، الصيدليات) - نظرة شاملة على الاتفاقية والنفايات والرصيد.
 */

import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { dashboardService } from '../../services/dashboardService';
import StatusBadge from '../../components/common/StatusBadge';
import {
  Building2,
  Plus,
  FileText,
  Flame,
  CreditCard,
  Archive,
  Award,
  Receipt,
  Truck,
  Calendar,
  CheckCircle2,
  ArrowUpRight,
  RefreshCw,
  MapPin,
  Clock
} from 'lucide-react';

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
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '300px', gap: '0.75rem', color: '#64748b' }}>
        <RefreshCw size={20} className="spin" />
        <span>جاري تحميل بوابة المنشأة الصحية...</span>
      </div>
    );
  }

  const facility = data?.facility || {};
  const convention = data?.convention || {};

  return (
    <div style={{ maxWidth: '1080px', margin: '0 auto' }}>
      {/* Header Banner */}
      <div
        style={{
          background: 'linear-gradient(135deg, #0a2e26 0%, #0f3d33 60%, #134e42 100%)',
          color: '#ffffff',
          padding: '2rem 2.25rem',
          borderRadius: '16px',
          marginBottom: '2rem',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '1.25rem',
          boxShadow: '0 4px 20px -2px rgba(10, 46, 38, 0.25)',
        }}
      >
        <div>
          <span
            style={{
              background: 'rgba(255, 255, 255, 0.15)',
              padding: '3px 10px',
              borderRadius: '4px',
              fontSize: '0.82rem',
              fontWeight: 600,
              color: '#99f6e4',
              fontFamily: 'var(--font-latin)',
            }}
          >
            كود المنشأة: {facility.client_code}
          </span>
          <h1 style={{ margin: '8px 0 6px 0', fontSize: '1.8rem', fontWeight: 800, color: '#ffffff' }}>
            {facility.facility_name}
          </h1>
          <p style={{ margin: 0, color: '#ccfbf1', fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: '6px' }}>
            <MapPin size={14} color="#5eead4" />
            <span>{facility.address} - {facility.city} | مسؤول: {facility.director_name || 'طاقم المنشأة'}</span>
          </p>
        </div>

        <Link
          to="/client/new-pickup"
          className="btn btn-accent btn-lg"
          style={{ boxShadow: '0 4px 12px rgba(13, 148, 136, 0.4)' }}
        >
          <Plus size={18} />
          <span>طلب جمع نفايات جديد</span>
        </Link>
      </div>

      {/* 3 Metric Cards Grid */}
      <div className="kpi-grid" style={{ marginBottom: '2rem' }}>
        {/* Convention Status Card */}
        <div className="kpi-card">
          <div className="kpi-card-top">
            <span className="kpi-label">حالة الاتفاقية السنوية</span>
            <div className="kpi-icon-badge emerald">
              <FileText size={20} />
            </div>
          </div>
          <div>
            <div style={{ marginBottom: '6px' }}>
              <StatusBadge status={convention.status || 'ACTIVE'} />
            </div>
            <div style={{ fontSize: '0.85rem', color: '#0f172a', fontWeight: 600 }}>
              عقد رقم: <span style={{ fontFamily: 'var(--font-latin)' }}>{convention.convention_number || 'CONV-2026-001'}</span>
            </div>
            <div style={{ fontSize: '0.8rem', color: convention.days_remaining <= 30 ? '#dc2626' : '#059669', fontWeight: 700, marginTop: '4px' }}>
              ينتهي خلال: {convention.days_remaining || 180} يوماً ({convention.end_date})
            </div>
          </div>
        </div>

        {/* Total Destroyed Waste */}
        <div className="kpi-card">
          <div className="kpi-card-top">
            <span className="kpi-label">إجمالي النفايات المعالجة والمحروقة</span>
            <div className="kpi-icon-badge sky">
              <Flame size={20} />
            </div>
          </div>
          <div>
            <div className="kpi-value" style={{ color: '#0284c7' }}>
              {Number(data?.total_destroyed_waste_kg || 0).toLocaleString()}
              <span className="kpi-unit">KG</span>
            </div>
            <div className="kpi-subtext positive">
              <CheckCircle2 size={13} />
              <span>معالجة حرارية معتمدة +1200°C</span>
            </div>
          </div>
        </div>

        {/* Financial Balance */}
        <div className="kpi-card">
          <div className="kpi-card-top">
            <span className="kpi-label">الرصيد المالي الحالي المستحق</span>
            <div className="kpi-icon-badge rose">
              <CreditCard size={20} />
            </div>
          </div>
          <div>
            <div className="kpi-value" style={{ color: '#e11d48' }}>
              {Number(data?.account_balance || 0).toLocaleString()}
              <span className="kpi-unit">دج</span>
            </div>
            <div className="kpi-subtext">
              <Link to="/client/statement" style={{ color: '#0f766e', fontWeight: 600, textDecoration: 'none' }}>
                عرض كشف الحساب والفوترة ↗
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Access Tiles */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem', marginBottom: '2rem' }}>
        <Link to="/client/new-pickup" className="card" style={{ textDecoration: 'none' }}>
          <div className="card-body" style={{ padding: '1.25rem' }}>
            <div style={{ width: '40px', height: '40px', borderRadius: '8px', backgroundColor: '#f0fdfa', color: '#0f766e', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '0.75rem' }}>
              <Truck size={20} />
            </div>
            <h4 style={{ margin: '0 0 4px 0', fontSize: '1rem', color: '#0f172a', fontWeight: 700 }}>طلب جمع نفايات</h4>
            <p style={{ margin: 0, fontSize: '0.82rem', color: '#64748b' }}>إرسال شاحنة مخصصة لاستلام النفايات في موعد محدد.</p>
          </div>
        </Link>

        <Link to="/client/archive" className="card" style={{ textDecoration: 'none' }}>
          <div className="card-body" style={{ padding: '1.25rem' }}>
            <div style={{ width: '40px', height: '40px', borderRadius: '8px', backgroundColor: '#f0fdfa', color: '#0f766e', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '0.75rem' }}>
              <Archive size={20} />
            </div>
            <h4 style={{ margin: '0 0 4px 0', fontSize: '1rem', color: '#0f172a', fontWeight: 700 }}>أرشيف الـ BSD الرقمي</h4>
            <p style={{ margin: 0, fontSize: '0.82rem', color: '#64748b' }}>سجل كامل لكافة وصولات الاستلام الميدانية الموقعة.</p>
          </div>
        </Link>

        <Link to="/client/certificates" className="card" style={{ textDecoration: 'none' }}>
          <div className="card-body" style={{ padding: '1.25rem' }}>
            <div style={{ width: '40px', height: '40px', borderRadius: '8px', backgroundColor: '#f0fdfa', color: '#0f766e', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '0.75rem' }}>
              <Award size={20} />
            </div>
            <h4 style={{ margin: '0 0 4px 0', fontSize: '1rem', color: '#0f172a', fontWeight: 700 }}>شهادات الإتلاف الرسمية</h4>
            <p style={{ margin: 0, fontSize: '0.82rem', color: '#64748b' }}>تحميل الشهادات المعتمدة بـ QR Code لمفتشية الصحة.</p>
          </div>
        </Link>

        <Link to="/client/statement" className="card" style={{ textDecoration: 'none' }}>
          <div className="card-body" style={{ padding: '1.25rem' }}>
            <div style={{ width: '40px', height: '40px', borderRadius: '8px', backgroundColor: '#f0fdfa', color: '#0f766e', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '0.75rem' }}>
              <Receipt size={20} />
            </div>
            <h4 style={{ margin: '0 0 4px 0', fontSize: '1rem', color: '#0f172a', fontWeight: 700 }}>كشف الحساب والفوترة</h4>
            <p style={{ margin: 0, fontSize: '0.82rem', color: '#64748b' }}>متابعة الفواتير وسندات السداد ورصيد المنشأة.</p>
          </div>
        </Link>
      </div>

      {/* Recent Manifests Table Card */}
      <div className="card">
        <div className="card-header">
          <div className="card-header-title">
            <Archive size={18} color="#0f766e" />
            <span>أحدث شحنات الاستلام الموثقة (BSDs)</span>
          </div>
          <Link to="/client/archive" style={{ display: 'flex', alignItems: 'center', gap: '2px', fontSize: '0.85rem', fontWeight: 600 }}>
            <span>عرض كل الأرشيف</span>
            <ArrowUpRight size={14} />
          </Link>
        </div>

        <div style={{ padding: 0 }}>
          <table className="data-table">
            <thead>
              <tr>
                <th>رقم استمارة BSD</th>
                <th>تاريخ الاستلام</th>
                <th>الوزن المقاس (KG)</th>
                <th>صنف النفايات</th>
                <th>حالة المعالجة</th>
              </tr>
            </thead>
            <tbody>
              {data?.recent_manifests?.length > 0 ? (
                data.recent_manifests.map((m) => (
                  <tr key={m.id}>
                    <td className="cell-primary" style={{ fontFamily: 'var(--font-latin)' }}>
                      {m.bsd_number}
                    </td>
                    <td style={{ fontFamily: 'var(--font-latin)' }}>{m.collection_date}</td>
                    <td style={{ fontWeight: 800, color: '#059669', fontFamily: 'var(--font-latin)' }}>
                      {m.certified_weight_kg} KG
                    </td>
                    <td>{m.waste_type_name_ar}</td>
                    <td>
                      <StatusBadge status={m.status || 'COLLECTED'} />
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="5" style={{ textAlign: 'center', padding: '2.5rem', color: '#94a3b8' }}>
                    لا توجد شحنات مسجلة حديثاً
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default ClientPortalPage;
