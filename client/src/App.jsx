import React, { useState, useEffect } from 'react';
import { useHabits } from './hooks/useHabits';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import HabitModal from './components/HabitModal';
import Toast from './components/Toast';
import DashboardPage from './pages/DashboardPage';
import HabitsPage from './pages/HabitsPage';
import CalendarPage from './pages/CalendarPage';
import AnalyticsPage from './pages/AnalyticsPage';
import SettingsPage from './pages/SettingsPage';
import { AlertCircle, RefreshCw } from 'lucide-react';

export default function App() {
  const getUrlParams = () => {
    const params = new URLSearchParams(window.location.search);
    return {
      tab: params.get('tab') || 'dashboard',
      modal: params.get('modal') === 'true',
    };
  };

  const initialParams = getUrlParams();
  const [currentTab, setCurrentTabState] = useState(initialParams.tab);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  // User Preferences (Light theme by default)
  const [userName, setUserName] = useState(() => localStorage.getItem('hf_user_name') || 'Shridhar');
  const [theme, setTheme] = useState(() => localStorage.getItem('hf_theme_mode') || 'light');
  const [remindersEnabled, setRemindersEnabled] = useState(() => {
    const val = localStorage.getItem('hf_reminders');
    return val === null ? true : val === 'true';
  });

  useEffect(() => {
    localStorage.setItem('hf_user_name', userName);
  }, [userName]);

  useEffect(() => {
    localStorage.setItem('hf_theme_mode', theme);
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  useEffect(() => {
    localStorage.setItem('hf_reminders', String(remindersEnabled));
  }, [remindersEnabled]);

  useEffect(() => {
    const onPopState = () => {
      const params = new URLSearchParams(window.location.search);
      setCurrentTabState(params.get('tab') || 'dashboard');
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const [isModalOpen, setIsModalOpen] = useState(initialParams.modal);
  const [editingHabit, setEditingHabit] = useState(null);
  const [deletingHabit, setDeletingHabit] = useState(null);

  const setCurrentTab = (tab) => {
    setCurrentTabState(tab);
    const url = new URL(window.location.href);
    url.searchParams.set('tab', tab);
    window.history.pushState({}, '', url.toString());
  };

  const handleToggleSidebar = () => {
    if (window.innerWidth <= 960) {
      setSidebarOpen((prev) => !prev);
    } else {
      setSidebarCollapsed((prev) => !prev);
    }
  };

  const {
    habits,
    filteredHabits,
    dailyProgress,
    weeklyProgress,
    insightsWeeklyProgress,
    monthlyProgress,
    streakStats,
    historyData,
    recentActivity,
    totalCheckIns,
    loading,
    error,
    toast,
    categories,
    searchQuery,
    setSearchQuery,
    selectedCategory,
    setSelectedCategory,
    statusFilter,
    setStatusFilter,
    targetDate,
    setTargetDate,
    chartRange,
    setChartRange,
    toggleHabitCompletion,
    addHabit,
    editHabit,
    removeHabit,
    refreshAll,
    showToast,
  } = useHabits();

  const handleOpenNewModal = () => {
    setEditingHabit(null);
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (habit) => {
    setEditingHabit(habit);
    setIsModalOpen(true);
  };

  const handleToggleArchive = async (habit) => {
    await editHabit(habit.id, { is_active: !habit.is_active });
  };

  const handleModalSubmit = async (formData) => {
    if (editingHabit) {
      const res = await editHabit(editingHabit.id, formData);
      if (res.success) setIsModalOpen(false);
    } else {
      const res = await addHabit(formData);
      if (res.success) setIsModalOpen(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (deletingHabit) {
      await removeHabit(deletingHabit.id);
      setDeletingHabit(null);
    }
  };

  return (
    <div className={`app-container ${sidebarCollapsed ? 'sidebar-collapsed' : ''}`}>
      <Sidebar
        currentTab={currentTab}
        setCurrentTab={setCurrentTab}
        onOpenNewModal={handleOpenNewModal}
        dailyProgress={dailyProgress}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        collapsed={sidebarCollapsed}
      />

      <div className="main-wrapper">
        <Header
          onToggleSidebar={handleToggleSidebar}
          sidebarCollapsed={sidebarCollapsed}
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
          onOpenNewModal={handleOpenNewModal}
          userName={userName}
          theme={theme}
          onToggleTheme={() => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))}
          remindersEnabled={remindersEnabled}
          dailyProgress={dailyProgress}
          habits={habits}
          onNavigate={setCurrentTab}
        />

        {error && (
          <div
            style={{
              margin: '18px 28px 0',
              padding: '12px 16px',
              backgroundColor: 'var(--danger-bg)',
              border: '1px solid var(--danger-border)',
              borderRadius: '10px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '12px',
              color: 'var(--danger)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <AlertCircle size={18} />
              <span style={{ fontSize: '13.5px', fontWeight: 500 }}>{error}</span>
            </div>
            <button type="button" className="btn btn-secondary btn-sm" onClick={refreshAll}>
              <RefreshCw size={14} />
              <span>Retry</span>
            </button>
          </div>
        )}

        <main className="content-body">
          {loading && habits.length === 0 ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div className="skeleton" style={{ height: '56px', width: '320px' }} />
              <div className="metrics-grid-4">
                <div className="skeleton" style={{ height: '110px' }} />
                <div className="skeleton" style={{ height: '110px' }} />
                <div className="skeleton" style={{ height: '110px' }} />
                <div className="skeleton" style={{ height: '110px' }} />
              </div>
              <div className="dashboard-grid-2">
                <div className="skeleton" style={{ height: '260px' }} />
                <div className="skeleton" style={{ height: '260px' }} />
              </div>
            </div>
          ) : (
            <>
              {currentTab === 'dashboard' && (
                <DashboardPage
                  habits={habits}
                  filteredHabits={filteredHabits}
                  dailyProgress={dailyProgress}
                  weeklyProgress={weeklyProgress}
                  historyData={historyData}
                  recentActivity={recentActivity}
                  totalCheckIns={totalCheckIns}
                  userName={userName}
                  targetDate={targetDate}
                  setTargetDate={setTargetDate}
                  chartRange={chartRange}
                  setChartRange={setChartRange}
                  onToggleComplete={toggleHabitCompletion}
                  onOpenNewModal={handleOpenNewModal}
                  onEditHabit={handleOpenEditModal}
                  onToggleArchive={handleToggleArchive}
                  onDeleteHabit={(habit) => setDeletingHabit(habit)}
                  onNavigate={setCurrentTab}
                />
              )}

              {currentTab === 'habits' && (
                <HabitsPage
                  habits={habits}
                  filteredHabits={filteredHabits}
                  dailyProgress={dailyProgress}
                  onToggleComplete={toggleHabitCompletion}
                  onOpenNewModal={handleOpenNewModal}
                  onEditHabit={handleOpenEditModal}
                  onToggleArchive={handleToggleArchive}
                  onDeleteHabit={(habit) => setDeletingHabit(habit)}
                  searchQuery={searchQuery}
                  setSearchQuery={setSearchQuery}
                  selectedCategory={selectedCategory}
                  setSelectedCategory={setSelectedCategory}
                  categories={categories}
                  statusFilter={statusFilter}
                  setStatusFilter={setStatusFilter}
                />
              )}

              {currentTab === 'calendar' && (
                <CalendarPage
                  historyData={historyData}
                  habits={habits}
                  targetDate={targetDate}
                />
              )}

              {currentTab === 'analytics' && (
                <AnalyticsPage
                  streakStats={streakStats}
                  weeklyProgress={insightsWeeklyProgress || weeklyProgress}
                  monthlyProgress={monthlyProgress}
                  totalCheckIns={totalCheckIns}
                />
              )}

              {currentTab === 'settings' && (
                <SettingsPage
                  userName={userName}
                  setUserName={setUserName}
                  theme={theme}
                  setTheme={setTheme}
                  remindersEnabled={remindersEnabled}
                  setRemindersEnabled={setRemindersEnabled}
                  habits={habits}
                  showToast={showToast}
                />
              )}
            </>
          )}
        </main>
      </div>

      <HabitModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleModalSubmit}
        initialData={editingHabit}
      />

      {deletingHabit && (
        <div className="modal-backdrop" onClick={() => setDeletingHabit(null)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '420px' }} role="dialog" aria-modal="true">
            <div className="modal-header">
              <h3 style={{ color: 'var(--danger)' }}>Delete Habit</h3>
            </div>
            <div className="modal-body">
              <p style={{ fontSize: '13.5px', color: 'var(--text-secondary)' }}>
                Are you sure you want to delete <strong style={{ color: 'var(--text-main)' }}>"{deletingHabit.name}"</strong>?
              </p>
              <p style={{ fontSize: '12.5px', color: 'var(--text-muted)' }}>
                This will permanently remove its completion history and streak records.
              </p>
            </div>
            <div className="modal-footer">
              <button type="button" className="btn btn-secondary" onClick={() => setDeletingHabit(null)}>
                Cancel
              </button>
              <button type="button" className="btn btn-danger" onClick={handleConfirmDelete}>
                Delete Habit
              </button>
            </div>
          </div>
        </div>
      )}

      <Toast toast={toast} />
    </div>
  );
}
