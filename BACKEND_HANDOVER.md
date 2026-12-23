# Backend Handover

## Stack

Node.js HTTP server via `tsx`, TypeScript, optional PostgreSQL via `pg`.

## Entry point

`server/index.ts` exports `createServer()` and starts listening when `NODE_ENV !== 'test'`.

## Implemented endpoints

- `GET /api/health`, `GET /api/status`
- `GET /api/ai/status`, `POST /api/ai/chat`
- `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me`, `POST /api/auth/logout`
- `POST /api/auth/forgot-password`, `POST /api/auth/reset-password`, `POST /api/auth/verify-email`
- `PATCH /api/auth/profile`
- `GET /api/tasks`, `POST /api/tasks/:id/proof`
- `GET /api/certificates/verify/:token`
- `POST /api/jobs/:jobId/apply`
- `POST /api/support/inquiries`
- `POST /api/partners/college-mou`, `/api/partners/job-requirement`, `/api/partners/demo`
- `POST /api/billing/pro-request`
- `POST /api/interns/suggestions`
- `GET/POST /api/requests`
- `GET /api/competitions`

## Session handling

- Bearer tokens and HttpOnly cookies are both supported.
- Login sets `uptoskills_session`.
- Logout clears the cookie.
- CORS includes `Access-Control-Allow-Credentials: true` for allowed origins.

## Commands

```powershell
npm run server
npm run server:dev
npm run typecheck:server
npm run test:server
```

## Configuration

See `.env.example`. All secrets are server-side. `CORS_ORIGINS` is an explicit allowlist. `AI_PROVIDER_ORDER` defaults to `glm,gemini,groq,openrouter,ollama`.

## Remaining gaps

- No live deployment performed.
- Authorization is role-aware but not a full RBAC policy engine.
- Rate limiters and AI cooldowns are process-local.