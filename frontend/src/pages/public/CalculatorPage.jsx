/**
 * frontend/src/pages/public/CalculatorPage.jsx
 * --------------------------------------------
 * حاسبة التكاليف التقديرية السريعة للعملاء الجدد (عيادات، مخابر، صيدليات).
 */

import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { publicService } from '../../services/publicService';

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
    <div style={{ maxWidth: '800px', margin: '0 auto', background: '#ffffff', padding: '2rem', borderRadius: '12px', boxShadow: '0 2px 4px rgba(0,0,0,0.05)' }}>
      <h2 style={{ color: '#0f5132', marginTop: 0 }}>🧮 حاسبة التكاليف التقديرية لمعالجة وحرق النفايات الطبية</h2>
      <p style={{ color: '#64748b' }}>
        احسب التكلفة التقديرية الشهرية والسنوية لخدمات الجمع والحرق المعتمدة وفق حجم منشأتك الصحية.
      </p>

      <form onSubmit={handleCalculate} style={{ display: 'flex', flexDirection: 'column', gap: '1.2rem', marginTop: '1.5rem' }}>
        <div>
          <label style={{ display: 'block', fontWeight: 'bold', marginBottom: '6px' }}>نوع المنشأة الصحية:</label>
          <select
            value={facilityType}
            onChange={(e) => setFacilityType(e.target.value)}
            style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1' }}
          >
            <option value="CLINIC">عيادة خاصة / مركز صحي (Clinique Médicale)</option>
            <option value="LABORATORY">مخبر تحاليل طبية (Laboratoire d'Analyses)</option>
            <option value="PHARMACY">صيدلية (Officine Pharmaceutique - أدوية منتهية الصلاحية)</option>
            <option value="HOSPITAL">مستشفى / مؤسسة استشفائية كبرى (Hôpital)</option>
            <option value="DENTAL_OFFICE">عيادة طب وجراحة الأسنان (Cabinet Dentaire)</option>
          </select>
        </div>

        <div>
          <label style={{ display: 'block', fontWeight: 'bold', marginBottom: '6px' }}>
            الوزن التقديري الشهري المتولد (بالكيلوغرام): <strong>{monthlyKg} KG</strong>
          </label>
          <input
            type="range"
            min="5"
            max="500"
            step="5"
            value={monthlyKg}
            onChange={(e) => setMonthlyKg(e.target.value)}
            style={{ width: '100%' }}
          />
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', color: '#64748b' }}>
            <span>5 كغ</span>
            <span>250 كغ</span>
            <span>500 كغ</span>
          </div>
        </div>

        <div>
          <label style={{ display: 'block', fontWeight: 'bold', marginBottom: '6px' }}>أنواع النفايات المتولدة:</label>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <input
                type="checkbox"
                checked={wasteTypes.includes('DASRI_INFECTIOUS')}
                onChange={() => toggleWasteType('DASRI_INFECTIOUS')}
              />
              نفايات معدية وعلاجية (أكياس صفراء)
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <input
                type="checkbox"
                checked={wasteTypes.includes('DASRI_SHARPS')}
                onChange={() => toggleWasteType('DASRI_SHARPS')}
              />
              نفايات حادة (إبر ومشارط)
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <input
                type="checkbox"
                checked={wasteTypes.includes('EXPIRED_PHARMA')}
                onChange={() => toggleWasteType('EXPIRED_PHARMA')}
              />
              أدوية منتهية الصلاحية
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <input
                type="checkbox"
                checked={wasteTypes.includes('LAB_CHEMICAL')}
                onChange={() => toggleWasteType('LAB_CHEMICAL')}
              />
              كواشف كيميائية ومخبرية
            </label>
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          style={{
            backgroundColor: '#0f5132',
            color: '#ffffff',
            padding: '12px',
            borderRadius: '8px',
            border: 'none',
            fontWeight: 'bold',
            fontSize: '1rem',
            cursor: 'pointer',
          }}
        >
          {loading ? 'جاري الحساب...' : 'احسب التكلفة التقديرية ⚡'}
        </button>
      </form>

      {/* Result Display */}
      {result && (
        <div style={{ marginTop: '2rem', padding: '1.5rem', background: '#ecfdf5', borderRadius: '8px', border: '1px solid #10b981' }}>
          <h3 style={{ color: '#065f46', marginTop: 0 }}>📊 نتيجة التقدير المالي</h3>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div>
              <p style={{ margin: '4px 0', color: '#047857' }}>السعر المرجعي للكيلوغرام:</p>
              <strong style={{ fontSize: '1.2rem' }}>{result.recommended_rate_per_kg} دج / كغ</strong>
            </div>
            <div>
              <p style={{ margin: '4px 0', color: '#047857' }}>التكلفة التقديرية الشهرية:</p>
              <strong style={{ fontSize: '1.3rem', color: '#0f5132' }}>{result.estimated_monthly_cost_dzd?.toLocaleString()} دج</strong>
            </div>
            <div>
              <p style={{ margin: '4px 0', color: '#047857' }}>عرض الاتفاقية السنوية (خصم 10%):</p>
              <strong style={{ fontSize: '1.3rem', color: '#b45309' }}>{result.estimated_annual_cost_dzd?.toLocaleString()} دج / سنوياً</strong>
            </div>
          </div>

          <div style={{ marginTop: '1.5rem', textAlign: 'center' }}>
            <Link
              to="/request-quote"
              style={{
                display: 'inline-block',
                backgroundColor: '#0f5132',
                color: '#ffffff',
                padding: '10px 20px',
                borderRadius: '6px',
                textDecoration: 'none',
                fontWeight: 'bold',
              }}
            >
              طلب إبرام اتفاقية رسمية بهذا التقدير ✍️
            </Link>
          </div>
        </div>
      )}
    </div>
  );
};

export default CalculatorPage;
