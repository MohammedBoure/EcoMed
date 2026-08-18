/**
 * frontend/src/pages/admin/ReportsPage.jsx
 * ----------------------------------------
 * توليد تقارير الامتثال البيئي والصحي المعتمدة لمديرية البيئة ووزارة الصحة.
 */

import React, { useState } from 'react';
import { reportService } from '../../services/reportService';
import {
  FileCheck2,
  Printer,
  Calendar,
  Flame,
  Scale,
  Thermometer,
  Activity,
  FileText,
  Building2
} from 'lucide-react';

export const ReportsPage = () => {
  const currentYear = new Date().getFullYear();
  const [startDate, setStartDate] = useState(`${currentYear}-01-01`);
  const [endDate, setEndDate] = useState(`${currentYear}-12-31`);
  const [loading, setLoading] = useState(false);
  const [reportData, setReportData] = useState(null);

  const handleGenerateReport = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const data = await reportService.getEnvironmentalReport(startDate, endDate);
      setReportData(data);
    } catch (err) {
      console.error('Error generating report:', err);
      alert('فشل استخراج التقرير البيئي');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      {/* Header */}
      <div className="page-header">
        <div className="page-title-group">
          <h1 className="page-title">
            <FileCheck2 className="title-icon" />
            <span>تقارير الامتثال الرقابي لمديرية البيئة ووزارة الصحة</span>
          </h1>
          <p className="page-subtitle">
            استخراج التقارير الرسمية للأوزان المعالجة، نواتج الرماد، والرقابة الحرارية (+1200°C)
          </p>
        </div>

        <div className="page-actions">
          <button onClick={() => window.print()} className="btn btn-secondary">
            <Printer size={16} />
            <span>طباعة التقرير الرسمي</span>
          </button>
        </div>
      </div>

      {/* Date Picker Filter Card */}
      <div className="card" style={{ marginBottom: '2rem' }}>
        <div className="card-body">
          <form onSubmit={handleGenerateReport} style={{ display: 'flex', gap: '1.25rem', alignItems: 'flex-end', flexWrap: 'wrap' }}>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label required">تاريخ بداية الفترة</label>
              <input
                type="date"
                required
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="form-input"
              />
            </div>

            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label required">تاريخ نهاية الفترة</label>
              <input
                type="date"
                required
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="form-input"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn btn-primary"
            >
              <FileText size={16} />
              <span>{loading ? 'جاري استخراج البيانات...' : 'توليد التقرير المعتمد'}</span>
            </button>
          </form>
        </div>
      </div>

      {/* Report Display Card */}
      {reportData && (
        <div className="card">
          <div className="card-body" style={{ padding: '2.5rem' }}>
            <div style={{ textAlign: 'center', borderBottom: '2px solid #0f766e', paddingBottom: '1.25rem', marginBottom: '2rem' }}>
              <h3 style={{ margin: '0 0 4px 0', fontSize: '1.2rem', color: '#0f172a', fontWeight: 800 }}>
                الجمهورية الجزائرية الديمقراطية الشعبية
              </h3>
              <h4 style={{ margin: '0 0 6px 0', color: '#475569', fontSize: '1rem' }}>
                مديرية البيئة والطاقات المتجددة - تقرير الأداء والرقابة الدورية لمعالجة النفايات الطبية
              </h4>
              <span className="badge badge-info" style={{ marginTop: '6px' }}>
                الفترة الرقابية: من {reportData.report_period?.start_date} إلى {reportData.report_period?.end_date}
              </span>
            </div>

            {/* Metrics Grid */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1.25rem', marginBottom: '2.5rem' }}>
              <div style={{ background: '#f8fafc', padding: '1.25rem', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: '#64748b', fontSize: '0.85rem', marginBottom: '4px' }}>
                  <Flame size={16} color="#0f766e" />
                  <span>إجمالي دورات الحرق:</span>
                </div>
                <div style={{ fontSize: '1.5rem', fontWeight: 800, color: '#0f172a', fontFamily: 'var(--font-latin)' }}>
                  {reportData.incineration_summary?.total_incineration_batches || 0} <span style={{ fontSize: '0.85rem', fontWeight: 600, color: '#64748b' }}>دورة</span>
                </div>
              </div>

              <div style={{ background: '#f0fdfa', padding: '1.25rem', borderRadius: '8px', border: '1px solid #ccfbf1' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: '#0f766e', fontSize: '0.85rem', marginBottom: '4px' }}>
                  <Scale size={16} />
                  <span>إجمالي النفايات المعالجة:</span>
                </div>
                <div style={{ fontSize: '1.5rem', fontWeight: 800, color: '#0f766e', fontFamily: 'var(--font-latin)' }}>
                  {Number(reportData.incineration_summary?.total_waste_destroyed_kg || 0).toLocaleString()} <span style={{ fontSize: '0.85rem', fontWeight: 600 }}>KG</span>
                </div>
              </div>

              <div style={{ background: '#f8fafc', padding: '1.25rem', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: '#64748b', fontSize: '0.85rem', marginBottom: '4px' }}>
                  <Activity size={16} color="#475569" />
                  <span>إجمالي الرماد المتخلف:</span>
                </div>
                <div style={{ fontSize: '1.5rem', fontWeight: 800, color: '#334155', fontFamily: 'var(--font-latin)' }}>
                  {reportData.incineration_summary?.total_bottom_ash_generated_kg || 0} <span style={{ fontSize: '0.85rem', fontWeight: 600, color: '#64748b' }}>KG</span>
                </div>
              </div>

              <div style={{ background: '#fff7ed', padding: '1.25rem', borderRadius: '8px', border: '1px solid #fed7aa' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: '#ea580c', fontSize: '0.85rem', marginBottom: '4px' }}>
                  <Thermometer size={16} />
                  <span>متوسط الحجرة الثانوية:</span>
                </div>
                <div style={{ fontSize: '1.5rem', fontWeight: 800, color: '#ea580c', fontFamily: 'var(--font-latin)' }}>
                  {Number(reportData.incineration_summary?.avg_secondary_chamber_temp || 1220).toFixed(1)} <span style={{ fontSize: '0.85rem', fontWeight: 600 }}>°C</span>
                </div>
              </div>
            </div>

            {/* Waste Classification Table */}
            <h4 style={{ color: '#0f172a', fontSize: '1rem', fontWeight: 700, marginBottom: '0.85rem' }}>
              تفصيل النفايات المجمعة حسب الصنف وكود الأمم المتحدة (UN Code):
            </h4>
            <table className="data-table">
              <thead>
                <tr>
                  <th>الصنف باللغة العربية</th>
                  <th>الصنف باللغة الفرنسية</th>
                  <th>كود الأمم المتحدة</th>
                  <th>عدد استمارات الـ BSD</th>
                  <th>الوزن الإجمالي المعالج</th>
                </tr>
              </thead>
              <tbody>
                {reportData.waste_categories?.map((cat, idx) => (
                  <tr key={idx}>
                    <td className="cell-primary">{cat.name_ar}</td>
                    <td>{cat.name_fr}</td>
                    <td>
                      <code style={{ background: '#f1f5f9', padding: '2px 6px', borderRadius: '4px', color: '#0f766e', fontWeight: 600 }}>
                        {cat.un_code || 'UN 3291'}
                      </code>
                    </td>
                    <td>{cat.slips_count}</td>
                    <td style={{ fontWeight: 800, color: '#0f766e', fontFamily: 'var(--font-latin)' }}>
                      {Number(cat.total_weight_kg).toLocaleString()} KG
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default ReportsPage;
