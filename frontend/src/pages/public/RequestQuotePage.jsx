/**
 * frontend/src/pages/public/RequestQuotePage.jsx
 * ----------------------------------------------
 * نموذج طلب تسعيرة سريعة وإبرام اتفاقية معالجة جديدة (Devis en ligne).
 */

import React, { useState } from 'react';
import { publicService } from '../../services/publicService';
import {
  FileText,
  Send,
  CheckCircle2,
  AlertCircle,
  Building2,
  Phone,
  Mail,
  User,
  MapPin,
  Scale
} from 'lucide-react';

export const RequestQuotePage = () => {
  const [formData, setFormData] = useState({
    facility_name: '',
    contact_person: '',
    phone: '',
    email: '',
    facility_type: 'CLINIC',
    city: 'جيجل',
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
      await publicService.requestQuote({
        ...formData,
        estimated_monthly_kg: Number(formData.estimated_monthly_kg),
      });
      setSuccessMsg('تم استلام طلبكم بنجاح! سيتصل بكم فريقنا اللوجستي لتقديم عرض التسعيرة وإتمام إجراءات الاتفاقية.');
      setFormData({
        facility_name: '',
        contact_person: '',
        phone: '',
        email: '',
        facility_type: 'CLINIC',
        city: 'جيجل',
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
    <div style={{ maxWidth: '780px', margin: '0 auto' }}>
      <div className="card">
        <div className="card-header">
          <div className="card-header-title">
            <FileText size={20} color="#0f766e" />
            <span>طلب تسعيرة وإبرام اتفاقية معالجة سنوية (Devis en ligne)</span>
          </div>
        </div>

        <div className="card-body">
          <p style={{ color: '#64748b', fontSize: '0.92rem', marginBottom: '1.5rem' }}>
            أدخل بيانات منشأتك الصحية وسيقوم فريقنا بإعداد مسودة الاتفاقية السنوية وشهادات المطابقة القانونية لترخيص نشاطكم.
          </p>

          {successMsg && (
            <div className="alert-box alert-success">
              <CheckCircle2 className="alert-icon" />
              <div>{successMsg}</div>
            </div>
          )}
          {errorMsg && (
            <div className="alert-box alert-danger">
              <AlertCircle className="alert-icon" />
              <div>{errorMsg}</div>
            </div>
          )}

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            <div className="form-group">
              <label className="form-label required">اسم المنشأة الصحية / المخبر / الصيدلية</label>
              <input
                type="text"
                required
                placeholder="مثال: مخبر الشفاء للتحاليل الطبية"
                value={formData.facility_name}
                onChange={(e) => setFormData({ ...formData, facility_name: e.target.value })}
                className="form-input"
              />
            </div>

            <div className="form-grid-2">
              <div className="form-group">
                <label className="form-label required">نوع المنشأة</label>
                <select
                  value={formData.facility_type}
                  onChange={(e) => setFormData({ ...formData, facility_type: e.target.value })}
                  className="form-select"
                >
                  <option value="CLINIC">عيادة خاصة</option>
                  <option value="LABORATORY">مخبر تحاليل طبية</option>
                  <option value="PHARMACY">صيدلية</option>
                  <option value="HOSPITAL">مستشفى</option>
                  <option value="DENTAL_OFFICE">عيادة أسنان</option>
                </select>
              </div>

              <div className="form-group">
                <label className="form-label required">البلدية / الولاية</label>
                <input
                  type="text"
                  required
                  value={formData.city}
                  onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                  className="form-input"
                />
              </div>
            </div>

            <div className="form-grid-2">
              <div className="form-group">
                <label className="form-label required">اسم الشخص المسؤول / الطبيب</label>
                <input
                  type="text"
                  required
                  placeholder="د. أحمد بوقرة"
                  value={formData.contact_person}
                  onChange={(e) => setFormData({ ...formData, contact_person: e.target.value })}
                  className="form-input"
                />
              </div>

              <div className="form-group">
                <label className="form-label required">رقم الهاتف</label>
                <input
                  type="tel"
                  required
                  placeholder="0550 00 00 00"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  className="form-input"
                />
              </div>
            </div>

            <div className="form-grid-2">
              <div className="form-group">
                <label className="form-label">البريد الإلكتروني</label>
                <input
                  type="email"
                  placeholder="contact@lab-example.dz"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="form-input"
                />
              </div>

              <div className="form-group">
                <label className="form-label">الوزن التقديري الشهري (كغ)</label>
                <input
                  type="number"
                  min="1"
                  value={formData.estimated_monthly_kg}
                  onChange={(e) => setFormData({ ...formData, estimated_monthly_kg: e.target.value })}
                  className="form-input"
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">أصناف النفايات المطلوبة:</label>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '0.75rem', marginTop: '0.25rem' }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.88rem' }}>
                  <input
                    type="checkbox"
                    checked={formData.waste_types_selected.includes('DASRI_INFECTIOUS')}
                    onChange={() => toggleWaste('DASRI_INFECTIOUS')}
                    style={{ accentColor: '#0f766e' }}
                  />
                  <span>أكياس صفراء (معدية)</span>
                </label>

                <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.88rem' }}>
                  <input
                    type="checkbox"
                    checked={formData.waste_types_selected.includes('DASRI_SHARPS')}
                    onChange={() => toggleWaste('DASRI_SHARPS')}
                    style={{ accentColor: '#0f766e' }}
                  />
                  <span>حاويات حادة (إبر)</span>
                </label>

                <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.88rem' }}>
                  <input
                    type="checkbox"
                    checked={formData.waste_types_selected.includes('EXPIRED_PHARMA')}
                    onChange={() => toggleWaste('EXPIRED_PHARMA')}
                    style={{ accentColor: '#0f766e' }}
                  />
                  <span>أدوية منتهية الصلاحية</span>
                </label>

                <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.88rem' }}>
                  <input
                    type="checkbox"
                    checked={formData.waste_types_selected.includes('LAB_CHEMICAL')}
                    onChange={() => toggleWaste('LAB_CHEMICAL')}
                    style={{ accentColor: '#0f766e' }}
                  />
                  <span>مواد كيميائية ومخبرية</span>
                </label>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn btn-primary btn-lg"
              style={{ marginTop: '0.75rem' }}
            >
              <Send size={18} />
              <span>{loading ? 'جاري الإرسال...' : 'إرسال طلب التسعيرة'}</span>
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default RequestQuotePage;

