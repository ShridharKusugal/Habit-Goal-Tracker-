import React from 'react';
import { BarChart3 } from 'lucide-react';

export default function WeeklyChart({ weeklyProgress }) {
  if (!weeklyProgress || !weeklyProgress.days) {
    return null;
  }

  const todayStr = new Date().toISOString().split('T')[0];

  return (
    <div className="card weekly-chart-card">
      <div className="section-header" style={{ marginBottom: '0.85rem' }}>
        <div>
          <h3 className="section-title">
            <BarChart3 size={20} color="var(--primary)" />
            <span>Weekly Progress Overview</span>
          </h3>
          <p className="section-subtitle">
            7-day completion consistency and daily breakdown
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <div style={{ textAlign: 'right' }}>
            <span style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-muted)' }}>7-Day Average</span>
            <div style={{ fontSize: '1.35rem', fontWeight: 800, color: 'var(--success-dark)' }}>
              {weeklyProgress.average_completion_rate}%
            </div>
          </div>
        </div>
      </div>

      <div className="weekly-grid">
        {weeklyProgress.days.map((day) => {
          const isToday = day.date === todayStr;
          const fillHeight = Math.min(100, Math.max(0, day.completion_percentage));

          return (
            <div 
              key={day.date} 
              className={`week-day-col ${isToday ? 'is-today' : ''}`}
              title={`${day.date} (${day.day_name}): ${day.completed_count}/${day.total_habits} habits completed (${day.completion_percentage}%)`}
            >
              <span className="week-day-name">{day.day_name}</span>

              {/* Vertical Bar Track */}
              <div className="week-day-bar-track">
                <div 
                  className="week-day-bar-fill" 
                  style={{ height: `${fillHeight}%` }}
                />
              </div>

              <div style={{ textAlign: 'center' }}>
                <span className="week-day-ratio">{day.completed_count}/{day.total_habits}</span>
                <div className="week-day-date">
                  {day.date.split('-').slice(1).join('/')}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
