import React from 'react';

export default function Sparkline({ recentCompletions = [], totalCompletions = 0 }) {
  // Generate the last 7 days dates (YYYY-MM-DD)
  const today = new Date();
  const last7Days = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    last7Days.push(d.toISOString().split('T')[0]);
  }

  const completionSet = new Set(recentCompletions);

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
      <span style={{ fontSize: '0.72rem', color: 'var(--text-dim)', fontWeight: 600, marginRight: '0.15rem' }}>
        7d:
      </span>
      <div className="sparkline-dots">
        {last7Days.map((dateStr, idx) => {
          const isDone = completionSet.has(dateStr);
          const isToday = idx === 6;
          return (
            <div
              key={dateStr}
              className={`sparkline-dot ${isDone ? 'done' : ''}`}
              title={`${dateStr}: ${isDone ? 'Completed' : 'Missed'}${isToday ? ' (Today)' : ''}`}
              style={{
                width: isToday ? '9px' : '7px',
                height: isToday ? '9px' : '7px',
                borderRadius: '9999px',
                backgroundColor: isDone ? 'var(--success)' : '#e2e8f0',
                border: isToday ? '1.5px solid #cbd5e1' : 'none',
              }}
            />
          );
        })}
      </div>
    </div>
  );
}

