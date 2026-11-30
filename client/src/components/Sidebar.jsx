import React from 'react';
import { 
  LayoutDashboard, 
  CheckSquare, 
  Calendar, 
  TrendingUp, 
  Plus, 
  Flame, 
  Sparkles,
  X,
  Target
} from 'lucide-react';

export default function Sidebar({ 
  currentTab, 
  setCurrentTab, 
  onOpenNewModal, 
  dailyProgress, 
  isOpen, 
  onClose 
}) {
  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'habits', label: 'My Habits', icon: CheckSquare },
    { id: 'calendar', label: 'Calendar & History', icon: Calendar },
    { id: 'analytics', label: 'Analytics & Streaks', icon: TrendingUp },
  ];

  const completionPct = dailyProgress?.completion_percentage || 0;

  return (
    <>
      <aside className={`sidebar ${isOpen ? 'open' : ''}`}>
        <div className="sidebar-header">
          <div className="brand-icon-wrapper">
            <Flame size={22} fill="#ffffff" />
          </div>
          <div className="brand-text">
            <h1>
              HabitFlow
              <span className="brand-badge">HUD v2.5</span>
            </h1>
            <span>CYBERNETIC HABIT ENGINE</span>
          </div>
          {isOpen && (
            <button 
              className="btn-icon" 
              onClick={onClose} 
              style={{ marginLeft: 'auto' }}
              aria-label="Close sidebar"
            >
              <X size={20} />
            </button>
          )}
        </div>

        {/* Navigation Links */}
        <nav className="sidebar-nav">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentTab === item.id;
            return (
              <button
                key={item.id}
                className={`nav-link ${isActive ? 'active' : ''}`}
                onClick={() => {
                  setCurrentTab(item.id);
                  if (isOpen && onClose) onClose();
                }}
              >
                <Icon size={19} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Bottom CTA Widget */}
        <div className="sidebar-cta">
          <div className="sidebar-progress-widget">
            <div className="progress-widget-header">
              <span style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                <Sparkles size={14} color="var(--primary)" /> Daily Goal
              </span>
              <span className="progress-widget-rate">{completionPct}%</span>
            </div>
            <div className="progress-bar-container">
              <div 
                className="progress-bar-fill success" 
                style={{ width: `${completionPct}%` }}
              />
            </div>
            <div style={{ 
              marginTop: '0.6rem', 
              display: 'flex', 
              justifyContent: 'space-between', 
              fontSize: '0.75rem', 
              color: 'var(--text-muted)',
              fontWeight: 500
            }}>
              <span>{dailyProgress?.completed_today || 0} done</span>
              <span>{dailyProgress?.pending || 0} left</span>
            </div>
          </div>

          <button 
            className="btn btn-primary" 
            style={{ width: '100%' }}
            onClick={() => {
              onOpenNewModal();
              if (isOpen && onClose) onClose();
            }}
          >
            <Plus size={18} />
            <span>Create New Habit</span>
          </button>
        </div>
      </aside>
    </>
  );
}
