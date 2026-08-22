/**
 * frontend/src/components/layout/Layout.jsx
 * -----------------------------------------
 * الهيكل العام للصفحات (Master Layout) يجمع شريط التنقل العلوي، القائمة الجانبية،
 * الخلفية التفاعلية ثلاثية الأبعاد (3D Molecular Parallax)، والاتجاه اللغوي المتكيف.
 */

import React from 'react';
import Navbar from './Navbar';
import Sidebar from './Sidebar';
import Footer from './Footer';
import GeometricBackground from '../common/GeometricBackground';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';

export const Layout = ({ children, hideSidebar = false }) => {
  const { isAuthenticated } = useAuth();
  const { isRTL } = useLanguage();
  const showSidebar = isAuthenticated && !hideSidebar;

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        minHeight: '100vh',
        direction: isRTL ? 'rtl' : 'ltr',
        position: 'relative',
        backgroundColor: '#f8fafc',
      }}
    >
      {/* 3D Low-Poly Molecular Canvas Layer */}
      <GeometricBackground />

      {/* Navigation Header */}
      <Navbar />

      <div style={{ display: 'flex', flex: 1, position: 'relative', zIndex: 1 }}>
        {showSidebar && <Sidebar />}

        <main
          style={{
            flex: 1,
            padding: '1.75rem 2rem',
            overflowY: 'auto',
            minHeight: 'calc(100vh - 120px)',
          }}
        >
          <div style={{ maxWidth: '1440px', margin: '0 auto' }}>
            {children}
          </div>
        </main>
      </div>

      <Footer />
    </div>
  );
};

export default Layout;
