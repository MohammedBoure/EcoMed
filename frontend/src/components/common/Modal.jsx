/**
 * frontend/src/components/common/Modal.jsx
 * ----------------------------------------
 * نافذة منبثقة تفاعلية للنماذج وتفاصيل السجلات وفق معايير التصميم الرسمية.
 */

import React, { useEffect } from 'react';
import { useLanguage } from '../../context/LanguageContext';
import { X } from 'lucide-react';

export const Modal = ({ isOpen, onClose, title, children, maxWidth = '650px' }) => {
  const { t } = useLanguage();

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div
        className="modal-dialog"
        style={{ maxWidth, borderRadius: '0px' }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-header" style={{ borderRadius: '0px' }}>
          <h3 className="modal-title">{title}</h3>
          <button
            onClick={onClose}
            className="modal-close"
            title={t('qrCloseEsc', 'إغلاق النافذة (Esc)')}
            style={{ borderRadius: '0px' }}
          >
            <X size={20} />
          </button>
        </div>
        <div className="modal-body">{children}</div>
      </div>
    </div>
  );
};

export default Modal;
