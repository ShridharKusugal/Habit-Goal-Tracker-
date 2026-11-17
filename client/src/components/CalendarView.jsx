import React, { useState } from 'react';
import { Calendar as CalendarIcon, CheckCircle2, XCircle, ChevronLeft, ChevronRight } from 'lucide-react';

export default function CalendarView({ historyData, habits, onToggleComplete }) {
  const [selectedDay, setSelectedDay] = useState(null);

  if (!historyData || !historyData.days) {
    return (
      <div className="card">
        <p style={{ color: 'var(--text-muted)' }}>Loading historical records...</p>
      </div>
    );
  }

  const days = historyData.days;
  const currentSelected = selectedDay || days[days.length - 1];

  const getLevelClass = (pct) => {
    if (pct === 0) return 'level-0';
    if (pct < 40) return 'level-1';
    if (pct < 70) return 'level-2';
    if (pct < 100) return 'level-3';
    return 'level-4';
  };

  const dayOfWeekHeaders = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  return (
    <div className="card calendar-card">
      <div className="calendar-header">
        <div>
          <h3 className="section-title">
            <CalendarIcon size={20} color="var(--primary)" />
            <span>Habit Activity & Consistency Matrix</span>
          </h3>
          <p className="section-subtitle">
            Visual activity calendar showing daily completion rates
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Legend:</span>
          <span className="badge level-0" style={{ fontSize: '0.7rem' }}>0%</span>
          <span className="badge level-1" style={{ fontSize: '0.7rem' }}>&lt;40%</span>
          <span className="badge level-2" style={{ fontSize: '0.7rem' }}>&lt;70%</span>
          <span className="badge level-3" style={{ fontSize: '0.7rem' }}>&lt;100%</span>
          <span className="badge level-4" style={{ fontSize: '0.7rem' }}>100%</span>
        </div>
      </div>

      {/* Calendar Grid */}
      <div className="calendar-grid-header">
        {dayOfWeekHeaders.map((d) => (
          <div key={d}>{d}</div>
        ))}
      </div>

      <div className="calendar-grid-days">
        {days.map((dayItem) => {
          const isSelected = currentSelected?.date === dayItem.date;
          const levelClass = getLevelClass(dayItem.percentage);
          const dayNumber = new Date(dayItem.date + 'T00:00:00').getDate();

          return (
            <div
              key={dayItem.date}
              className={`calendar-day-cell ${levelClass} ${isSelected ? 'selected' : ''}`}
              onClick={() => setSelectedDay(dayItem)}
              title={`${dayItem.date}: ${dayItem.completed_count}/${dayItem.total_active} completed (${dayItem.percentage}%)`}
            >
              <span>{dayNumber}</span>
              <span style={{ fontSize: '0.65rem', opacity: 0.85 }}>
                {dayItem.completed_count > 0 ? `${dayItem.percentage}%` : '-'}
              </span>
            </div>
          );
        })}
      </div>

      {/* Selected Day Details Inspector */}
      {currentSelected && (
        <div style={{ 
          marginTop: '1.5rem', 
          padding: '1.25rem', 
          backgroundColor: 'var(--bg-surface-subtle)', 
          borderRadius: 'var(--radius-md)',
          border: '1px solid var(--border-subtle)'
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
            <h4 style={{ fontSize: '1rem', fontWeight: 700 }}>
              Activity Record for {new Date(currentSelected.date + 'T00:00:00').toLocaleDateString('en-US', {
                weekday: 'long',
                month: 'long',
                day: 'numeric',
                year: 'numeric'
              })}
            </h4>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <span className="badge badge-productivity">
                {currentSelected.completed_count} / {currentSelected.total_active} Completed
              </span>
              <span className="badge badge-health">
                {currentSelected.percentage}% Rate
              </span>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '0.75rem' }}>
            {habits.map((habit) => {
              const wasCompleted = currentSelected.completed_habit_ids.includes(habit.id);
              return (
                <div
                  key={habit.id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '0.75rem 1rem',
                    backgroundColor: 'var(--bg-surface)',
                    borderRadius: 'var(--radius-sm)',
                    border: '1px solid var(--border-subtle)'
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                    {wasCompleted ? (
                      <CheckCircle2 size={18} color="var(--success)" />
                    ) : (
                      <XCircle size={18} color="var(--text-dim)" />
                    )}
                    <span style={{ 
                      fontSize: '0.875rem', 
                      fontWeight: 600,
                      color: wasCompleted ? 'var(--text-main)' : 'var(--text-muted)'
                    }}>
                      {habit.name}
                    </span>
                  </div>

                  <span className={`badge ${wasCompleted ? 'badge-health' : 'badge-general'}`} style={{ fontSize: '0.7rem' }}>
                    {wasCompleted ? 'Done' : 'Missed'}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
