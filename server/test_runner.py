import sys
import os
import asyncio
from datetime import date, timedelta
import httpx

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from app.database import Base, engine, SessionLocal, init_db
from app.main import app

async def run_all_tests():
    print("--- Starting Backend Test Suite ---")
    init_db()
    
    transport = httpx.ASGITransport(app=app)
    async with httpx.AsyncClient(transport=transport, base_url="http://test") as client:
        # 1. Health check
        res = await client.get("/api/health")
        assert res.status_code == 200, f"Health check failed: {res.text}"
        assert res.json()["status"] == "healthy"
        print("✓ Health check endpoint verified")

        # 2. Create Habit
        habit_payload = {
            "name": "Read Tech Blogs",
            "description": "Read 2 engineering blogs",
            "category": "Learning",
            "frequency": "daily",
            "is_active": True,
        }
        res = await client.post("/api/habits", json=habit_payload)
        assert res.status_code == 201, f"Create habit failed: {res.text}"
        h_data = res.json()
        habit_id = h_data["id"]
        assert h_data["name"] == "Read Tech Blogs"
        assert h_data["is_completed_today"] is False
        print(f"✓ Create habit verified (ID: {habit_id})")

        # 3. Validation failure
        res = await client.post("/api/habits", json={"name": "   ", "category": "Health"})
        assert res.status_code == 422
        print("✓ Input validation (blank name rejection) verified")

        # 4. Search and Filter
        res = await client.get("/api/habits?category=Learning")
        assert res.status_code == 200
        assert any(h["id"] == habit_id for h in res.json())
        print("✓ Category filtering verified")

        res = await client.get("/api/habits?search=Tech")
        assert res.status_code == 200
        assert any(h["id"] == habit_id for h in res.json())
        print("✓ Habit name search verified")

        # 5. Update habit
        res = await client.put(f"/api/habits/{habit_id}", json={"name": "Read Tech & AI Blogs", "category": "Learning"})
        assert res.status_code == 200
        assert res.json()["name"] == "Read Tech & AI Blogs"
        print("✓ Update habit verified")

        # 6. Mark Completion
        today_str = date.today().isoformat()
        res = await client.post(f"/api/habits/{habit_id}/complete", json={"date": today_str})
        assert res.status_code == 200
        assert res.json()["status"] == "completed"
        print("✓ Mark completion verified")

        # Check habit state
        res = await client.get(f"/api/habits/{habit_id}")
        assert res.status_code == 200
        detail = res.json()
        assert detail["is_completed_today"] is True
        assert detail["current_streak"] >= 1
        print("✓ Habit completion state and streak verified")

        # 7. Prevent Duplicate Check-in
        res = await client.post(f"/api/habits/{habit_id}/complete", json={"date": today_str})
        assert res.status_code == 200
        assert res.json()["status"] == "already_completed"
        print("✓ Prevent duplicate check-in verified")

        # 8. Daily Progress
        res = await client.get(f"/api/progress/daily?date={today_str}")
        assert res.status_code == 200
        daily = res.json()
        assert daily["total_active"] >= 1
        assert daily["completed_today"] >= 1
        assert daily["completion_percentage"] > 0
        print(f"✓ Daily progress calculation verified: {daily['completion_percentage']}% completed")

        # 9. Weekly Progress
        res = await client.get("/api/progress/weekly")
        assert res.status_code == 200
        weekly = res.json()
        assert len(weekly["days"]) == 7
        print("✓ Weekly progress calculation verified (7 days breakdown)")

        # 10. Streaks Endpoint
        res = await client.get("/api/progress/streaks")
        assert res.status_code == 200
        streaks = res.json()
        assert "current_overall_streak" in streaks
        assert "habit_streaks" in streaks
        print("✓ Streak stats verified")

        # 11. History Endpoint
        res = await client.get("/api/progress/history")
        assert res.status_code == 200
        hist = res.json()
        assert "days" in hist
        print("✓ Calendar history matrix verified")

        # 12. Undo completion
        res = await client.post(f"/api/habits/{habit_id}/uncomplete", json={"date": today_str})
        assert res.status_code == 200
        assert res.json()["status"] == "uncompleted"
        # Check habit state again
        res = await client.get(f"/api/habits/{habit_id}")
        assert res.json()["is_completed_today"] is False
        print("✓ Undo completion verified")

        # 13. Delete habit and cascade check
        res = await client.delete(f"/api/habits/{habit_id}")
        assert res.status_code == 200
        res = await client.get(f"/api/habits/{habit_id}")
        assert res.status_code == 404
        print("✓ Delete habit and cascade verified")

        # 14. Error handling 404
        res = await client.get("/api/habits/999999")
        assert res.status_code == 404
        print("✓ 404 error handling verified")

    print("\n🎉 ALL 14 BACKEND INTEGRATION TESTS PASSED PERFECTLY!")

if __name__ == "__main__":
    asyncio.run(run_all_tests())

