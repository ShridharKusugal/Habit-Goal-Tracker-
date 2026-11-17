from typing import List, Optional, Annotated
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session
from app.database import get_db
from app.schemas.habit import (
    HabitCreate,
    HabitUpdate,
    HabitResponse,
    HabitDetailResponse,
)
from app.schemas.progress import CompletionAction, CompletionResponse
from app.services import habit_service

router = APIRouter(prefix="/api/habits", tags=["Habits"])


@router.post("", response_model=HabitResponse, status_code=status.HTTP_201_CREATED)
def create_habit(habit_in: HabitCreate, db: Session = Depends(get_db)):
    """Create a new habit."""
    return habit_service.create_habit(db, habit_in)


@router.get("", response_model=List[HabitResponse])
def get_habits(
    search: Annotated[Optional[str], Query(description="Filter by habit name or description")] = None,
    category: Annotated[Optional[str], Query(description="Filter by category")] = None,
    is_active: Annotated[Optional[bool], Query(description="Filter by active status")] = None,
    target_date: Annotated[Optional[str], Query(description="Date in YYYY-MM-DD for completion check")] = None,
    db: Session = Depends(get_db),
):
    """Retrieve habits with optional filters for category, status, search, and date status."""
    return habit_service.get_habits(
        db,
        search=search,
        category=category,
        is_active=is_active,
        target_date=target_date,
    )


@router.get("/{habit_id}", response_model=HabitDetailResponse)
def get_habit(
    habit_id: int,
    target_date: Annotated[Optional[str], Query(description="Date for status")] = None,
    db: Session = Depends(get_db),
):
    """Retrieve an individual habit by ID along with completion history."""
    habit = habit_service.get_habit_by_id(db, habit_id, target_date=target_date)
    if not habit:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Habit with ID {habit_id} not found",
        )
    return habit


@router.put("/{habit_id}", response_model=HabitResponse)
def update_habit(
    habit_id: int,
    habit_in: HabitUpdate,
    db: Session = Depends(get_db),
):
    """Update an existing habit."""
    updated = habit_service.update_habit(db, habit_id, habit_in)
    if not updated:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Habit with ID {habit_id} not found",
        )
    return updated


@router.delete("/{habit_id}", status_code=status.HTTP_200_OK)
def delete_habit(habit_id: int, db: Session = Depends(get_db)):
    """Delete a habit and its historical completion records."""
    success = habit_service.delete_habit(db, habit_id)
    if not success:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Habit with ID {habit_id} not found",
        )
    return {"status": "success", "message": f"Habit {habit_id} and all related completions deleted."}


@router.post("/{habit_id}/complete", response_model=CompletionResponse)
def complete_habit(
    habit_id: int,
    action: Optional[CompletionAction] = None,
    db: Session = Depends(get_db),
):
    """
    Mark a habit as completed for a date (defaults to today).
    Safely prevents duplicate completions.
    """
    target_date = action.date if (action and action.date) else None
    result = habit_service.mark_completion(db, habit_id, target_date)

    if not result.get("success"):
        raise HTTPException(
            status_code=result.get("status_code", 400),
            detail=result.get("error", "Failed to mark completion"),
        )

    completion = result.get("completion")
    return CompletionResponse(
        id=completion.id if completion else None,
        habit_id=habit_id,
        completion_date=completion.completion_date if completion else (target_date or ""),
        completed_at=completion.completed_at if completion else None,
        status="already_completed" if result.get("already_completed") else "completed",
        message=result.get("message", "Habit completed successfully"),
    )


@router.post("/{habit_id}/uncomplete", response_model=CompletionResponse)
def uncomplete_habit(
    habit_id: int,
    action: Optional[CompletionAction] = None,
    db: Session = Depends(get_db),
):
    """Undo a habit completion for a specific date."""
    target_date = action.date if (action and action.date) else None
    result = habit_service.undo_completion(db, habit_id, target_date)

    if not result.get("success"):
        raise HTTPException(
            status_code=result.get("status_code", 400),
            detail=result.get("error", "Failed to undo completion"),
        )

    return CompletionResponse(
        id=None,
        habit_id=habit_id,
        completion_date=target_date or "",
        completed_at=None,
        status="uncompleted",
        message=result.get("message", "Habit marked incomplete"),
    )
