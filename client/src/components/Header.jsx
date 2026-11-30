import React, { useState } from 'react';
import { Menu, Search, Calendar as CalendarIcon, Plus, ChevronLeft, ChevronRight, RotateCcw, Volume2, VolumeX, Cpu } from 'lucide-react';
import { toggleSound, isSoundEnabled } from '../utils/audio';

export default function Header({ 
  onToggleSidebar, 
  searchQuery, 
  setSearchQuery, 
  onOpenNewModal,
  targetDate,
  setTargetDate
}) {
  const [audioOn, setAudioOn] = useState(isSoundEnabled());
  const todayStr = new Date().toISOString().split('T')[0];
  const isToday = targetDate === todayStr;

  const handleToggleAudio = () => {
    const newState = toggleSound();
    setAudioOn(newState);
  };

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
          <Menu size={20} />
        </button>

        {/* Cyber Date Stepper */}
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
            <CalendarIcon size={14} color="var(--neon-cyan)" />
            <span>{isToday ? `TODAY // ${formattedDate}` : formattedDate}</span>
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
              style={{ padding: '0.2rem 0.5rem', fontSize: '0.7rem', borderRadius: '9999px', marginLeft: '0.2rem', fontFamily: 'var(--font-mono)' }}
              title="Reset to today"
            >
              <RotateCcw size={11} /> SYNC TODAY
            </button>
          )}
        </div>
      </div>

      {/* Global Command Search */}
      <div className="header-search">
        <Search size={16} className="search-icon" />
        <input 
          type="text" 
          placeholder="SEARCH ROUTINES / MATRIX..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
        <span className="header-search-badge">⌘K</span>
      </div>

      {/* Header Actions */}
      <div className="header-actions">
        {/* Futuristic Audio SFX Toggle */}
        <button
          className="btn btn-secondary btn-sm"
          onClick={handleToggleAudio}
          title={audioOn ? "Cyber Sound Effects: ACTIVE" : "Cyber Sound Effects: MUTED"}
          style={{ fontFamily: 'var(--font-mono)', fontSize: '0.75rem', gap: '0.4rem' }}
        >
          {audioOn ? (
            <>
              <Volume2 size={15} color="var(--neon-cyan)" />
              <span style={{ color: 'var(--neon-cyan)' }}>SFX ON</span>
            </>
          ) : (
            <>
              <VolumeX size={15} color="var(--text-dim)" />
              <span style={{ color: 'var(--text-dim)' }}>SFX OFF</span>
            </>
          )}
        </button>

        <button 
          className="btn btn-primary btn-sm"
          onClick={onOpenNewModal}
        >
          <Plus size={16} />
          <span>INITIALIZE HABIT</span>
        </button>
      </div>
    </header>
  );
}
