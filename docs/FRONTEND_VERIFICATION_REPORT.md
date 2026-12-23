# Frontend Verification Report

## 1. Document Information

| Field | Value |
|---|---|
| **Document ID** | FE-VERIFY-001 |
| **Version** | 1.0 |
| **Date** | 28 November 2026 |
| **Project** | UpToSkills Recreation (`uptoskills-recreation`) |
| **Scope** | Frontend source, build, automated tests, browser smoke checks, security headers, and dependency audit |
| **Complete Repository** | `C:\Users\SAMSUNG USER\OneDrive\Documents\Default Project\uptoskills-recreation` |
| **Frontend-Only Package** | `C:\Users\SAMSUNG USER\AppData\Local\Temp\opencode\uptoskills-frontend-submission-20261128` |
| **Environment** | Windows, Node.js `v24.16.0`, npm `11.13.0`, Vitest `2.1.9`, Vite `6.4.6` |

## 2. Final Result Summary

| Check | Result | Evidence |
|---|---|---|
| Frontend TypeScript | **PASS** — 0 errors | `npm run typecheck` |
| Strict TypeScript + unused check | **PASS** — 0 errors | `npx tsc --noEmit --noUnusedLocals --noUnusedParameters` |
| Complete-repository tests | **PASS** — 21 files, 165/165 tests | `npm test` |
| Frontend-only package tests | **PASS** — 16 files, 120/120 tests | `npm test` in submission copy |
| Frontend production build | **PASS** — 0 errors, 113 assets | `npm run build` |
| Full-repo build | **PASS** — 0 errors | `npm run build:full` |
| Combined frontend verification | **PASS** | `npm run verify` |
| Browser smoke test | **PASS** — 0 console errors; skip link, modal, CSP, and `/api/*` 404 verified | Chromium against built `dist/` |
| Static header validation | **PASS** — CSP/HSTS/Referrer/Permissions/nosniff/frame headers sent | Header-accurate local server on port 4174 |
| Secret/XSS scan | **PASS** — no provider keys, no direct provider endpoints, no `dangerouslySetInnerHTML`/`eval`/`innerHTML` | `frontend-hardening.test.ts`, static scan |
| Dependency audit | **2 moderate production advisories**; 8 total including dev tooling | `npm audit`, `npm audit --omit=dev` |

## 3. Commands and Observed Outputs

### 3.1 TypeScript

```text
> uptoskills-recreation@1.0.0 typecheck
> tsc --noEmit

TYPECHECK_EXIT: 0
```

```text
npx tsc --noEmit --noUnusedLocals --noUnusedParameters
STRICT_EXIT: 0
```

### 3.2 Complete-repository tests

```text
> uptoskills-recreation@1.0.0 test
> vitest run

Test Files  21 passed (21)
     Tests  165 passed (165)
  Duration  10.19s
TEST_EXIT: 0
```

Breakdown:

- 18 frontend suites under `src/test/`: **151 tests**
- 3 backend suites under `server/`: **14 tests**
- Total: **165 tests**

The new `src/test/frontend-hardening.test.ts` contributes **6 tests**:

1. Rejects external or malformed post-login destinations.
2. Keeps every new-tab link opener-safe.
3. Serves a strict CSP and baseline browser security headers.
4. Returns a real 404 for API paths in the static deployment.
5. Keeps provider credentials and direct provider endpoints out of browser source.
6. Keeps the shared modal keyboard-accessible.

### 3.3 Frontend production build

```text
> uptoskills-recreation@1.0.0 build
> npm run build:frontend
> tsc --noEmit && vite build

✓ built in 17.75s
BUILD_FULL_EXIT: 0
```

Output:

- `dist/assets/`: **113 files**
- Entry: `index-_EdiAu_b.js` — **50.43 kB** (gzip **13.29 kB**)
- Vendor: `react-vendor-DlQHQnlF.js` — **165.61 kB** (gzip **54.19 kB**)
- CSS: `index-CeJeRR8d.css` — **71.17 kB**
- No inline script in `dist/index.html` (`NO_INLINE_SCRIPT`)

### 3.4 Full-repo build

```text
> uptoskills-recreation@1.0.0 build:full
> tsc --noEmit && npm run typecheck:server && vite build

✓ built in 17.75s
BUILD_FULL_EXIT: 0
```

The full build includes `tsc -p tsconfig.server.json --noEmit`. Server TypeScript passes.

### 3.5 Combined verification

```text
> npm run verify
> npm run typecheck && npm test && npm run build:frontend

Test Files  21 passed (21)
     Tests  165 passed (165)
✓ built in 21.56s
VERIFY_EXIT: 0
```

### 3.6 Frontend-only package

Run in `C:\Users\SAMSUNG USER\AppData\Local\Temp\opencode\uptoskills-frontend-submission-20261128`:

```text
npm install --ignore-scripts
added 180 packages, and audited 181 packages in 17s
INSTALL_EXIT: 0

npm run typecheck
TYPECHECK_EXIT: 0

npm test
Test Files  16 passed (16)
     Tests  120 passed (120)
TEST_EXIT: 0

npm run build
✓ built in 15.19s
BUILD_EXIT: 0
```

The frontend-only package removes 31 backend-dependent tests (4 `ai-security-boundary` + 27 `real-world-rag-and-auth-benchmark`) and the 14 server tests, leaving 120 frontend tests. No remaining test was modified or weakened.

## 4. Browser Verification

### 4.1 Main application (`vite preview`, port 4173)

- Homepage rendered with title `Uptoskills - Homepage`, heading “Let's Make Freshers Employable!”, and `main#main-content`.
- Console errors: **0** after the AI status probe was changed to lazy loading. Before that change, the only error was the expected static-mode `404 /api/ai/status`.
- Skip link: `.skip-link` present; activating it sets `#main-content`, focuses `MAIN`, and the `main` element has `tabindex="-1"`.
- Logo: rendered `width="230"`, `height="58"`, natural size `230×58` (no distortion).
- Modal (`/homejobs`, Apply button):
  - Opens with `role="dialog"` and `aria-modal="true"`.
  - Focus moves inside the dialog to the close button.
  - `document.body.style.overflow` becomes `hidden`.
  - Escape closes the dialog.
  - Focus returns to the originating Apply button.
  - `document.body.style.overflow` is restored.
- Earlier viewport evidence (pre-final hardening, retained as historical): **45/45** route-viewport checks across 5 viewports, **10/10** interactive flows, 0 horizontal overflows, 0 page errors, 0 broken images. The remaining ~110 routes were source-verified, not individually rendered.

### 4.2 CSP-accurate local server (port 4174)

A local Node server served `dist/` with the exact `vercel.json` security headers and a real `/api/*` 404. Observed:

- Page rendered with title `Uptoskills - Homepage`, heading “Let's Make Freshers Employable!”, `main#main-content`, and the skip link.
- Console/CSP errors: **0**.
- `/api/health`: **404** (not the SPA shell).
- Google Fonts loaded; computed body font family resolved to `"Plus Jakarta Sans", ...`.
- Stylesheets: **2**.
- No inline-script CSP violation.

### 4.3 Static routing

`vercel.json` uses `routes`, not `rewrites`:

```json
[
  { "src": "/api/(.*)", "status": 404 },
  { "handle": "filesystem" },
  { "src": "/(.*)", "dest": "/index.html" }
]
```

This was validated with the local header-accurate server. It has **not** been deployed to or verified on Vercel.

## 5. Security Verification

### 5.1 Headers sent by `vercel.json`

```text
X-Content-Type-Options: nosniff
X-Frame-Options: DENY
Referrer-Policy: strict-origin-when-cross-origin
Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=(), usb=()
Strict-Transport-Security: max-age=63072000; includeSubDomains; preload
Content-Security-Policy: default-src 'self'; base-uri 'self'; object-src 'none';
  frame-ancestors 'none'; form-action 'self'; script-src 'self';
  style-src 'self' 'unsafe-inline' https://fonts.googleapis.com;
  font-src 'self' https://fonts.gstatic.com data:;
  img-src 'self' data: https:; connect-src 'self' https://api.duckduckgo.com;
  media-src 'self'; manifest-src 'self'; worker-src 'none';
  upgrade-insecure-requests
```

### 5.2 Source checks

- No `dangerouslySetInnerHTML`, `eval()`, or `innerHTML` in `src/`.
- No provider API keys, direct provider endpoints, or `import.meta.env` in browser source.
- All `target="_blank"` anchors use `noopener` and `noreferrer`.
- Post-login redirect validation rejects `//`, backslashes, control characters, non-`/` paths, and malformed `search`/`hash`.
- Dynamic route parameters (`job.id`, `article.slug`, `league.id`, `topic.slug`) are `encodeURIComponent`-encoded.
- `apiClient` and `aiProvider` send `credentials: 'include'`; the health check uses `cache: 'no-store'`.
- Modal focus trap, Escape close, body-scroll lock, and focus restore are implemented and browser-verified.
- `AppErrorBoundary` wraps the app root and shows a local-only fallback.
- `SkipLink` is present in public and Interns OS layouts.

## 6. Dependency Audit

### 6.1 Production (`npm audit --omit=dev`)

```text
react-router  6.0.0 - 7.17.0  Severity: moderate
React Router: Open redirect via backslash in <Link> and useNavigate (CVE-2025-68470 bypass)
React Router: Arbitrary Constructor Injection via deserializeErrors() in React Router SSR Hydration

react-router-dom  6.0.0-alpha.0 - 7.17.0
Depends on vulnerable versions of react-router

2 moderate severity vulnerabilities
```

Installed: `react-router-dom@6.30.6` / `react-router@6.30.6`. The advertised fix is `react-router-dom@7.18.7`, a breaking major upgrade. It was **not** applied without TL approval. The frontend does not use React Router SSR hydration, and the user-controlled navigation paths were additionally hardened; the advisory is still reported honestly.

### 6.2 Full audit including development tooling

```text
8 vulnerabilities (5 moderate, 1 high, 2 critical)

@vitest/mocker   moderate
esbuild          moderate
react-router     moderate
react-router-dom moderate
tinypool         critical
vite             high (nested 5.4.21 under Vitest 2.1.9)
vite-node        moderate
vitest           critical
```

The top-level build Vite is `6.4.6`, outside the flagged `<=6.4.3` range; the flagged Vite is the nested `5.4.21` used by Vitest 2.1.9. These are development/test tooling packages and are not shipped in the production bundle. `npm audit fix --force` was not run because it would install Vitest 5 and React Router 7, both breaking changes.

## 7. Timing-Sensitive Test Note

During one combined run, `src/test/real-world-rag-and-auth-benchmark.test.ts` failed a single latency assertion (`latency < 50 ms`) under load. The same file passed in isolation (**27/27**) and passed in subsequent full runs (**165/165**). No functional assertion failed and no test was changed to hide the result. The benchmark remains timing-sensitive and should be treated as a local performance smoke check, not a hard production SLA.

## 8. What Was Not Verified

1. **Vercel deployment:** no deployment was performed; static header behavior was validated with a local server only.
2. **Authenticated Interns OS against a real backend:** no authorized production credentials or live API were available.
3. **Live AI provider:** no paid provider was activated; the local grounded engine and static-mode fallback were used.
4. **Full visual regression after final edits:** the earlier 45-viewport/10-flow evidence predates the final hardening; the final smoke re-verified the changed behaviors (skip link, modal, CSP, API 404).
5. **Remaining ~110 routes:** source-verified through route tests, not individually rendered in the final browser pass.
6. **WCAG certification:** no automated `axe-core`, Lighthouse accessibility audit, screen-reader test, or penetration test was performed.
7. **Backend contract:** endpoint shapes are documented from the frontend adapter; authoritative backend behavior remains TL-owned.
8. **Production performance:** no Lighthouse/Core Web Vitals field or lab run; bundle sizes are build-output evidence only.

## 9. Evidence Locations

- Frontend SRS: `docs/Frontend_SRS.md`
- Cleanup and backend separation: `docs/FRONTEND_CLEANUP_REPORT.md`
- Complete backup: `C:\Users\SAMSUNG USER\AppData\Local\Temp\opencode\uptoskills-recreation-backup-20261128-132600`
- Backup pointer: `C:\Users\SAMSUNG USER\AppData\Local\Temp\opencode\uptoskills-last-backup.txt`
- Frontend-only package: `C:\Users\SAMSUNG USER\AppData\Local\Temp\opencode\uptoskills-frontend-submission-20261128`
- Submission archive: `C:\Users\SAMSUNG USER\AppData\Local\Temp\opencode\uptoskills-frontend-submission-20261128.zip` (0.35 MB; SHA-256 recorded in the accompanying `.sha256` file)

## 10. Verification Statement

The frontend is **ready for TL review** on the evidence above. It is not claimed to be production-certified, penetration-tested, WCAG-certified, or backend-complete. The complete repository remains intact and uncommitted; no deployment, commit, push, or destructive Git operation was performed.
