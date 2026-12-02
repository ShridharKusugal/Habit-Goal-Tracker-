import React from 'react';
import {
  ListChecks,
  CalendarCheck2,
  CircleCheck,
  Award,
  Flame,
  Inbox,
} from 'lucide-react';
import MetricCard from '../components/MetricCard';
import WeeklyChart from '../components/WeeklyChart';
import { getCategoryVisual } from '../utils/categoryMeta';

export default function AnalyticsPage({
  streakStats,
  weeklyProgress,
  monthlyProgress,
  totalCheckIns,
}) {
  if (!streakStats || !streakStats.habit_streaks) {
    return (
      <div className="card">
        <div className="skeleton" style={{ height: '180px' }} />
      </div>
    );
  }

  const { longest_overall_streak, habit_streaks } = streakStats;
  const totalHabits = habit_streaks.length;
  const avgRate = monthlyProgress?.average_completion_rate ?? weeklyProgress?.average_completion_rate ?? 0;

  // Category aggregation from real DB stats
  const categoryStats = {};
  habit_streaks.forEach((h) => {
    if (!categoryStats[h.category]) {
      categoryStats[h.category] = { count: 0, completions: 0 };
    }
    categoryStats[h.category].count += 1;
    categoryStats[h.category].completions += h.total_completions;
  });

  const sortedMostConsistent = [...habit_streaks].sort(
    (a, b) => b.total_completions - a.total_completions || b.current_streak - a.current_streak
  );
  const sortedLeastConsistent = [...habit_streaks].sort(
    (a, b) => a.total_completions - b.total_completions || a.current_streak - b.current_streak
  );

  const maxHabitCompletions = Math.max(...habit_streaks.map((h) => h.total_completions), 1);

  return (
    <div>
      <div className="page-header">
        <div>
          <h2 className="page-title">Insights</h2>
          <p className="page-subtitle">
            Track consistency trends, category distribution, and habit performance.
          </p>
        </div>
      </div>

      {/* 4 Summary Metrics */}
      <div className="metrics-grid-4">
        <MetricCard
          title="Total Habits"
          value={totalHabits}
          subtitle={`${Object.keys(categoryStats).length} active categories`}
          icon={ListChecks}
          iconBg="var(--primary-light)"
          iconColor="var(--primary)"
        />
        <MetricCard
          title="Total Completions"
          value={totalCheckIns}
          subtitle="Recorded check-ins"
          icon={CalendarCheck2}
          iconBg="var(--success-bg)"
          iconColor="var(--success)"
        />
        <MetricCard
          title="Average Completion Rate"
          value={`${avgRate}%`}
          subtitle="30-day rolling average"
          icon={CircleCheck}
          iconBg="var(--primary-light)"
          iconColor="var(--primary)"
        />
        <MetricCard
          title="Best Streak"
          value={`${longest_overall_streak} ${longest_overall_streak === 1 ? 'day' : 'days'}`}
          subtitle="Longest consecutive run"
          icon={Award}
          iconBg="var(--warning-bg)"
          iconColor="var(--warning)"
        />
      </div>

      {totalHabits === 0 ? (
        <div className="empty-state">
          <div className="empty-icon-box">
            <Inbox size={24} />
          </div>
          <h4 className="empty-title">Not enough activity yet</h4>
          <p className="empty-desc" style={{ marginBottom: 0 }}>
            Create habits and record check-ins to unlock completion trends and consistency rankings.
          </p>
        </div>
      ) : (
        <>
          {/* Weekly & Monthly Completion Trends */}
          <div className="dashboard-grid-2">
            <WeeklyChart
              weeklyProgress={weeklyProgress}
              title="Weekly Completion Trend"
              showFilters={false}
            />
            <WeeklyChart
              weeklyProgress={monthlyProgress}
              title="Monthly Completion Trend (30 Days)"
              showFilters={false}
            />
          </div>

          {/* Category Performance + Habit Consistency Comparison */}
          <div className="dashboard-grid-2">
            {/* Category-wise Performance */}
            <div className="card">
              <div className="section-header">
                <div>
                  <h3 className="section-title">Category Performance</h3>
                  <p className="section-subtitle">Completions grouped by habit category</p>
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                {Object.entries(categoryStats)
                  .sort((a, b) => b[1].completions - a[1].completions)
                  .map(([catName, stats]) => {
                    const maxCat = Math.max(...Object.values(categoryStats).map((s) => s.completions), 1);
                    const widthPct = stats.completions > 0 ? Math.round((stats.completions / maxCat) * 100) : 0;
                    const visual = getCategoryVisual(catName);
                    const Icon = visual.icon;

                    return (
                      <div key={catName} style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '13px' }}>
                          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', fontWeight: 600, color: 'var(--text-main)' }}>
                            <Icon size={15} color={visual.color} />
                            {catName}
                          </span>
                          <span style={{ color: 'var(--text-secondary)', fontSize: '12.5px' }}>
                            {stats.count} {stats.count === 1 ? 'habit' : 'habits'} · {stats.completions} check-ins
                          </span>
                        </div>
                        <div className="progress-bar-container">
                          <div className="progress-bar-fill" style={{ width: `${widthPct}%` }} />
                        </div>
                      </div>
                    );
                  })}
              </div>
            </div>

            {/* Most & Least Consistent Habits */}
            <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
              <div>
                <h3 className="section-title">Most Consistent Habits</h3>
                <p className="section-subtitle" style={{ marginBottom: '10px' }}>
                  Top habits by total completions and active streaks
                </p>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {sortedMostConsistent.slice(0, 3).map((h) => (
                    <div
                      key={h.habit_id}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        padding: '9px 12px',
                        borderRadius: '8px',
                        backgroundColor: 'var(--bg-subtle)',
                        border: '1px solid var(--border)',
                      }}
                    >
                      <div>
                        <div style={{ fontSize: '13.5px', fontWeight: 600, color: 'var(--text-main)' }}>
                          {h.habit_name}
                        </div>
                        <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
                          {h.total_completions} completions · Best {h.longest_streak}d
                        </div>
                      </div>
                      <span className="habit-streak-chip">
                        <Flame size={13} color="var(--warning)" />
                        <span>{h.current_streak}d</span>
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <h3 className="section-title">Needs Attention</h3>
                <p className="section-subtitle" style={{ marginBottom: '10px' }}>
                  Habits with the fewest check-ins so far
                </p>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {sortedLeastConsistent.slice(0, 3).map((h) => (
                    <div
                      key={h.habit_id}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        padding: '9px 12px',
                        borderRadius: '8px',
                        backgroundColor: 'var(--bg-subtle)',
                        border: '1px solid var(--border)',
                      }}
                    >
                      <div>
                        <div style={{ fontSize: '13.5px', fontWeight: 600, color: 'var(--text-main)' }}>
                          {h.habit_name}
                        </div>
                        <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
                          {h.total_completions} completions · {h.category}
                        </div>
                      </div>
                      <span className="badge badge-neutral">
                        {h.current_streak}d streak
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Habit Completion Comparison Table */}
          <div className="card" style={{ marginTop: '18px' }}>
            <div className="section-header">
              <div>
                <h3 className="section-title">Habit Completion Comparison</h3>
                <p className="section-subtitle">Side-by-side check-in volume across all tracked habits</p>
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {sortedMostConsistent.map((h) => {
                const barPct = h.total_completions > 0 ? Math.round((h.total_completions / maxHabitCompletions) * 100) : 0;
                return (
                  <div key={h.habit_id} style={{ display: 'grid', gridTemplateColumns: 'minmax(140px, 1.4fr) 2fr auto', gap: '14px', alignItems: 'center' }}>
                    <div style={{ fontSize: '13px', fontWeight: 500, color: 'var(--text-main)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {h.habit_name}
                    </div>
                    <div className="progress-bar-container">
                      <div className="progress-bar-fill" style={{ width: `${barPct}%` }} />
                    </div>
                    <div style={{ fontSize: '12.5px', color: 'var(--text-secondary)', minWidth: '90px', textAlign: 'right' }}>
                      {h.total_completions} ({h.current_streak}d)
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
