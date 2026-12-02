import { useState, useEffect, useCallback, useMemo } from 'react';
import { habitApi } from '../services/api';
import {
  getLocalDateISO,
  getMondayToSundayRange,
  getTrailingRange,
} from '../utils/dateUtils';

export function useHabits() {
  const todayIso = getLocalDateISO();

  const [habits, setHabits] = useState([]);
  const [dailyProgress, setDailyProgress] = useState({
    date: todayIso,
    total_active: 0,
    completed_today: 0,
    pending: 0,
    completion_percentage: 0,
    completed_habit_ids: [],
    current_overall_streak: 0,
    longest_overall_streak: 0,
  });
  const [weeklyProgress, setWeeklyProgress] = useState(null);
  const [insightsWeeklyProgress, setInsightsWeeklyProgress] = useState(null);
  const [monthlyProgress, setMonthlyProgress] = useState(null);
  const [streakStats, setStreakStats] = useState(null);
  const [historyData, setHistoryData] = useState(null);
  const [recentActivity, setRecentActivity] = useState([]);

  // Filters & Date
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [statusFilter, setStatusFilter] = useState('all');
  const [targetDate, setTargetDate] = useState(todayIso);
  const [chartRange, setChartRange] = useState('week'); // 'week' (Mon-Sun), '7d', '30d'

  // Loading & Error States
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [toast, setToast] = useState(null);

  const showToast = useCallback((message, type = 'success') => {
    const id = Date.now();
    setToast({ message, type, id });
    setTimeout(() => {
      setToast((prev) => (prev?.id === id ? null : prev));
    }, 3500);
  }, []);

  const getChartDates = useCallback(
    (range, refDate) => {
      if (range === 'week') {
        return getMondayToSundayRange(refDate);
      }
      if (range === '30d') {
        return getTrailingRange(refDate, 30);
      }
      return getTrailingRange(refDate, 7);
    },
    []
  );

  // Fetch all core data synchronized with targetDate and chartRange
  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const chartWindow = getChartDates(chartRange, targetDate);
      const weekWindow = getMondayToSundayRange(targetDate);
      const monthWindow = getTrailingRange(targetDate, 30);

      const [
        habitsData,
        dailyData,
        weeklyData,
        insightsWeekData,
        monthlyData,
        streaksData,
        histData,
        activityData,
      ] = await Promise.all([
        habitApi.getHabits({ target_date: targetDate }),
        habitApi.getDailyProgress(targetDate),
        habitApi.getWeeklyProgress(chartWindow.startDate, chartWindow.endDate),
        chartRange === 'week'
          ? Promise.resolve(null)
          : habitApi.getWeeklyProgress(weekWindow.startDate, weekWindow.endDate),
        habitApi.getWeeklyProgress(monthWindow.startDate, monthWindow.endDate),
        habitApi.getStreakStats(targetDate),
        habitApi.getHistory(null, targetDate),
        habitApi.getRecentActivity(12, targetDate).catch(() => ({ events: [] })),
      ]);

      setHabits(habitsData);
      setDailyProgress(dailyData);
      setWeeklyProgress(weeklyData);
      setInsightsWeeklyProgress(insightsWeekData || weeklyData);
      setMonthlyProgress(monthlyData);
      setStreakStats(streaksData);
      setHistoryData(histData);
      setRecentActivity(activityData?.events || []);
    } catch (err) {
      console.error('Failed to fetch habit data:', err);
      setError('Unable to connect to the HabitFlow server. Please ensure the backend is running.');
    } finally {
      setLoading(false);
    }
  }, [targetDate, chartRange, getChartDates]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Toggle habit completion with optimistic UI update + full background sync
  const toggleHabitCompletion = async (habitId) => {
    const habit = habits.find((h) => h.id === habitId);
    if (!habit) return;

    const willComplete = !habit.is_completed_today;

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
        showToast(`"${habit.name}" marked as completed`, 'success');
      } else {
        await habitApi.uncompleteHabit(habitId, targetDate);
        showToast(`"${habit.name}" marked incomplete`, 'info');
      }

      const chartWindow = getChartDates(chartRange, targetDate);
      const weekWindow = getMondayToSundayRange(targetDate);
      const monthWindow = getTrailingRange(targetDate, 30);
      const [
        habitsData,
        dailyData,
        weeklyData,
        insightsWeekData,
        monthlyData,
        streaksData,
        histData,
        activityData,
      ] = await Promise.all([
        habitApi.getHabits({ target_date: targetDate }),
        habitApi.getDailyProgress(targetDate),
        habitApi.getWeeklyProgress(chartWindow.startDate, chartWindow.endDate),
        chartRange === 'week'
          ? Promise.resolve(null)
          : habitApi.getWeeklyProgress(weekWindow.startDate, weekWindow.endDate),
        habitApi.getWeeklyProgress(monthWindow.startDate, monthWindow.endDate),
        habitApi.getStreakStats(targetDate),
        habitApi.getHistory(null, targetDate),
        habitApi.getRecentActivity(12, targetDate).catch(() => ({ events: [] })),
      ]);
      setHabits(habitsData);
      setDailyProgress(dailyData);
      setWeeklyProgress(weeklyData);
      setInsightsWeeklyProgress(insightsWeekData || weeklyData);
      setMonthlyProgress(monthlyData);
      setStreakStats(streaksData);
      setHistoryData(histData);
      setRecentActivity(activityData?.events || []);
    } catch (err) {
      console.error('Error toggling completion:', err);
      showToast('Failed to update completion. Reverting changes.', 'error');
      fetchData();
    }
  };

  // Add Habit
  const addHabit = async (habitData) => {
    try {
      const created = await habitApi.createHabit(habitData);
      showToast(`Habit "${created.name}" created`, 'success');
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
      showToast(`Habit "${updated.name}" updated`, 'success');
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
      showToast(`Habit "${habit?.name || ''}" deleted`, 'info');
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
      const matchesSearch =
        searchQuery.trim() === '' ||
        habit.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (habit.description && habit.description.toLowerCase().includes(searchQuery.toLowerCase()));

      const matchesCategory =
        selectedCategory === 'All' ||
        habit.category.toLowerCase() === selectedCategory.toLowerCase();

      let matchesStatus = true;
      if (statusFilter === 'completed') {
        matchesStatus = habit.is_completed_today;
      } else if (statusFilter === 'pending') {
        matchesStatus = !habit.is_completed_today;
      }

      return matchesSearch && matchesCategory && matchesStatus;
    });
  }, [habits, searchQuery, selectedCategory, statusFilter]);

  const totalCheckIns = useMemo(() => {
    return habits.reduce((sum, h) => sum + (h.total_completions || 0), 0);
  }, [habits]);

  const categories = useMemo(() => {
    const base = ['All', 'Health', 'Fitness', 'Productivity', 'Learning', 'Mindfulness', 'Finance'];
    const existing = new Set(base);
    habits.forEach((h) => {
      if (h.category && !existing.has(h.category)) {
        existing.add(h.category);
      }
    });
    return Array.from(existing);
  }, [habits]);

  return {
    habits,
    filteredHabits,
    dailyProgress,
    weeklyProgress,
    insightsWeeklyProgress,
    monthlyProgress,
    streakStats,
    historyData,
    recentActivity,
    totalCheckIns,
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
    chartRange,
    setChartRange,
    toggleHabitCompletion,
    addHabit,
    editHabit,
    removeHabit,
    refreshAll: fetchData,
    showToast,
  };
}
