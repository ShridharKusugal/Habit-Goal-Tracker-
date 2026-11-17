from datetime import date, datetime, timezone
from typing import List, Optional
from sqlalchemy.orm import Session
from sqlalchemy import func
from app.models.habit import Habit
from app.models.completion import HabitCompletion
from app.schemas.habit import HabitCreate, HabitUpdate, HabitResponse, HabitDetailResponse
from app.services.streak_service import calculate_habit_streaks, parse_date


def utc_now():
    return datetime.now(timezone.utc)


def get_habit_stats(habit: Habit, target_date_str: str) -> dict:
    """Helper to compute streak, today completion, and total count for a habit."""
    completion_dates = [c.completion_date for c in habit.completions]
    target_dt = parse_date(target_date_str)
    curr_streak, long_streak = calculate_habit_streaks(completion_dates, reference_date=target_dt)
    is_completed = target_date_str in completion_dates

    return {
        "is_completed_today": is_completed,
        "current_streak": curr_streak,
        "longest_streak": long_streak,
        "total_completions": len(completion_dates),
    }


def create_habit(db: Session, habit_in: HabitCreate) -> HabitResponse:
    """Create a new habit in database."""
    habit = Habit(
        name=habit_in.name,
        description=habit_in.description,
        category=habit_in.category,
        frequency=habit_in.frequency,
        is_active=habit_in.is_active,
        created_at=utc_now(),
    )
    db.add(habit)
    db.commit()
    db.refresh(habit)

    today_str = date.today().isoformat()
    stats = get_habit_stats(habit, today_str)
    
    return HabitResponse(
        id=habit.id,
        name=habit.name,
        description=habit.description,
        category=habit.category,
        frequency=habit.frequency,
        is_active=habit.is_active,
        created_at=habit.created_at,
        **stats
    )


def get_habits(
    db: Session,
    search: Optional[str] = None,
    category: Optional[str] = None,
    is_active: Optional[bool] = None,
    target_date: Optional[str] = None
) -> List[HabitResponse]:
    """Retrieve habits with optional search, category, and status filters."""
    query = db.query(Habit)

    if is_active is not None:
        query = query.filter(Habit.is_active == is_active)

    if category and category.lower() != "all":
        query = query.filter(func.lower(Habit.category) == category.lower().strip())

    if search:
        search_pattern = f"%{search.strip()}%"
        query = query.filter(
            (Habit.name.ilike(search_pattern)) | 
            (Habit.description.ilike(search_pattern))
        )

    # Order by id ascending or name
    habits = query.order_by(Habit.id.asc()).all()

    target_dt_str = target_date if target_date else date.today().isoformat()
    result = []
    for h in habits:
        stats = get_habit_stats(h, target_dt_str)
        result.append(
            HabitResponse(
                id=h.id,
                name=h.name,
                description=h.description,
                category=h.category,
                frequency=h.frequency,
                is_active=h.is_active,
                created_at=h.created_at,
                **stats
            )
        )
    return result


def get_habit_by_id(db: Session, habit_id: int, target_date: Optional[str] = None) -> Optional[HabitDetailResponse]:
    """Retrieve a single habit by ID with detailed completion history."""
    habit = db.query(Habit).filter(Habit.id == habit_id).first()
    if not habit:
        return None

    target_dt_str = target_date if target_date else date.today().isoformat()
    stats = get_habit_stats(habit, target_dt_str)
    all_dates = sorted([c.completion_date for c in habit.completions], reverse=True)

    return HabitDetailResponse(
        id=habit.id,
        name=habit.name,
        description=habit.description,
        category=habit.category,
        frequency=habit.frequency,
        is_active=habit.is_active,
        created_at=habit.created_at,
        recent_completions=all_dates[:30],
        **stats
    )


def update_habit(db: Session, habit_id: int, habit_in: HabitUpdate) -> Optional[HabitResponse]:
    """Update an existing habit."""
    habit = db.query(Habit).filter(Habit.id == habit_id).first()
    if not habit:
        return None

    update_data = habit_in.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(habit, field, value)

    db.commit()
    db.refresh(habit)

    today_str = date.today().isoformat()
    stats = get_habit_stats(habit, today_str)

    return HabitResponse(
        id=habit.id,
        name=habit.name,
        description=habit.description,
        category=habit.category,
        frequency=habit.frequency,
        is_active=habit.is_active,
        created_at=habit.created_at,
        **stats
    )


def delete_habit(db: Session, habit_id: int) -> bool:
    """Delete a habit and automatically cascade delete its completion records."""
    habit = db.query(Habit).filter(Habit.id == habit_id).first()
    if not habit:
        return False

    db.delete(habit)
    db.commit()
    return True


def mark_completion(db: Session, habit_id: int, completion_date_str: Optional[str] = None) -> dict:
    """
    Mark a habit as completed for a given date.
    Prevents duplicate completion records for the same habit and date.
    """
    habit = db.query(Habit).filter(Habit.id == habit_id).first()
    if not habit:
        return {"success": False, "error": "Habit not found", "status_code": 404}

    target_date = completion_date_str if completion_date_str else date.today().isoformat()

    # Check for existing completion
    existing = db.query(HabitCompletion).filter(
        HabitCompletion.habit_id == habit_id,
        HabitCompletion.completion_date == target_date
    ).first()

    if existing:
        return {
            "success": True,
            "already_completed": True,
            "completion": existing,
            "message": f"Habit '{habit.name}' was already completed for {target_date}."
        }

    new_completion = HabitCompletion(
        habit_id=habit_id,
        completion_date=target_date,
        completed_at=utc_now()
    )
    db.add(new_completion)
    db.commit()
    db.refresh(new_completion)

    return {
        "success": True,
        "already_completed": False,
        "completion": new_completion,
        "message": f"Habit '{habit.name}' marked completed for {target_date}!"
    }


def undo_completion(db: Session, habit_id: int, completion_date_str: Optional[str] = None) -> dict:
    """Undo a habit completion for a given date."""
    habit = db.query(Habit).filter(Habit.id == habit_id).first()
    if not habit:
        return {"success": False, "error": "Habit not found", "status_code": 404}

    target_date = completion_date_str if completion_date_str else date.today().isoformat()

    existing = db.query(HabitCompletion).filter(
        HabitCompletion.habit_id == habit_id,
        HabitCompletion.completion_date == target_date
    ).first()

    if not existing:
        return {
            "success": True,
            "was_completed": False,
            "message": f"Habit '{habit.name}' was not completed on {target_date}."
        }

    db.delete(existing)
    db.commit()

    return {
        "success": True,
        "was_completed": True,
        "message": f"Completion undone for habit '{habit.name}' on {target_date}."
    }
