import React from 'react';
import { Target, Plus, Search, Inbox } from 'lucide-react';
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
            Configure, categorize, track, and maintain your active daily routines
          </p>
        </div>

        <button className="btn btn-primary" onClick={onOpenNewModal}>
          <Plus size={18} />
          <span>Add New Habit</span>
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="card" style={{ marginBottom: '1.75rem', padding: '1.25rem' }}>
        <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between' }}>
          {/* Category Filter Pills */}
          <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap', alignItems: 'center' }}>
            <span style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-muted)', marginRight: '0.35rem' }}>
              Categories:
            </span>
            {categories.map((cat) => (
              <button
                key={cat}
                className={`filter-tab ${selectedCategory === cat ? 'active' : ''}`}
                style={{
                  border: '1px solid var(--border-subtle)',
                  padding: '0.4rem 0.85rem',
                  fontSize: '0.8rem'
                }}
                onClick={() => setSelectedCategory(cat)}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Quick Search */}
          <div style={{ position: 'relative', width: '270px' }}>
            <Search size={16} className="search-icon" style={{ position: 'absolute', left: '0.85rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-dim)' }} />
            <input
              type="text"
              placeholder="Search habits..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={{
                width: '100%',
                padding: '0.5rem 0.85rem 0.5rem 2.3rem',
                borderRadius: 'var(--radius-md)',
                backgroundColor: 'rgba(255, 255, 255, 0.05)',
                border: '1px solid var(--border-subtle)',
                color: '#ffffff',
                fontSize: '0.875rem'
              }}
            />
          </div>
        </div>
      </div>

      {/* Habits Cards Grid */}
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
            <Inbox size={32} />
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
