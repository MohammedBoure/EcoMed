/**
 * frontend/src/components/common/SignatureCanvas.jsx
 * --------------------------------------------------
 * لوحة رسم وتوثيق التوقيع الإلكتروني اللحظي عبر الشاشة (Touch / Mouse Canvas)
 * لتوقيع مسؤولي المخابر والعيادات والسائقين على وصولات الاستلام الميداني BSD.
 */

import React, { useRef, useState, useEffect } from 'react';
import { useLanguage } from '../../context/LanguageContext';
import { RotateCcw, PenTool, CheckCircle2 } from 'lucide-react';

export const SignatureCanvas = ({ onSave, onClear, initialData = null, readOnly = false, label }) => {
  const { t } = useLanguage();
  const canvasRef = useRef(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [, setHasSignature] = useState(false);

  const displayLabel = label || t('btnSign', 'التوقيع الإلكتروني');

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    ctx.lineWidth = 2.5;
    ctx.lineCap = 'round';
    ctx.strokeStyle = '#0f172a';

    if (initialData) {
      const img = new Image();
      img.onload = () => {
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        setHasSignature(true);
      };
      img.src = initialData;
    }
  }, [initialData]);

  const getCoordinates = (e) => {
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    if (e.touches && e.touches.length > 0) {
      return {
        x: e.touches[0].clientX - rect.left,
        y: e.touches[0].clientY - rect.top,
      };
    }
    return {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    };
  };

  const startDrawing = (e) => {
    if (readOnly) return;
    const { x, y } = getCoordinates(e);
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    ctx.beginPath();
    ctx.moveTo(x, y);
    setIsDrawing(true);
  };

  const draw = (e) => {
    if (!isDrawing || readOnly) return;
    e.preventDefault();
    const { x, y } = getCoordinates(e);
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    ctx.lineTo(x, y);
    ctx.stroke();
    setHasSignature(true);
  };

  const stopDrawing = () => {
    if (!isDrawing) return;
    setIsDrawing(false);
    if (onSave && canvasRef.current) {
      const dataUrl = canvasRef.current.toDataURL('image/png');
      onSave(dataUrl);
    }
  };

  const clearCanvas = () => {
    if (readOnly) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    setHasSignature(false);
    if (onClear) onClear();
    if (onSave) onSave(null);
  };

  return (
    <div style={{ border: '1px solid #cbd5e1', borderRadius: '0px', padding: '14px', background: '#ffffff' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
        <label className="form-label" style={{ marginBottom: 0 }}>
          <PenTool size={16} color="#0f766e" />
          <span>{displayLabel}</span>
        </label>
        {!readOnly && (
          <button
            type="button"
            onClick={clearCanvas}
            className="btn btn-secondary btn-sm"
          >
            <RotateCcw size={13} />
            <span>{t('btnResign', 'إعادة التوقيع')}</span>
          </button>
        )}
      </div>

      <canvas
        ref={canvasRef}
        width={420}
        height={150}
        onMouseDown={startDrawing}
        onMouseMove={draw}
        onMouseUp={stopDrawing}
        onMouseLeave={stopDrawing}
        onTouchStart={startDrawing}
        onTouchMove={draw}
        onTouchEnd={stopDrawing}
        style={{
          border: '1px dashed #94a3b8',
          borderRadius: '0px',
          width: '100%',
          maxWidth: '420px',
          height: '150px',
          touchAction: 'none',
          cursor: readOnly ? 'default' : 'crosshair',
          background: '#f8fafc',
          display: 'block',
        }}
      />
      {!readOnly && (
        <small style={{ display: 'flex', alignItems: 'center', gap: '4px', color: '#64748b', marginTop: '6px', fontSize: '0.8rem' }}>
          <CheckCircle2 size={13} color="#059669" />
          <span>{t('certifiedSignatureNotice', 'وقّع بإصبعك على شاشة اللمس أو بواسطة الفأرة لتوثيق استمارة الـ BSD رسمياً.')}</span>
        </small>
      )}
    </div>
  );
};

export default SignatureCanvas;
