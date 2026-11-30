import React from 'react';
import { TrendingUp, Flame, Trophy, Award, PieChart, Sparkles, ShieldCheck } from 'lucide-react';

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

  // Group habits by category
  const categoryStats = {};
  habit_streaks.forEach((h) => {
    if (!categoryStats[h.category]) {
      categoryStats[h.category] = { count: 0, completions: 0 };
    }
    categoryStats[h.category].count += 1;
    categoryStats[h.category].completions += h.total_completions;
  });

  const getStreakTier = (days) => {
    if (days >= 30) return { label: 'Legendary', color: '#c084fc', bg: 'rgba(192, 132, 252, 0.15)' };
    if (days >= 14) return { label: 'Master', color: '#f59e0b', bg: 'rgba(245, 158, 11, 0.15)' };
    if (days >= 7) return { label: 'Consistent', color: '#10b981', bg: 'rgba(16, 185, 129, 0.15)' };
    if (days >= 3) return { label: 'Momentum', color: '#00f2fe', bg: 'rgba(0, 242, 254, 0.15)' };
    return { label: 'Starting', color: '#94a3b8', bg: 'rgba(148, 163, 184, 0.12)' };
  };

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

      {/* Hero Streak Banner Cards */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
        gap: '1.25rem',
        marginBottom: '2rem'
      }}>
        <div className="card" style={{
          background: 'linear-gradient(135deg, rgba(244, 63, 94, 0.08) 0%, rgba(13, 17, 36, 0.8) 100%)',
          border: '1px solid rgba(244, 63, 94, 0.3)',
          display: 'flex',
          alignItems: 'center',
          gap: '1.25rem'
        }}>
          <div style={{
            width: '56px',
            height: '56px',
            borderRadius: 'var(--radius-lg)',
            backgroundColor: 'rgba(244, 63, 94, 0.15)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#f43f5e',
            boxShadow: '0 0 15px rgba(244, 63, 94, 0.3)'
          }}>
            <Flame size={32} fill="#f43f5e" />
          </div>
          <div>
            <span style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
              Current Active Streak
            </span>
            <div style={{ fontSize: '2.25rem', fontWeight: 800, color: '#ffffff', lineHeight: 1.1 }}>
              {current_overall_streak} Days
            </div>
            <span style={{ fontSize: '0.8rem', color: '#f43f5e', fontWeight: 600 }}>
              Tier: {getStreakTier(current_overall_streak).label} Flame 🔥
            </span>
          </div>
        </div>

        <div className="card" style={{
          background: 'linear-gradient(135deg, rgba(234, 179, 8, 0.08) 0%, rgba(13, 17, 36, 0.8) 100%)',
          border: '1px solid rgba(234, 179, 8, 0.3)',
          display: 'flex',
          alignItems: 'center',
          gap: '1.25rem'
        }}>
          <div style={{
            width: '56px',
            height: '56px',
            borderRadius: 'var(--radius-lg)',
            backgroundColor: 'rgba(234, 179, 8, 0.15)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#eab308',
            boxShadow: '0 0 15px rgba(234, 179, 8, 0.3)'
          }}>
            <Trophy size={32} />
          </div>
          <div>
            <span style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
              Longest All-Time Streak
            </span>
            <div style={{ fontSize: '2.25rem', fontWeight: 800, color: '#ffffff', lineHeight: 1.1 }}>
              {longest_overall_streak} Days
            </div>
            <span style={{ fontSize: '0.8rem', color: '#eab308', fontWeight: 600 }}>
              Your benchmark of continuous excellence
            </span>
          </div>
        </div>
      </div>

      {/* Two Column Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))', gap: '1.5rem' }}>
        {/* Habit Streak Leaderboard */}
        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '1.25rem' }}>
            <Award size={20} color="var(--primary)" />
            <h3 style={{ fontSize: '1.1rem', fontWeight: 800 }}>Habit Consistency Leaderboard</h3>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {sortedByCurrentStreak.map((habit, index) => {
              const tier = getStreakTier(habit.current_streak);
              return (
                <div
                  key={habit.habit_id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '0.9rem 1.1rem',
                    borderRadius: 'var(--radius-md)',
                    backgroundColor: 'rgba(13, 17, 36, 0.75)',
                    border: '1px solid var(--border-subtle)',
                    boxShadow: 'var(--shadow-xs)'
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
                    <span style={{
                      width: '26px',
                      height: '26px',
                      borderRadius: 'var(--radius-full)',
                      backgroundColor: index === 0 ? 'rgba(245, 158, 11, 0.2)' : index === 1 ? 'rgba(148, 163, 184, 0.2)' : index === 2 ? 'rgba(244, 63, 94, 0.2)' : 'rgba(255, 255, 255, 0.05)',
                      color: index === 0 ? '#f59e0b' : index === 1 ? '#94a3b8' : index === 2 ? '#f43f5e' : 'var(--text-dim)',
                      border: index < 3 ? '1px solid currentColor' : '1px solid var(--border-subtle)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '0.75rem',
                      fontWeight: 800
                    }}>
                      {index + 1}
                    </span>
                    <div>
                      <div style={{ fontWeight: 700, fontSize: '0.925rem', color: '#ffffff' }}>
                        {habit.habit_name}
                      </div>
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                        {habit.total_completions} total completions
                      </span>
                    </div>
                  </div>

                  <div style={{ textAlign: 'right' }}>
                    <div className="streak-pill" style={{ fontSize: '0.8rem' }}>
                      <Flame size={14} fill="var(--neon-amber)" color="var(--neon-amber)" />
                      <span>{habit.current_streak}d</span>
                    </div>
                    <div style={{ fontSize: '0.72rem', color: 'var(--text-dim)', marginTop: '0.2rem' }}>
                      Best: {habit.longest_streak}d
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Category Breakdown Card */}
        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '1.25rem' }}>
            <PieChart size={20} color="var(--primary)" />
            <h3 style={{ fontSize: '1.1rem', fontWeight: 800 }}>Category Performance</h3>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.15rem' }}>
            {Object.entries(categoryStats).map(([catName, stats]) => {
              const maxCompletions = Math.max(...Object.values(categoryStats).map((s) => s.completions), 1);
              const barWidth = Math.min(100, Math.round((stats.completions / maxCompletions) * 100));

              return (
                <div key={catName} style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem' }}>
                    <span style={{ fontWeight: 700, color: '#ffffff' }}>{catName}</span>
                    <span style={{ color: 'var(--text-muted)', fontWeight: 500 }}>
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
            marginTop: '1.75rem',
            padding: '1.15rem',
            borderRadius: 'var(--radius-md)',
            backgroundColor: 'rgba(0, 242, 254, 0.04)',
            border: '1px solid rgba(0, 242, 254, 0.2)',
            fontSize: '0.825rem',
            color: 'var(--text-body)'
          }}>
            <strong style={{ color: 'var(--neon-cyan)', display: 'flex', alignItems: 'center', gap: '0.4rem', marginBottom: '0.35rem' }}>
              <ShieldCheck size={16} color="var(--neon-cyan)" /> Consistency Psychology
            </strong>
            Scientific habit literature confirms that routines become automatic within 21 to 66 days. Keep your daily score above 80% to lock habits into your autonomic workflow!
          </div>
        </div>
      </div>
    </div>
  );
}
