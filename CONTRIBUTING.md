# Contributing to UpToSkills Recreation

This repository contains a React/Vite frontend, an optional Node HTTP API, a
PostgreSQL adapter, and an AI/RAG layer. The frontend is a separately owned
workstream. Backend contributors must integrate through documented API
contracts instead of rewriting frontend files.

Read these documents before opening a pull request:

- `docs/OWNERSHIP.md` - frontend/backend ownership boundaries.
- `docs/DEVELOPMENT.md` - local setup and verification commands.
- `docs/API_CONTRACT.md` - current API request/response contract.
- `docs/DEPLOYMENT.md` - Vercel and backend deployment state.
- `docs/HANDOVER.md` - current project status and known blockers.

## Repository layout

| Path | Scope |
|---|---|
| `src/` | Frontend application, components, pages, client services, frontend tests |
| `public/` | Static assets, branding, logos |
| `index.html`, `vite.config.ts`, `tailwind.config.js`, `postcss.config.js` | Frontend build and styling |
| `server/` | Backend HTTP API, security, AI gateway, PostgreSQL adapter |
| `server/db/schema.sql` | Database schema |
| `docs/` | Architecture, API, database, AI, deployment, and handover documents |
| `vercel.json` | Vercel deployment configuration (shared, change with care) |
| `package.json`, `package-lock.json` | Shared dependency manifest |

## Ownership boundaries

### Frontend-owned

The frontend developer owns `src/`, `public/`, frontend styling, routing,
components, layouts, branding, frontend tests, and client-side auth UX.

Backend contributors must not:

- Redesign, replace, or delete frontend components.
- Change frontend routes, navigation, dashboards, or branding.
- Edit frontend state/data handling to make an API change fit.
- Commit directly to a frontend branch.

### Backend-owned

Backend contributors own `server/`, API endpoints, server-side auth and
sessions, database schema and migrations, AI/LLM provider routing, RAG
retrieval, rate limiting, backend caching, logging, monitoring, and backend
tests.

### Shared

`package.json`, `package-lock.json`, `README.md`, `docs/`, `.env.example`,
`.gitignore`, and `vercel.json` are shared. Explain shared-file changes in the
pull request and keep them minimal.

## Branch workflow

`master` is the integrated, stable branch. Do not push unreviewed work directly
to `master`.

Create a branch from the latest `master`:

```powershell
git fetch origin
git checkout master
git pull --ff-only origin master
git checkout -b <type>/<short-description>
```

Use these prefixes:

| Prefix | Use |
|---|---|
| `feat/*` | Cross-cutting feature work |
| `fix/*` | Bug fixes |
| `backend/*` | Backend API, security, services |
| `ai/*` | AI/LLM, providers, RAG, agents |
| `database/*` | Schema, migrations, database integration |
| `frontend/*` | Frontend work, owned by the frontend developer |
| `docs/*` | Documentation and repository process |

## Local setup

```powershell
git clone https://github.com/kapildebbiswas97-creator/uptoskills-recreation.git
cd uptoskills-recreation
npm install
Copy-Item .env.example .env
npm run dev
```

For the full stack, run the API and the frontend in separate terminals:

```powershell
npm run server
npm run dev
```

Vite proxies `/api` to `http://localhost:5000` during development. Never commit
the `.env` file.

## Making a change

1. Keep the change focused on one concern.
2. Add or update tests in the scope you own.
3. Run the checks that apply to your change:

```powershell
npm run typecheck
npm run typecheck:server
npm test
npm run build
```

4. Update documentation when behavior, configuration, or the API contract
   changes.
5. Commit with a clear message, for example:

```text
feat(api): add pagination to /api/competitions

- Add limit and cursor query parameters.
- Return nextCursor in the response.
- Add server tests for invalid cursors.
```

## Pull requests

Open a pull request against `master`. The pull request template contains the
required checks. A pull request should:

- Explain the user-visible or API-visible change.
- List the files and ownership areas touched.
- Include verification evidence (commands and results).
- Call out migrations, environment variables, and deployment changes.
- Avoid unrelated formatting or refactoring.

Do not merge your own pull request without review unless you are the designated
maintainer for that scope. Never force-push a shared branch.

## Changing an API contract

If a backend change requires a frontend modification:

1. Document the proposed contract in the pull request and in
   `docs/API_CONTRACT.md`.
2. Provide request/response examples and error formats.
3. Keep the change backward compatible when possible, or provide a migration
   path.
4. Isolate the frontend work in a separate `frontend/*` branch or pull request.
5. Coordinate with the frontend owner before changing frontend files.
6. Do not silently modify, replace, or redesign frontend files.

## Secrets policy

Never commit:

- `.env` files or real environment values.
- API keys, provider tokens, passwords, or database credentials.
- Private keys, session tokens, or production URLs containing credentials.

Use `.env.example` for placeholders only. Server secrets must not use the
`VITE_` prefix because Vite exposes those values to the browser bundle.

If a secret is committed accidentally, revoke it immediately, remove it from
history with the team's approval, and document the incident. Do not rewrite
shared history without explicit approval.

## Code owners

A `CODEOWNERS` file is intentionally not committed yet because the GitHub
usernames of the frontend and backend owners have not been confirmed. See
`docs/OWNERSHIP.md` for the ownership map and a template to add once usernames
are known. Do not invent usernames in `CODEOWNERS`.

## Questions

Open an issue using the repository issue templates, or contact the repository
maintainer. For deployment blockers, use `docs/DEPLOYMENT.md` and
`docs/progress/BLOCKERS.md`.
