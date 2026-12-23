# Interns OS Feature Inventory — M0 Evidence Freeze

**Platform:** UpToSkills Interns OS  
**Status:** Client-route evidence only. No authenticated feature was verified.  
**Data rule:** Future prototype records must be synthetic. No real intern data.

## 1. Evidence labels

| Label | Meaning |
|---|---|
| `Public route observed` | Route string exists in the public client bundle; page not necessarily rendered. |
| `Client guard` | `allowedRoles` declaration in the client; server enforcement unknown. |
| `Redirect target` | Login/role logic sends a role to this route. |
| `Not verified` | Requires an authenticated or staff session that was not available. |
| `Not observed` | No route, chunk, or behavior found in public evidence. |
| `UNKNOWN` | Evidence does not establish the feature. |

## 2. Core feature inventory

| ID | Feature | Domain | Route / module | Evidence | Access status | Prototype treatment | Unknowns |
|---|---|---|---|---|---|---|---|
| IOS-F01 | Login | Authentication | `/login` | Login shell + published route | Public shell observed | Build UI; mock auth until approved | Errors, MFA, session policy |
| IOS-F02 | Registration | Authentication | `/register` | Client route | Not verified | Build UI with synthetic data | Validation, approval workflow |
| IOS-F03 | Password reset | Authentication | `/forgot-password`, `/reset-password` | Client routes | Not verified | Build UI with mock email | Token lifecycle, expiry |
| IOS-F04 | Interview application | Interview | `/interview` | Route + `InterviewApplication` chunk | Not verified | Build form UI with synthetic data | Fields, uploads, review workflow |
| IOS-F05 | Intern dashboard | Intern Workspace | `/dashboard` | Route + default redirect | Not verified | Build with synthetic tasks/metrics | Widgets, data sources, role variants |
| IOS-F06 | Tasks | Tasks/Performance | `/tasks` | Route + `Tasks` chunk + guard | Not verified | Build list/detail/submission | Status model, deadline rules |
| IOS-F07 | Task proof submission | Tasks/Performance | `/tasks` | Route + chunk; mechanics unverified | Not verified | Build proof form with synthetic data | Server timestamp, resubmission |
| IOS-F08 | Task review / grading | Tasks/Performance | `/tasks` (staff guard) | Client guard; no dedicated route | Not verified | Build review UI with synthetic data | Rubric, SLA, self-review rule |
| IOS-F09 | Attendance | Attendance/Leave | `/attendance` | Route + `Attendance` chunk | Not verified | Build calendar/log with synthetic data | Check-in method, overrides |
| IOS-F10 | Ratings / performance | Tasks/Performance | `/ratings` | Route + `Ratings` chunks | Not verified | Build ratings table | Scoring model, visibility |
| IOS-F11 | Certificates | Certificates | `/my-certificates` | Route + chunk | Not verified | Build list/download with mock PDF | Issuance, verification ID |
| IOS-F12 | Requests / escalation | Requests/Support | `/requests` | Route + `Requests` chunk | Not verified | Build form/status with synthetic data | Categories, routing, SLA |
| IOS-F13 | Meetings | Meetings/Team | `/meetings` | Route + `Meetings` chunk | Not verified | Build list/request | Calendar integration, approvals |
| IOS-F14 | Team | Meetings/Team | `/team` | Route + `DashboardLayout` | Not verified | Build team view | Hierarchy, visibility, cohort model |
| IOS-F15 | Notices | Notices/Notifications | `/notices` | Route + `Notices` chunk | Not verified | Build list/detail | Audience targeting, expiry |
| IOS-F16 | Notifications | Notices/Notifications | `/notifications` | Route + `Notifications` chunk | Not verified | Build notification panel | Realtime stack, triggers |
| IOS-F17 | Profile / settings | Intern Workspace | `/profile` | Route + `Profile` chunk | Not verified | Build profile editor | Editable fields, preferences |
| IOS-F18 | AI assistant | AI Assistant | `/assistant` | Route + `InternOpsAssistant` chunk | Not verified | Build UI; separate RAG prototype | Backend, corpus, citations |
| IOS-F19 | HR management | Staff/Admin | `/hr-management` | `HR_MANAGEMENT` redirect | Not verified | Build only after authorized capture | Data scope, cohort isolation |
| IOS-F20 | Senior TL portal | Staff/Admin | `/senior-tl/portal` | `SENIOR_TL` redirect | Not verified | Build only after authorized capture | Team scope, review actions |
| IOS-F21 | Intern data | Staff/Admin | `/intern-data` | Route + chunk + staff guard | Not verified | Build table/filters with synthetic data | Field set, export, PII controls |
| IOS-F22 | Registrations | Staff/Admin | `/registrations` | Route + staff guard | Not verified | Build review/approval UI | Workflow, approvals |
| IOS-F23 | Smart import | Data/Import | `/smart-import` | Route + `ImportCenter` + guard | Not verified | Build upload/mapping/preview | Formats, validation, rollback |
| IOS-F24 | Email integration | Email Integration | `/email-integration`, `/email-categories` | Routes + `ADMIN` guard | Not verified | Build settings UI with mock provider | Provider, templates, permissions |
| IOS-F25 | Sessions | Staff/Admin | `/sessions` | Route + `Sessions` chunk | Not verified | Build session list | Meaning, revocation, audit |
| IOS-F26 | Social hub | Social/Community | `/social`, `/social/:tab` | Routes + `SocialHub` chunk | Not verified | Build shell with synthetic content | Tabs, posting, moderation |
| IOS-F27 | Public content | Public Content | `/news`, `/knowledge`, `/media`, `/events`, `/communities`, `/discussions`, `/opportunities`, `/leagues` | Routes + public chunks | Not rendered | Build shells after capture | Content models, search, access |
| IOS-F28 | Certificate verification | Certificate Verification | `/verify/certificate/:token` | Route + `VerifyCertificate` chunk | Not rendered | Build result states with mock token | Token format, registry, privacy |
| IOS-F29 | Feature flags | Staff/Admin | `/feature-flags` | Path string + `useFeatureFlag` | UNKNOWN | Design extension point only | Owner, lifecycle, rollout |
| IOS-F30 | Portal handoff | Cross-product | `/api/v1/public/portal-entry/verify` | Token POST 200 + client string | Contract UNKNOWN | Design contract only | Token format, TTL, replay protection |
| IOS-F31 | Impersonation | Staff/Admin | `/auth/impersonation/redeem` | Client path string | UNKNOWN; excluded | Do not implement | Policy, consent, audit |
| IOS-F32 | MFA | Authentication | No challenge observed | Audit-derived only | Not observed | Do not claim; extension point | Enforcement, provider, recovery |
| IOS-F33 | IPFS certificate registry | Certificates | No route/CID evidence | Audit-derived only | Not observed | Conventional registry first | Provider, immutability |
| IOS-F34 | Onboarding | Onboarding | `/onboarding` (audit path) | Not found | Not observed | Mark UNKNOWN | Existence, checklist, approval |
| IOS-F35 | Leave | Attendance/Leave | `/leave` (audit path) | Not found; `/requests`/`/attendance` may cover | Not observed | Model as request type only if evidenced | Existence, evidence, approval |
| IOS-F36 | Human support desk | Requests/Support | `/human-support` (audit path) | Not found; `/contact`/`/requests` exist | Not observed | Mark UNKNOWN | Channels, roster, SLA |
| IOS-F37 | Intern of the Month | Recognition | No route | Audit-derived only | Not observed | Exclude until evidenced | Nomination, criteria, certificate |
| IOS-F38 | Streak tracking | Tasks/Performance | No route | Audit-derived only | Not observed | Exclude or mock as dashboard metric | Definition, timezone |
| IOS-F39 | Audience context selector | AI Assistant | No client evidence | Audit prototype only | Not observed | Do not implement until assistant captured | Options, role mapping |
| IOS-F40 | Conversation history | AI Assistant | No client evidence | Audit prototype only | Not observed | Do not implement until assistant captured | Persistence, retention |

## 3. Role and permission evidence

**Observed constants:** `ADMIN`, `SUPER_ADMIN`, `HR`, `HR_MANAGEMENT`, `MANAGEMENT`, `SENIOR_TL`, `TL`, `CAPTAIN`, `INTERN`.

**Not observed as distinct constants:** `APPLICANT`, `NEW_INTERN`, `ACTIVE_INTERN`.

The audit’s permission matrix is **not adopted** as fact. Server-side enforcement, cohort isolation, and data visibility require authorized verification.

## 4. Prototype scope rule

A feature may be prototyped with synthetic data only when:

1. Its route or client module is evidenced, or
2. It is explicitly labeled as an assumed/hypothetical feature in the unknown register.

Do not present a synthetic workflow as observed company behavior. Do not use real intern records, messages, ratings, certificates, or tickets.

## 5. Related manifests

- `docs/m0/manifests/internops-features.csv` — 40 feature rows.
- `docs/m0/manifests/internops-routes.csv` — 47 route rows.
- `docs/m0/02-internops-route-inventory.md` — route evidence and access status.
