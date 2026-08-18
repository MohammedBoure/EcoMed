/**
 * frontend/src/pages/driver/FieldCollectionPage.jsx
 * -------------------------------------------------
 * نموذج تسجيل الاستلام الميداني للنفايات (إدخال الوزن الموزون، التوقيع الرقمي لمسؤول المخبر).
 */

import React, { useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { manifestService } from '../../services/manifestService';
import { useAuth } from '../../context/AuthContext';
import SignatureCanvas from '../../components/common/SignatureCanvas';

export const FieldCollectionPage = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const pickupId = searchParams.get('pickup_id') || '1';
  const clientId = searchParams.get('client_id') || '1';
  const facilityName = searchParams.get('facility') || 'المنشأة الطبية';

  const [certifiedWeight, setCertifiedWeight] = useState('');
  const [containersCount, setContainersCount] = useState('2');
  const [wasteTypeId, setWasteTypeId] = useState('1');
  const [packagingType, setPackagingType] = useState('YELLOW_BOX');
  const [clientSupervisorName, setClientSupervisorName] = useState('');
  const [clientSignature, setClientSignature] = useState(null);
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!clientSignature) {
      alert('يرجى أخذ التوقيع الإلكتروني لمسؤول المنشأة الطبية على الشاشة.');
      return;
    }

    setLoading(true);
    try {
      await manifestService.recordFieldPickup({
        pickup_request_id: Number(pickupId),
        client_id: Number(clientId),
        waste_type_id: Number(wasteTypeId),
        driver_id: user?.id || 1,
        vehicle_id: 1,
        certified_weight_kg: Number(certifiedWeight),
        containers_count: Number(containersCount),
        client_supervisor_name: clientSupervisorName || 'المسؤول الميداني',
        packaging_type: packagingType,
        client_signature_data: clientSignature,
        notes,
      });

      setSuccess(true);
    } catch (err) {
      alert(err.response?.data?.detail || 'فشل توثيق استلام الشحنة');
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div style={{ maxWidth: '600px', margin: '2rem auto', background: '#ffffff', padding: '2rem', borderRadius: '12px', textAlign: 'center', boxShadow: '0 2px 4px rgba(0,0,0,0.05)' }}>
        <span style={{ fontSize: '3rem' }}>✅</span>
        <h2 style={{ color: '#0f5132', margin: '1rem 0 6px 0' }}>تم توثيق الاستلام الميداني وإصدار استمارة الـ BSD</h2>
        <p style={{ color: '#475569', marginBottom: '1.5rem' }}>
          تم تسجيل الوزن الفعلي ({certifiedWeight} كغ) وحفظ التوقيع الإلكتروني بنجاح في قاعدة البيانات المركزية.
        </p>
        <button
          onClick={() => navigate('/driver/dashboard')}
          style={{ background: '#0f5132', color: '#ffffff', padding: '10px 24px', borderRadius: '6px', border: 'none', fontWeight: 'bold', cursor: 'pointer' }}
        >
          العودة لمسار الجمع اليومي 🚚
        </button>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: '650px', margin: '0 auto', background: '#ffffff', padding: '1.8rem', borderRadius: '12px', boxShadow: '0 2px 4px rgba(0,0,0,0.05)' }}>
      <h2 style={{ color: '#0f5132', margin: '0 0 4px 0' }}>✍️ توثيق استلام نفايات طبية ميدانياً (BSD)</h2>
      <p style={{ color: '#64748b', marginBottom: '1.5rem' }}>
        المنشأة: <strong>{facilityName}</strong> (طلب جمع رقم #{pickupId})
      </p>

      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.2rem' }}>
        <div>
          <label style={{ display: 'block', fontWeight: 'bold', marginBottom: '4px' }}>
            الوزن المقاس على الميزان المعاير (كغ) *
          </label>
          <input
            type="number"
            step="0.1"
            min="0.1"
            required
            placeholder="مثال: 18.5"
            value={certifiedWeight}
            onChange={(e) => setCertifiedWeight(e.target.value)}
            style={{ width: '100%', padding: '12px', borderRadius: '6px', border: '2px solid #0f5132', fontSize: '1.2rem', fontWeight: 'bold', textAlign: 'center' }}
          />
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
          <div>
            <label style={{ display: 'block', fontWeight: 'bold', marginBottom: '4px' }}>نوع النفايات *</label>
            <select
              value={wasteTypeId}
              onChange={(e) => setWasteTypeId(e.target.value)}
              style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1' }}
            >
              <option value="1">نفايات حادة (إبر ومشارط - علب صفراء)</option>
              <option value="2">نفايات معدية وعلاجية (أكياس صفراء)</option>
              <option value="3">أدوية ومستحضرات منتهية الصلاحية</option>
              <option value="4">كواشف كيميائية ومخبرية</option>
            </select>
          </div>
          <div>
            <label style={{ display: 'block', fontWeight: 'bold', marginBottom: '4px' }}>نوع التغليف والحاويات</label>
            <select
              value={packagingType}
              onChange={(e) => setPackagingType(e.target.value)}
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
            <label style={{ display: 'block', fontWeight: 'bold', marginBottom: '4px' }}>عدد الحاويات / الأكياس *</label>
            <input
              type="number"
              min="1"
              required
              value={containersCount}
              onChange={(e) => setContainersCount(e.target.value)}
              style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1' }}
            />
          </div>
          <div>
            <label style={{ display: 'block', fontWeight: 'bold', marginBottom: '4px' }}>اسم مسؤول المخبر / العيادة الموقع *</label>
            <input
              type="text"
              required
              placeholder="د. سمير حمداوي"
              value={clientSupervisorName}
              onChange={(e) => setClientSupervisorName(e.target.value)}
              style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1' }}
            />
          </div>
        </div>

        {/* Signature Pad */}
        <div>
          <SignatureCanvas
            label="✍️ توقيع مسؤول المخبر / العيادة على الشاشة:"
            onSave={(dataUrl) => setClientSignature(dataUrl)}
          />
        </div>

        <div>
          <label style={{ display: 'block', fontWeight: 'bold', marginBottom: '4px' }}>ملاحظات ميدانية إضافية</label>
          <input
            type="text"
            placeholder="حالة التغليف محكمة، إلخ..."
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1' }}
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          style={{
            backgroundColor: '#0f5132',
            color: '#ffffff',
            padding: '14px',
            borderRadius: '8px',
            border: 'none',
            fontWeight: 'bold',
            fontSize: '1.1rem',
            cursor: 'pointer',
            marginTop: '1rem',
          }}
        >
          {loading ? 'جاري توثيق الاستلام...' : 'تأكيد الاستلام وإصدار وصل الـ BSD 📱'}
        </button>
      </form>
    </div>
  );
};

export default FieldCollectionPage;
