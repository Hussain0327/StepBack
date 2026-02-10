# 3. Root Config Files

This file explains the root-level configuration that drives the monorepo.

## `package.json`

Purpose:
- defines npm workspaces (`apps/*`, `packages/*`)
- centralizes cross-workspace scripts via Turborepo

Key scripts:
- `npm run dev` -> `turbo dev`
- `npm run build` -> `turbo build`
- `npm run lint` -> `turbo lint`
- `npm run type-check` -> `turbo type-check`

## `turbo.json`

Purpose:
- configures task execution and caching behavior across workspaces

Current behavior:
- `dev` is persistent and uncached
- `build` caches output (`.next/**`, `dist/**`) and depends on upstream builds
- `lint` and `type-check` depend on dependency builds

## `tsconfig.json` (root)

Purpose:
- root TypeScript project coordination

Current behavior:
- extends shared base config from `packages/typescript-config/base.json`
- sets `noEmit: true`
- references `apps/web` as a composite TS subproject

## Formatting and source control policy files

- `.prettierrc`: Prettier style rules
- `.prettierignore`: files/directories to skip during formatting
- `.gitignore`: generated files, local envs, and machine-local artifacts excluded from git

## `.env.example` (root)

Purpose:
- template for shared/local infrastructure variables (primarily API/backend stack)

Contains:
- PostgreSQL settings
- Redis URL
- OpenAI key placeholder
- JWT settings
- OpenTelemetry settings
- app ports/environment

Important:
- frontend auth variables are not configured in root `.env`
- frontend auth env lives in `apps/web/.env` (see `apps/web/.env.example`)

## `README.md`

Purpose:
- primary onboarding/runbook for developers

Current key sections:
- setup and prerequisites
- workspace run commands
- frontend auth setup requirements (`AUTH_SECRET` + provider creds)
- auth troubleshooting for the JSON parse error symptom when env is missing
