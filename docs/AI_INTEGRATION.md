# AI and RAG Integration

**Status:** Backend gateway implemented and tested locally. No live provider
credential is configured in this environment. The Vercel deployment is a static
frontend and does not host the API gateway.

## Architecture

```text
Browser assistant UI
  -> POST /api/ai/chat (same origin or VITE_API_BASE_URL)
    -> server/ai/router.ts
      -> provider adapters in server/ai/providers.ts
        -> GLM / Gemini / Groq / OpenRouter / Ollama
  -> if no provider is configured or all fail
    -> local grounded RAG fallback in src/services/ai/ragEngine.ts
```

Provider keys are read only by the server. The browser never receives a
provider key. The frontend bundle has no direct provider endpoint or credential.

## Provider priority

`AI_PROVIDER_ORDER` controls the order. The default is:

```env
AI_PROVIDER_ORDER=glm,gemini,groq,openrouter,ollama
```

Only providers with valid configuration are attempted. The router applies:

- Per-provider timeout (`AI_REQUEST_TIMEOUT_MS`, default 15000 ms).
- Bounded retry per provider.
- Cooldown after provider failures.
- Fallback to the next configured provider.
- Truthful attempt reporting; it never fabricates a successful provider call.

## Provider configuration

### Zhipu GLM (primary)

```env
GLM_API_KEY=
GLM_MODEL=glm-4-flash
GLM_BASE_URL=https://open.bigmodel.cn/api/paas/v4
```

`GLM-4-Flash` is intended for free-tier use. Verify current quotas and terms
with the provider before production.

### Google Gemini (optional fallback)

```env
GEMINI_API_KEY=
GEMINI_MODEL=gemini-2.0-flash
```

### Groq (optional free tier)

```env
GROQ_API_KEY=
GROQ_MODEL=llama-3.3-70b-versatile
GROQ_BASE_URL=https://api.groq.com/openai/v1
```

### OpenRouter (free models only)

```env
OPENROUTER_API_KEY=
OPENROUTER_MODEL=meta-llama/llama-3.3-70b-instruct:free
```

The server rejects an OpenRouter model that does not end in `:free` so a
configuration mistake cannot start a paid request.

### Ollama (local or private server)

```env
OLLAMA_BASE_URL=
OLLAMA_MODEL=llama3.2
OLLAMA_API_KEY=
```

A Vercel-hosted frontend cannot reach a developer's `localhost`. Use Ollama only
for local development or a private server reachable by the API host.

## API endpoints

| Method | Path | Purpose |
|---|---|---|
| `GET` | `/api/ai/status` | Configured providers, cooldowns, counters, last error |
| `GET` | `/api/ai/providers` | Provider capabilities and configuration state |
| `POST` | `/api/ai/chat` | Chat completion through the gateway |

Example request:

```json
{
  "assistant": "public",
  "messages": [
    { "role": "user", "content": "How do I prepare for a frontend interview?" }
  ],
  "evidence": []
}
```

Example success response:

```json
{
  "success": true,
  "data": {
    "text": "...",
    "providerId": "glm",
    "providerName": "Zhipu GLM",
    "model": "glm-4-flash",
    "mode": "cloud",
    "latencyMs": 1234
  }
}
```

If no provider is configured, the API returns `503` with code `no_provider`. The
frontend can then use its local grounded RAG answer and label it as local, rather
than presenting a fake provider result.

## RAG

The repository contains two layers:

1. **Local lexical RAG** in `src/services/ai/ragEngine.ts`:
   - Built-in knowledge documents.
   - Role/audience filtering.
   - TF-IDF-style ranking.
   - Used by the browser when the server gateway is unavailable.
2. **Server knowledge table** `knowledge_documents`:
   - Audience-scoped documents (`public`, `interns_os`, `shared`, `admin`).
   - Admin ingestion UI exists in the frontend.
   - Server-side retrieval and embedding/indexing are not production-complete.

Production RAG ingestion, embeddings, vector indexing, and evaluation are not
part of the completed scope. Do not claim they are live.

## Security rules

- Never put a provider key in a `VITE_` variable.
- Never call a provider directly from browser code.
- Do not log full prompts containing personal data.
- Validate and bound message count, message size, and total input size.
- Keep the free-tier policy: OpenRouter must use `:free` models.
- Treat provider output as untrusted text; render it through the safe markdown
  renderer.

## Verification

Without credentials:

```powershell
curl.exe http://localhost:5000/api/ai/status
curl.exe http://localhost:5000/api/ai/providers
```

The response should show `configured: false` and a clear configuration error,
not a fabricated healthy state.

With credentials, run a controlled single request and record:

- Provider and model used.
- Latency.
- Whether the response came from the provider or the local fallback.
- Any quota or rate-limit error.

## Known limitations

- No live GLM, Gemini, Groq, OpenRouter, or Ollama request has been verified in
  this environment.
- The deployed Vercel site cannot call `/api/ai/*` because the API is not hosted
  there. See `docs/DEPLOYMENT.md`.
- Rate limits and cooldowns are process-local.
- Evidence supplied by the client is validated for shape but is not
  cryptographically signed.
