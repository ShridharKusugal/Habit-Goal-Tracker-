import React from 'react';
import { Menu, Search, Calendar as CalendarIcon, Plus, ChevronLeft, ChevronRight, RotateCcw } from 'lucide-react';

export default function Header({ 
  onToggleSidebar, 
  searchQuery, 
  setSearchQuery, 
  onOpenNewModal,
  targetDate,
  setTargetDate
}) {
  const todayStr = new Date().toISOString().split('T')[0];
  const isToday = targetDate === todayStr;

  const handlePrevDay = () => {
    const current = new Date(targetDate + 'T00:00:00');
    current.setDate(current.getDate() - 1);
    setTargetDate(current.toISOString().split('T')[0]);
  };

  const handleNextDay = () => {
    const current = new Date(targetDate + 'T00:00:00');
    current.setDate(current.getDate() + 1);
    setTargetDate(current.toISOString().split('T')[0]);
  };

  const handleResetToday = () => {
    setTargetDate(todayStr);
  };

  const formattedDate = new Date(targetDate + 'T00:00:00').toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  });

  return (
    <header className="top-header">
      <div className="header-left">
        <button 
          className="btn-icon menu-toggle" 
          onClick={onToggleSidebar}
          aria-label="Toggle menu"
        >
          <Menu size={22} />
        </button>

        {/* Interactive Date Stepper */}
        <div className="date-navigator">
          <button 
            className="date-nav-btn" 
            onClick={handlePrevDay} 
            title="Previous Day"
            aria-label="Previous Day"
          >
            <ChevronLeft size={16} />
          </button>

          <div className="date-nav-current">
            <CalendarIcon size={15} color="var(--primary)" />
            <span>{isToday ? `Today (${formattedDate})` : formattedDate}</span>
          </div>

          <button 
            className="date-nav-btn" 
            onClick={handleNextDay} 
            title="Next Day"
            aria-label="Next Day"
          >
            <ChevronRight size={16} />
          </button>

          {!isToday && (
            <button
              onClick={handleResetToday}
              className="btn btn-secondary btn-sm"
              style={{ padding: '0.2rem 0.5rem', fontSize: '0.72rem', borderRadius: '9999px', marginLeft: '0.25rem' }}
              title="Jump back to today"
            >
              <RotateCcw size={11} /> Today
            </button>
          )}
        </div>
      </div>

      {/* Global Command Search */}
      <div className="header-search">
        <Search size={16} className="search-icon" />
        <input 
          type="text" 
          placeholder="Search habits or keywords..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
        <span className="header-search-badge">⌘K</span>
      </div>

      {/* Header Actions */}
      <div className="header-actions">
        <button 
          className="btn btn-primary btn-sm"
          onClick={onOpenNewModal}
        >
          <Plus size={16} />
          <span>Add Habit</span>
        </button>
      </div>
    </header>
  );
}
