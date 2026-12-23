# Deployment Guide

**Last verified:** 29 November 2026
**Production URL:** https://uptoskills-recreation.vercel.app
**Vercel project:** `uptoskills-recreation`
**Vercel team:** `kapildebbiswas97-creators-projects`
**Connected repository:** `kapildebbiswas97-creator/uptoskills-recreation`
**Production branch:** `master`

## What is deployed

The Vercel project deploys the **static frontend only**:

- Framework preset: Vite (`"framework": "vite"` in `vercel.json`).
- Build command: `npm run build` (Vite preset default; the script runs
  `tsc --noEmit && vite build`).
- Output directory: `dist`.
- Install command: `npm install` (Vercel default for the committed lockfile).
- Root directory: repository root.
- Node.js: `engines.node >= 18.18.0`; Vercel's current default runtime built the
  project successfully.

`.vercelignore` excludes `server/`, `docs/`, tests, and local evidence from the
upload. `vercel.json` rewrites every non-`/api` path to `index.html` for the
SPA. Requests under `/api/*` are not rewritten and return Vercel's default
`404`, because no API is hosted on Vercel.

## Verified deployment state

| Item | Value |
|---|---|
| GitHub default branch | `master` |
| PR #1 (implementation) | Merged |
| PR #1 merge commit | `5973706ff469180432dc554273fed6e4b8099b98` |
| PR #2 (collaboration docs) | Merged |
| PR #2 merge commit | `508a7ff9ba4b1c17f25030c40e22293adc9b1ab7` |
| Latest implementation deployment | `508a7ff9ba4b1c17f25030c40e22293adc9b1ab7` |
| Deployment status | Success (`Ready`) |
| Production build asset | `index-DfoJJlOe.js` |
| Homepage | Loads with the new build |
| `/api/health` on production | `404` (backend not hosted) |
| `/api/auth/me` on production | `404` (backend not hosted) |

The production HTML was compared with the local build of the merged commit: the
script and vendor asset hashes match, so the live site is serving the integrated
commit and not the previous build.

## Environment variables

### Frontend (Vercel)

The static frontend needs no secret environment variables. Optional public
configuration:

```env
VITE_API_BASE_URL=https://your-api-host.example.com
```

`VITE_*` values are embedded in the browser bundle. They are public. Never put a
database password, provider key, session secret, or private token in a `VITE_`
variable.

If `VITE_API_BASE_URL` is unset, the frontend calls the same origin (`/api`). On
the current static deployment those calls return `404`.

### Backend (separate host)

The API host needs the server-side values documented in `.env.example`:

- `DATABASE_URL` or `PG*` variables.
- `GLM_API_KEY` and the optional provider keys.
- `CORS_ORIGINS=https://uptoskills-recreation.vercel.app`.
- `NODE_ENV=production`.
- `COOKIE_SECURE=1`.
- `COOKIE_SAMESITE=None` if the API and frontend are on different sites and the
  browser must send the session cookie cross-site.
- `PUBLIC_APP_URL=https://uptoskills-recreation.vercel.app`.

Do not configure these secrets in the Vercel frontend project unless a future
serverless API is added deliberately.

## Known blocker: backend is not deployed

The live frontend loads, but authentication and API-backed features are not
functional in production because the API is not hosted. This is a deployment
blocker, not a frontend regression.

Evidence:

- `server/index.ts` is a long-running native Node HTTP server, not a Vercel
  serverless function.
- `.vercelignore` excludes `server/` from the Vercel upload.
- `vercel.json` does not rewrite `/api/*`; those requests return Vercel's default
  `404` because no API is hosted on Vercel.
- The production build has no `VITE_API_BASE_URL`; it matches a local build made
  without that variable.
- `https://uptoskills-recreation.vercel.app/api/health` returns `404`.
- `https://uptoskills-recreation.vercel.app/api/auth/me` returns `404`, which is
  visible in the browser console on first load.

To unblock production authentication, database, and AI features:

1. Choose a host for the Node API that supports a long-running process
   (for example a container/VM host or a Node service with persistent
   connections). Do not assume Vercel static hosting can run `server/index.ts`.
2. Provision PostgreSQL and apply `server/db/schema.sql`.
3. Configure the server environment variables and secrets on the API host.
4. Set `CORS_ORIGINS` to the Vercel production origin.
5. Configure session cookies for the cross-site deployment
   (`COOKIE_SECURE=1`, `COOKIE_SAMESITE=None` when required).
6. Set `VITE_API_BASE_URL` in Vercel to the API origin and redeploy the frontend.
7. Update the Content-Security-Policy `connect-src` directive in `vercel.json`
   to include the API origin. The current policy allows only `'self'` and
   `https://api.duckduckgo.com`.
8. Verify `GET /api/health`, registration, login, session hydration, and a
   read-only database query before claiming the integration is live.

Until these steps are complete, the deployed site is a **frontend preview**, not
a fully functional full-stack production application.

## Content Security Policy

The current `vercel.json` header is:

```text
default-src 'self'; base-uri 'self'; object-src 'none'; frame-ancestors 'none';
form-action 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'
https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com data:;
img-src 'self' data: https:; connect-src 'self' https://api.duckduckgo.com;
media-src 'self'; manifest-src 'self'; worker-src 'none';
upgrade-insecure-requests
```

When a backend origin is added, extend `connect-src` with that exact origin.
Do not use a blanket `*`.

## Deploying

The Vercel Git integration deploys automatically:

- A push or merge to `master` creates a production deployment.
- A pull request branch creates a preview deployment.
- Pull request checks report the Vercel status.

Manual CLI deployment is not required for the normal workflow. If the CLI is
used, authenticate with `vercel login` or a scoped `VERCEL_TOKEN`; do not commit
the token.

## Verifying a deployment

```powershell
# 1. Confirm the deployment status on the commit
gh api repos/kapildebbiswas97-creator/uptoskills-recreation/commits/<sha>/statuses

# 2. Confirm the live HTML and asset hash
curl.exe -sS https://uptoskills-recreation.vercel.app | Select-String "assets/"

# 3. Confirm the homepage returns 200
curl.exe -sS -I https://uptoskills-recreation.vercel.app

# 4. Confirm the backend state honestly
curl.exe -sS -o NUL -w "%{http_code}" https://uptoskills-recreation.vercel.app/api/health
```

Expected today: homepage `200`; `/api/health` `404` until the API is hosted.

## Rollback safety

- Do not delete the current production deployment before a replacement is
  verified.
- If a new deployment is faulty, promote the previous known-good deployment in
  Vercel or revert the offending commit on `master` with a new commit.
- Do not force-push `master`.
- Do not change the production domain as part of routine work.

## Secrets checklist

- [ ] No `.env` file is committed.
- [ ] No provider key or database URL is in Git.
- [ ] No secret uses a `VITE_` prefix.
- [ ] Vercel environment variables contain only public frontend configuration
      for the current static deployment.
- [ ] Backend secrets are stored in the API host's secret manager.
