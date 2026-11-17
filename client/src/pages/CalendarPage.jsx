import React from 'react';
import { Calendar as CalendarIcon, History, Info } from 'lucide-react';
import CalendarView from '../components/CalendarView';

export default function CalendarPage({ historyData, habits, onToggleComplete }) {
  const totalCompletions = historyData?.total_completions_in_period || 0;

  return (
    <div>
      <div className="section-header" style={{ marginBottom: '1.75rem' }}>
        <div>
          <h2 className="section-title">
            <History size={24} color="var(--primary)" />
            <span>Calendar & Historical Records</span>
          </h2>
          <p className="section-subtitle">
            Review past completion streaks, consistency rates, and historical logs
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <span className="badge badge-productivity" style={{ fontSize: '0.85rem', padding: '0.4rem 0.85rem' }}>
            {totalCompletions} Total Completions in Period
          </span>
        </div>
      </div>

      {/* Calendar Matrix View */}
      <CalendarView
        historyData={historyData}
        habits={habits}
        onToggleComplete={onToggleComplete}
      />
    </div>
  );
}

