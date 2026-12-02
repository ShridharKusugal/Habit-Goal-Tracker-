import React, { useRef } from 'react';
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
} from 'lucide-react';
import {
  getLocalDateISO,
  shiftLocalDate,
  formatDisplayDate,
} from '../utils/dateUtils';

export default function HeroProgress({
  userName = 'Shridhar',
  targetDate,
  setTargetDate,
}) {
  const dateInputRef = useRef(null);
  const todayStr = getLocalDateISO();
  const isToday = targetDate === todayStr;

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 18) return 'Good afternoon';
    return 'Good evening';
  };

  const formattedDate = formatDisplayDate(targetDate, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

  return (
    <div className="page-header">
      <div>
        <h2 className="page-title">
          {getGreeting()}, {userName}
        </h2>
        <p className="page-subtitle">
          Small steps today create meaningful progress tomorrow.
        </p>
      </div>

      <div className="date-control" aria-label="Selected date">
        <button
          type="button"
          className="date-step-btn"
          onClick={() => setTargetDate(shiftLocalDate(targetDate, -1))}
          title="Previous day"
          aria-label="Previous day"
        >
          <ChevronLeft size={15} />
        </button>

        <button
          type="button"
          className="date-picker-trigger"
          onClick={() => {
            if (dateInputRef.current?.showPicker) {
              dateInputRef.current.showPicker();
            } else {
              dateInputRef.current?.click();
            }
          }}
          title="Choose date"
        >
          <CalendarDays size={15} color="var(--primary)" />
          <span>{isToday ? `Today, ${formattedDate}` : formattedDate}</span>
        </button>

        <input
          ref={dateInputRef}
          type="date"
          value={targetDate}
          onChange={(e) => e.target.value && setTargetDate(e.target.value)}
          style={{
            position: 'absolute',
            opacity: 0,
            pointerEvents: 'none',
            width: 0,
            height: 0,
          }}
          tabIndex={-1}
          aria-hidden="true"
        />

        <button
          type="button"
          className="date-step-btn"
          onClick={() => setTargetDate(shiftLocalDate(targetDate, 1))}
          title="Next day"
          aria-label="Next day"
        >
          <ChevronRight size={15} />
        </button>

        {!isToday && (
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            style={{ padding: '4px 8px', marginLeft: '2px' }}
            onClick={() => setTargetDate(todayStr)}
            title="Return to today"
          >
            <RotateCcw size={12} />
            <span>Today</span>
          </button>
        )}
      </div>
    </div>
  );
}
