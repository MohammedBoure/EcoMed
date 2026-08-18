/**
 * frontend/src/pages/public/HomePage.jsx
 * --------------------------------------
 * الصفحة الرئيسية والواجهة التعريفية الرسمية للمنظومة والاعتماد البيئي.
 */

import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { publicService } from '../../services/publicService';
import {
  ShieldCheck,
  FileCheck2,
  Truck,
  Flame,
  Calculator,
  FileText,
  Award,
  CheckCircle2,
  MapPin,
  Thermometer,
  Filter,
  ArrowLeft,
  Building2
} from 'lucide-react';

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
    <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
      {/* Hero Section */}
      <section
        style={{
          background: 'linear-gradient(135deg, #0a2e26 0%, #0f3d33 60%, #134e42 100%)',
          color: '#ffffff',
          padding: '3.5rem 2.5rem',
          borderRadius: '16px',
          marginBottom: '2.5rem',
          boxShadow: '0 10px 25px -5px rgba(10, 46, 38, 0.35)',
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        {/* Subtle Decorative Pattern */}
        <div
          style={{
            position: 'absolute',
            top: '-20%',
            left: '-10%',
            width: '400px',
            height: '400px',
            borderRadius: '50%',
            background: 'radial-gradient(circle, rgba(20, 184, 166, 0.15) 0%, rgba(0,0,0,0) 70%)',
            pointerEvents: 'none',
          }}
        />

        <div style={{ maxWidth: '880px', margin: '0 auto', textAlign: 'center', position: 'relative', zIndex: 1 }}>
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.5rem',
              backgroundColor: 'rgba(255, 255, 255, 0.1)',
              border: '1px solid rgba(255, 255, 255, 0.2)',
              padding: '0.35rem 1rem',
              borderRadius: '20px',
              fontSize: '0.84rem',
              fontWeight: 600,
              color: '#99f6e4',
              marginBottom: '1.25rem',
            }}
          >
            <ShieldCheck size={16} />
            <span>معتمد رسمياً من وزارة البيئة والطاقات المتجددة • DEC-ENV-2024-18-0994</span>
          </div>

          <h1 style={{ fontSize: '2.5rem', fontWeight: 800, margin: '0 0 1.25rem 0', lineHeight: 1.3, color: '#ffffff' }}>
            المنظومة الوطنية لمعالجة وحرق النفايات الطبية والصيدلانية
          </h1>

          <p style={{ fontSize: '1.15rem', color: '#ccfbf1', lineHeight: 1.7, marginBottom: '2rem', maxWidth: '820px', marginInline: 'auto' }}>
            حل تقني ولوجستي متكامل يضمن الامتثال البيئي الكامل لجميع المخابر، الصيدليات، والمستشفيات،
            عبر تتبع رقمي فوري مشفر بشهادات إتلاف رسمية (QR Code) لحماية تراخيص المنشآت الصحية.
          </p>

          <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link
              to="/request-quote"
              className="btn btn-accent btn-lg"
              style={{ boxShadow: '0 4px 12px rgba(13, 148, 136, 0.4)' }}
            >
              <FileText size={18} />
              <span>طلب تسعيرة رسمية (Devis en ligne)</span>
            </Link>

            <Link
              to="/calculator"
              className="btn btn-lg"
              style={{
                backgroundColor: 'rgba(255, 255, 255, 0.12)',
                color: '#ffffff',
                border: '1px solid rgba(255, 255, 255, 0.3)',
              }}
            >
              <Calculator size={18} />
              <span>حاسبة التكاليف التقديرية</span>
            </Link>
          </div>
        </div>
      </section>

      {/* 3 Core Value Pillars */}
      <section style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '1.5rem', marginBottom: '2.5rem' }}>
        <div className="card">
          <div className="card-body">
            <div
              style={{
                width: '44px',
                height: '44px',
                borderRadius: '10px',
                backgroundColor: '#ecfdf5',
                color: '#059669',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: '1rem',
              }}
            >
              <FileCheck2 size={22} />
            </div>
            <h3 style={{ fontSize: '1.2rem', marginBottom: '0.5rem', color: '#0f172a' }}>الامتثال القانوني والرقابي</h3>
            <p style={{ color: '#475569', fontSize: '0.92rem', lineHeight: 1.6 }}>
              استخراج شهادات الحرق المعتمدة واستمارات التتبع (BSD) بضغطة زر مع رمز QR مشفر للتحقق الفوري أمام مفتشيات الصحة والبيئة.
            </p>
          </div>
        </div>

        <div className="card">
          <div className="card-body">
            <div
              style={{
                width: '44px',
                height: '44px',
                borderRadius: '10px',
                backgroundColor: '#f0f9ff',
                color: '#0284c7',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: '1rem',
              }}
            >
              <Truck size={22} />
            </div>
            <h3 style={{ fontSize: '1.2rem', marginBottom: '0.5rem', color: '#0f172a' }}>لوجستيات النقل والوزن اللحظي</h3>
            <p style={{ color: '#475569', fontSize: '0.92rem', lineHeight: 1.6 }}>
              شاحنات مخصصة ومعزولة لنقل النفايات الخطرة، تسجيل الوزن الموزون فورياً عند استلام الشحنة وتوثيقه بالتوقيع الإلكتروني لمسؤول المنشأة.
            </p>
          </div>
        </div>

        <div className="card">
          <div className="card-body">
            <div
              style={{
                width: '44px',
                height: '44px',
                borderRadius: '10px',
                backgroundColor: '#fff7ed',
                color: '#ea580c',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: '1rem',
              }}
            >
              <Flame size={22} />
            </div>
            <h3 style={{ fontSize: '1.2rem', marginBottom: '0.5rem', color: '#0f172a' }}>معالجة حرارية متطورة (+1200°C)</h3>
            <p style={{ color: '#475569', fontSize: '0.92rem', lineHeight: 1.6 }}>
              محرقة مزدوجة الحجرات تخضع للرقابة الحرارية الدائمة وفلاتر خزفية لمعالجة الغازات والانبعاثات وفق أعلى المعايير الدولية والبيئية.
            </p>
          </div>
        </div>
      </section>

      {/* Technical Specifications */}
      {facilityInfo && (
        <section className="card" style={{ marginBottom: '2.5rem' }}>
          <div className="card-header">
            <div className="card-header-title">
              <Award size={20} color="#0f766e" />
              <span>المواصفات التقنية والاعتمادات الرسمية للمحرقة</span>
            </div>
            <span className="badge badge-success">
              <span className="badge-dot"></span>
              <span>مطابق لمعايير ISO 14001</span>
            </span>
          </div>

          <div className="card-body">
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '1.5rem' }}>
              <div style={{ padding: '1rem', backgroundColor: '#f8fafc', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: '#64748b', fontSize: '0.85rem', marginBottom: '4px' }}>
                  <ShieldCheck size={16} color="#059669" />
                  <span>الاعتماد البيئي الحكومي:</span>
                </div>
                <strong style={{ color: '#0f766e', fontSize: '1rem' }}>{facilityInfo.official_accreditation}</strong>
              </div>

              <div style={{ padding: '1rem', backgroundColor: '#f8fafc', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: '#64748b', fontSize: '0.85rem', marginBottom: '4px' }}>
                  <Building2 size={16} color="#0284c7" />
                  <span>طراز المحرقة المعتمد:</span>
                </div>
                <strong style={{ color: '#0f172a', fontSize: '1rem' }}>{facilityInfo.incinerator_tech?.model}</strong>
              </div>

              <div style={{ padding: '1rem', backgroundColor: '#fff7ed', borderRadius: '8px', border: '1px solid #fed7aa' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: '#9a3412', fontSize: '0.85rem', marginBottom: '4px' }}>
                  <Thermometer size={16} color="#ea580c" />
                  <span>حرارة الحجرة الثانوية:</span>
                </div>
                <strong style={{ color: '#ea580c', fontSize: '1.1rem', fontFamily: 'var(--font-latin)' }}>
                  {facilityInfo.incinerator_tech?.secondary_chamber_temp}
                </strong>
              </div>

              <div style={{ padding: '1rem', backgroundColor: '#f8fafc', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: '#64748b', fontSize: '0.85rem', marginBottom: '4px' }}>
                  <Filter size={16} color="#0f766e" />
                  <span>فلاتر معالجة الانبعاثات:</span>
                </div>
                <strong style={{ color: '#0f172a', fontSize: '1rem' }}>{facilityInfo.incinerator_tech?.smoke_filtration}</strong>
              </div>
            </div>

            <div style={{ marginTop: '1.5rem', background: '#f0fdfa', border: '1px solid #ccfbf1', padding: '1rem 1.25rem', borderRadius: '8px', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <MapPin size={20} color="#0f766e" style={{ flexShrink: 0 }} />
              <div>
                <strong style={{ color: '#0f766e', fontSize: '0.9rem' }}>نطاق التغطية والجمع الميداني:</strong>
                <p style={{ margin: '2px 0 0 0', color: '#134e42', fontSize: '0.88rem' }}>
                  {facilityInfo.coverage_regions?.join(' • ')}
                </p>
              </div>
            </div>
          </div>
        </section>
      )}
    </div>
  );
};

export default HomePage;

