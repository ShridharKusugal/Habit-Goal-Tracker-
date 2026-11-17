from datetime import datetime, timezone
from sqlalchemy import Column, Integer, String, DateTime, ForeignKey, UniqueConstraint
from sqlalchemy.orm import relationship
from app.database import Base


def utc_now():
    return datetime.now(timezone.utc)


class HabitCompletion(Base):
    __tablename__ = "habit_completions"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    habit_id = Column(
        Integer,
        ForeignKey("habits.id", ondelete="CASCADE"),
        nullable=False,
        index=True
    )
    # Stored as YYYY-MM-DD string for reliable calendar date matching across timezones
    completion_date = Column(String(10), nullable=False, index=True)
    completed_at = Column(DateTime, default=utc_now, nullable=False)

    habit = relationship("Habit", back_populates="completions")

    # Enforce uniqueness for each habit and completion date
    __table_args__ = (
        UniqueConstraint("habit_id", "completion_date", name="uq_habit_completion_date"),
    )
