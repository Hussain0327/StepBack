# 1. The Big Picture

## What is StepBack?

StepBack is a **real-time voice AI coaching application**. Think of it like having a personal coach that listens to you speak and responds with its voice — in real-time, not with a delay.

The project is currently a **scaffold** — meaning the structure, configuration, and tooling are all set up and working, but no actual coaching features have been built yet. It's like a house with the foundation, framing, plumbing, and electrical all done, but no furniture or paint yet.

## The Two Main Apps

StepBack is a **monorepo** — one big repository that holds multiple applications inside it.

```
StepBack/
├── apps/
│   ├── web/   <-- The FRONTEND (what users see in their browser)
│   └── api/   <-- The BACKEND  (the server that does the thinking)
```

### Frontend (`apps/web/`)
- Built with **Next.js 16** (a React framework for building websites)
- Users open this in their browser at `http://localhost:3000`
- Currently shows a placeholder page that says "StepBack — Real-time voice AI coaching"
- Will eventually have: the coaching interface, voice controls, an animated avatar

### Backend (`apps/api/`)
- Built with **FastAPI** (a Python framework for building APIs)
- Runs as a server at `http://localhost:8000`
- Currently has one working endpoint: `GET /api/v1/health` returns `{"status": "ok"}`
- Will eventually have: user authentication, OpenAI voice integration, session management

## How They Talk to Each Other

```
Browser (User)
    │
    ▼
┌─────────────────┐         ┌─────────────────┐
│   Frontend       │ ──────► │   Backend        │
│   (Next.js)      │ /api/*  │   (FastAPI)      │
│   Port 3000      │ proxy   │   Port 8000      │
└─────────────────┘         └────────┬─────────┘
                                     │
                            ┌────────┴────────┐
                            ▼                 ▼
                     ┌────────────┐   ┌────────────┐
                     │ PostgreSQL │   │   Redis     │
                     │ Database   │   │   Cache     │
                     │ Port 5432  │   │   Port 6379 │
                     └────────────┘   └────────────┘
```

When a user visits the website, their browser loads the frontend. Whenever the frontend needs data from the backend, it makes a request to `/api/...`. The Next.js server **proxies** (forwards) that request to the FastAPI server on port 8000.

## The Tech Stack

| What | Technology | Version | Why |
|------|-----------|---------|-----|
| Frontend framework | Next.js | 16 | Server-side rendering, App Router, great developer experience |
| UI library | React | 19 | Industry standard for building user interfaces |
| Styling | Tailwind CSS | 4 | Write CSS directly in HTML using class names |
| State management | Zustand | 5 | Simple, lightweight way to share data between components |
| Validation | Zod | 3.24 | Validates data shapes (e.g., "this must be an email") |
| Avatar animation | Rive | 4 | Animated vector graphics controlled by state machines |
| Backend framework | FastAPI | 0.115+ | Fast Python API framework with automatic docs |
| Python runtime | Python | 3.12 | The language the backend is written in |
| Database | PostgreSQL | 17 | Stores user data, coaching sessions, etc. |
| Cache | Redis | 7 | Fast in-memory storage for sessions, rate limiting |
| AI | OpenAI API | latest | Powers the voice coaching (Realtime API over WebRTC) |
| ORM | SQLAlchemy | 2.0+ | Lets Python code talk to PostgreSQL without raw SQL |
| Migrations | Alembic | 1.15+ | Tracks and applies database schema changes |
| Auth | python-jose + passlib | — | JWT tokens for login, bcrypt for password hashing |
| Observability | OpenTelemetry + structlog | — | Tracks requests and logs in a structured way |
| Containerization | Docker | — | Packages everything into portable containers |
| JS orchestration | Turborepo | 2.5+ | Runs tasks across multiple JS packages efficiently |
| Python packaging | uv | latest | Fast Python package installer (replacement for pip) |
| Code formatting (JS) | Prettier | 3.5+ | Auto-formats JavaScript/TypeScript code |
| Linting (JS) | ESLint | 9 | Catches JavaScript/TypeScript bugs and style issues |
| Linting (Python) | Ruff | 0.9+ | Catches Python bugs and style issues (extremely fast) |
| Type checking (JS) | TypeScript | 5.8+ | Adds type safety to JavaScript |
| Type checking (Python) | mypy | 1.14+ | Adds type safety to Python |

## What "Scaffold" Means

Right now, the project has:
- All configuration files set up and working
- All development tools configured (linting, formatting, type checking)
- The frontend showing a placeholder page
- The backend responding to health check requests
- Docker Compose ready to spin up databases
- CI pipeline ready to run checks on every push

What it does NOT have yet:
- User authentication/login
- Voice coaching features
- Database tables (models)
- The animated avatar
- Any business logic
