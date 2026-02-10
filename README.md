# StepBack

Real-time voice AI coaching application.

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | Next.js 16, React 19, TypeScript, Tailwind v4 |
| Backend | FastAPI, Python 3.12, async |
| Voice | OpenAI Realtime API (WebRTC) |
| Avatar | Rive (state machine) |
| Database | PostgreSQL 17, Redis 7 |
| Observability | OpenTelemetry, structlog |
| Deploy | Docker, Turborepo |

## Monorepo Structure

```
StepBack/
├── apps/
│   ├── web/          # Next.js frontend
│   └── api/          # FastAPI backend
├── packages/
│   ├── eslint-config/       # Shared ESLint rules
│   └── typescript-config/   # Shared tsconfig
├── docker/           # Docker Compose & Dockerfiles
└── .github/          # CI workflows
```

## Quick Start

### Prerequisites

- Node.js >= 22
- Python >= 3.12
- Docker & Docker Compose

### Setup

```bash
# Clone and install JS dependencies
npm install

# Install Python dependencies
cd apps/api
pip install uv
uv pip install -e ".[dev]"
cd ../..

# Copy environment files
cp .env.example .env
cp apps/api/.env.example apps/api/.env
cp apps/web/.env.example apps/web/.env
```

### Development

```bash
# Start infrastructure (Postgres + Redis)
docker compose -f docker/docker-compose.yml up db redis -d

# Start all dev servers (via Turborepo)
npm run dev

# Or start individually:
# Frontend: npm run dev --workspace=apps/web
# Backend: cd apps/api && uvicorn stepback.main:app --reload
```

### Useful Commands

```bash
npm run lint          # ESLint across all workspaces
npm run type-check    # TypeScript type checking
npm run format        # Prettier formatting
npm run build         # Production build

# Backend
cd apps/api
ruff check src/       # Python linting
ruff format src/      # Python formatting
pytest                # Run tests
```

## API

- Health check: `GET /api/v1/health`
- Readiness: `GET /api/v1/ready`
- API docs (dev only): `GET /api/docs`
