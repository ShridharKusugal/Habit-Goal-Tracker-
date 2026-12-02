import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000,
});

export const habitApi = {
  // Habits CRUD
  getHabits: async (params = {}) => {
    const response = await api.get('/habits', { params });
    return response.data;
  },

  getHabit: async (id, params = {}) => {
    const response = await api.get(`/habits/${id}`, { params });
    return response.data;
  },

  createHabit: async (habitData) => {
    const response = await api.post('/habits', habitData);
    return response.data;
  },

  updateHabit: async (id, habitData) => {
    const response = await api.put(`/habits/${id}`, habitData);
    return response.data;
  },

  deleteHabit: async (id) => {
    const response = await api.delete(`/habits/${id}`);
    return response.data;
  },

  // Daily Tracking & Completions
  completeHabit: async (id, date = null) => {
    const payload = date ? { date } : {};
    const response = await api.post(`/habits/${id}/complete`, payload);
    return response.data;
  },

  uncompleteHabit: async (id, date = null) => {
    const payload = date ? { date } : {};
    const response = await api.post(`/habits/${id}/uncomplete`, payload);
    return response.data;
  },

  // Progress, Streaks & Analytics
  getDailyProgress: async (date = null) => {
    const params = date ? { date } : {};
    const response = await api.get('/progress/daily', { params });
    return response.data;
  },

  getWeeklyProgress: async (startDate = null, endDate = null) => {
    const params = {};
    if (startDate) params.start_date = startDate;
    if (endDate) params.end_date = endDate;
    const response = await api.get('/progress/weekly', { params });
    return response.data;
  },

  getStreakStats: async (referenceDate = null) => {
    const params = referenceDate ? { reference_date: referenceDate } : {};
    const response = await api.get('/progress/streaks', { params });
    return response.data;
  },

  getHistory: async (startDate = null, endDate = null) => {
    const params = {};
    if (startDate) params.start_date = startDate;
    if (endDate) params.end_date = endDate;
    const response = await api.get('/progress/history', { params });
    return response.data;
  },

  getRecentActivity: async (limit = 12, referenceDate = null) => {
    const params = { limit };
    if (referenceDate) params.reference_date = referenceDate;
    const response = await api.get('/progress/recent-activity', { params });
    return response.data;
  },
};

export default api;
