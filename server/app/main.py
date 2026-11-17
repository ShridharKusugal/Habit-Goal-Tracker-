from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.database import init_db
from app.routes import habits_router, progress_router


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Initialize database tables on startup
    init_db()
    yield


app = FastAPI(
    title="HabitFlow API",
    description="Full-stack Habit & Daily Goal Tracker REST API built with FastAPI and SQLite",
    version="1.0.0",
    lifespan=lifespan,
)

# Configure CORS for seamless communication with React frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register API routers
app.include_router(habits_router)
app.include_router(progress_router)


@app.get("/")
def root():
    return {
        "app": "HabitFlow – Habit & Daily Goal Tracker API",
        "version": "1.0.0",
        "status": "online",
        "docs_url": "/docs",
    }


@app.get("/api/health")
def health_check():
    return {
        "status": "healthy",
        "database": "connected",
        "service": "habitflow-api",
    }

