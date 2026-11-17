import sys
import os
from datetime import date, timedelta
import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

# Add server directory to path
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from app.database import Base, get_db
from app.main import app

# Use an in-memory SQLite database for testing
TEST_DATABASE_URL = "sqlite:///:memory:"
engine = create_engine(TEST_DATABASE_URL, connect_args={"check_same_thread": False})
TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)


@pytest.fixture(scope="function")
def db_session():
    Base.metadata.create_all(bind=engine)
    db = TestingSessionLocal()
    try:
        yield db
    finally:
        db.close()
        Base.metadata.drop_all(bind=engine)


@pytest.fixture(scope="function")
def client(db_session):
    def override_get_db():
        try:
            yield db_session
        finally:
            pass

    app.dependency_overrides[get_db] = override_get_db
    with TestClient(app) as test_client:
        yield test_client
    app.dependency_overrides.clear()


def test_health_check(client):
    res = client.get("/api/health")
    assert res.status_code == 200
    assert res.json()["status"] == "healthy"


def test_create_habit(client):
    payload = {
        "name": "Read Tech Blogs",
        "description": "Read 2 articles daily",
        "category": "Learning",
        "frequency": "daily",
        "is_active": True,
    }
    res = client.post("/api/habits", json=payload)
    assert res.status_code == 201
    data = res.json()
    assert data["name"] == "Read Tech Blogs"
    assert data["category"] == "Learning"
    assert data["id"] is not None
    assert data["current_streak"] == 0
    assert data["is_completed_today"] is False


def test_create_habit_validation_error(client):
    # Blank name should fail validation
    payload = {
        "name": "   ",
        "category": "Health",
    }
    res = client.post("/api/habits", json=payload)
    assert res.status_code == 422


def test_get_habits_and_filtering(client):
    client.post("/api/habits", json={"name": "Morning Yoga", "category": "Fitness", "frequency": "daily"})
    client.post("/api/habits", json={"name": "Code Review", "category": "Productivity", "frequency": "daily"})
    client.post("/api/habits", json={"name": "Evening Tea", "category": "Health", "frequency": "daily"})

    # All habits
    res = client.get("/api/habits")
    assert res.status_code == 200
    assert len(res.json()) == 3

    # Filter by category
    res = client.get("/api/habits?category=Fitness")
    assert res.status_code == 200
    assert len(res.json()) == 1
    assert res.json()[0]["name"] == "Morning Yoga"

    # Search by name
    res = client.get("/api/habits?search=Code")
    assert res.status_code == 200
    assert len(res.json()) == 1
    assert res.json()[0]["name"] == "Code Review"


def test_update_habit(client):
    res = client.post("/api/habits", json={"name": "Hydrate", "category": "Health"})
    habit_id = res.json()["id"]

    update_res = client.put(f"/api/habits/{habit_id}", json={"name": "Hydrate 2 Liters", "is_active": False})
    assert update_res.status_code == 200
    assert update_res.json()["name"] == "Hydrate 2 Liters"
    assert update_res.json()["is_active"] is False


def test_delete_habit_and_cascade(client):
    res = client.post("/api/habits", json={"name": "Temporary Habit", "category": "General"})
    habit_id = res.json()["id"]

    # Mark complete
    today_str = date.today().isoformat()
    client.post(f"/api/habits/{habit_id}/complete", json={"date": today_str})

    # Delete habit
    del_res = client.delete(f"/api/habits/{habit_id}")
    assert del_res.status_code == 200

    # Ensure habit is 404
    get_res = client.get(f"/api/habits/{habit_id}")
    assert get_res.status_code == 404

    # Ensure completions are cascaded and progress reflects 0
    daily_res = client.get("/api/progress/daily")
    assert daily_res.json()["total_active"] == 0


def test_completion_and_prevent_duplicate(client):
    res = client.post("/api/habits", json={"name": "Jogging", "category": "Fitness"})
    habit_id = res.json()["id"]
    today_str = date.today().isoformat()

    # First completion
    comp1 = client.post(f"/api/habits/{habit_id}/complete", json={"date": today_str})
    assert comp1.status_code == 200
    assert comp1.json()["status"] == "completed"

    # Verify habit shows as completed today with 1 streak
    habit_check = client.get(f"/api/habits/{habit_id}")
    assert habit_check.json()["is_completed_today"] is True
    assert habit_check.json()["current_streak"] == 1

    # Second completion for same date (duplicate prevention)
    comp2 = client.post(f"/api/habits/{habit_id}/complete", json={"date": today_str})
    assert comp2.status_code == 200
    assert comp2.json()["status"] == "already_completed"

    # Undo completion
    undo = client.post(f"/api/habits/{habit_id}/uncomplete", json={"date": today_str})
    assert undo.status_code == 200
    assert undo.json()["status"] == "uncompleted"

    # Verify habit is now not completed
    habit_check2 = client.get(f"/api/habits/{habit_id}")
    assert habit_check2.json()["is_completed_today"] is False


def test_daily_and_weekly_progress_calculation(client):
    # Create two habits
    h1 = client.post("/api/habits", json={"name": "H1", "category": "Health"}).json()["id"]
    h2 = client.post("/api/habits", json={"name": "H2", "category": "Health"}).json()["id"]

    today = date.today()
    today_str = today.isoformat()

    # Complete 1 out of 2
    client.post(f"/api/habits/{h1}/complete", json={"date": today_str})

    daily = client.get(f"/api/progress/daily?date={today_str}").json()
    assert daily["total_active"] == 2
    assert daily["completed_today"] == 1
    assert daily["pending"] == 1
    assert daily["completion_percentage"] == 50.0

    # Weekly progress
    weekly = client.get("/api/progress/weekly").json()
    assert len(weekly["days"]) == 7
    assert weekly["total_completions"] >= 1


def test_streak_calculation_across_multiple_days(client):
    h = client.post("/api/habits", json={"name": "Meditation", "category": "Mindfulness"}).json()["id"]

    today = date.today()
    # Mark completions for yesterday, 2 days ago, and 3 days ago
    for offset in [3, 2, 1]:
        d_str = (today - timedelta(days=offset)).isoformat()
        client.post(f"/api/habits/{h}/complete", json={"date": d_str})

    # Today is not completed yet, but yesterday was completed -> streak should be 3
    habit_data = client.get(f"/api/habits/{h}").json()
    assert habit_data["current_streak"] == 3

    # Now mark today complete -> streak should become 4
    client.post(f"/api/habits/{h}/complete", json={"date": today.isoformat()})
    habit_data_after = client.get(f"/api/habits/{h}").json()
    assert habit_data_after["current_streak"] == 4
    assert habit_data_after["longest_streak"] == 4


def test_404_handling(client):
    res = client.get("/api/habits/999999")
    assert res.status_code == 404

    res = client.put("/api/habits/999999", json={"name": "Ghost"})
    assert res.status_code == 404

    res = client.delete("/api/habits/999999")
    assert res.status_code == 404

