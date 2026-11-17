"""
Database initialization script for HabitFlow.
Creates the SQLite database and all required tables:
  1. habits
  2. habit_completions
Enforces foreign key relationships and unique constraints.
"""
import sys
import os

# Add server directory to Python path
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from app.database import engine, Base, init_db
from app.models.habit import Habit
from app.models.completion import HabitCompletion


def main():
    print("Initializing HabitFlow SQLite Database...")
    init_db()
    print("Successfully created all database tables:")
    print("  - habits (id, name, description, category, frequency, created_at, is_active)")
    print("  - habit_completions (id, habit_id, completion_date, completed_at, UNIQUE(habit_id, completion_date))")
    print("Foreign key constraints and cascade deletes are enabled.")


if __name__ == "__main__":
    main()

