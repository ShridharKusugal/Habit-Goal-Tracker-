import React, { useState } from 'react';
import { User, Palette, Bell, Download, CircleCheck, Sun, Moon } from 'lucide-react';
import { getLocalDateISO } from '../utils/dateUtils';

export default function SettingsPage({
  userName,
  setUserName,
  theme,
  setTheme,
  remindersEnabled,
  setRemindersEnabled,
  habits,
  showToast,
}) {
  const [nameInput, setNameInput] = useState(userName);
  const [savedNotice, setSavedNotice] = useState(false);

  const handleSaveProfile = (e) => {
    e.preventDefault();
    const cleaned = nameInput.trim() || 'Shridhar';
    setUserName(cleaned);
    setNameInput(cleaned);
    setSavedNotice(true);
    if (showToast) showToast('Profile preferences saved', 'success');
    setTimeout(() => setSavedNotice(false), 2500);
  };

  const handleExportCSV = () => {
    const headers = ['ID', 'Name', 'Category', 'Frequency', 'Active', 'Current Streak', 'Longest Streak', 'Total Completions', 'Completed Today'];
    const rows = habits.map((h) => [
      h.id,
      `"${h.name.replace(/"/g, '""')}"`,
      h.category,
      h.frequency,
      h.is_active ? 'Yes' : 'No',
      h.current_streak,
      h.longest_streak,
      h.total_completions,
      h.is_completed_today ? 'Yes' : 'No',
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
    const link = document.createElement('a');
    link.setAttribute('href', encodeURI(csvContent));
    link.setAttribute('download', `habitflow_export_${getLocalDateISO()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleExportJSON = () => {
    const blob = new Blob([JSON.stringify(habits, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `habitflow_backup_${getLocalDateISO()}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h2 className="page-title">Settings</h2>
          <p className="page-subtitle">
            Manage your profile information, appearance, notifications, and data exports.
          </p>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: '18px' }}>
        {/* Profile Information */}
        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
            <User size={18} color="var(--primary)" />
            <h3 className="section-title" style={{ fontSize: '16px' }}>Profile Information</h3>
          </div>

          <form onSubmit={handleSaveProfile} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <div className="form-group">
              <label className="form-label" htmlFor="profile-name">
                Display Name
              </label>
              <input
                id="profile-name"
                type="text"
                className="form-input"
                value={nameInput}
                onChange={(e) => setNameInput(e.target.value)}
                placeholder="Enter your name"
              />
              <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                Used in your dashboard greeting and header profile menu.
              </span>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <button type="submit" className="btn btn-primary btn-sm">
                Save Changes
              </button>
              {savedNotice && (
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', fontSize: '12.5px', color: 'var(--success)', fontWeight: 500 }}>
                  <CircleCheck size={14} /> Saved
                </span>
              )}
            </div>
          </form>
        </div>

        {/* Appearance Preferences */}
        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
            <Palette size={18} color="var(--primary)" />
            <h3 className="section-title" style={{ fontSize: '16px' }}>Appearance</h3>
          </div>

          <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginBottom: '14px' }}>
            Select your interface theme. Light mode is active by default.
          </p>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
            <button
              type="button"
              onClick={() => setTheme('light')}
              style={{
                padding: '12px',
                borderRadius: '9px',
                border: `1.5px solid ${theme === 'light' ? 'var(--primary)' : 'var(--border)'}`,
                backgroundColor: theme === 'light' ? 'var(--primary-light)' : 'var(--bg-subtle)',
                color: theme === 'light' ? 'var(--primary)' : 'var(--text-main)',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                fontWeight: 600,
                fontSize: '13px',
              }}
            >
              <Sun size={16} />
              <span>Light Theme</span>
            </button>

            <button
              type="button"
              onClick={() => setTheme('dark')}
              style={{
                padding: '12px',
                borderRadius: '9px',
                border: `1.5px solid ${theme === 'dark' ? 'var(--primary)' : 'var(--border)'}`,
                backgroundColor: theme === 'dark' ? 'var(--primary-light)' : 'var(--bg-subtle)',
                color: theme === 'dark' ? 'var(--primary)' : 'var(--text-main)',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                fontWeight: 600,
                fontSize: '13px',
              }}
            >
              <Moon size={16} />
              <span>Dark Theme</span>
            </button>
          </div>
        </div>

        {/* Notification Preferences */}
        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
            <Bell size={18} color="var(--primary)" />
            <h3 className="section-title" style={{ fontSize: '16px' }}>Notifications</h3>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px' }}>
            <div>
              <div style={{ fontWeight: 500, fontSize: '13.5px', color: 'var(--text-main)' }}>
                Pending Habit Badge
              </div>
              <div style={{ fontSize: '12.5px', color: 'var(--text-secondary)', marginTop: '2px' }}>
                Display an indicator on the header bell icon when daily habits remain incomplete.
              </div>
            </div>

            <button
              type="button"
              className={`toggle-switch ${remindersEnabled ? 'on' : ''}`}
              onClick={() => setRemindersEnabled(!remindersEnabled)}
              aria-label="Toggle pending habit indicator"
              aria-pressed={remindersEnabled}
            >
              <span className="toggle-knob" />
            </button>
          </div>
        </div>

        {/* Data & Export Options */}
        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
            <Download size={18} color="var(--primary)" />
            <h3 className="section-title" style={{ fontSize: '16px' }}>Data &amp; Export</h3>
          </div>

          <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginBottom: '14px' }}>
            Download your {habits.length} tracked {habits.length === 1 ? 'habit' : 'habits'} and streak records.
          </p>

          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
            <button type="button" className="btn btn-secondary btn-sm" onClick={handleExportCSV}>
              <Download size={14} />
              <span>Export CSV</span>
            </button>
            <button type="button" className="btn btn-secondary btn-sm" onClick={handleExportJSON}>
              <Download size={14} />
              <span>Export JSON</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
