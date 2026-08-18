/**
 * frontend/src/main.jsx
 * ---------------------
 * نقطة انطلاق التطبيق في بيئة React DOM مع استيراد نظام التصميم الموحد.
 */

import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './index.css';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);

