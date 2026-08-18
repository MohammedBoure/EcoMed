/**
 * frontend/src/pages/public/VerifyCertificatePage.jsx
 * ----------------------------------------------------
 * صفحة التحقق الفوري من صحة شهادات الإتلاف والحرق عبر رمز QR لمفتشي الصحة والبيئة.
 */

import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { publicService } from '../../services/publicService';
import {
  QrCode,
  Search,
  ShieldCheck,
  AlertCircle,
  CheckCircle2,
  Building2,
  Calendar,
  Award,
  Eye,
  Flame,
  FileText
} from 'lucide-react';

export const VerifyCertificatePage = () => {
  const [searchParams] = useSearchParams();
  const tokenParam = searchParams.get('token') || '';

  const [inputToken, setInputToken] = useState(tokenParam);
  const [loading, setLoading] = useState(false);
  const [verificationResult, setVerificationResult] = useState(null);

  useEffect(() => {
    if (tokenParam) {
      handleVerify(tokenParam);
    }
  }, [tokenParam]);

  const handleVerify = async (tokenToVerify) => {
    const token = tokenToVerify || inputToken;
    if (!token.trim()) return;

    setLoading(true);
    setVerificationResult(null);

    try {
      const res = await publicService.verifyCertificate(token.trim());
      setVerificationResult(res);
    } catch (err) {
      setVerificationResult({
        valid: false,
        message: 'حدث خطأ في الاتصال بخادم التحقق المركزي لوزارة البيئة والصحة.',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ maxWidth: '840px', margin: '0 auto' }}>
      <div className="card">
        <div className="card-header">
          <div className="card-header-title">
            <ShieldCheck size={20} color="#0f766e" />
            <span>منظومة الفحص والتحقق الرقابي من شهادات الإتلاف والحرق</span>
          </div>
        </div>

        <div className="card-body">
          <p style={{ color: '#64748b', fontSize: '0.92rem', marginBottom: '1.5rem' }}>
            خاص بمفتشيات مديرية البيئة، وزارة الصحة، ومحافظات الغابات للتأكد المباشر من مطابقة الشهادات وسجل الحرق المركزي (+1200°C).
          </p>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleVerify(inputToken);
            }}
            style={{ display: 'flex', gap: '0.75rem', marginBottom: '2rem' }}
          >
            <div style={{ position: 'relative', flex: 1 }}>
              <input
                type="text"
                placeholder="أدخل رمز التحقق المشفر (Token) أو امسح رمز الـ QR..."
                value={inputToken}
                onChange={(e) => setInputToken(e.target.value)}
                className="form-input"
                style={{ paddingRight: '2.5rem', fontFamily: 'var(--font-latin)' }}
              />
              <QrCode
                size={18}
                color="#64748b"
                style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)' }}
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="btn btn-primary"
              style={{ minWidth: '130px' }}
            >
              <Search size={16} />
              <span>{loading ? 'جاري الفحص...' : 'فحص الشهادة'}</span>
            </button>
          </form>

          {/* Verification Results */}
          {verificationResult && (
            <div>
              {verificationResult.valid ? (
                <div
                  style={{
                    backgroundColor: '#f0fdfa',
                    border: '1px solid #5eead4',
                    borderRadius: '12px',
                    padding: '1.5rem',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.25rem' }}>
                    <div
                      style={{
                        width: '40px',
                        height: '40px',
                        borderRadius: '50%',
                        backgroundColor: '#ccfbf1',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      <CheckCircle2 size={24} color="#0f766e" />
                    </div>
                    <div>
                      <h3 style={{ margin: 0, color: '#0f766e', fontSize: '1.15rem' }}>
                        شهادة إتلاف وحرق رسمية معتمدة ومطابقة بيئياً
                      </h3>
                      <small style={{ color: '#134e42' }}>
                        تم التحقق بنجاح من قاعدة البيانات المركزية للمحرقة المرخصة رقم DEC-ENV-2024-18-0994
                      </small>
                    </div>
                  </div>

                  {verificationResult.certificate && (
                    <div style={{ background: '#ffffff', borderRadius: '8px', border: '1px solid #ccfbf1', overflow: 'hidden' }}>
                      <table className="data-table">
                        <tbody>
                          <tr>
                            <td style={{ width: '35%', color: '#64748b', fontWeight: 600 }}>رقم الشهادة الرسمية:</td>
                            <td style={{ fontWeight: 800, color: '#0f766e', fontFamily: 'var(--font-latin)' }}>
                              {verificationResult.certificate.certificate_number}
                            </td>
                          </tr>
                          <tr>
                            <td style={{ color: '#64748b', fontWeight: 600 }}>المنشأة الطبية المصدرة:</td>
                            <td style={{ fontWeight: 700 }}>
                              {verificationResult.certificate.facility_name} ({verificationResult.certificate.client_code})
                            </td>
                          </tr>
                          <tr>
                            <td style={{ color: '#64748b', fontWeight: 600 }}>استمارة التتبع الميدانية (BSD):</td>
                            <td style={{ fontFamily: 'var(--font-latin)', fontWeight: 600 }}>
                              {verificationResult.certificate.bsd_number}
                            </td>
                          </tr>
                          <tr>
                            <td style={{ color: '#64748b', fontWeight: 600 }}>الوزن الإجمالي المحروق:</td>
                            <td style={{ fontWeight: 800, color: '#059669' }}>
                              {verificationResult.certificate.total_weight_kg} كغ
                            </td>
                          </tr>
                          <tr>
                            <td style={{ color: '#64748b', fontWeight: 600 }}>دفعة الحرق والرقابة الحرارية:</td>
                            <td>
                              <span style={{ fontWeight: 600 }}>{verificationResult.certificate.batch_number}</span>
                              <span className="badge badge-fire" style={{ marginRight: '8px' }}>
                                الحجرة الثانوية: {verificationResult.certificate.secondary_chamber_avg_temp}°C
                              </span>
                            </td>
                          </tr>
                          <tr>
                            <td style={{ color: '#64748b', fontWeight: 600 }}>تاريخ ووقت الإصدار:</td>
                            <td style={{ fontFamily: 'var(--font-latin)' }}>{verificationResult.certificate.issue_date}</td>
                          </tr>
                          <tr>
                            <td style={{ color: '#64748b', fontWeight: 600 }}>عدد مرات الفحص الرقابي:</td>
                            <td style={{ color: '#64748b', fontSize: '0.85rem' }}>
                              {verificationResult.certificate.inspector_views_count} مرات معاينة
                            </td>
                          </tr>
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              ) : (
                <div className="alert-box alert-danger">
                  <AlertCircle className="alert-icon" style={{ width: '24px', height: '24px' }} />
                  <div>
                    <h4 style={{ margin: '0 0 4px 0', color: '#9f1239' }}>شهادة غير معتمدة أو منتهية الصلاحية</h4>
                    <p style={{ margin: 0, fontSize: '0.88rem' }}>{verificationResult.message}</p>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default VerifyCertificatePage;

