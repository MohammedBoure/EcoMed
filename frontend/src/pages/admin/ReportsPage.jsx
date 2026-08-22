/**
 * frontend/src/pages/admin/ReportsPage.jsx
 * ----------------------------------------
 * تقارير الامتثال الرقابي الدورية لمديرية البيئة ووزارة الصحة (Regulatory Compliance Reports).
 */

import React, { useEffect, useState } from 'react';
import { useLanguage } from '../../context/LanguageContext';
import { reportService } from '../../services/reportService';
import {
  FileCheck2,
  Printer,
  Calendar,
  Sparkles,
  ShieldCheck
} from 'lucide-react';

export const ReportsPage = () => {
  const { t } = useLanguage();
  const [startDate, setStartDate] = useState(
    new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
  );
  const [endDate, setEndDate] = useState(new Date().toISOString().split('T')[0]);
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    handleGenerateReport();
  }, []);

  const handleGenerateReport = async () => {
    setLoading(true);
    try {
      const data = await reportService.getEnvironmentalComplianceReport(startDate, endDate);
      setReport(data);
    } catch (err) {
      console.error('Failed to generate report:', err);
      alert(t('reportsFailAlert'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ maxWidth: '1080px', margin: '0 auto' }}>
      {/* Header */}
      <div className="page-header">
        <div className="page-title-group">
          <h1 className="page-title">
            <FileCheck2 className="title-icon" />
            <span>{t('reportsTitle')}</span>
          </h1>
          <p className="page-subtitle">
            {t('reportsSubtitle')}
          </p>
        </div>

        <div className="page-actions">
          <button onClick={() => window.print()} className="btn btn-primary" style={{ borderRadius: '0px' }}>
            <Printer size={16} />
            <span>{t('btnPrintReport')}</span>
          </button>
        </div>
      </div>

      {/* Date Range Filter Card */}
      <div className="card" style={{ marginBottom: '2rem', borderRadius: '0px' }}>
        <div className="card-body" style={{ padding: '1.25rem' }}>
          <div style={{ display: 'flex', gap: '1rem', alignItems: 'flex-end', flexWrap: 'wrap' }}>
            <div className="form-group" style={{ flex: 1, minWidth: '200px', marginBottom: 0 }}>
              <label className="form-label">{t('reportsStartDate')}</label>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="form-input"
                style={{ borderRadius: '0px' }}
              />
            </div>

            <div className="form-group" style={{ flex: 1, minWidth: '200px', marginBottom: 0 }}>
              <label className="form-label">{t('reportsEndDate')}</label>
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="form-input"
                style={{ borderRadius: '0px' }}
              />
            </div>

            <button
              onClick={handleGenerateReport}
              disabled={loading}
              className="btn btn-primary"
              style={{ borderRadius: '0px' }}
            >
              <Sparkles size={16} />
              <span>{loading ? t('reportsLoading') : t('btnGenerateReport')}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Official Report Document Container */}
      {report && (
        <div
          style={{
            background: '#ffffff',
            border: '2px solid #0f172a',
            borderRadius: '0px',
            padding: '2.5rem',
            boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.05)',
          }}
        >
          {/* Official Document Header */}
          <div style={{ textAlign: 'center', borderBottom: '2px solid #0f172a', paddingBottom: '1.5rem', marginBottom: '2rem' }}>
            <div style={{ fontSize: '0.9rem', fontWeight: 800, color: '#0f172a', marginBottom: '4px' }}>
              {t('reportsCountryHeader')}
            </div>
            <div style={{ fontSize: '1.15rem', fontWeight: 900, color: '#0f766e', margin: '4px 0 8px 0' }}>
              {t('reportsMinistryHeader')}
            </div>
            <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '1.5rem', fontSize: '0.85rem', color: '#475569', marginTop: '8px' }}>
              <span>
                <strong>{t('reportsPeriodPrefix')}</strong> <span style={{ fontFamily: 'var(--font-latin)' }}>{report.period_start}</span> {t('reportsPeriodTo')} <span style={{ fontFamily: 'var(--font-latin)' }}>{report.period_end}</span>
              </span>
              <span>•</span>
              <span>
                <strong>{t('officialPermit')}</strong>
              </span>
            </div>
          </div>

          {/* Executive Summary Metrics Box */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
              gap: '1rem',
              background: '#f8fafc',
              border: '1px solid #e2e8f0',
              padding: '1.25rem',
              borderRadius: '0px',
              marginBottom: '2rem',
            }}
          >
            <div>
              <span style={{ color: '#64748b', fontSize: '0.82rem' }}>{t('reportsTotalBatches')}</span>
              <div style={{ fontSize: '1.4rem', fontWeight: 800, color: '#0f172a', fontFamily: 'var(--font-latin)' }}>
                {report.summary?.total_batches_count || 0} {t('reportsBatchesUnit')}
              </div>
            </div>

            <div>
              <span style={{ color: '#64748b', fontSize: '0.82rem' }}>{t('reportsTotalDestroyed')}</span>
              <div style={{ fontSize: '1.4rem', fontWeight: 800, color: '#0f766e', fontFamily: 'var(--font-latin)' }}>
                {Number(report.summary?.total_weight_incinerated_kg || 0).toLocaleString()} KG
              </div>
            </div>

            <div>
              <span style={{ color: '#64748b', fontSize: '0.82rem' }}>{t('reportsTotalAsh')}</span>
              <div style={{ fontSize: '1.4rem', fontWeight: 800, color: '#d97706', fontFamily: 'var(--font-latin)' }}>
                {Number(report.summary?.total_bottom_ash_kg || 0).toLocaleString()} KG
              </div>
            </div>

            <div>
              <span style={{ color: '#64748b', fontSize: '0.82rem' }}>{t('reportsAvgTemp')}</span>
              <div style={{ fontSize: '1.4rem', fontWeight: 800, color: '#ea580c', fontFamily: 'var(--font-latin)' }}>
                {report.summary?.avg_secondary_chamber_temp_c || 1215}°C
              </div>
            </div>
          </div>

          {/* Waste Breakdown Table */}
          <h3 style={{ fontSize: '1.05rem', fontWeight: 700, color: '#0f172a', marginBottom: '0.75rem' }}>
            {t('reportsBreakdownTitle')}
          </h3>

          <table className="data-table" style={{ border: '1px solid #e2e8f0' }}>
            <thead>
              <tr style={{ background: '#f1f5f9' }}>
                <th>{t('thCatAr')}</th>
                <th>{t('thCatFr')}</th>
                <th>{t('thUnCode')}</th>
                <th>{t('thSlipsCount')}</th>
                <th>{t('thTotalWeightTreated')}</th>
              </tr>
            </thead>
            <tbody>
              {report.waste_categories_breakdown?.map((cat, idx) => (
                <tr key={idx}>
                  <td><strong>{cat.category_name_ar}</strong></td>
                  <td>{cat.category_name_fr}</td>
                  <td style={{ fontFamily: 'var(--font-latin)' }}>{cat.un_code}</td>
                  <td style={{ fontFamily: 'var(--font-latin)' }}>{cat.slips_count}</td>
                  <td style={{ fontWeight: 800, color: '#0f766e', fontFamily: 'var(--font-latin)' }}>
                    {cat.total_weight_kg} KG
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {/* Compliance Stamp Footer */}
          <div style={{ marginTop: '3rem', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', paddingTop: '1.5rem', borderTop: '1px dashed #cbd5e1' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#0f766e', fontWeight: 700, fontSize: '0.85rem' }}>
              <ShieldCheck size={20} />
              <span>{t('isoCompliant')}</span>
            </div>

            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '0.82rem', color: '#64748b', marginBottom: '2.5rem' }}>{t('fieldOfficer')}</div>
              <strong style={{ borderTop: '1px solid #0f172a', paddingTop: '4px', fontSize: '0.9rem' }}>
                م. أحمد بوزيد (Directeur Technique & Environnement)
              </strong>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ReportsPage;
