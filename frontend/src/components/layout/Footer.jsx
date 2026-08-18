/**
 * frontend/src/components/layout/Footer.jsx
 * -----------------------------------------
 * تذييل الصفحة الرسمي مع بيانات الاعتماد القانونية للمنظومة والوزارات المعنية.
 */

import React from 'react';
import { ShieldCheck, Award } from 'lucide-react';

export const Footer = () => {
  return (
    <footer
      style={{
        backgroundColor: '#090d16',
        color: '#94a3b8',
        padding: '1.75rem 2rem',
        borderTop: '1px solid #1e293b',
        marginTop: 'auto',
        fontSize: '0.85rem',
      }}
    >
      <div
        style={{
          maxWidth: '1360px',
          margin: '0 auto',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '1.25rem',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
          <ShieldCheck size={20} color="#14b8a6" />
          <span style={{ color: '#f8fafc', fontWeight: 700, fontSize: '0.95rem' }}>
            EcoMed - المنظومة الوطنية المعتمدة لمعالجة وحرق النفايات الطبية والصيدلانية
          </span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#cbd5e1' }}>
          <Award size={16} color="#38bdf8" />
          <span>الاعتماد البيئي: <strong>DEC-ENV-2024-18-0994</strong> (المحرقة المزدوجة +1200°C)</span>
        </div>

        <div style={{ color: '#64748b', fontSize: '0.8rem' }}>
          © {new Date().getFullYear()} الجمهورية الجزائرية الديمقراطية الشعبية. جميع الحقوق محفوظة.
        </div>
      </div>
    </footer>
  );
};

export default Footer;

