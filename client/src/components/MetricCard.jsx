import React from 'react';

export default function MetricCard({ 
  title, 
  value, 
  subtitle, 
  icon: Icon, 
  iconBg = 'rgba(0, 242, 254, 0.12)', 
  iconColor = 'var(--neon-cyan)',
  progress = null,
  progressColor = 'primary',
  badgeText = null
}) {
  return (
    <div className="metric-card">
      <div className="metric-header">
        <span className="metric-title">{title}</span>
        <div 
          className="metric-icon-box" 
          style={{ backgroundColor: iconBg, color: iconColor }}
        >
          {Icon && <Icon size={20} />}
        </div>
      </div>

      <div className="metric-value-row">
        <span className="metric-value">{value}</span>
        {badgeText && (
          <span className="badge badge-productivity" style={{ fontSize: '0.75rem', padding: '0.2rem 0.55rem' }}>
            {badgeText}
          </span>
        )}
      </div>

      {progress !== null && (
        <div className="progress-bar-container" style={{ margin: '0.25rem 0' }}>
          <div 
            className={`progress-bar-fill ${progressColor}`}
            style={{ width: `${Math.min(100, Math.max(0, progress))}%` }}
          />
        </div>
      )}

      {subtitle && <span className="metric-subtitle">{subtitle}</span>}
    </div>
  );
}
