# DevOps Learning Platform

A 3-tier quiz application for practising DevOps topics (Docker, Kubernetes, Jenkins, Linux, AWS).
After each quiz you get a score and a review of every question you got wrong.

| Tier | Technology | Folder |
|------|------------|--------|
| Frontend | React, Tailwind CSS (served by nginx in production) | `frontend/` |
| Backend | Flask, SQLAlchemy, gunicorn | `backend/` |
| Database | PostgreSQL (SQLite for quick local runs) | – |

## Features
- 5 topics with ~370 questions, loaded from CSV files in `backend/questions-answers/`
- One question at a time, with a progress bar and question navigator
- Results page with score and a **mistakes review** (your answer vs the correct answer)
- Question manager page to add questions or bulk-upload a CSV

## Project structure
```
backend/
  app/            Flask app (models, routes)
  questions-answers/   CSV question banks
  init_db.py      creates tables and loads questions (safe to re-run)
  run.py          app entry point
  Dockerfile
frontend/
  src/            React components (Home, Quiz, QuestionManager, Navbar)
  nginx.conf      serves the build and proxies /api to the backend
```

## Run locally

Requirements: Python 3.11+, Node 20+.

### Backend
```powershell
cd backend
python -m venv venv
.\venv\Scripts\Activate.ps1
pip install -r requirements.txt

# quick start with SQLite (no database server needed)
$env:DATABASE_URL = "sqlite:///local.db"
python init_db.py
python run.py
```
The API runs on http://localhost:8000. Check http://localhost:8000/api/topics.

To use PostgreSQL instead, set
`DATABASE_URL=postgresql://<user>:<password>@localhost:5432/devops_learning`.

### Frontend
```powershell
cd frontend
npm install
npm start
```
The app opens on http://localhost:3000 and calls the API at `http://localhost:8000/api`
(override with `REACT_APP_API_URL`, which is read at build time).

## API

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/topics` | List topics |
| GET | `/api/quiz/<topic>` | Up to 15 random questions (answers are not included) |
| POST | `/api/quiz/submit` | Score a quiz and return a per-question review |
| GET/POST | `/api/quiz/questions` | List or add questions |
| POST | `/api/quiz/questions/bulk` | Bulk-add questions |

## Configuration

| Variable | Used by | Default |
|----------|---------|---------|
| `DATABASE_URL` | backend | `postgresql://postgres:postgres@db:5432/devops_learning` |
| `SECRET_KEY` | backend | `dev-secret-key` (change in production) |
| `ALLOWED_ORIGINS` | backend | all origins (comma-separated list to restrict) |
| `REACT_APP_API_URL` | frontend (build time) | `http://localhost:8000/api` |

## Adding questions
Add rows to a CSV in `backend/questions-answers/`
(`topic_slug,question_text,option1,option2,option3,option4,correct_answer`, where
`correct_answer` is 0–3), then run `python init_db.py` again. Existing questions are skipped.
