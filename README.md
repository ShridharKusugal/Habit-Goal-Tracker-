# 🌟 HabitFlow – Futuristic Cyber-HUD Habit & Goal Engine

A next-generation, responsive, full-stack web application designed with a high-tech **futuristic cybernetic HUD aesthetic** to help users build enduring daily routines, monitor consistency, maintain unbroken streaks, and inspect historical progress with rich visual analytics.

Featuring an **interactive Web Audio synthesizer engine**, **laser particle celebration bursts**, **7-day sparkline telemetry**, and **deep void obsidian glassmorphism**.

Built with a **React.js** frontend, **Python FastAPI** REST backend, and **SQLite** relational database.

---

## 📸 Screenshots

| Dashboard Overview & Checklist | Calendar & Activity Matrix |
| :---: | :---: |
| ![Dashboard Overview](docs/screenshots/dashboard.png) | ![Calendar & History](docs/screenshots/calendar.png) |

| Habit Creation Modal | Analytics & Streak Leaderboard |
| :---: | :---: |
| ![Add Habit Modal](docs/screenshots/modal.png) | ![Analytics & Streaks](docs/screenshots/analytics.png) |

---

## 🚀 Key Features

### 📊 Modern Dashboard
- **Active Habits KPI**: Total active routines tracked.
- **Completed Today**: Real-time counter and progress ring of habits accomplished today.
- **Pending Count**: Habits awaiting completion today.
- **Daily Completion %**: Instant percentage indicator with color transitions.
- **Current Streak (🔥)**: Consecutive days with active completions.
- **Longest Streak (🏆)**: Personal all-time consistency record.
- **100% Celebration Banner**: Dynamic motivational alert when all daily goals are met.

### 🎯 Habit Management
- **Create Habit**: Name, optional description, category, and frequency.
- **Edit Habit**: Modify title, description, category, frequency, or toggle active/archived state.
- **Delete Habit**: Cascade delete removes habit and automatically cleans up historical records without leaving orphan rows.
- **Categories**: Health, Fitness, Productivity, Learning, Mindfulness, Finance, Lifestyle, General.
- **Frequencies**: Daily, Weekdays, Weekends, 3 Days a week, custom schedules.

### ✅ Daily Habit Tracking
- **Interactive Habit Cards**: Quick-toggle custom checkboxes with micro-animations.
- **Instant UI Synchronization**: Optimistic state updates ensure 0ms lag on check-ins.
- **Duplicate Prevention**: Database unique constraints (`UNIQUE(habit_id, completion_date)`) and API guards safely prevent duplicate completions for the same habit and date.
- **Undo Completion**: Easily reverse accidental check-ins.

### 📅 Weekly Progress & Streaks
- **7-Day Visual Bar Chart**: Shows daily completion ratios, percentages, and highlights today.
- **Streak Calculation Engine**: Accurately computes consecutive multi-day runs (grace period for in-progress days).
- **Calendar Consistency Heatmap**: Interactive 35-day grid with color-coded completion levels (0%, <40%, <70%, <100%, 100%).
- **Day Inspector**: Click any calendar day to inspect exactly which habits were completed or missed.

### 🔍 Search & Filtering
- **Keyword Search**: Instant client & backend search across habit names and descriptions.
- **Category Filter**: Filter cards by specific domains (Health, Fitness, Productivity, etc.).
- **Status Filter**: View All, Pending, or Completed habits with real-time counts.

---

## 🛠️ Technology Stack

| Layer | Technology | Purpose |
| :--- | :--- | :--- |
| **Frontend** | React 18, Vite | Reactive component UI and lightning-fast HMR |
| **Styling** | Modern CSS3, CSS Variables | Responsive dark/light SaaS aesthetic |
| **Icons** | Lucide React | Clean, scalable vector icons |
| **HTTP Client** | Axios | REST API communication |
| **Backend** | Python 3.10+, FastAPI | High-performance asynchronous REST API |
| **Data Validation** | Pydantic v2 | Robust input validation and schema serialization |
| **ORM / Database** | SQLAlchemy 2.0, SQLite | Relational database with foreign keys and cascade delete |
| **Testing** | Pytest, HTTPX | Comprehensive integration test suite |

---

## 📂 Architecture & Folder Structure

```
habitflow/
├── client/                     # Frontend React Application
│   ├── public/                 # Static assets
│   ├── src/
│   │   ├── components/         # Reusable UI components
│   │   │   ├── CalendarView.jsx    # Monthly consistency heatmap
│   │   │   ├── HabitCard.jsx       # Interactive habit item with toggle & sparklines
│   │   │   ├── HabitModal.jsx      # Create & edit habit dialog
│   │   │   ├── Header.jsx          # Top bar with date, search & audio toggle
│   │   │   ├── HeroProgress.jsx    # Circular progress gauge & daily momentum banner
│   │   │   ├── MetricCard.jsx      # KPI statistics widget
│   │   │   ├── Sidebar.jsx         # Navigation drawer & progress widget
│   │   │   ├── Toast.jsx           # Notification alert snackbar
│   │   │   └── WeeklyChart.jsx     # 7-day completion bar chart
│   │   ├── utils/
│   │   │   ├── audio.js            # Web Audio API futuristic sound synthesizer
│   │   │   └── confetti.js         # Laser spark particle burst animation
│   │   ├── hooks/
│   │   │   └── useHabits.js        # State management, optimistic updates, API orchestration
│   │   ├── pages/
│   │   │   ├── AnalyticsPage.jsx   # Streak leaderboards & category distribution
│   │   │   ├── CalendarPage.jsx    # Historical activity matrix & day logs
│   │   │   ├── DashboardPage.jsx   # Main overview & today's checklist
│   │   │   └── HabitsPage.jsx      # Habit management grid
│   │   ├── services/
│   │   │   └── api.js              # Axios REST API client methods
│   │   ├── styles/
│   │   │   └── index.css           # Modern design system & responsive styling
│   │   ├── App.jsx                 # Root layout & modal controllers
│   │   └── main.jsx                # React DOM entry point
│   ├── index.html              # HTML5 template
│   ├── package.json            # Node dependencies & build scripts
│   └── vite.config.js          # Vite configuration
│
├── server/                     # Backend FastAPI Application
│   ├── app/
│   │   ├── models/             # SQLAlchemy ORM Models
│   │   │   ├── __init__.py
│   │   │   ├── habit.py            # Habit entity (cascades completions)
│   │   │   └── completion.py       # HabitCompletion entity with unique constraint
│   │   ├── routes/             # FastAPI API Endpoints
│   │   │   ├── __init__.py
│   │   │   ├── habits.py           # Habit CRUD & check-in endpoints
│   │   │   └── progress.py         # Daily, weekly, streak & history APIs
│   │   ├── schemas/            # Pydantic v2 Models
│   │   │   ├── __init__.py
│   │   │   ├── habit.py            # Request/Response schemas & validators
│   │   │   └── progress.py         # Progress & streak schemas
│   │   ├── services/           # Business Logic Layer
│   │   │   ├── __init__.py
│   │   │   ├── habit_service.py    # Habit querying & mutation logic
│   │   │   ├── progress_service.py # Metrics aggregation & calculations
│   │   │   └── streak_service.py   # Multi-day consecutive streak algorithm
│   │   ├── database.py         # SQLite engine & foreign-key event listener
│   │   └── main.py             # FastAPI application setup & CORS configuration
│   ├── tests/
│   │   ├── test_api.py         # Unit tests
│   │   └── test_direct.py      # Comprehensive 12-scenario integration test suite
│   ├── init_db.py              # Standalone database initialization script
│   ├── seed_data.py            # Populates realistic demo habits and past completions
│   └── requirements.txt        # Python backend dependencies
│
├── docs/                       # Project documentation & screenshots
│   └── screenshots/
│
├── run_dev.py                  # One-command full-stack launcher (Backend + Frontend)
├── .gitignore                  # Git ignore rules
└── README.md                   # Project documentation
```

---

## 🗄️ Database Design

The application utilizes **SQLite** with foreign keys enabled (`PRAGMA foreign_keys=ON;`).

```mermaid
erDiagram
    HABITS ||--o{ HABIT_COMPLETIONS : "has many (cascades on delete)"
    HABITS {
        int id PK "Auto-increment primary key"
        string name "Required habit title"
        text description "Optional description"
        string category "Category (Health, Fitness, etc.)"
        string frequency "e.g. daily, weekdays"
        datetime created_at "Timestamp of creation"
        boolean is_active "Active status flag"
    }
    HABIT_COMPLETIONS {
        int id PK "Auto-increment primary key"
        int habit_id FK "References habits(id)"
        string completion_date "Date in YYYY-MM-DD format"
        datetime completed_at "Check-in timestamp"
    }
```

- **Uniqueness**: `UNIQUE(habit_id, completion_date)` ensures no duplicate completions exist for any habit on the same calendar day.
- **Cascade Delete**: When a habit is deleted, all its related completion records are automatically wiped out, maintaining referential integrity.

---

## 📡 REST API Reference

### Habit Management (`/api/habits`)

| Method | Endpoint | Description | Query / Body | Status Codes |
| :--- | :--- | :--- | :--- | :--- |
| `POST` | `/api/habits` | Create a new habit | Body: `HabitCreate` | `201 Created`, `422` |
| `GET` | `/api/habits` | List all habits with streak & today status | `search`, `category`, `is_active`, `target_date` | `200 OK` |
| `GET` | `/api/habits/{id}` | Get single habit details & recent completions | Path: `id` | `200 OK`, `404` |
| `PUT` | `/api/habits/{id}` | Update existing habit | Body: `HabitUpdate` | `200 OK`, `404` |
| `DELETE`| `/api/habits/{id}` | Delete habit & cascade completion records | Path: `id` | `200 OK`, `404` |
| `POST` | `/api/habits/{id}/complete` | Mark habit complete (prevents duplicates) | Body: `{ "date": "YYYY-MM-DD" }` (optional) | `200 OK`, `404` |
| `POST` | `/api/habits/{id}/uncomplete` | Undo completion for date | Body: `{ "date": "YYYY-MM-DD" }` (optional) | `200 OK`, `404` |

### Progress & Analytics (`/api/progress`)

| Method | Endpoint | Description | Query Parameters |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/progress/daily` | Total active, completed count, pending, completion %, overall streaks | `date` (YYYY-MM-DD, defaults today) |
| `GET` | `/api/progress/weekly` | 7-day day-by-day progress, ratios, average rate | `start_date`, `end_date` |
| `GET` | `/api/progress/streaks` | Current and longest streak stats per habit & overall | `reference_date` |
| `GET` | `/api/progress/history` | Calendar completion matrix & total completions in period | `start_date`, `end_date` |

---

## ⚙️ Installation & Local Setup

### Prerequisites
- **Python**: Version 3.10 or higher
- **Node.js**: Version 18 or higher (with npm)

### Method 1: Single-Command Quick Start (Recommended)

Start both backend and frontend servers with one command:
```bash
python run_dev.py
```
This automatically initializes the SQLite database, starts the FastAPI server on `http://127.0.0.1:8000`, and starts the Vite development server on `http://127.0.0.1:5173`.

---

### Method 2: Manual Step-by-Step Setup

#### 1. Setup & Start Backend Server
```bash
# Navigate to server directory
cd server

# Install Python dependencies
pip install -r requirements.txt

# Initialize database schema
python init_db.py

# (Optional) Seed realistic sample habits with 14-day history
python seed_data.py

# Run FastAPI backend server
uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload
```
The backend API is now live at `http://127.0.0.1:8000`.  
Explore interactive Swagger documentation at `http://127.0.0.1:8000/docs`.

#### 2. Setup & Start Frontend Client
In a new terminal window:
```bash
# Navigate to client directory
cd client

# Install frontend dependencies
npm install

# Start Vite React development server
npm run dev
```
Open your browser at `http://127.0.0.1:5173` to use **HabitFlow**.

---

## 🧪 Testing & Verification

Run the automated backend test suite covering all functional scenarios:

```bash
python server/tests/test_direct.py
```

### Verified Test Scenarios:
- ✅ Create a new habit with validation
- ✅ Edit an existing habit
- ✅ Delete a habit and verify cascade deletion of completions
- ✅ Mark habit as completed
- ✅ Undo completion
- ✅ Prevent duplicate check-ins for the same habit and date
- ✅ Calculate dynamic daily completion percentage
- ✅ Calculate 7-day weekly progress overview
- ✅ Consecutive multi-day streak calculation (current & longest)
- ✅ Calendar history matrix generation
- ✅ Graceful 404 error handling for missing resources
- ✅ Rejection of invalid inputs (blank names, malformed data)

---

## 📄 License
This project is open-source and available under the [MIT License](LICENSE).

