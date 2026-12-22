# Environment Setup

This guide lists the environment variables and the local setup commands. For
the development workflow, see `docs/DEVELOPMENT.md`. For deployment, see
`docs/DEPLOYMENT.md`.

## Prerequisites

- Node.js 18.18 or newer.
- npm 9 or newer.
- Optional: PostgreSQL 14 or newer.
- Optional: a free-tier AI provider key or a local Ollama instance.

## Install

```powershell
git clone https://github.com/kapildebbiswas97-creator/uptoskills-recreation.git
cd uptoskills-recreation
npm install
Copy-Item .env.example .env
```

Never commit `.env`.

## Frontend only

```powershell
npm run dev
npm run build
npm run preview
```

## Full stack

```powershell
npm run server
npm run dev
```

Vite proxies `/api` to `http://localhost:5000` by default. Override the proxy
target with `API_PROXY_TARGET` if the API runs elsewhere.

## Environment variables

### Server

| Variable | Default | Purpose |
|---|---|---|
| `PORT` | `5000` | API listen port |
| `NODE_ENV` | `development` | Enables production cookie/security behavior |
| `CORS_ORIGINS` | `http://localhost:3000` | Comma-separated allowed browser origins |
| `SESSION_TTL_MS` | `604800000` | Session lifetime (7 days) |
| `MAX_JSON_BODY_BYTES` | `1000000` | Maximum JSON body size |
| `TRUST_PROXY` | `0` | Set to `1` only behind a trusted reverse proxy |
| `COOKIE_SECURE` | `0` | Force the Secure cookie flag; forced in production |
| `COOKIE_SAMESITE` | `Lax` | `Lax`, `Strict`, or `None` |
| `PUBLIC_APP_URL` | `http://localhost:3000` | Public frontend origin |

### Database

| Variable | Purpose |
|---|---|
| `DATABASE_URL` | PostgreSQL connection string |
| `POSTGRES_URL` | Alias for `DATABASE_URL` |
| `PGHOST`, `PGPORT`, `PGDATABASE`, `PGUSER`, `PGPASSWORD` | Individual connection fields |

PostgreSQL is optional for local development. The server uses an in-memory
fallback and reports `offline_fallback` honestly. The fallback is not production
persistence.

### Frontend

| Variable | Purpose |
|---|---|
| `VITE_API_BASE_URL` | Public API origin; embedded in the browser bundle |
| `API_PROXY_TARGET` | Local Vite dev proxy target; not used in production |

`VITE_API_BASE_URL` must never contain a secret. If it is empty, the frontend
calls the same origin (`/api`).

### AI gateway

| Variable | Purpose |
|---|---|
| `AI_PROVIDER_ORDER` | Provider priority; default `glm,gemini,groq,openrouter,ollama` |
| `AI_REQUEST_TIMEOUT_MS` | Per-provider timeout; default `15000` |
| `GLM_API_KEY`, `GLM_MODEL`, `GLM_BASE_URL` | Zhipu GLM configuration |
| `GEMINI_API_KEY`, `GEMINI_MODEL` | Google Gemini fallback |
| `GROQ_API_KEY`, `GROQ_MODEL`, `GROQ_BASE_URL` | Groq fallback |
| `OPENROUTER_API_KEY`, `OPENROUTER_MODEL` | OpenRouter, `:free` models only |
| `OLLAMA_BASE_URL`, `OLLAMA_MODEL`, `OLLAMA_API_KEY` | Local/private Ollama |

Provider keys are server-side only. Never prefix them with `VITE_`.

## GLM configuration example

```env
GLM_API_KEY=your-server-side-key
GLM_MODEL=glm-4-flash
GLM_BASE_URL=https://open.bigmodel.cn/api/paas/v4
AI_PROVIDER_ORDER=glm,gemini,groq,openrouter,ollama
```

## Database configuration example

```env
DATABASE_URL=postgresql://user:password@host:5432/dbname
```

Or use `PGHOST`, `PGPORT`, `PGDATABASE`, `PGUSER`, `PGPASSWORD`.

The server applies `server/db/schema.sql` at startup when PostgreSQL is
reachable. See `docs/DATABASE.md`.

## Health checks

```powershell
curl.exe http://localhost:5000/api/health
curl.exe http://localhost:5000/api/ai/status
curl.exe http://localhost:5000/api/ai/providers
```

## Verification commands

```powershell
npm run typecheck
npm run typecheck:server
npm test
npm run test:server
npm run build
npm audit
```

## Vercel environment

The current Vercel project deploys the static frontend. It needs no secret
environment variables. If a backend is hosted separately:

1. Set `VITE_API_BASE_URL` in Vercel to the API origin.
2. Set `CORS_ORIGINS` on the API to the Vercel origin.
3. Set `COOKIE_SECURE=1` and `COOKIE_SAMESITE=None` when the sites are
   cross-origin.
4. Extend the CSP `connect-src` in `vercel.json` to the API origin.
5. Do not put `DATABASE_URL`, `GLM_API_KEY`, or any server secret in Vercel's
   frontend environment.

See `docs/DEPLOYMENT.md` for the current blocker and exact steps.
