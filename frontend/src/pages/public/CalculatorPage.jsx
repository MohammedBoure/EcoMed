/**
 * frontend/src/pages/public/CalculatorPage.jsx
 * --------------------------------------------
 * حاسبة التكاليف التقديرية السريعة للعملاء الجدد (عيادات، مخابر، صيدليات).
 */

import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { publicService } from '../../services/publicService';
import {
  Calculator,
  Zap,
  BarChart3,
  FileSignature,
  Building2,
  Scale,
  CheckCircle2,
  Sparkles
} from 'lucide-react';

export const CalculatorPage = () => {
  const [facilityType, setFacilityType] = useState('CLINIC');
  const [monthlyKg, setMonthlyKg] = useState(35);
  const [wasteTypes, setWasteTypes] = useState(['DASRI_INFECTIOUS', 'DASRI_SHARPS']);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);

  const handleCalculate = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const data = await publicService.calculateEstimate(facilityType, Number(monthlyKg), wasteTypes);
      setResult(data);
    } catch (err) {
      console.error('Calculation error:', err);
    } finally {
      setLoading(false);
    }
  };

  const toggleWasteType = (type) => {
    if (wasteTypes.includes(type)) {
      setWasteTypes(wasteTypes.filter((t) => t !== type));
    } else {
      setWasteTypes([...wasteTypes, type]);
    }
  };

  return (
    <div style={{ maxWidth: '840px', margin: '0 auto' }}>
      <div className="card">
        <div className="card-header">
          <div className="card-header-title">
            <Calculator size={20} color="#0f766e" />
            <span>حاسبة التكاليف التقديرية لمعالجة وحرق النفايات الطبية</span>
          </div>
        </div>

        <div className="card-body">
          <p style={{ color: '#64748b', fontSize: '0.92rem', marginBottom: '1.5rem' }}>
            احسب التكلفة التقديرية الشهرية والسنوية لخدمات الجمع والحرق المعتمدة وفق حجم منشأتك الصحية ونوع النشاط الطبي.
          </p>

          <form onSubmit={handleCalculate} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            <div className="form-group">
              <label className="form-label">
                <Building2 size={16} color="#0f766e" />
                <span>نوع المنشأة أو المركز الصحي:</span>
              </label>
              <select
                value={facilityType}
                onChange={(e) => setFacilityType(e.target.value)}
                className="form-select"
              >
                <option value="CLINIC">عيادة خاصة / مركز صحي (Clinique Médicale)</option>
                <option value="LABORATORY">مخبر تحاليل طبية (Laboratoire d'Analyses)</option>
                <option value="PHARMACY">صيدلية (Officine Pharmaceutique - أدوية منتهية الصلاحية)</option>
                <option value="HOSPITAL">مستشفى / مؤسسة استشفائية كبرى (Hôpital)</option>
                <option value="DENTAL_OFFICE">عيادة طب وجراحة الأسنان (Cabinet Dentaire)</option>
              </select>
            </div>

            <div className="form-group">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.4rem' }}>
                <label className="form-label" style={{ marginBottom: 0 }}>
                  <Scale size={16} color="#0f766e" />
                  <span>الوزن التقديري الشهري المتولد:</span>
                </label>
                <strong style={{ color: '#0f766e', fontSize: '1.1rem', fontFamily: 'var(--font-latin)' }}>
                  {monthlyKg} KG
                </strong>
              </div>
              <input
                type="range"
                min="5"
                max="500"
                step="5"
                value={monthlyKg}
                onChange={(e) => setMonthlyKg(e.target.value)}
                style={{ width: '100%', accentColor: '#0f766e' }}
              />
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', color: '#94a3b8', marginTop: '4px' }}>
                <span>5 كغ (عيادة صغيرة)</span>
                <span>250 كغ (مخبر متوسط)</span>
                <span>500 كغ (مستشفى / مصحة)</span>
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">أصناف النفايات المتولدة:</label>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '0.75rem', marginTop: '0.25rem' }}>
                <label
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.65rem',
                    padding: '0.75rem 1rem',
                    backgroundColor: wasteTypes.includes('DASRI_INFECTIOUS') ? '#f0fdfa' : '#f8fafc',
                    border: `1px solid ${wasteTypes.includes('DASRI_INFECTIOUS') ? '#14b8a6' : '#e2e8f0'}`,
                    borderRadius: '8px',
                    cursor: 'pointer',
                    fontSize: '0.88rem',
                  }}
                >
                  <input
                    type="checkbox"
                    checked={wasteTypes.includes('DASRI_INFECTIOUS')}
                    onChange={() => toggleWasteType('DASRI_INFECTIOUS')}
                    style={{ accentColor: '#0f766e' }}
                  />
                  <span>نفايات معدية وعلاجية (أكياس صفراء)</span>
                </label>

                <label
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.65rem',
                    padding: '0.75rem 1rem',
                    backgroundColor: wasteTypes.includes('DASRI_SHARPS') ? '#f0fdfa' : '#f8fafc',
                    border: `1px solid ${wasteTypes.includes('DASRI_SHARPS') ? '#14b8a6' : '#e2e8f0'}`,
                    borderRadius: '8px',
                    cursor: 'pointer',
                    fontSize: '0.88rem',
                  }}
                >
                  <input
                    type="checkbox"
                    checked={wasteTypes.includes('DASRI_SHARPS')}
                    onChange={() => toggleWasteType('DASRI_SHARPS')}
                    style={{ accentColor: '#0f766e' }}
                  />
                  <span>نفايات حادة (إبر ومشارط)</span>
                </label>

                <label
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.65rem',
                    padding: '0.75rem 1rem',
                    backgroundColor: wasteTypes.includes('EXPIRED_PHARMA') ? '#f0fdfa' : '#f8fafc',
                    border: `1px solid ${wasteTypes.includes('EXPIRED_PHARMA') ? '#14b8a6' : '#e2e8f0'}`,
                    borderRadius: '8px',
                    cursor: 'pointer',
                    fontSize: '0.88rem',
                  }}
                >
                  <input
                    type="checkbox"
                    checked={wasteTypes.includes('EXPIRED_PHARMA')}
                    onChange={() => toggleWasteType('EXPIRED_PHARMA')}
                    style={{ accentColor: '#0f766e' }}
                  />
                  <span>أدوية ومستحضرات منتهية الصلاحية</span>
                </label>

                <label
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.65rem',
                    padding: '0.75rem 1rem',
                    backgroundColor: wasteTypes.includes('LAB_CHEMICAL') ? '#f0fdfa' : '#f8fafc',
                    border: `1px solid ${wasteTypes.includes('LAB_CHEMICAL') ? '#14b8a6' : '#e2e8f0'}`,
                    borderRadius: '8px',
                    cursor: 'pointer',
                    fontSize: '0.88rem',
                  }}
                >
                  <input
                    type="checkbox"
                    checked={wasteTypes.includes('LAB_CHEMICAL')}
                    onChange={() => toggleWasteType('LAB_CHEMICAL')}
                    style={{ accentColor: '#0f766e' }}
                  />
                  <span>كواشف كيميائية ومخبرية</span>
                </label>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn btn-primary btn-lg"
              style={{ marginTop: '0.5rem' }}
            >
              <Zap size={18} />
              <span>{loading ? 'جاري الحساب الفوري...' : 'حساب التكلفة التقديرية'}</span>
            </button>
          </form>

          {/* Result Display Card */}
          {result && (
            <div
              style={{
                marginTop: '2rem',
                padding: '1.75rem',
                background: '#f0fdfa',
                borderRadius: '12px',
                border: '1px solid #99f6e4',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.25rem' }}>
                <Sparkles size={20} color="#0f766e" />
                <h3 style={{ margin: 0, color: '#0f766e', fontSize: '1.15rem' }}>نتيجة التقدير المالي المعتمد</h3>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1.25rem' }}>
                <div style={{ background: '#ffffff', padding: '1rem 1.25rem', borderRadius: '8px', border: '1px solid #ccfbf1' }}>
                  <span style={{ color: '#64748b', fontSize: '0.82rem' }}>السعر المرجعي للكيلوغرام:</span>
                  <div style={{ fontSize: '1.35rem', fontWeight: 800, color: '#0f172a', marginTop: '4px', fontFamily: 'var(--font-latin)' }}>
                    {result.recommended_rate_per_kg} <span style={{ fontSize: '0.85rem', fontWeight: 600, color: '#64748b' }}>دج / كغ</span>
                  </div>
                </div>

                <div style={{ background: '#ffffff', padding: '1rem 1.25rem', borderRadius: '8px', border: '1px solid #ccfbf1' }}>
                  <span style={{ color: '#64748b', fontSize: '0.82rem' }}>التكلفة التقديرية الشهرية:</span>
                  <div style={{ fontSize: '1.35rem', fontWeight: 800, color: '#0f766e', marginTop: '4px', fontFamily: 'var(--font-latin)' }}>
                    {result.estimated_monthly_cost_dzd?.toLocaleString()} <span style={{ fontSize: '0.85rem', fontWeight: 600, color: '#64748b' }}>دج</span>
                  </div>
                </div>

                <div style={{ background: '#ffffff', padding: '1rem 1.25rem', borderRadius: '8px', border: '1px solid #fed7aa' }}>
                  <span style={{ color: '#9a3412', fontSize: '0.82rem', fontWeight: 600 }}>عرض الاتفاقية السنوية (خصم 10%):</span>
                  <div style={{ fontSize: '1.35rem', fontWeight: 800, color: '#d97706', marginTop: '4px', fontFamily: 'var(--font-latin)' }}>
                    {result.estimated_annual_cost_dzd?.toLocaleString()} <span style={{ fontSize: '0.85rem', fontWeight: 600, color: '#9a3412' }}>دج / سنوياً</span>
                  </div>
                </div>
              </div>

              <div style={{ marginTop: '1.5rem', textAlign: 'center' }}>
                <Link
                  to="/request-quote"
                  className="btn btn-primary btn-lg"
                >
                  <FileSignature size={18} />
                  <span>طلب إبرام اتفاقية رسمية بهذا التقدير</span>
                </Link>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default CalculatorPage;

