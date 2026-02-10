# 3. Root Configuration Files

These 7 files sit at the very top of the project. They control how the monorepo is organized, how code is formatted, what gets tracked by Git, and what environment variables exist.

---

## `package.json` — The Monorepo Headquarters

**Location:** `/package.json`

This is the main control file for the entire JavaScript/TypeScript side of the project.

```jsonc
{
  "name": "stepback",              // The project name
  "private": true,                 // Prevents accidental publishing to npm
  "workspaces": ["apps/*", "packages/*"],  // SEE BELOW
  "scripts": {                     // Commands you can run with `npm run <name>`
    "dev": "turbo dev",            //   Start all dev servers
    "build": "turbo build",        //   Build everything for production
    "lint": "turbo lint",          //   Check code for errors/style issues
    "type-check": "turbo type-check", // Check TypeScript types
    "format": "prettier --write .",   // Auto-format all code
    "format:check": "prettier --check .", // Check formatting without fixing
    "clean": "turbo clean"         //   Delete build artifacts
  },
  "devDependencies": {             // Tools used during development (not in production)
    "prettier": "^3.5",            //   Code formatter
    "prettier-plugin-tailwindcss": "^0.6",  // Sorts Tailwind classes automatically
    "turbo": "^2.5"                //   Task runner for monorepos
  },
  "packageManager": "npm@10.9.2", // Which package manager version to use
  "engines": {
    "node": ">=22"                 // Requires Node.js 22 or newer
  }
}
```

### What are "workspaces"?

The line `"workspaces": ["apps/*", "packages/*"]` tells npm: "There are multiple sub-projects inside `apps/` and `packages/`. Treat each one as its own package, but install all dependencies together."

This means:
- `apps/web/package.json` is a workspace called `@stepback/web`
- `packages/eslint-config/package.json` is a workspace called `@stepback/eslint-config`
- `packages/typescript-config/package.json` is a workspace called `@stepback/typescript-config`
- When you run `npm install` at the root, it installs dependencies for ALL of them at once
- Workspaces can depend on each other (e.g., `@stepback/web` uses `@stepback/typescript-config`)

### What does each script do?

| Script | What happens when you run it |
|--------|------------------------------|
| `npm run dev` | Turborepo starts the Next.js dev server (and any other dev tasks) |
| `npm run build` | Turborepo builds the Next.js app for production |
| `npm run lint` | Turborepo runs ESLint in the web app to catch code issues |
| `npm run type-check` | Turborepo runs TypeScript compiler to check for type errors |
| `npm run format` | Prettier rewrites every JS/TS file to match formatting rules |
| `npm run format:check` | Prettier checks formatting but doesn't change anything (used in CI) |
| `npm run clean` | Deletes `.next/`, `.turbo/`, and other build output folders |

---

## `turbo.json` — The Task Runner Rules

**Location:** `/turbo.json`

Turborepo runs tasks (like `build`, `lint`) across all workspaces. This file tells it HOW to run each task.

```jsonc
{
  "$schema": "https://turbo.build/schema.json",  // Enables IDE autocomplete
  "tasks": {
    "dev": {
      "cache": false,       // Don't cache dev mode (it runs forever)
      "persistent": true    // Keep running (don't exit after starting)
    },
    "build": {
      "dependsOn": ["^build"],  // Build dependencies BEFORE this package
      "outputs": [".next/**", "!.next/cache/**", "dist/**"]  // Cache these build outputs
    },
    "lint": {
      "dependsOn": ["^build"]   // Lint after dependencies are built
    },
    "type-check": {
      "dependsOn": ["^build"]   // Type-check after dependencies are built
    },
    "clean": {
      "cache": false            // Never cache the clean task
    }
  }
}
```

### What does `"dependsOn": ["^build"]` mean?

The `^` means "my dependencies first." So if package A depends on package B, and you run `turbo build`, it builds B first, then A. This ensures shared config packages are ready before the web app tries to use them.

### What does `"outputs"` mean?

Turborepo caches task results. `"outputs"` tells it which files/folders represent the result of a task. Next time you run `build` without changing any source code, Turbo skips the build and uses the cached output — making it instant.

---

## `tsconfig.json` — Root TypeScript Configuration

**Location:** `/tsconfig.json`

```jsonc
{
  "extends": "./packages/typescript-config/base.json",  // Inherit shared strict TS settings
  "compilerOptions": {
    "noEmit": true          // Don't output compiled files (just check types)
  },
  "include": [],            // Don't compile anything at the root level
  "references": [
    { "path": "apps/web" }  // Point to the web app as a "project reference"
  ]
}
```

### What are "project references"?

TypeScript project references let you split a big project into smaller pieces. The root tsconfig says "I know about `apps/web`" and TypeScript can type-check them separately for better performance.

The web app's tsconfig has `"composite": true` to work with this system.

---

## `.prettierrc` — Code Formatting Rules

**Location:** `/.prettierrc`

```jsonc
{
  "semi": true,              // Always add semicolons at end of statements:  const x = 1;
  "singleQuote": false,      // Use double quotes:  "hello"  not  'hello'
  "tabWidth": 2,             // Indent with 2 spaces
  "trailingComma": "all",    // Add commas after last item:  [a, b, c,]
  "printWidth": 100,         // Wrap lines longer than 100 characters
  "plugins": ["prettier-plugin-tailwindcss"]  // Auto-sort Tailwind CSS classes
}
```

This ensures every developer's code looks the same, no matter their editor settings.

---

## `.prettierignore` — Files Prettier Should Skip

**Location:** `/.prettierignore`

```
node_modules       # Third-party code — don't format it
.next              # Next.js build output — auto-generated
dist               # Build output folders
build              # Build output folders
apps/api           # Python code — Prettier doesn't handle Python (Ruff does instead)
.turbo             # Turborepo cache
coverage           # Test coverage reports
pnpm-lock.yaml     # Package manager lock files (auto-generated)
package-lock.json  # Package manager lock files (auto-generated)
```

---

## `.gitignore` — Files Git Should Never Track

**Location:** `/.gitignore`

This file tells Git which files and folders to completely ignore. These are files that are either generated, contain secrets, or are specific to your machine.

| Pattern | What it ignores | Why |
|---------|----------------|-----|
| `node_modules/` | JavaScript dependencies | Huge folder, recreated by `npm install` |
| `.next/` | Next.js build output | Recreated by `npm run build` |
| `__pycache__/` | Python compiled files | Auto-generated by Python |
| `.venv/` | Python virtual environment | Per-machine, recreated by `uv venv` |
| `.env` | Environment variables | Contains secrets (API keys, passwords) |
| `.env.local` | Local env overrides | Machine-specific settings |
| `*.tsbuildinfo` | TypeScript cache | Auto-generated build cache |
| `.DS_Store` | macOS folder metadata | OS-specific, not project-related |
| `*.log` | Log files | Temporary debugging output |
| `docker/*.env` | Docker environment files | May contain production secrets |

---

## `.env.example` — Environment Variable Template

**Location:** `/.env.example`

This is a **template** showing what environment variables the project needs. You copy it to `.env` and fill in real values. The `.env` file is gitignored (never committed) because it contains secrets.

```bash
# Database
POSTGRES_HOST=localhost          # Where PostgreSQL is running
POSTGRES_PORT=5432               # Default PostgreSQL port
POSTGRES_USER=stepback           # Database username
POSTGRES_PASSWORD=stepback_dev   # Database password (change in production!)
POSTGRES_DB=stepback             # Database name

# Redis
REDIS_URL=redis://localhost:6379/0  # Redis connection string (host:port/database-number)

# OpenAI
OPENAI_API_KEY=sk-your-key-here  # Your OpenAI API key for voice AI features

# JWT
JWT_SECRET_KEY=change-me-in-production  # Secret used to sign login tokens
JWT_ALGORITHM=HS256                     # Algorithm for JWT signing
JWT_ACCESS_TOKEN_EXPIRE_MINUTES=30      # Login tokens expire after 30 minutes

# OpenTelemetry
OTEL_EXPORTER_OTLP_ENDPOINT=http://localhost:4317  # Where to send telemetry data
OTEL_SERVICE_NAME=stepback-api                     # Service name in traces

# App
API_PORT=8000         # Port for the backend server
WEB_PORT=3000         # Port for the frontend server
ENVIRONMENT=development  # "development" or "production"
```

### How environment variables flow through the system

```
.env.example  ──(you copy)──►  .env  ──(read by)──►  config.py (Settings class)
                                                          │
                                                          ▼
                                                    Used everywhere:
                                                    db.py, redis.py,
                                                    security.py, telemetry.py,
                                                    main.py
```
