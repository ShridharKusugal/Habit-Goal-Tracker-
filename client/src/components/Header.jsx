import React from 'react';
import { Menu, Search, Calendar as CalendarIcon, Plus } from 'lucide-react';

export default function Header({ 
  onToggleSidebar, 
  searchQuery, 
  setSearchQuery, 
  onOpenNewModal,
  targetDate,
  setTargetDate
}) {
  const formattedDate = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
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

        <div className="date-badge">
          <CalendarIcon size={16} color="var(--primary)" />
          <span>{formattedDate}</span>
        </div>
      </div>

      <div className="header-search">
        <Search size={16} className="search-icon" />
        <input 
          type="text" 
          placeholder="Search habits by name or keyword..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
      </div>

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
