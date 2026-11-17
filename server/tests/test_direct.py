"""
Comprehensive test suite verifying all required scenarios for HabitFlow:
  - Create a new habit
  - Edit an existing habit
  - Delete a habit (and verify cascade delete on completions)
  - Mark a habit as completed
  - Undo a completion
  - Prevent duplicate check-ins
  - Calculate daily completion percentage
  - Calculate weekly progress
  - Maintain completion history
  - Calculate streaks accurately
  - Handle invalid requests and 404 errors
"""
import sys
import os
from datetime import date, timedelta
from fastapi import HTTPException

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from app.database import Base, SessionLocal, init_db, engine
from app.models.habit import Habit
from app.models.completion import HabitCompletion
from app.schemas.habit import HabitCreate, HabitUpdate
from app.schemas.progress import CompletionAction
from app.routes import habits as habits_route
from app.routes import progress as progress_route


def run_tests():
    print("=" * 60)
    print("  HABITFLOW BACKEND COMPREHENSIVE TEST SUITE")
    print("=" * 60)

    init_db()
    db = SessionLocal()

    try:
        # 1. Test Creating a Habit
        print("\n[Test 1] Creating a new habit...")
        habit_in = HabitCreate(
            name="Daily Morning Walk",
            description="30 minutes brisk walk in the park",
            category="Fitness",
            frequency="daily",
            is_active=True
        )
        created = habits_route.create_habit(habit_in=habit_in, db=db)
        assert created.id is not None
        assert created.name == "Daily Morning Walk"
        assert created.category == "Fitness"
        assert created.current_streak == 0
        assert created.is_completed_today is False
        habit_id = created.id
        print(f"  PASS: Created habit ID={habit_id} ('{created.name}')")

        # 2. Test Input Validation
        print("\n[Test 2] Input validation for habit creation...")
        try:
            HabitCreate(name="   ", category="Health")
            assert False, "Should have raised ValueError for blank name"
        except ValueError:
            print("  PASS: Properly rejected blank habit name")

        # 3. Test Retrieving and Filtering Habits
        print("\n[Test 3] Retrieving habits with search and category filters...")
        # Create additional habit for filtering
        habits_route.create_habit(
            habit_in=HabitCreate(name="Read System Design", category="Learning", frequency="daily"),
            db=db
        )
        all_habits = habits_route.get_habits(db=db)
        assert len(all_habits) >= 2
        print(f"  PASS: Retrieved all habits (total count: {len(all_habits)})")

        fitness_habits = habits_route.get_habits(category="Fitness", db=db)
        assert all(h.category.lower() == "fitness" for h in fitness_habits)
        print(f"  PASS: Category filter returned {len(fitness_habits)} Fitness habit(s)")

        search_habits = habits_route.get_habits(search="Morning", db=db)
        assert any("Morning" in h.name for h in search_habits)
        print(f"  PASS: Search filter returned {len(search_habits)} habit(s) matching 'Morning'")

        # 4. Test Updating a Habit
        print("\n[Test 4] Updating an existing habit...")
        update_in = HabitUpdate(
            name="Daily 45-Min Brisk Walk",
            description="Extended route through the botanical garden"
        )
        updated = habits_route.update_habit(habit_id=habit_id, habit_in=update_in, db=db)
        assert updated.name == "Daily 45-Min Brisk Walk"
        assert "botanical garden" in updated.description
        print(f"  PASS: Habit successfully updated to '{updated.name}'")

        # 5. Test Marking Habit as Completed & Preventing Duplicate Check-in
        print("\n[Test 5] Marking habit as completed and preventing duplicate...")
        today_str = date.today().isoformat()
        action = CompletionAction(date=today_str)
        comp_res = habits_route.complete_habit(habit_id=habit_id, action=action, db=db)
        assert comp_res.status == "completed"
        assert comp_res.habit_id == habit_id
        print("  PASS: Marked habit as completed for today")

        # Verify habit detail shows completed today & streak = 1
        detail = habits_route.get_habit(habit_id=habit_id, db=db)
        assert detail.is_completed_today is True
        assert detail.current_streak >= 1
        print(f"  PASS: Habit details verified (is_completed_today={detail.is_completed_today}, streak={detail.current_streak})")

        # Attempt duplicate completion for same date
        dup_res = habits_route.complete_habit(habit_id=habit_id, action=action, db=db)
        assert dup_res.status == "already_completed"
        print("  PASS: Duplicate completion safely prevented without error")

        # 6. Test Daily Progress Calculations
        print("\n[Test 6] Calculating daily completion percentage and stats...")
        daily = progress_route.get_daily_progress(date=today_str, db=db)
        assert daily.total_active >= 1
        assert daily.completed_today >= 1
        assert daily.completion_percentage > 0.0
        assert habit_id in daily.completed_habit_ids
        print(f"  PASS: Daily stats -> Total: {daily.total_active}, Completed: {daily.completed_today}, "
              f"Pending: {daily.pending}, Rate: {daily.completion_percentage}%")

        # 7. Test Weekly Progress Calculations
        print("\n[Test 7] Calculating weekly progress breakdown...")
        weekly = progress_route.get_weekly_progress(db=db)
        assert len(weekly.days) == 7
        assert weekly.total_completions >= 1
        print(f"  PASS: Weekly progress generated for 7 days (Total completions: {weekly.total_completions}, Avg: {weekly.average_completion_rate}%)")

        # 8. Test Streak Statistics Across Multiple Days
        print("\n[Test 8] Testing multi-day consecutive streak calculation...")
        # Create test habit for multi-day streak
        streak_habit = habits_route.create_habit(
            habit_in=HabitCreate(name="Continuous Streak Test", category="Mindfulness"),
            db=db
        )
        s_id = streak_habit.id
        today = date.today()

        # Mark completions for yesterday, 2 days ago, and 3 days ago
        for days_back in [3, 2, 1]:
            d_back_str = (today - timedelta(days=days_back)).isoformat()
            habits_route.complete_habit(habit_id=s_id, action=CompletionAction(date=d_back_str), db=db)

        # Before marking today: streak should be 3 (since yesterday was done)
        s_detail = habits_route.get_habit(habit_id=s_id, db=db)
        assert s_detail.current_streak == 3
        print(f"  PASS: Pre-today streak correctly recognized as {s_detail.current_streak}")

        # Now mark today: streak should become 4
        habits_route.complete_habit(habit_id=s_id, action=CompletionAction(date=today_str), db=db)
        s_detail_after = habits_route.get_habit(habit_id=s_id, db=db)
        assert s_detail_after.current_streak == 4
        assert s_detail_after.longest_streak == 4
        print(f"  PASS: Consecutive streak updated to {s_detail_after.current_streak} (Longest: {s_detail_after.longest_streak})")

        # 9. Test Streaks and History Endpoints
        print("\n[Test 9] Testing streaks summary and calendar history...")
        streak_stats = progress_route.get_streak_stats(db=db)
        assert streak_stats.current_overall_streak >= 1
        assert len(streak_stats.habit_streaks) >= 1
        print(f"  PASS: Streak stats -> Overall Current: {streak_stats.current_overall_streak}, Overall Longest: {streak_stats.longest_overall_streak}")

        history = progress_route.get_completion_history(db=db)
        assert len(history.days) > 0
        assert history.total_completions_in_period >= 1
        print(f"  PASS: History matrix -> {len(history.days)} days returned, {history.total_completions_in_period} completions")

        # 10. Test Undo Completion
        print("\n[Test 10] Undoing a completion...")
        undo_res = habits_route.uncomplete_habit(habit_id=habit_id, action=action, db=db)
        assert undo_res.status == "uncompleted"
        detail_after_undo = habits_route.get_habit(habit_id=habit_id, db=db)
        assert detail_after_undo.is_completed_today is False
        print("  PASS: Successfully undid completion, status updated immediately")

        # 11. Test Deleting a Habit and Cascading Completions
        print("\n[Test 11] Deleting habit and verifying completion cascade...")
        del_res = habits_route.delete_habit(habit_id=s_id, db=db)
        assert del_res["status"] == "success"

        # Verify habit is gone
        try:
            habits_route.get_habit(habit_id=s_id, db=db)
            assert False, "Should have raised 404 for deleted habit"
        except HTTPException as e:
            assert e.status_code == 404
            print(f"  PASS: Deleted habit returned 404 as expected ({e.detail})")

        # Verify no orphan completions exist for this habit
        remaining_comps = db.query(HabitCompletion).filter(HabitCompletion.habit_id == s_id).count()
        assert remaining_comps == 0
        print(f"  PASS: Verified 0 orphan completion records remain (cascade verified)")

        # 12. Test 404 Error Handling for Non-Existent Resources
        print("\n[Test 12] Error handling for non-existent habit IDs...")
        try:
            habits_route.update_habit(habit_id=999999, habit_in=HabitUpdate(name="NonExistent"), db=db)
            assert False, "Should raise 404"
        except HTTPException as e:
            assert e.status_code == 404
            print("  PASS: 404 correctly raised on updating non-existent habit")

        try:
            habits_route.delete_habit(habit_id=999999, db=db)
            assert False, "Should raise 404"
        except HTTPException as e:
            assert e.status_code == 404
            print("  PASS: 404 correctly raised on deleting non-existent habit")

        print("\n" + "=" * 60)
        print("  🎉 ALL 12 TEST SUITE SCENARIOS PASSED WITH ZERO ERRORS!")
        print("=" * 60)

    finally:
        db.close()


if __name__ == "__main__":
    run_tests()

