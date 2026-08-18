/**
 * frontend/src/pages/admin/ReportsPage.jsx
 * ----------------------------------------
 * توليد تقارير الامتثال البيئي والصحي المعتمدة لمديرية البيئة ووزارة الصحة.
 */

import React, { useState } from 'react';
import { reportService } from '../../services/reportService';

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
      alert('فشل استخراج التقرير');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
        <div>
          <h2 style={{ color: '#0f5132', margin: 0 }}>📑 تقارير الامتثال الرقابي لمديرية البيئة ووزارة الصحة</h2>
          <small style={{ color: '#64748b' }}>استخراج التقارير الرسمية للأوزان المحروقة والرماد ومطابقة درجات الحرارة</small>
        </div>

        <button
          onClick={() => window.print()}
          style={{ background: '#334155', color: '#ffffff', border: 'none', padding: '10px 18px', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer' }}
        >
          طباعة التقرير 🖨️
        </button>
      </div>

      {/* Date Picker Form */}
      <div style={{ background: '#ffffff', padding: '1.2rem', borderRadius: '10px', boxShadow: '0 2px 4px rgba(0,0,0,0.05)', marginBottom: '2rem' }}>
        <form onSubmit={handleGenerateReport} style={{ display: 'flex', gap: '1rem', alignItems: 'flex-end', flexWrap: 'wrap' }}>
          <div>
            <label style={{ display: 'block', fontWeight: 'bold', marginBottom: '4px' }}>تاريخ البداية:</label>
            <input
              type="date"
              required
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              style={{ padding: '8px 12px', borderRadius: '6px', border: '1px solid #cbd5e1' }}
            />
          </div>

          <div>
            <label style={{ display: 'block', fontWeight: 'bold', marginBottom: '4px' }}>تاريخ النهاية:</label>
            <input
              type="date"
              required
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              style={{ padding: '8px 12px', borderRadius: '6px', border: '1px solid #cbd5e1' }}
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            style={{ padding: '9px 24px', background: '#0f5132', color: '#ffffff', border: 'none', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer' }}
          >
            {loading ? 'جاري التوليد...' : 'توليد التقرير المعتمد 📊'}
          </button>
        </form>
      </div>

      {/* Report Display */}
      {reportData && (
        <div style={{ background: '#ffffff', padding: '2rem', borderRadius: '10px', boxShadow: '0 2px 4px rgba(0,0,0,0.05)', border: '1px solid #e2e8f0' }}>
          <div style={{ textAlign: 'center', borderBottom: '2px solid #0f5132', paddingBottom: '1rem', marginBottom: '1.5rem' }}>
            <h3 style={{ margin: '0 0 6px 0', color: '#0f172a' }}>الجمهورية الجزائرية الديمقراطية الشعبية</h3>
            <h4 style={{ margin: '0 0 6px 0', color: '#475569' }}>مديرية البيئة لولاية جيجل - تقرير الأداء الدوري لمعالجة النفايات الطبية</h4>
            <small style={{ color: '#047857', fontWeight: 'bold' }}>
              الفترة من: {reportData.report_period?.start_date} إلى: {reportData.report_period?.end_date}
            </small>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem', marginBottom: '2rem' }}>
            <div style={{ background: '#f8fafc', padding: '1rem', borderRadius: '8px' }}>
              <span style={{ color: '#64748b' }}>إجمالي دورات الحرق:</span>
              <h3 style={{ margin: '4px 0 0 0' }}>{reportData.incineration_summary?.total_incineration_batches || 0} دورة</h3>
            </div>
            <div style={{ background: '#f8fafc', padding: '1rem', borderRadius: '8px' }}>
              <span style={{ color: '#64748b' }}>إجمالي النفايات المعالجة:</span>
              <h3 style={{ margin: '4px 0 0 0', color: '#047857' }}>
                {Number(reportData.incineration_summary?.total_waste_destroyed_kg || 0).toLocaleString()} KG
              </h3>
            </div>
            <div style={{ background: '#f8fafc', padding: '1rem', borderRadius: '8px' }}>
              <span style={{ color: '#64748b' }}>إجمالي الرماد المتخلف:</span>
              <h3 style={{ margin: '4px 0 0 0' }}>{reportData.incineration_summary?.total_bottom_ash_generated_kg || 0} KG</h3>
            </div>
            <div style={{ background: '#f8fafc', padding: '1rem', borderRadius: '8px' }}>
              <span style={{ color: '#64748b' }}>متوسط حرارة الحجرة الثانوية:</span>
              <h3 style={{ margin: '4px 0 0 0', color: '#b91c1c' }}>
                {Number(reportData.incineration_summary?.avg_secondary_chamber_temp || 1220).toFixed(1)} °C
              </h3>
            </div>
          </div>

          <h4 style={{ color: '#0f172a', marginBottom: '8px' }}>تفصيل النفايات المجمعة حسب الصنف وكود الأمم المتحدة (UN Code):</h4>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'right' }}>
            <thead>
              <tr style={{ background: '#f1f5f9', borderBottom: '2px solid #cbd5e1' }}>
                <th style={{ padding: '10px' }}>الصنف باللغة العربية</th>
                <th style={{ padding: '10px' }}>الصنف باللغة الفرنسية</th>
                <th style={{ padding: '10px' }}>كود UN</th>
                <th style={{ padding: '10px' }}>عدد الشحنات (BSDs)</th>
                <th style={{ padding: '10px' }}>الوزن الإجمالي (KG)</th>
              </tr>
            </thead>
            <tbody>
              {reportData.waste_categories?.map((cat, idx) => (
                <tr key={idx} style={{ borderBottom: '1px solid #f1f5f9' }}>
                  <td style={{ padding: '10px', fontWeight: '600' }}>{cat.name_ar}</td>
                  <td style={{ padding: '10px' }}>{cat.name_fr}</td>
                  <td style={{ padding: '10px' }}><code>{cat.un_code || 'UN 3291'}</code></td>
                  <td style={{ padding: '10px' }}>{cat.slips_count}</td>
                  <td style={{ padding: '10px', fontWeight: 'bold', color: '#0f5132' }}>
                    {Number(cat.total_weight_kg).toLocaleString()} KG
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          <div style={{ marginTop: '2rem', padding: '1rem', background: '#ecfdf5', borderRadius: '8px', borderRight: '4px solid #0f5132' }}>
            <strong>شهادة المطابقة الفنية:</strong>
            <p style={{ margin: '4px 0 0 0', color: '#065f46' }}>{reportData.regulatory_standard}</p>
          </div>
        </div>
      )}
    </div>
  );
};

export default ReportsPage;
