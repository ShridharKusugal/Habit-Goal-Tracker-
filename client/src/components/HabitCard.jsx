import React from 'react';
import { Check, Flame, Trophy, Edit2, Trash2, Calendar, Tag } from 'lucide-react';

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

  return (
    <div className={`habit-card ${isCompleted ? 'completed' : ''}`}>
      <div className="habit-card-left">
        {/* Checkbox */}
        <button
          className={`check-button ${isCompleted ? 'checked' : ''}`}
          onClick={() => onToggleComplete(habit.id)}
          aria-label={isCompleted ? `Mark ${habit.name} incomplete` : `Mark ${habit.name} completed`}
          title={isCompleted ? "Click to mark incomplete" : "Click to mark complete"}
        >
          <Check size={18} strokeWidth={3} />
        </button>

        {/* Habit Details */}
        <div className="habit-details">
          <div className="habit-name-row">
            <h4 className="habit-name">{habit.name}</h4>

            {/* Category Badge */}
            <span className={`badge ${categoryClass}`}>
              <Tag size={11} />
              {habit.category}
            </span>

            {/* Frequency Badge */}
            <span className="badge badge-general" style={{ fontSize: '0.72rem' }}>
              <Calendar size={11} />
              {habit.frequency}
            </span>

            {/* Streak Badge */}
            <span className="streak-pill" title={`Current streak: ${habit.current_streak} days`}>
              <Flame size={13} fill="#f97316" color="#f97316" />
              <span>{habit.current_streak}d streak</span>
            </span>

            {/* Best Streak Badge */}
            {habit.longest_streak > 0 && (
              <span className="badge badge-general" style={{ color: '#fbbf24', fontSize: '0.72rem' }} title={`Best streak: ${habit.longest_streak} days`}>
                <Trophy size={11} color="#fbbf24" />
                <span>Best: {habit.longest_streak}d</span>
              </span>
            )}
          </div>

          {habit.description && (
            <p className="habit-desc">{habit.description}</p>
          )}
        </div>
      </div>

      {/* Card Actions */}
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
