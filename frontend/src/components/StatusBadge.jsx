import React from 'react';

const statusConfig = {
  'Estable':        { cls: 'badge-stable',    dot: '#16a34a' },
  'Enfermo':        { cls: 'badge-sick',      dot: '#d97706' },
  'Grave':          { cls: 'badge-critical',  dot: '#dc2626' },
  'En tratamiento': { cls: 'badge-treatment', dot: '#7c3aed' },
  'Fallecido':      { cls: 'badge-deceased',  dot: '#64748b' },
  'Programada':     { cls: 'badge-scheduled', dot: '#2563eb' },
  'Completada':     { cls: 'badge-completed', dot: '#16a34a' },
  'Cancelada':      { cls: 'badge-cancelled', dot: '#dc2626' },
};

const StatusBadge = ({ status }) => {
  const config = statusConfig[status] || { cls: 'badge-deceased', dot: '#64748b' };
  return (
    <span className={`badge ${config.cls}`}>
      <span style={{ width: 6, height: 6, borderRadius: '50%', background: config.dot, display: 'inline-block' }} />
      {status}
    </span>
  );
};

export default StatusBadge;
