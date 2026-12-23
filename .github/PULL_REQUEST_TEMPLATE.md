## Summary

Describe the change and why it is needed.

## Scope and ownership

- [ ] This change is frontend-owned (`src/`, `public/`, styling, routing).
- [ ] This change is backend-owned (`server/`, API, database, AI).
- [ ] This change touches a shared file (`package.json`, `vercel.json`, docs).
- [ ] I coordinated with the other owner for cross-boundary changes.

Affected areas:

- [ ] Frontend UI / routes / components
- [ ] Backend API
- [ ] Database schema or migration
- [ ] AI / LLM / RAG
- [ ] Documentation
- [ ] Deployment configuration

## Frontend protection

If this pull request touches `src/` or `public/`:

- [ ] Existing routes and route paths are unchanged, or the frontend owner
      approved the change.
- [ ] Existing page components and exports are preserved.
- [ ] Navigation, dashboards, and assistant entry points still work.
- [ ] Branding, logos, and visual identity are unchanged.
- [ ] Responsive and accessibility behavior was not removed.
- [ ] Frontend tests pass.

## API contract

If this pull request changes an API endpoint or response:

- [ ] `docs/API_CONTRACT.md` is updated.
- [ ] Request and response examples are included.
- [ ] Error formats and status codes are documented.
- [ ] Frontend impact is described.
- [ ] Frontend integration is isolated in a separate pull request, if needed.

## Verification

Commands run and results:

```text
npm run typecheck
npm run typecheck:server
npm test
npm run build
```

Add any live verification evidence and note what was not verified.

## Secrets and deployment

- [ ] No `.env` file, API key, password, database URL, or private token is
      included.
- [ ] No secret uses a `VITE_` prefix.
- [ ] Environment variable changes are documented in `.env.example`.
- [ ] Deployment or CSP changes are explained.

## Screenshots / evidence

Add screenshots or logs when useful. Do not include secrets or personal data.

## Checklist

- [ ] The change is focused and contains no unrelated refactoring.
- [ ] Tests were added or updated where behavior changed.
- [ ] Documentation was updated where behavior or configuration changed.
- [ ] I did not force-push or rewrite shared history.
