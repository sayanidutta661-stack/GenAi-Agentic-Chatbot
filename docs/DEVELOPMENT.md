# Development Guide

This guide covers local setup and the day-to-day development workflow. For
environment variable reference, see `ENVIRONMENT_SETUP.md`. For ownership rules,
see `docs/OWNERSHIP.md`.

## Prerequisites

- Node.js 18.18 or newer (Node 20/22 recommended).
- npm 9 or newer.
- Git.
- Optional: PostgreSQL 14 or newer for live database work.
- Optional: an AI provider key or a local Ollama instance.

The frontend and the local grounded RAG engine work without any provider key.
The API server works without PostgreSQL by using its in-memory fallback, but
that fallback is not production persistence.

## Clone and install

```powershell
git clone https://github.com/kapildebbiswas97-creator/uptoskills-recreation.git
cd uptoskills-recreation
npm install
Copy-Item .env.example .env
```

Edit `.env` locally. Never commit it.

## Run the frontend

```powershell
npm run dev
```

The Vite dev server listens on `http://localhost:3000`. In development, `/api`
is proxied to `http://localhost:5000` unless `API_PROXY_TARGET` is set.

## Run the full stack

Terminal 1:

```powershell
npm run server
```

Terminal 2:

```powershell
npm run dev
```

The API listens on `http://localhost:5000` by default.

Useful server endpoints:

```powershell
curl.exe http://localhost:5000/api/health
curl.exe http://localhost:5000/api/ai/status
curl.exe http://localhost:5000/api/ai/providers
```

## Environment variables

Copy `.env.example` to `.env`. The important groups are:

- Server: `PORT`, `NODE_ENV`, `CORS_ORIGINS`, `SESSION_TTL_MS`,
  `MAX_JSON_BODY_BYTES`, `TRUST_PROXY`, `COOKIE_SECURE`, `COOKIE_SAMESITE`.
- Database: `DATABASE_URL` or `PGHOST`/`PGPORT`/`PGDATABASE`/`PGUSER`/`PGPASSWORD`.
- AI: `GLM_API_KEY`, `GEMINI_API_KEY`, `GROQ_API_KEY`, `OPENROUTER_API_KEY`,
  `OLLAMA_BASE_URL`, `AI_PROVIDER_ORDER`, `AI_REQUEST_TIMEOUT_MS`.
- Frontend API origin: `VITE_API_BASE_URL` (public value, not a secret).

Never put a server secret behind a `VITE_` variable. Vite embeds those values in
the browser bundle.

## Database

PostgreSQL is optional. If configured, the server runs `server/db/schema.sql`
at startup. See `docs/DATABASE.md` for the schema, migration behavior, and
local database setup.

## Verification commands

```powershell
npm run typecheck        # frontend TypeScript
npm run typecheck:server # server TypeScript
npm test                 # frontend tests (Vitest)
npm run test:server      # server tests only
npm run test:all         # both test sets
npm run build            # frontend production build into dist/
npm run verify           # typecheck + tests + frontend build
npm run verify:full      # server typecheck + tests + full build
```

The current verified baseline is 25 test files and 198 passing tests. This is a
baseline, not final QA. Live provider, live database, and production smoke tests
are tracked in `docs/HANDOVER.md`.

## Branch workflow

```powershell
git fetch origin
git checkout master
git pull --ff-only origin master
git checkout -b backend/my-endpoint
```

Use `frontend/*` only for frontend work, `backend/*` for API work, `ai/*` for
provider/RAG work, `database/*` for schema work, and `docs/*` for documentation.
Open a pull request against `master`. Do not push directly to `master`.

## Common issues

### The frontend loads but API calls return 404

- Confirm the API server is running on port 5000.
- Confirm `API_PROXY_TARGET` or the Vite proxy target is correct.
- In a static deployment, `/api` is not available unless a backend is hosted and
  `VITE_API_BASE_URL` points to it. See `docs/DEPLOYMENT.md`.

### The API reports `offline_fallback`

- `DATABASE_URL` or `PGHOST` is not set, or PostgreSQL is unreachable.
- Check `GET /api/health` for the reported error.
- The in-memory fallback is not durable across restarts.

### AI requests return 503 `no_provider`

- No provider credentials are configured.
- Set a free-tier key or `OLLAMA_BASE_URL`, then check `GET /api/ai/status`.
- The local grounded RAG fallback still answers without a provider.

### Build fails after switching branches

- Run `npm install` again if `package-lock.json` changed.
- Delete `node_modules` and `dist` only if a clean reinstall is necessary.

## Security notes

- Do not commit `.env`, credentials, or database dumps.
- Keep provider keys server-side.
- Do not disable authentication or CORS checks to make a local request work.
- Use synthetic data for local testing.
