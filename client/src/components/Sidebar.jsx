import React from 'react';
import {
  LayoutDashboard,
  ListChecks,
  ChartNoAxesCombined,
  CalendarDays,
  Settings,
  Plus,
  Check,
  X,
} from 'lucide-react';

export default function Sidebar({
  currentTab,
  setCurrentTab,
  onOpenNewModal,
  dailyProgress,
  isOpen,
  onClose,
  collapsed,
}) {
  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'habits', label: 'My Habits', icon: ListChecks },
    { id: 'analytics', label: 'Insights', icon: ChartNoAxesCombined },
    { id: 'calendar', label: 'Calendar', icon: CalendarDays },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  const completionPct = Math.round(dailyProgress?.completion_percentage || 0);
  const completedCount = dailyProgress?.completed_today || 0;
  const remainingCount = dailyProgress?.pending || 0;

  return (
    <>
      <div
        className={`sidebar-backdrop ${isOpen ? 'open' : ''}`}
        onClick={onClose}
        aria-hidden="true"
      />
      <aside className={`sidebar ${isOpen ? 'open' : ''}`} aria-label="Main navigation">
        <div className="sidebar-header">
          <div className="brand-icon-wrapper">
            <Check size={18} strokeWidth={2.75} />
          </div>
          {!collapsed && (
            <div className="brand-text">
              <h1>HabitFlow</h1>
              <span>Build Habits. Reach Goals.</span>
            </div>
          )}
          {isOpen && (
            <button
              type="button"
              className="btn-icon"
              onClick={onClose}
              style={{ marginLeft: 'auto' }}
              aria-label="Close sidebar"
            >
              <X size={18} />
            </button>
          )}
        </div>

        <nav className="sidebar-nav">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                className={`nav-link ${isActive ? 'active' : ''}`}
                title={collapsed ? item.label : undefined}
                onClick={() => {
                  setCurrentTab(item.id);
                  if (isOpen && onClose) onClose();
                }}
              >
                <Icon size={18} />
                {!collapsed && <span>{item.label}</span>}
              </button>
            );
          })}
        </nav>

        <div className="sidebar-cta">
          {!collapsed && (
            <div className="sidebar-progress-card">
              <div className="progress-widget-header">
                <span>Daily Goal</span>
                <span className="progress-widget-rate">{completionPct}%</span>
              </div>
              <div className="progress-bar-container">
                <div
                  className="progress-bar-fill success"
                  style={{ width: `${completionPct}%` }}
                />
              </div>
              <div className="progress-widget-meta">
                <span>{completedCount} completed</span>
                <span>{remainingCount} remaining</span>
              </div>
            </div>
          )}

          <button
            type="button"
            className="btn btn-primary"
            style={{ width: collapsed ? '44px' : '100%', padding: collapsed ? '10px' : undefined }}
            title="Add Habit"
            onClick={() => {
              onOpenNewModal();
              if (isOpen && onClose) onClose();
            }}
          >
            <Plus size={17} />
            {!collapsed && <span>Add Habit</span>}
          </button>
        </div>
      </aside>
    </>
  );
}
