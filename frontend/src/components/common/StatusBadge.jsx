/**
 * frontend/src/components/common/StatusBadge.jsx
 * ----------------------------------------------
 * وسم الحالة لتوضيح سير العمليات (طلبات الجمع، الاتفاقيات، الفواتير، ودفعات الحرق).
 */

import React from 'react';

const STATUS_MAP = {
  // حالات طلبات الجمع
  REQUESTED: { label: 'تم تقديم الطلب', bg: '#fef3c7', color: '#92400e' },
  APPROVED: { label: 'تمت الموافقة', bg: '#e0f2fe', color: '#0369a1' },
  SCHEDULED: { label: 'مجدول', bg: '#e0e7ff', color: '#3730a3' },
  TRUCK_DISPATCHED: { label: 'قيد إرسال الشاحنة', bg: '#ede9fe', color: '#6b21a8' },
  COLLECTED: { label: 'تم الاستلام الميداني', bg: '#fef9c3', color: '#854d0e' },
  RECEIVED_AT_FACILITY: { label: 'وصلت للمنشأة', bg: '#dbeafe', color: '#1e40af' },
  TREATED_INCINERATED: { label: 'تمت المعالجة والحرق', bg: '#dcfce7', color: '#166534' },
  CANCELLED: { label: 'ملغى', bg: '#fee2e2', color: '#991b1b' },

  // حالات الاتفاقيات
  ACTIVE: { label: 'ساري ومفعّل', bg: '#dcfce7', color: '#166534' },
  EXPIRING_SOON: { label: 'قارب على الانتهاء (30 يوم)', bg: '#ffedd5', color: '#c2410c' },
  EXPIRED: { label: 'منتهي الصلاحية', bg: '#fee2e2', color: '#991b1b' },
  DRAFT: { label: 'مسودة', bg: '#f1f5f9', color: '#475569' },
  TERMINATED: { label: 'مفسوخ', bg: '#f1f5f9', color: '#334155' },

  // حالات الفواتير
  PAID: { label: 'مسددة بالكامل', bg: '#dcfce7', color: '#166534' },
  PARTIALLY_PAID: { label: 'مسددة جزئياً', bg: '#fef9c3', color: '#854d0e' },
  SENT: { label: 'مرسلة وغير مسددة', bg: '#fee2e2', color: '#991b1b' },
  OVERDUE: { label: 'متأخرة عن الاستحقاق', bg: '#fecaca', color: '#b91c1c' },

  // حالات دفعات الحرق
  IN_PROGRESS: { label: 'قيد الحرق والاشتعال', bg: '#ffedd5', color: '#c2410c' },
  COMPLETED: { label: 'مكتملة ومبردة', bg: '#dcfce7', color: '#166534' },
};

export const StatusBadge = ({ status, customLabel = null }) => {
  const meta = STATUS_MAP[status] || { label: status || 'غير محدد', bg: '#f1f5f9', color: '#475569' };

  return (
    <span
      style={{
        display: 'inline-block',
        padding: '3px 10px',
        borderRadius: '9999px',
        fontSize: '0.82rem',
        fontWeight: '600',
        backgroundColor: meta.bg,
        color: meta.color,
        border: `1px solid ${meta.color}22`,
      }}
    >
      {customLabel || meta.label}
    </span>
  );
};

export default StatusBadge;
