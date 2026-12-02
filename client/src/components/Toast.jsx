import React from 'react';
import { CircleCheck, AlertTriangle, Info } from 'lucide-react';

export default function Toast({ toast }) {
  if (!toast) return null;

  const icons = {
    success: <CircleCheck size={16} color="var(--success)" />,
    error: <AlertTriangle size={16} color="var(--danger)" />,
    info: <Info size={16} color="var(--primary)" />,
  };

  return (
    <div className="toast-container" role="status" aria-live="polite">
      <div className={`toast ${toast.type || 'info'}`}>
        {icons[toast.type] || icons.info}
        <span>{toast.message}</span>
      </div>
    </div>
  );
}
