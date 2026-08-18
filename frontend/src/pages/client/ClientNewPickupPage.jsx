/**
 * frontend/src/pages/client/ClientNewPickupPage.jsx
 * --------------------------------------------------
 * نموذج تقديم طلب جمع نفايات طبية جديد من قبل المنشأة الصحية المتعاقدة.
 */

import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { pickupService } from '../../services/pickupService';
import { useAuth } from '../../context/AuthContext';
import {
  PlusCircle,
  Truck,
  Calendar,
  Scale,
  Send,
  CheckCircle2,
  AlertCircle,
  Building2,
  Package
} from 'lucide-react';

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

      setSuccessMsg('تم إرسال طلب الجمع بنجاح! سيتم إسناد شاحنة الجمع وإشعاركم بالموعد المحدد.');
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
    <div style={{ maxWidth: '720px', margin: '0 auto' }}>
      <div className="card">
        <div className="card-header">
          <div className="card-header-title">
            <PlusCircle size={20} color="#0f766e" />
            <span>طلب جمع نفايات طبية جديد (مجدول أو مستعجل)</span>
          </div>
        </div>

        <div className="card-body">
          <p style={{ color: '#64748b', fontSize: '0.92rem', marginBottom: '1.5rem' }}>
            حدد حجم الحاويات التقريبي وتاريخ الموعد المفضل وسيتم توجيه شاحنة الجمع المخصصة لمنشأتكم.
          </p>

          {successMsg && (
            <div className="alert-box alert-success" style={{ marginBottom: '1.5rem' }}>
              <CheckCircle2 className="alert-icon" />
              <div>{successMsg}</div>
            </div>
          )}

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            <div className="form-grid-2">
              <div className="form-group">
                <label className="form-label required">صنف النفايات المطلوب جمعها</label>
                <select
                  value={formData.waste_type_id}
                  onChange={(e) => setFormData({ ...formData, waste_type_id: e.target.value })}
                  className="form-select"
                >
                  <option value="1">نفايات حادة (إبر ومشارط - DASRI Sharps)</option>
                  <option value="2">نفايات علاجية ومعدية (أكياس صفراء)</option>
                  <option value="3">أدوية ومستحضرات منتهية الصلاحية</option>
                  <option value="4">كواشف كيميائية ومخبرية</option>
                </select>
              </div>

              <div className="form-group">
                <label className="form-label required">نوع التغليف والحاويات</label>
                <select
                  value={formData.packaging_type}
                  onChange={(e) => setFormData({ ...formData, packaging_type: e.target.value })}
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
                <label className="form-label required">الوزن التقديري (كغ)</label>
                <input
                  type="number"
                  min="1"
                  required
                  value={formData.estimated_weight_kg}
                  onChange={(e) => setFormData({ ...formData, estimated_weight_kg: e.target.value })}
                  className="form-input"
                />
              </div>

              <div className="form-group">
                <label className="form-label required">عدد الحاويات / الأكياس</label>
                <input
                  type="number"
                  min="1"
                  required
                  value={formData.estimated_containers_count}
                  onChange={(e) => setFormData({ ...formData, estimated_containers_count: e.target.value })}
                  className="form-input"
                />
              </div>
            </div>

            <div className="form-grid-2">
              <div className="form-group">
                <label className="form-label required">تاريخ الموعد المفضل</label>
                <input
                  type="date"
                  required
                  value={formData.preferred_pickup_date}
                  onChange={(e) => setFormData({ ...formData, preferred_pickup_date: e.target.value })}
                  className="form-input"
                />
              </div>

              <div className="form-group">
                <label className="form-label required">مستوى الأولوية والاستعجال</label>
                <select
                  value={formData.urgency}
                  onChange={(e) => setFormData({ ...formData, urgency: e.target.value })}
                  className="form-select"
                >
                  <option value="NORMAL">عادي (خلال 24-48 ساعة)</option>
                  <option value="URGENT">مستعجل (خلال 24 ساعة)</option>
                  <option value="CRITICAL">طارئ جداً (حاويات ممتلئة - نفس اليوم)</option>
                </select>
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">ملاحظات توجيهية للسائق</label>
              <textarea
                rows="3"
                placeholder="مكان تواجد الحاويات، رقم هاتف الممرض المسؤول، أو طلب أكياس جديدة..."
                value={formData.notes}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                className="form-input"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn btn-primary btn-lg"
              style={{ marginTop: '0.5rem' }}
            >
              <Send size={18} />
              <span>{loading ? 'جاري الإرسال...' : 'إرسال طلب الجمع'}</span>
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default ClientNewPickupPage;
