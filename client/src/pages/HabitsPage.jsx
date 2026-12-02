import React from 'react';
import { Plus, Search, Inbox } from 'lucide-react';
import HabitCard from '../components/HabitCard';

export default function HabitsPage({
  habits,
  filteredHabits,
  dailyProgress,
  onToggleComplete,
  onOpenNewModal,
  onEditHabit,
  onToggleArchive,
  onDeleteHabit,
  searchQuery,
  setSearchQuery,
  selectedCategory,
  setSelectedCategory,
  categories,
  statusFilter,
  setStatusFilter,
}) {
  return (
    <div>
      {/* Page Header */}
      <div className="page-header">
        <div>
          <h2 className="page-title">My Habits</h2>
          <p className="page-subtitle">
            Configure, organize, track, and maintain your daily routines.
          </p>
        </div>

        <button type="button" className="btn btn-primary" onClick={onOpenNewModal}>
          <Plus size={16} />
          <span>Add Habit</span>
        </button>
      </div>

      {/* Category Navigation & Filters */}
      <div className="card" style={{ marginBottom: '18px', padding: '14px 16px' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <div className="category-tabs-scroll" role="tablist" aria-label="Habit categories">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={selectedCategory === cat}
                className={`category-tab ${selectedCategory === cat ? 'active' : ''}`}
                onClick={() => setSelectedCategory(cat)}
              >
                {cat}
              </button>
            ))}
          </div>

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px', flexWrap: 'wrap' }}>
            <div className="segmented-control" role="tablist" aria-label="Completion status">
              <button
                type="button"
                className={`segmented-btn ${statusFilter === 'all' ? 'active' : ''}`}
                onClick={() => setStatusFilter('all')}
              >
                All ({habits.length})
              </button>
              <button
                type="button"
                className={`segmented-btn ${statusFilter === 'pending' ? 'active' : ''}`}
                onClick={() => setStatusFilter('pending')}
              >
                Pending ({dailyProgress?.pending ?? 0})
              </button>
              <button
                type="button"
                className={`segmented-btn ${statusFilter === 'completed' ? 'active' : ''}`}
                onClick={() => setStatusFilter('completed')}
              >
                Completed ({dailyProgress?.completed_today ?? 0})
              </button>
            </div>

            <div style={{ position: 'relative', width: '100%', maxWidth: '280px' }}>
              <Search
                size={15}
                style={{
                  position: 'absolute',
                  left: '11px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  color: 'var(--text-muted)',
                  pointerEvents: 'none',
                }}
              />
              <input
                type="text"
                className="form-input"
                placeholder="Filter by title or description..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                style={{ paddingLeft: '34px', height: '36px' }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Habits List */}
      {filteredHabits.length > 0 ? (
        <div className="habits-list">
          {filteredHabits.map((habit) => (
            <HabitCard
              key={habit.id}
              habit={habit}
              onToggleComplete={onToggleComplete}
              onEdit={onEditHabit}
              onToggleArchive={onToggleArchive}
              onDelete={onDeleteHabit}
            />
          ))}
        </div>
      ) : (
        <div className="empty-state">
          <div className="empty-icon-box">
            <Inbox size={24} />
          </div>
          <h4 className="empty-title">
            {habits.length === 0 ? 'No habits created yet' : 'No matching habits'}
          </h4>
          <p className="empty-desc">
            {habits.length === 0
              ? 'Create your first daily routine to start building consistency.'
              : 'Try adjusting your category filter, status tab, or search term.'}
          </p>
          <button type="button" className="btn btn-primary btn-sm" onClick={onOpenNewModal}>
            <Plus size={15} />
            <span>Add Habit</span>
          </button>
        </div>
      )}
    </div>
  );
}
