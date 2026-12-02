import React, { useState, useEffect } from 'react';
import { X, AlertCircle } from 'lucide-react';

const PRESET_CATEGORIES = [
  'Health',
  'Fitness',
  'Productivity',
  'Learning',
  'Mindfulness',
  'Finance',
  'Lifestyle',
  'General',
];

const PRESET_FREQUENCIES = [
  { value: 'daily', label: 'Daily' },
  { value: 'weekdays', label: 'Weekdays (Mon - Fri)' },
  { value: 'weekends', label: 'Weekends (Sat - Sun)' },
  { value: '3x-a-week', label: '3 Days a Week' },
];

export default function HabitModal({
  isOpen,
  onClose,
  onSubmit,
  initialData = null,
}) {
  const isEditing = !!initialData;

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('Health');
  const [frequency, setFrequency] = useState('daily');
  const [isActive, setIsActive] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (initialData) {
      setName(initialData.name || '');
      setDescription(initialData.description || '');
      setCategory(initialData.category || 'Health');
      setFrequency(initialData.frequency || 'daily');
      setIsActive(initialData.is_active !== undefined ? initialData.is_active : true);
    } else {
      setName('');
      setDescription('');
      setCategory('Health');
      setFrequency('daily');
      setIsActive(true);
    }
    setError('');
  }, [initialData, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Habit name cannot be blank.');
      return;
    }

    onSubmit({
      name: name.trim(),
      description: description.trim() || null,
      category: category.trim() || 'General',
      frequency: frequency.trim() || 'daily',
      is_active: isActive,
    });
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true" aria-labelledby="habit-modal-title">
        <div className="modal-header">
          <h3 id="habit-modal-title">{isEditing ? 'Edit Habit' : 'Add Habit'}</h3>
          <button type="button" className="btn-icon" onClick={onClose} aria-label="Close modal">
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            {error && (
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  padding: '9px 12px',
                  borderRadius: '8px',
                  backgroundColor: 'var(--danger-bg)',
                  color: 'var(--danger)',
                  border: '1px solid var(--danger-border)',
                  fontSize: '13px',
                }}
              >
                <AlertCircle size={16} />
                <span>{error}</span>
              </div>
            )}

            <div className="form-group">
              <label className="form-label" htmlFor="habit-name">
                Habit Name <span style={{ color: 'var(--danger)' }}>*</span>
              </label>
              <input
                id="habit-name"
                type="text"
                className="form-input"
                placeholder="e.g. Morning Run, Read 20 Pages"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  if (error) setError('');
                }}
                autoFocus
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="habit-desc">
                Description
              </label>
              <textarea
                id="habit-desc"
                className="form-textarea"
                placeholder="Optional note about your goal or routine..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              <div className="form-group">
                <label className="form-label" htmlFor="habit-category">
                  Category
                </label>
                <select
                  id="habit-category"
                  className="form-select"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                >
                  {PRESET_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="habit-freq">
                  Frequency
                </label>
                <select
                  id="habit-freq"
                  className="form-select"
                  value={frequency}
                  onChange={(e) => setFrequency(e.target.value)}
                >
                  {PRESET_FREQUENCIES.map((f) => (
                    <option key={f.value} value={f.value}>
                      {f.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {isEditing && (
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <input
                  type="checkbox"
                  id="habit-active"
                  checked={isActive}
                  onChange={(e) => setIsActive(e.target.checked)}
                  style={{ width: '16px', height: '16px', accentColor: 'var(--primary)', cursor: 'pointer' }}
                />
                <label htmlFor="habit-active" className="form-label" style={{ cursor: 'pointer', margin: 0 }}>
                  Active habit (included in daily tracking)
                </label>
              </div>
            )}
          </div>

          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              {isEditing ? 'Save Changes' : 'Create Habit'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
