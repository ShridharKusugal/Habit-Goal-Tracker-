import React, { useState, useEffect } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { habitApi } from '../services/api';
import {
  getLocalDateISO,
  shiftLocalDate,
  formatDisplayDate,
  getMondayFirstWeekday,
} from '../utils/dateUtils';

const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export default function ActivityWidget({ historyData, targetDate }) {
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
      console.error('Failed to load activity window:', err);
    }
  };

  const activeData = pagedHistory || historyData;
  const days = activeData?.days?.slice(-35) || [];
  const leadingEmptyCount = days.length > 0 ? getMondayFirstWeekday(days[0].date) : 0;

  const getLevelClass = (pct, completedCount) => {
    if (completedCount === 0 || pct === 0) return 'level-0';
    if (pct < 40) return 'level-1';
    if (pct < 75) return 'level-2';
    if (pct < 100) return 'level-3';
    return 'level-4';
  };

  const activeSelected = selectedDay || days[days.length - 1];

  return (
    <div className="card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
      <div className="section-header" style={{ marginBottom: '4px' }}>
        <div>
          <h3 className="section-title">35-Day Activity</h3>
          <p className="section-subtitle">
            {activeData?.total_completions_in_period || 0} completions in period
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
          <button
            type="button"
            className="btn-icon"
            style={{ border: '1px solid var(--border)' }}
            onClick={() => handleShiftWindow(1)}
            title="Previous 35 days"
            aria-label="Previous 35 days"
          >
            <ArrowLeft size={14} />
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
            <ArrowRight size={14} />
          </button>
        </div>
      </div>

      <div>
        <div className="heatmap-weekdays">
          {WEEKDAYS.map((day) => (
            <div key={day}>{day}</div>
          ))}
        </div>

        <div className="heatmap-grid">
          {Array.from({ length: leadingEmptyCount }).map((_, idx) => (
            <div key={`pad-${idx}`} className="heatmap-cell empty-pad" aria-hidden="true" />
          ))}

          {days.map((dayItem) => {
            const levelClass = getLevelClass(dayItem.percentage, dayItem.completed_count);
            const isSelected = activeSelected?.date === dayItem.date;
            const dateLabel = formatDisplayDate(dayItem.date, { month: 'short', day: 'numeric', year: 'numeric' });
            return (
              <button
                key={dayItem.date}
                type="button"
                className={`heatmap-cell ${levelClass} ${isSelected ? 'selected' : ''}`}
                onClick={() => setSelectedDay(dayItem)}
                title={`${dateLabel}: ${dayItem.completed_count}/${dayItem.total_active} completed (${dayItem.percentage}%)`}
                aria-label={`${dateLabel}: ${dayItem.percentage}% completed`}
              />
            );
          })}
        </div>
      </div>

      <div className="heatmap-footer">
        <div className="heatmap-legend">
          <span className="legend-item">
            <span className="legend-swatch heatmap-cell level-0" /> Missed
          </span>
          <span className="legend-item">
            <span className="legend-swatch heatmap-cell level-2" /> Partial
          </span>
          <span className="legend-item">
            <span className="legend-swatch heatmap-cell level-4" /> Done
          </span>
        </div>

        {activeSelected && (
          <span style={{ fontWeight: 500, color: 'var(--text-main)' }}>
            {formatDisplayDate(activeSelected.date, { month: 'short', day: 'numeric' })}:{' '}
            {activeSelected.completed_count}/{activeSelected.total_active} ({activeSelected.percentage}%)
          </span>
        )}
      </div>
    </div>
  );
}
