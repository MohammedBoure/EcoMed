/**
 * frontend/src/pages/client/ClientPortalPage.jsx
 * ----------------------------------------------
 * بوابة العميل (العيادات، المخابر، الصيدليات) - نظرة شاملة على الاتفاقية والنفايات والرصيد.
 */

import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../../context/LanguageContext';
import { dashboardService } from '../../services/dashboardService';
import StatusBadge from '../../components/common/StatusBadge';
import {
  Plus,
  FileText,
  Flame,
  CreditCard,
  Archive,
  Award,
  Receipt,
  Truck,
  CheckCircle2,
  ArrowUpRight,
  RefreshCw,
  MapPin
} from 'lucide-react';

export const ClientPortalPage = () => {
  const { t } = useLanguage();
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
        <span>{t('clientPortalLoading')}</span>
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
          borderRadius: '0px',
          marginBottom: '2rem',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '1.25rem',
          boxShadow: '0 4px 20px -2px rgba(10, 46, 38, 0.25)',
          border: '1px solid #134e42',
        }}
      >
        <div>
          <span
            style={{
              background: 'rgba(255, 255, 255, 0.15)',
              padding: '3px 10px',
              borderRadius: '0px',
              fontSize: '0.82rem',
              fontWeight: 600,
              color: '#99f6e4',
              fontFamily: 'var(--font-latin)',
            }}
          >
            {t('clientCodePrefix')}{facility.client_code}
          </span>
          <h1 style={{ margin: '8px 0 6px 0', fontSize: '1.8rem', fontWeight: 900, color: '#ffffff' }}>
            {facility.facility_name}
          </h1>
          <p style={{ margin: 0, color: '#ccfbf1', fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: '6px' }}>
            <MapPin size={14} color="#5eead4" />
            <span>{facility.address} - {facility.city} | {t('clientDirectorPrefix')}{facility.director_name || t('clientStaffDefault')}</span>
          </p>
        </div>

        <Link
          to="/client/new-pickup"
          className="btn btn-accent btn-lg"
          style={{ boxShadow: '0 4px 12px rgba(13, 148, 136, 0.4)', borderRadius: '0px' }}
        >
          <Plus size={18} />
          <span>{t('clientNewPickupBtn')}</span>
        </Link>
      </div>

      {/* 3 Metric Cards Grid */}
      <div className="kpi-grid" style={{ marginBottom: '2rem' }}>
        {/* Convention Status Card */}
        <div className="kpi-card" style={{ borderRadius: '0px' }}>
          <div className="kpi-card-top">
            <span className="kpi-label">{t('clientConventionStatus')}</span>
            <div className="kpi-icon-badge emerald" style={{ borderRadius: '0px' }}>
              <FileText size={20} />
            </div>
          </div>
          <div>
            <div style={{ marginBottom: '6px' }}>
              <StatusBadge status={convention.status || 'ACTIVE'} />
            </div>
            <div style={{ fontSize: '0.85rem', color: '#0f172a', fontWeight: 600 }}>
              {t('clientContractNum')}<span style={{ fontFamily: 'var(--font-latin)' }}>{convention.convention_number || 'CONV-2026-001'}</span>
            </div>
            <div style={{ fontSize: '0.8rem', color: convention.days_remaining <= 30 ? '#dc2626' : '#059669', fontWeight: 700, marginTop: '4px' }}>
              {t('clientExpiresIn')}{convention.days_remaining || 180} {t('clientDaysUnit')} ({convention.end_date})
            </div>
          </div>
        </div>

        {/* Total Destroyed Waste */}
        <div className="kpi-card" style={{ borderRadius: '0px' }}>
          <div className="kpi-card-top">
            <span className="kpi-label">{t('clientTotalDestroyed')}</span>
            <div className="kpi-icon-badge sky" style={{ borderRadius: '0px' }}>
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
              <span>{t('clientCertifiedThermalBadge')}</span>
            </div>
          </div>
        </div>

        {/* Financial Balance */}
        <div className="kpi-card" style={{ borderRadius: '0px' }}>
          <div className="kpi-card-top">
            <span className="kpi-label">{t('clientAccountBalance')}</span>
            <div className="kpi-icon-badge rose" style={{ borderRadius: '0px' }}>
              <CreditCard size={20} />
            </div>
          </div>
          <div>
            <div className="kpi-value" style={{ color: '#e11d48' }}>
              {Number(data?.account_balance || 0).toLocaleString()}
              <span className="kpi-unit">{t('currencyDZD')}</span>
            </div>
            <div className="kpi-subtext">
              <Link to="/client/statement" style={{ color: '#0f766e', fontWeight: 600, textDecoration: 'none' }}>
                {t('clientViewStatementLink')}
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Access Tiles */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem', marginBottom: '2rem' }}>
        <Link to="/client/new-pickup" className="card" style={{ textDecoration: 'none', borderRadius: '0px' }}>
          <div className="card-body" style={{ padding: '1.25rem' }}>
            <div style={{ width: '40px', height: '40px', borderRadius: '0px', backgroundColor: '#f0fdfa', color: '#0f766e', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '0.75rem' }}>
              <Truck size={20} />
            </div>
            <h4 style={{ margin: '0 0 4px 0', fontSize: '1rem', color: '#0f172a', fontWeight: 700 }}>{t('clientQuickTile1Title')}</h4>
            <p style={{ margin: 0, fontSize: '0.82rem', color: '#64748b' }}>{t('clientQuickTile1Desc')}</p>
          </div>
        </Link>

        <Link to="/client/archive" className="card" style={{ textDecoration: 'none', borderRadius: '0px' }}>
          <div className="card-body" style={{ padding: '1.25rem' }}>
            <div style={{ width: '40px', height: '40px', borderRadius: '0px', backgroundColor: '#f0fdfa', color: '#0f766e', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '0.75rem' }}>
              <Archive size={20} />
            </div>
            <h4 style={{ margin: '0 0 4px 0', fontSize: '1rem', color: '#0f172a', fontWeight: 700 }}>{t('clientQuickTile2Title')}</h4>
            <p style={{ margin: 0, fontSize: '0.82rem', color: '#64748b' }}>{t('clientQuickTile2Desc')}</p>
          </div>
        </Link>

        <Link to="/client/certificates" className="card" style={{ textDecoration: 'none', borderRadius: '0px' }}>
          <div className="card-body" style={{ padding: '1.25rem' }}>
            <div style={{ width: '40px', height: '40px', borderRadius: '0px', backgroundColor: '#f0fdfa', color: '#0f766e', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '0.75rem' }}>
              <Award size={20} />
            </div>
            <h4 style={{ margin: '0 0 4px 0', fontSize: '1rem', color: '#0f172a', fontWeight: 700 }}>{t('clientQuickTile3Title')}</h4>
            <p style={{ margin: 0, fontSize: '0.82rem', color: '#64748b' }}>{t('clientQuickTile3Desc')}</p>
          </div>
        </Link>

        <Link to="/client/statement" className="card" style={{ textDecoration: 'none', borderRadius: '0px' }}>
          <div className="card-body" style={{ padding: '1.25rem' }}>
            <div style={{ width: '40px', height: '40px', borderRadius: '0px', backgroundColor: '#f0fdfa', color: '#0f766e', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '0.75rem' }}>
              <Receipt size={20} />
            </div>
            <h4 style={{ margin: '0 0 4px 0', fontSize: '1rem', color: '#0f172a', fontWeight: 700 }}>{t('clientQuickTile4Title')}</h4>
            <p style={{ margin: 0, fontSize: '0.82rem', color: '#64748b' }}>{t('clientQuickTile4Desc')}</p>
          </div>
        </Link>
      </div>

      {/* Recent Manifests Table Card */}
      <div className="card" style={{ borderRadius: '0px' }}>
        <div className="card-header" style={{ borderRadius: '0px' }}>
          <div className="card-header-title">
            <Archive size={18} color="#0f766e" />
            <span>{t('clientRecentManifestsTitle')}</span>
          </div>
          <Link to="/client/archive" style={{ display: 'flex', alignItems: 'center', gap: '2px', fontSize: '0.85rem', fontWeight: 600 }}>
            <span>{t('btnViewAllArchive')}</span>
            <ArrowUpRight size={14} />
          </Link>
        </div>

        <div style={{ padding: 0 }}>
          <table className="data-table">
            <thead>
              <tr>
                <th>{t('thBsdNumber')}</th>
                <th>{t('thCollectionDate')}</th>
                <th>{t('thMeasuredWeight')}</th>
                <th>{t('thWasteCategory')}</th>
                <th>{t('thTreatmentStatus')}</th>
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
                    <td>{m.waste_type_name_ar || m.waste_type}</td>
                    <td>
                      <StatusBadge status={m.status || 'COLLECTED'} />
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="5" style={{ textAlign: 'center', padding: '2.5rem', color: '#94a3b8' }}>
                    {t('clientNoRecentManifests')}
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
