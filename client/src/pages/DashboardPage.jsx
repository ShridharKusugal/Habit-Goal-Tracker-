import React from 'react';
import { 
  CheckCircle2, 
  Clock, 
  Flame, 
  Trophy, 
  TrendingUp, 
  Target, 
  Plus, 
  Sparkles,
  Inbox
} from 'lucide-react';
import MetricCard from '../components/MetricCard';
import HabitCard from '../components/HabitCard';
import WeeklyChart from '../components/WeeklyChart';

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

  return (
    <div>
      {/* KPI Overview Grid */}
      <div className="metrics-grid">
        <MetricCard
          title="Active Habits"
          value={dailyProgress.total_active}
          subtitle={`${categories.length - 1} categories active`}
          icon={Target}
          iconBg="rgba(99, 102, 241, 0.15)"
          iconColor="#6366f1"
        />

        <MetricCard
          title="Completed Today"
          value={dailyProgress.completed_today}
          subtitle={`${dailyProgress.pending} habit(s) pending`}
          icon={CheckCircle2}
          iconBg="rgba(16, 185, 129, 0.15)"
          iconColor="#10b981"
          progress={completionPct}
          progressColor="success"
        />

        <MetricCard
          title="Pending Today"
          value={dailyProgress.pending}
          subtitle="Remaining to complete"
          icon={Clock}
          iconBg="rgba(245, 158, 11, 0.15)"
          iconColor="#f59e0b"
        />

        <MetricCard
          title="Daily Completion"
          value={`${completionPct}%`}
          subtitle="Overall daily target"
          icon={TrendingUp}
          iconBg="rgba(6, 182, 212, 0.15)"
          iconColor="#06b6d4"
          progress={completionPct}
          progressColor="primary"
        />

        <MetricCard
          title="Current Streak"
          value={`${dailyProgress.current_overall_streak}d`}
          subtitle="Consecutive active days"
          icon={Flame}
          iconBg="rgba(249, 115, 22, 0.15)"
          iconColor="#f97316"
          badgeText="Active 🔥"
        />

        <MetricCard
          title="Longest Streak"
          value={`${dailyProgress.longest_overall_streak}d`}
          subtitle="Personal best record"
          icon={Trophy}
          iconBg="rgba(234, 179, 8, 0.15)"
          iconColor="#eab308"
        />
      </div>

      {/* 100% Completion Motivational Banner */}
      {isAllCompleted && (
        <div style={{
          background: 'linear-gradient(135deg, rgba(16, 185, 129, 0.2) 0%, rgba(99, 102, 241, 0.2) 100%)',
          border: '1px solid rgba(16, 185, 129, 0.4)',
          borderRadius: 'var(--radius-lg)',
          padding: '1.25rem 1.5rem',
          display: 'flex',
          alignItems: 'center',
          gap: '1rem',
          marginBottom: '2rem',
          boxShadow: 'var(--shadow-md)'
        }}>
          <div style={{
            width: '42px',
            height: '42px',
            borderRadius: 'var(--radius-full)',
            background: 'var(--success)',
            color: '#fff',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0
          }}>
            <Sparkles size={22} />
          </div>
          <div>
            <h4 style={{ fontSize: '1.1rem', fontWeight: 800, color: '#34d399' }}>
              Incredible Work! All Habits Completed Today 🎉
            </h4>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
              You've hit 100% of your daily goals and kept your streak blazing strong. Rest up and prepare for tomorrow!
            </p>
          </div>
        </div>
      )}

      {/* Weekly Progress Chart */}
      <WeeklyChart weeklyProgress={weeklyProgress} />

      {/* Today's Habit Checklist Section */}
      <div className="section-header" style={{ marginTop: '2rem' }}>
        <div>
          <h3 className="section-title">
            <CheckCircle2 size={20} color="var(--primary)" />
            <span>Today's Habits Checklist</span>
          </h3>
          <p className="section-subtitle">
            Check off habits as you complete them throughout the day
          </p>
        </div>

        {/* Filter Tabs & Category Select */}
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
              Completed ({dailyProgress.completed_today})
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
        </div>
      </div>

      {/* Habit Cards List */}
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
            <Inbox size={28} />
          </div>
          <h4 className="empty-title">
            {habits.length === 0 ? 'No habits created yet' : 'No habits match this filter'}
          </h4>
          <p className="empty-desc">
            {habits.length === 0
              ? 'Start building positive life-long routines by creating your first daily habit today.'
              : 'Try adjusting your search keyword or selected category filter above.'}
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
