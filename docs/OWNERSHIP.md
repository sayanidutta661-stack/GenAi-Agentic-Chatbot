# Frontend and Backend Ownership

**Status:** Active ownership policy
**Last updated:** 29 November 2026

This document protects the frontend workstream while allowing backend, AI, and
database work to proceed independently. It is a process boundary, not a claim
that the code is complete or production-ready.

## Ownership map

### Frontend owner

The frontend developer owns the current user-facing implementation:

| Area | Paths / artifacts |
|---|---|
| Application shell and routing | `src/App.tsx`, `src/main.tsx`, `src/pages/`, route configuration |
| Components and layouts | `src/components/`, `src/hooks/`, `src/context/` |
| Styling and design system | `src/index.css`, `tailwind.config.js`, `postcss.config.js` |
| Branding and assets | `public/`, logos, images, visual identity |
| Client-side auth and data UX | `src/services/`, `src/context/AuthContext.tsx`, client-side session handling |
| AI assistant interfaces | `src/components/ai/`, `src/pages/**/Assistant*`, assistant UX |
| Frontend tests | `src/test/` |
| Frontend build | `index.html`, `vite.config.ts` |

The frontend owner is the only contributor who should make design, layout,
navigation, component, or branding changes. Backend contributors must not
"clean up", restyle, or replace frontend files while integrating an API.

### Backend owner

The backend owner may work independently on:

| Area | Paths / artifacts |
|---|---|
| HTTP API and routing | `server/index.ts` |
| Security and sessions | `server/security.ts`, auth middleware, cookies, rate limits |
| Database adapter and schema | `server/db/postgres.ts`, `server/db/schema.sql` |
| AI gateway and providers | `server/ai/` |
| Backend tests | `server/*.test.ts` |
| Server TypeScript config | `tsconfig.server.json` |
| Backend deployment | API host, database host, provider configuration |

### Shared files

These files require coordination because they affect both workstreams:

- `package.json`, `package-lock.json`
- `README.md`, `CONTRIBUTING.md`, `docs/`
- `.env.example`, `.gitignore`, `.vercelignore`
- `vercel.json`
- `.github/` templates

A shared-file change should be small, explained in the pull request, and must
not include unrelated refactoring.

## Rules for backend contributors

1. Work on a `backend/*`, `ai/*`, or `database/*` branch.
2. Keep changes inside `server/` and backend documentation unless a contract
   change requires otherwise.
3. Do not edit `src/` to make a backend response fit. Propose the frontend
   change instead.
4. Do not change frontend routes, navigation, dashboards, styling, branding,
   or assistant UI.
5. Do not add secrets or production credentials to the repository.
6. Do not change `vercel.json` in a way that silently disables the frontend or
   exposes server secrets to the browser.
7. Add backend tests for new endpoints and failure paths.

## API change process

When a backend change affects the frontend:

1. Write the proposed contract in `docs/API_CONTRACT.md`:
   - Method and path.
   - Authentication and role requirements.
   - Request body and query parameters.
   - Success response with an example.
   - Error responses with status codes and example bodies.
   - Rate limits and timeout behavior.
2. Open a backend pull request that contains only the backend change.
3. Describe the required frontend integration in the pull request:
   - Which frontend file or screen is affected.
   - The exact client call and expected state changes.
   - Migration or backward-compatibility notes.
4. Open a separate `frontend/*` pull request for the UI integration, or ask the
   frontend owner to do it.
5. Merge the backend contract first only when it is backward compatible;
   otherwise coordinate the release order.

## Protected frontend checklist

Before merging any pull request that touches `src/`, confirm:

- [ ] Existing routes and route paths are unchanged unless the frontend owner
      approved the change.
- [ ] Existing components and exported page components still exist.
- [ ] Navigation, dashboards, and assistant entry points still work.
- [ ] Branding, logos, and visual identity are unchanged.
- [ ] Responsive behavior and accessibility attributes were not removed.
- [ ] Frontend tests still pass.
- [ ] The change is not a backend contributor's unapproved redesign.

## CODEOWNERS

`CODEOWNERS` is not committed because the actual GitHub usernames for the
frontend and backend owners are not confirmed. Do not guess or invent usernames.

When usernames are confirmed, add `.github/CODEOWNERS` using this template and
replace the placeholders with real accounts:

```text
# Frontend-owned paths
/src/                  @<frontend-github-username>
/public/               @<frontend-github-username>
/index.html            @<frontend-github-username>
/vite.config.ts        @<frontend-github-username>
/tailwind.config.js    @<frontend-github-username>
/postcss.config.js     @<frontend-github-username>
/src/test/             @<frontend-github-username>

# Backend-owned paths
/server/               @<backend-github-username>
/tsconfig.server.json  @<backend-github-username>

# Shared paths require both owners
/package.json          @<frontend-github-username> @<backend-github-username>
/package-lock.json     @<frontend-github-username> @<backend-github-username>
/vercel.json           @<frontend-github-username> @<backend-github-username>
/docs/                 @<frontend-github-username> @<backend-github-username>
```

Until then, reviewers enforce this document manually.

## Escalation

If a change cannot be made without touching the other workstream:

1. Stop and document the dependency in the pull request.
2. Add the proposed contract or design to `docs/`.
3. Ask the frontend or backend owner to review.
4. Do not merge an unapproved cross-boundary change.
