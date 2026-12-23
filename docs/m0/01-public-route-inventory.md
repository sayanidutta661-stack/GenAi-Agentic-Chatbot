# Public Route Inventory — M0 Evidence Freeze

**Platform:** UpToSkills public website (`https://uptoskills.com`)  
**Inventory date:** 21 November 2026  
**Evidence:** live `sitemap.xml`, live `sitemap-static.xml`, `robots.txt`, `manifest.json`, prior rendered landing-page evidence from 18 November 2026 (E-02/E-03), and public client artifacts recorded in the audit validation reports.  
**Status:** Route list complete for the 45-URL static sitemap. All 45 static routes and `/login` and `/register` have verified desktop, tablet, and mobile captures. Eight dynamic patterns have one public sample each at all three viewports. The profile pattern and eight other supplemental routes remain unrendered.

## 1. Summary

| Item | Result |
|---|---|
| Static sitemap URLs | **45** |
| Previously named in evidence | 42 |
| Previously unnamed URLs resolved from live sitemap | **3** |
| HTTP 200 generic SPA shell on 2026-11-21 | **45 of 45** |
| Route samples with rendered evidence | **55** (45 static + 2 supplemental + 8 dynamic samples) |
| Desktop default screenshots verified | **55 viewport + 55 full-page = 110** |
| Interaction-state screenshots verified | **14 viewport + 1 additional full-page; 14 distinct states** |
| Route-level titles / media-page metadata verified | **55** |
| Desktop / tablet / mobile capture status | **45 / 45 static routes, 2 / 10 supplemental auth routes, and 8 / 9 dynamic patterns sampled at all three viewports; 8 supplemental routes pending** |
| Supplemental public/utility routes identified | **10** |
| Dynamic detail URL patterns identified | **9** |
| Dynamic URLs counted across five sitemaps | **2,219** |

### Resolved previously unnamed URLs

The three URLs missing from the earlier 42-route list are now evidenced by the live static sitemap:

| Route | Status | Notes |
|---|---|---|
| `/campus-collaboration` | Published and rendered | Desktop title observed: “Campus Collaboration - College Company Partnership Platform \| Uptoskills”; tablet/mobile screenshots captured; interactions remain pending. |
| `/hire-better` | Published and rendered | Desktop title observed: “Hire Better - AI-Powered Recruitment Platform \| Uptoskills”; tablet/mobile screenshots captured; interactions remain pending. |
| `/college-services` | Published and rendered | Desktop title observed: “Best College Placement & Assessment Platform India \| Uptoskills Services”; tablet/mobile screenshots captured; interactions remain pending. |

### Important title caveat

Every static route returned the same raw shell title over HTTP on 2026-11-21:

`Uptoskills: India's AI-Powered Hiring & Career Ecosystem`

Hydrated browser captures confirmed route-specific titles or media-page metadata on all 45 static routes, 2 supplemental routes, and 8 dynamic examples. `/blog-shorts` rendered short-video details; playback was not initiated. For unrendered routes, route-level `<title>`, meta description, canonical, and Open Graph values remain **UNKNOWN**. Do not treat the functional labels below as observed title tags.

## 2. Static route register

Capture status legend: `D` = desktop 1440×900, `T` = tablet 768×1024, `M` = mobile 390×844. `PENDING` means no capture exists in this workspace.

| ID | Route | Page label | Category | Sitemap | Rendered evidence | D | T | M | Recreation |
|---|---|---|---|---|---|---|---|---|---|
| PUB-001 | `/` | Home | Home | Yes | **Yes — D/T/M 2026-11-21** | **CAPTURED** | **CAPTURED** | **CAPTURED** | Not started |
| PUB-002 | `/forcorporate` | For Corporate | Other | Yes | **Yes — D/T/M 2026-11-21** | **CAPTURED** | **CAPTURED** | **CAPTURED** | Not started |
| PUB-003 | `/forcollege` | For College | Other | Yes | **Yes — D/T/M 2026-11-21** | **CAPTURED** | **CAPTURED** | **CAPTURED** | Not started |
| PUB-004 | `/homejobs` | Jobs Home | Other | Yes | **Yes — D/T/M 2026-11-21** | **CAPTURED** | **CAPTURED** | **CAPTURED** | Not started |
| PUB-005 | `/jobflow` | JobFlow | Other | Yes | **Yes — D/T/M 2026-11-21** | **CAPTURED** | **CAPTURED** | **CAPTURED** | Not started |
| PUB-006 | `/intern-with-uptoskills` | Internship Discovery | Internship Discovery | Yes | **Yes — D/T/M 2026-11-21** | **CAPTURED** | **CAPTURED** | **CAPTURED** | Not started |
| PUB-007 | `/job-fairs` | Job Fairs | Events | Yes | **Yes — D/T/M 2026-11-21** | **CAPTURED** | **CAPTURED** | **CAPTURED** | Not started |
| PUB-008 | `/partner-with-us` | Partner With Us | Other | Yes | **Yes — D/T/M 2026-11-21** | **CAPTURED** | **CAPTURED** | **CAPTURED** | Not started |
| PUB-009 | `/refer-and-earn` | Refer & Earn | Other | Yes | **Yes — D/T/M 2026-11-21** | **CAPTURED** | **CAPTURED** | **CAPTURED** | Not started |
| PUB-010 | `/campus-ambassador` | Campus Ambassador | Other | Yes | **Yes — D/T/M 2026-11-21** | **CAPTURED** | **CAPTURED** | **CAPTURED** | Not started |
| PUB-011 | `/leagues` | Leagues | League/Arena | Yes | **Yes — D/T/M 2026-11-21** | **CAPTURED** | **CAPTURED** | **CAPTURED** | Not started |
| PUB-012 | `/leagues/all` | All Leagues | League/Arena | Yes | **Yes — D/T/M 2026-11-21** | **CAPTURED** | **CAPTURED** | **CAPTURED** | Not started |
| PUB-013 | `/leagues/hall-of-fame` | League Hall of Fame | League/Arena | Yes | **Yes — D/T/M 2026-11-21** | **CAPTURED** | **CAPTURED** | **CAPTURED** | Not started |
| PUB-014 | `/leagues/how-it-works` | How Leagues Work | League/Arena | Yes | **Yes — D/T/M 2026-11-21** | **CAPTURED** | **CAPTURED** | **CAPTURED** | Not started |
| PUB-015 | `/leagues/claim` | League Claim | League/Arena | Yes | **Yes — D/T/M 2026-11-21** | **CAPTURED** | **CAPTURED** | **CAPTURED** | Not started |
| PUB-016 | `/leagues/pro-rewards` | Pro Rewards | League/Arena | Yes | **Yes — D/T/M 2026-11-21** | **CAPTURED** | **CAPTURED** | **CAPTURED** | Not started |
| PUB-017 | `/leagues/community` | League Community | League/Arena | Yes | **Yes — D/T/M 2026-11-21** | **CAPTURED** | **CAPTURED** | **CAPTURED** | Not started |
| PUB-018 | `/subscription` | Subscription | Subscription | Yes | **Yes — D/T/M 2026-11-21** | **CAPTURED** | **CAPTURED** | **CAPTURED** | Not started |
| PUB-019 | `/arena` | Arena | League/Arena | Yes | **Yes — D/T/M 2026-11-21** | **CAPTURED** | **CAPTURED** | **CAPTURED** | Not started |
| PUB-020 | `/arena/topics` | Arena Topics | League/Arena | Yes | **Yes — D/T/M 2026-11-21** | **CAPTURED** | **CAPTURED** | **CAPTURED** | Not started |
| PUB-021 | `/arena/leetcode-alternative` | Arena LeetCode Alternative | League/Arena | Yes | **Yes — D/T/M 2026-11-21** | **CAPTURED** | **CAPTURED** | **CAPTURED** | Not started |
| PUB-022 | `/events` | Events | Events | Yes | **Yes — D/T/M 2026-11-21** | **CAPTURED** | **CAPTURED** | **CAPTURED** | Not started |
| PUB-023 | `/events/community` | Community Events | Events | Yes | **Yes — D/T/M 2026-11-21** | **CAPTURED** | **CAPTURED** | **CAPTURED** | Not started |
| PUB-024 | `/hackathons` | Hackathons | Events | Yes | **Yes — D/T/M 2026-11-21** | **CAPTURED** | **CAPTURED** | **CAPTURED** | Not started |
| PUB-025 | `/startupthon` | Startupthon | Events | Yes | **Yes — D/T/M 2026-11-21** | **CAPTURED** | **CAPTURED** | **CAPTURED** | Not started |
| PUB-026 | `/ai-interview` | AI Interview | AI Tools | Yes | **Yes — D/T/M 2026-11-21** | **CAPTURED** | **CAPTURED** | **CAPTURED** | Not started |
| PUB-027 | `/ai-assessment` | AI Assessment | AI Tools | Yes | **Yes — D/T/M 2026-11-21** | **CAPTURED** | **CAPTURED** | **CAPTURED** | Not started |
| PUB-028 | `/ai-resume-builder` | AI Resume Builder | AI Tools | Yes | **Yes — D/T/M 2026-11-21** | **CAPTURED** | **CAPTURED** | **CAPTURED** | Not started |
| PUB-029 | `/thrill` | Thrill | Other | Yes | **Yes — D/T/M 2026-11-21** | **CAPTURED** | **CAPTURED** | **CAPTURED** | Not started |
| PUB-030 | `/campus-collaboration` | Campus Collaboration | Other | Yes | **Yes — D/T/M 2026-11-21** | **CAPTURED** | **CAPTURED** | **CAPTURED** | Not started |
| PUB-031 | `/hire-better` | Hire Better | Other | Yes | **Yes — D/T/M 2026-11-21** | **CAPTURED** | **CAPTURED** | **CAPTURED** | Not started |
| PUB-032 | `/college-services` | College Services | Other | Yes | **Yes — D/T/M 2026-11-21** | **CAPTURED** | **CAPTURED** | **CAPTURED** | Not started |
| PUB-033 | `/awards` | Awards | Other | Yes | **Yes — D/T/M 2026-11-21** | **CAPTURED** | **CAPTURED** | **CAPTURED** | Not started |
| PUB-034 | `/help` | Help Center | Blog/Help | Yes | **Yes — D/T/M 2026-11-21** | **CAPTURED** | **CAPTURED** | **CAPTURED** | Not started |
| PUB-035 | `/help/search` | Help Search | Blog/Help | Yes | **Yes — D/T/M 2026-11-21** | **CAPTURED** | **CAPTURED** | **CAPTURED** | Not started |
| PUB-036 | `/help/guides` | Help Guides | Blog/Help | Yes | **Yes — D/T/M 2026-11-21** | **CAPTURED** | **CAPTURED** | **CAPTURED** | Not started |
| PUB-037 | `/help/faqs` | Help FAQs | Blog/Help | Yes | **Yes — D/T/M 2026-11-21** | **CAPTURED** | **CAPTURED** | **CAPTURED** | Not started |
| PUB-038 | `/support` | Support | Blog/Help | Yes | **Yes — D/T/M 2026-11-21** | **CAPTURED** | **CAPTURED** | **CAPTURED** | Not started |
| PUB-039 | `/blog` | Blog | Blog/Help | Yes | **Yes — D/T/M 2026-11-21** | **CAPTURED** | **CAPTURED** | **CAPTURED** | Not started |
| PUB-040 | `/blog-shorts` | Blog Shorts | Blog/Help | Yes | **Yes — D/T/M 2026-11-21** | **CAPTURED** | **CAPTURED** | **CAPTURED** | Not started |
| PUB-041 | `/rss` | RSS | Blog/Help | Yes | **Yes — D/T/M 2026-11-21** | **CAPTURED** | **CAPTURED** | **CAPTURED** | Not started |
| PUB-042 | `/privacy-policy` | Privacy Policy | Other | Yes | **Yes — D/T/M 2026-11-21** | **CAPTURED** | **CAPTURED** | **CAPTURED** | Not started |
| PUB-043 | `/terms` | Terms | Other | Yes | **Yes — D/T/M 2026-11-21** | **CAPTURED** | **CAPTURED** | **CAPTURED** | Not started |
| PUB-044 | `/shipping-policy` | Shipping Policy | Other | Yes | **Yes — D/T/M 2026-11-21** | **CAPTURED** | **CAPTURED** | **CAPTURED** | Not started |
| PUB-045 | `/cancellation-refunds` | Cancellation & Refunds | Other | Yes | **Yes — D/T/M 2026-11-21** | **CAPTURED** | **CAPTURED** | **CAPTURED** | Not started |

## 3. Category counts

| Category | Count | Routes |
|---|---|---|
| Home | 1 | `/` |
| Internship Discovery | 1 | `/intern-with-uptoskills` |
| Internship Details | 0 static | Dynamic `/jobdetail/job-{id}` only |
| Authentication | 0 static | Supplemental `/login`, `/register`, `/linkedin-callback` |
| User Dashboard | 0 static | Supplemental `/dashboard`, `/profile`, `/my-internships`, `/messages` |
| AI Tools | 3 | `/ai-interview`, `/ai-assessment`, `/ai-resume-builder` |
| League/Arena | 10 | 7 league routes + 3 Arena routes |
| Events | 5 | `/job-fairs`, `/events`, `/events/community`, `/hackathons`, `/startupthon` |
| Blog/Help | 8 | `/help`, `/help/search`, `/help/guides`, `/help/faqs`, `/support`, `/blog`, `/blog-shorts`, `/rss` |
| Subscription | 1 | `/subscription` |
| Certificate Verification | 0 static | Supplemental `/verify` |
| Other | 16 | Corporate, college, jobs, partner, referral, campus ambassador, thrill, 3 new routes, awards, 4 legal pages |

## 4. Supplemental public and utility routes

These are outside the 45-URL static sitemap but supported by robots, client chunks, or client route strings. Login and registration were rendered read-only at desktop; all other supplemental routes remain unauthorized or unrendered.

| ID | Route | Page label | Category | Evidence | Access status | D/T/M |
|---|---|---|---|---|---|---|
| PUB-S01 | `/login` | Login | Authentication | `robots.txt` disallow + noindex note; `AuthContext` preload; public nav shows Login | **Desktop UI captured 2026-11-21; no login attempted** | **CAPTURED** / PENDING / PENDING |
| PUB-S02 | `/register` | Registration | Authentication | `robots.txt` disallow + noindex note | **Desktop UI captured 2026-11-21; no registration submitted** | **CAPTURED** / PENDING / PENDING |
| PUB-S03 | `/linkedin-callback` | LinkedIn OAuth Callback | Authentication | `robots.txt` disallow | Not inspected; OAuth flow unknown | PENDING |
| PUB-S04 | `/dashboard` | Student Dashboard | User Dashboard | Client `Dashboard` chunk | Not testable without authentication | PENDING |
| PUB-S05 | `/profile` | Student Profile | User Dashboard | Client profile chunks | Not testable without authentication | PENDING |
| PUB-S06 | `/my-internships` | My Internships | User Dashboard | Client `Applications` chunk; not in static sitemap | Not testable without authentication | PENDING |
| PUB-S07 | `/messages` | Messages / Unibox | User Dashboard | Client `UniboxPage` chunk; not in static sitemap | Not testable without authentication | PENDING |
| PUB-S08 | `/verify` | Certificate Verification | Certificate Verification | Client `CertificateVerificationPage` chunk; HTTP 200 generic shell | Route shape and registry lookup **UNKNOWN** | PENDING |
| PUB-S09 | `/admin` | Admin Dashboard | Other | Client admin chunks; `robots.txt` disallow `/admin/` | Not testable; authorization unknown | PENDING |
| PUB-S10 | `/recruiter` | Recruiter Dashboard | Other | Client HR/candidate chunks | Not testable; access model unknown | PENDING |

Additional protected route patterns from `robots.txt`:

- `/student-dashboard/`
- `/facultydashboard/`
- `/hrdashboard/`
- `/admin/`
- `/ai-interview/*/start`, `terms`, `permissions`, `test`, `capture`, `interview`
- `/job/*/ai-assessment/candidate/`
- `/student/league/`
- `/join-team/`
- `/aitest`, `/aitest-landing`, `/cameratest`, `/test-speech-recording`
- `/card/`

These are **not inspected**. They are recorded only as observed robots-policy paths.

## 5. Dynamic detail URL patterns

Counts come from the five dynamic sitemaps on `prerender.uptoskills.com`. Some counts are combined across multiple patterns; do not treat them as per-pattern counts.

| ID | Pattern | Source sitemap | Count | Category | Status |
|---|---|---|---|---|---|
| PUB-D01 | `/jobdetail/job-{id}` | `sitemap-jobs.xml` | 535 | Internship Details | Published; **sample job-59273745 captured at desktop (1 of 535)** |
| PUB-D02 | `/events/{id}` | `sitemap-events.xml` | 164 combined | Events | Published; not captured |
| PUB-D03 | `/leagues/{id}/view` | `sitemap-events.xml` | 164 combined | League/Arena | Published; not captured |
| PUB-D04 | `/help/category/{id}` | `sitemap-blogs.xml` | 230 combined | Blog/Help | Published; not captured |
| PUB-D05 | `/blog/{slug}` | `sitemap-blogs.xml` | 230 combined | Blog/Help | Published; not captured |
| PUB-D06 | `/blog-shorts/{id}` | `sitemap-blogs.xml` | 230 combined | Blog/Help | Published; not captured |
| PUB-D07 | `/arena/{slug}` | `sitemap-arena.xml` | 492 combined | League/Arena | Published; not captured |
| PUB-D08 | `/arena/topics/{slug}` | `sitemap-arena.xml` | 492 combined | League/Arena | Published; not captured |
| PUB-D09 | `/profile/{slug}` | `sitemap-profiles.xml` | 798 | Other | Published; privacy/access unknown |

## 6. Evidence field conventions

The full 14-column matrix is in `docs/m0/manifests/public-routes.csv`. For every route not rendered, these defaults apply:

| Field | Default |
|---|---|
| Observed interactions | `UNKNOWN — page not rendered.` |
| Assets | `UNKNOWN — no asset capture.` |
| Content evidence | `Sitemap URL + generic shell only; no page content captured.` |
| Unknowns | Rendered layout, copy, title/meta, assets, interactions, responsive states. |
| Recreation status | `NOT STARTED — pending capture.` |

Exceptions recorded in the CSV:

- `/intern-with-uptoskills`: prior rendered evidence; role cards, “Apply Now,” “View Details,” category presentation; search/filter behavior untested.
- AI tools: AI behavior, scoring, and auth gating unknown.
- `/subscription`: plans, prices, checkout, and entitlements unknown; Razorpay only indicated by CSP.
- League/Arena: XP, leaderboard, and problem data unknown.
- Events: registration and dynamic detail behavior unknown.
- Blog/Help: content model and search behavior unknown.
- `/thrill`: page identity/function entirely unknown.
- New routes: page identity beyond route name unknown.
- Legal pages: exact text/version unknown.

## 7. Related manifests

- `docs/m0/manifests/public-routes.csv` — 45 static routes, 14 fields.
- `docs/m0/manifests/public-supplemental-routes.csv` — 10 supplemental routes.
- `docs/m0/manifests/public-dynamic-routes.csv` — 9 dynamic patterns.
- `docs/m0/manifests/public-sitemap-verification.csv` — 45 sitemap rows with `lastmod`, `changefreq`, and `priority`.
- `reference/public/_manifest/capture-log-20261121-desktop.csv` — verified desktop capture log (default, full-page and state rows).
- `reference/public/_manifest/capture-summary-20261121-desktop.json` — structured batch summary.
- `reference/public/_manifest/evidence-digest-20261121-desktop.json` — measured per-route content, typography, component and asset digest.
- `reference/public/_manifest/key-styles-20261121-desktop.json` — targeted hero, header, footer and CTA computed styles.
- `reference/public/_evidence/` — saved sitemap index, static sitemap, robots, manifest.
