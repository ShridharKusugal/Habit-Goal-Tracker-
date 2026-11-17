from datetime import date, datetime, timedelta
from typing import List, Set, Tuple


def parse_date(date_str: str) -> date:
    """Parse YYYY-MM-DD string into a date object."""
    return datetime.strptime(date_str, "%Y-%m-%d").date()


def calculate_habit_streaks(completion_date_strings: List[str], reference_date: date = None) -> Tuple[int, int]:
    """
    Calculate (current_streak, longest_streak) for a list of completion dates.
    
    Current streak rules:
    - If completed on reference_date (today), streak counts back from today.
    - If not completed on reference_date, but completed on reference_date - 1 (yesterday),
      the streak is maintained (counts back from yesterday) since today is not yet over.
    - If not completed today or yesterday, current streak is 0.
    
    Longest streak:
    - Maximum consecutive sequence of days anywhere in the history.
    """
    if not completion_date_strings:
        return 0, 0

    if reference_date is None:
        reference_date = date.today()

    # Convert to set of date objects and sort
    dates: Set[date] = set()
    for d_str in completion_date_strings:
        try:
            dates.add(parse_date(d_str))
        except (ValueError, TypeError):
            continue

    if not dates:
        return 0, 0

    sorted_dates = sorted(dates)

    # 1. Calculate longest streak
    longest = 0
    current_run = 0
    prev_date = None

    for d in sorted_dates:
        if prev_date is None:
            current_run = 1
        elif d == prev_date + timedelta(days=1):
            current_run += 1
        elif d == prev_date:
            pass  # duplicate date safeguard
        else:
            if current_run > longest:
                longest = current_run
            current_run = 1
        prev_date = d

    if current_run > longest:
        longest = current_run

    # 2. Calculate current streak relative to reference_date
    current_streak = 0
    check_date = reference_date

    if check_date in dates:
        # Completed today: count backwards starting from today
        while check_date in dates:
            current_streak += 1
            check_date -= timedelta(days=1)
    else:
        # Not completed today: check if completed yesterday
        yesterday = reference_date - timedelta(days=1)
        if yesterday in dates:
            check_date = yesterday
            while check_date in dates:
                current_streak += 1
                check_date -= timedelta(days=1)
        else:
            current_streak = 0

    return current_streak, longest


def calculate_overall_streaks(all_completion_dates: List[str], reference_date: date = None) -> Tuple[int, int]:
    """
    Calculate current and longest overall active streaks across all habits
    (consecutive days with at least 1 completed habit).
    """
    unique_dates = list(set(all_completion_dates))
    return calculate_habit_streaks(unique_dates, reference_date)

