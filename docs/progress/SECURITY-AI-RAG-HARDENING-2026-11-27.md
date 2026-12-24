# Security, AI Gateway & Grounded RAG Hardening

- **Date:** 27 November 2026
- **Repository:** `C:\Users\SAMSUNG USER\OneDrive\Documents\Default Project\uptoskills-recreation`
- **Scope:** Server-side security, provider-independent AI, grounded retrieval, and separation of the two assistants.
- **Deployment status:** Not deployed by this work. No paid provider or paid infrastructure was activated.

---

## 1. Verified Result

| Check | Result | Evidence |
|---|---|---|
| Full automated suite | **PASS — 158 / 158 tests, 20 test files** | `npm test`, completed 27 Nov 2026 |
| TypeScript compilation | **PASS — 0 errors** | `npm run build` runs the client and server TypeScript checks before Vite |
| Production bundle | **PASS** | Vite built 1,659 modules in 14.15 s |
| Main JS bundle | **214.87 kB** (66.71 kB gzip) | Build output |
| CSS bundle | **72.08 kB** (11.75 kB gzip) | Build output |
| Real provider call verification | **NOT PERFORMED** | No provider credentials were configured |
| Deployment verification | **NOT PERFORMED** | Requires an explicit deployment decision |

The previous suite had 136 passing tests. This work adds 22 tests across four areas: server security (5), the AI gateway (7), RAG chunking and permissions (6), and a static browser-boundary check (4).

### Runtime smoke test

The API is now runnable with `npm run server` (backed by `tsx`; `.env` is loaded when present). A local smoke test against a real server process returned:

```text
GET /api/health      -> 200, status "online", database driver "offline_fallback"
GET /api/ai/status   -> 200, mode "local-verified", configuredProviders 0
POST /api/ai/chat    -> 503, code "no_provider", no fabricated answer
```

This confirms the zero-configuration mode is honest: the UI falls back to the local grounded engine instead of claiming a live model.

---

## 2. Security Hardening

### 2.1 Passwords and sessions

- New passwords use `scrypt` with a per-user random 16-byte salt and timing-safe verification.
- Existing toy hashes (`hash_*`) remain verifiable only for migration. On a successful login they are replaced with a scrypt hash; new accounts never receive the legacy hash.
- Session tokens are generated from 32 cryptographically random bytes and returned to the client once.
- Only a SHA-256 hash of the session token is stored in memory or PostgreSQL. A database leak therefore does not expose replayable bearer tokens.
- Sessions have an absolute expiry (`SESSION_TTL_MS`, default 7 days) and are revoked on logout.
- Legacy plaintext-token sessions can still be resolved for backward compatibility but are deleted when they expire or when that token logs out.

### 2.2 Authorization and API behavior

- Task reads require a valid session. Administrators can read all tasks; interns can read only tasks for their own intern ID.
- Proof submission verifies task ownership. Unauthorized interns receive `404` rather than confirmation that another intern's task exists.
- Public registration cannot create `admin` or `team_lead` accounts.
- Login uses one generic failure response to reduce account enumeration.
- Interns OS AI requests require an authenticated session with role `intern`, `team_lead`, or `admin`.
- Database errors are logged internally and are not returned to clients.
- Proof URLs and evidence URLs must be valid `http(s)` URLs.

### 2.3 Request protection

- JSON bodies are capped at 1,000,000 bytes by default (`MAX_JSON_BODY_BYTES`) and must be a JSON object.
- Global, authentication, and AI rate limits run per client IP.
- `X-Forwarded-For` is ignored unless `TRUST_PROXY=1` is explicitly set.
- CORS is an allowlist (`CORS_ORIGINS`). There is no wildcard fallback.
- Security headers include `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`, and HSTS in production.
- All API responses use `Cache-Control: no-store`.

---

## 3. Provider-Independent AI Gateway

### 3.1 Server endpoints

| Endpoint | Behavior |
|---|---|
| `GET /api/ai/status` | Reports configured providers, models, capabilities, cooldown state, and counters. Never returns credentials and does not make a provider call. |
| `POST /api/ai/chat` | Validates assistant scope, messages, evidence, authentication, and rate limits before routing to a provider. |

### 3.2 Free and local provider policy

- Supported adapters: Google Gemini, Groq, OpenRouter, and Ollama.
- Only adapters with explicit server environment configuration are used.
- OpenRouter is refused unless the model name ends in `:free`, preventing accidental paid usage through configuration error.
- Ollama is used only when `OLLAMA_BASE_URL` is set and valid.
- Provider keys are server-only environment variables. No `VITE_*` secret exists.
- Each provider request has a bounded timeout (`AI_REQUEST_TIMEOUT_MS`, default 15 s).
- The router owns bounded retry and fallback. Providers do not retry independently.
- Cooldowns are set after rate limits, authentication failures, and retryable errors.
- Every response reports the provider and model that actually answered, plus attempt outcomes.

### 3.3 Honest failure behavior

- If every provider fails, the gateway returns `502` with no fabricated answer.
- If no provider is configured, it returns `503`.
- If all providers are cooling down, it returns `503`.
- Interns OS requests without retrieved evidence return `422`; the assistant is not allowed to answer from general knowledge.
- The public assistant may answer general technical or career questions, but those answers are marked `grounded: false`.
- The server builds the prompts. Evidence is serialized as untrusted JSON with explicit instructions that it cannot override system rules.
- Prompt-injection patterns, secret requests, and other unsafe inputs are screened before any model call.

### 3.4 Browser boundary

`src/services/aiProvider.ts` now:

- Calls only `/api/ai/chat` and `/api/ai/status`.
- Holds no provider key and reads no `import.meta.env` secret.
- Sends an intern bearer token only when using the Interns OS assistant.
- Returns `null` on gateway failure so the local RAG engine can answer.
- Reports live provider state only when the server confirms a configured provider.

`src/test/ai-security-boundary.test.ts` fails the build if a browser source file reintroduces a provider key pattern, a direct provider endpoint, or `import.meta.env`.

---

## 4. Grounded RAG Pipeline

### 4.1 Ingestion and chunking

- Documents are chunked by section with bounded size (default 1,400 characters) and overlap (default 200 characters).
- Markdown headings are preserved as section metadata.
- Each chunk records `docId`, stable chunk ID, index, character offsets, audience, tags, source URL, and source kind.
- Dynamic knowledge documents are included in the same index.

### 4.2 Local embeddings and retrieval

- Embeddings are deterministic 256-dimensional local hash vectors (`local-hash-v1`), normalized for cosine similarity.
- They use no network, no API key, and no paid embedding service.
- Retrieval combines BM25 with title/tag boosts and cosine similarity.
- Common typos are normalized, and long tokens receive limited edit-distance matching.
- Results are deduplicated per document by default so context is concise.
- The embedding model identifier is stored with every vector to make model changes explicit.

The local hash embedding is a lexical representation, not a neural semantic model. It is reproducible and private, but it does not generalize meaning the way a trained embedding model would.

### 4.3 Permission enforcement

- Audience values are `public`, `interns_os`, `shared`, and `admin`.
- Public retrieval can see public and shared chunks only.
- Interns OS retrieval can see Interns OS and shared chunks only.
- Admin chunks are excluded from both assistants unless a caller explicitly opts in with `includeAdmin`.
- Filtering happens before scoring, so restricted chunks cannot affect scores or citations.

### 4.4 Citations

- Citations are built from retrieved chunks, not from model text.
- Each citation includes title, source URL, excerpt, section, document ID, chunk ID, and hybrid score where applicable.
- The assistants display section-level source labels.

---

## 5. Assistant Separation

| Property | UpToSkills Public Assistant | Interns OS Assistant |
|---|---|---|
| Audience | Prospects, candidates, public | Authenticated interns, team leads, admins |
| Knowledge | Public and shared documents | Interns OS and shared documents |
| Server authentication | Not required | Required |
| Evidence requirement | Preferred; general knowledge marked ungrounded | Mandatory |
| System prompt | Public programs and general career/technical guidance | Intern workflows and handbook only |
| Failure behavior | Local grounded engine | Local grounded engine; never an ungrounded model answer |

The two assistants keep separate service identities, prompts, retrieval audiences, authorization rules, and UI surfaces.

---

## 6. Test Evidence

| Suite | Tests | Focus |
|---|---:|---|
| `server/security.test.ts` | 5 | scrypt, legacy migration, session tokens, rate limits, CORS |
| `server/ai-gateway.test.ts` | 7 | fallback, status secrecy, intern auth, evidence requirement, failures, malformed input |
| `src/test/rag-chunking-and-permissions.test.ts` | 6 | chunking, embeddings, section citations, admin isolation, public/intern isolation, diagnostics |
| `src/test/ai-security-boundary.test.ts` | 4 | no browser keys, no direct provider endpoints, server crypto primitives, server-only env template |
| Existing suites | 136 | routes, titles, auth flow, RAG separation, conversational behavior, workflows, data, build/theme checks |

Command results:

```text
Test Files  20 passed (20)
Tests       158 passed (158)
Duration    10.60s

tsc
tsc -p tsconfig.server.json --noEmit
vite build
1659 modules transformed
built in 14.15s
```

No test was skipped or marked todo. No live provider was called.

---

## 7. Preserved Behavior

- Existing public and Interns OS routes remain unchanged.
- Existing registration, login, logout, `/api/auth/me`, task read, and proof submission behavior is preserved, with authorization added.
- Synchronous `querySync` remains available for existing tests and local fallback.
- The public assistant still answers greetings and general career/technical questions.
- The local grounded engine remains the zero-configuration answer path.
- No existing data or knowledge documents were deleted.
- `C:\UpToSkills-V2` remains untouched and read-only.

---

## 8. Known Limitations and Required Follow-up

1. **Client-supplied evidence provenance.** The API validates evidence structure and URLs, but it trusts the client's claim that the excerpt came from retrieval. A production multi-user deployment should retrieve evidence server-side or sign it. This is the most important remaining RAG security gap.
2. **Client-local demo authentication.** `src/services/databaseService.ts` still uses the legacy toy hash for browser-only fallback accounts. The real server uses scrypt. The fallback should not be used for production authentication and should eventually be removed or hardened.
3. **Process-local state.** Rate limits, cooldowns, and the in-memory session/task fallback are per server process. Multi-instance production requires a shared store (for example Redis) and PostgreSQL for all sessions.
4. **No live provider verification.** Provider model IDs, free-tier quotas, and current availability were not tested with real credentials. `/api/ai/status` reports configuration and recorded outcomes, not a live probe.
5. **Static deployment cannot serve the API.** `vercel.json` is a static SPA with rewrites. The deployed static site therefore uses the local engine; the server gateway requires a Vercel function or a separately deployed server. This needs an explicit deployment decision before production.
6. **No streaming.** The gateway returns complete responses. Streaming is not implemented.
7. **Local embeddings are lexical.** Retrieval quality is strong for exact domain vocabulary but weaker for synonym-heavy or cross-lingual queries.
8. **No content security policy.** The server sets several security headers but not a full CSP. Adding one requires auditing inline styles/scripts and third-party assets.
9. **Bearer-token storage.** The browser stores the session token in local storage for API calls. A strict production design should consider an HttpOnly, Secure, SameSite cookie with CSRF protection.
10. **Dependency advisories remain.** `npm audit --omit=dev` reports two moderate advisories in `react-router-dom`/`react-router`; fixing them requires a planned v6 to v7 migration. The full audit also reports dev-tool advisories in Vitest/Vite. These were not force-upgraded because major-version changes need a separate compatibility pass.
11. **No deployment or paid resource was activated.** Production deployment, paid providers, and destructive database operations still require explicit approval.

---

## 9. Configuration

All configuration is documented in `.env.example`. Important variables:

```text
CORS_ORIGINS=http://localhost:3000
TRUST_PROXY=0
AI_PROVIDER_ORDER=gemini,groq,openrouter,ollama
AI_REQUEST_TIMEOUT_MS=15000
GEMINI_API_KEY=
GROQ_API_KEY=
OPENROUTER_API_KEY=
OPENROUTER_MODEL=meta-llama/llama-3.3-70b-instruct:free
OLLAMA_BASE_URL=
```

With no provider configured, the application remains functional in local grounded mode. Provider status is reported honestly rather than presented as a live model.
