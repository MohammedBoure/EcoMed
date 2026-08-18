/**
 * frontend/src/components/common/SignatureCanvas.jsx
 * --------------------------------------------------
 * لوحة رسم وتوثيق التوقيع الإلكتروني اللحظي عبر الشاشة (Touch / Mouse Canvas)
 * لتوقيع مسؤولي المخابر والعيادات والسائقين على وصولات الاستلام الميداني BSD.
 */

import React, { useRef, useState, useEffect } from 'react';

export const SignatureCanvas = ({ onSave, onClear, initialData = null, readOnly = false, label = "التوقيع الإلكتروني" }) => {
  const canvasRef = useRef(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [hasSignature, setHasSignature] = useState(false);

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
    <div style={{ border: '1px solid #cbd5e1', borderRadius: '8px', padding: '12px', background: '#ffffff' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
        <label style={{ fontWeight: 'bold' }}>{label}</label>
        {!readOnly && (
          <button
            type="button"
            onClick={clearCanvas}
            style={{ fontSize: '0.85rem', padding: '2px 8px', cursor: 'pointer' }}
          >
            مسح التوقيع
          </button>
        )}
      </div>

      <canvas
        ref={canvasRef}
        width={380}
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
          borderRadius: '4px',
          width: '100%',
          maxWidth: '380px',
          height: '150px',
          touchAction: 'none',
          cursor: readOnly ? 'default' : 'crosshair',
          background: '#f8fafc',
        }}
      />
      {!readOnly && (
        <small style={{ display: 'block', color: '#64748b', marginTop: '4px' }}>
          * وقّع بإصبعك أو بالفأرة داخل المربع أعلاه لتوثيق الاستلام رسمياً.
        </small>
      )}
    </div>
  );
};

export default SignatureCanvas;
