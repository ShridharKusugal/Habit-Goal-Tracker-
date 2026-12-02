import React, { useState, useRef, useEffect } from 'react';
import {
  Check,
  Flame,
  MoreVertical,
  Edit2,
  Trash2,
  PauseCircle,
  PlayCircle,
} from 'lucide-react';
import { getCategoryVisual } from '../utils/categoryMeta';

export default function HabitCard({
  habit,
  compact = false,
  onToggleComplete,
  onEdit,
  onToggleArchive,
  onDelete,
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);

  const isCompleted = habit.is_completed_today;
  const visual = getCategoryVisual(habit.category);
  const CategoryIcon = visual.icon;

  useEffect(() => {
    const handleOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const handleToggle = (e) => {
    e.stopPropagation();
    onToggleComplete(habit.id);
  };

  return (
    <div className={`habit-row ${isCompleted ? 'completed' : ''}`}>
      <div className="habit-row-left">
        <div
          className="habit-category-icon"
          style={{ backgroundColor: visual.bg, color: visual.color }}
        >
          <CategoryIcon size={18} />
        </div>

        <div className="habit-details">
          <div className="habit-name-row">
            <h4 className="habit-name">{habit.name}</h4>
            {!compact && (
              <span className="badge badge-neutral">{habit.category}</span>
            )}
            {!compact && (
              <span className="badge badge-neutral">{habit.frequency}</span>
            )}
            {!habit.is_active && (
              <span className="badge badge-warning">Paused</span>
            )}
          </div>
          <p className="habit-desc">
            {habit.description || `${habit.category} · ${habit.frequency}`}
          </p>
        </div>
      </div>

      <div className="habit-row-right">
        <span
          className="habit-streak-chip"
          title={`Current streak: ${habit.current_streak} days (Best: ${habit.longest_streak} days)`}
        >
          <Flame size={13} color="var(--warning)" />
          <span>{habit.current_streak}d</span>
        </span>

        <button
          type="button"
          className={`check-button ${isCompleted ? 'checked' : ''}`}
          onClick={handleToggle}
          aria-label={isCompleted ? `Mark ${habit.name} incomplete` : `Mark ${habit.name} completed`}
          title={isCompleted ? 'Mark incomplete' : 'Mark completed'}
        >
          <Check size={15} strokeWidth={2.75} />
        </button>

        <div className="habit-menu-wrapper" ref={menuRef}>
          <button
            type="button"
            className="btn-icon"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-label={`More actions for ${habit.name}`}
            title="More options"
          >
            <MoreVertical size={16} />
          </button>

          {menuOpen && (
            <div className="habit-menu-dropdown">
              <button
                type="button"
                className="popover-item"
                onClick={() => {
                  setMenuOpen(false);
                  onEdit(habit);
                }}
              >
                <Edit2 size={14} />
                <span>Edit</span>
              </button>

              {onToggleArchive && (
                <button
                  type="button"
                  className="popover-item"
                  onClick={() => {
                    setMenuOpen(false);
                    onToggleArchive(habit);
                  }}
                >
                  {habit.is_active ? <PauseCircle size={14} /> : <PlayCircle size={14} />}
                  <span>{habit.is_active ? 'Pause' : 'Resume'}</span>
                </button>
              )}

              <button
                type="button"
                className="popover-item"
                style={{ color: 'var(--danger)' }}
                onClick={() => {
                  setMenuOpen(false);
                  onDelete(habit);
                }}
              >
                <Trash2 size={14} />
                <span>Delete</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
