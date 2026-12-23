# API Contract

**Base URL:** same origin `/api` in development through the Vite proxy, or the
origin configured with `VITE_API_BASE_URL`.
**Authentication:** HttpOnly session cookie (`uptoskills_session`) and/or
`Authorization: Bearer <token>`.
**Content type:** `application/json; charset=utf-8`.
**Credentials:** the frontend sends `credentials: 'include'` on every request.

> Current deployment note: the Vercel site is static and returns `404` for
> `/api/*`. This contract describes the API when it is hosted. See
> `docs/DEPLOYMENT.md` for the backend blocker.

## Base URL resolution

The frontend resolves the API base URL in this order:

1. `<meta name="uptoskills-api-url" content="...">` if present.
2. `window.__UPTOSKILLS_CONFIG__.apiBaseUrl` if present.
3. `VITE_API_BASE_URL` at build time.
4. The current browser origin (same-origin `/api`).

Only `http` and `https` URLs are accepted. Values are trimmed of trailing
slashes. `VITE_API_BASE_URL` is public and must never contain a secret.

## Common response shape

Most endpoints return:

```json
{
  "success": true,
  "...": "endpoint-specific fields"
}
```

Errors return:

```json
{
  "success": false,
  "error": "Human-readable message.",
  "code": "optional_machine_code"
}
```

The frontend maps these to `ApiResult` codes: `offline`, `timeout`,
`session_expired`, `forbidden`, `rate_limited`, `endpoint_unavailable`,
`validation_error`, and `server_error`.

## Status codes

| Code | Meaning |
|---|---|
| `200` | Success |
| `201` | Created |
| `400` | Validation error |
| `401` | Missing, invalid, or expired session |
| `403` | Authenticated but not authorized |
| `404` | Resource or route not found |
| `409` | Conflict (duplicate account) |
| `413` | JSON body too large |
| `422` | Required evidence missing |
| `429` | Rate limited; read `Retry-After` |
| `502` | Provider failure |
| `503` | No AI provider configured or all providers cooling down |

## Rate limits

Rate limits are process-local and reset per minute:

| Scope | Limit |
|---|---|
| All requests per IP | 240 / minute |
| Auth endpoints per IP | 20 / minute |
| AI chat per IP | 30 / minute |

A `429` response includes `Retry-After` in seconds.

## CORS and cookies

- CORS is allowlist-only through `CORS_ORIGINS` (comma-separated). There is no
  wildcard support.
- Session cookies are `HttpOnly`, `Path=/`, `SameSite=Lax` by default, and
  `Secure` in production.
- For a cross-site frontend/API deployment, set `COOKIE_SECURE=1` and
  `COOKIE_SAMESITE=None`, and use HTTPS on both origins.
- `TRUST_PROXY=1` is required only behind a trusted reverse proxy that sets
  `X-Forwarded-For`.

## Health

### `GET /api/health` and `GET /api/status`

No authentication. Reports server uptime and database state.

```json
{
  "status": "online",
  "uptime": 123.45,
  "timestamp": "2026-11-29T04:00:00.000Z",
  "database": {
    "driver": "postgres",
    "connectedToPostgres": true,
    "databaseUrlConfigured": true,
    "latencyMs": 12
  },
  "counts": {
    "users": 0,
    "sessions": 0,
    "tasks": 0
  }
}
```

When PostgreSQL is not configured or unreachable, `driver` is
`offline_fallback`, `connectedToPostgres` is `false`, and an error is reported.
The API must not claim a live database when it is offline.

## Authentication

### `POST /api/auth/register`

Public registration allows only `candidate` and `intern` roles.

Request:

```json
{
  "name": "Example User",
  "email": "user@example.com",
  "password": "minimum-six-characters",
  "role": "candidate"
}
```

Success `201`:

```json
{
  "success": true,
  "user": {
    "id": "usr_...",
    "name": "Example User",
    "email": "user@example.com",
    "role": "candidate",
    "coins": 0,
    "xp": 0,
    "profileProgress": 15,
    "createdAt": "2026-11-29T04:00:00.000Z"
  }
}
```

Errors: `400` invalid input or disallowed role; `409` duplicate email; `429`
rate limited.

### `POST /api/auth/login`

Request:

```json
{ "email": "user@example.com", "password": "minimum-six-characters" }
```

Success `200` sets the session cookie and returns:

```json
{
  "success": true,
  "session": {
    "userId": "usr_...",
    "role": "candidate",
    "name": "Example User",
    "email": "user@example.com",
    "coins": 0,
    "xp": 0,
    "profileProgress": 15,
    "createdAt": "2026-11-29T04:00:00.000Z",
    "expiresAt": "2026-12-06T04:00:00.000Z",
    "token": "..."
  }
}
```

Errors: `400` invalid input; `401` generic invalid credentials (no account
enumeration); `429` rate limited.

### `GET /api/auth/me`

Requires a session cookie or Bearer token. Success `200`:

```json
{
  "success": true,
  "user": {
    "userId": "usr_...",
    "role": "candidate",
    "name": "Example User",
    "email": "user@example.com",
    "expiresAt": "2026-12-06T04:00:00.000Z"
  }
}
```

Errors: `401` missing or expired session.

### `POST /api/auth/logout`

Deletes the session and clears the cookie. Success `200`:

```json
{ "success": true, "message": "Successfully logged out." }
```

### `POST /api/auth/forgot-password`

Request: `{ "email": "user@example.com" }`

Returns a generic success response whether or not the account exists. In this
prototype the reset token is not emailed by an integrated mail service; do not
claim email delivery is live.

### `POST /api/auth/reset-password`

Request:

```json
{ "token": "reset-token", "password": "new-minimum-six-characters" }
```

Errors: `400` invalid/expired token or invalid password.

### `POST /api/auth/verify-email`

Request: `{ "token": "verification-token" }`

Errors: `400` invalid/expired token.

### `PATCH /api/auth/profile`

Requires authentication.

```json
{ "name": "Updated Name", "email": "updated@example.com" }
```

Success `200`:

```json
{ "success": true, "message": "Profile updated successfully." }
```

## Tasks

### `GET /api/tasks`

Requires authentication. Admins receive all tasks; interns receive tasks for
their intern ID.

```json
{ "success": true, "tasks": [] }
```

### `POST /api/tasks/:id/proof`

Requires authentication and task ownership (or admin).

```json
{
  "proofUrl": "https://example.com/proof",
  "notes": "Optional notes, up to 4000 characters."
}
```

Success `200` returns the updated task. Errors: `400` invalid URL or notes;
`404` task not found or not owned.

## AI gateway

### `GET /api/ai/status` and `GET /api/ai/providers`

No authentication. Returns configured provider state, capabilities, counters,
cooldowns, and non-secret configuration errors. Never returns API keys.

### `POST /api/ai/chat`

Public assistant request:

```json
{
  "assistant": "public",
  "messages": [
    { "role": "user", "content": "How should I prepare for an interview?" }
  ],
  "evidence": []
}
```

Interns OS assistant requires an authenticated intern/team lead/admin session
and at least one evidence item.

Success `200`:

```json
{
  "success": true,
  "assistant": "public",
  "answer": "...",
  "provider": { "id": "glm", "name": "Zhipu GLM", "mode": "cloud" },
  "model": "glm-4-flash",
  "grounded": false,
  "evidenceUsed": 0,
  "fallbackUsed": false,
  "latencyMs": 1234,
  "usage": { "inputTokens": 100, "outputTokens": 200 },
  "attempts": []
}
```

Errors: `400` invalid assistant; `401` missing session for Interns OS; `403`
wrong role; `422` evidence required; `429` rate limited; `502` provider failure;
`503` no provider configured.

## Certificates

### `GET /api/certificates/verify/:token`

Public. Success `200`:

```json
{
  "success": true,
  "certificate": {
    "token": "...",
    "certificateNumber": "...",
    "studentName": "...",
    "domain": "...",
    "role": "Intern",
    "issueDate": "...",
    "grade": "Verified",
    "cohort": "...",
    "issuer": "UpToSkills Certification Board"
  }
}
```

Errors: `400` invalid token; `404` not found.

## Jobs

### `POST /api/jobs/:jobId/apply`

Public; an optional session links the application to a user.

```json
{
  "name": "Example User",
  "email": "user@example.com",
  "note": "Optional note, up to 4000 characters."
}
```

Success `201`:

```json
{
  "success": true,
  "application": {
    "id": "app_...",
    "jobId": "...",
    "name": "Example User",
    "email": "user@example.com",
    "note": "",
    "status": "submitted",
    "createdAt": "2026-11-29T04:00:00.000Z"
  }
}
```

Errors: `400` invalid name/email; `401` invalid supplied session.

## Inquiries

All return `201` with `{ success: true, inquiry: { id, kind, status } }`.

| Path | Kind | Required fields |
|---|---|---|
| `POST /api/support/inquiries` | `support` | `name`, `email`, `message` |
| `POST /api/partners/college-mou` | `partner_college_mou` | `organization`, `email`, `notes` or `message` |
| `POST /api/partners/job-requirement` | `partner_job_requirement` | `organization`, `email`, `notes` or `message` |
| `POST /api/partners/demo` | `partner_demo` | `organization`, `email`, `notes` or `message` |
| `POST /api/billing/pro-request` | `billing_pro_request` | `organization`, `email`, `notes` or `message` |
| `POST /api/interns/suggestions` | `intern_suggestion` | authenticated intern, `category`, `suggestion` |

Errors: `400` missing fields or invalid email; `401` missing/invalid session for
intern suggestions.

## Intern requests

### `GET /api/requests`

Requires authentication. Interns see their own requests; admins and team leads
see all.

```json
{ "success": true, "requests": [] }
```

### `POST /api/requests`

Requires an intern session.

```json
{
  "type": "leave",
  "subject": "Medical appointment",
  "details": "Details up to 4000 characters.",
  "startDate": "2026-12-01",
  "endDate": "2026-12-02"
}
```

Allowed types: `leave`, `dispensation`, `escalation`, `technical`.

Success `201` returns the created request. Errors: `400` invalid type; `403`
session is not an intern.

## Competitions

### `GET /api/competitions`

Public read-only catalog.

```json
{ "success": true, "competitions": [] }
```

## Frontend integration rules

1. Use `apiClient` in `src/services/apiClient.ts`; do not call `fetch` directly
   from components.
2. Keep `credentials: 'include'` on every request.
3. Do not store tokens or password hashes in browser storage in production.
4. Treat `401` as an expired session and route to login.
5. Treat `403` as an authorization failure and show an explicit state.
6. Treat `404` from `/api/*` on a static deployment as "backend not hosted", not
   as an empty successful response.
7. Do not silently fall back to fake authentication or fake provider results.

## Changing this contract

Backend contributors must update this document before or with the backend pull
request. Include the frontend impact and a request/response example. Frontend
integration belongs in a separate `frontend/*` pull request owned by the
frontend developer. See `docs/OWNERSHIP.md`.
