# Final Design System and Implementation Blueprint

**Platform:** UpToSkills Recreation & UpToSkills Interns OS  
**Milestone:** Phase 2 Implementation Reference  
**Status:** Approved for Direct Implementation

---

## 1. Centralized Design Tokens

### 1.1 Color Palette
| Token Name | Hex / CSS Value | Semantic Role | Evidence Level |
|---|---|---|---|
| `color-canvas` | `#111827` (`rgb(17, 24, 39)`) | Page canvas & dark background | Observed (110/110 samples) |
| `color-surface` | `#1f2937` (`rgb(31, 41, 55)`) | Card backgrounds, elevated panels | Observed (45 samples) |
| `color-surface-subtle` | `#0f172a` (`rgb(15, 23, 42)`) | Contrast card backgrounds | Observed |
| `color-surface-translucent` | `rgba(31, 41, 55, 0.8)` | Backdrop-blur header/modal surfaces | Observed |
| `color-border` | `#374151` (`rgb(55, 65, 81)`) | Standard card & component border | Observed |
| `color-border-subtle` | `#1f2937` (`rgb(31, 41, 55)`) | Header bottom border & dividers | Observed |
| `color-text-primary` | `#f9fafb` (`rgb(249, 250, 251)`) | Main headings, primary content | Observed |
| `color-text-secondary` | `#d1d5db` (`rgb(209, 213, 219)`) | Body copy, secondary titles | Observed |
| `color-text-muted` | `#9ca3af` (`rgb(156, 163, 175)`) | Metadata, badges, footers | Observed |
| `color-primary-blue` | `#2563eb` (`rgb(37, 99, 235)`) | Brand blue, primary buttons | Observed |
| `color-primary-blue-hover` | `#1d4ed8` (`rgb(29, 78, 216)`) | Button hover state | Inferred (Standard Tailwind) |
| `color-accent-orange` | `#f97316` (`rgb(249, 115, 22)`) | Brand orange, primary action CTA | Observed |
| `color-accent-orange-hover` | `#ea580c` (`rgb(234, 88, 12)`) | Orange hover & gradient end | Observed |
| `color-accent-teal` | `#2dd4bf` (`rgb(45, 212, 191)`) | Secondary outline buttons, chips | Observed |
| `color-accent-purple` | `#c084fc` (`rgb(192, 132, 252)`) | Competition & league accents | Observed |
| `color-accent-green` | `#22c55e` (`rgb(34, 197, 94)`) | Success state, active status chip | Inferred / Common |
| `color-footer-gradient-start`| `#0f172a` (`rgb(15, 23, 42)`) | Marketing footer start | Observed |
| `color-footer-gradient-end`  | `#1e293b` (`rgb(30, 41, 59)`) | Marketing footer end | Observed |

### 1.2 Typography Scale
- **Font Family:** `"Plus Jakarta Sans", system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif`
- **Mono Family:** `ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace`
- **Scale:**
  - `text-display` (H1 Desktop): `72px` (`4.5rem`), line-height `1.0`, letter-spacing `-0.025em`, font-weight `700–800`
  - `text-h1` (H1 Standard / Mobile): Desktop `48px`–`60px`, Tablet `36px`–`48px`, Mobile `30px`–`36px`, weight `700`
  - `text-h2`: Desktop `30px`–`36px`, Mobile `24px`–`28px`, line-height `1.2`, weight `700`
  - `text-h3`: Desktop `20px`–`24px`, Mobile `18px`–`20px`, weight `600`
  - `text-body`: `16px` (`1rem`), line-height `1.5` (`24px`), weight `400`
  - `text-small`: `14px` (`0.875rem`), line-height `1.4`, weight `500`
  - `text-xs`: `12px` (`0.75rem`), line-height `1.3`, weight `600`

### 1.3 Spacing, Radii & Shadows
- **Radii:**
  - `radius-sm`: `6px` (form inputs, status tags)
  - `radius-md`: `8px` (standard buttons, action chips)
  - `radius-lg`: `12px` (sub-cards, promo blocks)
  - `radius-xl`: `16px` (primary cards, modal panels)
  - `radius-full`: `9999px` (hero CTAs, role selector pills, badges)
- **Shadows:**
  - `shadow-sm`: `0 1px 3px rgba(0, 0, 0, 0.2)`
  - `shadow-md`: `0 4px 6px -1px rgba(0, 0, 0, 0.25)`
  - `shadow-lg`: `0 10px 15px -3px rgba(0, 0, 0, 0.3)`
  - `shadow-glow-blue`: `0 0 20px rgba(37, 99, 235, 0.3)`
  - `shadow-glow-orange`: `0 0 20px rgba(249, 115, 22, 0.3)`

---

## 2. Reusable Component Inventory

### 2.1 Navigation & Shells
1. **PublicSiteHeader:** Fixed header (65px height), background `#111827`, border-b `#1f2937`. Logo, Desktop Nav Menu items with dropdowns, Mobile Hamburger Menu toggle, Login CTA button.
2. **PublicMobileMenu:** Full-height slide-over drawer on tablet/mobile with category accordions and quick action buttons.
3. **PublicFooter:** 5-column responsive marketing footer with dark gradient, newsletter/preferred source badge, social links, copyright, and contact details.
4. **InternsOSHeader:** Dashboard app header with search bar, notifications bell icon, user avatar, profile menu, and quick action switchers.
5. **InternsOSSidebar:** Collapsible side navigation with icons for Dashboard, Tasks, Attendance, Ratings, Certificates, Team, Notices, and Settings.
6. **InternsOSShell:** Split-view layout (fixed sidebar + top header + scrollable main content stage).

### 2.2 Buttons & Controls
1. **ButtonPrimaryBlue:** Gradient `from-blue-600 to-blue-700`, text white, pill or rounded-md, hover scaling.
2. **ButtonPrimaryOrange:** Gradient `from-orange-500 to-orange-600`, text white, pill or rounded-md.
3. **ButtonOutlineTeal:** Border `#2dd4bf`, text `#2dd4bf`, transparent background.
4. **ButtonDark:** Background `#1f2937`, border `#374151`, text `#f3f4f6`, hover `#374151`.
5. **RoleSelectorTabs:** Multi-segment pill switchers (Candidate / Student, Corporate / HR, Campus / Faculty).
6. **FilterTabs / StatusChips:** Interactive badges for filtering jobs, internships, events, and task states.

### 2.3 Cards & Content Displays
1. **JobCard:** Job/internship title, company, location, employment type, skill tags, stipend/salary badge, "Apply" button.
2. **CompetitionCard:** Banner, status chip (`Live`, `Ongoing`, `Expired`), host name, registration count, date, "View Details".
3. **LeagueCard:** Level badge, description, enrolled stats, missions & quests counters, "Explore League".
4. **MetricStatCard:** Numerical highlight, icon, trend indicator, label.
5. **InteractiveMockInterview:** Split-screen simulator with question prompt, progress indicator, record response button.
6. **InteractiveAssessment:** Question card with multi-choice options, progress bar, timer, "Next Question".

---

## 3. Application Architecture & Tech Stack

- **Framework:** React 19 / 18 + Vite (fast local build and dev server)
- **Language:** TypeScript
- **Styling:** Tailwind CSS + CSS Variables for Centralized Tokens
- **Icons:** Lucide React (feather/modern icons matching observed SVG set)
- **Routing:** React Router v6 / v7 (Declarative nested routing, public routes, auth routes, and Interns OS routes)
- **State Management:** Local React state + lightweight context for Auth simulation, Search/Filters, and AI conversation
- **Testing:** Vitest / Playwright for unit and end-to-end route verification

---

## 4. Route-to-Page Mapping

### 4.1 Public Website Routes
| Route | Component Name | Description |
|---|---|---|
| `/` | `HomePage` | Full high-fidelity homepage with all observed hero, pro, jobs, leagues, competitions, arena, reviews sections |
| `/intern-with-uptoskills` | `InternshipsPage` | Internship discovery, filters, search, and job cards |
| `/jobflow` | `JobFlowPage` | Interactive candidate & recruiter hiring flow |
| `/homejobs` | `HomeJobsPage` | Job listings directory with filters |
| `/jobdetail/:jobId` | `JobDetailPage` | Full job detail page with requirements, salary, and apply modal |
| `/ai-interview` | `AIInterviewPage` | AI mock interview platform with live practice simulator |
| `/ai-assessment` | `AIAssessmentPage` | AI assessment platform with live question simulator |
| `/ai-resume-builder` | `AIResumeBuilderPage` | AI resume builder with interactive template previews |
| `/leagues` | `LeaguesPage` | Gamified skill leagues directory |
| `/arena` | `ArenaPage` | Coding arena with daily challenge preview |
| `/events` | `EventsPage` | Tech events and webinars directory |
| `/hackathons` | `HackathonsPage` | Hackathon competitions |
| `/awards` | `AwardsPage` | Annual tech & student awards |
| `/startupthon` | `StartupthonPage` | Startupthon event page (with responsive overflow containment) |
| `/thrill` | `ThrillPage` | Hackathon-hosting platform |
| `/forcollege` | `ForCollegePage` | College partnership & placement portal |
| `/forcorporate` | `ForCorporatePage` | Enterprise hiring & workforce solutions |
| `/hire-better` | `HireBetterPage` | Recruitment acceleration solutions |
| `/campus-collaboration`| `CampusCollaborationPage`| Campus ambassadors & partnerships |
| `/college-services` | `CollegeServicesPage` | Assessment and placement services |
| `/partner-with-us` | `PartnerWithUsPage` | Partnership onboarding |
| `/campus-ambassador` | `CampusAmbassadorPage` | Student ambassador program |
| `/refer-and-earn` | `ReferAndEarnPage` | Referral rewards program |
| `/subscription` | `SubscriptionPage` | Pro subscription plans & benefits |
| `/blog` | `BlogPage` | Career & tech articles directory |
| `/blog/:slug` | `BlogPostPage` | Article detail page |
| `/blog-shorts` | `BlogShortsPage` | Short video learning player |
| `/help` | `HelpCenterPage` | Help & FAQ directory |
| `/help/category/:id` | `HelpCategoryPage` | Categorized guides |
| `/support` | `SupportPage` | Contact and support desk |
| `/privacy-policy` | `PrivacyPolicyPage` | Privacy terms |
| `/terms` | `TermsPage` | Terms & Conditions |
| `/shipping-policy` | `ShippingPolicyPage` | Shipping & logistics policy |
| `/cancellation-refunds`| `CancellationPolicyPage`| Refund policy |
| `/login` | `LoginPage` | Prototype multi-role login screen (Candidate, HR, Faculty) |
| `/register` | `RegisterPage` | Prototype multi-role account creation |

### 4.2 Interns OS Routes (`/interns-os/*`)
| Route | Component Name | Description |
|---|---|---|
| `/interns-os/dashboard` | `InternsDashboard` | High-fidelity dashboard: active tasks, performance score, streak, upcoming meetings, quick stats |
| `/interns-os/tasks` | `InternsTasks` | Task tracker: kanban / table view, task details, synthetic proof submission modal |
| `/interns-os/attendance` | `InternsAttendance` | Calendar & daily check-in log, attendance percentage, leave requests |
| `/interns-os/ratings` | `InternsRatings` | Performance evaluations, mentor feedback, rubric scoring |
| `/interns-os/certificates` | `InternsCertificates` | Certificate list, verified badge, synthetic certificate preview & download |
| `/interns-os/team` | `InternsTeam` | Cohort member list, team leader, captains, group meeting schedule |
| `/interns-os/notices` | `InternsNotices` | Official company announcements, filterable by priority |
| `/interns-os/profile` | `InternsProfile` | Intern profile, skill tags, contact details, account settings |

### 4.3 Two AI Assistants Architecture
1. **Assistant A — Public Website AI Assistant:**
   - Float-action widget on all public pages.
   - Grounded knowledge base: Programs, courses, certifications, hiring process, job applications, FAQs.
   - Built-in prompt injection filters, source citations, and graceful fallback when information is unavailable.
2. **Assistant B — Interns OS AI Assistant (`/interns-os/assistant` or dock):**
   - Workflow helper for interns.
   - Grounded knowledge base: Task submission guides, attendance rules, stipend & certification criteria, meeting protocols.
   - Complete data separation from public assistant. Synthetic data only.

---

## 5. Execution Directive
Design consolidation is 100% complete. Proceed immediately to Phase 3: initialize the Vite + React + TypeScript foundation and start building.
