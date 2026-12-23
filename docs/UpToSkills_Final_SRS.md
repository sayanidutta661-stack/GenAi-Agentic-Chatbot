# Software Requirements Specification (SRS)
# UpToSkills Platform, Interns OS & Dual AI Support Assistants

**Document Identifier:** `UTS-SRS-FINAL-2.0`  
**Version:** `2.0 (Implementation-Reconciled & Audit-Verified Handover Edition)`  
**Status:** `FINAL FOR TL REVIEW & CLAUDE EDITORIAL REFINEMENT`  
**Date:** 28 November 2026  
**Repository:** `https://github.com/kapildebbiswas97-creator/uptoskills-recreation`  
**Local Path:** `C:\Users\SAMSUNG USER\OneDrive\Documents\Default Project\uptoskills-recreation`  
**Read-Only Governance Baseline:** `C:\UpToSkills-V2` (Strict read-only; untouched)

---

## 1. Cover Page

| Metadata Field | Value |
|---|---|
| **Project Name** | UpToSkills Platform, Interns OS & Dual AI Support Assistants (`uptoskills-recreation`) |
| **Document Title** | Complete Final Software Requirements Specification (SRS) |
| **Document ID** | `UTS-SRS-FINAL-2.0` |
| **Current Version** | `2.0` |
| **Prepared Date** | 28 November 2026 |
| **Baseline Reference** | Original TL SRS v1.0 (`UpToSkills_AI_Support_Assistant_SRS_and_Team_Plan.docx`, 13 Nov 2026, referenced via `C:\UpToSkills-V2\audit\UpToSkills_Technical_Audit.md`) |
| **Audience** | Project Lead / Tech Lead (TL), Frontend/Backend/AI Engineering Leads, QA Lead, Security Reviewer |
| **Git State at Publication** | Branch `master` @ `a4675d9` (Uncommitted working tree: `61` modified tracked files, `11` untracked entries; no auto-commit/push performed) |

---

## 2. Document Control and Revision History

### 2.1 Revision History

| Version | Date | Author / Role | Summary of Changes |
|---|---|---|---|
| `1.0` | 13 Nov 2026 | Project Lead / Original Authors | Original AI Support Assistant SRS & Team Plan (`UpToSkills_AI_Support_Assistant_SRS_and_Team_Plan.docx`; external binary absent from repo `E-17`, captured in `UpToSkills_Technical_Audit.md`). |
| `1.1` | 18 Nov 2026 | V2 Investigation Team | Read-only Gate 0 audit validation (`01`–`05` reports in `C:\UpToSkills-V2`), identifying D-01–D-14 and ND-01–ND-14 decisions. |
| `1.5` | 21–27 Nov 2026 | Prototype & Hardening Passes | M0 evidence consolidation, 127 React/TSX routes, Node API server + PostgreSQL schema, `scrypt` auth, server AI gateway, `local-hash-v1` RAG hardening (`SECURITY-AI-RAG-HARDENING-2026-11-27.md`). |
| `1.9` | 28 Nov 2026 | Frontend Audit & Reconciliation | `docs/Frontend_SRS.md` (`FE-SRS-001` v2.0), strict TS cleanup, interactive bug fixes, removal of all 21 nested `<Link><Button>` / `<a><Button>` interactive pairs, Playwright Chrome check (`45/45` viewports, `10/10` flows). |
| **`2.0`** | **28 Nov 2026** | **Principal Architecture & QA Handover** | **Unified full-system SRS covering Frontend (React/TS/Vite), Backend (Node HTTP + PostgreSQL/memory fallback), AI Gateway/RAG, Original Baseline Traceability, Team Breakdown, and Verified Evidence.** |

### 2.2 Verification & Status Taxonomy Used Throughout This SRS

Every requirement in Sections 10, 11, 22, and 23 carries one strict status label derived directly from source code and observed test/browser outputs:

| Code | Label | Definition |
|---|---|---|
| **IV** | Implemented and Verified | Implemented in repository code and directly confirmed by automated Vitest tests, strict TypeScript build, Node HTTP tests, or headless Chromium execution. |
| **INV** | Implemented, Not Independently Verified | Present in repository code without full runtime E2E/load/WCAG or live credential verification (e.g. un-rendered routes, external AI keys, automated `axe-core`). |
| **MD** | Mock / Demo Implementation | Functional UI backed by static arrays (`mockData.ts`), in-memory React state, or client `localStorage` (`databaseService.ts`) rather than live backend persistence. |
| **BD** | Backend-Dependent | Requires deploying `server/index.ts`, PostgreSQL, mail/calendar APIs, or live AI provider keys beyond the static Vercel SPA configuration (`vercel.json`). |
| **OOS** | Outside Current Scope | Owned by external/future platform infrastructure (CDN WAF headers beyond `vercel.json`, OCR/PDF parsing services, Redis multi-instance store, payments checkout). |
| **NI** | Not Implemented | Specified in the original TL SRS or audit baseline (`C:\UpToSkills-V2`) but absent from the current codebase. |

---

## 3. Executive Summary

UpToSkills Recreation (`uptoskills-recreation`) is a functional full-stack prototype implementing the **UpToSkills Public Platform**, the **Interns OS** workspace shell, and **two logically and data-isolated AI Support Assistants** (`Public AI Assistant` and `Interns OS AI Assistant`).

Codebase verification confirms the following reality:

- **Frontend Stack:** Built with **React `^18.3.1`**, **TypeScript `^5.6.3`** (strict mode, `.ts` and `.tsx`), **Vite `^6.0.1`**, **React Router DOM `^6.28.0`**, **Tailwind CSS `^3.4.16`**, and **Lucide React `^0.468.0`** icons — **not** plain JavaScript React. It defines **127 `<Route>` declarations** (`React.lazy` + single `<Suspense>`).
- **Backend & Database Stack:** Built with native **Node.js `http`**, executed via **`tsx`** against **`tsconfig.server.json`** (`server/index.ts`), connecting optionally to **PostgreSQL** via **`pg` `^8.23.1`** (`server/db/postgres.ts`, `server/db/schema.sql`). **MongoDB/Mongoose is NOT implemented** in this codebase despite having been proposed in the original SRS baseline (`D-04`). When PostgreSQL is absent or unconfigured, the server falls back to in-memory `Map` state, and the browser SPA falls back to `localStorage` via `databaseService.ts`.
- **AI & RAG Architecture:** Zero API keys exist in the browser bundle (`src/test/ai-security-boundary.test.ts`). Browser `aiProvider.ts` calls `/api/ai/status` and `/api/ai/chat`, falling back automatically to the local grounded engine (`kdOrchestrator.ts` + `ragEngine.ts`) when the backend is unmounted or unconfigured. Local retrieval uses deterministic lexical **BM25 + 256-dimensional `local-hash-v1` cosine similarity** across **25 built-in chunks** (`10` `public`, `12` `interns_os`, `3` `shared`) — **not** neural embeddings or a vector database. Server routing (`server/ai/router.ts`) supports free/local providers (`Gemini`, `Groq`, `OpenRouter :free`, `Ollama`), none of which were live-verified with real API credentials.
- **Verification Baseline (Latest Run, 28 Nov 2026):** `npx tsc --noEmit --noUnusedLocals --noUnusedParameters` exited `0`; `npm test` passed **20/20 files (159/159 tests)**; `npm run build` exited `0` (`1,659` modules -> `112` assets); headless Chromium against `dist/` passed **45/45 viewport checks across 13 unique routes** plus **10/10 interactive flows across 17 live-rendered routes** (`0` console errors under SPA rewrite, `0` page errors, `0` overflows, `0` broken images). Remaining `~110` routes are verified statically/source-level via Vitest rather than individually rendered in Chromium.
- **Readiness Verdict:** **Prototype Complete with Known Production Gaps (Not Production-Ready).** Static `vercel.json` does not deploy `/api/*`; demo `localStorage` auth uses a 32-bit hash fallback; `/api/ai/chat` relies on client-supplied evidence excerpts; PDF upload, HR escalation workflows, calendar booking, live certificate registry/IPFS, and light-mode palettes remain unimplemented or mocked.

---

## 4. Project Description

### 4.1 System Context

The system recreates and prototypes two distinct user-facing web applications unified in a single Vite SPA plus an optional companion Node HTTP API server:

1. **UpToSkills Public Platform:** Career discovery portal, coding arena, skill leagues, event/hackathon showcases, mock AI career tools (interview, assessment, resume builder UIs), certificate verification screen, help center, and the **Public UpToSkills AI Assistant** (`PublicAIAssistant` drawer + `/assistant`).
2. **UpToSkills Interns OS:** Role-gated workspace (`/interns-os/*`) serving active interns (`dashboard`, `tasks`, `attendance`, `ratings`, `certificates`, `team`, `notices`, `profile`, `assistant`, and extended tabs `meetings`, `requests`, `notifications`, `social`, `knowledge`, `discussions`, `suggestions`, `news`, `interview`, `opportunities`) alongside 10 explicit staff-restricted authorization boundary views (`InternsStaffRestrictedPage`).
3. **Administrative Knowledge Console:** Protected admin surface (`/admin/knowledge-base`) enabling chunk browsing, text-based knowledge ingestion, index rebuilding, and side-by-side RAG + agent query inspection.
4. **Companion Node API Server (`server/index.ts`):** Handles health telemetry, free/local multi-provider AI gateway routing, `scrypt` authentication, hashed session tokens, and intern task/proof APIs backed by PostgreSQL or in-memory fallback.

### 4.2 Boundaries with Reference Artifacts

Per repository governance (`README.md`, `BLOCKERS.md`):
- `C:\UpToSkills-V2` contains prior read-only investigation reports (`01`–`07`, technical audit `v1.0`, Gate 0 checklists) and remains strictly read-only.
- Synthetic/placeholder records only; earlier screenshot/demo accounts are explicitly purged in `server/db/schema.sql` lines 117–128 and cleared from legacy `localStorage` keys (`uptoskills_proto_session`).

---

## 5. Objectives

1. **Preserve Original Vision:** Honor the original TL SRS (`FR-01`–`FR-20`, `NFR-01`–`NFR-12`) for dual grounded AI support assistants, explicit source citations, strict anti-hallucination fallbacks, role separation, HR escalation paths, and safe administrative knowledge curation.
2. **Enforce Security & Assistant Isolation:** Separate public vs. Interns OS vs. admin knowledge audiences prior to scoring (`ragEngine.ts`), eliminate browser-exposed AI keys (`aiProvider.ts`), enforce `scrypt` password hashing and SHA-256 hashed tokens on the server (`server/security.ts`), and block prompt-injection attempts.
3. **Provide Zero-Config Prototype Continuity:** Ensure static deployments (`vercel.json`) remain fully demonstrable via graceful fallback to client-side `databaseService` and local `ragEngine` without masking real server JSON validation/auth errors (`errData.error` in `apiClient.ts`).
4. **Deliver Truthful TL Handover:** Separate verified functionality (`IV`) from mocked screens (`MD`), unverified paths (`INV`), backend dependencies (`BD`), and unimplemented baseline items (`NI`) so the TL can make informed Gate 0 / production decisions.

---

## 6. Stakeholders and User Roles

### 6.1 Stakeholders

| Stakeholder | Interest / Responsibility |
|---|---|
| **Project Lead / Tech Lead (TL)** | Approves architecture, Gate 0 / D-01–D-14 & ND-01–ND-14 decisions, API hosting, auth cookie migration, and production sign-off. |
| **Frontend Engineering** | Owns React 18 / TypeScript SPA, routing, UI states, forms, local RAG UI, accessibility, and multi-viewport quality. |
| **Backend & Database Engineering** | Owns `server/index.ts`, PostgreSQL persistence completion, server-side retrieval/evidence signing, and email/calendar APIs. |
| **AI/ML Engineering** | Owns embedding strategy (`local-hash-v1` vs semantic embeddings), prompt hardening, provider evaluation, and RAG benchmarks. |
| **QA & Security Reviewers** | Owns test suites, browser verification, OWASP hardening, `npm audit` remediation, and accessibility (`axe-core`) sign-off. |
| **HR / Operations & Senior TLs** | End-users and approvers for escalations, cohort tasks, attendance overrides, and certificate issuance. |

### 6.2 User Roles Implemented vs. Baseline

Observed in `src/services/databaseService.ts` (`UserRole`), `server/db/schema.sql` line 16, `server/index.ts`, and `src/App.tsx`:

| Role Identifier | In `schema.sql` & `UserRole` | Public Reg Allowed? | UI Route / Guard Reality | Baseline Comparison |
|---|---|---|---|---|
| `guest` | Yes | N/A | Public routes + Public AI Assistant | Maps to public visitor |
| `candidate` | Yes (Default) | **Yes** (`/api/auth/register`) | `/dashboard`, `/competitions`, `/my-competitions`, `/assistant` | Maps to Student / Applicant |
| `intern` | Yes | **Yes** | `/interns-os/*` workspace + Interns OS AI Assistant (`InternsOSAccessRoute`) | Maps to Active Intern |
| `team_lead` | Yes | No (blocked at register) | Permitted on `POST /api/ai/chat` (`interns_os` scope) alongside `intern`/`admin`; no dedicated TL dashboard implemented | Original `TL` / `SENIOR_TL` portal rendered as restricted shell (`IOS-41`) |
| `admin` | Yes | No (blocked at register) | `/admin/knowledge-base`, bypasses `ProtectedRoute` role check, sees all tasks via `/api/tasks` | Original `ADMIN` / `SUPER_ADMIN` |
| `corporate`, `campus` | Yes (Type/SQL constraint) | No | Listed in `UserRole` union; no dedicated authenticated dashboard routes | Original `Recruiter` / `Colleges` shells |
| `HR`, `HR_MANAGEMENT`, `CAPTAIN`, `SENIOR_TL`, `MANAGEMENT` | No dedicated DB role enum | No | Represented as notice labels (`requiredRole` strings) on 10 `InternsStaffRestrictedPage` routes | Documented in baseline `E-10` / `D-01` |

---

## 7. Scope and Exclusions

### 7.1 In Scope (Current Implemented Recreation)
- Static-hostable React 18 + TypeScript + Vite SPA covering 127 routes (`src/App.tsx`), Public platform UI, Auth UI, Candidate Dashboard, Interns OS workspace UI, Staff-restricted boundary placeholders, and `/admin/knowledge-base`.
- Dual isolated AI assistant UIs (`PublicAIAssistant`, `PublicAssistantPage`, `InternsOSAIAssistant`, `InternsAssistantPage`) + local lexical RAG engine (`ragEngine.ts`, `kdOrchestrator.ts`, agent modules) + DuckDuckGo optional search fallback (`searchService.ts`).
- Companion Node HTTP API server (`server/index.ts`) supporting `/api/health`, `/api/status`, `/api/auth/{register,login,me,logout}`, `/api/tasks`, `/api/tasks/:id/proof`, `/api/ai/{status,providers,chat}` with PostgreSQL (`pg`) + in-memory fallback.

### 7.2 Out of Scope / Excluded from Current Runtime
- Production deployment, domain TLS management, CDN WAF rules beyond static headers in `vercel.json`, and managed hosting of PostgreSQL or Node APIs.
- Paid LLM providers (`OpenRouter` enforces `:free` suffix rejection in `server/ai/providers.ts`).
- Payment processing / Razorpay live checkout (`/subscription` is static UI only).
- Real email/OTP delivery, WhatsApp API automation, external Google/Outlook OAuth & Calendar sync, IPFS certificate hashing/minting, PDF binary upload/OCR parsing, server-side vector DB (Atlas/pgvector), and multi-instance Redis rate-limiting.
- Editing or modifying read-only reference files under `C:\UpToSkills-V2`.

---

## 8. Original Requirements Baseline (Preserved from TL SRS v1.0 & Gate 0 Audit)

The original TL SRS (`UpToSkills_AI_Support_Assistant_SRS_and_Team_Plan.docx`, v1.0, 13 Nov 2026) is absent as a standalone file (`E-17`), so its authoritative requirements are preserved via `C:\UpToSkills-V2\audit\UpToSkills_Technical_Audit.md`, `02-feature-traceability.md`, and `04-unresolved-decisions.md`:

### 8.1 Original AI Support Assistant Requirements (`ORIG-FR-01` – `ORIG-FR-20` & `ORIG-NFR-01` – `ORIG-NFR-12`)
- **`ORIG-FR-01`:** Dedicated conversational chat UI for public learners and Interns OS users.
- **`ORIG-FR-02`:** Validate non-empty, length-bounded queries before submission.
- **`ORIG-FR-03`:** Search indexed, approved knowledge documents via RAG.
- **`ORIG-FR-04`:** Grounded answers strictly bounded by retrieved facts without fabrication.
- **`ORIG-FR-05`:** Display explicit source references (title, section, link).
- **`ORIG-FR-06` – `ORIG-FR-08`:** Cover UpToSkills company programs, application journeys, and pre-onboarding/intern guidelines.
- **`ORIG-FR-09` – `ORIG-FR-10`:** Admin PDF knowledge upload, type/size validation, text extraction, chunking, and indexing (`POST /api/admin/documents`).
- **`ORIG-FR-11`:** Document lifecycle management (activate, deactivate, replace, soft delete via `PATCH /api/admin/documents/:id`).
- **`ORIG-FR-12`:** Honest uncertainty/insufficient-evidence fallback with HR escalation CTA.
- **`ORIG-FR-13` – `ORIG-FR-15`:** HR escalation ticketing (4 categories, SLAs, email dispatch, HR ticket queue & status resolution).
- **`ORIG-FR-16` – `ORIG-FR-17`:** Meeting request creation, calendar API coordination, and confirmation tracking.
- **`ORIG-FR-18`:** Multi-turn conversation context memory across turns.
- **`ORIG-FR-19`:** Answer helpfulness feedback capture (thumbs up/down or rating).
- **`ORIG-FR-20`:** Server-side audit logging and interaction retention (configurable, proposed 30-day retention).
- **`ORIG-NFR-01` – `ORIG-NFR-12`:** Retrieval speed (<2s target), zero secret leakage, RBAC isolation, responsive desktop/tablet/mobile UI, WCAG accessibility, availability, and automated testing.

### 8.2 Original Platform Feature Baseline (`UTS-F01`–`F23`, `IOS-F01`–`F25`)
Preserved from Technical Audit Document 2:
- **Public (`UTS-F01`–`F23`):** Registration, login, password reset, student profile, resume upload, AI mock interview, AI resume builder, skill assessment, learning leagues, skill badges, internship discovery, one-click application, application tracking, HR direct messaging, internship listing creation, hackathons, certificate generation & verification, dashboards (student/admin/recruiter), Free vs. Pro tiers, portfolio builder. *(Plus observed routes absent from original `UTS` list: Coding Arena, Job Fairs, Refer & Earn, Campus Ambassador, Awards, Help Center, Blog Shorts, RSS Feeds.)*
- **Interns OS (`IOS-F01`–`F25`):** Intern login, MFA (`Not observed`), registration, interview hub, task dashboard, task proof submission (23:59 IST deadline concept), task review/grading, attendance, streaks, performance dashboard, Intern of the Month, TL/Captain/HR dashboards, certificate processing, IPFS registry, HR escalation, human support desk, triage duty roster, stipend inquiry, leave/attendance override, AI support chat, audience context selector, conversation history, submission reminders. *(Plus recreation extensions: Meetings, Notices, Team, Ratings, Social Hub, Discussions, Suggestions, News, Opportunities, and 10 staff boundary shells.)*

### 8.3 Major Deviations from Original Baseline (Explicitly Tracked)

| Area | Original SRS v1.0 / Audit Proposal | Current Implemented Reality | Justification / Note |
|---|---|---|---|
| **Database Engine** | MongoDB + Mongoose + Atlas Vector Search (`D-04`) | **PostgreSQL (`pg` + `schema.sql`)** + Server `Map` fallback + Client `localStorage` | Developer choice in `server/db/`; MongoDB not installed in repo. |
| **Backend Framework** | Express + TypeScript (`D-10` / Audit §1.3) | **Native Node `http` module (`server/index.ts`)** via `tsx` | Lightweight zero-Express API server (`vite.config.ts` comment says Express, runtime uses `http.createServer`). |
| **Embeddings & Search** | OpenAI/Gemini embeddings + Atlas Vector Search | **Lexical BM25 + 256-dim `local-hash-v1` cosine similarity** | Zero-cost, zero-credential local prototype (`ragEngine.ts`). |
| **AI Chat Endpoint** | `POST /api/chat` | **`POST /api/ai/chat`** + `GET /api/ai/status` | Server gateway handles Gemini/Groq/OpenRouter `:free`/Ollama adapters. |
| **Admin Ingestion** | PDF upload + OCR + PATCH lifecycle | **Text-only textarea ingestion** in `/admin/knowledge-base` | Server document routes & PDF parser not built (`NI`). |
| **MFA & Staff Portals** | MFA challenge + active TL/HR consoles | **Not implemented**; 10 staff routes render `InternsStaffRestrictedPage` | Intentionally blocked at UI boundary due to `D-01` / `ND-14`. |

---

## 9. Existing System Overview

### 9.1 Architectural Reality

```
┌────────────────────────────────────────────────────────────────────────────┐
│                        Browser (Vite + React 18 SPA)                       │
│  ThemeContext ─ BrowserRouter (127 routes, React.lazy) ─ ProtectedRoute    │
│                                                                            │
│  ┌──────────────────────┐   ┌──────────────────────┐   ┌────────────────┐ │
│  │ Public Pages & Tools │   │  Interns OS Pages    │   │ Admin KB Page  │ │
│  └──────────┬───────────┘   └──────────┬───────────┘   └───────┬────────┘ │
│             │                          │                       │          │
│  ┌──────────▼───────────┐   ┌──────────▼───────────────────────▼────────┐ │
│  │ PublicAIAssistant    │   │ InternsOSAIAssistant / InternsAssistant   │ │
│  └──────────┬───────────┘   └──────────┬────────────────────────────────┘ │
│             └──────────────┬───────────┘                                  │
│                            ▼                                              │
│          kdOrchestrator + ragEngine (BM25 + local-hash-v1, 25 chunks)     │
│                │                                 │                        │
│        aiProvider.ts                       apiClient.ts                   │
└────────────────┼─────────────────────────────────┼────────────────────────┘
                 │ /api/ai/*                       │ /api/*
   (Optional live server on :5000 or unmounted on static Vercel SPA)
                 ▼                                 ▼
┌────────────────────────────────────────────────────────────────────────────┐
│                 Companion Node API Server (server/index.ts)                │
│  Security (`scrypt`, SHA-256 tokens, RateLimiter, CORS allowlist, Headers) │
│  ┌──────────────────────────────┐     ┌──────────────────────────────────┐ │
│  │ AI Router (server/ai/router) │     │ REST Endpoints (/auth, /tasks)   │ │
│  │ Gemini|Groq|OpenRouter|Ollama│     │ PostgresService (pg / Map cache) │ │
│  └──────────────────────────────┘     └─────────────────┬────────────────┘ │
└─────────────────────────────────────────────────────────┼──────────────────┘
                                                          ▼
                                             PostgreSQL (`schema.sql`)
                                           (or In-Memory `Map` Fallback)
```

### 9.2 Verified Implementation Highlights
- **Public Site Parity:** 63 top-level public/dynamic/auth routes covering landing page, filtered jobs (`?search=`, `?cat=`), internships banner linking to Interns OS, interactive mock interview, assessment, resume builder, coding arena workspace, leagues, events, RSS, help center, and certificate verification (`window.print()`).
- **Interns OS Workspace:** Parent layout route `/interns-os` (`InternsOSAccessRoute`) wrapping nested routes including dashboard metrics, task filtering + `ProofSubmissionModal` (resetting state on task switches), attendance + leave request modal, ratings derived from tasks, profile update (`db.updateUserProfile`), notifications ("Mark All as Read"), discussions ("Ask Question"), social likes, and 10 honest `InternsStaffRestrictedPage` boundary views.
- **Safety & Hardening:** Zero `dangerouslySetInnerHTML`, `innerHTML`, or `eval()` in `src/`. Open-redirect hardening (`authRouting.ts` rejects `//` and `\`). Zero nested `<Link><Button>` or `<a><Button>` interactive HTML pairs (`getButtonClasses` in `Button.tsx`).

---

## 10. Functional Requirements

### 10.1 Public Website & Career Tools (`SRS-PUB-*`)

| ID | Requirement | Status | Source / Verification Evidence |
|---|---|---|---|
| `SRS-PUB-01` | Render full UpToSkills public website (home, programs, corporate/college, help center, editorial blog/shorts, RSS feeds, legal policies) with SPA routing and canonical `document.title` sync (`RouteTitleSync`). | **IV** | `src/App.tsx`, `src/utils/pageTitles.ts`, `page-titles.test.ts` (6/6), Chrome checks. |
| `SRS-PUB-02` | Job & internship discovery (`HomeJobsPage`, `InternshipsPage`, `JobDetailPage`) supporting text search, category URL params (`?search=`, `?cat=`), location filters, and modal/mock application UX. | **IV (UI) / MD (Data)** | `HomeJobsPage.tsx`, `SAMPLE_JOBS`, Chromium `/homejobs?search=Python` check. |
| `SRS-PUB-03` | Coding Arena (`ArenaPage`, `ArenaSubPages`), Skill Leagues (`LeaguesPage`, `LeaguesSubPages`), Events/Startupthon/Job Fairs UI workflows with static catalog data and simulated code/quiz execution. | **IV (UI) / MD (Data)** | `ArenaSubPages.tsx`, `LeaguesSubPages.tsx`, `interactive-workflows.test.ts`. |
| `SRS-PUB-04` | Interactive AI Career Tool simulators (Mock Interview, Assessment Quiz, Resume Builder) running in browser without paid LLM calls. | **MD** | `InteractiveMockInterview.tsx`, `InteractiveAssessment.tsx`, `InteractiveResumeBuilder.tsx`. |
| `SRS-PUB-05` | Certificate verification page supporting `/verify` & `/verify/certificate/:token`, seeded verification lookup, and print/PDF export (`window.print()`). Live registry/IPFS lookup is absent. | **MD / NI (Registry)** | `CertificateVerifyPage.tsx`; Chromium `/verify/certificate/CERT-2026-ML902`. |
| `SRS-PUB-06` | Unknown routes render `NotFoundPage`, while protected placeholders (`/admin`, `/recruiter`, `/messages`, `/linkedin-callback`, `/profile/:slug`) display explicit authorization boundary messaging. | **IV** | `src/App.tsx`, `NotFoundPage.tsx`, Chromium `/does-not-exist-404` check. |

### 10.2 Authentication, Sessions & Access Control (`SRS-AUTH-*`)

| ID | Requirement | Status | Source / Verification Evidence |
|---|---|---|---|
| `SRS-AUTH-01` | Registration UI (`/register`) supporting Candidate and Intern account types, password visibility toggle, validation feedback, and server call (`POST /api/auth/register`) returning `409` on duplicate email and `400` on disallowed roles (`admin`/`team_lead`). | **IV** | `AuthPages.tsx`, `server/index.ts` L366–441, Chromium registration flow. |
| `SRS-AUTH-02` | Login UI (`/login`) with show/hide password toggle, link to `/forgot-password`, `role="alert"` error banner, loading/success locks, generic server failure message (`Invalid email or password.`), and open-redirect validation rejecting `//` and `\`. | **IV** | `AuthPages.tsx`, `authRouting.ts`, `auth-flow.test.ts`, Chromium login flow. |
| `SRS-AUTH-03` | Server password security: per-user 16-byte random salt `scrypt` hashing (`scrypt$N$r$p$salt$key`), constant-time `timingSafeEqual`, and transparent rehash upgrade of legacy `hash_*` accounts on successful login. | **IV (Server) / MD (Client fallback)** | `server/security.ts` L27–106, `server/security.test.ts` (5/5). Browser fallback `databaseService.ts` still uses legacy 32-bit hash. |
| `SRS-AUTH-04` | Server session tokens: 32-byte cryptographically random `tok_...` strings hashed with SHA-256 at rest (`sessions` table / Map), 7-day TTL (`SESSION_TTL_MS`), and server/client revocation via `POST /api/auth/logout`. | **IV (Server) / MD (Storage)** | `server/security.ts` L123–130, `server/index.ts` L86–119, L496–547, Chromium logout guard test. |
| `SRS-AUTH-05` | UX route guards (`ProtectedRoute`, `InternsOSAccessRoute`) redirect unauthenticated visitors to `/login` preserving safe return path and gate views by `requiredRole` (`intern`, `admin`). | **IV (UX) / OOS (Enforcement)** | `ProtectedRoute.tsx`, `auth-flow.test.ts`; backend enforces actual auth on `/api/tasks*` & `/api/ai/chat`. |
| `SRS-AUTH-06` | Password recovery UI (`/forgot-password`, `/reset-password` with length/match validation, `/verify-email`) without live email/SMTP dispatch; MFA (`IOS-F02`) is absent. | **MD (UI) / NI (Email & MFA)** | `InternsOSAdditionalPages.tsx`; no SMTP/MFA routes on `server/index.ts`. |

### 10.3 Interns OS & Candidate Dashboards (`SRS-IOS-*`)

| ID | Requirement | Status | Source / Verification Evidence |
|---|---|---|---|
| `SRS-IOS-01` | Candidate Dashboard (`/dashboard`, `/my-competitions`, `/competitions`) showing KPI stats, competition search & type/mode filters (`Hackathon`/`CTF`/`Coding`/`Design`), toggle registration, official links, and notifications popover. | **IV (UI) / MD (Data)** | `UserDashboardPage.tsx`, `official-resources.test.ts`. |
| `SRS-IOS-02` | Interns OS Dashboard (`/interns-os/dashboard`) showing computed active/completed task metrics, rating averages, quick actions, and explicit empty-state messaging when attendance/ratings are absent. | **IV** | `InternsDashboardPage.tsx`, `internsOSDashboardMetrics.ts`, `interns-os-dashboard.test.ts`, Chromium authenticated check. |
| `SRS-IOS-03` | Intern Tasks & Proof Submission (`/interns-os/tasks`): filter tasks, inspect task details, submit `http(s)` proof URLs and notes via `ProofSubmissionModal` (resetting form fields per task), calling `GET /api/tasks` & `POST /api/tasks/:id/proof` with ownership check (`404` for unauthorized tasks). | **IV** | `InternsTasksPage.tsx`, `ProofSubmissionModal.tsx`, `apiClient.ts`, `server/index.ts` L550–623, `server/index.test.ts`. |
| `SRS-IOS-04` | Interns OS Attendance & Leave Modal (`/interns-os/attendance`), Ratings (`/interns-os/ratings`), and Profile (`/interns-os/profile`): functional modals, task-derived ratings, local profile updates via `db.updateUserProfile`, honest empty/synthetic state. | **IV (UI) / MD (Persistence)** | `InternsAttendancePage.tsx`, `InternsRatingsPage.tsx`, `InternsProfilePage.tsx`. |
| `SRS-IOS-05` | Interns OS Interactive Workspace Extensions: Notifications ("Mark All as Read"), Discussions ("Ask Question" form), Social Hub (tabs & like toggle), Team links, Suggestions feedback form. | **MD** | `InternsOSAdditionalPages.tsx`, `InternsTeamPage.tsx`; Chromium notifications & discussions flows. |
| `SRS-IOS-06` | Interns OS Static Workspace Views: Certificates (honest empty state), Meetings (static cards + external Meet launch), Requests (in-memory request creation), Notices, Knowledge, News, Interview prep, Opportunities, Client Error diagnostic view. | **MD / INV** | `InternsCertificatesPage.tsx`, `InternsNoticesPage.tsx`, `InternsOSAdditionalPages.tsx`. |
| `SRS-IOS-07` | Public content aliases inside Interns OS (`communities`, `leagues`, `events`, `media`, `privacy`, `terms`, `contact`) cleanly redirect to canonical public routes. | **IV** | `src/App.tsx` L255–262, `internops-routes-audit.test.ts`. |
| `SRS-IOS-08` | Staff/Admin Protected Boundary Shells (`IOS-25, 26, 34, 35, 36, 37, 40, 41, 43, 44`): render `InternsStaffRestrictedPage` stating required role and audit boundary without fake admin UI or bypass. | **IV (Boundary) / NI (Admin Workflows)** | `InternsOSAdditionalPages.tsx` L960–1003, Chromium `/interns-os/intern-data` check. |

### 10.4 Dual AI Assistants, RAG Engine & Admin KB (`SRS-AI-*`)

| ID | Requirement | Status | Source / Verification Evidence |
|---|---|---|---|
| `SRS-AI-01` | UpToSkills Public AI Assistant (floating `PublicAIAssistant` + `/assistant`) answering public platform queries, general technical/career questions, conversational greetings, multi-turn follow-ups, and DuckDuckGo web-search fallback links. | **IV (Local) / BD (Live LLM)** | `PublicAIAssistant.tsx`, `PublicAssistantPage.tsx`, `conversational-intelligence.test.ts` (30/30), Chromium flow check. |
| `SRS-AI-02` | Interns OS AI Assistant (floating `InternsOSAIAssistant` + `/interns-os/assistant`) answering exclusively from `interns_os` & `shared` handbook documents via `internsRagService.queryAsync`. | **IV (Local) / BD (Live LLM)** | `InternsOSAIAssistant.tsx`, `InternsAssistantPage.tsx`, `rag-separation.test.ts` (6/6), Chromium flow check. |
| `SRS-AI-03` | Server AI Gateway (`GET /api/ai/status`, `GET /api/ai/providers`, `POST /api/ai/chat`) with Gemini, Groq, OpenRouter (`:free` enforced), and Ollama adapters, 15s default timeout (`AI_REQUEST_TIMEOUT_MS`), bounded retry/cooldowns, and honest `502`/`503` failure reporting. | **IV (Mocked Tests) / INV (Live Credentials)** | `server/ai/router.ts`, `server/ai/providers.ts`, `server/ai-gateway.test.ts` (7/7). Live provider keys not configured (`BLOCKERS.md`). |
| `SRS-AI-04` | Mandatory Server Authorization & Grounding Guard for Interns OS Chat: `POST /api/ai/chat` rejects missing/invalid sessions (`401`), non-intern/lead/admin roles (`403`), and zero-evidence Interns OS requests (`422` `evidence_required`). | **IV** | `server/index.ts` L291–327, `server/ai/prompts.ts` L40–62, `server/ai-gateway.test.ts`. |
| `SRS-AI-05` | Browser Secret Isolation: browser code contains zero LLM API keys, zero direct provider API URLs, and zero `import.meta.env` usage; `aiProvider.ts` enforces 5s status timeout, 30s status cache, 40s chat timeout, 4000-char/10-msg caps. | **IV** | `src/services/aiProvider.ts`, `src/test/ai-security-boundary.test.ts` (4/4). |
| `SRS-AI-06` | Section-Aware Chunking & Lexical Hybrid Retrieval (`ragEngine.ts`): splits content cleanly (`1400` chars max, `200` overlap), computes normalized **256-dim `local-hash-v1`** vectors, and scores via BM25 + typo normalization + Levenshtein + cosine (`minScore: 5`), deduplicated per doc. | **IV (Lexical Prototype)** | `src/services/ai/ragEngine.ts`, `rag-chunking-and-permissions.test.ts` (6/6). |
| `SRS-AI-07` | Audience/Permission Filtering Before Scoring: `public` queries see only `public`/`shared`; `interns_os` queries see only `interns_os`/`shared`; `admin` chunks excluded unless `includeAdmin: true`. | **IV** | `ragEngine.ts` L601–608, `rag-separation.test.ts`, `rag-chunking-and-permissions.test.ts`. |
| `SRS-AI-08` | Citations & Uncertainty Fallback: renders document title, section label, excerpt, and `Verify`/`Source` links directly from retrieved chunks; blocks fabricated facts when evidence is insufficient; wraps evidence JSON as untrusted data (`prompts.ts` L84–88). | **IV** | `kdOrchestrator.ts`, `master-rag-and-agents.test.ts` (16/16), `real-world-rag-and-auth-benchmark.test.ts` (27/27). |
| `SRS-AI-09` | Prompt-Injection Defense: `INJECTION_PATTERNS` in `kdOrchestrator.ts` screens jailbreaks, system-prompt extraction, PII dumps, SQL injection, and XSS script payloads before retrieval/LLM dispatch (`blocked: true`). | **IV** | `kdOrchestrator.ts` L21–32, L55–68, `interactive-workflows.test.ts`. |
| `SRS-AI-10` | Admin Knowledge Base (`/admin/knowledge-base`): browse/filter chunks by category/audience, ingest pasted text documents into `localStorage` + re-index live, run RAG+agent test queries. Tab 4 PostgreSQL telemetry is static (`MD`), PDF upload/deactivate/replace is **NI**, user answer feedback buttons are **NI**. | **IV (Text KB) / MD (DB Tab) / NI (PDF & Feedback)** | `AdminKnowledgeBasePage.tsx`. |

### 10.5 HR Escalations, Meetings & Staff Operations (`SRS-HR-*`)

| ID | Requirement | Status | Source / Verification Evidence |
|---|---|---|---|
| `SRS-HR-01` | HR Escalation Queue, Email Alerts & SLA Resolution (`ORIG-FR-13`–`15`): Client `InternsRequestsPage` has a local modal storing entries only in `databaseService` / React state; backend `/api/escalations` endpoints, HR ticket UI, and email alerts do not exist. | **MD (UI) / NI (Backend)** | `InternsOSAdditionalPages.tsx`, `server/db/schema.sql` (`requests` table unused by `server/index.ts`). |
| `SRS-HR-02` | Meeting Booking & Calendar Sync (`ORIG-FR-16`–`17`): `InternsMeetingsPage` displays static standup cards and an external `meet.google.com/new` link; no booking API or Google/Outlook Calendar OAuth exists (`D-07`). | **MD (Static) / NI (Calendar API)** | `InternsOSAdditionalPages.tsx` L27–148. |
| `SRS-HR-03` | Staff Cohort Management, Task Grading (`PATCH /api/tl/tasks/:id/review`), Certificate Issuance, Triage Roster & Audit Logging (`ORIG-FR-20`). | **NI** | Excluded behind `InternsStaffRestrictedPage`; absent from `server/index.ts`. |

---

## 11. Non-Functional Requirements

| ID | Category | Requirement / Observed Metric | Status | Verification Evidence |
|---|---|---|---|---|
| `SRS-NFR-01` | **Performance & Bundle** | Lazy-loaded routes keep main JS entry at `215.23 kB` (`66.79 kB` gzip) and CSS at `72.44 kB` (`11.80 kB` gzip) across 112 files in `dist/assets/`; static assets cached `max-age=31536000, immutable`. Live runtime Core Web Vitals / Lighthouse and server load benchmarks not run. | **IV (Bundle) / INV (Runtime CWV)** | `npm run build`, `vercel.json`. |
| `SRS-NFR-02` | **Responsiveness** | Zero horizontal overflow (`scrollWidth <= innerWidth + 1`) across `1440×900`, `1024×768`, `768×1024`, `390×844`, and `360×800` on 13 browser-sampled routes (`45/45` checks passed). Remaining `~110` routes rely on shared layout CSS/static verification only. | **IV (Sampled 13) / INV (Full 127)** | Headless Chromium (`verify-browser.cjs`). |
| `SRS-NFR-03` | **Frontend Security** | Zero `dangerouslySetInnerHTML`, zero `eval()`, zero browser API keys, `rel="noopener noreferrer"`/`noreferrer` on external `_blank` anchors, open-redirect pathname check (`//`, `\`). Static SPA auth fallback uses 32-bit hash + `localStorage` bearer tokens (unsafe for prod without HttpOnly cookies). | **IV (Frontend Static) / MD (Demo Auth)** | `ai-security-boundary.test.ts`, static grep. |
| `SRS-NFR-04` | **Backend Security & Abuse Control** | Allowlisted CORS (`CORS_ORIGINS`, localhost allowed outside `NODE_ENV=production`), `MAX_JSON_BODY_BYTES` (`1,000,000`), per-IP `RateLimiter` (global 240/min, auth 20/min, AI 30/min), `TRUST_PROXY=0` default, security headers (`nosniff`, `DENY`, `no-referrer`, `Permissions-Policy`, prod HSTS). | **IV (Code & Unit Tests) / INV (Prod CSP/WAF)** | `server/security.ts`, `server/index.ts`, `server/security.test.ts`. Notice `vercel.json` lacks CSP/HSTS/Referrer-Policy. |
| `SRS-NFR-05` | **Accessibility** | Native semantic buttons/inputs, `htmlFor`/`id` form labels, `aria-label` / `aria-expanded`, `role="alert"` on auth errors, `role="dialog"` + Escape handling on `Modal`, and **0 nested `<Link><Button>` / `<a><Button>` interactive pairs**. Missing skip-to-content link, `prefers-reduced-motion` rules, and automated `axe-core` audit. | **INV (No WCAG Scan)** | Source inspection after `Button.tsx` `getButtonClasses` refactor; no automated `axe-core` run. |
| `SRS-NFR-06` | **Maintainability & Strict Types** | Zero TypeScript errors across client strict check (`npx tsc --noEmit --noUnusedLocals --noUnusedParameters`) and server strict check (`tsconfig.server.json`). | **IV** | `FINAL_EXITS=0,0,0` (28 Nov 2026). |
| `SRS-NFR-07` | **Reliability & Graceful Fallback** | Browser falls back seamlessly from unmounted `/api/*` (static SPA HTML rewrite or network failure) to `databaseService`/`ragEngine` with `0` uncaught `pageerror`s, while preserving genuine backend JSON validation errors (`errData.error`) on auth endpoints. | **IV** | `apiClient.ts`, `aiProvider.ts`, Chrome E2E suite (`pageErrors: 0`). |
| `SRS-NFR-08` | **Zero-Cost Provider Policy** | Server adapters use configured free-tier/local keys only (`Gemini`, `Groq`, `OpenRouter :free`, `Ollama`); `OpenRouterProvider` refuses configuration if `OPENROUTER_MODEL` lacks `:free`. Live third-party quotas unverified. | **IV (Policy) / INV (Live Keys)** | `server/ai/providers.ts` L420–437, `.env.example`. |
| `SRS-NFR-09` | **Observability & Retention** | Server logs errors to stdout/stderr without leaking DB details to clients (`Database unavailable`); `Cache-Control: no-store` on API JSON. Persistent audit logging, Sentry PII scrubbing, and 30-day retention (`D-09`) not implemented. | **IV (Basic Logs) / NI (Audit Log & Retention)** | `server/index.ts` L74, L246, L638. |
| `SRS-NFR-10` | **Dependency Currency** | `npm audit --omit=dev` previously reported 2 moderate advisories in `react-router` / `react-router-dom` (`^6.28.0`, requiring v6->v7 major migration); dev-tool advisories in Vite/Vitest remain unpatched by design. | **INV (Audit Known)** | `SECURITY-AI-RAG-HARDENING-2026-11-27.md` §8 #10, `package.json`. |

---

## 12. Use Cases and User Journeys

1. **UC-01 — Public Career Discovery (`Public Visitor`):** Visits `/`, filters `?search=Python` or `?cat=it` on `/homejobs`, inspects `/jobdetail/:jobId` or `/intern-with-uptoskills`, tests AI simulators (`/ai-interview`, `/ai-resume-builder`), and optionally verifies a certificate token at `/verify/certificate/:token`.
2. **UC-02 — Public AI Support & Fallback (`Public Visitor / Candidate`):** Opens `PublicAIAssistant` drawer or `/assistant` (requires auth on `/assistant`). `PublicRagService.queryAsync` retrieves `public` + `shared` chunks via `ragEngine.hybridSearch`. If server AI gateway returns `live-llm`, answer is enhanced using bounded evidence JSON; otherwise `kdOrchestrator` delivers a local grounded answer with verification citations or DuckDuckGo fallback links.
3. **UC-03 — Candidate / Intern Registration & Login (`Candidate / Intern`):** Registers via `/register` (blocked from creating `admin`/`team_lead`), toggles password visibility, signs in at `/login`. If backend `/api/auth/login` is offline/SPA-HTML, falls back to `databaseService`; real backend JSON `401`/`400` errors block login and display via `role="alert"`. Redirects cleanly via `getPostLoginDestination` (`/dashboard` for candidate, `/interns-os/dashboard` for intern, `/admin/knowledge-base` for admin).
4. **UC-04 — Intern Task Lifecycle (`Active Intern`):** Navigates `/interns-os/dashboard` -> `/interns-os/tasks`, inspects assigned tasks, submits `http(s)` proof URL + notes via `ProofSubmissionModal` (`POST /api/tasks/:id/proof` when server online, else `databaseService`), views updated status and task-derived ratings.
5. **UC-05 — Interns OS Grounded Support (`Active Intern`):** Queries `/interns-os/assistant` or floating `InternsOSAIAssistant`. Queries access only `interns_os` + `shared` chunks; server `/api/ai/chat` enforces valid intern/lead/admin session token AND non-empty retrieved evidence (`422` otherwise). Prompt injections trigger `blocked: true` policy response.
6. **UC-06 — Admin Knowledge Curation (`Admin`):** Navigates to `/admin/knowledge-base` (gated by `ProtectedRoute requiredRole="admin"`), browses chunks, ingests new text documentation into `localStorage` + re-indexes `ragEngine`, and tests `public` vs `interns_os` isolation side by side.

---

## 13. System Architecture

### 13.1 Deployment & Data Flow Boundary Diagram

```mermaid
flowchart TB
    subgraph Browser["Browser Client (Static SPA on Vercel or Local Dev :3000)"]
        UI[React 18 UI + 127 Routes]
        Guard[ProtectedRoute / InternsOSAccessRoute - UX Only]
        Adapter[apiClient + aiProvider]
        LocalRAG[ragEngine BM25 + local-hash-v1]
        LocalDB[(localStorage DB Fallback)]
        UI --> Guard --> Adapter
        Adapter -->|Offline / Unmounted Fallback| LocalDB
        UI --> LocalRAG
    end

    subgraph Server["Node HTTP Server (server/index.ts on :5000 - Not Deployed on Vercel Static)"]
        Sec[Security: scrypt + SHA256 Tokens + RateLimiter + CORS Allowlist]
        AuthAPI[/api/auth/* & /api/tasks*]
        AIGW[/api/ai/status & /api/ai/chat/]
        Prompts[Untrusted Evidence JSON Serializer]
        MemState[(In-Memory Map Fallback)]
        Sec --> AuthAPI
        Sec --> AIGW --> Prompts
        AuthAPI -->|If PG offline| MemState
    end

    subgraph External["Optional External Services"]
        PG[(PostgreSQL - pg + schema.sql)]
        LLM[Gemini / Groq / OpenRouter :free / Ollama]
        DDG[DuckDuckGo Instant Answer API]
    end

    Adapter -->|HTTP JSON + Bearer Token| Server
    UI -.->|2.5s Optional Public Search| DDG
    AuthAPI -->|Parameterized SQL| PG
    Prompts -->|15s Bounded Timeout + Retry| LLM
```

---

## 14. Technology Stack (Verified from `package.json` & Source)

| Layer | Technology / Library | Declared Version | Verification Notes |
|---|---|---|---|
| **UI Framework** | `react`, `react-dom` | `^18.3.1` | SPA functional components, `React.lazy`, single `Suspense` |
| **Language** | `typescript` (`ts`, `tsx`) | `^5.6.3` | Strict client (`tsconfig.json`) & server (`tsconfig.server.json`) configs |
| **Build & Dev Server** | `vite`, `@vitejs/plugin-react`, `@rollup/wasm-node` | `^6.0.1`, `^4.3.4`, `^4.68.8` | Dev proxy `/api -> localhost:5000`; `npm run build` |
| **Routing** | `react-router-dom` | `^6.28.0` | `BrowserRouter`, `Routes`, `Route`, `Navigate`, `useSearchParams` |
| **Styling & Icons** | `tailwindcss`, `postcss`, `autoprefixer`, `lucide-react`, `clsx`, `tailwind-merge` | `^3.4.16`, `^8.4.49`, `^10.4.20`, `^0.468.0`, `^2.1.1`, `^2.5.5` | Dark-first Tailwind config (`darkMode: 'class'`), Plus Jakarta Sans font |
| **Backend Runtime** | Node.js built-in `http` + `crypto` executed via `tsx` | `^4.23.15` (Node types `^26.6.6`) | `server/index.ts`; Express is **not** installed |
| **Database Driver** | `pg`, `@types/pg` | `^8.23.1` | PostgreSQL pool + SQL migrations (`schema.sql`); **MongoDB/Mongoose absent** |
| **Testing** | `vitest` (v2.1.9 runtime, `^2.1.8` declared) | `^2.1.8` | 20 test files (`environment: 'node'`, `pool: 'forks'`) |
| **Static Host Config** | Vercel (`vercel.json`) | — | SPA rewrite `/(.*)` -> `/index.html`, static caching & 3 headers |

---

## 15. Frontend Architecture and Module Inventory

### 15.1 Source Directory Breakdown (`src/`)

- **Entry & Routing (`src/`):** `App.tsx` (127 `<Route>` declarations), `main.tsx`, `index.css`.
- **Context, Hooks, Tokens, Types, Utils, Data (`6` files):** `context/ThemeContext.tsx`, `hooks/usePageTitle.ts`, `tokens/index.ts`, `types/index.ts`, `utils/pageTitles.ts`, `data/mockData.ts`.
- **Pages (`35` files):**
  - `src/pages/public/` (`24`): `AIAssessmentPage.tsx`, `AIInterviewPage.tsx`, `AIResumeBuilderPage.tsx`, `ArenaPage.tsx`, `ArenaSubPages.tsx`, `AuthPages.tsx`, `CertificateVerifyPage.tsx`, `ContentPages.tsx`, `CorporateCollegePages.tsx`, `EventSubPages.tsx`, `HelpSubPages.tsx`, `HomeJobsPage.tsx`, `HomePage.tsx`, `InternshipsPage.tsx`, `JobDetailPage.tsx`, `JobFairsPage.tsx`, `JobFlowPage.tsx`, `LeaguesPage.tsx`, `LeaguesSubPages.tsx`, `NotFoundPage.tsx`, `PublicAssistantPage.tsx`, `RssFeedsPage.tsx`, `StartupthonPage.tsx`, `UserDashboardPage.tsx`.
  - `src/pages/interns-os/` (`10`): `InternsAssistantPage.tsx`, `InternsAttendancePage.tsx`, `InternsCertificatesPage.tsx`, `InternsDashboardPage.tsx`, `InternsNoticesPage.tsx`, `InternsOSAdditionalPages.tsx`, `InternsProfilePage.tsx`, `InternsRatingsPage.tsx`, `InternsTasksPage.tsx`, `InternsTeamPage.tsx`.
  - `src/pages/admin/` (`1`): `AdminKnowledgeBasePage.tsx`.
- **Components (`24` files):**
  - `src/components/ai/` (`2`): `InternsOSAIAssistant.tsx`, `PublicAIAssistant.tsx`
  - `src/components/common/` (`8`): `Badge.tsx`, `BrandLogo.tsx`, `Button.tsx` (includes `getButtonClasses`), `Card.tsx`, `LoadingFallback.tsx`, `Modal.tsx`, `OfficialResourcesSection.tsx`, `ProtectedRoute.tsx`
  - `src/components/interns-os/` (`5`): `InternsOSHeader.tsx`, `InternsOSLayout.tsx`, `InternsOSSidebar.tsx`, `ProofSubmissionModal.tsx`, `TaskCard.tsx`
  - `src/components/public/` (`9`): `ArenaPreview.tsx`, `CompetitionCard.tsx`, `InteractiveAssessment.tsx`, `InteractiveMockInterview.tsx`, `InteractiveResumeBuilder.tsx`, `JobCard.tsx`, `LeagueCard.tsx`, `PublicFooter.tsx`, `PublicHeader.tsx`
- **Services (`15` files):** `aiProvider.ts`, `apiClient.ts`, `authRouting.ts`, `authSessionService.ts`, `databaseService.ts`, `internsOSDashboardMetrics.ts`, `internsRagService.ts`, `publicRagService.ts`, `searchService.ts`, `ai/ragEngine.ts`, `ai/agents/{companyKnowledgeAgent,internOperationsAgent,kdOrchestrator,responseQualityAgent,techSupportAgent}.ts`.
- **Frontend Tests (`17` files under `src/test/`):** Covering route completeness, Interns OS 47 routes, page titles, auth flows, official resources, dashboard metrics, AI security boundaries, RAG separation, RAG chunking/permissions, master agents, conversational QA, interactive workflows, and code splitting/theme.

### 15.2 Complete Route Inventory Breakdown (`127 <Route>` Declarations in `src/App.tsx`)

Exact inspection of `src/App.tsx` confirms **127 `<Route>` declarations** (`63` top-level public/dynamic/auth + `49` in `/interns-os` tree [`1` parent + `1` index + `47` child paths] + `14` top-level protected/alias/unknown + `1` global `*` catch-all):
- **Public Core (10):** `/`, `/forcorporate`, `/forcollege`, `/homejobs`, `/jobflow`, `/intern-with-uptoskills`, `/job-fairs`, `/partner-with-us`, `/refer-and-earn`, `/campus-ambassador`
- **Leagues (9):** `/leagues`, `/leagues/all`, `/leagues/hall-of-fame`, `/leagues/how-it-works`, `/leagues/claim`, `/leagues/pro-rewards`, `/leagues/community`, `/leagues/:leagueId/view`, `/leagues/:leagueId`
- **Subscription & Arena (7):** `/subscription`, `/arena`, `/arena/topics`, `/arena/topics/:slug`, `/arena/leetcode-alternative`, `/arena/:slug`, `/arena/problem/:slug`
- **Events, AI Tools, Campus/Corp, Help, Editorial, Legal, Verify, Auth (37):** `/events`, `/events/community`, `/events/:id`, `/hackathons`, `/startupthon`, `/thrill`, `/ai-interview`, `/ai-assessment`, `/ai-resume-builder`, `/campus-collaboration`, `/hire-better`, `/college-services`, `/awards`, `/help`, `/help/search`, `/help/guides`, `/help/faqs`, `/help/category/:id`, `/support`, `/blog`, `/blog/:slug`, `/blog-shorts`, `/blog-shorts/:id`, `/rss`, `/privacy-policy`, `/terms`, `/shipping-policy`, `/cancellation-refunds`, `/verify`, `/verify/certificate/:token`, `/jobdetail/:jobId`, `/profile/:slug` (`isUnknownProtected`), `/login`, `/register`, `/forgot-password`, `/reset-password`, `/verify-email`
- **Interns OS Tree (`/interns-os`, 49):** Parent `InternsOSAccessRoute`, index `-> /interns-os/dashboard`, 11 core workspace routes (`dashboard`, `tasks`, `attendance`, `ratings`, `certificates`, `my-certificates`, `team`, `notices`, `notices/public`, `profile`, `assistant`), 11 extended routes (`meetings`, `requests`, `notifications`, `social`, `social/:tab`, `knowledge`, `discussions`, `suggestions`, `news`, `interview`, `opportunities`), 8 public redirect aliases, 7 auth/diagnostic routes (`login`, `register`, `auth/login`, `forgot-password`, `reset-password`, `verify-email`, `client-error`), and 10 `InternsStaffRestrictedPage` shells (`intern-data`, `smart-import`, `registrations`, `email-integration`, `email-categories`, `sessions`, `hr-management`, `senior-tl/portal`, `auth/impersonation/redeem`, `feature-flags`).
- **Top Protected / Aliases / Unknown / 404 (15):** `/dashboard`, `/assistant`, `/my-competitions`, `/competitions`, `/admin/knowledge-base` (admin-only); redirects `/my-internships`, `/profile`, `/meetings`, `/requests`, `/notifications`; protected unknown `/admin`, `/recruiter`, `/messages`, `/linkedin-callback`; `*` -> `NotFoundPage`.

---

## 16. Backend and Database Architecture

### 16.1 Backend Implementation (`server/`)
- **Entry (`server/index.ts`):** Pure Node `http.createServer` listening on `PORT` (`5000` default). Applies security headers (`applySecurityHeaders`) and CORS allowlist checks (`getCorsHeaders`) on every request, rate-limits per socket IP (or `X-Forwarded-For` only when `TRUST_PROXY=1`), parses bounded JSON (`MAX_JSON_BODY_BYTES`), and executes automatic PostgreSQL migrations at startup (`NODE_ENV !== 'test'`).
- **Modular Structure:** `server/security.ts` (crypto, validation, `RateLimiter`, CORS/headers), `server/db/postgres.ts` (`PostgresService`), `server/db/schema.sql`, `server/ai/{types,prompts,providers,router}.ts`, and 3 Vitest suites (`server/{security,ai-gateway,index}.test.ts`).

### 16.2 Database Reality: PostgreSQL (`pg`) vs. Baseline MongoDB Proposal
- **PostgreSQL (`server/db/schema.sql` v2.4.0 Spec):** Defines 6 relational tables with UUID extension and indexes:
  1. `users` (`id`, `name`, `email` UNIQUE, `password_hash`, `role` CHECK constraint, `avatar`, `coins`, `xp`, `profile_progress`, `intern_id`, timestamps)
  2. `sessions` (`token` PK [stores SHA-256 hash], `user_id` FK -> `users(id)` ON DELETE CASCADE, `role`, `name`, `email`, `avatar`, `intern_id`, `created_at`, `expires_at`)
  3. `tasks` (`id`, `intern_id`, `title`, `description`, `domain`, `status` CHECK, `deadline`, `proof_url`, `proof_notes`, `rating`, `feedback`, `submitted_at`, timestamps)
  4. `requests` (`id`, `intern_id`, `intern_name`, `type` CHECK `leave|dispensation|escalation|technical`, `reason`, `status`, `start_date`, `end_date`, `submitted_at`, `reviewed_at`, `reviewed_by`)
  5. `competitions` (`id`, `title`, `type`, `mode`, `date`, `registered`, `banner_url`, `created_at` — seeded with 3 sample competitions)
  6. `knowledge_documents` (`id`, `title`, `category`, `audience` CHECK `public|interns_os|shared|admin`, `content`, `tags` TEXT[], `source_url`, `is_custom`, `version`, timestamps)
- **Partial Server Wiring Gap:** While `schema.sql` defines all 6 tables, **`server/index.ts` only issues SQL queries against `users`, `sessions`, and `tasks`**. No REST endpoints or PostgreSQL queries in `server/index.ts` read/write `requests`, `competitions`, or `knowledge_documents` yet (those remain in client `localStorage` via `databaseService.ts`).
- **Dual Fallback:** When PostgreSQL is offline/unconfigured, `server/index.ts` falls back to process-local in-memory `Map` collections (`state.users`, `state.sessions`, `state.tasks`), and `GET /api/health` truthfully reports `driver: "offline_fallback", connectedToPostgres: false`.

---

## 17. AI Assistant and RAG Architecture

### 17.1 Two-Path Execution Model
1. **Retrieval & Orchestration (`kdOrchestrator.ts` + Agents):**
   - Incoming user queries pass `INJECTION_PATTERNS` validation.
   - Natural greetings/thanks/identity and multi-turn contextual references execute deterministically when matched.
   - For domain questions, `ragEngine.hybridSearch(query, contextMode, topK, options)` retrieves up to `topK` audience-isolated chunks.
2. **Enhancement & Grounded Fallback (`aiProvider.ts` -> `/api/ai/chat`):**
   - `queryAsync` passes retrieved chunks as bounded `evidence` items (max 6) and last 10 sanitized messages (max 4000 chars each) to `POST /api/ai/chat`.
   - If the backend gateway responds `200`, its response is returned alongside retrieval-derived citations (`result.citations`).
   - If the backend is unmounted (`vercel.json` static build) or returns any error (`503 no_provider`, `502`, network failure), `aiProvider` returns `null` and `kdOrchestrator` composes a deterministic grounded response using `CompanyKnowledgeAgent`, `InternOperationsAgent`, `TechSupportAgent`, and `ResponseQualityAgent`.

### 17.2 Local RAG Engine Internals (`src/services/ai/ragEngine.ts`)
- **Corpus Inventory (Runtime Verified):** **25 built-in documents / 25 chunks** across 23 categories (`10` `public`, `12` `interns_os`, `3` `shared`; `0` dynamic custom docs by default).
- **Chunking:** Section-aware markdown heading preservation, max **1,400 characters**, **200-character** overlap (`chunkDocumentText`).
- **Embeddings:** Deterministic 256-dimensional normalized hash vectors (`EMBEDDING_MODEL = 'local-hash-v1'`, `EMBEDDING_DIMENSIONS = 256`) using FNV-1a token hashing (`hashToken`) + bigrams. **Not semantic neural embeddings.**
- **Scoring:** `combinedScore = bm25Score + semanticScore * 20` (`k1 = 1.5`, `b = 0.75`, `minScore = 5`), boosted for exact title/tag matches and Levenshtein edit distance ≤ 1 on tokens ≥ 4 chars, plus typo dictionary (`COMMON_TYPOS`). Deduplicated to 1 chunk per document by default.
- **Evidence Security Limitation (`BLOCKERS.md`):** On `/api/ai/chat`, `server/index.ts` validates evidence schema/URLs (`normalizeEvidence`) and serializes it inside `<evidence_json>` as untrusted reference text, **but trusts that the client honestly retrieved those excerpts from `ragEngine`**. Server-side retrieval or HMAC-signed evidence is required before multi-tenant production.

---

## 18. API Specifications (Implemented vs. Proposed)

### 18.1 Implemented Server Endpoints (`server/index.ts` — Verified)

| Method | Endpoint | Auth Required | Purpose & Actual Behavior |
|---|---|---|---|
| `GET` | `/api/health`, `/api/status` | No | Returns `online`, uptime, timestamp, truthful PostgreSQL `driver`/`connectedToPostgres`/`latencyMs`, and in-memory counts. |
| `GET` | `/api/ai/status`, `/api/ai/providers` | No | Lists configured free/local providers (`configured`, `cooldownRemainingMs`, counters) without exposing API keys. |
| `POST` | `/api/ai/chat` | `interns_os`: **Bearer + Role (`intern`/`team_lead`/`admin`) + `evidence > 0` (`422`)**; `public`: No | Validates JSON (1 MB max, max 20 msgs, 6000 chars/msg), builds untrusted evidence prompt, routes across configured providers, returns `503`/`502` on unavailability. |
| `POST` | `/api/auth/register` | No | Creates `candidate` or `intern` only (`admin`/`team_lead` -> `400`), hashes password with `scrypt`, returns `409` on duplicate email. |
| `POST` | `/api/auth/login` | No | Verifies `scrypt` (or upgrades legacy `hash_*`), returns generic `401` on invalid credentials, issues `tok_...` (SHA-256 stored in DB/Map). |
| `GET` | `/api/auth/me` | Bearer Token | Resolves active hashed/legacy token; returns session user profile. *(Present on server; not currently called by frontend.)* |
| `POST` | `/api/auth/logout` | Optional Bearer Token | Deletes SHA-256/raw token from `state.sessions` & PostgreSQL `sessions`. |
| `GET` | `/api/tasks` | Bearer Token | Returns all tasks for `admin`; returns only `intern_id === session.internId` tasks for interns. |
| `POST` | `/api/tasks/:id/proof` | Bearer Token + Task Ownership | Validates `http(s)` `proofUrl` and `notes` (≤4000 chars); returns `404` for nonexistent or non-owned tasks; sets status `submitted`. |

### 18.2 Client-External Requests & Baseline Proposed Endpoints (`NI`)
- **Frontend External Enrichment:** `searchService.ts` calls `https://api.duckduckgo.com/?q=...&format=json&no_html=1&skip_disambig=1` (2.5s timeout, static Google/DDG link fallback on error).
- **Proposed Original SRS Endpoints NOT Implemented on `server/index.ts` (`NI`):** `POST/GET/PATCH /api/admin/documents*`, `POST/GET/PATCH /api/escalations*`, `GET/PATCH /api/hr/*`, `POST /api/meeting-requests`, `GET /api/tl/tasks`, `PATCH /api/tl/tasks/:id/review`, `GET /api/intern/*`, `POST /api/hr/certificates`.

---

## 19. Security and Privacy Requirements

1. **Client Bundle Secret Hygiene (`IV`):** `src/test/ai-security-boundary.test.ts` fails if `src/` uses `import.meta.env`, provider keys, or direct LLM provider URLs.
2. **XSS & Link Safety (`IV`):** Zero `dangerouslySetInnerHTML`, `eval()`, or `innerHTML` in `src/`. Assistant markdown renders through pure React elements. All `_blank` external anchors use `rel="noopener noreferrer"` or `rel="noreferrer"`.
3. **Open-Redirect Defense (`IV`):** `getPostLoginDestination` (`src/services/authRouting.ts`) validates `from.pathname` starts with `/` and rejects both `//` and `\`.
4. **Server Crypto & Session Storage (`IV`):** Salted `scrypt` (`N=16384, r=8, p=1`), `timingSafeEqual`, and SHA-256 hashed session tokens in `server/security.ts`.
5. **Known Security Limitations (`MD` / `BD`):**
   - Browser sessions use `localStorage` bearer tokens (accessible to XSS scripts if a vulnerability were introduced) rather than HttpOnly `SameSite` cookies.
   - Offline client fallback (`databaseService.ts`) uses a deterministic 32-bit integer hash (`hash_*`) — strictly prototype-only.
   - `vercel.json` lacks `Content-Security-Policy`, `Strict-Transport-Security`, `Referrer-Policy`, and `Permissions-Policy` headers (though `server/index.ts` emits all except CSP).
   - Server `/api/ai/chat` relies on client-supplied `evidence` excerpts (`BLOCKERS.md`).

---

## 20. UI/UX and Responsive Requirements

- **Design System (`tailwind.config.js`, `src/tokens/index.ts`):** Dark-first canvas (`#111827`), elevated surface (`#1f2937`), Interns OS dark chrome (`#080808`), Electric Blue (`#2563eb`), Solar Orange (`#f97316`), Teal (`#2dd4bf`), Purple (`#c084fc`), typography **Plus Jakarta Sans**.
- **Theme Engine (`ThemeContext.tsx`):** Toggles `<html data-theme="light|dark">` persisted to `localStorage` (`uptoskills-theme`). **Gap:** Light-mode CSS/Tailwind color overrides are incomplete across dark-hardcoded components (`NI`).
- **Accessibility:** Zero invalid `<Link><Button>` or `<a><Button>` interactive nestings (`Button.tsx` `getButtonClasses`). Proper `<main>` header clearances (`pt-24` / `pt-[65px]`), native interactive controls, `htmlFor`/`id` bindings, `aria-label`/`aria-expanded`, `role="alert"`, `role="dialog"`. Missing skip-to-content link, `prefers-reduced-motion`, and automated `axe-core` audit.

---

## 21. Testing and Verification Report

All commands below were re-executed on the **final state** (28 Nov 2026) and exited cleanly:

| Verification Check | Exact Command / Tool | Latest Observed Result | True Scope & Coverage Honesty |
|---|---|---|---|
| **Strict TypeScript + Unused Check** | `npx tsc --noEmit --noUnusedLocals --noUnusedParameters` | **PASS (`0` errors, exit `0`)** | All `src/` `.ts` & `.tsx` files. |
| **Server TypeScript Check** | `npm run typecheck:server` (`tsc -p tsconfig.server.json --noEmit`) | **PASS (`0` errors, exit `0`)** | All non-test `server/**/*.ts` files. |
| **Automated Vitest Suite** | `npm test` (`vitest run`, v2.1.9) | **PASS (`20/20` files, `159/159` tests in `2.50s`)** | `17` `src/test/*.test.ts` + `3` `server/*.test.ts` in Node environment (`0` skipped or weakened tests; adds `+1` `page-titles.test.ts` test block and backslash assertion in `auth-flow.test.ts` over the 27 Nov `158` checkpoint). |
| **Production Vite Build** | `npm run build` | **PASS (`0` errors, built in `3.70s`)** | `1,659` modules -> `112` files in `dist/assets/`; main JS `index-BjNs9etg.js` `215.23 kB` (`66.79 kB` gzip), CSS `index-12W9TKPP.css` `72.44 kB` (`11.80 kB` gzip). |
| **Headless Chromium Browser Suite** | Playwright + Chrome against final `dist/` (`verify-browser.cjs` with SPA rewrite matching `vercel.json`) | **PASS (`45/45` viewport checks, `10/10` E2E flows; `0` overflows, `0` console errors, `0` page errors, `0` broken images)** | **Coverage honesty:** **13 routes** tested across viewports (`3 × 5 + 9 × 3 + 1 × 3 = 45`) + **4 additional desktop Interns OS routes** inspected during E2E flows = **17 distinct live-rendered routes**. Remaining `~110` of `127` declared routes are source/manifest verified via Vitest (`all-routes-coverage.test.ts`, `internops-routes-audit.test.ts`), **NOT** individually browser-tested. |
| **Static Security & Dependency Audit** | `ai-security-boundary.test.ts`, JSX/DOM grep, `npm audit --omit=dev` | **PASS (`0` XSS/secret leaks)**; `2` moderate `npm audit` advisories | Advisories affect `react-router` / `react-router-dom` `6.28.0` (requires major v6->v7 migration). Live external LLM APIs & PostgreSQL cloud instance **NOT tested** with live credentials. |

---

## 22. Requirement Traceability Matrix (Original Baseline -> SRS Requirements -> Evidence)

| Original ID | Original Requirement Summary | Final SRS ID(s) | Status | Verification / Source Evidence |
|---|---|---|---|---|
| `ORIG-FR-01` | Chat UI for public & Interns OS | `SRS-AI-01`, `SRS-AI-02` | **IV** | `PublicAIAssistant`, `InternsOSAIAssistant`, `/assistant`, `/interns-os/assistant`. |
| `ORIG-FR-02` | Non-empty & length-bounded questions | `SRS-AI-05`, `SRS-AI-03` | **IV** | Submit disabled when empty; 4000-char client slice, 6000-char server validation. |
| `ORIG-FR-03` | RAG search over indexed approved knowledge | `SRS-AI-06`, `SRS-AI-07` | **IV (Prototype)** | Lexical `local-hash-v1` + BM25; Atlas Vector DB not used (**OOS**). |
| `ORIG-FR-04` | Grounded answers without fabrication | `SRS-AI-04`, `SRS-AI-08` | **IV** | Interns OS rejects empty evidence (`422` server / fallback local); public marks general answers `grounded: false`. |
| `ORIG-FR-05` | Show source document title & section | `SRS-AI-08` | **IV** | Retrieval-derived citations rendered with section & source links. |
| `ORIG-FR-06`–`08` | Company, applications & intern guidelines corpus | `SRS-AI-01`, `02`, `10` | **IV (Seeded) / BD** | 25 built-in prototype docs; official approved corpus (`D-02`) pending TL. |
| `ORIG-FR-09`–`10` | Admin PDF upload, validation, extraction | `SRS-AI-10` | **NI / OOS** | `AdminKnowledgeBasePage` supports pasted text only; no PDF upload/OCR/server API. |
| `ORIG-FR-11` | Document lifecycle (activate/deactivate/update) | `SRS-AI-10` | **NI** | Add + live re-index exist; deactivate/replace/soft-delete UI & `/api/admin/documents` missing. |
| `ORIG-FR-12` | Inadequate-evidence fallback | `SRS-AI-08` | **IV** | Honest uncertainty message + Team Lead/Requests referral or search links. |
| `ORIG-FR-13`–`15` | HR escalation categories, emails & resolution | `SRS-HR-01` | **MD / NI** | Local UI form only; no `/api/escalations`, HR review UI, or SMTP. |
| `ORIG-FR-16`–`17` | Meeting scheduling & calendar integration | `SRS-HR-02` | **MD / NI** | Static Google Meet cards; no calendar API or persistence (`D-07`). |
| `ORIG-FR-18` | Multi-turn conversation context | `SRS-AI-01`, `02`, `05` | **IV** | Up to 10 turns sent in `aiProvider` & context resolution tested in `conversational-intelligence.test.ts`. |
| `ORIG-FR-19` | User feedback on answers | `SRS-AI-10` | **NI** | No thumbs-up/down or comment capture in chat UI. |
| `ORIG-FR-20` | Server audit logging & retention policy | `SRS-NFR-09` | **NI** | No persistent AI/audit log store or retention job (`D-09`). |
| `UTS-F01`–`23` | Public website, jobs, AI career tools, leagues, verify | `SRS-PUB-01`–`06`, `SRS-AUTH-01`–`06` | **IV (UI) / MD / NI** | Routes/simulators UIs built; payments (`/subscription`), real resumes/OAuth, recruiter portals **MD/NI**. |
| `IOS-F01`–`25` | Interns OS workspace, tasks, ratings, notices, staff boundaries | `SRS-IOS-01`–`08`, `SRS-HR-03` | **IV (Core) / MD / NI** | Core tasks/proofs/auth implemented client+server; attendance/certs/team/HR/MFA **MD/NI**. |

---

## 23. Implementation Status Matrix (All 43 Formal Requirements)

Across all **43 requirements** (`33` Functional Requirements `SRS-PUB/AUTH/IOS/AI/HR-*` + `10` Non-Functional Requirements `SRS-NFR-*`), grouped by primary classification:

| Primary Classification | Count | Percentage | Included Requirement IDs |
|---|---:|---:|---|
| **Implemented & Verified (`IV`, with documented `BD`/`MD`/`NI` qualifiers in §§10–11)** | **31** | **72.1%** | `SRS-PUB-01,02,03,06` (`4`); `SRS-AUTH-01..05` (`5`); `SRS-IOS-01..04,07,08` (`6`); `SRS-AI-01,02,04..09` (`8`); `SRS-NFR-01..04,06..09` (`8`) |
| **Implemented, Not Independently Verified (`INV`)** | **4** | **9.3%** | `SRS-IOS-06`, `SRS-AI-03`, `SRS-NFR-05`, `SRS-NFR-10` |
| **Mock / Demo Primary (`MD`)** | **6** | **14.0%** | `SRS-PUB-04`, `SRS-PUB-05`, `SRS-AUTH-06`, `SRS-IOS-05`, `SRS-HR-01`, `SRS-HR-02` |
| **Not Implemented Primary (`NI`)** | **2** | **4.6%** | `SRS-AI-10` *(partial `IV` text ingestion, primary baseline PDF/feedback/lifecycle `NI`)*, `SRS-HR-03` |
| **Total Formal Requirements** | **43** | **100.0%** | **All 33 Functional + 10 Non-Functional requirements accounted for (`31 + 4 + 6 + 2 = 43`)** |

---

## 24. Known Limitations and Risks

1. **Static Deployment Lacks Backend (`BD` / Critical Risk):** `vercel.json` serves only the Vite SPA (`dist/`) and rewrites every path to `index.html`. Live `/api/auth/*`, `/api/tasks*`, and `/api/ai/*` are unavailable unless `server/index.ts` is hosted (serverless functions or separate Node container).
2. **Client-Supplied RAG Evidence (`Security Risk`):** `/api/ai/chat` validates shape/URLs of `evidence` submitted by the browser rather than retrieving/signing chunks on the server. A modified client could supply fabricated `evidence` excerpts for `/api/ai/chat`.
3. **Demo Auth Hash & `localStorage` Tokens (`Security Risk`):** Fallback browser auth (`databaseService.ts`) uses a deterministic 32-bit toy hash, and bearer tokens live in `localStorage`. Real production deployment must remove demo fallback auth and migrate to HttpOnly, `Secure`, `SameSite` cookies + CSRF.
4. **PostgreSQL Unused Schema Tables & Process-Local State (`Operational Risk`):** `requests`, `competitions`, and `knowledge_documents` exist in `server/db/schema.sql` but are not queried by `server/index.ts`. `RateLimiter`, AI cooldowns, and fallback sessions live in single-process memory (`Map`).
5. **Lexical RAG & Missing Document Lifecycle (`AI Quality Risk`):** `local-hash-v1` cannot handle synonyms/cross-lingual semantics as well as neural embeddings. No PDF ingestion/OCR, no document soft-delete/deactivate UI, and no user answer-feedback loop exist.
6. **External AI Providers Unverified (`Operational Risk`):** No Gemini, Groq, OpenRouter, or Ollama credentials were active during verification; free-tier latency and availability are unverified.
7. **Unverified Authenticated Staff / Mock Interns OS Modules:** Attendance tracking, certificates issuance, meetings booking, HR escalations, team rosters, and 10 staff consoles are static/mocked or boundary shells (`ND-14`).
8. **UI/Accessibility/Dependency Gaps:** Incomplete light theme (dark Tailwind classes remain); Admin KB Tab 4 DB telemetry is static; missing skip-to-content link, `prefers-reduced-motion`, and automated `axe-core`/Lighthouse audits; 2 moderate production advisories in `react-router-dom` `6.28.0`.

---

## 25. Dependencies and Future Improvements

### Immediate Pre-Production Fixes
1. **Deploy API Gateway & Database:** Containerize or adapt `server/index.ts` alongside managed PostgreSQL (`DATABASE_URL`), wiring `/api/*` routing outside Vite dev proxy.
2. **Server-Side Evidence Retrieval/Signing:** Move `ragEngine` indexing and `knowledge_documents` queries onto the backend (or PostgreSQL `pgvector`) so `/api/ai/chat` never trusts unsigned client evidence.
3. **Remove Browser Demo Auth & Harden Sessions:** Disable `databaseService` fallback login in production builds and switch to HttpOnly cookie sessions + CSRF + CSP header in `vercel.json`.

### Short-Term Roadmap
4. Implement `/api/escalations`, `/api/meeting-requests`, `/api/admin/documents` (PDF upload + size/MIME verification + activate/deactivate), and persistent audit logs (`ORIG-FR-09`–`20`).
5. Upgrade `react-router-dom` v6 -> v7 to clear production advisories; run `axe-core` WCAG 2.1 AA audit and Lighthouse CWV profiling; complete light-theme tokens or remove unused toggle.

---

## 26. Team Responsibilities and Work Breakdown

Preserved from original Technical Audit Document 13 (`C:\UpToSkills-V2\audit\UpToSkills_Technical_Audit.md` L1074–L1103) adjusted transparently to current codebase ownership:

| Member Role | Original / Target Ownership | Current Implementation Ownership in Repo |
|---|---|---|
| **Member 1 — Project Lead / System Coordinator** | Gate 0 decisions (`D-01`–`D-14`, `ND-01`–`ND-14`), architecture freeze, PR review, risk tracking | Reviews `docs/UpToSkills_Final_SRS.md` & signs off open decisions (§27) |
| **Member 2 — UI/UX Designer & Frontend Lead** | Design system tokens, auth pages, landing, internship discovery | `tailwind.config.js`, `src/tokens/`, `Button.tsx` (`getButtonClasses`), `AuthPages.tsx`, `HomePage.tsx`, `InternshipsPage.tsx` |
| **Member 3 — Frontend Developer A** | Student dashboard, profile, application tracking, workspace UI | `UserDashboardPage.tsx`, `InternsDashboardPage.tsx`, `InternsProfilePage.tsx`, `InternsTasksPage.tsx` |
| **Member 4 — Frontend Developer B** | AI career tools UI, leagues/arena, certificate verification | `AIInterviewPage`, `AIAssessmentPage`, `AIResumeBuilderPage`, `Leagues*`, `Arena*`, `CertificateVerifyPage` |
| **Member 5 — Backend Developer A** | Auth endpoints (`scrypt`, tokens, RBAC), user/internship CRUD | `server/security.ts`, `server/index.ts` (`/api/auth/*`); internship/profile CRUD **pending** |
| **Member 6 — Backend Developer B** | Interns OS backend (tasks, attendance, streak/XP APIs) | `server/index.ts` (`/api/tasks`, `/api/tasks/:id/proof`); attendance/ratings/team APIs **pending** |
| **Member 7 — Backend Developer C (Data)** | DB schema, indexes, migrations, escalation & cert APIs | `server/db/postgres.ts`, `server/db/schema.sql` (PostgreSQL replaced planned MongoDB); escalation/cert APIs **pending** |
| **Member 8 — AI/ML Engineer** | RAG chunking, embeddings, vector search, LLM router, hallucination safeguards | `ragEngine.ts`, `kdOrchestrator.ts`, `server/ai/*`; server-side retrieval/PDF/eval **pending** |
| **Member 9 — Full-Stack Integration** | Escalation UI+API, meeting request, Admin KB doc lifecycle, HR consoles | `AdminKnowledgeBasePage.tsx`, `InternsOSAdditionalPages.tsx`; HR/meeting APIs **pending** |
| **Member 10 — QA & DevOps Engineer** | CI/CD, Vercel + backend hosting, env vars, Vitest, Playwright, OWASP/a11y audit | `vercel.json`, `src/test/*`, `server/*.test.ts`, headless Chrome suite; `axe-core` & CI pipeline **pending** |

---

## 27. TL Decisions and Open Questions (`D-01`–`D-14` & `ND-01`–`ND-14` Reconciliation)

1. **`D-10` / API Hosting Architecture (Critical):** Approve deploying `server/index.ts` as Vercel Serverless Functions vs. standalone Node/Docker container (Render/Railway) so `/api/*` operates in production.
2. **`D-04` / Final Database Confirmation:** Formally sign off on **PostgreSQL** (`pg` + `schema.sql`, optionally with `pgvector`) replacing the original SRS v1.0 **MongoDB Atlas** proposal, and confirm wiring of `requests`, `competitions`, and `knowledge_documents` tables.
3. **`D-05` / Production Auth & Cutover:** Approve migrating `localStorage` bearer tokens to HttpOnly `SameSite` cookies + CSRF, and specify when to disable `databaseService.ts` offline demo auth fallback.
4. **`D-02` & `D-08` / Corpus Governance & PDF/OCR Pipeline:** Provide official approved UpToSkills/Interns OS documents, move evidence retrieval/signing server-side, and decide whether Admin PDF upload requires text-only parsing first or OCR.
5. **`D-03` / Live AI Provider Selection:** Supply authorized free-tier/production credentials for Gemini/Groq/OpenRouter `:free` or private Ollama to run live provider benchmarks.
6. **`D-01`, `D-06`, `D-07`, `D-13`, `D-14` & `ND-02`–`ND-14`:** Confirm Interns OS elevated role scoping (`team_lead`, `HR`, `senior_tl`, impersonation `ND-05`), HR escalation routing/SMTP (`D-06`), Calendar API scope (`D-07`), Razorpay checkout scope (`D-11`), certificate registry/IPFS (`D-13`), retention/CSP/HSTS headers (`D-09`), `react-router-dom` v7 upgrade, and Light Mode removal vs. completion.

---

## 28. Acceptance Criteria

### 28.1 Prototype Handover Acceptance Criteria (Current Checkpoint Status)

| Criterion | Required Evidence | Status |
|---|---|---|
| Strict Client & Server TypeScript (`0` errors, unused checked) | `npx tsc --noEmit --noUnusedLocals --noUnusedParameters` & `typecheck:server` = exit `0` | **PASS** |
| Full Automated Test Suite | `npm test` (20/20 files, 159/159 tests, 0 skipped/weakened assertions) | **PASS** |
| Production Bundle Build | `npm run build` clean (1,659 modules, 112 assets) | **PASS** |
| Headless Browser Multi-Viewport & E2E Flows | 45/45 viewport checks + 10/10 interactive flows (`0` console/page errors under SPA rewrite, `0` overflows, `0` broken images) | **PASS (Sampled Routes)** |
| Zero Browser Secrets / XSS / Nested Link-Buttons | `ai-security-boundary.test.ts`, static scans (`0` violations) | **PASS** |
| Honest Documentation & Scope Transparency | All `MD`/`BD`/`NI`/`INV` gaps disclosed in `UpToSkills_Final_SRS.md` | **PASS** |

### 28.2 Production Launch Gate Criteria (Pending TL Decisions & Implementation)
1. Deployed `/api/*` backend connected to managed PostgreSQL with SSL and persistent rate/session storage.
2. Demo `localStorage` auth fallback disabled in production builds; HttpOnly cookie auth + CSRF enabled.
3. Server-side RAG retrieval/evidence signing + Admin document upload/lifecycle + Audit logging live.
4. Live free/approved AI provider integration tests passing with real credentials and timeout budgets.
5. CSP + HSTS headers verified; `react-router-dom` advisories resolved; `axe-core` WCAG 2.1 AA and Lighthouse checks passing across core routes.

---

## 29. Deployment and Handover Instructions

### 29.1 Local Verification Setup
```powershell
cd "C:\Users\SAMSUNG USER\OneDrive\Documents\Default Project\uptoskills-recreation"
npm install
Copy-Item .env.example .env   # Optional; configure DATABASE_URL & AI_* keys if testing server live
npm run server                # Starts Node API on http://localhost:5000
npm run dev                   # Starts Vite SPA on http://localhost:3000 (proxies /api -> :5000)
```

### 29.2 Static Vercel Deployment (`vercel.json`)
- Build command: `npm run build`; output directory: `dist`; rewrite `/(.*)` -> `/index.html`.
- Note: Static hosting deploys only the frontend SPA in local grounded fallback mode until `/api/*` functions or an external origin + `CORS_ORIGINS` are configured.

### 29.3 Git Repository Handover Notes (Manual Review Required)
- Working tree intentionally remains **uncommitted** on `master` (`a4675d9`): **61 modified tracked files** and **11 untracked entries** (combining `2026-11-27` server/AI/RAG hardening changes, `2026-11-28` frontend/accessibility fixes, and final SRS/prompt docs). Review `git status` and commit selectively onto an approved feature/release branch per team Git policy.

---

## 30. Glossary and References

### 30.1 Glossary
- **BM25:** Okapi BM25 lexical relevance ranking formula (`k1=1.5`, `b=0.75`).
- **`local-hash-v1`:** Deterministic 256-dimensional FNV-1a hashed bag-of-words/bigrams cosine vector used offline without neural APIs.
- **Interns OS:** Internal operational workspace for interns, leads, and HR staff (`/interns-os/*`).
- **SPA Fallback:** Serving `index.html` on unmatched client paths (`vercel.json` rewrite) and falling back to local client stores when `/api/*` returns non-JSON/network errors.

### 30.2 Source References
- `package.json`, `tsconfig.json`, `tsconfig.server.json`, `vite.config.ts`, `tailwind.config.js`, `vercel.json`, `.env.example`, `README.md`
- `src/App.tsx`, `src/services/*`, `src/pages/*`, `src/components/*`, `src/test/*`
- `server/index.ts`, `server/security.ts`, `server/db/{postgres.ts,schema.sql}`, `server/ai/{router.ts,providers.ts,prompts.ts,types.ts}`, `server/*.test.ts`
- `docs/Frontend_SRS.md`, `docs/progress/{MASTER-PROGRESS,QUALITY-REPORT,SECURITY-AI-RAG-HARDENING-2026-11-27,BLOCKERS,NEXT-ACTIONS,DAILY-LOG,CODEX-HANDOFF-AUDIT}.md`
- `C:\UpToSkills-V2\{audit\UpToSkills_Technical_Audit.md, reports\01-audit-validation.md, reports\02-feature-traceability.md, reports\04-unresolved-decisions.md, reports\05-implementation-plan.md}` (strictly read-only)
