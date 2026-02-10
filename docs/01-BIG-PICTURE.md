# 1. Big Picture

## What StepBack currently is

StepBack is a monorepo with:
- a Next.js 16 frontend (`apps/web`) implementing landing/auth, intake, session, and transcript flows
- a FastAPI backend (`apps/api`) providing health/readiness APIs and infrastructure scaffolding

The frontend already includes a mock voice-session loop and stateful UI flow. The backend foundation is in place, but business endpoints beyond health/readiness are still minimal.

## Runtime architecture

```text
Browser
  -> Next.js app (apps/web, :3000)
      -> /api/* rewrite to FastAPI (apps/api, :8000)
  -> NextAuth routes at /api/auth/*
```

Data stores and infra:
- PostgreSQL and Redis are provisioned via Docker compose
- OpenTelemetry + structlog hooks exist on API side

## Frontend flow

1. `/` (landing)
- renders hero/features
- shows only OAuth providers that are actually configured
- if auth env is missing, shows setup guidance instead of crashing

2. Protected app area (`/intake`, `/session`, `/session/[id]/transcript`)
- middleware protects routes
- unauthenticated users are redirected to `/`
- if auth is not configured locally, routes remain locked and redirect to setup path

3. Session behavior
- intake form captures mood/context
- session page uses a voice-client abstraction (`lib/voice`)
- current implementation is `MockVoiceClient`, which simulates turns + summary
- transcript page renders post-session summary and turns from Zustand state

## Auth model

- Auth.js (next-auth v5 beta) is integrated through `src/lib/auth.ts`.
- Runtime checks decide whether auth is enabled:
  - requires `AUTH_SECRET` (or `NEXTAUTH_SECRET`)
  - requires at least one provider config (Google and/or GitHub)
- Degraded mode behavior:
  - auth endpoints return structured JSON/redirects (not HTML 500 pages)
  - landing shows setup guidance
  - protected routes stay protected

## Backend model

- FastAPI app factory in `stepback.main`
- routers mounted under `/api`
- health endpoints at:
  - `GET /api/v1/health`
  - `GET /api/v1/ready`
- foundational modules exist for DB, Redis, JWT utilities, telemetry, and request logging middleware

## Status snapshot

Implemented:
- modern frontend structure and design system primitives
- auth route wiring + protected route middleware
- mock voice session UX end-to-end
- monorepo/dev tooling and CI scaffolding

Not yet fully implemented:
- production voice transport (WebRTC realtime client)
- persistent session storage integration
- richer backend business endpoints and domain models
