/**
 * frontend/src/components/common/StatusBadge.jsx
 * ----------------------------------------------
 * شارة الحالة الحادة الكلاسيكية (Sharp Classic Status Badge)
 * تدعم الترجمة الفورية باللغتين العربية والفرنسية لجميع حالات الشحنات والاتفاقيات.
 */

import React from 'react';
import { useLanguage } from '../../context/LanguageContext';

const STATUS_DEFINITIONS = {
  // Collection & Pickups
  REQUESTED: { ar: 'تم تقديم الطلب', fr: 'Demande Soumise', variant: 'warning' },
  PENDING: { ar: 'قيد الانتظار', fr: 'En Attente', variant: 'warning' },
  APPROVED: { ar: 'تمت الموافقة', fr: 'Approuvé', variant: 'info' },
  SCHEDULED: { ar: 'مجدول للإرسال', fr: 'Planifié', variant: 'info' },
  ASSIGNED: { ar: 'تم إسناد الشاحنة', fr: 'Chauffeur Assigné', variant: 'info' },
  TRUCK_DISPATCHED: { ar: 'الشاحنة في المسار', fr: 'En Transit', variant: 'info' },
  COLLECTED: { ar: 'تم الاستلام الميداني', fr: 'Collecté sur Site', variant: 'warning' },
  RECEIVED_AT_FACILITY: { ar: 'وصل للمنشأة', fr: 'Reçu au Centre', variant: 'info' },
  TREATED: { ar: 'تم الحرق والمعالجة', fr: 'Traité & Incinéré', variant: 'success' },
  TREATED_INCINERATED: { ar: 'تم الحرق (+1200°C)', fr: 'Incinéré (+1200°C)', variant: 'success' },
  COMPLETED: { ar: 'مكتمل ومعتمد', fr: 'Terminé & Certifié', variant: 'success' },
  CERTIFIED: { ar: 'شهادة معتمدة (QR)', fr: 'Certifié Conforme (QR)', variant: 'success' },
  CANCELLED: { ar: 'ملغى', fr: 'Annulé', variant: 'danger' },

  // Conventions
  ACTIVE: { ar: 'ساري ومفعّل', fr: 'Actif & En Vigueur', variant: 'success' },
  EXPIRING_SOON: { ar: 'يقترب من الانتهاء', fr: 'Expire Bientôt', variant: 'warning' },
  EXPIRED: { ar: 'منتهي الصلاحية', fr: 'Expiré', variant: 'danger' },
  DRAFT: { ar: 'مسودة عقد', fr: 'Brouillon', variant: 'neutral' },
  TERMINATED: { ar: 'مفسوخ', fr: 'Résilié', variant: 'danger' },

  // Invoices & Finances
  PAID: { ar: 'مسدد بالكامل', fr: 'Payé Intégralement', variant: 'success' },
  PARTIALLY_PAID: { ar: 'مسدد جزئياً', fr: 'Partiellement Payé', variant: 'warning' },
  SENT: { ar: 'مرسلة وغير مسددة', fr: 'Émise / Impayée', variant: 'danger' },
  UNPAID: { ar: 'غير مسدد', fr: 'Impayé', variant: 'danger' },
  OVERDUE: { ar: 'متأخر عن الاستحقاق', fr: 'En Retard', variant: 'danger' },

  // Incineration batches
  IN_PROGRESS: { ar: 'قيد الحرق والاشتعال (+1200°C)', fr: 'Incinération en cours (+1200°C)', variant: 'fire' },

  // Accounts
  INACTIVE: { ar: 'معطّل', fr: 'Inactif', variant: 'danger' },
};

export const StatusBadge = ({ status, customLabel = null }) => {
  const { language } = useLanguage();
  const normalizedKey = (status || '').toUpperCase();
  const meta = STATUS_DEFINITIONS[normalizedKey] || {
    ar: status || 'غير محدد',
    fr: status || 'Non Spécifié',
    variant: 'neutral',
  };

  const label = customLabel || (language === 'fr' ? meta.fr : meta.ar);

  return (
    <span
      className={`badge badge-${meta.variant}`}
      style={{
        borderRadius: '0px',
        fontWeight: 700,
        letterSpacing: '0.01em',
        fontFamily: 'inherit',
      }}
    >
      <span className="badge-dot" style={{ borderRadius: '0px' }}></span>
      <span>{label}</span>
    </span>
  );
};

export default StatusBadge;
