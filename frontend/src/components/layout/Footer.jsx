/**
 * frontend/src/components/layout/Footer.jsx
 * -----------------------------------------
 * تذييل الصفحة مع بيانات الاعتماد القانونية للمنشأة.
 */

import React from 'react';

export const Footer = () => {
  return (
    <footer
      style={{
        backgroundColor: '#0f172a',
        color: '#94a3b8',
        padding: '1.5rem 2rem',
        textAlign: 'center',
        fontSize: '0.85rem',
        borderTop: '1px solid #1e293b',
        marginTop: 'auto',
      }}
    >
      <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
        <p style={{ margin: '0 0 8px 0', color: '#f8fafc', fontWeight: 'bold' }}>
          🌿 EcoMed - المنظومة الرقمية لمعالجة وحرق النفايات الطبية والصيدلانية (ولاية جيجل وما جاورها)
        </p>
        <p style={{ margin: '0 0 4px 0' }}>
          اعتماد رسمي من وزارة البيئة والطاقات المتجددة: <strong>DEC-ENV-2024-18-0994</strong> | المحرقة المزدوجة (+1200°C)
        </p>
        <p style={{ margin: 0 }}>
          © {new Date().getFullYear()} جميع الحقوق محفوظة للمنشأة.
        </p>
      </div>
    </footer>
  );
};

export default Footer;
