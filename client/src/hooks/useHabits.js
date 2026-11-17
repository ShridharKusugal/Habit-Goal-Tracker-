import { useState, useEffect, useCallback, useMemo } from 'react';
import { habitApi } from '../services/api';

export function useHabits() {
  const [habits, setHabits] = useState([]);
  const [dailyProgress, setDailyProgress] = useState({
    date: new Date().toISOString().split('T')[0],
    total_active: 0,
    completed_today: 0,
    pending: 0,
    completion_percentage: 0,
    completed_habit_ids: [],
    current_overall_streak: 0,
    longest_overall_streak: 0,
  });
  const [weeklyProgress, setWeeklyProgress] = useState(null);
  const [streakStats, setStreakStats] = useState(null);
  const [historyData, setHistoryData] = useState(null);

  // Filters & Search
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [statusFilter, setStatusFilter] = useState('all'); // all, pending, completed
  const [targetDate, setTargetDate] = useState(new Date().toISOString().split('T')[0]);

  // Loading & Error States
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [toast, setToast] = useState(null);

  const showToast = (message, type = 'success') => {
    setToast({ message, type, id: Date.now() });
    setTimeout(() => {
      setToast(null);
    }, 4000);
  };

  // Fetch all core data
  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const [habitsData, dailyData, weeklyData, streaksData, histData] = await Promise.all([
        habitApi.getHabits({ target_date: targetDate }),
        habitApi.getDailyProgress(targetDate),
        habitApi.getWeeklyProgress(),
        habitApi.getStreakStats(),
        habitApi.getHistory(),
      ]);

      setHabits(habitsData);
      setDailyProgress(dailyData);
      setWeeklyProgress(weeklyData);
      setStreakStats(streaksData);
      setHistoryData(histData);
    } catch (err) {
      console.error('Failed to fetch habit data:', err);
      setError('Unable to connect to the HabitFlow server. Please ensure the backend is running.');
    } finally {
      setLoading(false);
    }
  }, [targetDate]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Toggle habit completion with optimistic UI update
  const toggleHabitCompletion = async (habitId) => {
    const habit = habits.find((h) => h.id === habitId);
    if (!habit) return;

    const willComplete = !habit.is_completed_today;

    // Optimistically update local habits list
    setHabits((prev) =>
      prev.map((h) => {
        if (h.id === habitId) {
          const newStreak = willComplete ? h.current_streak + 1 : Math.max(0, h.current_streak - 1);
          return {
            ...h,
            is_completed_today: willComplete,
            current_streak: newStreak,
            longest_streak: Math.max(h.longest_streak, newStreak),
            total_completions: willComplete ? h.total_completions + 1 : Math.max(0, h.total_completions - 1),
          };
        }
        return h;
      })
    );

    // Optimistically update daily stats
    setDailyProgress((prev) => {
      const newCompleted = willComplete
        ? prev.completed_today + 1
        : Math.max(0, prev.completed_today - 1);
      const newPending = Math.max(0, prev.total_active - newCompleted);
      const newPct = prev.total_active > 0 ? Math.round((newCompleted / prev.total_active) * 100) : 0;
      const newCompletedIds = willComplete
        ? [...prev.completed_habit_ids, habitId]
        : prev.completed_habit_ids.filter((id) => id !== habitId);

      return {
        ...prev,
        completed_today: newCompleted,
        pending: newPending,
        completion_percentage: newPct,
        completed_habit_ids: newCompletedIds,
      };
    });

    try {
      if (willComplete) {
        await habitApi.completeHabit(habitId, targetDate);
        showToast(`🎉 "${habit.name}" marked as completed!`, 'success');
      } else {
        await habitApi.uncompleteHabit(habitId, targetDate);
        showToast(`↩️ "${habit.name}" marked incomplete`, 'info');
      }

      // Re-fetch weekly and streak stats quietly in background
      const [weeklyData, streaksData, histData] = await Promise.all([
        habitApi.getWeeklyProgress(),
        habitApi.getStreakStats(),
        habitApi.getHistory(),
      ]);
      setWeeklyProgress(weeklyData);
      setStreakStats(streaksData);
      setHistoryData(histData);
    } catch (err) {
      console.error('Error toggling completion:', err);
      showToast('Failed to update completion. Reverting changes...', 'error');
      // Revert to server truth
      fetchData();
    }
  };

  // Add Habit
  const addHabit = async (habitData) => {
    try {
      const created = await habitApi.createHabit(habitData);
      showToast(`Habit "${created.name}" created successfully!`, 'success');
      await fetchData();
      return { success: true, habit: created };
    } catch (err) {
      const msg = err.response?.data?.detail || 'Failed to create habit';
      showToast(typeof msg === 'string' ? msg : 'Validation error', 'error');
      return { success: false, error: msg };
    }
  };

  // Edit Habit
  const editHabit = async (habitId, updateData) => {
    try {
      const updated = await habitApi.updateHabit(habitId, updateData);
      showToast(`Habit "${updated.name}" updated!`, 'success');
      await fetchData();
      return { success: true, habit: updated };
    } catch (err) {
      const msg = err.response?.data?.detail || 'Failed to update habit';
      showToast(typeof msg === 'string' ? msg : 'Error updating habit', 'error');
      return { success: false, error: msg };
    }
  };

  // Delete Habit
  const removeHabit = async (habitId) => {
    const habit = habits.find((h) => h.id === habitId);
    try {
      await habitApi.deleteHabit(habitId);
      showToast(`Habit "${habit?.name || ''}" deleted.`, 'info');
      await fetchData();
      return { success: true };
    } catch (err) {
      showToast('Failed to delete habit', 'error');
      return { success: false };
    }
  };

  // Filtered habits list for view
  const filteredHabits = useMemo(() => {
    return habits.filter((habit) => {
      // Search filter
      const matchesSearch =
        searchQuery.trim() === '' ||
        habit.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (habit.description && habit.description.toLowerCase().includes(searchQuery.toLowerCase()));

      // Category filter
      const matchesCategory =
        selectedCategory === 'All' ||
        habit.category.toLowerCase() === selectedCategory.toLowerCase();

      // Status filter
      let matchesStatus = true;
      if (statusFilter === 'completed') {
        matchesStatus = habit.is_completed_today;
      } else if (statusFilter === 'pending') {
        matchesStatus = !habit.is_completed_today;
      }

      return matchesSearch && matchesCategory && matchesStatus;
    });
  }, [habits, searchQuery, selectedCategory, statusFilter]);

  // Unique categories list
  const categories = useMemo(() => {
    const set = new Set(['All']);
    habits.forEach((h) => {
      if (h.category) set.add(h.category);
    });
    return Array.from(set);
  }, [habits]);

  return {
    habits,
    filteredHabits,
    dailyProgress,
    weeklyProgress,
    streakStats,
    historyData,
    loading,
    error,
    toast,
    categories,
    searchQuery,
    setSearchQuery,
    selectedCategory,
    setSelectedCategory,
    statusFilter,
    setStatusFilter,
    targetDate,
    setTargetDate,
    toggleHabitCompletion,
    addHabit,
    editHabit,
    removeHabit,
    refreshAll: fetchData,
  };
}

