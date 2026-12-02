import React from 'react';
import CalendarView from '../components/CalendarView';

export default function CalendarPage({ historyData, habits, targetDate }) {
  return (
    <div>
      <div className="page-header">
        <div>
          <h2 className="page-title">Calendar &amp; Historical Records</h2>
          <p className="page-subtitle">
            Review historical activity, completion trends, and daily consistency.
          </p>
        </div>
      </div>

      <CalendarView
        historyData={historyData}
        habits={habits}
        targetDate={targetDate}
      />
    </div>
  );
}
