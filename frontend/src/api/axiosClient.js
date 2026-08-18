/**
 * frontend/src/api/axiosClient.js
 * -------------------------------
 * كائن Axios المركزي للاتصال بالخادم الخلفي مع دعم المصادقة التلقائية (JWT Bearer)
 * واعتراض الأخطاء وتجديد الرموز عند انتهاء الصلاحية.
 */

import axios from 'axios';

const baseURL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000/api/v1';

export const axiosClient = axios.create({
  baseURL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 30000,
});

// اعتراض الطلب لإرفاق رمز الـ Access Token تلقائياً
axiosClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('ecomed_access_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// اعتراض الاستجابة لمعالجة أخطاء التوثيق 401
axiosClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    if (error.response && error.response.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      const refreshToken = localStorage.getItem('ecomed_refresh_token');

      if (refreshToken) {
        try {
          // محاولة تجديد الجلسة
          const response = await axios.post(`${baseURL}/auth/refresh`, {
            refresh_token: refreshToken,
          });

          if (response.data && response.data.access_token) {
            localStorage.setItem('ecomed_access_token', response.data.access_token);
            originalRequest.headers.Authorization = `Bearer ${response.data.access_token}`;
            return axiosClient(originalRequest);
          }
        } catch (refreshErr) {
          // فشل التجديد -> مسح الجلسة والتحويل لصفحة الدخول
          localStorage.removeItem('ecomed_access_token');
          localStorage.removeItem('ecomed_refresh_token');
          localStorage.removeItem('ecomed_user');
          if (window.location.pathname !== '/login') {
            window.location.href = '/login';
          }
        }
      }
    }
    return Promise.reject(error);
  }
);

export default axiosClient;
