/**
 * frontend/src/components/layout/Layout.jsx
 * -----------------------------------------
 * الهيكل العام للصفحات (Master Layout) يجمع شريط التنقل العلوي، القائمة الجانبية ومحتوى الصفحة.
 */

import React from 'react';
import Navbar from './Navbar';
import Sidebar from './Sidebar';
import Footer from './Footer';
import { useAuth } from '../../context/AuthContext';

export const Layout = ({ children, hideSidebar = false }) => {
  const { isAuthenticated } = useAuth();
  const showSidebar = isAuthenticated && !hideSidebar;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh', direction: 'rtl', fontFamily: 'system-ui, sans-serif' }}>
      <Navbar />

      <div style={{ display: 'flex', flex: 1 }}>
        {showSidebar && <Sidebar />}

        <main style={{ flex: 1, padding: '1.5rem 2rem', backgroundColor: '#f1f5f9', overflowY: 'auto' }}>
          {children}
        </main>
      </div>

      <Footer />
    </div>
  );
};

export default Layout;
