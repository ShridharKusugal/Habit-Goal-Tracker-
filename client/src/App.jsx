import React, { useState } from 'react';
import { useHabits } from './hooks/useHabits';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import HabitModal from './components/HabitModal';
import Toast from './components/Toast';
import DashboardPage from './pages/DashboardPage';
import HabitsPage from './pages/HabitsPage';
import CalendarPage from './pages/CalendarPage';
import AnalyticsPage from './pages/AnalyticsPage';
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

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(initialParams.modal);
  const [editingHabit, setEditingHabit] = useState(null);

  const setCurrentTab = (tab) => {
    setCurrentTabState(tab);
    const url = new URL(window.location.href);
    url.searchParams.set('tab', tab);
    window.history.pushState({}, '', url.toString());
  };

  // Delete Confirmation State
  const [deletingHabit, setDeletingHabit] = useState(null);

  const {
    habits,
    filteredHabits,
    dailyProgress,
    weeklyProgress,
    streakStats,
    historyData,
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
    toggleHabitCompletion,
    addHabit,
    editHabit,
    removeHabit,
    refreshAll,
  } = useHabits();

  // Handlers for modal
  const handleOpenNewModal = () => {
    setEditingHabit(null);
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (habit) => {
    setEditingHabit(habit);
    setIsModalOpen(true);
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
    <div className="app-container">
      {/* Sidebar Navigation */}
      <Sidebar
        currentTab={currentTab}
        setCurrentTab={setCurrentTab}
        onOpenNewModal={handleOpenNewModal}
        dailyProgress={dailyProgress}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      {/* Main Wrapper */}
      <div className="main-wrapper">
        <Header
          onToggleSidebar={() => setSidebarOpen((prev) => !prev)}
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
          onOpenNewModal={handleOpenNewModal}
          targetDate={targetDate}
          setTargetDate={setTargetDate}
        />

        {/* Global Error Banner */}
        {error && (
          <div style={{
            margin: '1.5rem 2rem 0',
            padding: '1rem 1.25rem',
            backgroundColor: 'var(--danger-subtle)',
            border: '1px solid rgba(239, 68, 68, 0.4)',
            borderRadius: 'var(--radius-md)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '1rem',
            color: 'var(--danger)'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <AlertCircle size={20} />
              <span style={{ fontSize: '0.9rem', fontWeight: 500 }}>{error}</span>
            </div>
            <button className="btn btn-secondary btn-sm" onClick={refreshAll}>
              <RefreshCw size={14} />
              <span>Retry</span>
            </button>
          </div>
        )}

        <main className="content-body">
          {loading && habits.length === 0 ? (
            <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '300px' }}>
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1rem', color: 'var(--text-muted)' }}>
                <RefreshCw size={28} className="animate-spin" />
                <span>Loading HabitFlow...</span>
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
                  onToggleComplete={toggleHabitCompletion}
                  onOpenNewModal={handleOpenNewModal}
                  onEditHabit={handleOpenEditModal}
                  onDeleteHabit={(habit) => setDeletingHabit(habit)}
                  selectedCategory={selectedCategory}
                  setSelectedCategory={setSelectedCategory}
                  categories={categories}
                  statusFilter={statusFilter}
                  setStatusFilter={setStatusFilter}
                />
              )}

              {currentTab === 'habits' && (
                <HabitsPage
                  habits={habits}
                  filteredHabits={filteredHabits}
                  onToggleComplete={toggleHabitCompletion}
                  onOpenNewModal={handleOpenNewModal}
                  onEditHabit={handleOpenEditModal}
                  onDeleteHabit={(habit) => setDeletingHabit(habit)}
                  searchQuery={searchQuery}
                  setSearchQuery={setSearchQuery}
                  selectedCategory={selectedCategory}
                  setSelectedCategory={setSelectedCategory}
                  categories={categories}
                />
              )}

              {currentTab === 'calendar' && (
                <CalendarPage
                  historyData={historyData}
                  habits={habits}
                  onToggleComplete={toggleHabitCompletion}
                />
              )}

              {currentTab === 'analytics' && (
                <AnalyticsPage
                  streakStats={streakStats}
                  habits={habits}
                />
              )}
            </>
          )}
        </main>
      </div>

      {/* Add / Edit Habit Modal */}
      <HabitModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleModalSubmit}
        initialData={editingHabit}
      />

      {/* Delete Confirmation Modal */}
      {deletingHabit && (
        <div className="modal-backdrop" onClick={() => setDeletingHabit(null)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '440px' }}>
            <div className="modal-header">
              <h3 style={{ color: 'var(--danger)' }}>Confirm Habit Deletion</h3>
            </div>
            <div className="modal-body">
              <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>
                Are you sure you want to delete <strong style={{ color: 'var(--text-main)' }}>"{deletingHabit.name}"</strong>?
              </p>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-dim)', marginTop: '0.5rem' }}>
                This will also permanently remove all its historical completion records and streak metrics. This action cannot be undone.
              </p>
            </div>
            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={() => setDeletingHabit(null)}>
                Cancel
              </button>
              <button className="btn btn-danger" onClick={handleConfirmDelete}>
                Delete Habit
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Toast Notifications */}
      <Toast toast={toast} />
    </div>
  );
}
