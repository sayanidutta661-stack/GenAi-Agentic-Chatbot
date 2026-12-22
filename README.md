# UpToSkills Recreation

UpToSkills Recreation is a recreation and improvement project for the UpToSkills
public platform and the Interns OS portal. It includes the public website,
authentication and role-aware UI, Interns OS workspace screens, AI assistant
interfaces, local grounded RAG support, a Node/PostgreSQL backend foundation,
and frontend/backend tests.

## Live deployment

| Item | Value |
|---|---|
| Production URL | https://uptoskill-ai-chatbot.vercel.app/ |
| Vercel project | `uptoskills-recreation` |
| Production branch | `master` |
| Default branch | `master` |
| Latest implementation merge | `508a7ff9ba4b1c17f25030c40e22293adc9b1ab7` |
| Documentation-only merges | May follow the implementation merge; check `master` HEAD |

The production site serves the latest integrated frontend. It is a **static
frontend deployment**: the Node API, PostgreSQL database, and AI provider
gateway are not hosted on Vercel. Authentication and API-backed features
therefore do not work on the live URL until the backend is deployed and
`VITE_API_BASE_URL` is configured. See `docs/DEPLOYMENT.md` for the exact
blocker and required steps.

This repository has not completed final QA. Do not treat login, database CRUD,
AI providers, RAG, cross-user isolation, rate limits, responsive behavior,
security, or accessibility as fully tested.

## Project objectives

- Recreate and improve the UpToSkills public platform.
- Maintain the Interns OS portal experience.
- Provide functional dashboards and user-facing workflows.
- Integrate AI assistant experiences through server-side provider configuration.
- Maintain responsive, accessible, and secure frontend behavior.

## Repository contents

- Public website routes for jobs, internships, job fairs, leagues, arena,
  events, hackathons, Startupthon, AI interview/assessment/resume tools,
  corporate and college pages, blog, shorts, RSS, help center, legal pages, and
  certificate verification.
- Authentication and registration UI with protected-route behavior.
- Candidate dashboard and Interns OS workspace pages.
- Two AI assistant interfaces: public and Interns OS.
- A movable assistant widget with drag, keyboard movement, persistence, and
  reset.
- Optional Node HTTP API with authentication, tasks, AI gateway, inquiries,
  requests, and competition endpoints.
- PostgreSQL adapter and schema.
- Local lexical RAG fallback and AI agent orchestration.
- Frontend and backend tests.

## Technology stack

### Frontend

- React 18
- TypeScript
- Vite 6
- Tailwind CSS
- React Router 7

### Backend

- Node.js
- TypeScript via tsx
- Native Node HTTP server

### Database

- PostgreSQL adapter using `pg`
- SQL schema in `server/db/schema.sql`
- In-memory fallback when PostgreSQL is unavailable

### AI / LLM

- Server-side provider gateway
- GLM as the configured primary provider
- Optional Gemini, Groq, OpenRouter, and Ollama providers
- Provider keys remain server-side
- Free-tier policy; OpenRouter is restricted to `:free` models

### RAG

- Local lexical RAG engine
- Public and Interns OS RAG services
- Agent orchestration and response quality handling
- Production ingestion, embeddings, and indexing are not part of the completed
  scope

### Authentication

- Bearer-token and HttpOnly-cookie session support
- scrypt password hashing
- Hashed session tokens
- Session expiry and logout handling

### Testing and quality

- Vitest
- Frontend and backend tests
- TypeScript type checking
- Dependency audit

### Build and deployment

- Vite production build
- Vercel static SPA configuration
- Optional local full-stack mode
- Separate API hosting required for live backend features

## Project status

### Implemented

- Frontend routes, components, dashboards, and responsive layouts
- Authentication and registration UI
- Movable AI assistants
- Backend application foundation and API endpoints
- PostgreSQL adapter and schema
- AI provider gateway and GLM configuration
- Local RAG fallback
- Tests, type checking, and production build

### Integrated and deployed

- PR #1 (implementation) merged into `master`
- PR #2 (collaboration and handover documentation) merged into `master`
- Vercel production deployment of the integrated frontend
- Homepage and application entry point verified live
- Deployment asset hashes matched the local build of the integrated commit

### Implemented but awaiting live integration or verification

- Live GLM/provider smoke testing
- Live PostgreSQL CRUD verification
- Production authentication and session verification
- Production API smoke testing
- Formal accessibility certification
- Formal security review

### Pending

- Backend API hosting decision and deployment
- Production database provisioning
- Production RAG ingestion and indexing
- Dataset preparation and model training
- Production AI/ML infrastructure

### Not verified

- Live database connectivity
- Live AI provider connectivity
- Login and registration against the live API
- Cross-user isolation and rate limits in production
- Responsive behavior and accessibility on the production URL

## Installation

```powershell
git clone https://github.com/kapildebbiswas97-creator/uptoskills-recreation.git
cd uptoskills-recreation
npm install
Copy-Item .env.example .env
```

Never commit `.env`.

## Local development

Frontend only:

```powershell
npm run dev
```

Full stack:

```powershell
npm run server
npm run dev
```

Vite proxies `/api` to `http://localhost:5000` in development. Set
`API_PROXY_TARGET` to change the proxy target.

## Verification

```powershell
npm run typecheck
npm run typecheck:server
npm test
npm run build
npm audit
```

Latest verified results:

| Check | Result |
|---|---|
| Frontend TypeScript | PASS, 0 errors |
| Server TypeScript | PASS, 0 errors |
| Tests | PASS, 25 files, 198/198 tests |
| Production build | PASS, 0 errors |
| Dependency audit | PASS, 0 vulnerabilities |
| Vercel deployment | PASS, `Ready` |
| Production homepage | PASS, HTTP 200 |

PostgreSQL, AI provider, and production API integration were not available
during the latest verification.

## Environment configuration

Use `.env.example` as the template. Never commit `.env` or real credentials.

Important rules:

- Do not prefix secrets with `VITE_`.
- Keep provider API keys server-side.
- Configure PostgreSQL through `DATABASE_URL` or individual `PG*` variables.
- Configure GLM through `GLM_API_KEY`, `GLM_MODEL`, and `GLM_BASE_URL`.
- Set `VITE_API_BASE_URL` to the public API origin when the API is hosted
  separately. It is not a secret.

See `ENVIRONMENT_SETUP.md` for the full variable reference.

## Security

- No provider secrets are stored in browser source.
- Authentication uses server-side session handling.
- CORS is allowlist-based.
- Inputs are validated on the server.
- The frontend uses a strict Content-Security-Policy.
- Formal penetration testing and security approval are still pending.

## Collaboration and ownership

The frontend is owned by the frontend developer. Backend contributors work in
`server/` and must not redesign, replace, or delete frontend components, routes,
styling, branding, or client-side auth UX. API changes that require frontend work
must be documented and coordinated through a separate frontend pull request.

- `CONTRIBUTING.md` - branch workflow and pull request process.
- `docs/OWNERSHIP.md` - frontend/backend boundaries and CODEOWNERS guidance.
- `docs/DEVELOPMENT.md` - local setup and verification.
- `docs/API_CONTRACT.md` - API request/response contract.
- `docs/DATABASE.md` - schema and database setup.
- `docs/AI_INTEGRATION.md` - AI gateway and RAG documentation.
- `docs/DEPLOYMENT.md` - Vercel configuration and backend blocker.
- `docs/HANDOVER.md` - current project status and next steps.

Recommended branch prefixes: `feat/*`, `fix/*`, `backend/*`, `ai/*`,
`database/*`, `frontend/*`, `docs/*`. Open a pull request against `master`; do
not push unreviewed work directly to `master`.

## Git state

- Default branch: `master`.
- PR #1 (implementation): merged, merge commit
  `5973706ff469180432dc554273fed6e4b8099b98`.
- PR #2 (collaboration and handover documentation): merged, merge commit
  `508a7ff9ba4b1c17f25030c40e22293adc9b1ab7`.
- The integrated implementation is on `master`. Documentation-only merges may
  follow the implementation merge; check `master` HEAD for the latest commit.
- `feat/fullstack-foundation-handover` and `feat/frontend-only-release` are
  retained and were not deleted.
- The working tree is clean.

The current handover details, including the latest deployment commit, are in
`docs/HANDOVER.md`.

## Future work

- Host the backend API and provision PostgreSQL.
- Configure a free-tier AI provider and verify live requests.
- Run production smoke tests for health, registration, login, and data flows.
- Run the separate comprehensive QA session.
- Complete accessibility and security reviews.
- Add production monitoring, backups, and rate-limit storage.
- Complete production RAG and AI/ML integration.
