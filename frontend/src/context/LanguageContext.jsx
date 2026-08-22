/**
 * frontend/src/context/LanguageContext.jsx
 * ----------------------------------------
 * سياق إدارة اللغة والازدواجية اللغوية (العربية / الفرنسية)
 * مع التبديل الفوري للاتجاه (RTL / LTR) وإعادة تصيير النصوص ديناميكياً.
 */

import React, { createContext, useContext, useState, useEffect } from 'react';
import { ar } from '../locales/ar';
import { fr } from '../locales/fr';

const dictionaries = { ar, fr };

const LanguageContext = createContext(null);

export const LanguageProvider = ({ children }) => {
  const [language, setLanguageState] = useState(() => {
    return localStorage.getItem('ecomed_language') || 'ar';
  });

  const isRTL = language === 'ar';

  useEffect(() => {
    // تحديث اتجاه ولغة الصفحة في HTML root
    document.documentElement.dir = isRTL ? 'rtl' : 'ltr';
    document.documentElement.lang = language;
    localStorage.setItem('ecomed_language', language);
  }, [language, isRTL]);

  const setLanguage = (lang) => {
    if (lang === 'ar' || lang === 'fr') {
      setLanguageState(lang);
    }
  };

  const toggleLanguage = () => {
    setLanguageState((prev) => (prev === 'ar' ? 'fr' : 'ar'));
  };

  /**
   * دالة استخراج النص المترجم مع دعم القيم البديلة
   */
  const t = (key, fallback = '') => {
    const dict = dictionaries[language] || dictionaries.ar;
    if (dict && dict[key]) {
      return dict[key];
    }
    // Fallback to Arabic if missing in current dictionary
    if (dictionaries.ar && dictionaries.ar[key]) {
      return dictionaries.ar[key];
    }
    return fallback || key;
  };

  const value = {
    language,
    isRTL,
    setLanguage,
    toggleLanguage,
    t,
    dict: dictionaries[language] || dictionaries.ar,
  };

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
};

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};

export default LanguageContext;
