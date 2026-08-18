/**
 * frontend/src/components/common/StatusBadge.jsx
 * ----------------------------------------------
 * وسم الحالة لتوضيح سير العمليات (طلبات الجمع، الاتفاقيات، الفواتير، ودفعات الحرق).
 */

import React from 'react';

const STATUS_MAP = {
  // حالات طلبات الجمع
  REQUESTED: { label: 'تم تقديم الطلب', variant: 'warning' },
  APPROVED: { label: 'تمت الموافقة', variant: 'info' },
  SCHEDULED: { label: 'مجدول للإرسال', variant: 'info' },
  TRUCK_DISPATCHED: { label: 'الشاحنة في المسار', variant: 'info' },
  COLLECTED: { label: 'تم الاستلام الميداني', variant: 'warning' },
  RECEIVED_AT_FACILITY: { label: 'وصلت للمنشأة', variant: 'info' },
  TREATED_INCINERATED: { label: 'تمت المعالجة والحرق', variant: 'success' },
  CANCELLED: { label: 'ملغى', variant: 'danger' },

  // حالات الاتفاقيات
  ACTIVE: { label: 'ساري ومفعّل', variant: 'success' },
  EXPIRING_SOON: { label: 'قارب على الانتهاء (30 يوم)', variant: 'warning' },
  EXPIRED: { label: 'منتهي الصلاحية', variant: 'danger' },
  DRAFT: { label: 'مسودة', variant: 'neutral' },
  TERMINATED: { label: 'مفسوخ', variant: 'danger' },

  // حالات الفواتير
  PAID: { label: 'مسددة بالكامل', variant: 'success' },
  PARTIALLY_PAID: { label: 'مسددة جزئياً', variant: 'warning' },
  SENT: { label: 'مرسلة وغير مسددة', variant: 'danger' },
  OVERDUE: { label: 'متأخرة عن الاستحقاق', variant: 'danger' },

  // حالات دفعات الحرق
  IN_PROGRESS: { label: 'قيد الحرق والاشتعال (+1200°C)', variant: 'fire' },
  COMPLETED: { label: 'مكتملة ومبردة', variant: 'success' },
};

export const StatusBadge = ({ status, customLabel = null }) => {
  const meta = STATUS_MAP[status] || { label: status || 'غير محدد', variant: 'neutral' };
  const label = customLabel || meta.label;

  return (
    <span className={`badge badge-${meta.variant}`}>
      <span className="badge-dot"></span>
      <span>{label}</span>
    </span>
  );
};

export default StatusBadge;

