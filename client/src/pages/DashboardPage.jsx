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
  Download,
  Filter
} from 'lucide-react';
import MetricCard from '../components/MetricCard';
import HabitCard from '../components/HabitCard';
import WeeklyChart from '../components/WeeklyChart';
import HeroProgress from '../components/HeroProgress';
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

  // Trigger celebration when all daily goals are reached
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
      {/* Hero "Daily Momentum" Central Progress Banner */}
      <HeroProgress 
        dailyProgress={dailyProgress} 
        totalHabits={habits.length}
        onOpenNewModal={onOpenNewModal}
      />

      {/* KPI Metric Cards (Clean 6-Column Grid) */}
      <div className="metrics-grid">
        <MetricCard
          title="Active Habits"
          value={dailyProgress.total_active}
          subtitle={`${Math.max(1, categories.length - 1)} categories active`}
          icon={Target}
          iconBg="rgba(0, 242, 254, 0.12)"
          iconColor="#00f2fe"
        />

        <MetricCard
          title="Completed Today"
          value={dailyProgress.completed_today}
          subtitle={`${dailyProgress.pending} habit(s) remaining`}
          icon={CheckCircle2}
          iconBg="rgba(16, 185, 129, 0.15)"
          iconColor="#10b981"
          progress={completionPct}
          progressColor="success"
        />

        <MetricCard
          title="Pending Today"
          value={dailyProgress.pending}
          subtitle="Routines left to complete"
          icon={Clock}
          iconBg="rgba(245, 158, 11, 0.15)"
          iconColor="#f59e0b"
        />

        <MetricCard
          title="Daily Rate"
          value={`${completionPct}%`}
          subtitle="Overall target pace"
          icon={TrendingUp}
          iconBg="rgba(139, 92, 246, 0.15)"
          iconColor="#8b5cf6"
          progress={completionPct}
          progressColor="primary"
        />

        <MetricCard
          title="Current Streak"
          value={`${dailyProgress.current_overall_streak}d`}
          subtitle="Consecutive active days"
          icon={Flame}
          iconBg="rgba(244, 63, 94, 0.15)"
          iconColor="#f43f5e"
          badgeText="Active 🔥"
        />

        <MetricCard
          title="Longest Streak"
          value={`${dailyProgress.longest_overall_streak}d`}
          subtitle="All-time personal best"
          icon={Trophy}
          iconBg="rgba(234, 179, 8, 0.15)"
          iconColor="#eab308"
        />
      </div>

      {/* Weekly Progress Overview Bar Chart */}
      <WeeklyChart weeklyProgress={weeklyProgress} />

      {/* Habits Checklist Section */}
      <div className="section-header" style={{ marginTop: '2.5rem' }}>
        <div>
          <h3 className="section-title">
            <CheckCircle2 size={20} color="var(--primary)" />
            <span>Today's Habits Checklist</span>
          </h3>
          <p className="section-subtitle">
            Check off daily routines as you complete them to build continuous streaks
          </p>
        </div>

        {/* Filter Controls & CSV Export */}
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
