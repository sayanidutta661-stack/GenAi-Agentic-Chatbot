# AI / RAG Team Handover

## What is complete on the application side

- Server-side AI gateway: `/api/ai/status`, `/api/ai/chat`.
- Provider abstraction in `server/ai/types.ts`, `router.ts`, `providers.ts`.
- GLM provider added (`createGlmProvider`) and configured through `GLM_API_KEY`, `GLM_MODEL`, `GLM_BASE_URL`.
- Provider order defaults to `glm,gemini,groq,openrouter,ollama`.
- Public and Interns OS assistant UI, RAG services, and agent orchestration are preserved.
- Secrets remain server-side.

## What is teammate-owned

- Dataset collection, cleaning, and preparation.
- ML model development and training.
- Production embeddings and vector indexing.
- Production ingestion and retrieval pipelines.
- Final production RAG implementation and evaluation.
- GLM key provisioning and model policy.

## Required contracts

- `POST /api/ai/chat` accepts `{ assistant, messages, evidence }`.
- `assistant` is `public` or `interns_os`.
- Interns OS requests require an authenticated intern session and retrieved evidence.
- Responses include `answer`, `provider`, `model`, `grounded`, `evidenceUsed`, `latencyMs`, `usage`, and `attempts`.

## Configuration

```env
GLM_API_KEY=
GLM_MODEL=glm-4-flash
GLM_BASE_URL=https://open.bigmodel.cn/api/paas/v4
AI_PROVIDER_ORDER=glm,gemini,groq,openrouter,ollama
```

## Do not change without coordination

- Provider interface and router contracts.
- Evidence shape and safety validation in `server/index.ts`.
- Frontend assistant components.

## Production verification needed

- Live GLM key and successful `/api/ai/chat` smoke test.
- Production retrieval, embeddings, and ingestion.