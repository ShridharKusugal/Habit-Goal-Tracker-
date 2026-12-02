import React from 'react';
import { Clock, CircleCheck, PlusCircle, AlertCircle } from 'lucide-react';
import { formatDisplayDate } from '../utils/dateUtils';

function formatEventTime(isoTimestamp) {
  if (!isoTimestamp) return '';
  const dt = new Date(isoTimestamp);
  if (Number.isNaN(dt.getTime())) return '';
  return dt.toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
  });
}

export default function RecentActivity({ events = [] }) {
  const getEventBadge = (type) => {
    if (type === 'completed') {
      return {
        icon: CircleCheck,
        color: 'var(--success)',
        label: 'Completed',
      };
    }
    if (type === 'missed') {
      return {
        icon: AlertCircle,
        color: 'var(--warning)',
        label: 'Missed',
      };
    }
    return {
      icon: PlusCircle,
      color: 'var(--primary)',
      label: 'Created',
    };
  };

  return (
    <div className="card">
      <div className="section-header" style={{ marginBottom: '10px' }}>
        <div>
          <h3 className="section-title">Recent Activity</h3>
          <p className="section-subtitle">Latest habit events from stored records</p>
        </div>
        <Clock size={16} color="var(--text-muted)" />
      </div>

      {events.length === 0 ? (
        <div className="empty-state" style={{ padding: '28px 16px' }}>
          <p className="empty-title" style={{ fontSize: '14px' }}>No activity recorded yet</p>
          <p className="empty-desc" style={{ marginBottom: 0 }}>
            Create a habit or mark one completed to see your chronological timeline.
          </p>
        </div>
      ) : (
        <div className="timeline-list">
          {events.slice(0, 7).map((ev) => {
            const meta = getEventBadge(ev.event_type);
            const Icon = meta.icon;
            return (
              <div key={ev.id} className="timeline-item">
                <div className="timeline-dot-col">
                  <span className={`timeline-dot ${ev.event_type}`} />
                </div>
                <div className="timeline-content">
                  <div className="timeline-desc">{ev.description}</div>
                  <div className="timeline-meta">
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '3px', color: meta.color, fontWeight: 500 }}>
                      <Icon size={11} />
                      {meta.label}
                    </span>
                    <span>·</span>
                    <span>{formatDisplayDate(ev.date, { month: 'short', day: 'numeric' })}</span>
                    {ev.event_type !== 'missed' && formatEventTime(ev.timestamp) && (
                      <>
                        <span>·</span>
                        <span>{formatEventTime(ev.timestamp)}</span>
                      </>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
