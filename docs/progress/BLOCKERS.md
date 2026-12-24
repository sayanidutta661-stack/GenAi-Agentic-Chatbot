# Blockers and Open Dependencies

**Updated:** 29 November 2026

## Deployment blockers

| Area | Blocker | Current handling | Evidence needed to unblock |
|---|---|---|---|
| Backend hosting | The Vercel project deploys a static frontend. `server/index.ts` is a long-running Node HTTP server; `.vercelignore` excludes `server/` and `vercel.json` does not rewrite `/api/*`, so those requests return Vercel's default `404`. | The live site loads, but authentication and API-backed features are unavailable. The local API is tested separately. | Approved API host, deployed server process, and `VITE_API_BASE_URL` configured in Vercel. |
| Production database | No PostgreSQL instance is provisioned. | The server uses an in-memory fallback locally and reports `offline_fallback` honestly. | A managed PostgreSQL instance, `DATABASE_URL` in the API host secret store, and a verified schema migration. |
| Live AI providers | No GLM, Gemini, Groq, OpenRouter, or Ollama credential is configured. | Status endpoints report unconfigured providers. The local RAG fallback answers without claiming a live provider. | Authorized free-tier keys or a reachable Ollama instance, plus a controlled request. |
| Production email | Password reset and email verification token flows exist, but no email provider is integrated. | Tokens are generated and validated locally; delivery is not claimed. | An approved transactional email provider and delivery tests. |
| Cross-site cookies | The API and frontend will be on different origins once the API is hosted separately. | Current cookie defaults target same-origin development. | `COOKIE_SECURE=1`, `COOKIE_SAMESITE=None`, HTTPS, and CORS allowlist configuration. |
| CSP for API origin | `vercel.json` allows `connect-src 'self' https://api.duckduckgo.com` only. | The static frontend makes no successful cross-origin API calls. | Extend `connect-src` with the exact API origin. |
| Vercel CLI | The local Vercel CLI login is expired. | Git integration still deploys on merge; GitHub commit statuses confirm results. | `vercel login` or a scoped `VERCEL_TOKEN` when CLI access is needed. Do not commit the token. |

## Security and architecture blockers

| Area | Blocker | Current handling | Evidence needed to unblock |
|---|---|---|---|
| Multi-instance state | Rate limits, cooldowns, and in-memory sessions are process-local. | Suitable for a single API process. | Shared session/rate-limit store (for example Redis) before horizontal scaling. |
| Evidence provenance | The API validates evidence shape and URLs but trusts client-supplied excerpts. | Interns OS requires authentication and evidence; citations are rendered from retrieval. | Server-side retrieval or signed evidence tokens. |
| Browser demo auth | A legacy browser-only demo fallback still exists in `databaseService.ts`. | Production builds disable the local demo auth fallback and use the server API. | Remove or replace the browser fallback entirely. |
| Formal security review | No penetration test or security approval has been completed. | Security headers, scrypt hashing, hashed sessions, CORS, and rate limits are implemented. | Independent review and remediation. |

## Access-dependent blockers

| Area | Blocker | Current handling | Evidence needed to unblock |
|---|---|---|---|
| Authenticated Interns OS | No production account or guided walkthrough is available. | Protected pages remain unverified live. | An authorized test account with synthetic data. |
| Staff/admin modules | No explicit staff authorization for live testing. | Do not access protected staff routes without approval. | Explicit authorization and a synthetic-data walkthrough. |

## Governance and safety

- Do not commit secrets, production data, or credentials.
- Do not disable authentication, CORS, or CSP to make a deployment succeed.
- Do not force-push shared history.
- Do not claim live backend, database, AI, or email functionality until it is
  verified.
