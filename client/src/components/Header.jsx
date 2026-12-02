import React, { useState, useEffect, useRef } from 'react';
import {
  PanelLeftClose,
  PanelLeftOpen,
  Menu,
  Search,
  Bell,
  ChevronDown,
  Settings,
  Sun,
  Moon,
  Flame,
  CircleCheck,
  Clock,
  Plus,
} from 'lucide-react';

export default function Header({
  onToggleSidebar,
  sidebarCollapsed,
  searchQuery,
  setSearchQuery,
  onOpenNewModal,
  userName,
  theme,
  onToggleTheme,
  remindersEnabled,
  dailyProgress,
  habits,
  onNavigate,
}) {
  const [showNotifications, setShowNotifications] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [isMobile, setIsMobile] = useState(() => window.innerWidth <= 960);
  const searchInputRef = useRef(null);
  const actionsRef = useRef(null);

  const pendingHabits = (habits || []).filter((h) => !h.is_completed_today && h.is_active);
  const hasUnread = remindersEnabled && pendingHabits.length > 0;

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth <= 960);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (actionsRef.current && !actionsRef.current.contains(e.target)) {
        setShowNotifications(false);
        setShowProfileMenu(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const initials = (userName || 'S')
    .split(' ')
    .filter(Boolean)
    .map((p) => p[0].toUpperCase())
    .slice(0, 2)
    .join('');

  return (
    <header className="top-header">
      <div className="header-left">
        <button
          type="button"
          className="sidebar-toggle-btn"
          onClick={onToggleSidebar}
          aria-label="Toggle navigation sidebar"
          title={isMobile ? 'Open navigation' : sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {isMobile ? (
            <Menu size={18} />
          ) : sidebarCollapsed ? (
            <PanelLeftOpen size={18} />
          ) : (
            <PanelLeftClose size={18} />
          )}
        </button>

        <div className="header-search">
          <Search size={15} className="search-icon" />
          <input
            ref={searchInputRef}
            type="text"
            placeholder="Search habits..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            aria-label="Search habits"
          />
          <span className="header-search-badge">Ctrl+K</span>
        </div>
      </div>

      <div className="header-actions" ref={actionsRef}>
        <button
          type="button"
          className="btn btn-primary btn-sm"
          onClick={onOpenNewModal}
        >
          <Plus size={15} />
          <span className="header-add-label">Add Habit</span>
        </button>

        <button
          type="button"
          className="header-icon-btn"
          onClick={() => {
            setShowNotifications((prev) => !prev);
            setShowProfileMenu(false);
          }}
          aria-label="Notifications"
          title="Reminders and daily status"
        >
          <Bell size={16} />
          {hasUnread && <span className="header-bell-dot" />}
        </button>

        <button
          type="button"
          className="profile-trigger"
          onClick={() => {
            setShowProfileMenu((prev) => !prev);
            setShowNotifications(false);
          }}
          aria-label="User profile menu"
        >
          <div className="profile-avatar">{initials}</div>
          <span className="profile-name-label" style={{ fontSize: '13px', fontWeight: 500 }}>
            {userName}
          </span>
          <ChevronDown size={14} color="var(--text-muted)" />
        </button>

        {showNotifications && (
          <div className="header-popover">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
              <span style={{ fontWeight: 600, fontSize: '13.5px', color: 'var(--text-main)' }}>
                Daily Reminders
              </span>
              <span className="badge badge-purple">
                {pendingHabits.length} remaining
              </span>
            </div>

            {!remindersEnabled ? (
              <p style={{ fontSize: '12.5px', color: 'var(--text-secondary)' }}>
                Pending habit reminders are muted. You can re-enable them in Settings.
              </p>
            ) : pendingHabits.length === 0 ? (
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--success)', fontSize: '13px', fontWeight: 500 }}>
                <CircleCheck size={16} />
                <span>All active habits completed for this date.</span>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', maxHeight: '210px', overflowY: 'auto' }}>
                {pendingHabits.slice(0, 5).map((h) => (
                  <div
                    key={h.id}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '7px 10px',
                      borderRadius: '7px',
                      backgroundColor: 'var(--bg-subtle)',
                      border: '1px solid var(--border)',
                      fontSize: '12.5px',
                    }}
                  >
                    <span style={{ display: 'flex', alignItems: 'center', gap: '7px', color: 'var(--text-main)', fontWeight: 500 }}>
                      <Clock size={13} color="var(--warning)" />
                      {h.name}
                    </span>
                    <span style={{ fontSize: '11.5px', color: 'var(--text-muted)' }}>{h.frequency}</span>
                  </div>
                ))}
              </div>
            )}

            <div
              style={{
                marginTop: '10px',
                paddingTop: '10px',
                borderTop: '1px solid var(--border)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                fontSize: '12px',
                color: 'var(--text-secondary)',
              }}
            >
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
                <Flame size={13} color="var(--warning)" />
                Streak: {dailyProgress?.current_overall_streak || 0} days
              </span>
              <button
                type="button"
                className="link-btn"
                style={{ fontSize: '12px' }}
                onClick={() => {
                  setShowNotifications(false);
                  onNavigate('settings');
                }}
              >
                Manage
              </button>
            </div>
          </div>
        )}

        {showProfileMenu && (
          <div className="header-popover profile-menu-popover">
            <button
              type="button"
              className="popover-item"
              onClick={() => {
                setShowProfileMenu(false);
                onNavigate('settings');
              }}
            >
              <Settings size={15} />
              <span>Settings</span>
            </button>
            <button
              type="button"
              className="popover-item"
              onClick={() => {
                onToggleTheme();
                setShowProfileMenu(false);
              }}
            >
              {theme === 'dark' ? <Sun size={15} /> : <Moon size={15} />}
              <span>{theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}</span>
            </button>
          </div>
        )}
      </div>
    </header>
  );
}
