# 2. Folder Map

This map focuses on source files that are actively part of the app (excluding generated artifacts like `.next/`, `.venv/`, caches).

## Root

```text
StepBack/
├── apps/                  # Application workspaces
│   ├── web/               # Next.js frontend
│   └── api/               # FastAPI backend
├── packages/              # Shared JS/TS configs
├── docker/                # Compose files + web Dockerfile
├── docs/                  # Project docs
└── .github/               # CI workflow + PR template
```

## `apps/web` (frontend)

### Config + setup

- `apps/web/package.json`: scripts and dependencies
- `apps/web/next.config.ts`: standalone build + `/api/:path*` rewrite to API
- `apps/web/.env.example`: frontend auth/env template
- `apps/web/tailwind.config.ts`: design tokens, colors, animations
- `apps/web/eslint.config.mjs`, `apps/web/tsconfig.json`: quality and type config

### App router entrypoints

- `apps/web/src/app/layout.tsx`: root HTML + conditional `SessionProvider`
- `apps/web/src/app/page.tsx`: landing page
- `apps/web/src/app/global-error.tsx`: global app error boundary
- `apps/web/src/app/api/auth/[...nextauth]/route.ts`: auth route handlers + degraded responses

### Protected app area

- `apps/web/src/app/(app)/layout.tsx`: authenticated shell + sign-out UI
- `apps/web/src/app/(app)/intake/page.tsx`: pre-session intake page
- `apps/web/src/app/(app)/session/page.tsx`: live session page
- `apps/web/src/app/(app)/session/[id]/transcript/page.tsx`: transcript view
- `apps/web/src/app/(app)/session/[id]/transcript/loading.tsx`: transcript loading UI
- `apps/web/src/app/(app)/error.tsx`: app-area error boundary

### UI/component groups

- `apps/web/src/components/landing/*`: hero, auth buttons, feature cards
- `apps/web/src/components/intake/*`: mood/context form components
- `apps/web/src/components/session/*`: avatar/status/timer/controls/session shell
- `apps/web/src/components/transcript/*`: transcript header, summary, turn list
- `apps/web/src/components/ui/*`: primitive UI components (`Button`, `Card`, `Badge`, etc.)

### State, hooks, libs

- `apps/web/src/stores/session-store.ts`: session state machine + transcript state
- `apps/web/src/stores/voice-store.ts`: connection/speaking/mic state
- `apps/web/src/hooks/use-voice-session.ts`: voice session orchestration
- `apps/web/src/hooks/use-session-timer.ts`: session timer hook
- `apps/web/src/hooks/use-media-permissions.ts`: microphone permission helper
- `apps/web/src/lib/auth-runtime.ts`: auth runtime readiness checks
- `apps/web/src/lib/auth.ts`: Auth.js setup + middleware export
- `apps/web/src/lib/voice/*`: voice client abstraction + mock implementation
- `apps/web/src/lib/api.ts`: API fetch helpers
- `apps/web/src/lib/utils.ts`: utility `cn` class merger

### Types + validation

- `apps/web/src/types/session.ts`, `apps/web/src/types/voice.ts`: domain types
- `apps/web/src/schemas/intake.ts`, `apps/web/src/schemas/session.ts`: zod schemas
- `apps/web/src/middleware.ts`: route matcher wiring to auth middleware

## `apps/api` (backend)

### Config + packaging

- `apps/api/pyproject.toml`: dependencies + tool config
- `apps/api/.env.example`: API env template
- `apps/api/alembic.ini`: Alembic config
- `apps/api/Dockerfile`: API container build

### App source

- `apps/api/src/stepback/main.py`: FastAPI app factory
- `apps/api/src/stepback/config.py`: settings via env vars
- `apps/api/src/stepback/api/router.py`: top-level API router aggregation
- `apps/api/src/stepback/api/v1/health.py`: `/health` and `/ready`
- `apps/api/src/stepback/core/db.py`: async SQLAlchemy engine/session
- `apps/api/src/stepback/core/redis.py`: Redis client factory
- `apps/api/src/stepback/core/security.py`: hashing + JWT utilities
- `apps/api/src/stepback/core/telemetry.py`: OTel setup/instrumentation
- `apps/api/src/stepback/middleware/logging.py`: structlog request middleware
- `apps/api/src/stepback/models/__init__.py`: SQLAlchemy base placeholder
- `apps/api/src/stepback/schemas/__init__.py`: schema base placeholder
- `apps/api/src/stepback/services/__init__.py`: service package placeholder
- `apps/api/src/migrations/env.py`: Alembic migration runtime

## Shared packages and infra

- `packages/typescript-config/*`: shared TS configs
- `packages/eslint-config/*`: shared ESLint config
- `docker/docker-compose.yml`: local service orchestration
- `docker/docker-compose.prod.yml`: production compose overrides
- `docker/web.Dockerfile`: frontend container build
- `.github/workflows/ci.yml`: CI pipeline
