/**
 * frontend/src/pages/admin/ExecutiveDashboardPage.jsx
 * ----------------------------------------------------
 * لوحة القيادة ومؤشرات الأداء التنفيذية الحيوية (Executive KPIs & Direct Actions).
 */

import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../../context/LanguageContext';
import { dashboardService } from '../../services/dashboardService';
import StatusBadge from '../../components/common/StatusBadge';
import {
  BarChart3,
  Building2,
  Truck,
  Flame,
  Award,
  CreditCard,
  Plus,
  RefreshCw,
  Clock,
  ArrowUpRight,
  TrendingUp,
  CheckCircle2,
  PieChart
} from 'lucide-react';

export const ExecutiveDashboardPage = () => {
  const { t } = useLanguage();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboard();
  }, []);

  const loadDashboard = async () => {
    setLoading(true);
    try {
      const res = await dashboardService.getExecutiveDashboard();
      setData(res);
    } catch (err) {
      console.error('Failed to load dashboard:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '350px', gap: '0.75rem', color: '#64748b' }}>
        <RefreshCw size={20} className="spin" />
        <span>{t('adminDashLoading')}</span>
      </div>
    );
  }

  const kpis = data?.kpis || {};
  const recentPickups = data?.recent_pickups || [];
  const wasteBreakdown = data?.waste_distribution || [];

  return (
    <div style={{ maxWidth: '1440px', margin: '0 auto' }}>
      {/* Page Header */}
      <div className="page-header">
        <div className="page-title-group">
          <h1 className="page-title">
            <BarChart3 className="title-icon" />
            <span>{t('adminDashTitle')}</span>
          </h1>
          <p className="page-subtitle">
            {t('adminDashSubtitle')}
          </p>
        </div>

        <div className="page-actions">
          <button onClick={loadDashboard} className="btn btn-secondary btn-sm" style={{ borderRadius: '0px' }}>
            <RefreshCw size={14} />
            <span>{t('btnRefreshKPIs')}</span>
          </button>
        </div>
      </div>

      {/* 5 Primary Executive KPI Cards */}
      <div className="kpi-grid" style={{ marginBottom: '2rem' }}>
        {/* Active Health Facilities */}
        <div className="kpi-card" style={{ borderRadius: '0px' }}>
          <div className="kpi-card-top">
            <span className="kpi-label">{t('adminKpiActiveFacilities')}</span>
            <div className="kpi-icon-badge emerald" style={{ borderRadius: '0px' }}>
              <Building2 size={20} />
            </div>
          </div>
          <div>
            <div className="kpi-value">
              {kpis.active_facilities_count || 0}
              <span className="kpi-unit">{t('adminKpiActiveUnit')}</span>
            </div>
            <div className="kpi-subtext positive">
              <TrendingUp size={13} />
              <span>{t('activeContract')}</span>
            </div>
          </div>
        </div>

        {/* Pending Pickups */}
        <div className="kpi-card" style={{ borderRadius: '0px' }}>
          <div className="kpi-card-top">
            <span className="kpi-label">{t('adminKpiPendingPickups')}</span>
            <div className="kpi-icon-badge sky" style={{ borderRadius: '0px' }}>
              <Truck size={20} />
            </div>
          </div>
          <div>
            <div className="kpi-value" style={{ color: '#0284c7' }}>
              {kpis.pending_pickups_count || 0}
              <span className="kpi-unit">{t('adminKpiPendingUnit')}</span>
            </div>
            <div className="kpi-subtext">
              <Clock size={13} />
              <span>{t('adminKpiPendingSubtext')}</span>
            </div>
          </div>
        </div>

        {/* Total Burned High-Temp */}
        <div className="kpi-card" style={{ borderRadius: '0px' }}>
          <div className="kpi-card-top">
            <span className="kpi-label">{t('adminKpiTotalBurned')}</span>
            <div className="kpi-icon-badge amber" style={{ borderRadius: '0px' }}>
              <Flame size={20} />
            </div>
          </div>
          <div>
            <div className="kpi-value" style={{ color: '#ea580c' }}>
              {Number(kpis.total_waste_incinerated_kg || 0).toLocaleString()}
              <span className="kpi-unit">KG</span>
            </div>
            <div className="kpi-subtext positive">
              <CheckCircle2 size={13} />
              <span>{kpis.total_bsd_count || 0} {t('adminKpiTotalBsdPrefix')}</span>
            </div>
          </div>
        </div>

        {/* Official Certificates */}
        <div className="kpi-card" style={{ borderRadius: '0px' }}>
          <div className="kpi-card-top">
            <span className="kpi-label">{t('adminKpiCertificates')}</span>
            <div className="kpi-icon-badge emerald" style={{ borderRadius: '0px' }}>
              <Award size={20} />
            </div>
          </div>
          <div>
            <div className="kpi-value" style={{ color: '#047857' }}>
              {kpis.certificates_issued_count || 0}
              <span className="kpi-unit">{t('adminKpiCertUnit')}</span>
            </div>
            <div className="kpi-subtext positive">
              <CheckCircle2 size={13} />
              <span>{t('adminKpiCertSubtext')}</span>
            </div>
          </div>
        </div>

        {/* Total Debts */}
        <div className="kpi-card" style={{ borderRadius: '0px' }}>
          <div className="kpi-card-top">
            <span className="kpi-label">{t('adminKpiDebts')}</span>
            <div className="kpi-icon-badge rose" style={{ borderRadius: '0px' }}>
              <CreditCard size={20} />
            </div>
          </div>
          <div>
            <div className="kpi-value" style={{ color: '#e11d48' }}>
              {Number(kpis.total_unpaid_invoices_dzd || 0).toLocaleString()}
              <span className="kpi-unit">{t('currencyDZD')}</span>
            </div>
            <div className="kpi-subtext">
              <span>{t('adminKpiDebtsSubtext')}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Action Navigation Bar */}
      <div
        style={{
          background: '#ffffff',
          border: '1px solid #e2e8f0',
          borderRadius: '0px',
          padding: '1rem 1.25rem',
          marginBottom: '2rem',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '1rem',
        }}
      >
        <span style={{ fontWeight: 700, color: '#0f172a', fontSize: '0.9rem' }}>
          {t('adminQuickBarLabel')}
        </span>

        <div style={{ display: 'flex', gap: '0.65rem', flexWrap: 'wrap' }}>
          <Link to="/admin/clients" className="btn btn-secondary btn-sm" style={{ borderRadius: '0px' }}>
            <Plus size={14} />
            <span>{t('adminQuickRegisterFacility')}</span>
          </Link>
          <Link to="/admin/pickups" className="btn btn-secondary btn-sm" style={{ borderRadius: '0px' }}>
            <Truck size={14} />
            <span>{t('adminQuickDispatchTruck')}</span>
          </Link>
          <Link to="/admin/treatment" className="btn btn-secondary btn-sm" style={{ borderRadius: '0px' }}>
            <Flame size={14} />
            <span>{t('adminQuickStartBurn')}</span>
          </Link>
          <Link to="/admin/certificates" className="btn btn-secondary btn-sm" style={{ borderRadius: '0px' }}>
            <Award size={14} />
            <span>{t('adminQuickIssueCert')}</span>
          </Link>
          <Link to="/admin/invoices" className="btn btn-primary btn-sm" style={{ borderRadius: '0px' }}>
            <CreditCard size={14} />
            <span>{t('adminQuickCreateInvoice')}</span>
          </Link>
        </div>
      </div>

      {/* Data Layout Split: Recent Pickups + Waste Breakdown */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(420px, 1fr))', gap: '1.5rem' }}>
        {/* Recent Pickups Table */}
        <div className="card" style={{ borderRadius: '0px' }}>
          <div className="card-header" style={{ borderRadius: '0px' }}>
            <div className="card-header-title">
              <Truck size={18} color="#0f766e" />
              <span>{t('adminRecentPickupsCard')}</span>
            </div>
            <Link to="/admin/pickups" style={{ fontSize: '0.85rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '2px' }}>
              <span>{t('btnViewAll')}</span>
              <ArrowUpRight size={14} />
            </Link>
          </div>

          <div style={{ padding: 0 }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>{t('thRequestNumber')}</th>
                  <th>{t('fieldFacilityName')}</th>
                  <th>{t('thCity')}</th>
                  <th>{t('thScheduledDate')}</th>
                  <th>{t('thStatus')}</th>
                </tr>
              </thead>
              <tbody>
                {recentPickups.length > 0 ? (
                  recentPickups.map((p) => (
                    <tr key={p.id}>
                      <td className="cell-primary" style={{ fontFamily: 'var(--font-latin)' }}>
                        {p.request_code || `#${p.id}`}
                      </td>
                      <td style={{ fontWeight: 600 }}>{p.facility_name}</td>
                      <td>{p.city}</td>
                      <td style={{ fontFamily: 'var(--font-latin)' }}>{p.scheduled_date}</td>
                      <td>
                        <StatusBadge status={p.status} />
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="5" style={{ textAlign: 'center', padding: '2rem', color: '#94a3b8' }}>
                      {t('adminNoRecentPickups')}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Waste Distribution Card */}
        <div className="card" style={{ borderRadius: '0px' }}>
          <div className="card-header" style={{ borderRadius: '0px' }}>
            <div className="card-header-title">
              <PieChart size={18} color="#0f766e" />
              <span>{t('adminWasteDistributionCard')}</span>
            </div>
          </div>

          <div className="card-body">
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {wasteBreakdown.map((item, index) => {
                const totalWeight = wasteBreakdown.reduce((sum, i) => sum + (i.total_weight_kg || 0), 0) || 1;
                const percentage = Math.round(((item.total_weight_kg || 0) / totalWeight) * 100);

                return (
                  <div key={index} style={{ borderBottom: '1px solid #f1f5f9', paddingBottom: '0.75rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px', fontSize: '0.88rem' }}>
                      <strong style={{ color: '#0f172a' }}>{item.category_name_ar || item.category_name_fr}</strong>
                      <span style={{ fontWeight: 700, color: '#0f766e', fontFamily: 'var(--font-latin)' }}>
                        {item.total_weight_kg} KG ({percentage}%)
                      </span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.78rem', color: '#64748b', marginBottom: '6px' }}>
                      <span>UN: {item.un_code}</span>
                      <span>{item.slips_count} {t('adminManifestsReceivedPrefix')}</span>
                    </div>
                    <div style={{ width: '100%', height: '6px', backgroundColor: '#e2e8f0', borderRadius: '0px', overflow: 'hidden' }}>
                      <div
                        style={{
                          width: `${percentage}%`,
                          height: '100%',
                          backgroundColor: index === 0 ? '#0f766e' : index === 1 ? '#0284c7' : '#ea580c',
                          borderRadius: '0px',
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ExecutiveDashboardPage;
