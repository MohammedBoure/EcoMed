/**
 * frontend/src/components/layout/Footer.jsx
 * -----------------------------------------
 * تذييل الصفحة الرسمي (New Classic Professional Footer)
 * مع بيانات الاعتماد البيئي والوزاري باللغتين العربية والفرنسية.
 */

import React from 'react';
import { useLanguage } from '../../context/LanguageContext';
import { ShieldCheck, Award } from 'lucide-react';

export const Footer = () => {
  const { t, isRTL } = useLanguage();

  return (
    <footer
      style={{
        backgroundColor: '#090d16',
        color: '#94a3b8',
        padding: '1.25rem 2rem',
        borderTop: '1px solid #1e293b',
        marginTop: 'auto',
        fontSize: '0.82rem',
        position: 'relative',
        zIndex: 1,
        borderRadius: '0px',
      }}
    >
      <div
        style={{
          maxWidth: '1440px',
          margin: '0 auto',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '1rem',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
          <div style={{ backgroundColor: '#047857', padding: '0.35rem', borderRadius: '0px', display: 'flex', alignItems: 'center' }}>
            <ShieldCheck size={18} color="#ffffff" />
          </div>
          <span style={{ color: '#f8fafc', fontWeight: 800, fontSize: '0.9rem' }}>
            {t('brandName', 'EcoMed')} — {t('brandSubtitle', 'المنظومة الوطنية لمعالجة وحرق النفايات الطبية')}
          </span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#cbd5e1', fontFamily: 'monospace', fontSize: '0.78rem' }}>
          <Award size={15} color="#2dd4bf" />
          <span>{t('officialPermit', 'الاعتماد البيئي: DEC-ENV-2024-18-0994')} (+1200°C High-Temp)</span>
        </div>

        <div style={{ color: '#64748b', fontSize: '0.76rem', fontFamily: 'monospace' }}>
          © {new Date().getFullYear()} EcoMed Algeria. {isRTL ? 'جميع الحقوق محفوظة' : 'Tous droits réservés.'}
        </div>
      </div>
    </footer>
  );
};

export default Footer;
