# Frontend Software Requirements Specification (SRS) — UpToSkills Recreation

## 1. Document Information

| Field | Value |
|---|---|
| **Title** | Frontend Software Requirements Specification (SRS) — UpToSkills Recreation |
| **Document ID** | FE-SRS-001 |
| **Version** | 2.1 (Final Handover Edition, Post-Hardening) |
| **Status** | FINAL — FOR TL REVIEW |
| **Date** | 28 November 2026 |
| **Project** | UpToSkills Recreation (`uptoskills-recreation`) |
| **Scope** | Browser-side React/TypeScript/Vite SPA (public platform, auth UI, dashboards, Interns OS UI, dual AI assistant UIs, lexical RAG frontend, API adapter) |
| **Intended Audience** | Tech Lead (TL), Frontend Engineers, QA Reviewers, Security Reviewers |
| **Related Documents** | `README.md`, `docs/FRONTEND_CLEANUP_REPORT.md`, `docs/FRONTEND_VERIFICATION_REPORT.md`, `docs/progress/MASTER-PROGRESS.md`, `docs/progress/SECURITY-AI-RAG-HARDENING-2026-11-27.md`, `docs/progress/BLOCKERS.md`, `docs/m0/*`, Original TL SRS v1.0 (13 Nov 2026) |
| **Revision Note** | v2.1 reconciles the document with the 28 Nov 2026 post-hardening state: accessible modal and skip link, global error boundary, strict CSP and security headers, safe redirect validation, encoded route parameters, lazy AI status probe, frontend-only build split, and 21-file / 165-test verification. |

---

## 2. Project Overview

### 2.1 Frontend Purpose
UpToSkills Recreation is a static-hostable single-page React application recreating the UpToSkills career/internship platform, the **Interns OS** workspace, and two isolated AI assistant interfaces backed by a local grounded retrieval engine (`ragEngine`) and an optional server AI gateway (`/api/ai/*`).

### 2.2 Frontend Architecture Summary
The browser loads a Vite-built React 18 + TypeScript SPA using `BrowserRouter` with `React.lazy` route-level code splitting inside a single `Suspense` boundary. Pages compose shared UI primitives and communicate through two client adapters:
1. `apiClient` (`src/services/apiClient.ts`) — calls `/api/*` when a backend server is reachable and falls back to browser-local `databaseService` (`localStorage`) in static/offline deployments.
2. `aiProvider` (`src/services/aiProvider.ts`) — lazily probes `/api/ai/status` when an assistant opens, sends chat requests to `/api/ai/chat` with `credentials: 'include'`, and returns `null` on failure so `kdOrchestrator` (`src/services/ai/agents/kdOrchestrator.ts`) answers from the local grounded engine without fabricating live-model claims.

### 2.3 Main Modules
- **Public Platform:** Landing page, Jobs & Internships discovery, Job Details, Job Fairs, Skill Leagues, Coding Arena, Events & Hackathons, Startupthon, AI Interview / Assessment / Resume Builder simulators, Corporate/College pages, Blog & Shorts, RSS Feeds, Help Center, Legal pages, Certificate Verification.
- **Authentication & Role UX:** Login, Registration (Candidate/Intern), Forgot/Reset/Verify Email UI screens, `ProtectedRoute` UX guards, `authRouting` post-login redirects.
- **Candidate Dashboard:** `/dashboard`, `/my-competitions`, `/competitions` (`UserDashboardPage`).
- **Interns OS Workspace:** `/interns-os/*` (Dashboard, Tasks + Proof Submission, Attendance + Leave Request, Ratings, Certificates, Team, Notices, Profile, Meetings, Requests, Notifications, Social, Knowledge, Discussions, Suggestions, News, Interview, Opportunities, Interns OS AI Assistant, plus 10 staff-restricted UI shells).
- **Dual AI Assistants & Admin Knowledge Base:** `PublicAIAssistant` (floating widget + `/assistant`), `InternsOSAIAssistant` (floating widget + `/interns-os/assistant`), and `/admin/knowledge-base` (`AdminKnowledgeBasePage`).

---

## 3. Frontend Ownership and Boundaries

### 3.1 In Frontend Scope (Frontend-Owned)
- Visual UI/UX, layout shells, dark-first Tailwind styling, and typography
- Client-side SPA routing (127 `<Route>` declarations in `src/App.tsx`), navigation, and canonical `document.title` sync (`RouteTitleSync`)
- Authentication UI flows, client-side input validation UX, and UX-only route guards (`ProtectedRoute`)
- Candidate Dashboard and Interns OS screens, modals, filters, and search UI
- Client state management (`useState`, `ThemeContext`, `databaseService` demo store)
- API integration adapter (`apiClient`) and AI gateway adapter (`aiProvider`)
- Dual AI assistant chat UIs, custom safe markdown rendering, citation display, and local lexical RAG prototype (`ragEngine`)
- UI states (loading, empty, error, success, blocked, offline fallback)
- Responsive layout classes, keyboard/ARIA accessibility attributes, code splitting, and frontend automated/browser verification

### 3.2 Out of Frontend Scope (Backend / Platform Owned)
- Backend business logic and database infrastructure (`server/index.ts`, `server/db/*`, PostgreSQL)
- Authoritative authentication enforcement, password hashing in production (`scrypt` in `server/security.ts`), and session issuance/revocation
- Server-side authorization and RBAC enforcement
- AI model hosting, provider key management, orchestration, rate limiting, and prompt-injection enforcement on the server
- Neural embedding generation, vector database infrastructure, and server-side RAG ingestion/PDF parsing pipelines
- HTTP security response headers (`CSP`, `HSTS`, `Permissions-Policy`, `Referrer-Policy`) when served via hosting/CDN beyond static `vercel.json` headers

### 3.3 Boundary Matrix

| Capability | Frontend Ownership | Backend / Platform Ownership | Status |
|---|---|---|---|
| SPA UI, routing, layouts, theme persistence | Full | None | **IV** |
| Form validation & error/success feedback UX | Full | Authoritative server validation | **IV** |
| Route guards (`ProtectedRoute`) | UX redirect only | Authoritative RBAC enforcement | **IV (UX) / OOS (Security)** |
| Session persistence in `localStorage` | Demo/client storage | HttpOnly cookie / token validation | **MD / BD** |
| Password hashing in production | None (demo hash in `databaseService`) | `scrypt` in `server/security.ts` | **OOS** |
| AI chat UI, citations, blocked badge | Full | LLM inference & gateway (`/api/ai/*`) | **IV (UI) / BD (LLM)** |
| Lexical RAG engine (`local-hash-v1`) | Prototype in `src/services/ai/ragEngine.ts` | Production vector DB & ingestion | **IV (Prototype) / OOS (Prod RAG)** |
| PDF upload & parsing | Not implemented (text-only ingestion) | Parser/OCR pipeline | **NI / OOS** |

---

## 4. System Architecture

```mermaid
flowchart LR
    User[Visitor / Candidate / Intern / Admin] --> SPA[React 18 + Vite SPA]
    SPA -->|HTTPS /api/*| API[Node API Server / Gateway]
    SPA -.->|Fallback when API offline| LocalDB[databaseService in localStorage]
    SPA -->|Local retrieval| LocalRAG[ragEngine local-hash-v1]
    API --> Auth[Session & scrypt Auth]
    API --> AIGW[AI Provider Router]
    API --> PG[(PostgreSQL or Memory Fallback)]
```

### 4.1 Frontend Directory Architecture (`src/`)
- `src/App.tsx`: `ThemeProvider` -> `BrowserRouter` -> `RouteTitleSync` -> `Suspense` (`LoadingFallback`) -> 127 `<Route>` declarations with `React.lazy`.
- `src/pages/` (**35 files**): `public/` (22 files), `interns-os/` (12 files), `admin/` (1 file).
- `src/components/` (**24 files**): `ai/` (2), `common/` (7), `interns-os/` (5), `public/` (10).
- `src/services/` (**15 files**): 10 top-level (`apiClient`, `aiProvider`, `authRouting`, `authSessionService`, `databaseService`, `internsOSDashboardMetrics`, `internsRagService`, `publicRagService`, `searchService`) + 5 under `src/services/ai/` (`ragEngine` + 4 agent modules under `agents/`).
- `src/context/` (1 file: `ThemeContext.tsx`), `src/hooks/` (1 file: `usePageTitle.ts`), `src/tokens/` (1 file), `src/types/` (1 file), `src/utils/` (1 file), `src/data/` (1 file).
- `src/test/` (**17 frontend test files**) + `server/*.test.ts` (**3 server test files**).

### 4.2 State Management
- **Local UI State:** React `useState` / `useEffect` / `useMemo` inside page and component modules.
- **Theme State:** `ThemeContext` (`src/context/ThemeContext.tsx`), persisted under `localStorage` key `uptoskills-theme` (default `'dark'`).
- **Demo/Offline Relational Store:** `databaseService` (`db` singleton) backed by `localStorage` keys (`uptoskills_db_users`, `uptoskills_db_tasks`, `uptoskills_db_requests`, `uptoskills_db_competitions`, `uptoskills_db_knowledge`, `uptoskills_db_active_session`, `uptoskills_logged_out`).
- **Auth Session State:** Read synchronously via `db.getActiveSession()` / `authSessionService.getSession()`. No global React auth context or query cache library (React Query/SWR) is used.
- **Chat State:** Local component `useState` arrays inside `PublicAIAssistant`, `InternsOSAIAssistant`, and `InternsAssistantPage` (not persisted across page reloads).

---

## 5. Technology Stack (Verified from `package.json`)

| Concern | Package / Tool | Declared Version | Usage |
|---|---|---|---|
| UI Library | `react`, `react-dom` | `^18.3.1` | SPA rendering & `React.lazy` code splitting |
| Language | `typescript` | `^5.6.3` | Strict TypeScript (`strict: true`) |
| Build Tool | `vite`, `@vitejs/plugin-react` | `^6.0.1` / `^4.3.4` | Bundling, dev server, `/api` proxy |
| Routing | `react-router-dom` | `^6.28.0` | `BrowserRouter`, `Routes`, `Route`, `Navigate` |
| Styling | `tailwindcss`, `postcss`, `autoprefixer` | `^3.4.16` / `^8.4.49` / `^10.4.20` | Utility-first styling (`darkMode: 'class'`) |
| Icons | `lucide-react` | `^0.468.0` | UI iconography |
| Class Utilities | `clsx`, `tailwind-merge` | `^2.1.1` / `^2.5.5` | Available utility helpers |
| Test Runner | `vitest` | `^2.1.8` | 21 test suites / 165 tests (`environment: 'node'`; 18 `src/test/` + 3 `server/` suites in the complete repo) |
| Server / Tooling (Repo) | `pg`, `@types/pg`, `tsx`, `@types/node`, `@rollup/wasm-node` | `^8.23.1`, `^4.23.15`, `^26.6.6`, `^4.68.8` | Optional local Node API & build tooling |

---

## 6. Complete Route Inventory (127 `<Route>` Declarations in `src/App.tsx`)

> Note: Earlier `docs/m0/` reports listed 73 or 126 routes. Exact inspection of `src/App.tsx` confirms **127 `<Route>` declarations**: **63** top-level public/auth/dynamic routes + **1** `/interns-os` layout parent + **48** nested routes under `/interns-os` (1 `index` + 47 paths) + **14** top-level protected/alias/unknown routes + **1** global `*` catch-all = **127**.

### 6.1 Top-Level Public, Dynamic & Auth Routes (63)
- **Core Public (10):** `/`, `/forcorporate`, `/forcollege`, `/homejobs`, `/jobflow`, `/intern-with-uptoskills`, `/job-fairs`, `/partner-with-us`, `/refer-and-earn`, `/campus-ambassador`
- **Leagues Ecosystem (9):** `/leagues`, `/leagues/all`, `/leagues/hall-of-fame`, `/leagues/how-it-works`, `/leagues/claim`, `/leagues/pro-rewards`, `/leagues/community`, `/leagues/:leagueId/view`, `/leagues/:leagueId`
- **Subscription & Arena (7):** `/subscription`, `/arena`, `/arena/topics`, `/arena/topics/:slug`, `/arena/leetcode-alternative`, `/arena/:slug`, `/arena/problem/:slug`
- **Events & Competitions (6):** `/events`, `/events/community`, `/events/:id`, `/hackathons`, `/startupthon`, `/thrill`
- **AI Career Tools (3):** `/ai-interview`, `/ai-assessment`, `/ai-resume-builder`
- **Corporate & Campus (4):** `/campus-collaboration`, `/hire-better`, `/college-services`, `/awards`
- **Help & Support (6):** `/help`, `/help/search`, `/help/guides`, `/help/faqs`, `/help/category/:id`, `/support`
- **Editorial & Feeds (5):** `/blog`, `/blog/:slug`, `/blog-shorts`, `/blog-shorts/:id`, `/rss`
- **Legal Policies (4):** `/privacy-policy`, `/terms`, `/shipping-policy`, `/cancellation-refunds`
- **Verification & Dynamic Previews (4):** `/verify`, `/verify/certificate/:token`, `/jobdetail/:jobId`, `/profile/:slug` (`NotFoundPage isUnknownProtected`)
- **Public Auth & Recovery (5):** `/login`, `/register`, `/forgot-password`, `/reset-password`, `/verify-email`

### 6.2 Interns OS Route Tree (1 Parent + 48 Nested = 49)
- **Parent Layout Route (1):** `/interns-os` (`InternsOSAccessRoute` -> `ProtectedRoute requiredRole="intern"` except `/interns-os/forgot-password`, `/interns-os/reset-password`, `/interns-os/verify-email`)
- **Index Redirect (1):** `index` -> `/interns-os/dashboard`
- **Core Intern Workspace (11):** `dashboard`, `tasks`, `attendance`, `ratings`, `certificates`, `my-certificates` (redirect), `team`, `notices`, `notices/public` (redirect), `profile`, `assistant`
- **Extended Workspace (11):** `meetings`, `requests`, `notifications`, `social`, `social/:tab`, `knowledge`, `discussions`, `suggestions`, `news`, `interview`, `opportunities`
- **Public Content Redirect Aliases (8):** `communities` -> `/leagues/community`, `leagues` -> `/leagues`, `league` -> `/leagues`, `events` -> `/events`, `media` -> `/blog`, `privacy` -> `/privacy-policy`, `terms` -> `/terms`, `contact` -> `/support`
- **Interns OS Auth & Error (7):** `login` -> `/login`, `register` -> `/register`, `auth/login` -> `/login`, `forgot-password`, `reset-password`, `verify-email`, `client-error`
- **Staff / Admin Protected Boundary Shells (10):** `intern-data` (`IOS-25`), `smart-import` (`IOS-26`), `registrations` (`IOS-34`), `email-integration` (`IOS-35`), `email-categories` (`IOS-36`), `sessions` (`IOS-37`), `hr-management` (`IOS-40`), `senior-tl/portal` (`IOS-41`), `auth/impersonation/redeem` (`IOS-43`), `feature-flags` (`IOS-44`)

### 6.3 Top-Level Protected, Aliases & Catch-All (14 + 1 = 15)
- **Protected User & Admin Routes (5):** `/dashboard`, `/assistant`, `/my-competitions`, `/competitions` (`ProtectedRoute`), `/admin/knowledge-base` (`ProtectedRoute requiredRole="admin"`)
- **Convenience Redirects to Interns OS (5):** `/my-internships` -> `/interns-os/tasks`, `/profile` -> `/interns-os/profile`, `/meetings` -> `/interns-os/meetings`, `/requests` -> `/interns-os/requests`, `/notifications` -> `/interns-os/notifications`
- **Unknown/Protected Placeholder Boundaries (4):** `/admin`, `/recruiter`, `/messages`, `/linkedin-callback` (`NotFoundPage isUnknownProtected`)
- **Global 404 Catch-All (1):** `*` (`NotFoundPage`)

---

## 7. Module Inventory

| Module | Primary Files | Implementation Reality | Status |
|---|---|---|---|
| **App Shell & Routing** | `src/App.tsx`, `src/utils/pageTitles.ts`, `src/hooks/usePageTitle.ts` | 127 lazy-loaded routes + `RouteTitleSync` | **IV** |
| **Public Site & Simulators** | `src/pages/public/*`, `src/components/public/*` | Static catalog data (`SAMPLE_JOBS`, `SAMPLE_LEAGUES`, etc.) + interactive quiz/interview/resume simulators | **IV (UI) / MD (Data)** |
| **Auth UI & Session Adapter** | `src/pages/public/AuthPages.tsx`, `src/components/common/ProtectedRoute.tsx`, `src/services/authRouting.ts`, `src/services/databaseService.ts` | Register/Login/Logout, password visibility toggle, Forgot Password link, 7-day `localStorage` session | **IV (UI) / BD (Server Auth)** |
| **Candidate Dashboard** | `src/pages/public/UserDashboardPage.tsx` | 3-column dashboard, registered competition filters (`Hackathon`/`CTF`/`Coding`/`Design`), quick actions, assistant links | **IV (UI) / MD (Data)** |
| **Interns OS Core** | `InternsDashboardPage`, `InternsTasksPage`, `InternsAttendancePage`, `InternsRatingsPage`, `InternsProfilePage`, `InternsCertificatesPage` | Task loading/proof modal, leave modal, task rating summary, local profile updates, honest empty states for attendance/certificates | **IV (UI) / BD (Live Cohort Data)** |
| **Interns OS Extensions** | `InternsOSAdditionalPages.tsx`, `InternsTeamPage.tsx`, `InternsNoticesPage.tsx` | Meetings, requests (local state), notifications (mark read), social (tab filter + like toggle), discussions (ask question), knowledge, suggestions, news, interview, opportunities, 10 staff shells | **MD / INV** |
| **Dual AI Assistants** | `PublicAIAssistant.tsx`, `PublicAssistantPage.tsx`, `InternsOSAIAssistant.tsx`, `InternsAssistantPage.tsx` | Floating & full-page chat UIs calling `publicRagService.queryAsync` / `internsRagService.queryAsync` | **IV (UI & Local) / BD (Live LLM)** |
| **RAG Engine & Admin KB** | `src/services/ai/ragEngine.ts`, `src/services/ai/agents/*`, `src/pages/admin/AdminKnowledgeBasePage.tsx` | Lexical 256-dim `local-hash-v1` + BM25, 25 built-in chunks, text ingestion, re-index, query tester; DB telemetry tab is static | **IV (Prototype) / NI (PDF Upload)** |
| **API & Search Services** | `src/services/apiClient.ts`, `src/services/aiProvider.ts`, `src/services/searchService.ts` | `/api/*` HTTP calls with 404/network fallback to `db`; optional DuckDuckGo instant-answer fetch | **IV (Adapter) / BD (Server)** |

---

## 8. Functional Requirements

> **Status Legend (Section 19):** **IV** = Implemented and Verified · **INV** = Implemented, Not Independently Verified · **MD** = Mock/Demo · **BD** = Backend-Dependent · **OOS** = Outside Frontend Scope · **NI** = Not Implemented.

### 8.1 Architecture & Routing
| ID | Requirement | Priority | Status | Verification Evidence |
|---|---|---|---|---|
| FE-ARCH-001 | SPA built with React 18, TypeScript, and Vite | High | **IV** | `package.json`, `npm run build` exits 0 |
| FE-ARCH-002 | All page modules lazy-loaded inside a single `Suspense` boundary | High | **IV** | `src/App.tsx`, `code-splitting-and-theme.test.ts` |
| FE-ARCH-003 | `document.title` synchronized on SPA navigation | Medium | **IV** | `RouteTitleSync`, `pageTitles.ts`, `page-titles.test.ts` |
| FE-ARCH-004 | Theme preference persisted in `localStorage` (`uptoskills-theme`) | Medium | **IV** | `ThemeContext.tsx`, browser theme-toggle check |
| FE-ARCH-005 | Visual light-mode color palette across pages/components | Low | **NI** | `ThemeContext` sets `html.light`/`data-theme="light"`, but Tailwind classes remain dark-first |
| FE-ROUTE-001 | All 127 routes declared in `src/App.tsx` resolve to views or redirects | High | **IV** | `all-routes-coverage.test.ts`, `internops-routes-audit.test.ts` |
| FE-ROUTE-002 | Protected routes redirect unauthenticated visitors to `/login` with return path | High | **IV** | `ProtectedRoute.tsx`, `auth-flow.test.ts`, browser guard test |
| FE-ROUTE-003 | Role-based route gating (`intern`, `admin`) | High | **IV** | `isSessionAuthorized` in `ProtectedRoute.tsx` |
| FE-ROUTE-004 | Deep-link SPA rewrite on static hosting | Medium | **BD** | `vercel.json` rewrite `/(.*)` -> `/index.html`; verified in local SPA preview |
| FE-ROUTE-005 | Unknown routes render `NotFoundPage` | Medium | **IV** | `*` route + browser `/does-not-exist-404` check |

### 8.2 Authentication & Authorization UX
| ID | Requirement | Priority | Status | Verification Evidence |
|---|---|---|---|---|
| FE-AUTH-001 | Login form with email, password, show/hide toggle, Forgot Password link, loading/error/success states | High | **IV** | `LoginPage` (`AuthPages.tsx`), browser login flow |
| FE-AUTH-002 | Registration form with Candidate/Intern role selector, email/password validation, show/hide toggle | High | **IV** | `RegisterPage` (`AuthPages.tsx`), browser register flow |
| FE-AUTH-003 | Post-login redirect with open-redirect protection (rejecting `//` and `\`) | High | **IV** | `authRouting.ts`, `auth-flow.test.ts` |
| FE-AUTH-004 | Logout revokes client session and prevents ghost session restoration | High | **IV** | `apiClient.logout()`, `db.logout()`, browser logout check |
| FE-AUTH-005 | Client session expiry check (7-day `expiresAt`) | Medium | **IV** | `db.isValidSession` in `databaseService.ts` |
| FE-AUTH-006 | Forgot Password, Reset Password (with mismatch/length validation), and Verify Email UI screens | Low | **MD** | `InternsOSAdditionalPages.tsx`; no email delivery (**OOS**) |
| FE-AUTHZ-001 | Frontend route guards documented explicitly as UX-only (not real security) | High | **IV** | Section 10 of this SRS; server enforces API authorization |

### 8.3 AI Assistants & RAG Frontend
| ID | Requirement | Priority | Status | Verification Evidence |
|---|---|---|---|---|
| FE-AI-001 | Public AI Assistant widget (`PublicAIAssistant`) and dedicated page (`/assistant`) | High | **IV** | `PublicAIAssistant.tsx`, `PublicAssistantPage.tsx`, browser E2E |
| FE-AI-002 | Interns OS AI Assistant widget (`InternsOSAIAssistant`) and page (`/interns-os/assistant`) both use `internsRagService.queryAsync` with local fallback | High | **IV** | `InternsOSAIAssistant.tsx`, `InternsAssistantPage.tsx`, browser E2E |
| FE-AI-003 | No LLM provider API keys or `import.meta.env` secrets in browser code | High | **IV** | `aiProvider.ts`, `ai-security-boundary.test.ts` |
| FE-AI-004 | Provider status displayed truthfully (`Server AI` vs `Local Grounded Engine`) via `/api/ai/status` | Medium | **IV / BD** | `aiProvider.ts` (5s timeout, 30s cache) |
| FE-AI-005 | Chat gateway call enforces 40s timeout, message slice (4000 chars), history cap (10), and bearer auth for `interns_os` | High | **IV** | `aiProvider.ts` |
| FE-RAG-001 | Audience isolation (`public` vs `interns_os` vs `admin`) enforced in `ragEngine.hybridSearch` | High | **IV** | `ragEngine.ts`, `rag-separation.test.ts`, `rag-chunking-and-permissions.test.ts` |
| FE-RAG-002 | Citations rendered from retrieved chunks with title, section, excerpt, and verification URLs | High | **IV** | `PublicAIAssistant.tsx`, `InternsOSAIAssistant.tsx`, `InternsAssistantPage.tsx` |
| FE-RAG-003 | Prompt-injection & confidential-query blocking with security badge | High | **IV** | `kdOrchestrator.ts`, `interactive-workflows.test.ts` |
| FE-RAG-004 | Admin Knowledge Base: browse/filter chunks, ingest text, re-index, run RAG+agent query tests | Medium | **IV** | `AdminKnowledgeBasePage.tsx` |
| FE-RAG-005 | Admin PDF / binary file upload UI | High | **NI** | Textarea-only ingestion; PDF parsing is **OOS** |
| FE-RAG-006 | User helpful/not-helpful answer feedback UI | Low | **NI** | No feedback capture controls in assistant chat |

### 8.4 Dashboards, Interns OS & Forms
| ID | Requirement | Priority | Status | Verification Evidence |
|---|---|---|---|---|
| FE-DASH-001 | Candidate dashboard with competition search, type/mode filters, registration toggle, and portal shortcuts | High | **IV** | `UserDashboardPage.tsx` (type values `Hackathon`/`CTF`/`Coding`/`Design`) |
| FE-DASH-002 | Interns OS dashboard displaying active tasks, rating summary, quick actions, and honest empty attendance/rating states | High | **IV** | `InternsDashboardPage.tsx`, `interns-os-dashboard.test.ts`, browser check |
| FE-DASH-003 | Interns OS Tasks page with status filters and `ProofSubmissionModal` (state resets cleanly per task) | High | **IV** | `InternsTasksPage.tsx`, `ProofSubmissionModal.tsx` |
| FE-DASH-004 | Interns OS Attendance page with Leave Request modal (resets fields on close/submit) | Medium | **IV** | `InternsAttendancePage.tsx` |
| FE-DASH-005 | Interns OS Ratings & Profile pages backed by task ratings and `db.updateUserProfile` | Medium | **IV / MD** | `InternsRatingsPage.tsx`, `InternsProfilePage.tsx` |
| FE-DASH-006 | Interns OS Notifications ("Mark All as Read"), Discussions ("Ask Question"), Social (like toggle), Team (standup/discussion links) | Medium | **MD** | `InternsOSAdditionalPages.tsx`, `InternsTeamPage.tsx`, browser checks |
| FE-DASH-007 | Interns OS Meetings, Requests (local state), Certificates (empty state), Knowledge, Suggestions, News, Interview, Opportunities | Low | **MD / INV** | `InternsOSAdditionalPages.tsx`, `InternsCertificatesPage.tsx` |
| FE-FORM-001 | Public Jobs page reads `?search=` and `?cat=` URL query parameters | Medium | **IV** | `HomeJobsPage.tsx`, browser `/homejobs?search=Python` check |

---

## 9. Non-Functional Requirements

| Category | Requirement / Observed Characteristic | Status | Verification Basis |
|---|---|---|---|
| **Performance** | Route-level `React.lazy` splitting plus a `react-vendor` manual chunk: entry `50.43 kB` (`13.29 kB` gzip) + vendor `165.61 kB` (`54.19 kB` gzip), 113 files in `dist/assets/`; static `/assets/*` cached `max-age=31536000, immutable` | **IV (Bundle) / INV (Runtime CWV)** | `npm run build` output, `vercel.json`; no Lighthouse run |
| **Responsiveness** | Zero horizontal overflow across 5 standard viewports (`1440×900`, `1024×768`, `768×1024`, `390×844`, `360×800`) on 13 sampled routes (45 checks); 4 additional desktop flow routes inspected live | **IV (Sampled) / INV (Remaining Routes)** | Headless Chromium verification (45 route-viewport checks, 0 overflows) |
| **Security** | Zero `dangerouslySetInnerHTML`, zero browser API keys, safe external links (`rel="noopener noreferrer"` / `noreferrer`), strict open-redirect validation, encoded dynamic route parameters, strict CSP (`script-src 'self'`), HSTS, Referrer-Policy, Permissions-Policy, `nosniff`, and `frame-ancestors 'none'` | **IV (Frontend)** | Static scans, `frontend-hardening.test.ts`, `ai-security-boundary.test.ts`, CSP-accurate browser smoke test |
| **Accessibility** | Semantic landmarks, keyboard skip link to `main`, focus-trapped `role="dialog"` modal with Escape close and focus restore, native buttons/inputs, `getButtonClasses` link styling (0 `<Link><Button>` or `<a><Button>` interactive nestings), `htmlFor`/`id` bindings, `aria-label`/`aria-expanded`, `role="alert"` | **INV (No Automated WCAG Run)** | Source inspection + Chromium keyboard/modal smoke test; no automated `axe-core` or screen-reader certification |
| **Maintainability** | Zero TypeScript errors under strict checks; frontend-only `npm run build` and full-repo `npm run build:full` are separate commands | **IV** | `npm run typecheck`, `npm run build`, `npm run build:full` |
| **Reliability** | Graceful fallback from unmounted `/api/*` (network error or JSON 404 in the static deployment) to `databaseService` and `ragEngine`, while preserving genuine backend JSON errors (`errData.error`) on auth endpoints; top-level error boundary prevents blank-page render failures | **IV** | `apiClient.ts`, `AppErrorBoundary.tsx`, `0` `pageErrors` in browser suite |

---

## 10. Authentication and Security

### 10.1 Frontend Controls Implemented (IV)
- **No Secrets in Client Bundle:** Verified by `src/test/frontend-hardening.test.ts` and `src/test/ai-security-boundary.test.ts` — zero provider API keys, zero direct provider URLs, and zero `import.meta.env` usage in `src/`.
- **XSS Prevention:** Zero occurrences of `dangerouslySetInnerHTML`, `eval()`, or `innerHTML` across `src/`. Assistant responses render via a custom React line/inline markdown parser.
- **External Link Safety:** All `target="_blank"` anchors use `rel="noopener noreferrer"` or `rel="noreferrer"`.
- **Open-Redirect Hardening:** `getPostLoginDestination` rejects `//`, backslashes, control characters, non-`/` paths, and malformed `search`/`hash` fragments; browser dynamic route parameters are `encodeURIComponent`-encoded before navigation.
- **Security Headers:** `vercel.json` sends `Content-Security-Policy` with `default-src 'self'`, `script-src 'self'`, `object-src 'none'`, and `frame-ancestors 'none'`; `Strict-Transport-Security`; `Referrer-Policy: strict-origin-when-cross-origin`; `Permissions-Policy` disabling camera, microphone, geolocation, payment, and USB; `X-Content-Type-Options: nosniff`; and `X-Frame-Options: DENY`. Vite `modulePreload.polyfill` is disabled so the built `index.html` contains no inline script.
- **Accessible Dialog and Landmarks:** Shared `Modal` sets `role="dialog"`, `aria-modal="true"`, labelled heading, initial focus, Tab/Shift+Tab focus trap, Escape close, body-scroll lock, and focus restore. `SkipLink` targets the page `main` element and is included in public and Interns OS layouts.
- **Render Resilience:** `AppErrorBoundary` wraps the application root and shows a local-only fallback instead of a blank page; it does not transmit error details.
- **Cookie-Compatible API Calls:** `apiClient` and `aiProvider` send `credentials: 'include'` so a future HttpOnly cookie session can work without a client rewrite; the health probe uses `cache: 'no-store'`.
- **UX Guards:** `ProtectedRoute` redirects unauthenticated users to `/login` and enforces `role === requiredRole || role === 'admin'` before mounting protected views.

### 10.2 Security Boundaries & Limitations (BD / OOS / MD)
- **Frontend guards are UX only.** Real authorization must always be enforced by the backend (`server/index.ts` or production API).
- **Token Storage (`MD`):** Session tokens are stored in `localStorage` (`uptoskills_db_active_session`), which is readable by same-origin scripts. Production hardening should evaluate HttpOnly, `Secure`, `SameSite` cookies with CSRF protection; the frontend is already configured to send cookies, but the backend must issue and validate them.
- **Offline Demo Hash (`MD`):** `databaseService.hashPassword` is a deterministic 32-bit integer hash for offline prototype convenience only; real server auth uses salted `scrypt` (`server/security.ts`).
- **CSP Origin Coupling (`BD`):** The static `connect-src` allows `'self'` and `https://api.duckduckgo.com`. If the TL deploys the API on a different origin, `vercel.json` must add that origin to `connect-src`.
- **Dependency Advisories:** `npm audit --omit=dev` reports 2 moderate advisories in `react-router`/`react-router-dom` (`6.30.6`; the available fix is a breaking v7 upgrade). Dev-only advisories exist in Vitest 2.x, tinypool, and esbuild; they are not shipped in the production bundle. No forced major upgrade was applied.

---

## 11. AI Assistant and RAG Frontend

| Capability | Public Assistant | Interns OS Assistant | Classification |
|---|---|---|---|
| Entry Points | Floating `PublicAIAssistant`, `/assistant` | Floating `InternsOSAIAssistant`, `/interns-os/assistant` | **IV** |
| Server Gateway Call | `POST /api/ai/chat` (`assistant: 'public'`) | `POST /api/ai/chat` with `Bearer` token (`assistant: 'interns_os'`) | **BD** |
| Local Grounded Fallback | `kdOrchestrator` + `public` & `shared` chunks | `kdOrchestrator` + `interns_os` & `shared` chunks | **IV** |
| Retrieval Algorithm | Lexical hybrid BM25 + 256-dim cosine (`local-hash-v1`) | Lexical hybrid BM25 + 256-dim cosine (`local-hash-v1`) | **IV (Lexical Prototype)** |
| Built-in Knowledge Corpus | 10 `PUBLIC_RAG_DOCUMENTS` + 3 `shared` master docs (13 chunks) | 7 `INTERNS_OS_RAG_DOCUMENTS` + 5 `interns_os` + 3 `shared` master docs (15 chunks) | **IV** |
| Citations & Source Links | Title, section, excerpt, `Verify` link | Title, section, excerpt, `Link` / `Source` link | **IV** |
| File / PDF Upload | None | None (Admin KB supports text-only ingestion) | **NI / OOS** |
| Model Selector / Feedback UI | Server chooses model; no user model picker or thumbs up/down | Server chooses model; no user model picker or thumbs up/down | **NI** |

> **Important Honesty Note:** Retrieval is deterministic lexical hashing (`local-hash-v1`), not neural embeddings or a vector database. When `/api/ai/chat` is deployed, the API currently accepts client-supplied `evidence` excerpts; production deployment requires server-side retrieval or signed evidence payloads.

---

## 12. API and Integration Requirements

### 12.1 Frontend API Endpoints Referenced in Source
- `src/services/apiClient.ts`:
  - `GET /api/health`
  - `POST /api/auth/register`
  - `POST /api/auth/login`
  - `POST /api/auth/logout` (with `Bearer` token)
  - `GET /api/tasks` (with `Bearer` token)
  - `POST /api/tasks/:id/proof` (with `Bearer` token)
- `src/services/aiProvider.ts`:
  - `GET /api/ai/status` (5s timeout, 30s cache)
  - `POST /api/ai/chat` (40s timeout, optional `Bearer` token for `interns_os`)
- `src/services/searchService.ts`:
  - `GET https://api.duckduckgo.com/?q=...&format=json&no_html=1&skip_disambig=1` (2.5s timeout, optional external enrichment with static DuckDuckGo/Google search link fallback)

### 12.2 Backend Endpoints Present in `server/index.ts` (Reference Only)
`GET /api/health`, `GET /api/status`, `GET /api/ai/status`, `GET /api/ai/providers`, `POST /api/ai/chat`, `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me` (not currently called by frontend), `POST /api/auth/logout`, `GET /api/tasks`, `POST /api/tasks/:id/proof`.

---

## 13. UI/UX, Responsive Design & Accessibility

### 13.1 UI/UX Design Language
- Dark-first theme (`#111827` canvas, `#1f2937` surface cards, `#080808` Interns OS shell, `#2563eb` primary blue, `#f97316` accent orange, `#2dd4bf` teal, Plus Jakarta Sans typography).
- Fixed `PublicHeader` (`65px`) and sticky `InternsOSHeader` (`72px`); subpage `<main>` top padding updated (`pt-24` / `pt-[65px]`) to prevent fixed-header overlap.

### 13.2 Responsive Verification
- Verified in headless Chromium against built `dist/` (`45` route-viewport checks total, **0 horizontal overflows**, **0 broken images**):
  - `3` key routes (`/`, `/intern-with-uptoskills`, `/login`) across all `5` viewports (`1440×900`, `1024×768`, `768×1024`, `390×844`, `360×800`) = **15 checks**.
  - `9` additional public/auth routes (`/homejobs?search=Python`, `/job-fairs`, `/arena/topics`, `/verify/certificate/CERT-2026-ML902`, `/register`, `/forgot-password`, `/help/faqs`, `/leagues`, `/does-not-exist-404`) across `3` viewports (`1440×900`, `768×1024`, `360×800`) = **27 checks**.
  - `1` authenticated Interns OS route (`/interns-os/dashboard`) across `3` viewports (`1440×900`, `768×1024`, `360×800`) = **3 checks**.
- `4` additional Interns OS routes (`/interns-os/assistant`, `/interns-os/notifications`, `/interns-os/discussions`, `/interns-os/intern-data`) were inspected live at desktop (`1440×900`) during the E2E flow suite (**17 distinct routes rendered in Chromium**).
- The remaining `~110` routes in `src/App.tsx` were verified statically/source-level via `all-routes-coverage.test.ts` and `internops-routes-audit.test.ts`, not individually rendered in this Chromium pass.

### 13.3 Accessibility Status
- Implemented: native `<button>`/`<a>`/`<input>` controls, `getButtonClasses` link styling (resolving all 21 prior `<Link><Button>` / `<a><Button>` interactive nestings across `HomePage.tsx`, `NotFoundPage.tsx`, `ArenaSubPages.tsx`, `LeaguesSubPages.tsx`, `InternsOSAdditionalPages.tsx`, and `InternshipsPage.tsx` -> **0 remaining**), `htmlFor`/`id` label bindings on Auth & Discussions forms, `aria-label` on icon buttons, `aria-expanded` on collapsible/dropdown triggers, `role="alert"` on error banners, keyboard skip link to `main`, and a `role="dialog"` modal with `aria-modal`, labelled heading, initial focus, focus trap, Escape close, scroll lock, and focus restore.
- Known Gaps: no `prefers-reduced-motion` media rules and no automated `axe-core` or screen-reader WCAG audit. The skip link and modal focus lifecycle are browser-verified, not WCAG-certified.

---

## 14. Testing and Verification Evidence

| Check | Command / Tool | Result | Scope & Conditions |
|---|---|---|---|
| Strict TypeScript + Unused Check | `npx tsc --noEmit --noUnusedLocals --noUnusedParameters` | **PASS (0 errors)** | All `src/` TypeScript & TSX files |
| Automated Test Suite | `npm test` (Vitest v2.1.9) | **PASS (21 files, 165/165 tests)** | Node environment (18 `src/test/` suites + 3 `server/` suites); 0 skipped/weakened tests |
| Production Build (Frontend) | `npm run build` (`tsc --noEmit && vite build`) | **PASS (0 errors)** | 113 `dist/assets/` files; entry `50.43 kB` (gzip `13.29 kB`) + `react-vendor` `165.61 kB` (gzip `54.19 kB`), CSS `71.17 kB`; no inline script in `dist/index.html` |
| Production Build (Full Repo) | `npm run build:full` (frontend + `tsconfig.server.json`) | **PASS (0 errors)** | Server TypeScript included; used for complete-repo verification only |
| Headless Browser E2E & Viewports | Playwright/Chromium against built `dist/` | **PASS (45/45 viewport checks, 10/10 flows previously; final smoke PASS)** | 13 routes across 5/3 viewports + 4 desktop flow routes (`0` overflows, `0` console errors, `0` page errors, `0` broken images). Final post-hardening smoke: homepage, skip link focus, modal focus trap/Escape/focus restore, and CSP-accurate server with `/api/*` 404; `0` console errors. Remaining ~110 routes source-verified only |
| Security Scan | Static grep + `frontend-hardening.test.ts` + `ai-security-boundary.test.ts` + `npm audit` | **PASS (0 XSS/key leaks; CSP validated)** | 2 moderate production advisories (`react-router` / `react-router-dom` 6.30.6, breaking v7 fix available); dev-only Vitest/tinypool/esbuild advisories |

---

## 15. Known Issues and Limitations

1. **Static Deployment Has No Backend (`BD`):** `vercel.json` serves the SPA and returns a real `404` for `/api/*`; the API requires deploying `server/` separately or as serverless functions. The frontend falls back to local demo data and the local RAG engine when the API is absent.
2. **Demo Auth & LocalStorage Tokens (`MD`):** Client-side `databaseService` fallback uses a 32-bit toy hash and stores bearer tokens in `localStorage`. On unauthenticated JSON errors (`401`/`403`/`500` with JSON `errData.error`) during `/api/auth/login` or `/api/auth/register`, `apiClient` returns `{ success: false, error: errData.error }` rather than falling back; on `getTasksForCurrentUser` / `submitTaskProofForCurrentUser`, non-OK or network responses fall back cleanly to account-scoped `databaseService`.
3. **Lexical RAG Prototype (`IV` / `OOS`):** `local-hash-v1` is lexical, not semantic vector search; server `/api/ai/chat` trusts client-supplied evidence excerpts until server-side retrieval is wired.
4. **No PDF Upload / Feedback UI (`NI`):** Admin KB accepts pasted text only; assistants lack helpful/not-helpful feedback controls.
5. **Static/Mock Interns OS Screens (`MD` / `INV`):** `meetings`, `requests` (in-memory only), `certificates` (empty state), `team`, `notices`, `knowledge`, `news`, `interview`, `opportunities`, and 10 staff-restricted shells (`InternsStaffRestrictedPage`) are static/mocked.
6. **Admin KB Telemetry Tab (`MD`):** Tab 4 ("Database Entities") displays static PostgreSQL status strings rather than querying `apiClient.checkHealth()`.
7. **Theme Toggle Palette (`NI`):** Toggling Light Mode updates `<html data-theme="light">` and `localStorage`, but components use hardcoded dark Tailwind classes.
8. **Remaining Accessibility Tooling (`INV`):** Nested interactive `<Link><Button>`/`<a><Button>` pairs are resolved (0 remaining); keyboard skip link and modal focus management are implemented and browser-verified. `prefers-reduced-motion` support and automated `axe-core` / Lighthouse WCAG certification remain unexecuted.
9. **Historical M0 Doc Drift:** Older `docs/m0/` files cite 73 routes and 12+10 RAG docs; authoritative `src/App.tsx` has **127 `<Route>` declarations** and `src/data/mockData.ts` + `ragEngine.ts` have **25 built-in documents** (10 public + 7 interns_os + 8 master).
10. **CSP API-Origin Coupling (`BD`):** The strict CSP allows `connect-src 'self' https://api.duckduckgo.com`. A separately hosted API must be added to `connect-src` in `vercel.json`, or browser requests will be blocked.
11. **Dependency Advisories (`INV`):** Two moderate production advisories remain in `react-router`/`react-router-dom` 6.30.6; the published fix is a breaking v7 upgrade and was not applied without TL approval. Dev-only advisories in Vitest 2.x/tinypool/esbuild do not ship in the production bundle.

---

## 16. Traceability to Original TL SRS v1.0

| TL SRS ID | TL Requirement | Frontend Req ID | Status | Notes |
|---|---|---|---|---|
| FR-01 | Chat interface | FE-AI-001, FE-AI-002 | **IV** | Public widget/page + Interns OS widget/page |
| FR-02 | Non-empty, size-limited questions | FE-AI-005 | **IV** | Empty submit disabled; 4000-char slice in `aiProvider` |
| FR-03 | Search approved indexed knowledge | FE-RAG-001 | **IV (Prototype)** | Lexical `local-hash-v1` + BM25; no vector DB (**OOS**) |
| FR-04 | Grounded answers without fabricated facts | FE-RAG-003 | **IV** | Interns OS blocks ungrounded LLM calls; public general QA marked `grounded: false` |
| FR-05 | Show source document & section | FE-RAG-002 | **IV** | Citations rendered with section & source links |
| FR-06..FR-08 | UpToSkills, application & pre-onboarding knowledge | FE-RAG-001, FE-RAG-004 | **IV (Seeded) / BD** | 25 built-in docs; official approved corpus pending TL |
| FR-09, FR-10 | Admin PDF upload & extraction | FE-RAG-005 | **NI / OOS** | Text-only ingestion in `AdminKnowledgeBasePage` |
| FR-11 | Document lifecycle (deactivate/replace) | FE-RAG-004 | **INV / NI** | Add + re-index exist; deactivate/replace UI missing |
| FR-12 | Fallback when evidence inadequate | FE-RAG-003 | **IV** | Honest fallback + search links |
| FR-13..FR-15 | HR escalation workflow & review | FE-DASH-006 | **MD / OOS** | Static request modal in `InternsRequestsPage`; no HR backend |
| FR-16, FR-17 | Meeting booking & confirmation | FE-DASH-007 | **MD / OOS** | Static Google Meet cards only |
| FR-18 | Conversation context | FE-AI-005 | **IV** | Up to 10 messages passed in `aiProvider` |
| FR-19 | Answer feedback capture | FE-RAG-006 | **NI** | Not implemented |
| FR-20 | Audit/logging | — | **BD / OOS** | Server-owned |
| NFR-01..NFR-12 | Performance, security, usability, maintainability | Section 9 | **IV / INV / BD** | Bundle/tests/browser overflow verified; live SLA & WCAG **INV** |

---

## 17. Final Acceptance Criteria & TL Handover

### 17.1 Acceptance Criteria Status
1. `npx tsc --noEmit --noUnusedLocals --noUnusedParameters` passes with 0 errors — **PASS**.
2. `npm test` passes (21 files, 165/165 tests) — **PASS**.
3. `npm run build` (frontend-only) and `npm run build:full` (frontend + server TypeScript) both succeed — **PASS**.
4. Headless Chromium verification passes across 5 viewports and 10 interactive flows (0 overflows, 0 page errors, 0 broken images); final post-hardening smoke re-verifies skip link, modal focus/Escape/restore, and CSP with `/api/*` 404 — **PASS**.
5. Zero `dangerouslySetInnerHTML` and zero browser-exposed provider keys — **PASS**.
6. Known limitations & backend/TL decisions documented transparently — **PASS**.

### 17.2 Open Decisions for TL Ownership
1. **API Hosting Decision:** Choose Vercel Serverless Functions vs. separate Node container deployment for `server/index.ts` so `/api/*` is live in production; update CSP `connect-src` if the API origin differs.
2. **Auth Token Strategy:** Decide between HttpOnly `SameSite` cookies (+ CSRF) vs. current bearer token in `localStorage`, and decide when to disable client-only `databaseService` demo auth fallback. The frontend already sends `credentials: 'include'`.
3. **Production RAG & PDF Pipeline:** Approve server-side evidence retrieval/signing and PDF ingestion architecture.
4. **Security Headers & Dependencies:** Approve the CSP/HSTS/Permissions-Policy/Referrer-Policy configuration in `vercel.json` and schedule the `react-router-dom` v6 -> v7 upgrade.
5. **Corpus & Accessibility Sign-Off:** Provide official approved UpToSkills/Interns OS documents and confirm target WCAG/browser matrix; schedule an automated `axe-core`/Lighthouse run if required.

---

## 18. Git Repository Handover State

- **Branch / Commit:** `master` at `a4675d9` (`origin`: `https://github.com/kapildebbiswas97-creator/uptoskills-recreation.git`).
- **Working Tree (final check, 28 Nov 2026):** **69 modified tracked files + 15 untracked files**, intentionally **uncommitted**. No `git commit`, `git push`, `git reset`, `git clean`, branch deletion, or force-push was executed.
- **Complete Backup:** `C:\Users\SAMSUNG USER\AppData\Local\Temp\opencode\uptoskills-recreation-backup-20261128-132600` (2,120 files, 273.2 MB, includes `.git`, `src`, `server`). Pointer: `C:\Users\SAMSUNG USER\AppData\Local\Temp\opencode\uptoskills-last-backup.txt`.
- **Pre-existing uncommitted changes (`2026-11-27`):** backend/AI hardening (`server/*`, `tsconfig.server.json`, `.env.example`), AI adapter/RAG files, progress docs, `package.json`, `package-lock.json`, and `vite.config.ts`. These are preserved, not reverted.
- **Frontend audit and hardening (`2026-11-28`):** public/auth/Interns OS pages and components, `src/services/{apiClient,authRouting,aiProvider}.ts`, `src/main.tsx`, `src/index.css`, `index.html`, `vercel.json`, `vite.config.ts`, `package.json`, `.vercelignore`, and route/navigation/page-title tests.
- **New frontend files:** `src/components/common/AppErrorBoundary.tsx`, `src/components/common/SkipLink.tsx`, `src/test/frontend-hardening.test.ts`, `docs/Frontend_SRS.md`, `docs/FRONTEND_CLEANUP_REPORT.md`, and `docs/FRONTEND_VERIFICATION_REPORT.md`.
- **Not performed:** no commit, push, deployment, production credential use, or destructive deletion. All Git history is preserved.

---

## Appendix A — `localStorage` Keys
`uptoskills_db_users`, `uptoskills_db_tasks`, `uptoskills_db_requests`, `uptoskills_db_competitions`, `uptoskills_db_knowledge`, `uptoskills_db_active_session`, `uptoskills_logged_out`, `uptoskills-theme`. (Legacy `uptoskills_proto_session` is actively cleared on initialization.)
