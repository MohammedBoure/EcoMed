/**
 * frontend/src/components/common/QRViewerModal.jsx
 * ------------------------------------------------
 * نافذة عرض رمز QR المشفر لشهادات الإتلاف الرسمية مع رابط الفحص المباشر للمفتشين.
 */

import React from 'react';
import Modal from './Modal';

export const QRViewerModal = ({ isOpen, onClose, certificate }) => {
  if (!certificate) return null;

  const qrPayload = certificate.qr_code_payload || '';
  const verificationToken = certificate.verification_token || '';

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="رمز التحقق المشفر لشهادة الإتلاف (QR Code)" maxWidth="480px">
      <div style={{ textAlign: 'center' }}>
        <p style={{ color: '#475569', fontSize: '0.95rem', marginBottom: '1rem' }}>
          هذا الرمز مشفر ويرتبط مباشرة بالسجل المركزي لمفتشيات وزارة البيئة والصحة.
        </p>

        <div
          style={{
            display: 'inline-block',
            padding: '16px',
            background: '#f8fafc',
            border: '2px dashed #0f5132',
            borderRadius: '12px',
            marginBottom: '1rem',
          }}
        >
          {/* توليد رمز QR باستخدام خدمة صورة قياسية متوافقة أو العرض المباشر */}
          <img
            src={`https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(qrPayload)}`}
            alt="QR Code Verification"
            style={{ width: '200px', height: '200px', display: 'block' }}
          />
        </div>

        <div style={{ background: '#ecfdf5', padding: '12px', borderRadius: '8px', textAlign: 'right' }}>
          <p style={{ margin: '4px 0', fontSize: '0.9rem' }}>
            <strong>رقم الشهادة:</strong> {certificate.certificate_number}
          </p>
          <p style={{ margin: '4px 0', fontSize: '0.9rem' }}>
            <strong>المنشأة:</strong> {certificate.facility_name} ({certificate.client_code})
          </p>
          <p style={{ margin: '4px 0', fontSize: '0.8rem', color: '#047857', wordBreak: 'break-all' }}>
            <strong>Token:</strong> {verificationToken}
          </p>
        </div>

        <div style={{ marginTop: '1.2rem', display: 'flex', gap: '8px', justifyContent: 'center' }}>
          <a
            href={`/verify?token=${verificationToken}`}
            target="_blank"
            rel="noreferrer"
            style={{
              display: 'inline-block',
              padding: '8px 16px',
              background: '#0f5132',
              color: '#ffffff',
              borderRadius: '6px',
              textDecoration: 'none',
              fontSize: '0.9rem',
              fontWeight: 'bold',
            }}
          >
            فتح صفحة التحقق الرسمية ↗
          </a>
        </div>
      </div>
    </Modal>
  );
};

export default QRViewerModal;
