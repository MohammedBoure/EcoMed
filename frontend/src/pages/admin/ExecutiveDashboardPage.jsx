/**
 * frontend/src/pages/admin/ExecutiveDashboardPage.jsx
 * ---------------------------------------------------
 * لوحة القيادة التنفيذية (Executive Dashboard) للمدير العام ومسؤولي العمليات.
 */

import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { dashboardService } from '../../services/dashboardService';
import StatusBadge from '../../components/common/StatusBadge';
import {
  BarChart3,
  RefreshCw,
  Building2,
  Truck,
  Flame,
  Award,
  CreditCard,
  Plus,
  Package,
  FlaskConical,
  ArrowUpRight,
  TrendingUp,
  Activity,
  CheckCircle2
} from 'lucide-react';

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
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '300px', gap: '0.75rem', color: '#64748b' }}>
        <RefreshCw size={20} className="spin" />
        <span>جاري تحميل مؤشرات الأداء الحيوية والعمليات...</span>
      </div>
    );
  }

  const overview = data?.overview || {};

  return (
    <div>
      {/* Page Header */}
      <div className="page-header">
        <div className="page-title-group">
          <h1 className="page-title">
            <BarChart3 className="title-icon" />
            <span>لوحة القيادة ومؤشرات الأداء التنفيذية</span>
          </h1>
          <p className="page-subtitle">
            متابعة فورية ومباشرة للأوزان المحروقة (+1200°C)، العقود السنوية، والامتثال الرقابي
          </p>
        </div>

        <div className="page-actions">
          <button onClick={loadDashboard} className="btn btn-secondary btn-sm">
            <RefreshCw size={14} />
            <span>تحديث المؤشرات</span>
          </button>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="kpi-grid">
        {/* Active Clients */}
        <div className="kpi-card">
          <div className="kpi-card-top">
            <span className="kpi-label">المنشآت الصحية النشطة</span>
            <div className="kpi-icon-badge emerald">
              <Building2 size={20} />
            </div>
          </div>
          <div>
            <div className="kpi-value">
              {overview.active_clients_count || 0}
              <span className="kpi-unit">منشأة</span>
            </div>
            <div className="kpi-subtext positive">
              <CheckCircle2 size={13} />
              <span>{overview.active_conventions_count || 0} اتفاقية سارية ومفعّلة</span>
            </div>
          </div>
        </div>

        {/* Pending Pickups */}
        <div className="kpi-card">
          <div className="kpi-card-top">
            <span className="kpi-label">شحنات الجمع قيد المسار</span>
            <div className="kpi-icon-badge sky">
              <Truck size={20} />
            </div>
          </div>
          <div>
            <div className="kpi-value">
              {overview.pending_pickups_count || 0}
              <span className="kpi-unit">طلب</span>
            </div>
            <div className="kpi-subtext">
              <span>بانتظار الإسناد أو وصول الشاحنة</span>
            </div>
          </div>
        </div>

        {/* Total Incinerated Weight */}
        <div className="kpi-card">
          <div className="kpi-card-top">
            <span className="kpi-label">إجمالي النفايات المعالجة (+1200°C)</span>
            <div className="kpi-icon-badge amber">
              <Flame size={20} />
            </div>
          </div>
          <div>
            <div className="kpi-value">
              {Number(overview.total_incinerated_weight_kg || 0).toLocaleString()}
              <span className="kpi-unit">KG</span>
            </div>
            <div className="kpi-subtext positive">
              <Activity size={13} />
              <span>{overview.total_bsd_count || 0} استمارة BSD موثقة</span>
            </div>
          </div>
        </div>

        {/* Official Certificates */}
        <div className="kpi-card">
          <div className="kpi-card-top">
            <span className="kpi-label">شهادات الإتلاف الرسمية الصادرة</span>
            <div className="kpi-icon-badge indigo">
              <Award size={20} />
            </div>
          </div>
          <div>
            <div className="kpi-value">
              {overview.total_certificates_issued || 0}
              <span className="kpi-unit">شهادة</span>
            </div>
            <div className="kpi-subtext">
              <span>مشفرة برمز QR المفتشين</span>
            </div>
          </div>
        </div>

        {/* Client Debts */}
        <div className="kpi-card">
          <div className="kpi-card-top">
            <span className="kpi-label">إجمالي المستحقات المالية</span>
            <div className="kpi-icon-badge rose">
              <CreditCard size={20} />
            </div>
          </div>
          <div>
            <div className="kpi-value" style={{ color: '#e11d48' }}>
              {Number(overview.total_client_debt_dzd || 0).toLocaleString()}
              <span className="kpi-unit">دج</span>
            </div>
            <div className="kpi-subtext negative">
              <span>رصيد مستحق لدى المنشآت الطبية</span>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Actions Bar */}
      <div className="quick-actions-bar">
        <span style={{ fontSize: '0.85rem', fontWeight: 700, color: '#334155', marginLeft: '0.5rem' }}>
          الإجراءات التنفيذية السريعة:
        </span>
        <Link to="/admin/clients" className="quick-action-link emerald">
          <Plus size={15} />
          <span>تسجيل منشأة جديدة</span>
        </Link>
        <Link to="/admin/pickups" className="quick-action-link sky">
          <Truck size={15} />
          <span>توجيه شاحنة جمع</span>
        </Link>
        <Link to="/admin/treatment" className="quick-action-link amber">
          <Flame size={15} />
          <span>بدء دفعة حرق (+1200°C)</span>
        </Link>
        <Link to="/admin/certificates" className="quick-action-link indigo">
          <Award size={15} />
          <span>إصدار شهادة إتلاف</span>
        </Link>
        <Link to="/admin/invoices" className="quick-action-link slate">
          <CreditCard size={15} />
          <span>إنشاء فاتورة</span>
        </Link>
      </div>

      {/* Main Grid: Recent Pickups & Waste Breakdown */}
      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '1.5rem' }}>
        {/* Recent Pickups Table Card */}
        <div className="card">
          <div className="card-header">
            <div className="card-header-title">
              <Package size={18} color="#0f766e" />
              <span>أحدث طلبات الجمع والمسارات</span>
            </div>
            <Link to="/admin/pickups" style={{ display: 'flex', alignItems: 'center', gap: '2px', fontSize: '0.85rem', fontWeight: 600 }}>
              <span>عرض الكل</span>
              <ArrowUpRight size={14} />
            </Link>
          </div>

          <div style={{ padding: 0 }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>رقم الطلب</th>
                  <th>المنشأة الصحية</th>
                  <th>المدينة</th>
                  <th>الموعد المحدد</th>
                  <th>الحالة</th>
                </tr>
              </thead>
              <tbody>
                {data?.recent_pickups?.length > 0 ? (
                  data.recent_pickups.map((item) => (
                    <tr key={item.id}>
                      <td className="cell-code">{item.request_number}</td>
                      <td className="cell-primary">{item.facility_name}</td>
                      <td>{item.city}</td>
                      <td style={{ fontFamily: 'var(--font-latin)' }}>{item.scheduled_date}</td>
                      <td>
                        <StatusBadge status={item.status} />
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="5" style={{ textAlign: 'center', padding: '2rem', color: '#94a3b8' }}>
                      لا توجد طلبات جمع مسجلة حالياً
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Waste Distribution Breakdown Card */}
        <div className="card">
          <div className="card-header">
            <div className="card-header-title">
              <FlaskConical size={18} color="#0f766e" />
              <span>توزيع النفايات حسب الصنف</span>
            </div>
          </div>

          <div className="card-body" style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
            {data?.waste_distribution?.map((item, idx) => (
              <div
                key={idx}
                style={{
                  padding: '0.85rem 1rem',
                  background: '#f8fafc',
                  borderRadius: '8px',
                  border: '1px solid #e2e8f0',
                  borderRight: '3px solid #0f766e',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
                  <strong style={{ fontSize: '0.9rem', color: '#0f172a' }}>{item.name_ar}</strong>
                  <span style={{ color: '#0f766e', fontWeight: 800, fontFamily: 'var(--font-latin)' }}>
                    {Number(item.total_weight_kg || 0).toLocaleString()} KG
                  </span>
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

