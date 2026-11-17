"""
Seed script to populate HabitFlow with realistic initial habits and completion records
spanning the past 2 weeks so that dashboards, streaks, and charts are immediately rich and engaging.
"""
import sys
import os
from datetime import date, timedelta, datetime, timezone

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from app.database import SessionLocal, init_db
from app.models.habit import Habit
from app.models.completion import HabitCompletion


def utc_now():
    return datetime.now(timezone.utc)


SAMPLE_HABITS = [
    {
        "name": "Morning Hydration (1L)",
        "description": "Drink at least 1 liter of fresh water with lemon right after waking up.",
        "category": "Health",
        "frequency": "daily",
        "is_active": True,
        "completion_pattern": [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13],  # 14-day continuous streak
    },
    {
        "name": "30-Minute Cardio / Workout",
        "description": "Hit the gym, jog outside, or complete a home HIIT session.",
        "category": "Fitness",
        "frequency": "daily",
        "is_active": True,
        "completion_pattern": [0, 1, 2, 3, 5, 6, 7, 8, 10, 11, 12, 13],
    },
    {
        "name": "Deep Work Session (90 mins)",
        "description": "Focus distraction-free on high-leverage engineering or research tasks.",
        "category": "Productivity",
        "frequency": "daily",
        "is_active": True,
        "completion_pattern": [0, 1, 2, 3, 4, 6, 7, 8, 9, 11, 12, 13],
    },
    {
        "name": "Read 20 Pages of Non-Fiction",
        "description": "Read books on system design, psychology, or personal development.",
        "category": "Learning",
        "frequency": "daily",
        "is_active": True,
        "completion_pattern": [0, 1, 2, 4, 5, 6, 8, 9, 10, 12, 13],
    },
    {
        "name": "Evening Mindfulness Meditation",
        "description": "10 minutes of guided breathwork or stillness before winding down.",
        "category": "Mindfulness",
        "frequency": "daily",
        "is_active": True,
        "completion_pattern": [0, 1, 2, 3, 4, 5, 7, 8, 9, 10, 11, 13],
    },
    {
        "name": "Track Daily Expenses & Budget",
        "description": "Log all financial transactions and review budget allocations.",
        "category": "Finance",
        "frequency": "daily",
        "is_active": True,
        "completion_pattern": [1, 2, 3, 4, 5, 6, 8, 9, 11, 12, 13],
    },
]


def seed():
    init_db()
    db = SessionLocal()
    today = date.today()

    try:
        # Check if habits already exist
        existing_count = db.query(Habit).count()
        if existing_count > 0:
            print(f"Database already contains {existing_count} habits. Skipping seed.")
            return

        print("Seeding initial habits and completions...")
        for habit_data in SAMPLE_HABITS:
            pattern = habit_data.pop("completion_pattern")
            habit = Habit(
                name=habit_data["name"],
                description=habit_data["description"],
                category=habit_data["category"],
                frequency=habit_data["frequency"],
                is_active=habit_data["is_active"],
                created_at=utc_now() - timedelta(days=20),
            )
            db.add(habit)
            db.commit()
            db.refresh(habit)

            # Add completions based on pattern (offset in days ago)
            for days_ago in pattern:
                comp_date = (today - timedelta(days=days_ago)).isoformat()
                comp = HabitCompletion(
                    habit_id=habit.id,
                    completion_date=comp_date,
                    completed_at=utc_now() - timedelta(days=days_ago),
                )
                db.add(comp)
            db.commit()
            print(f"  + Added habit '{habit.name}' with {len(pattern)} past completions.")

        print("Seed data successfully created!")

    except Exception as e:
        db.rollback()
        print(f"Error seeding database: {e}")
        raise
    finally:
        db.close()


if __name__ == "__main__":
    seed()
