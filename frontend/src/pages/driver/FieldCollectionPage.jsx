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
import {
  PenTool,
  Scale,
  Building2,
  CheckCircle2,
  ArrowRight,
  Truck,
  User,
  Package,
  ShieldCheck,
  Save,
  AlertCircle
} from 'lucide-react';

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
      alert('يرجى أخذ التوقيع الإلكتروني لمسؤول المنشأة الطبية على الشاشة لتوثيق استمارة الـ BSD.');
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
      <div style={{ maxWidth: '600px', margin: '3rem auto' }}>
        <div className="card">
          <div className="card-body" style={{ textAlign: 'center', padding: '3rem 2rem' }}>
            <div
              style={{
                width: '64px',
                height: '64px',
                borderRadius: '50%',
                backgroundColor: '#ecfdf5',
                color: '#059669',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto 1.25rem',
              }}
            >
              <CheckCircle2 size={36} />
            </div>

            <h2 style={{ color: '#0f766e', margin: '0 0 0.5rem 0', fontSize: '1.4rem', fontWeight: 800 }}>
              تم توثيق الاستلام الميداني وإصدار استمارة الـ BSD
            </h2>
            <p style={{ color: '#475569', marginBottom: '2rem', lineHeight: 1.6 }}>
              تم تسجيل الوزن الفعلي المعاير ({certifiedWeight} كغ) وحفظ التوقيع الإلكتروني بنجاح في قاعدة البيانات المركزية.
            </p>

            <button
              onClick={() => navigate('/driver/dashboard')}
              className="btn btn-primary btn-lg"
            >
              <ArrowRight size={18} />
              <span>العودة لمسار الجمع اليومي</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: '720px', margin: '0 auto' }}>
      <div className="card">
        <div className="card-header">
          <div className="card-header-title">
            <PenTool size={20} color="#0f766e" />
            <span>توثيق استلام نفايات طبية ميدانياً (وصل BSD)</span>
          </div>
        </div>

        <div className="card-body">
          {/* Facility Pill */}
          <div
            style={{
              background: '#f8fafc',
              border: '1px solid #e2e8f0',
              borderRadius: '8px',
              padding: '0.85rem 1rem',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: '1.5rem',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Building2 size={18} color="#0f766e" />
              <strong style={{ color: '#0f172a' }}>{facilityName}</strong>
            </div>
            <span className="badge badge-info">طلب رقم #{pickupId}</span>
          </div>

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            {/* Prominent Certified Weight Input */}
            <div className="form-group">
              <label className="form-label required" style={{ fontSize: '1rem', fontWeight: 700, color: '#0f766e' }}>
                <Scale size={18} />
                <span>الوزن المقاس على الميزان المعاير (كغ)</span>
              </label>
              <input
                type="number"
                step="0.1"
                min="0.1"
                required
                placeholder="مثال: 18.5"
                value={certifiedWeight}
                onChange={(e) => setCertifiedWeight(e.target.value)}
                className="form-input"
                style={{
                  fontSize: '1.5rem',
                  fontWeight: 800,
                  textAlign: 'center',
                  padding: '0.75rem',
                  borderColor: '#0f766e',
                  fontFamily: 'var(--font-latin)',
                }}
              />
            </div>

            <div className="form-grid-2">
              <div className="form-group">
                <label className="form-label required">صنف النفايات المستلمة</label>
                <select
                  value={wasteTypeId}
                  onChange={(e) => setWasteTypeId(e.target.value)}
                  className="form-select"
                >
                  <option value="1">نفايات حادة (إبر ومشارط - علب صفراء)</option>
                  <option value="2">نفايات معدية وعلاجية (أكياس صفراء)</option>
                  <option value="3">أدوية ومستحضرات منتهية الصلاحية</option>
                  <option value="4">كواشف كيميائية ومخبرية</option>
                </select>
              </div>

              <div className="form-group">
                <label className="form-label required">نوع التغليف والحاويات</label>
                <select
                  value={packagingType}
                  onChange={(e) => setPackagingType(e.target.value)}
                  className="form-select"
                >
                  <option value="YELLOW_BOX">علب صفراء صلبة (Boîtes Jaunes)</option>
                  <option value="SPECIAL_BAG">أكياس صفراء مخصصة (Sacs)</option>
                  <option value="SAFETY_BOX_SHARPS">حاويات أمان الإبر (Safety Boxes)</option>
                  <option value="DRUM">براميل محكمة الإغلاق (Fûts)</option>
                </select>
              </div>
            </div>

            <div className="form-grid-2">
              <div className="form-group">
                <label className="form-label required">عدد الحاويات / العلب المستلمة</label>
                <input
                  type="number"
                  min="1"
                  required
                  value={containersCount}
                  onChange={(e) => setContainersCount(e.target.value)}
                  className="form-input"
                />
              </div>

              <div className="form-group">
                <label className="form-label required">اسم ممثل المنشأة / الطبيب الحاضر</label>
                <input
                  type="text"
                  required
                  placeholder="مثال: د. كريم بلقاسم"
                  value={clientSupervisorName}
                  onChange={(e) => setClientSupervisorName(e.target.value)}
                  className="form-input"
                />
              </div>
            </div>

            {/* Signature Canvas */}
            <div className="form-group">
              <SignatureCanvas
                label="التوقيع الإلكتروني لمسؤول المنشأة الصحية"
                onSave={(dataUrl) => setClientSignature(dataUrl)}
                onClear={() => setClientSignature(null)}
              />
            </div>

            <div className="form-group">
              <label className="form-label">ملاحظات ميدانية إضافية</label>
              <input
                type="text"
                placeholder="حالة التغليف، التعقيم، أو تسليم أكياس جديدة..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="form-input"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn btn-primary btn-lg"
              style={{ marginTop: '0.5rem' }}
            >
              <Save size={18} />
              <span>{loading ? 'جاري توثيق الاستلام...' : 'حفظ وتوثيق استمارة الـ BSD رسمياً'}</span>
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default FieldCollectionPage;
