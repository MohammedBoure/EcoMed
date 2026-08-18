/**
 * frontend/src/pages/public/HomePage.jsx
 * --------------------------------------
 * الصفحة الرئيسية والواجهة التعريفية للمنشأة (Public Showcase).
 */

import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { publicService } from '../../services/publicService';

export const HomePage = () => {
  const [facilityInfo, setFacilityInfo] = useState(null);

  useEffect(() => {
    const loadInfo = async () => {
      try {
        const data = await publicService.getFacilityInfo();
        setFacilityInfo(data);
      } catch (err) {
        console.error('Failed to load facility info:', err);
      }
    };
    loadInfo();
  }, []);

  return (
    <div style={{ maxWidth: '1100px', margin: '0 auto' }}>
      {/* Hero Section */}
      <section
        style={{
          background: 'linear-gradient(135deg, #0f5132 0%, #064e3b 100%)',
          color: '#ffffff',
          padding: '3rem 2rem',
          borderRadius: '12px',
          marginBottom: '2rem',
          textAlign: 'center',
        }}
      >
        <h1 style={{ fontSize: '2.4rem', margin: '0 0 1rem 0' }}>
          🌿 المنظومة الرقمية لمعالجة وحرق النفايات الطبية والصيدلانية
        </h1>
        <p style={{ fontSize: '1.15rem', maxWidth: '800px', margin: '0 auto 1.5rem auto', color: '#d1fae5', lineHeight: '1.6' }}>
          حل تقني ولوجستي متكامل يضمن الامتثال البيئي الكامل لجميع المخابر، الصيدليات، والمستشفيات في ولاية جيجل وما جاورها، عبر تتبع رقمي فوري بشهادات إتلاف مشفرة (QR Code).
        </p>

        <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
          <Link
            to="/request-quote"
            style={{
              backgroundColor: '#10b981',
              color: '#ffffff',
              padding: '10px 24px',
              borderRadius: '8px',
              textDecoration: 'none',
              fontWeight: 'bold',
              fontSize: '1rem',
            }}
          >
            طلب تسعيرة سريعة (Devis en ligne)
          </Link>
          <Link
            to="/calculator"
            style={{
              backgroundColor: 'rgba(255, 255, 255, 0.15)',
              color: '#ffffff',
              border: '1px solid #ffffff',
              padding: '10px 24px',
              borderRadius: '8px',
              textDecoration: 'none',
              fontWeight: 'bold',
              fontSize: '1rem',
            }}
          >
            حاسبة التكاليف التقديرية 🧮
          </Link>
        </div>
      </section>

      {/* 3 Main Value Props */}
      <section style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.5rem', marginBottom: '2.5rem' }}>
        <div style={{ background: '#ffffff', padding: '1.5rem', borderRadius: '10px', boxShadow: '0 2px 4px rgba(0,0,0,0.05)' }}>
          <h3 style={{ color: '#0f5132', marginTop: 0 }}>🛡️ الامتثال القانوني السريع</h3>
          <p style={{ color: '#475569', lineHeight: '1.5' }}>
            استخراج شهادات الحرق الرسمية واستمارات التتبع (BSD) بضغطة زر مع رمز QR مشفر للتحقق الفوري أمام مفتشيات الصحة والبيئة.
          </p>
        </div>

        <div style={{ background: '#ffffff', padding: '1.5rem', borderRadius: '10px', boxShadow: '0 2px 4px rgba(0,0,0,0.05)' }}>
          <h3 style={{ color: '#0f5132', marginTop: 0 }}>🚚 تنظيم لوجستيات الجمع</h3>
          <p style={{ color: '#475569', lineHeight: '1.5' }}>
            رقمنة طلبات الاستلام، وتفادي الفوضى في معرفة الأوزان والمواعيد، وتسجيل الوزن الفعلي لحظياً مع التوقيع الإلكتروني.
          </p>
        </div>

        <div style={{ background: '#ffffff', padding: '1.5rem', borderRadius: '10px', boxShadow: '0 2px 4px rgba(0,0,0,0.05)' }}>
          <h3 style={{ color: '#0f5132', marginTop: 0 }}>📜 تأمين ومتابعة الاشتراكات</h3>
          <p style={{ color: '#475569', lineHeight: '1.5' }}>
            إدارة وتجديد الاتفاقيات السنوية وإرسال تنبيهات تلقائية قبل انتهاء العقد بـ 30 يوماً لتفادي تعطل ترخيص العميل الصحي.
          </p>
        </div>
      </section>

      {/* Technical Specifications */}
      {facilityInfo && (
        <section style={{ background: '#ffffff', padding: '2rem', borderRadius: '10px', boxShadow: '0 2px 4px rgba(0,0,0,0.05)', marginBottom: '2.5rem' }}>
          <h2 style={{ color: '#0f172a', borderBottom: '2px solid #0f5132', paddingBottom: '0.5rem', marginTop: 0 }}>
            🏭 المواصفات التقنية والاعتمادات الرسمية
          </h2>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '1.2rem', marginTop: '1rem' }}>
            <div>
              <strong>الاعتماد البيئي:</strong>
              <p style={{ margin: '4px 0', color: '#047857' }}>{facilityInfo.official_accreditation}</p>
            </div>
            <div>
              <strong>طراز المحرقة:</strong>
              <p style={{ margin: '4px 0', color: '#475569' }}>{facilityInfo.incinerator_tech?.model}</p>
            </div>
            <div>
              <strong>درجة حرارة غرفة الاحتراق الثانوية:</strong>
              <p style={{ margin: '4px 0', color: '#b91c1c', fontWeight: 'bold' }}>{facilityInfo.incinerator_tech?.secondary_chamber_temp}</p>
            </div>
            <div>
              <strong>كفاءة الفلاتر ومعالجة الدخان:</strong>
              <p style={{ margin: '4px 0', color: '#047857' }}>{facilityInfo.incinerator_tech?.smoke_filtration}</p>
            </div>
          </div>

          <div style={{ marginTop: '1.5rem', background: '#f8fafc', padding: '1rem', borderRadius: '8px' }}>
            <strong>نطاق التغطية الجغرافي:</strong>
            <p style={{ margin: '4px 0 0 0', color: '#334155' }}>
              {facilityInfo.coverage_regions?.join(' • ')}
            </p>
          </div>
        </section>
      )}
    </div>
  );
};

export default HomePage;
