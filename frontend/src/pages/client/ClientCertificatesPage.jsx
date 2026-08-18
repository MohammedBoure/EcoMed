/**
 * frontend/src/pages/client/ClientCertificatesPage.jsx
 * ----------------------------------------------------
 * استعراض شهادات الإتلاف والحرق الرسمية الخاصة بالمنشأة الطبية مع رموز QR وتحميل PDF.
 */

import React, { useEffect, useState } from 'react';
import { certificateService } from '../../services/certificateService';
import { useAuth } from '../../context/AuthContext';
import QRViewerModal from '../../components/common/QRViewerModal';

export const ClientCertificatesPage = () => {
  const { user } = useAuth();
  const [certificates, setCertificates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCertForQR, setSelectedCertForQR] = useState(null);

  useEffect(() => {
    loadCertificates();
  }, []);

  const loadCertificates = async () => {
    setLoading(true);
    try {
      const clientId = user?.client_id || 1;
      const data = await certificateService.getClientCertificates(clientId);
      setCertificates(data);
    } catch (err) {
      console.error('Failed to load certificates:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
        <div>
          <h2 style={{ color: '#0f5132', margin: 0 }}>🏅 شهادات الإتلاف والحرق الرسمية المعتمدة</h2>
          <small style={{ color: '#64748b' }}>شهادات مطابقة بيئية قانونية مزودة برمز QR مشفر لمفتشيات الصحة والبيئة</small>
        </div>

        <button
          onClick={loadCertificates}
          style={{ padding: '8px 16px', background: '#0f5132', color: '#ffffff', border: 'none', borderRadius: '6px', cursor: 'pointer' }}
        >
          تحديث 🔄
        </button>
      </div>

      {/* Certificates Cards / Table */}
      <div style={{ background: '#ffffff', borderRadius: '10px', boxShadow: '0 2px 4px rgba(0,0,0,0.05)', overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'right' }}>
          <thead>
            <tr style={{ background: '#f8fafc', borderBottom: '2px solid #e2e8f0', color: '#475569' }}>
              <th style={{ padding: '12px' }}>رقم الشهادة الرسمية</th>
              <th style={{ padding: '12px' }}>استمارة الـ BSD</th>
              <th style={{ padding: '12px' }}>تاريخ الإصدار</th>
              <th style={{ padding: '12px' }}>الوزن المحروق</th>
              <th style={{ padding: '12px' }}>رمز التحقق المشفر (QR)</th>
              <th style={{ padding: '12px' }}>تحميل الوثيقة الرسمية</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan="6" style={{ textAlign: 'center', padding: '2rem' }}>جاري التحميل...</td>
              </tr>
            ) : certificates.length > 0 ? (
              certificates.map((cert) => (
                <tr key={cert.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                  <td style={{ padding: '12px', fontWeight: 'bold', color: '#0f5132' }}>{cert.certificate_number}</td>
                  <td style={{ padding: '12px' }}>{cert.bsd_number}</td>
                  <td style={{ padding: '12px' }}>{cert.issue_date}</td>
                  <td style={{ padding: '12px', fontWeight: 'bold', color: '#047857' }}>{cert.total_weight_kg} KG</td>
                  <td style={{ padding: '12px' }}>
                    <button
                      onClick={() => setSelectedCertForQR(cert)}
                      style={{ padding: '4px 12px', background: '#ecfdf5', color: '#047857', border: '1px solid #10b981', borderRadius: '4px', cursor: 'pointer', fontSize: '0.85rem' }}
                    >
                      عرض رمز QR 📱
                    </button>
                  </td>
                  <td style={{ padding: '12px' }}>
                    <a
                      href={certificateService.getPdfDownloadUrl(cert.id)}
                      target="_blank"
                      rel="noreferrer"
                      style={{
                        display: 'inline-block',
                        padding: '4px 12px',
                        background: '#0f172a',
                        color: '#ffffff',
                        borderRadius: '4px',
                        textDecoration: 'none',
                        fontSize: '0.85rem',
                      }}
                    >
                      تحميل PDF 📥
                    </a>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="6" style={{ textAlign: 'center', padding: '2rem', color: '#94a3b8' }}>
                  لا توجد شهادات إتلاف صادرة بعد
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* QR Code Modal */}
      <QRViewerModal
        isOpen={Boolean(selectedCertForQR)}
        onClose={() => setSelectedCertForQR(null)}
        certificate={selectedCertForQR}
      />
    </div>
  );
};

export default ClientCertificatesPage;
