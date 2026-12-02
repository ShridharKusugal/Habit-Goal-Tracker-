from typing import Optional, Annotated
from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from app.database import get_db
from app.schemas.progress import (
    DailyProgressResponse,
    WeeklyProgressResponse,
    StreakStatsResponse,
    HistoryResponse,
    RecentActivityResponse,
)
from app.services import progress_service

router = APIRouter(prefix="/api/progress", tags=["Progress & Streaks"])


@router.get("/daily", response_model=DailyProgressResponse)
def get_daily_progress(
    date: Annotated[Optional[str], Query(description="Date in YYYY-MM-DD format (defaults to today)")] = None,
    db: Session = Depends(get_db),
):
    """Retrieve daily summary including completion rate, completed habits, and streaks."""
    return progress_service.get_daily_progress(db, date_str=date)


@router.get("/weekly", response_model=WeeklyProgressResponse)
def get_weekly_progress(
    start_date: Annotated[Optional[str], Query(description="Start date in YYYY-MM-DD format")] = None,
    end_date: Annotated[Optional[str], Query(description="End date in YYYY-MM-DD format")] = None,
    db: Session = Depends(get_db),
):
    """Retrieve weekly overview with day-by-day breakdown."""
    return progress_service.get_weekly_progress(
        db,
        start_date_str=start_date,
        end_date_str=end_date,
    )


@router.get("/streaks", response_model=StreakStatsResponse)
def get_streak_stats(
    reference_date: Annotated[Optional[str], Query(description="Reference date (defaults to today)")] = None,
    db: Session = Depends(get_db),
):
    """Retrieve streak statistics for each habit and overall consecutive active days."""
    return progress_service.get_streak_stats(db, reference_date_str=reference_date)


@router.get("/history", response_model=HistoryResponse)
def get_completion_history(
    start_date: Annotated[Optional[str], Query(description="Start date in YYYY-MM-DD format")] = None,
    end_date: Annotated[Optional[str], Query(description="End date in YYYY-MM-DD format")] = None,
    db: Session = Depends(get_db),
):
    """Retrieve historical calendar matrix data for past habit tracking records."""
    return progress_service.get_calendar_history(
        db,
        start_date_str=start_date,
        end_date_str=end_date,
    )


@router.get("/recent-activity", response_model=RecentActivityResponse)
def get_recent_activity(
    limit: Annotated[int, Query(ge=1, le=50, description="Maximum number of activity events")] = 12,
    reference_date: Annotated[Optional[str], Query(description="Reference date in YYYY-MM-DD format")] = None,
    db: Session = Depends(get_db),
):
    """Retrieve chronological habit activity events derived from stored records."""
    return progress_service.get_recent_activity(db, limit=limit, reference_date_str=reference_date)
