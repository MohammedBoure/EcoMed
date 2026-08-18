/**
 * frontend/src/pages/client/ClientNewPickupPage.jsx
 * --------------------------------------------------
 * نموذج تقديم طلب جمع نفايات طبية جديد من قبل المنشأة الصحية المتعاقدة.
 */

import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { pickupService } from '../../services/pickupService';
import { useAuth } from '../../context/AuthContext';

export const ClientNewPickupPage = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    waste_type_id: 1,
    estimated_weight_kg: 20,
    estimated_containers_count: 2,
    packaging_type: 'YELLOW_BOX',
    preferred_pickup_date: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    urgency: 'NORMAL',
    notes: '',
  });

  const [loading, setLoading] = useState(false);
  const [successMsg, setSuccessMsg] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await pickupService.createPickup({
        client_id: user?.client_id || 1,
        waste_type_id: Number(formData.waste_type_id),
        estimated_weight_kg: Number(formData.estimated_weight_kg),
        estimated_containers_count: Number(formData.estimated_containers_count),
        packaging_type: formData.packaging_type,
        preferred_pickup_date: formData.preferred_pickup_date,
        urgency: formData.urgency,
        notes: formData.notes,
      });

      setSuccessMsg('تم إرسال طلب الجمع بنجاح! سيتم إسناد شاحنة الجمع وإشعاركم بالموعد.');
      setTimeout(() => {
        navigate('/client/portal');
      }, 2000);
    } catch (err) {
      alert(err.response?.data?.detail || 'فشل إرسال طلب الجمع');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ maxWidth: '650px', margin: '0 auto', background: '#ffffff', padding: '2rem', borderRadius: '12px', boxShadow: '0 2px 4px rgba(0,0,0,0.05)' }}>
      <h2 style={{ color: '#0f5132', marginTop: 0 }}>➕ طلب جمع نفايات طبية عاجل أو مجدول</h2>
      <p style={{ color: '#64748b', marginBottom: '1.5rem' }}>
        املأ بيانات الحاويات التقديرية وسيتم توجيه شاحنة الجمع المجهزة لعيادتكم / مخبركم.
      </p>

      {successMsg && (
        <div style={{ background: '#dcfce7', color: '#166534', padding: '1rem', borderRadius: '8px', marginBottom: '1.5rem' }}>
          ✅ {successMsg}
        </div>
      )}

      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.2rem' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
          <div>
            <label style={{ display: 'block', fontWeight: 'bold', marginBottom: '4px' }}>صنف النفايات المطلوب جمعها *</label>
            <select
              value={formData.waste_type_id}
              onChange={(e) => setFormData({ ...formData, waste_type_id: e.target.value })}
              style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1' }}
            >
              <option value="1">نفايات حادة (إبر ومشارط - DASRI Sharps)</option>
              <option value="2">نفايات علاجية ومعدية (أكياس صفراء)</option>
              <option value="3">أدوية ومستحضرات منتهية الصلاحية</option>
              <option value="4">كواشف كيميائية ومخبرية</option>
            </select>
          </div>

          <div>
            <label style={{ display: 'block', fontWeight: 'bold', marginBottom: '4px' }}>نوع التغليف والحاويات *</label>
            <select
              value={formData.packaging_type}
              onChange={(e) => setFormData({ ...formData, packaging_type: e.target.value })}
              style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1' }}
            >
              <option value="YELLOW_BOX">علب صفراء صلبة (Boîtes Jaunes)</option>
              <option value="SPECIAL_BAG">أكياس صفراء مخصصة (Sacs)</option>
              <option value="SAFETY_BOX_SHARPS">حاويات أمان الإبر (Safety Boxes)</option>
              <option value="DRUM">براميل محكمة الإغلاق (Fûts)</option>
            </select>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
          <div>
            <label style={{ display: 'block', fontWeight: 'bold', marginBottom: '4px' }}>الوزن التقديري (كغ) *</label>
            <input
              type="number"
              min="1"
              required
              value={formData.estimated_weight_kg}
              onChange={(e) => setFormData({ ...formData, estimated_weight_kg: e.target.value })}
              style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1' }}
            />
          </div>

          <div>
            <label style={{ display: 'block', fontWeight: 'bold', marginBottom: '4px' }}>عدد الحاويات / الأكياس *</label>
            <input
              type="number"
              min="1"
              required
              value={formData.estimated_containers_count}
              onChange={(e) => setFormData({ ...formData, estimated_containers_count: e.target.value })}
              style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1' }}
            />
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
          <div>
            <label style={{ display: 'block', fontWeight: 'bold', marginBottom: '4px' }}>تاريخ الموعد المفضل *</label>
            <input
              type="date"
              required
              value={formData.preferred_pickup_date}
              onChange={(e) => setFormData({ ...formData, preferred_pickup_date: e.target.value })}
              style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1' }}
            />
          </div>

          <div>
            <label style={{ display: 'block', fontWeight: 'bold', marginBottom: '4px' }}>مستوى الأولوية والاستعجال *</label>
            <select
              value={formData.urgency}
              onChange={(e) => setFormData({ ...formData, urgency: e.target.value })}
              style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1' }}
            >
              <option value="NORMAL">عادي (خلال 24-48 ساعة)</option>
              <option value="URGENT">مستعجل (خلال 24 ساعة)</option>
              <option value="CRITICAL">طارئ للغاية (امتلاء الحاويات - نفس اليوم)</option>
            </select>
          </div>
        </div>

        <div>
          <label style={{ display: 'block', fontWeight: 'bold', marginBottom: '4px' }}>ملاحظات أو توجيهات لمندوب الجمع</label>
          <textarea
            rows={3}
            placeholder="مثال: الحاويات موجودة في الطابق الأرضي، الاتصال عند الوصول..."
            value={formData.notes}
            onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
            style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1' }}
          />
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
            marginTop: '0.5rem',
          }}
        >
          {loading ? 'جاري الإرسال...' : 'إرسال طلب الجمع الآن 🚀'}
        </button>
      </form>
    </div>
  );
};

export default ClientNewPickupPage;
