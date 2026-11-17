import React from 'react';
import { CheckCircle, AlertTriangle, Info } from 'lucide-react';

export default function Toast({ toast }) {
  if (!toast) return null;

  const icons = {
    success: <CheckCircle size={18} color="var(--success)" />,
    error: <AlertTriangle size={18} color="var(--danger)" />,
    info: <Info size={18} color="var(--primary)" />,
  };

  return (
    <div className="toast-container">
      <div className={`toast ${toast.type}`}>
        {icons[toast.type] || icons.info}
        <span>{toast.message}</span>
      </div>
    </div>
  );
}

