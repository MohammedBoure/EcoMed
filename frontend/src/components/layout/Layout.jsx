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
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh', direction: 'rtl' }}>
      <Navbar />

      <div style={{ display: 'flex', flex: 1 }}>
        {showSidebar && <Sidebar />}

        <main style={{ flex: 1, padding: '2rem', backgroundColor: '#f4f6f8', overflowY: 'auto' }}>
          <div style={{ maxWidth: '1360px', margin: '0 auto' }}>
            {children}
          </div>
        </main>
      </div>

      <Footer />
    </div>
  );
};

export default Layout;

