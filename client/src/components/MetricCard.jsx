import React from 'react';

export default function MetricCard({
  title,
  value,
  subtitle,
  icon: Icon,
  iconBg = 'var(--primary-light)',
  iconColor = 'var(--primary)',
}) {
  return (
    <div className="metric-card">
      <div className="metric-top">
        <span className="metric-title">{title}</span>
        <div
          className="metric-icon-box"
          style={{ backgroundColor: iconBg, color: iconColor }}
        >
          {Icon && <Icon size={18} />}
        </div>
      </div>
      <div className="metric-value">{value}</div>
      {subtitle && <span className="metric-subtitle">{subtitle}</span>}
    </div>
  );
}
