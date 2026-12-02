from datetime import date, datetime, timedelta
from typing import Optional, List
from sqlalchemy.orm import Session
from app.models.habit import Habit
from app.models.completion import HabitCompletion
from app.schemas.progress import (
    DailyProgressResponse,
    WeeklyProgressResponse,
    WeeklyDayProgress,
    StreakStatsResponse,
    HabitStreakItem,
    HistoryResponse,
    CalendarDayHistory,
    RecentActivityItem,
    RecentActivityResponse,
)
from app.services.streak_service import (
    calculate_habit_streaks,
    calculate_overall_streaks,
    parse_date,
)


def get_daily_progress(db: Session, date_str: Optional[str] = None) -> DailyProgressResponse:
    """Calculate daily metrics for a specific date (defaults to today)."""
    target_date = date_str if date_str else date.today().isoformat()
    ref_date = parse_date(target_date)

    # Active habits
    active_habits = db.query(Habit).filter(Habit.is_active == True).all()
    total_active = len(active_habits)
    active_ids = {h.id for h in active_habits}

    # Completions on target date for active habits
    completions_on_date = db.query(HabitCompletion).filter(
        HabitCompletion.completion_date == target_date,
        HabitCompletion.habit_id.in_(active_ids) if active_ids else False
    ).all()

    completed_ids = [c.habit_id for c in completions_on_date]
    completed_count = len(completed_ids)
    pending_count = max(0, total_active - completed_count)
    pct = round((completed_count / total_active * 100), 1) if total_active > 0 else 0.0

    # Overall streak across all habits
    all_completions = db.query(HabitCompletion.completion_date).all()
    all_date_strings = [c[0] for c in all_completions]
    curr_overall, long_overall = calculate_overall_streaks(all_date_strings, reference_date=ref_date)

    return DailyProgressResponse(
        date=target_date,
        total_active=total_active,
        completed_today=completed_count,
        pending=pending_count,
        completion_percentage=pct,
        completed_habit_ids=completed_ids,
        current_overall_streak=curr_overall,
        longest_overall_streak=long_overall,
    )


def get_weekly_progress(
    db: Session,
    start_date_str: Optional[str] = None,
    end_date_str: Optional[str] = None
) -> WeeklyProgressResponse:
    """Calculate 7-day progress ending at end_date (or today)."""
    if end_date_str:
        end_dt = parse_date(end_date_str)
    else:
        end_dt = date.today()

    if start_date_str:
        start_dt = parse_date(start_date_str)
    else:
        start_dt = end_dt - timedelta(days=6)

    # Active habits count
    active_habits = db.query(Habit).filter(Habit.is_active == True).all()
    active_ids = {h.id for h in active_habits}
    total_active = len(active_ids)

    # Fetch completions in range
    day_count = (end_dt - start_dt).days + 1
    date_list = [start_dt + timedelta(days=i) for i in range(day_count)]
    start_iso = start_dt.isoformat()
    end_iso = end_dt.isoformat()

    completions = db.query(HabitCompletion).filter(
        HabitCompletion.completion_date >= start_iso,
        HabitCompletion.completion_date <= end_iso,
        HabitCompletion.habit_id.in_(active_ids) if active_ids else False
    ).all()

    # Group completions by date
    completions_by_date = {}
    for c in completions:
        completions_by_date.setdefault(c.completion_date, []).append(c.habit_id)

    day_progress_list = []
    total_completed_all_days = 0

    day_names = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]

    for d in date_list:
        d_iso = d.isoformat()
        comp_ids = completions_by_date.get(d_iso, [])
        comp_count = len(comp_ids)
        total_completed_all_days += comp_count
        pct = round((comp_count / total_active * 100), 1) if total_active > 0 else 0.0

        day_progress_list.append(
            WeeklyDayProgress(
                date=d_iso,
                day_name=day_names[d.weekday()],
                total_habits=total_active,
                completed_count=comp_count,
                completion_percentage=pct,
                completed_habit_ids=comp_ids,
            )
        )

    possible_completions = total_active * len(date_list)
    avg_rate = (
        round((total_completed_all_days / possible_completions * 100), 1)
        if possible_completions > 0
        else 0.0
    )

    return WeeklyProgressResponse(
        start_date=start_iso,
        end_date=end_iso,
        days=day_progress_list,
        average_completion_rate=avg_rate,
        total_completions=total_completed_all_days,
    )


def get_streak_stats(db: Session, reference_date_str: Optional[str] = None) -> StreakStatsResponse:
    """Retrieve current and longest streak for each habit and overall."""
    ref_dt = parse_date(reference_date_str) if reference_date_str else date.today()

    all_habits = db.query(Habit).order_by(Habit.id.asc()).all()
    habit_streaks: List[HabitStreakItem] = []

    all_completion_dates = []

    for h in all_habits:
        dates = [c.completion_date for c in h.completions]
        all_completion_dates.extend(dates)
        curr, long = calculate_habit_streaks(dates, reference_date=ref_dt)
        last_date = max(dates) if dates else None

        habit_streaks.append(
            HabitStreakItem(
                habit_id=h.id,
                habit_name=h.name,
                category=h.category,
                current_streak=curr,
                longest_streak=long,
                total_completions=len(dates),
                last_completed_date=last_date,
            )
        )

    overall_curr, overall_long = calculate_overall_streaks(all_completion_dates, reference_date=ref_dt)

    return StreakStatsResponse(
        current_overall_streak=overall_curr,
        longest_overall_streak=overall_long,
        habit_streaks=habit_streaks,
    )


def get_calendar_history(
    db: Session,
    start_date_str: Optional[str] = None,
    end_date_str: Optional[str] = None
) -> HistoryResponse:
    """Retrieve completion history matrix across a date range for the calendar view."""
    if end_date_str:
        end_dt = parse_date(end_date_str)
    else:
        end_dt = date.today()

    if start_date_str:
        start_dt = parse_date(start_date_str)
    else:
        # Default to 35 days (5 full weeks) to cover month views comfortably
        start_dt = end_dt - timedelta(days=34)

    active_habits = db.query(Habit).filter(Habit.is_active == True).all()
    active_ids = {h.id for h in active_habits}
    total_active = len(active_ids)

    start_iso = start_dt.isoformat()
    end_iso = end_dt.isoformat()

    completions = db.query(HabitCompletion).filter(
        HabitCompletion.completion_date >= start_iso,
        HabitCompletion.completion_date <= end_iso
    ).all()

    by_date = {}
    for c in completions:
        by_date.setdefault(c.completion_date, []).append(c.habit_id)

    num_days = (end_dt - start_dt).days + 1
    days_result = []
    total_comps = 0

    for i in range(num_days):
        d = start_dt + timedelta(days=i)
        d_iso = d.isoformat()
        c_ids = by_date.get(d_iso, [])
        comp_count = len(c_ids)
        total_comps += comp_count
        pct = round((comp_count / total_active * 100), 1) if total_active > 0 else 0.0

        days_result.append(
            CalendarDayHistory(
                date=d_iso,
                completed_count=comp_count,
                total_active=total_active,
                percentage=pct,
                completed_habit_ids=c_ids,
            )
        )

    return HistoryResponse(
        start_date=start_iso,
        end_date=end_iso,
        days=days_result,
        total_completions_in_period=total_comps,
    )


def get_recent_activity(db: Session, limit: int = 12, reference_date_str: Optional[str] = None) -> RecentActivityResponse:
    """Build a chronological timeline strictly from stored habit creation and completion records."""
    ref_dt = parse_date(reference_date_str) if reference_date_str else date.today()
    ref_iso = ref_dt.isoformat()
    yesterday_iso = (ref_dt - timedelta(days=1)).isoformat()

    habits = db.query(Habit).all()
    habit_map = {h.id: h for h in habits}

    events: List[RecentActivityItem] = []

    # 1. Actual completion records
    recent_completions = (
        db.query(HabitCompletion)
        .filter(HabitCompletion.completion_date <= ref_iso)
        .order_by(HabitCompletion.completed_at.desc())
        .limit(limit * 2)
        .all()
    )
    completed_yesterday_ids = set()
    for comp in recent_completions:
        h = habit_map.get(comp.habit_id)
        if not h:
            continue
        if comp.completion_date == yesterday_iso:
            completed_yesterday_ids.add(h.id)
        ts = comp.completed_at
        if ts.tzinfo is None:
            ts = ts.replace(tzinfo=datetime.now().astimezone().tzinfo)
        events.append(
            RecentActivityItem(
                id=f"comp-{comp.id}",
                event_type="completed",
                habit_id=h.id,
                habit_name=h.name,
                category=h.category,
                timestamp=ts,
                date=comp.completion_date,
                description=f"Completed {h.name}",
            )
        )

    # 2. Habit creation events
    for h in habits:
        ts = h.created_at
        if ts.tzinfo is None:
            ts = ts.replace(tzinfo=datetime.now().astimezone().tzinfo)
        events.append(
            RecentActivityItem(
                id=f"create-{h.id}",
                event_type="created",
                habit_id=h.id,
                habit_name=h.name,
                category=h.category,
                timestamp=ts,
                date=h.created_at.date().isoformat(),
                description=f"Created habit {h.name}",
            )
        )

    # 3. Missed yesterday for active habits that already existed on or before yesterday
    for h in habits:
        if not h.is_active:
            continue
        created_date_iso = h.created_at.date().isoformat()
        if created_date_iso <= yesterday_iso and h.id not in completed_yesterday_ids:
            # Verify against DB in case recent_completions limit didn't include yesterday
            has_comp = db.query(HabitCompletion).filter(
                HabitCompletion.habit_id == h.id,
                HabitCompletion.completion_date == yesterday_iso,
            ).first()
            if not has_comp:
                y_dt = datetime.combine(ref_dt - timedelta(days=1), datetime.max.time().replace(microsecond=0))
                events.append(
                    RecentActivityItem(
                        id=f"missed-{h.id}-{yesterday_iso}",
                        event_type="missed",
                        habit_id=h.id,
                        habit_name=h.name,
                        category=h.category,
                        timestamp=y_dt,
                        date=yesterday_iso,
                        description=f"Missed {h.name}",
                    )
                )

    def sort_key(item: RecentActivityItem):
        ts = item.timestamp
        return ts.replace(tzinfo=None) if ts.tzinfo else ts

    events.sort(key=sort_key, reverse=True)
    return RecentActivityResponse(events=events[:limit])

