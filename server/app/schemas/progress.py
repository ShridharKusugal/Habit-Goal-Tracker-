from datetime import datetime
from typing import Optional, List
from pydantic import BaseModel, Field


class CompletionAction(BaseModel):
    date: Optional[str] = Field(
        None,
        description="Date in YYYY-MM-DD format. If omitted, defaults to today's date."
    )


class CompletionResponse(BaseModel):
    id: Optional[int] = None
    habit_id: int
    completion_date: str
    completed_at: Optional[datetime] = None
    status: str
    message: str


class DailyProgressResponse(BaseModel):
    date: str
    total_active: int
    completed_today: int
    pending: int
    completion_percentage: float
    completed_habit_ids: List[int]
    current_overall_streak: int
    longest_overall_streak: int


class WeeklyDayProgress(BaseModel):
    date: str
    day_name: str
    total_habits: int
    completed_count: int
    completion_percentage: float
    completed_habit_ids: List[int]


class WeeklyProgressResponse(BaseModel):
    start_date: str
    end_date: str
    days: List[WeeklyDayProgress]
    average_completion_rate: float
    total_completions: int


class HabitStreakItem(BaseModel):
    habit_id: int
    habit_name: str
    category: str
    current_streak: int
    longest_streak: int
    total_completions: int
    last_completed_date: Optional[str] = None


class StreakStatsResponse(BaseModel):
    current_overall_streak: int
    longest_overall_streak: int
    habit_streaks: List[HabitStreakItem]


class CalendarDayHistory(BaseModel):
    date: str
    completed_count: int
    total_active: int
    percentage: float
    completed_habit_ids: List[int]


class HistoryResponse(BaseModel):
    start_date: str
    end_date: str
    days: List[CalendarDayHistory]
    total_completions_in_period: int


class RecentActivityItem(BaseModel):
    id: str
    event_type: str  # "completed", "created", "missed"
    habit_id: int
    habit_name: str
    category: str
    timestamp: datetime
    date: str
    description: str


class RecentActivityResponse(BaseModel):
    events: List[RecentActivityItem]

