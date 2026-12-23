# Project Handover

**Date:** 29 November 2026
**Repository:** https://github.com/kapildebbiswas97-creator/uptoskills-recreation
**Default branch:** `master`
**Production URL:** https://uptoskills-recreation.vercel.app

This is the current handover document. Older reports in the repository describe
earlier checkpoints and may contain stale counts or assumptions; use this file,
`docs/DEPLOYMENT.md`, and `docs/API_CONTRACT.md` for the current state.

## What is integrated

- React/Vite frontend with public routes, authentication UI, candidate dashboard,
  Interns OS workspace, AI assistant interfaces, responsive layouts, theme
  support, and accessibility improvements.
- Frontend hardening: error boundary, skip links, focus-trapped modal, safe
  redirect handling, safe markdown rendering, and code-split routes.
- Backend foundation in `server/`:
  - Native Node HTTP API.
  - Authentication with scrypt hashing and hashed session tokens.
  - HttpOnly cookie and Bearer-token session support.
  - Role-aware authorization for tasks, requests, and the Interns OS assistant.
  - Rate limiting, bounded JSON bodies, CORS allowlist, and security headers.
  - PostgreSQL adapter and idempotent startup schema migration.
  - AI gateway with GLM, Gemini, Groq, OpenRouter, and Ollama adapters.
  - Local lexical RAG fallback and evidence-scoped Interns OS assistant.
- Frontend and server tests: 25 test files, 198 passing tests.
- Documentation for API, database, AI, deployment, ownership, and development.

## Git state

| Item | Value |
|---|---|
| Default branch | `master` |
| PR #1 (implementation) | Merged |
| PR #1 merge commit | `5973706ff469180432dc554273fed6e4b8099b98` |
| PR #2 (collaboration docs) | Merged |
| PR #2 merge commit | `508a7ff9ba4b1c17f25030c40e22293adc9b1ab7` |
| Latest implementation merge | `508a7ff9ba4b1c17f25030c40e22293adc9b1ab7` |
| Working tree | Clean |
| Feature branch | `feat/fullstack-foundation-handover` retained, not deleted |
| Frontend-only branch | `feat/frontend-only-release` retained, not deleted |

Documentation-only merges may follow the implementation merge. Check `master`
HEAD for the absolute latest commit; they do not change the application build.

The frontend-only branch is an earlier subset of the integrated work. It was not
deleted because it contains work that was not previously merged as its own
branch. Its frontend content is present in the integrated `master` history.

## Vercel state

| Item | Value |
|---|---|
| Project | `uptoskills-recreation` |
| Team | `kapildebbiswas97-creators-projects` |
| Connected repository | `kapildebbiswas97-creator/uptoskills-recreation` |
| Production branch | `master` |
| Framework | Vite |
| Build command | `npm run build` |
| Output directory | `dist` |
| Install command | `npm install` |
| Root directory | repository root |
| Deployment trigger | Git integration on merge to `master` |
| Production URL | https://uptoskills-recreation.vercel.app |

The production deployment for merge commit `5973706` completed successfully and
serves the matching frontend asset hashes. The documentation merge `508a7ff`
also deployed successfully with the same application asset hashes. The homepage
and application entry point load.

## What is not verified or not deployed

Do not treat these as complete:

- Live login and registration in production (the API is not hosted).
- Authentication, authorization, and cross-user isolation in production.
- Live PostgreSQL connectivity and CRUD.
- Live AI provider calls (GLM, Gemini, Groq, OpenRouter, Ollama).
- RAG retrieval in production.
- Assistant functionality against a live API.
- Rate limits under real traffic.
- Cross-browser responsive behavior and accessibility certification.
- Security review or penetration testing.
- Production reliability, backups, and monitoring.

## Known blockers

### 1. Backend API is not hosted (primary blocker)

The Vercel deployment is a static frontend. `server/index.ts` is a long-running
Node HTTP server, `.vercelignore` excludes `server/`, and `vercel.json` returns
`404` for `/api/*`. The live site therefore cannot authenticate users or reach
database/AI endpoints.

Required action:

1. Host the API on a service that supports a long-running Node process.
2. Provision PostgreSQL and apply `server/db/schema.sql`.
3. Configure server secrets on the API host.
4. Set `CORS_ORIGINS` and cross-site cookie settings.
5. Set `VITE_API_BASE_URL` in Vercel to the API origin.
6. Extend the CSP `connect-src` to the API origin.
7. Redeploy and verify `/api/health`, registration, login, and a read-only query.

See `docs/DEPLOYMENT.md` for the full sequence.

### 2. No live provider credentials

No GLM, Gemini, Groq, OpenRouter, or Ollama credential is configured in this
environment. Provider status endpoints report unconfigured state honestly. The
local RAG fallback is not a substitute for live provider verification.

### 3. No production database

No PostgreSQL instance is provisioned. The server's in-memory fallback is not
durable and must not be treated as production persistence.

### 4. Production email delivery is not integrated

Password reset and email verification token flows exist, but no email provider
is configured. Do not claim reset/verification emails are delivered.

### 5. Vercel CLI session expired

The local Vercel CLI login is expired. Git integration still deploys on merge,
and GitHub commit statuses confirm deployment results. Use `vercel login` or a
scoped `VERCEL_TOKEN` only when CLI access is needed. Do not commit the token.

### 6. CODEOWNERS is not assigned

The GitHub usernames of the frontend and backend owners are not confirmed, so
`CODEOWNERS` was intentionally not created with guessed accounts. See
`docs/OWNERSHIP.md`.

## Next steps

1. Decide the API hosting architecture and approve it.
2. Provision PostgreSQL and provider credentials.
3. Deploy the API and configure `VITE_API_BASE_URL`.
4. Run a production smoke test for health, registration, login, session
   hydration, logout, and one read-only data flow.
5. Run the separate comprehensive QA session: auth, database CRUD, AI providers,
   RAG, cross-user isolation, rate limits, responsive behavior, security, and
   accessibility.
6. Confirm backups, monitoring, and logging before public launch.

## Working agreement

- Frontend owner controls `src/`, `public/`, styling, routes, and branding.
- Backend owner controls `server/`, schema, API, AI, and database work.
- Backend changes that require frontend work must document the contract and
  coordinate through a separate `frontend/*` pull request.
- All work goes through a branch and pull request against `master`.
- Never commit secrets. Never force-push shared history.
