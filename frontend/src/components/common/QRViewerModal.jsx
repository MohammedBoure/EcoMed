/**
 * frontend/src/components/common/QRViewerModal.jsx
 * ------------------------------------------------
 * نافذة عرض رمز QR المشفر لشهادات الإتلاف الرسمية مع رابط الفحص المباشر للمفتشين.
 */

import React, { useState } from 'react';
import Modal from './Modal';
import { useLanguage } from '../../context/LanguageContext';
import { ExternalLink, ShieldCheck, Copy, Check } from 'lucide-react';

export const QRViewerModal = ({ isOpen, onClose, certificate }) => {
  const { t } = useLanguage();
  const [copied, setCopied] = useState(false);
  if (!certificate) return null;

  const qrPayload = certificate.qr_code_payload || '';
  const verificationToken = certificate.verification_token || '';

  const handleCopy = () => {
    navigator.clipboard.writeText(verificationToken);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={t('qrCertTokenTitle', 'رمز التحقق المشفر لشهادة الإتلاف')} maxWidth="500px">
      <div style={{ textAlign: 'center' }}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '0.5rem',
            color: '#0f766e',
            marginBottom: '0.85rem',
            fontSize: '0.9rem',
            fontWeight: 600,
          }}
        >
          <ShieldCheck size={18} />
          <span>{t('certifiedRegistryNotice', 'مطابق وموثق بالسجل البيئي المركزي')}</span>
        </div>

        {/* QR Code Container */}
        <div
          style={{
            display: 'inline-block',
            padding: '16px',
            background: '#ffffff',
            border: '2px solid #e2e8f0',
            borderRadius: '12px',
            boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.05)',
            marginBottom: '1.25rem',
          }}
        >
          <img
            src={`https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(qrPayload)}`}
            alt="QR Code Verification"
            style={{ width: '200px', height: '200px', display: 'block' }}
          />
        </div>

        {/* Certificate Meta Details */}
        <div
          style={{
            background: '#f8fafc',
            border: '1px solid #e2e8f0',
            borderRadius: '8px',
            padding: '1rem',
            textAlign: 'right',
            marginBottom: '1.25rem',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
            <span style={{ color: '#64748b', fontSize: '0.85rem' }}>{t('thCertNumber', 'رقم الشهادة الرسمية')}:</span>
            <strong style={{ color: '#0f766e', fontFamily: 'var(--font-latin)' }}>{certificate.certificate_number}</strong>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
            <span style={{ color: '#64748b', fontSize: '0.85rem' }}>{t('fieldFacilityName', 'المنشأة الصحية')}:</span>
            <strong>{certificate.facility_name}</strong>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '8px', paddingTop: '8px', borderTop: '1px solid #e2e8f0' }}>
            <span style={{ color: '#64748b', fontSize: '0.78rem' }}>Token:</span>
            <button
              onClick={handleCopy}
              type="button"
              className="btn btn-secondary btn-sm"
              style={{ fontSize: '0.75rem', padding: '2px 8px' }}
            >
              {copied ? <Check size={12} color="#059669" /> : <Copy size={12} />}
              <span>{copied ? t('btnCopied', 'تم النسخ') : t('btnCopyToken', 'نسخ الرمز')}</span>
            </button>
          </div>
        </div>

        {/* Action Link */}
        <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'center' }}>
          <a
            href={`/verify?token=${verificationToken}`}
            target="_blank"
            rel="noreferrer"
            className="btn btn-primary"
            style={{ width: '100%' }}
          >
            <ExternalLink size={16} />
            <span>{t('btnOpenInspectorPage', 'فتح صفحة التحقق الرقابية للمفتشين')}</span>
          </a>
        </div>
      </div>
    </Modal>
  );
};

export default QRViewerModal;
