/**
 * frontend/src/pages/public/VerifyCertificatePage.jsx
 * ----------------------------------------------------
 * بوابة التفتيش والرقابة السريعة وفحص شهادات الإتلاف الرسمية
 * تدمج ماسح الكاميرا المباشر (In-Browser QR Scanner) والمسار المرئي الخماسي (Traceability Stepper).
 */

import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useLanguage } from '../../context/LanguageContext';
import InBrowserQRScanner from '../../components/common/InBrowserQRScanner';
import TraceabilityStepper from '../../components/common/TraceabilityStepper';
import { ShieldCheck, Award, FileText, Camera, Search, CheckCircle2 } from 'lucide-react';

export const VerifyCertificatePage = () => {
  const { t, isRTL } = useLanguage();
  const [searchParams] = useSearchParams();
  const tokenParam = searchParams.get('token') || searchParams.get('code') || '';

  const [activeTab, setActiveTab] = useState('scanner'); // 'scanner' | 'stepper_demo'
  const [verifiedRecord, setVerifiedRecord] = useState(null);

  // Mock sample pickup state for traceability demo
  const sampleVerifiedPickup = {
    id: '8841',
    request_code: 'REQ-2026-088',
    status: 'certified',
    client_name: 'Clinique Médico-Chirurgicale El-Djazair',
    client_code: 'CLI-ALG-04',
    waste_type: 'DASRI - نفايات معدية وحادة (Aiguilles & Déchets Biologiques)',
    scheduled_date: '2026-08-20 08:30',
    assigned_at: '2026-08-20 09:15',
    actual_pickup_date: '2026-08-20 10:45',
    treated_at: '2026-08-20 14:30',
    certificate_issued_at: '2026-08-20 16:00',
    driver_name: 'كمال بن عيسى (Chauffeur #02)',
    vehicle_plate: '01928-118-18 (Iveco Daily)',
    actual_weight_kg: 48.5,
    bsd_number: 'BSD-2026-00918',
    treatment_batch_code: 'TB-2026-BATCH-088',
    certificate_code: 'CERT-DZ-2026-0941',
  };

  return (
    <div style={{ maxWidth: '1080px', margin: '0 auto' }}>
      {/* Top Banner */}
      <div
        style={{
          backgroundColor: '#0f172a',
          color: '#ffffff',
          border: '1px solid #334155',
          borderRadius: '0px',
          padding: '1.75rem 2rem',
          marginBottom: '1.5rem',
          boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', marginBottom: '0.35rem' }}>
              <ShieldCheck size={26} color="#2dd4bf" />
              <h1 style={{ margin: 0, fontSize: '1.45rem', fontWeight: 900, letterSpacing: '-0.02em' }}>
                {t('inspectorTitle', 'بوابة التفتيش والرقابة السريعة (In-Browser QR Scanner)')}
              </h1>
            </div>
            <p style={{ margin: 0, fontSize: '0.85rem', color: '#94a3b8', maxWidth: '720px' }}>
              {t('inspectorSubtitle', 'فحص فوري لشهادات الإتلاف واستمارات BSD لمفتشي وزارة البيئة ووزارة الصحة')}
            </p>
          </div>

          <div
            style={{
              backgroundColor: '#1e293b',
              border: '1px solid #475569',
              padding: '0.5rem 1rem',
              borderRadius: '0px',
              textAlign: isRTL ? 'left' : 'right',
            }}
          >
            <div style={{ fontSize: '0.68rem', color: '#2dd4bf', textTransform: 'uppercase', fontWeight: 700 }}>
              {t('officialPermit', 'الاعتماد البيئي')}
            </div>
            <div style={{ fontSize: '0.85rem', fontWeight: 800, color: '#f8fafc', fontFamily: 'monospace' }}>
              DEC-ENV-2024-18-0994
            </div>
          </div>
        </div>

        {/* Mode Navigation Tabs */}
        <div style={{ display: 'flex', gap: '0.5rem', marginTop: '1.5rem', borderTop: '1px solid #334155', paddingTop: '1rem' }}>
          <button
            onClick={() => setActiveTab('scanner')}
            style={{
              backgroundColor: activeTab === 'scanner' ? '#047857' : '#1e293b',
              color: '#ffffff',
              border: `1px solid ${activeTab === 'scanner' ? '#065f46' : '#475569'}`,
              padding: '0.5rem 1.25rem',
              fontSize: '0.85rem',
              fontWeight: 700,
              cursor: 'pointer',
              borderRadius: '0px',
              display: 'flex',
              alignItems: 'center',
              gap: '0.45rem',
            }}
          >
            <Camera size={16} />
            <span>ماسح الكاميرا الفوري (Optical QR Scanner)</span>
          </button>

          <button
            onClick={() => setActiveTab('stepper_demo')}
            style={{
              backgroundColor: activeTab === 'stepper_demo' ? '#0284c7' : '#1e293b',
              color: '#ffffff',
              border: `1px solid ${activeTab === 'stepper_demo' ? '#0369a1' : '#475569'}`,
              padding: '0.5rem 1.25rem',
              fontSize: '0.85rem',
              fontWeight: 700,
              cursor: 'pointer',
              borderRadius: '0px',
              display: 'flex',
              alignItems: 'center',
              gap: '0.45rem',
            }}
          >
            <FileText size={16} />
            <span>مسار التتبع الشامل للشحنة (5-Stage Traceability)</span>
          </button>
        </div>
      </div>

      {/* Main Tab Content */}
      {activeTab === 'scanner' ? (
        <InBrowserQRScanner
          initialCode={tokenParam}
          onResultFound={(record) => setVerifiedRecord(record)}
        />
      ) : (
        <div>
          <TraceabilityStepper pickup={sampleVerifiedPickup} />
        </div>
      )}

      {/* When a record is verified, also show its full 5-stage traceability pipeline */}
      {verifiedRecord && (
        <div style={{ marginTop: '2rem' }}>
          <TraceabilityStepper
            pickup={{
              ...sampleVerifiedPickup,
              certificate_code: verifiedRecord.certificate_code || sampleVerifiedPickup.certificate_code,
              client_name: verifiedRecord.facility_name || sampleVerifiedPickup.client_name,
              actual_weight_kg: verifiedRecord.net_weight_kg || sampleVerifiedPickup.actual_weight_kg,
            }}
          />
        </div>
      )}
    </div>
  );
};

export default VerifyCertificatePage;
