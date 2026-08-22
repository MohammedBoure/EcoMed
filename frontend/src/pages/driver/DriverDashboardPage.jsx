/**
 * frontend/src/pages/driver/DriverDashboardPage.jsx
 * -------------------------------------------------
 * واجهة السائق اللوجستية (Field / Mobile View) لمتابعة مسار الجمع اليومي.
 */

import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../../context/LanguageContext';
import { dashboardService } from '../../services/dashboardService';
import StatusBadge from '../../components/common/StatusBadge';
import {
  Truck,
  MapPin,
  Phone,
  Scale,
  PenTool,
  RefreshCw,
  CheckCircle2,
  Building2
} from 'lucide-react';

export const DriverDashboardPage = () => {
  const { t } = useLanguage();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDriverData();
  }, []);

  const loadDriverData = async () => {
    setLoading(true);
    try {
      const res = await dashboardService.getDriverDashboard();
      setData(res);
    } catch (err) {
      console.error('Failed to load driver dashboard:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '300px', gap: '0.75rem', color: '#64748b' }}>
        <RefreshCw size={20} className="spin" />
        <span>{t('driverLoadingRoute')}</span>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: '920px', margin: '0 auto' }}>
      {/* Header */}
      <div className="page-header">
        <div className="page-title-group">
          <h1 className="page-title">
            <Truck className="title-icon" />
            <span>{t('driverTitle')}</span>
          </h1>
          <p className="page-subtitle">
            {t('driverSubtitle')}
          </p>
        </div>

        <div className="page-actions">
          <button onClick={loadDriverData} className="btn btn-secondary btn-sm" style={{ borderRadius: '0px' }}>
            <RefreshCw size={14} />
            <span>{t('btnRefreshRoute')}</span>
          </button>
        </div>
      </div>

      {/* Driver Stats KPI Row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1rem', marginBottom: '1.75rem' }}>
        <div className="kpi-card" style={{ borderRadius: '0px' }}>
          <div className="kpi-card-top">
            <span className="kpi-label">{t('driverRemainingStops')}</span>
            <div className="kpi-icon-badge sky" style={{ borderRadius: '0px' }}>
              <MapPin size={20} />
            </div>
          </div>
          <div className="kpi-value">
            {data?.total_stops_count || 0}
            <span className="kpi-unit">{t('driverStopsCountUnit')}</span>
          </div>
        </div>

        <div className="kpi-card" style={{ borderRadius: '0px' }}>
          <div className="kpi-card-top">
            <span className="kpi-label">{t('driverCompletedToday')}</span>
            <div className="kpi-icon-badge emerald" style={{ borderRadius: '0px' }}>
              <CheckCircle2 size={20} />
            </div>
          </div>
          <div className="kpi-value">
            {data?.completed_count || 0}
            <span className="kpi-unit">{t('driverBsdUnit')}</span>
          </div>
        </div>
      </div>

      {/* Stops List */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginBottom: '2rem' }}>
        <h3 style={{ fontSize: '1.05rem', fontWeight: 700, color: '#0f172a', margin: '0.5rem 0 0.25rem' }}>
          {t('driverStopsListTitle')}
        </h3>

        {data?.active_stops?.length > 0 ? (
          data.active_stops.map((stop) => (
            <div
              key={stop.id}
              className="card"
              style={{
                borderRadius: '0px',
                borderRight: stop.urgency === 'CRITICAL' ? '4px solid #e11d48' : stop.urgency === 'URGENT' ? '4px solid #f59e0b' : '4px solid #0f766e',
              }}
            >
              <div className="card-body" style={{ padding: '1.25rem 1.5rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem' }}>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '4px' }}>
                      <Building2 size={18} color="#0f766e" />
                      <h4 style={{ margin: 0, fontSize: '1.1rem', color: '#0f172a', fontWeight: 700 }}>
                        {stop.facility_name}
                      </h4>
                      <span className="cell-code" style={{ borderRadius: '0px' }}>({stop.client_code})</span>
                    </div>

                    <p style={{ margin: '4px 0', color: '#475569', fontSize: '0.88rem', display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <MapPin size={14} color="#64748b" />
                      <span>{stop.client_address} - {stop.client_city}</span>
                    </p>

                    <p style={{ margin: '4px 0', fontSize: '0.88rem', display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <Phone size={14} color="#0284c7" />
                      <span style={{ color: '#64748b' }}>{t('driverResponsiblePhone')}</span>
                      <a href={`tel:${stop.client_phone}`} style={{ color: '#0284c7', fontWeight: 600, fontFamily: 'var(--font-latin)' }}>
                        {stop.client_phone}
                      </a>
                    </p>

                    <div style={{ marginTop: '8px', fontSize: '0.84rem', color: '#334155', display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <Scale size={14} color="#0f766e" />
                      <span>
                        {t('driverInitialEstimate')} <strong>{stop.estimated_weight_kg} KG</strong> ({stop.estimated_containers_count} {t('driverContainersUnit')})
                      </span>
                    </div>
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '0.75rem' }}>
                    <StatusBadge status={stop.status} />
                    <Link
                      to={`/driver/collect?pickup_id=${stop.id}&client_id=${stop.client_id}&facility=${encodeURIComponent(stop.facility_name)}`}
                      className="btn btn-primary"
                      style={{ borderRadius: '0px' }}
                    >
                      <PenTool size={15} />
                      <span>{t('btnRecordWeightSign')}</span>
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          ))
        ) : (
          <div className="card" style={{ borderRadius: '0px' }}>
            <div className="card-body" style={{ textAlign: 'center', padding: '3rem 1.5rem' }}>
              <div
                style={{
                  width: '56px',
                  height: '56px',
                  borderRadius: '0px',
                  backgroundColor: '#ecfdf5',
                  color: '#059669',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  margin: '0 auto 1rem',
                }}
              >
                <CheckCircle2 size={32} />
              </div>
              <h3 style={{ margin: '0 0 6px 0', color: '#0f172a' }}>{t('driverAllDoneTitle')}</h3>
              <p style={{ color: '#64748b', margin: 0 }}>
                {t('driverAllDoneDesc')}
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default DriverDashboardPage;
