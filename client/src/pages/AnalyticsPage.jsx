import React from 'react';
import { TrendingUp, Flame, Trophy, Award, PieChart, BarChart2, CheckCircle2 } from 'lucide-react';

export default function AnalyticsPage({ streakStats, habits }) {
  if (!streakStats || !streakStats.habit_streaks) {
    return (
      <div className="card">
        <p style={{ color: 'var(--text-muted)' }}>Loading analytics data...</p>
      </div>
    );
  }

  const { current_overall_streak, longest_overall_streak, habit_streaks } = streakStats;

  // Sort habits by current streak descending
  const sortedByCurrentStreak = [...habit_streaks].sort((a, b) => b.current_streak - a.current_streak);

  // Sort habits by longest streak descending
  const sortedByLongestStreak = [...habit_streaks].sort((a, b) => b.longest_streak - a.longest_streak);

  // Group habits by category
  const categoryStats = {};
  habit_streaks.forEach((h) => {
    if (!categoryStats[h.category]) {
      categoryStats[h.category] = { count: 0, completions: 0 };
    }
    categoryStats[h.category].count += 1;
    categoryStats[h.category].completions += h.total_completions;
  });

  return (
    <div>
      <div className="section-header" style={{ marginBottom: '1.75rem' }}>
        <div>
          <h2 className="section-title">
            <TrendingUp size={24} color="var(--primary)" />
            <span>Habit Analytics & Streak Hall of Fame</span>
          </h2>
          <p className="section-subtitle">
            Deep dive into your habit discipline, streak rankings, and category distributions
          </p>
        </div>
      </div>

      {/* High-level Streak Hero Banner */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
        gap: '1.25rem',
        marginBottom: '2rem'
      }}>
        <div className="card" style={{
          background: 'linear-gradient(135deg, rgba(249, 115, 22, 0.12) 0%, var(--bg-surface) 100%)',
          border: '1px solid rgba(249, 115, 22, 0.3)',
          display: 'flex',
          alignItems: 'center',
          gap: '1.25rem'
        }}>
          <div style={{
            width: '56px',
            height: '56px',
            borderRadius: 'var(--radius-lg)',
            backgroundColor: 'rgba(249, 115, 22, 0.2)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#f97316'
          }}>
            <Flame size={32} fill="#f97316" />
          </div>
          <div>
            <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase' }}>
              Current Overall Streak
            </span>
            <div style={{ fontSize: '2.25rem', fontWeight: 800, color: 'var(--text-main)', lineHeight: 1.1 }}>
              {current_overall_streak} Days
            </div>
            <span style={{ fontSize: '0.8rem', color: '#f97316' }}>
              Keep checking off daily habits to sustain it!
            </span>
          </div>
        </div>

        <div className="card" style={{
          background: 'linear-gradient(135deg, rgba(234, 179, 8, 0.12) 0%, var(--bg-surface) 100%)',
          border: '1px solid rgba(234, 179, 8, 0.3)',
          display: 'flex',
          alignItems: 'center',
          gap: '1.25rem'
        }}>
          <div style={{
            width: '56px',
            height: '56px',
            borderRadius: 'var(--radius-lg)',
            backgroundColor: 'rgba(234, 179, 8, 0.2)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#eab308'
          }}>
            <Trophy size={32} />
          </div>
          <div>
            <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase' }}>
              Longest All-Time Streak
            </span>
            <div style={{ fontSize: '2.25rem', fontWeight: 800, color: 'var(--text-main)', lineHeight: 1.1 }}>
              {longest_overall_streak} Days
            </div>
            <span style={{ fontSize: '0.8rem', color: '#eab308' }}>
              Your benchmark of ultimate consistency
            </span>
          </div>
        </div>
      </div>

      {/* Two Column Grid: Streak Leaderboard & Category Breakdown */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))', gap: '1.5rem' }}>
        {/* Habit Streak Leaderboard */}
        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '1.25rem' }}>
            <Award size={20} color="var(--primary)" />
            <h3 style={{ fontSize: '1.1rem', fontWeight: 700 }}>Habit Consistency Leaderboard</h3>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {sortedByCurrentStreak.map((habit, index) => (
              <div
                key={habit.habit_id}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '0.85rem 1rem',
                  borderRadius: 'var(--radius-md)',
                  backgroundColor: 'var(--bg-surface-elevated)',
                  border: '1px solid var(--border-subtle)'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
                  <span style={{
                    width: '24px',
                    height: '24px',
                    borderRadius: 'var(--radius-full)',
                    backgroundColor: index === 0 ? '#f59e0b' : index === 1 ? '#94a3b8' : index === 2 ? '#b45309' : 'var(--bg-surface)',
                    color: index < 3 ? '#000' : 'var(--text-dim)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '0.75rem',
                    fontWeight: 700
                  }}>
                    {index + 1}
                  </span>
                  <div>
                    <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>{habit.habit_name}</div>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                      {habit.total_completions} all-time completions
                    </span>
                  </div>
                </div>

                <div style={{ textAlign: 'right' }}>
                  <div className="streak-pill" style={{ fontSize: '0.8rem' }}>
                    <Flame size={14} fill="#f97316" color="#f97316" />
                    <span>{habit.current_streak}d</span>
                  </div>
                  <div style={{ fontSize: '0.7rem', color: 'var(--text-dim)', marginTop: '0.15rem' }}>
                    Best: {habit.longest_streak}d
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Category Breakdown Card */}
        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '1.25rem' }}>
            <PieChart size={20} color="var(--primary)" />
            <h3 style={{ fontSize: '1.1rem', fontWeight: 700 }}>Category Performance</h3>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {Object.entries(categoryStats).map(([catName, stats]) => {
              const maxCompletions = Math.max(...Object.values(categoryStats).map((s) => s.completions), 1);
              const barWidth = Math.min(100, Math.round((stats.completions / maxCompletions) * 100));

              return (
                <div key={catName} style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem' }}>
                    <span style={{ fontWeight: 600 }}>{catName}</span>
                    <span style={{ color: 'var(--text-muted)' }}>
                      {stats.count} habit(s) · {stats.completions} completions
                    </span>
                  </div>
                  <div className="progress-bar-container">
                    <div className="progress-bar-fill primary" style={{ width: `${barWidth}%` }} />
                  </div>
                </div>
              );
            })}
          </div>

          <div style={{
            marginTop: '1.5rem',
            padding: '1rem',
            borderRadius: 'var(--radius-md)',
            backgroundColor: 'var(--bg-surface-subtle)',
            border: '1px solid var(--border-subtle)',
            fontSize: '0.8rem',
            color: 'var(--text-muted)'
          }}>
            <strong style={{ color: 'var(--text-main)', display: 'block', marginBottom: '0.25rem' }}>
              💡 Consistency Tip
            </strong>
            Habit research indicates that maintaining a daily streak for 21–66 days creates automatic neurochemical routines. Focus on never missing twice in a row!
          </div>
        </div>
      </div>
    </div>
  );
}
