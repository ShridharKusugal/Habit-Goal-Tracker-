import React from 'react';
import {
  Flame,
  Award,
  CircleCheck,
  CalendarCheck2,
  Plus,
  ArrowRight,
  Inbox,
} from 'lucide-react';
import HeroProgress from '../components/HeroProgress';
import MetricCard from '../components/MetricCard';
import WeeklyChart from '../components/WeeklyChart';
import ActivityWidget from '../components/ActivityWidget';
import HabitCard from '../components/HabitCard';
import RecentActivity from '../components/RecentActivity';

export default function DashboardPage({
  habits,
  filteredHabits,
  dailyProgress,
  weeklyProgress,
  historyData,
  recentActivity,
  totalCheckIns,
  userName,
  targetDate,
  setTargetDate,
  chartRange,
  setChartRange,
  onToggleComplete,
  onOpenNewModal,
  onEditHabit,
  onToggleArchive,
  onDeleteHabit,
  onNavigate,
}) {
  const completionPct = Math.round(dailyProgress?.completion_percentage || 0);
  const completedToday = dailyProgress?.completed_today || 0;
  const totalActive = dailyProgress?.total_active || 0;
  const currentStreak = dailyProgress?.current_overall_streak || 0;
  const longestStreak = dailyProgress?.longest_overall_streak || 0;

  // Prioritize active pending habits first in Dashboard preview
  const previewHabits = [...filteredHabits]
    .sort((a, b) => Number(a.is_completed_today) - Number(b.is_completed_today))
    .slice(0, 5);

  return (
    <div>
      {/* Welcome & Date Selector */}
      <HeroProgress
        userName={userName}
        targetDate={targetDate}
        setTargetDate={setTargetDate}
      />

      {/* 4 Balanced Metric Cards */}
      <div className="metrics-grid-4">
        <MetricCard
          title="Current Streak"
          value={`${currentStreak} ${currentStreak === 1 ? 'day' : 'days'}`}
          subtitle={completedToday > 0 ? 'Active for selected date' : 'Complete a habit to extend'}
          icon={Flame}
          iconBg="var(--warning-bg)"
          iconColor="var(--warning)"
        />

        <MetricCard
          title="Longest Streak"
          value={`${longestStreak} ${longestStreak === 1 ? 'day' : 'days'}`}
          subtitle="All-time consecutive best"
          icon={Award}
          iconBg="var(--primary-light)"
          iconColor="var(--primary)"
        />

        <MetricCard
          title="Completion Rate"
          value={`${completionPct}%`}
          subtitle={`${completedToday} of ${totalActive} active habits`}
          icon={CircleCheck}
          iconBg="var(--success-bg)"
          iconColor="var(--success)"
        />

        <MetricCard
          title="Total Check-ins"
          value={totalCheckIns}
          subtitle={`Across ${habits.length} tracked ${habits.length === 1 ? 'habit' : 'habits'}`}
          icon={CalendarCheck2}
          iconBg="var(--primary-light)"
          iconColor="var(--primary)"
        />
      </div>

      {/* Weekly Progress & 35-Day Activity */}
      <div className="dashboard-grid-2">
        <WeeklyChart
          weeklyProgress={weeklyProgress}
          chartRange={chartRange}
          setChartRange={setChartRange}
          title="Weekly Progress"
        />
        <ActivityWidget historyData={historyData} targetDate={targetDate} />
      </div>

      {/* Bottom Row: My Habits Preview + Recent Activity Timeline */}
      <div className="dashboard-bottom-grid">
        <section className="card">
          <div className="section-header">
            <div>
              <h3 className="section-title">My Habits</h3>
              <p className="section-subtitle">
                {completedToday} of {totalActive} completed today
              </p>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <button
                type="button"
                className="link-btn"
                onClick={() => onNavigate('habits')}
              >
                <span>View All</span>
                <ArrowRight size={14} />
              </button>
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={onOpenNewModal}
              >
                <Plus size={14} />
                <span>Add Habit</span>
              </button>
            </div>
          </div>

          {previewHabits.length > 0 ? (
            <div className="habits-list">
              {previewHabits.map((habit) => (
                <HabitCard
                  key={habit.id}
                  habit={habit}
                  compact
                  onToggleComplete={onToggleComplete}
                  onEdit={onEditHabit}
                  onToggleArchive={onToggleArchive}
                  onDelete={onDeleteHabit}
                />
              ))}
            </div>
          ) : (
            <div className="empty-state" style={{ padding: '30px 16px' }}>
              <div className="empty-icon-box">
                <Inbox size={22} />
              </div>
              <h4 className="empty-title">
                {habits.length === 0 ? 'No habits yet' : 'No habits match your search'}
              </h4>
              <p className="empty-desc">
                {habits.length === 0
                  ? 'Create your first daily habit to begin tracking streaks and consistency.'
                  : 'Try clearing the search bar to see your habits.'}
              </p>
              {habits.length === 0 && (
                <button type="button" className="btn btn-primary btn-sm" onClick={onOpenNewModal}>
                  <Plus size={14} />
                  <span>Add Habit</span>
                </button>
              )}
            </div>
          )}
        </section>

        <RecentActivity events={recentActivity} />
      </div>
    </div>
  );
}
