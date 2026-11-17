import React, { useEffect } from 'react';
import { 
  CheckCircle2, 
  Clock, 
  Flame, 
  Trophy, 
  TrendingUp, 
  Target, 
  Plus, 
  Sparkles,
  Inbox,
  Download
} from 'lucide-react';
import MetricCard from '../components/MetricCard';
import HabitCard from '../components/HabitCard';
import WeeklyChart from '../components/WeeklyChart';
import { triggerConfetti } from '../utils/confetti';

export default function DashboardPage({
  habits,
  filteredHabits,
  dailyProgress,
  weeklyProgress,
  onToggleComplete,
  onOpenNewModal,
  onEditHabit,
  onDeleteHabit,
  selectedCategory,
  setSelectedCategory,
  categories,
  statusFilter,
  setStatusFilter,
}) {
  const completionPct = dailyProgress?.completion_percentage || 0;
  const isAllCompleted = habits.length > 0 && dailyProgress?.pending === 0;

  // Trigger celebratory confetti if user achieves 100% completion!
  useEffect(() => {
    if (isAllCompleted) {
      triggerConfetti(window.innerWidth / 2, window.innerHeight / 3);
    }
  }, [isAllCompleted]);

  // Export report to CSV
  const handleExportCSV = () => {
    const headers = ['ID', 'Name', 'Category', 'Frequency', 'Current Streak', 'Longest Streak', 'Total Completions', 'Completed Today'];
    const rows = habits.map(h => [
      h.id,
      `"${h.name.replace(/"/g, '""')}"`,
      h.category,
      h.frequency,
      h.current_streak,
      h.longest_streak,
      h.total_completions,
      h.is_completed_today ? 'Yes' : 'No'
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `habitflow_report_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div>
      {/* Top Banner KPI Grid */}
      <div className="metrics-grid">
        <MetricCard
          title="Active Habits"
          value={dailyProgress.total_active}
          subtitle={`${Math.max(1, categories.length - 1)} categories tracking`}
          icon={Target}
          iconBg="#eef2ff"
          iconColor="#4f46e5"
        />

        <MetricCard
          title="Completed Today"
          value={dailyProgress.completed_today}
          subtitle={`${dailyProgress.pending} habit(s) remaining`}
          icon={CheckCircle2}
          iconBg="#ecfdf5"
          iconColor="#059669"
          progress={completionPct}
          progressColor="success"
        />

        <MetricCard
          title="Pending Today"
          value={dailyProgress.pending}
          subtitle="Routines left to complete"
          icon={Clock}
          iconBg="#fffbeb"
          iconColor="#d97706"
        />

        <MetricCard
          title="Daily Completion"
          value={`${completionPct}%`}
          subtitle="Target completion rate"
          icon={TrendingUp}
          iconBg="#e0f2fe"
          iconColor="#0284c7"
          progress={completionPct}
          progressColor="primary"
        />

        <MetricCard
          title="Current Streak"
          value={`${dailyProgress.current_overall_streak}d`}
          subtitle="Consecutive active days"
          icon={Flame}
          iconBg="#fff7ed"
          iconColor="#ea580c"
          badgeText="Active 🔥"
        />

        <MetricCard
          title="Longest Streak"
          value={`${dailyProgress.longest_overall_streak}d`}
          subtitle="All-time personal record"
          icon={Trophy}
          iconBg="#fefce8"
          iconColor="#ca8a04"
        />
      </div>

      {/* 100% Completion Motivational Alert */}
      {isAllCompleted && (
        <div style={{
          background: 'linear-gradient(135deg, #ecfdf5 0%, #f0fdf4 100%)',
          border: '1px solid #a7f3d0',
          borderRadius: 'var(--radius-lg)',
          padding: '1.25rem 1.5rem',
          display: 'flex',
          alignItems: 'center',
          gap: '1rem',
          marginBottom: '2rem',
          boxShadow: 'var(--shadow-sm)'
        }}>
          <div style={{
            width: '44px',
            height: '44px',
            borderRadius: 'var(--radius-full)',
            background: 'var(--success-dark)',
            color: '#fff',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
            boxShadow: '0 4px 10px rgba(16, 185, 129, 0.3)'
          }}>
            <Sparkles size={22} />
          </div>
          <div style={{ flex: 1 }}>
            <h4 style={{ fontSize: '1.1rem', fontWeight: 800, color: '#065f46' }}>
              All Daily Goals Accomplished Today! 🎉
            </h4>
            <p style={{ fontSize: '0.875rem', color: '#047857' }}>
              You've hit 100% consistency across all routines and protected your streak flame. Keep this momentum rolling tomorrow!
            </p>
          </div>
        </div>
      )}

      {/* Weekly Progress Bar Chart */}
      <WeeklyChart weeklyProgress={weeklyProgress} />

      {/* Habits Checklist Section */}
      <div className="section-header" style={{ marginTop: '2.25rem' }}>
        <div>
          <h3 className="section-title">
            <CheckCircle2 size={20} color="var(--primary)" />
            <span>Today's Habits Checklist</span>
          </h3>
          <p className="section-subtitle">
            Check off daily routines as you complete them to build continuous streaks
          </p>
        </div>

        {/* Filter Controls & Export */}
        <div className="filter-bar">
          <div className="filter-tabs">
            <button
              className={`filter-tab ${statusFilter === 'all' ? 'active' : ''}`}
              onClick={() => setStatusFilter('all')}
            >
              All ({habits.length})
            </button>
            <button
              className={`filter-tab ${statusFilter === 'pending' ? 'active' : ''}`}
              onClick={() => setStatusFilter('pending')}
            >
              Pending ({dailyProgress.pending})
            </button>
            <button
              className={`filter-tab ${statusFilter === 'completed' ? 'active' : ''}`}
              onClick={() => setStatusFilter('completed')}
            >
              Done ({dailyProgress.completed_today})
            </button>
          </div>

          <select
            className="filter-select"
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
          >
            {categories.map((c) => (
              <option key={c} value={c}>
                Category: {c}
              </option>
            ))}
          </select>

          <button
            className="btn btn-secondary btn-sm"
            onClick={handleExportCSV}
            title="Download CSV report of habits and streaks"
          >
            <Download size={15} />
            <span>Export</span>
          </button>
        </div>
      </div>

      {/* Habits Cards List */}
      {filteredHabits.length > 0 ? (
        <div className="habits-list">
          {filteredHabits.map((habit) => (
            <HabitCard
              key={habit.id}
              habit={habit}
              onToggleComplete={onToggleComplete}
              onEdit={onEditHabit}
              onDelete={onDeleteHabit}
            />
          ))}
        </div>
      ) : (
        <div className="empty-state">
          <div className="empty-icon-box">
            <Inbox size={32} />
          </div>
          <h4 className="empty-title">
            {habits.length === 0 ? 'No habits created yet' : 'No habits match current filter'}
          </h4>
          <p className="empty-desc">
            {habits.length === 0
              ? 'Build your self-discipline and track daily goals by creating your first habit.'
              : 'Try clearing your search query or selecting a different category filter.'}
          </p>
          {habits.length === 0 && (
            <button className="btn btn-primary" onClick={onOpenNewModal}>
              <Plus size={16} />
              <span>Create First Habit</span>
            </button>
          )}
        </div>
      )}
    </div>
  );
}
