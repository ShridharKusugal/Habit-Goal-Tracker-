import React from 'react';
import { Check, Flame, Trophy, Edit2, Trash2, Calendar, Tag } from 'lucide-react';
import { triggerConfetti } from '../utils/confetti';
import Sparkline from './Sparkline';

const CATEGORY_STYLES = {
  Health: 'badge-health',
  Fitness: 'badge-fitness',
  Productivity: 'badge-productivity',
  Learning: 'badge-learning',
  Mindfulness: 'badge-mindfulness',
  Finance: 'badge-finance',
  Lifestyle: 'badge-general',
  General: 'badge-general',
};

export default function HabitCard({ 
  habit, 
  onToggleComplete, 
  onEdit, 
  onDelete 
}) {
  const isCompleted = habit.is_completed_today;
  const categoryClass = CATEGORY_STYLES[habit.category] || 'badge-general';

  const handleToggle = (e) => {
    e.stopPropagation();
    if (!isCompleted) {
      // Trigger joyful celebration particles
      const rect = e.currentTarget.getBoundingClientRect();
      const originX = rect.left + rect.width / 2;
      const originY = rect.top + rect.height / 2;
      triggerConfetti(originX, originY);
    }
    onToggleComplete(habit.id);
  };

  return (
    <div className={`habit-card ${isCompleted ? 'completed' : ''}`}>
      <div className="habit-card-left">
        {/* Animated Checkbox Button */}
        <button
          className={`check-button ${isCompleted ? 'checked' : ''}`}
          onClick={handleToggle}
          aria-label={isCompleted ? `Mark ${habit.name} incomplete` : `Mark ${habit.name} completed`}
          title={isCompleted ? "Click to mark incomplete" : "Click to mark completed"}
        >
          <Check size={18} strokeWidth={3} />
        </button>

        {/* Habit Information */}
        <div className="habit-details">
          <div className="habit-name-row">
            <h4 className="habit-name">{habit.name}</h4>

            {/* Category Tag */}
            <span className={`badge ${categoryClass}`}>
              <Tag size={11} />
              {habit.category}
            </span>

            {/* Frequency Tag */}
            <span className="badge badge-general" style={{ fontSize: '0.72rem' }}>
              <Calendar size={11} />
              {habit.frequency}
            </span>

            {/* Current Streak Pill with Flame */}
            <span className="streak-pill" title={`Current streak: ${habit.current_streak} days`}>
              <Flame size={13} fill="#ea580c" color="#ea580c" />
              <span>{habit.current_streak}d streak</span>
            </span>

            {/* Longest Record Trophy */}
            {habit.longest_streak > 0 && (
              <span 
                className="badge badge-general" 
                style={{ color: '#b45309', backgroundColor: '#fffbeb', borderColor: '#fde68a', fontSize: '0.72rem' }}
                title={`Best consistency record: ${habit.longest_streak} days`}
              >
                <Trophy size={11} color="#d97706" />
                <span>Best: {habit.longest_streak}d</span>
              </span>
            )}
          </div>

          {habit.description && (
            <p className="habit-desc">{habit.description}</p>
          )}

          {/* 7-Day Sparkline Dots */}
          <div style={{ marginTop: '0.35rem' }}>
            <Sparkline 
              recentCompletions={isCompleted ? [new Date().toISOString().split('T')[0]] : []}
              totalCompletions={habit.total_completions}
            />
          </div>
        </div>
      </div>

      {/* Card Action Controls */}
      <div className="habit-card-actions">
        <button 
          className="btn-icon" 
          onClick={() => onEdit(habit)} 
          title="Edit Habit"
          aria-label="Edit Habit"
        >
          <Edit2 size={16} />
        </button>
        <button 
          className="btn-icon" 
          onClick={() => onDelete(habit)} 
          title="Delete Habit"
          aria-label="Delete Habit"
          style={{ color: 'var(--danger)' }}
        >
          <Trash2 size={16} />
        </button>
      </div>
    </div>
  );
}
