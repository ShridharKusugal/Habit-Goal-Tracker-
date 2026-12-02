import React, { useState, useEffect } from 'react';
import { ArrowLeft, ArrowRight, CircleCheck, CircleDashed } from 'lucide-react';
import { habitApi } from '../services/api';
import {
  getLocalDateISO,
  shiftLocalDate,
  formatDisplayDate,
  parseLocalDate,
  getMondayFirstWeekday,
} from '../utils/dateUtils';

const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export default function CalendarView({ historyData, habits, targetDate }) {
  const [windowOffset, setWindowOffset] = useState(0);
  const [pagedHistory, setPagedHistory] = useState(null);
  const [selectedDay, setSelectedDay] = useState(null);

  useEffect(() => {
    setWindowOffset(0);
    setPagedHistory(null);
    setSelectedDay(null);
  }, [historyData]);

  const handleShiftWindow = async (delta) => {
    const nextOffset = Math.max(0, windowOffset + delta);
    if (nextOffset === 0) {
      setWindowOffset(0);
      setPagedHistory(null);
      setSelectedDay(null);
      return;
    }

    const baseEnd = targetDate || getLocalDateISO();
    const endDate = shiftLocalDate(baseEnd, -(nextOffset * 35));
    const startDate = shiftLocalDate(endDate, -34);

    try {
      const res = await habitApi.getHistory(startDate, endDate);
      setWindowOffset(nextOffset);
      setPagedHistory(res);
      setSelectedDay(null);
    } catch (err) {
      console.error('Failed to shift calendar window:', err);
    }
  };

  const activeData = pagedHistory || historyData;
  if (!activeData || !activeData.days) {
    return (
      <div className="card">
        <div className="skeleton" style={{ height: '320px' }} />
      </div>
    );
  }

  const days = activeData.days;
  const leadingPadCount = days.length > 0 ? getMondayFirstWeekday(days[0].date) : 0;
  const currentSelected = selectedDay || days[days.length - 1];

  const getLevelClass = (pct, completedCount) => {
    if (completedCount === 0 || pct === 0) return 'level-0';
    if (pct < 40) return 'level-1';
    if (pct < 75) return 'level-2';
    if (pct < 100) return 'level-3';
    return 'level-4';
  };

  const completedList = habits.filter((h) => currentSelected?.completed_habit_ids.includes(h.id));
  const incompleteList = habits.filter((h) => !currentSelected?.completed_habit_ids.includes(h.id));

  return (
    <div className="calendar-layout">
      {/* Left: 35-Day Calendar Matrix */}
      <div className="card">
        <div className="section-header">
          <div>
            <h3 className="section-title">35-Day Activity Calendar</h3>
            <p className="section-subtitle">
              {formatDisplayDate(activeData.start_date, { month: 'short', day: 'numeric' })} –{' '}
              {formatDisplayDate(activeData.end_date, { month: 'short', day: 'numeric', year: 'numeric' })}
            </p>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <button
              type="button"
              className="btn-icon"
              style={{ border: '1px solid var(--border)' }}
              onClick={() => handleShiftWindow(1)}
              title="Previous 35 days"
              aria-label="Previous 35 days"
            >
              <ArrowLeft size={15} />
            </button>
            <button
              type="button"
              className="btn-icon"
              style={{ border: '1px solid var(--border)' }}
              onClick={() => handleShiftWindow(-1)}
              disabled={windowOffset === 0}
              title="Next 35 days"
              aria-label="Next 35 days"
            >
              <ArrowRight size={15} />
            </button>
          </div>
        </div>

        <div className="calendar-grid-header">
          {WEEKDAYS.map((d) => (
            <div key={d}>{d}</div>
          ))}
        </div>

        <div className="calendar-grid-days">
          {Array.from({ length: leadingPadCount }).map((_, idx) => (
            <div key={`pad-${idx}`} className="calendar-day-cell empty-pad" aria-hidden="true" />
          ))}

          {days.map((dayItem) => {
            const isSelected = currentSelected?.date === dayItem.date;
            const levelClass = getLevelClass(dayItem.percentage, dayItem.completed_count);
            const dt = parseLocalDate(dayItem.date);
            const dayNumber = dt.getDate();

            return (
              <button
                key={dayItem.date}
                type="button"
                className={`calendar-day-cell ${levelClass} ${isSelected ? 'selected' : ''}`}
                onClick={() => setSelectedDay(dayItem)}
                title={`${formatDisplayDate(dayItem.date)}: ${dayItem.completed_count}/${dayItem.total_active} (${dayItem.percentage}%)`}
              >
                <span>{dayNumber}</span>
                <span style={{ fontSize: '10px', opacity: 0.85, fontWeight: 500 }}>
                  {dayItem.completed_count > 0 ? `${Math.round(dayItem.percentage)}%` : '0%'}
                </span>
              </button>
            );
          })}
        </div>

        <div className="heatmap-footer">
          <div className="heatmap-legend">
            <span className="legend-item">
              <span className="legend-swatch heatmap-cell level-0" /> 0%
            </span>
            <span className="legend-item">
              <span className="legend-swatch heatmap-cell level-2" /> Partial
            </span>
            <span className="legend-item">
              <span className="legend-swatch heatmap-cell level-4" /> 100%
            </span>
          </div>
          <span>{activeData.total_completions_in_period} total completions</span>
        </div>
      </div>

      {/* Right: Selected Day Details Side Panel */}
      <div className="card">
        {currentSelected ? (
          <>
            <div>
              <h3 className="section-title">
                {formatDisplayDate(currentSelected.date, {
                  weekday: 'long',
                  month: 'short',
                  day: 'numeric',
                  year: 'numeric',
                })}
              </h3>
              <p className="section-subtitle">Recorded habit activity for this date</p>
            </div>

            <div className="day-summary-stats">
              <div className="day-stat-box">
                <div className="day-stat-label">Scheduled Active</div>
                <div className="day-stat-val">{currentSelected.total_active}</div>
              </div>
              <div className="day-stat-box">
                <div className="day-stat-label">Completion Rate</div>
                <div className="day-stat-val" style={{ color: 'var(--primary)' }}>
                  {Math.round(currentSelected.percentage)}%
                </div>
              </div>
              <div className="day-stat-box">
                <div className="day-stat-label">Completed</div>
                <div className="day-stat-val" style={{ color: 'var(--success)' }}>
                  {currentSelected.completed_count}
                </div>
              </div>
              <div className="day-stat-box">
                <div className="day-stat-label">Incomplete</div>
                <div className="day-stat-val" style={{ color: 'var(--text-secondary)' }}>
                  {Math.max(0, currentSelected.total_active - currentSelected.completed_count)}
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', maxHeight: '360px', overflowY: 'auto' }}>
              {habits.length === 0 ? (
                <p style={{ fontSize: '13px', color: 'var(--text-muted)' }}>No habits recorded.</p>
              ) : (
                <>
                  {completedList.map((habit) => (
                    <div
                      key={habit.id}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        padding: '9px 12px',
                        backgroundColor: 'var(--bg-subtle)',
                        borderRadius: '8px',
                        border: '1px solid var(--border)',
                      }}
                    >
                      <span style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', fontWeight: 500, color: 'var(--text-main)' }}>
                        <CircleCheck size={16} color="var(--success)" />
                        {habit.name}
                      </span>
                      <span className="badge badge-success">Completed</span>
                    </div>
                  ))}
                  {incompleteList.map((habit) => (
                    <div
                      key={habit.id}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        padding: '9px 12px',
                        backgroundColor: 'var(--bg-card)',
                        borderRadius: '8px',
                        border: '1px solid var(--border)',
                      }}
                    >
                      <span style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', fontWeight: 500, color: 'var(--text-secondary)' }}>
                        <CircleDashed size={16} color="var(--text-muted)" />
                        {habit.name}
                      </span>
                      <span className="badge badge-neutral">Incomplete</span>
                    </div>
                  ))}
                </>
              )}
            </div>
          </>
        ) : null}
      </div>
    </div>
  );
}
