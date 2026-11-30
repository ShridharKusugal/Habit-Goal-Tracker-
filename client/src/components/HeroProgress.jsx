import React from 'react';
import { Sparkles, Flame, CheckCircle, ArrowUpRight, Zap } from 'lucide-react';

export default function HeroProgress({ dailyProgress, totalHabits, onOpenNewModal }) {
  const percentage = dailyProgress?.completion_percentage || 0;
  const completed = dailyProgress?.completed_today || 0;
  const pending = dailyProgress?.pending || 0;
  const streak = dailyProgress?.current_overall_streak || 0;

  // SVG Circular Gauge calculation
  const radius = 42;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (percentage / 100) * circumference;

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 18) return 'Good afternoon';
    return 'Good evening';
  };

  const getEncouragement = () => {
    if (totalHabits === 0) return 'Create your first daily routine to begin tracking momentum.';
    if (percentage === 100) return 'Incredible execution! You completed all daily goals. Streak protected.';
    if (percentage >= 50) return 'Great pace! Over halfway through today\'s routines.';
    if (completed > 0) return 'Momentum started! Keep checking off routines throughout the day.';
    return 'Ready to make today count? Start with your easiest habit to build momentum.';
  };

  return (
    <div className="hero-progress-banner">
      <div className="hero-progress-left">
        <div className="hero-greeting-pill">
          <Sparkles size={13} color="#4f46e5" />
          <span>{getGreeting()}, Champion</span>
        </div>

        <h2 className="hero-title">
          {percentage === 100 ? (
            <span style={{ color: '#059669' }}>100% Daily Target Achieved!</span>
          ) : (
            <span>You have completed <strong style={{ color: '#4f46e5' }}>{completed}</strong> of <strong style={{ color: '#0f172a' }}>{dailyProgress?.total_active || 0}</strong> habits today</span>
          )}
        </h2>

        <p className="hero-subtitle">{getEncouragement()}</p>

        <div className="hero-stats-row">
          <div className="hero-stat-chip">
            <span className="hero-stat-chip-label">Active Streak</span>
            <span className="hero-stat-chip-val" style={{ color: '#ea580c' }}>
              <Flame size={14} fill="#ea580c" /> {streak} Days
            </span>
          </div>

          <div className="hero-stat-chip">
            <span className="hero-stat-chip-label">Pending</span>
            <span className="hero-stat-chip-val" style={{ color: '#d97706' }}>
              {pending} Routines Left
            </span>
          </div>

          <div className="hero-stat-chip">
            <span className="hero-stat-chip-label">Daily Target</span>
            <span className="hero-stat-chip-val" style={{ color: '#059669' }}>
              {percentage}% Complete
            </span>
          </div>
        </div>
      </div>

      {/* Circular Progress Gauge */}
      <div className="hero-progress-gauge">
        <svg width="116" height="116" viewBox="0 0 100 100" className="gauge-svg">
          {/* Background track */}
          <circle
            cx="50"
            cy="50"
            r={radius}
            fill="transparent"
            stroke="#f1f5f9"
            strokeWidth="8"
          />
          {/* Progress stroke */}
          <circle
            cx="50"
            cy="50"
            r={radius}
            fill="transparent"
            stroke="url(#heroGaugeGradient)"
            strokeWidth="8"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            style={{
              transition: 'stroke-dashoffset 0.8s cubic-bezier(0.34, 1.56, 0.64, 1)',
            }}
            transform="rotate(-90 50 50)"
          />
          <defs>
            <linearGradient id="heroGaugeGradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#4f46e5" />
              <stop offset="100%" stopColor="#10b981" />
            </linearGradient>
          </defs>
        </svg>

        <div className="gauge-label-box">
          <span className="gauge-percentage">{percentage}%</span>
          <span className="gauge-sub">DONE</span>
        </div>
      </div>
    </div>
  );
}
