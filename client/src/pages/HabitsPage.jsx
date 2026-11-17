import React from 'react';
import { Target, Plus, Search, Filter, Inbox } from 'lucide-react';
import HabitCard from '../components/HabitCard';

export default function HabitsPage({
  habits,
  filteredHabits,
  onToggleComplete,
  onOpenNewModal,
  onEditHabit,
  onDeleteHabit,
  searchQuery,
  setSearchQuery,
  selectedCategory,
  setSelectedCategory,
  categories,
}) {
  return (
    <div>
      <div className="section-header" style={{ marginBottom: '1.75rem' }}>
        <div>
          <h2 className="section-title">
            <Target size={24} color="var(--primary)" />
            <span>Habits Management</span>
          </h2>
          <p className="section-subtitle">
            Create, configure, organize, and manage your active habits
          </p>
        </div>

        <button className="btn btn-primary" onClick={onOpenNewModal}>
          <Plus size={18} />
          <span>Add New Habit</span>
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="card" style={{ marginBottom: '1.5rem', padding: '1.25rem' }}>
        <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between' }}>
          {/* Category Pills */}
          <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap', alignItems: 'center' }}>
            <span style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-muted)', marginRight: '0.25rem' }}>
              Categories:
            </span>
            {categories.map((cat) => (
              <button
                key={cat}
                className={`filter-tab ${selectedCategory === cat ? 'active' : ''}`}
                style={{
                  border: '1px solid var(--border-subtle)',
                  padding: '0.35rem 0.75rem',
                  fontSize: '0.8rem'
                }}
                onClick={() => setSelectedCategory(cat)}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Search Input */}
          <div style={{ position: 'relative', width: '260px' }}>
            <Search size={16} className="search-icon" style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-dim)' }} />
            <input
              type="text"
              placeholder="Search habit..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={{
                width: '100%',
                padding: '0.45rem 0.75rem 0.45rem 2.2rem',
                borderRadius: 'var(--radius-md)',
                backgroundColor: 'var(--bg-surface-elevated)',
                border: '1px solid var(--border-subtle)',
                color: 'var(--text-main)',
                fontSize: '0.85rem'
              }}
            />
          </div>
        </div>
      </div>

      {/* Habits Grid / List */}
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
          <h4 className="empty-title">No habits found</h4>
          <p className="empty-desc">
            Try adjusting your search criteria or create a new habit to start tracking.
          </p>
          <button className="btn btn-primary" onClick={onOpenNewModal}>
            <Plus size={16} />
            <span>Create New Habit</span>
          </button>
        </div>
      )}
    </div>
  );
}
