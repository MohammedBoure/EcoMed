/**
 * frontend/src/pages/client/ClientCertificatesPage.jsx
 * ----------------------------------------------------
 * استعراض شهادات الإتلاف والحرق الرسمية الخاصة بالمنشأة الطبية مع رموز QR وتحميل PDF.
 */

import React, { useEffect, useState } from 'react';
import { certificateService } from '../../services/certificateService';
import { useAuth } from '../../context/AuthContext';
import QRViewerModal from '../../components/common/QRViewerModal';
import {
  Award,
  QrCode,
  Download,
  RefreshCw,
  CheckCircle2,
  FileText,
  ShieldCheck
} from 'lucide-react';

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
      {/* Header */}
      <div className="page-header">
        <div className="page-title-group">
          <h1 className="page-title">
            <Award className="title-icon" />
            <span>شهادات الإتلاف والحرق الرسمية المعتمدة</span>
          </h1>
          <p className="page-subtitle">
            شهادات مطابقة بيئية وقانونية مزودة برمز QR مشفر لمفتشيات الصحة والبيئة
          </p>
        </div>

        <div className="page-actions">
          <button onClick={loadCertificates} className="btn btn-secondary btn-sm">
            <RefreshCw size={14} />
            <span>تحديث السجل</span>
          </button>
        </div>
      </div>

      {/* Certificates Table Card */}
      <div className="card">
        <div style={{ padding: 0 }}>
          <table className="data-table">
            <thead>
              <tr>
                <th>رقم الشهادة الرسمية</th>
                <th>استمارة الـ BSD</th>
                <th>تاريخ الإصدار</th>
                <th>الوزن المحروق</th>
                <th>رمز التحقق المشفر (QR)</th>
                <th>تحميل الوثيقة الرسمية</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="6" style={{ textAlign: 'center', padding: '2.5rem', color: '#64748b' }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}>
                      <RefreshCw size={18} className="spin" />
                      <span>جاري تحميل شهادات الإتلاف...</span>
                    </div>
                  </td>
                </tr>
              ) : certificates.length > 0 ? (
                certificates.map((cert) => (
                  <tr key={cert.id}>
                    <td className="cell-primary" style={{ fontFamily: 'var(--font-latin)' }}>
                      {cert.certificate_number}
                    </td>
                    <td className="cell-code">{cert.bsd_number}</td>
                    <td style={{ fontFamily: 'var(--font-latin)' }}>{cert.issue_date}</td>
                    <td style={{ fontWeight: 800, color: '#059669', fontFamily: 'var(--font-latin)' }}>
                      {cert.total_weight_kg} KG
                    </td>
                    <td>
                      <button
                        onClick={() => setSelectedCertForQR(cert)}
                        className="btn btn-secondary btn-sm"
                      >
                        <QrCode size={13} />
                        <span>عرض رمز QR</span>
                      </button>
                    </td>
                    <td>
                      <a
                        href={certificateService.getPdfDownloadUrl(cert.id)}
                        target="_blank"
                        rel="noreferrer"
                        className="btn btn-primary btn-sm"
                      >
                        <Download size={13} />
                        <span>تحميل PDF</span>
                      </a>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="6" style={{ textAlign: 'center', padding: '2.5rem', color: '#94a3b8' }}>
                    لا توجد شهادات إتلاف صادرة بعد
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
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
