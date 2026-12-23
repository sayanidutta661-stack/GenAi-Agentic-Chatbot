# Interns OS Route Inventory — M0 Evidence Freeze

**Platform:** UpToSkills Interns OS (`https://internops.uptoskills.com`)  
**Inventory date:** 21 November 2026  
**Evidence:** public client bundles, login shell, robots/sitemap, role constants, and login redirect logic recorded in the audit validation reports.  
**Status:** Route strings inventoried from public client artifacts. **No authenticated Interns OS page was verified or captured in this task.**

## 1. Access caveat

No authorized-session evidence was supplied with this M0 task. The user’s actual Interns OS access scope must be confirmed before any authenticated capture.

Therefore:

- Public route strings below are **observed client artifacts**, not proof of server authorization.
- Authenticated routes are marked **NOT VERIFIED**.
- Staff/admin routes are marked **NOT VERIFIED — staff authorization required**.
- Page content, layout, interactions, and responsive behavior remain **UNKNOWN** unless explicitly noted.
- No real intern data may be used. Future prototype data must be synthetic.

## 2. Summary

| Item | Result |
|---|---|
| Page route strings inventoried | **47** |
| Public/unauth route strings | 19 |
| Authenticated intern route strings | 22 |
| Staff/admin route strings | 6 |
| Login shell observed | 1 (`/login`) |
| Authenticated pages verified | **0** |
| New screenshots captured | **0** |
| Role constants observed | 9 |
| Capture status | **PENDING for all** |

## 3. Observed role constants

`ADMIN`, `SUPER_ADMIN`, `HR`, `HR_MANAGEMENT`, `MANAGEMENT`, `SENIOR_TL`, `TL`, `CAPTAIN`, `INTERN`

These are client-side declarations. Server-side RBAC is **UNKNOWN**.

### Observed login redirects

| Role / condition | Redirect |
|---|---|
| `HR_MANAGEMENT` | `/hr-management` |
| `SENIOR_TL` | `/senior-tl/portal` |
| Everyone else | `/dashboard` |
| `mustChangePassword` | `/profile` |

### Observed client guards

| Route | Allowed roles |
|---|---|
| `/intern-data` | `ADMIN`, `HR`, `HR_MANAGEMENT`, `MANAGEMENT`, `SENIOR_TL`, `TL`, `CAPTAIN` — `INTERN` excluded |
| `/smart-import` | `ADMIN`, `HR` |
| `/registrations` | `ADMIN`, `HR`, `HR_MANAGEMENT` |
| `/email-integration`, `/email-categories` | `ADMIN` |
| `/tasks`, `/attendance`, `/ratings`, `/my-certificates`, `/notices` | Broader arrays including `INTERN` |

Client guards do not prove API enforcement.

## 4. Public / unauthenticated routes

| ID | Route | Page label | Category | Access evidence | Access status | D/T/M | Recreation |
|---|---|---|---|---|---|---|---|
| IOS-01 | `/login` | Login | Authentication | Robots/sitemap; shell renders; title `InternOps — Workforce Platform` | Public shell observed | PENDING | Not started |
| IOS-02 | `/register` | Registration | Authentication | Client route string; published | Public route observed | PENDING | Not started |
| IOS-03 | `/forgot-password` | Forgot Password | Authentication | Client route string; published | Public route observed | PENDING | Not started |
| IOS-04 | `/reset-password` | Reset Password | Authentication | Client route string | Public route observed | PENDING | Not started |
| IOS-05 | `/interview` | Interview Application | Interview | Client route + `InterviewApplication` chunk; published | Public route observed | PENDING | Not started |
| IOS-06 | `/suggestions` | Suggestions | Public Content | Client route; published | Public route observed | PENDING | Not started |
| IOS-07 | `/news` | News | Public Content | Client route; published | Public route observed | PENDING | Not started |
| IOS-08 | `/discussions` | Discussions | Public Content | Client route; published | Public route observed | PENDING | Not started |
| IOS-09 | `/knowledge` | Knowledge | Public Content | Client route; published | Public route observed | PENDING | Not started |
| IOS-10 | `/media` | Media | Public Content | Client route; published | Public route observed | PENDING | Not started |
| IOS-11 | `/leagues` | Leagues | Public Content | Client route; published | Public route observed | PENDING | Not started |
| IOS-12 | `/league` | League Detail | Public Content | Client route; published | Public route observed | PENDING | Not started |
| IOS-13 | `/opportunities` | Opportunities | Public Content | Client route; published | Public route observed | PENDING | Not started |
| IOS-14 | `/communities` | Communities | Public Content | Client route; published | Public route observed | PENDING | Not started |
| IOS-15 | `/events` | Events | Public Content | Client route; published | Public route observed | PENDING | Not started |
| IOS-16 | `/privacy` | Privacy Policy | Public Content | Client route; published | Public route observed | PENDING | Not started |
| IOS-17 | `/terms` | Terms | Public Content | Client route; published | Public route observed | PENDING | Not started |
| IOS-18 | `/contact` | Contact | Public Content | Client route; support strings; published | Public route observed | PENDING | Not started |
| IOS-19 | `/verify/certificate/:token` | Certificate Verification | Certificate Verification | Client route + `VerifyCertificate` chunk | Public route observed; token/registry **UNKNOWN** | PENDING | Not started |

## 5. Authenticated intern routes

| ID | Route | Page label | Category | Access evidence | Access status | D/T/M | Recreation |
|---|---|---|---|---|---|---|---|
| IOS-20 | `/dashboard` | Intern Dashboard | Intern Workspace | Client route; default login redirect | **NOT VERIFIED** — auth required | PENDING | Blocked on capture |
| IOS-21 | `/social` | Social Hub | Social/Community | Client route + `SocialHub` chunk | **NOT VERIFIED** — auth required | PENDING | Blocked on capture |
| IOS-22 | `/social/:tab` | Social Hub Tab | Social/Community | Client route | **NOT VERIFIED** — auth required | PENDING | Blocked on capture |
| IOS-23 | `/tasks` | Tasks | Tasks/Performance | Client route + `Tasks` chunk + guard | **NOT VERIFIED** — auth required | PENDING | Blocked on capture |
| IOS-24 | `/notices` | Notices | Notices/Notifications | Client route + `Notices` chunk + guard | **NOT VERIFIED** — auth required | PENDING | Blocked on capture |
| IOS-25 | `/intern-data` | Intern Data | Staff/Admin | Client route + `InternData` chunk + staff guard | **NOT VERIFIED** — staff authorization required | PENDING | Blocked on capture |
| IOS-26 | `/smart-import` | Smart Import | Data/Import | Client route + `ImportCenter` chunk + `ADMIN`/`HR` guard | **NOT VERIFIED** — staff authorization required | PENDING | Blocked on capture |
| IOS-27 | `/my-certificates` | My Certificates | Certificates | Client route + `MyCertificates` chunk + intern guard | **NOT VERIFIED** — auth required | PENDING | Blocked on capture |
| IOS-28 | `/attendance` | Attendance | Attendance/Leave | Client route + `Attendance` chunk + intern guard | **NOT VERIFIED** — auth required | PENDING | Blocked on capture |
| IOS-29 | `/ratings` | Ratings | Tasks/Performance | Client route + `Ratings` chunks + intern guard | **NOT VERIFIED** — auth required | PENDING | Blocked on capture |
| IOS-30 | `/meetings` | Meetings | Meetings/Team | Client route + `Meetings` chunk | **NOT VERIFIED** — auth required | PENDING | Blocked on capture |
| IOS-31 | `/team` | Team | Meetings/Team | Client route + `DashboardLayout` | **NOT VERIFIED** — auth required | PENDING | Blocked on capture |
| IOS-32 | `/profile` | Profile | Intern Workspace | Client route + `Profile` chunk; `mustChangePassword` redirect | **NOT VERIFIED** — auth required | PENDING | Blocked on capture |
| IOS-33 | `/requests` | Requests | Requests/Support | Client route + `Requests` chunk | **NOT VERIFIED** — auth required | PENDING | Blocked on capture |
| IOS-34 | `/registrations` | Registrations | Staff/Admin | Client route + `ADMIN`/`HR`/`HR_MANAGEMENT` guard | **NOT VERIFIED** — staff authorization required | PENDING | Blocked on capture |
| IOS-35 | `/email-integration` | Email Integration | Email Integration | Client route + `ADMIN` guard | **NOT VERIFIED** — staff authorization required | PENDING | Blocked on capture |
| IOS-36 | `/email-categories` | Email Categories | Email Integration | Client route + `ADMIN` guard | **NOT VERIFIED** — staff authorization required | PENDING | Blocked on capture |
| IOS-37 | `/sessions` | Sessions | Staff/Admin | Client route + `Sessions` chunk | **NOT VERIFIED** — auth required; semantics **UNKNOWN** | PENDING | Blocked on capture |
| IOS-38 | `/notifications` | Notifications | Notices/Notifications | Client route + `Notifications` chunk | **NOT VERIFIED** — auth required | PENDING | Blocked on capture |
| IOS-39 | `/assistant` | AI Assistant | AI Assistant | Client route + `InternOpsAssistant` chunk | **NOT VERIFIED** — auth required; backend/RAG **UNKNOWN** | PENDING | Blocked on capture |
| IOS-40 | `/hr-management` | HR Management | Staff/Admin | Login redirect for `HR_MANAGEMENT` | **NOT VERIFIED** — staff authorization required | PENDING | Blocked on capture |
| IOS-41 | `/senior-tl/portal` | Senior TL Portal | Staff/Admin | Login redirect for `SENIOR_TL` | **NOT VERIFIED** — staff authorization required | PENDING | Blocked on capture |

## 6. Additional path strings

These are path strings in the public client bundle, not confirmed pages or APIs.

| ID | Path | Label | Evidence | Status |
|---|---|---|---|---|
| IOS-42 | `/auth/login` | Auth Login Path | Client path string | Path string only — behavior **UNKNOWN** |
| IOS-43 | `/auth/impersonation/redeem` | Impersonation Redeem | Client path string | Path string only — policy **UNKNOWN**; excluded |
| IOS-44 | `/feature-flags` | Feature Flags | Client path string + `useFeatureFlag` | Path string only — route/auth **UNKNOWN** |
| IOS-45 | `/notices/public` | Public Notices | Client path string | Path string only — API/route **UNKNOWN** |
| IOS-46 | `/client-error` | Client Error | Client path string | Path string only — behavior **UNKNOWN** |
| IOS-47 | `/verify-email` | Verify Email | Client path string | Path string only — behavior **UNKNOWN** |

Not inventoried as a page: `/api/v1/public/portal-entry/verify` is an API path string, not a UI route. The portal-entry token contract remains **UNKNOWN**.

## 7. Audit routes not found

These are not proven absent — role-specific code may be withheld or implemented elsewhere — but they are not supported as the live route contract.

| Audit route | Current evidence | Verdict |
|---|---|---|
| `/performance` | No `performance` string; `/ratings` and `/dashboard` exist | **UNKNOWN / superseded** |
| `/onboarding` | No route or chunk found | **UNKNOWN** |
| `/leave` | No route; `/requests` and `/attendance` may cover | **UNKNOWN** |
| `/human-support` | Not found; `/contact` and `/requests` exist | **UNKNOWN** |
| `/chat` | `/assistant` exists | Superseded |
| `/certificates` | `/my-certificates` exists | Superseded |
| `/interview-application` | `/interview` exists | Superseded |
| `/tl-dashboard` | `/senior-tl/portal` exists | Superseded |
| `/hr-dashboard` | `/hr-management` exists | Superseded |
| `/captain-dashboard` | `CAPTAIN` role exists; no dedicated path | **UNKNOWN** |
| `/management` | `MANAGEMENT` role exists; no dedicated path | **UNKNOWN** |
| `/settings` | `/profile` exists | Superseded |
| `/support` | `/requests` and `/contact` exist | Different function or superseded |

## 8. Related manifests

- `docs/m0/manifests/internops-routes.csv` — 47 routes with access evidence and capture status.
- `docs/m0/manifests/internops-features.csv` — 40 feature rows, including audit-only unknowns.
- `docs/m0/03-internops-feature-inventory.md` — readable feature inventory.
- `docs/m0/06-unknown-deviation-register.md` — access and evidence gaps.
