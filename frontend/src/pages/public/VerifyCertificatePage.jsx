/**
 * frontend/src/pages/public/VerifyCertificatePage.jsx
 * ----------------------------------------------------
 * صفحة التحقق الفوري من صحة شهادات الإتلاف والحرق عبر رمز QR لمفتشي الصحة والبيئة.
 */

import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { publicService } from '../../services/publicService';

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
        message: 'حدث خطأ في الاتصال بخادم التحقق المركزي.',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ maxWidth: '800px', margin: '0 auto', background: '#ffffff', padding: '2rem', borderRadius: '12px', boxShadow: '0 2px 4px rgba(0,0,0,0.05)' }}>
      <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
        <h2 style={{ color: '#0f5132', margin: '0 0 8px 0' }}>🔍 منظومة التحقق الفوري من شهادات الإتلاف والحرق</h2>
        <p style={{ color: '#64748b', fontSize: '0.95rem' }}>
          خاص بمفتشيات مديرية البيئة ووزارة الصحة والهيئات الرقابية للتأكد من مطابقة شهادات الحرق.
        </p>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleVerify(inputToken);
        }}
        style={{ display: 'flex', gap: '8px', marginBottom: '2rem' }}
      >
        <input
          type="text"
          placeholder="أدخل رمز التحقق المشفر (Token) أو امسح رمز الـ QR..."
          value={inputToken}
          onChange={(e) => setInputToken(e.target.value)}
          style={{ flex: 1, padding: '12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '0.95rem' }}
        />
        <button
          type="submit"
          disabled={loading}
          style={{
            backgroundColor: '#0f5132',
            color: '#ffffff',
            padding: '12px 24px',
            borderRadius: '8px',
            border: 'none',
            fontWeight: 'bold',
            cursor: 'pointer',
          }}
        >
          {loading ? 'جاري الفحص...' : 'فحص الشهادة 🔎'}
        </button>
      </form>

      {/* Verification Results */}
      {verificationResult && (
        <div>
          {verificationResult.valid ? (
            <div style={{ background: '#ecfdf5', border: '2px solid #10b981', borderRadius: '10px', padding: '1.5rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', color: '#065f46', marginBottom: '1rem' }}>
                <span style={{ fontSize: '2rem' }}>✅</span>
                <div>
                  <h3 style={{ margin: 0 }}>شهادة إتلاف رسمية معتمدة ومطابقة</h3>
                  <small style={{ color: '#047857' }}>تم التحقق بنجاح من قاعدة البيانات المركزية للمنشأة</small>
                </div>
              </div>

              {verificationResult.certificate && (
                <div style={{ background: '#ffffff', padding: '1.2rem', borderRadius: '8px', border: '1px solid #d1fae5' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'right' }}>
                    <tbody>
                      <tr style={{ borderBottom: '1px solid #f1f5f9' }}>
                        <td style={{ padding: '8px', color: '#64748b' }}>رقم الشهادة:</td>
                        <td style={{ padding: '8px', fontWeight: 'bold' }}>{verificationResult.certificate.certificate_number}</td>
                      </tr>
                      <tr style={{ borderBottom: '1px solid #f1f5f9' }}>
                        <td style={{ padding: '8px', color: '#64748b' }}>المنشأة الطبية:</td>
                        <td style={{ padding: '8px', fontWeight: 'bold' }}>
                          {verificationResult.certificate.facility_name} ({verificationResult.certificate.client_code})
                        </td>
                      </tr>
                      <tr style={{ borderBottom: '1px solid #f1f5f9' }}>
                        <td style={{ padding: '8px', color: '#64748b' }}>رقم استمارة التتبع (BSD):</td>
                        <td style={{ padding: '8px' }}>{verificationResult.certificate.bsd_number}</td>
                      </tr>
                      <tr style={{ borderBottom: '1px solid #f1f5f9' }}>
                        <td style={{ padding: '8px', color: '#64748b' }}>الوزن الإجمالي المحروق:</td>
                        <td style={{ padding: '8px', fontWeight: 'bold', color: '#0f5132' }}>
                          {verificationResult.certificate.total_weight_kg} كغ
                        </td>
                      </tr>
                      <tr style={{ borderBottom: '1px solid #f1f5f9' }}>
                        <td style={{ padding: '8px', color: '#64748b' }}>دفعة الحرق ودرجة حرارة الفرن:</td>
                        <td style={{ padding: '8px' }}>
                          {verificationResult.certificate.batch_number} (حجرة ثانوية: {verificationResult.certificate.secondary_chamber_avg_temp}°C)
                        </td>
                      </tr>
                      <tr style={{ borderBottom: '1px solid #f1f5f9' }}>
                        <td style={{ padding: '8px', color: '#64748b' }}>تاريخ الإصدار:</td>
                        <td style={{ padding: '8px' }}>{verificationResult.certificate.issue_date}</td>
                      </tr>
                      <tr>
                        <td style={{ padding: '8px', color: '#64748b' }}>عدد مرات الفحص الرقابي:</td>
                        <td style={{ padding: '8px' }}>{verificationResult.certificate.inspector_views_count} مرات</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          ) : (
            <div style={{ background: '#fee2e2', border: '2px solid #ef4444', borderRadius: '10px', padding: '1.5rem', textAlign: 'center' }}>
              <span style={{ fontSize: '2.5rem' }}>❌</span>
              <h3 style={{ color: '#991b1b', margin: '8px 0' }}>شهادة غير معتمدة أو منتهية الصلاحية</h3>
              <p style={{ color: '#7f1d1d' }}>{verificationResult.message}</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default VerifyCertificatePage;
