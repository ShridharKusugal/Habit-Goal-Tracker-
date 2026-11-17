from datetime import datetime
from typing import Optional, List
from pydantic import BaseModel, Field, field_validator


class HabitBase(BaseModel):
    name: str = Field(..., min_length=1, max_length=255, description="Name of the habit")
    description: Optional[str] = Field(None, description="Optional detailed description")
    category: str = Field(default="General", max_length=100, description="Habit category (e.g. Health, Productivity)")
    frequency: str = Field(default="daily", max_length=100, description="Frequency (e.g. daily, or Mon,Wed,Fri)")
    is_active: bool = Field(default=True, description="Whether the habit is currently active")

    @field_validator("name")
    def name_not_empty(cls, v: str) -> str:
        trimmed = v.strip()
        if not trimmed:
            raise ValueError("Habit name cannot be blank or whitespace only")
        return trimmed

    @field_validator("category")
    def category_not_empty(cls, v: str) -> str:
        trimmed = v.strip()
        return trimmed if trimmed else "General"


class HabitCreate(HabitBase):
    pass


class HabitUpdate(BaseModel):
    name: Optional[str] = Field(None, min_length=1, max_length=255)
    description: Optional[str] = None
    category: Optional[str] = Field(None, max_length=100)
    frequency: Optional[str] = Field(None, max_length=100)
    is_active: Optional[bool] = None

    @field_validator("name")
    def name_not_empty(cls, v: Optional[str]) -> Optional[str]:
        if v is not None:
            trimmed = v.strip()
            if not trimmed:
                raise ValueError("Habit name cannot be blank or whitespace only")
            return trimmed
        return v


class HabitResponse(HabitBase):
    id: int
    created_at: datetime
    is_active: bool
    is_completed_today: bool = False
    current_streak: int = 0
    longest_streak: int = 0
    total_completions: int = 0

    class Config:
        from_attributes = True


class HabitDetailResponse(HabitResponse):
    recent_completions: List[str] = []  # List of YYYY-MM-DD dates

