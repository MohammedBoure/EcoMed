/**
 * frontend/src/pages/public/RequestQuotePage.jsx
 * ----------------------------------------------
 * نموذج طلب تسعيرة سريعة وإبرام اتفاقية معالجة جديدة (Devis en ligne).
 */

import React, { useState } from 'react';
import { publicService } from '../../services/publicService';

export const RequestQuotePage = () => {
  const [formData, setFormData] = useState({
    facility_name: '',
    contact_person: '',
    phone: '',
    email: '',
    facility_type: 'CLINIC',
    city: 'Jijel',
    estimated_monthly_kg: 30,
    waste_types_selected: ['DASRI_INFECTIOUS'],
  });
  const [loading, setLoading] = useState(false);
  const [successMsg, setSuccessMsg] = useState(null);
  const [errorMsg, setErrorMsg] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setSuccessMsg(null);
    setErrorMsg(null);

    try {
      const res = await publicService.requestQuote({
        ...formData,
        estimated_monthly_kg: Number(formData.estimated_monthly_kg),
      });
      setSuccessMsg('تم استلام طلبك بنجاح! سيتصل بكم فريقنا اللوجستي لتقديم عرض التسعيرة وإتمام العقد.');
      setFormData({
        facility_name: '',
        contact_person: '',
        phone: '',
        email: '',
        facility_type: 'CLINIC',
        city: 'Jijel',
        estimated_monthly_kg: 30,
        waste_types_selected: ['DASRI_INFECTIOUS'],
      });
    } catch (err) {
      setErrorMsg(err.response?.data?.detail || 'حدث خطأ أثناء إرسال الطلب، يرجى المحاولة مرة أخرى.');
    } finally {
      setLoading(false);
    }
  };

  const toggleWaste = (type) => {
    const current = formData.waste_types_selected;
    if (current.includes(type)) {
      setFormData({ ...formData, waste_types_selected: current.filter((t) => t !== type) });
    } else {
      setFormData({ ...formData, waste_types_selected: [...current, type] });
    }
  };

  return (
    <div style={{ maxWidth: '700px', margin: '0 auto', background: '#ffffff', padding: '2rem', borderRadius: '12px', boxShadow: '0 2px 4px rgba(0,0,0,0.05)' }}>
      <h2 style={{ color: '#0f5132', marginTop: 0 }}>📝 طلب تسعيرة وإبرام اتفاقية معالجة (Devis en ligne)</h2>
      <p style={{ color: '#64748b' }}>
        أدخل بيانات منشأتك الصحية وسيقوم فريقنا بإعداد مسودة الاتفاقية السنوية وشهادات المطابقة القانونية.
      </p>

      {successMsg && (
        <div style={{ background: '#dcfce7', color: '#166534', padding: '1rem', borderRadius: '8px', marginBottom: '1rem' }}>
          ✅ {successMsg}
        </div>
      )}
      {errorMsg && (
        <div style={{ background: '#fee2e2', color: '#991b1b', padding: '1rem', borderRadius: '8px', marginBottom: '1rem' }}>
          ❌ {errorMsg}
        </div>
      )}

      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        <div>
          <label style={{ display: 'block', fontWeight: 'bold', marginBottom: '4px' }}>اسم المنشأة الصحية / المخبر / الصيدلية *</label>
          <input
            type="text"
            required
            placeholder="مثال: مخبر الشفاء للتحاليل الطبية"
            value={formData.facility_name}
            onChange={(e) => setFormData({ ...formData, facility_name: e.target.value })}
            style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1' }}
          />
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
          <div>
            <label style={{ display: 'block', fontWeight: 'bold', marginBottom: '4px' }}>نوع المنشأة *</label>
            <select
              value={formData.facility_type}
              onChange={(e) => setFormData({ ...formData, facility_type: e.target.value })}
              style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1' }}
            >
              <option value="CLINIC">عيادة خاصة</option>
              <option value="LABORATORY">مخبر تحاليل طبية</option>
              <option value="PHARMACY">صيدلية</option>
              <option value="HOSPITAL">مستشفى</option>
              <option value="DENTAL_OFFICE">عيادة أسنان</option>
            </select>
          </div>
          <div>
            <label style={{ display: 'block', fontWeight: 'bold', marginBottom: '4px' }}>البلدية / الولاية *</label>
            <input
              type="text"
              required
              value={formData.city}
              onChange={(e) => setFormData({ ...formData, city: e.target.value })}
              style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1' }}
            />
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
          <div>
            <label style={{ display: 'block', fontWeight: 'bold', marginBottom: '4px' }}>اسم الشخص المسؤول / الطبيب *</label>
            <input
              type="text"
              required
              placeholder="د. أحمد بوقرة"
              value={formData.contact_person}
              onChange={(e) => setFormData({ ...formData, contact_person: e.target.value })}
              style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1' }}
            />
          </div>
          <div>
            <label style={{ display: 'block', fontWeight: 'bold', marginBottom: '4px' }}>رقم الهاتف *</label>
            <input
              type="tel"
              required
              placeholder="0550 00 00 00"
              value={formData.phone}
              onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
              style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1' }}
            />
          </div>
        </div>

        <div>
          <label style={{ display: 'block', fontWeight: 'bold', marginBottom: '4px' }}>البريد الإلكتروني</label>
          <input
            type="email"
            placeholder="contact@lab-example.dz"
            value={formData.email}
            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1' }}
          />
        </div>

        <div>
          <label style={{ display: 'block', fontWeight: 'bold', marginBottom: '4px' }}>الوزن التقديري الشهري (كغ)</label>
          <input
            type="number"
            min="1"
            value={formData.estimated_monthly_kg}
            onChange={(e) => setFormData({ ...formData, estimated_monthly_kg: e.target.value })}
            style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1' }}
          />
        </div>

        <div>
          <label style={{ display: 'block', fontWeight: 'bold', marginBottom: '6px' }}>أصناف النفايات المطلوبة:</label>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <input
                type="checkbox"
                checked={formData.waste_types_selected.includes('DASRI_INFECTIOUS')}
                onChange={() => toggleWaste('DASRI_INFECTIOUS')}
              />
              أكياس صفراء (معدية)
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <input
                type="checkbox"
                checked={formData.waste_types_selected.includes('DASRI_SHARPS')}
                onChange={() => toggleWaste('DASRI_SHARPS')}
              />
              حاويات حادة (إبر)
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <input
                type="checkbox"
                checked={formData.waste_types_selected.includes('EXPIRED_PHARMA')}
                onChange={() => toggleWaste('EXPIRED_PHARMA')}
              />
              أدوية منتهية الصلاحية
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <input
                type="checkbox"
                checked={formData.waste_types_selected.includes('LAB_CHEMICAL')}
                onChange={() => toggleWaste('LAB_CHEMICAL')}
              />
              مواد كيميائية ومخبرية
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
            marginTop: '1rem',
          }}
        >
          {loading ? 'جاري الإرسال...' : 'إرسال طلب التسعيرة 🚀'}
        </button>
      </form>
    </div>
  );
};

export default RequestQuotePage;
