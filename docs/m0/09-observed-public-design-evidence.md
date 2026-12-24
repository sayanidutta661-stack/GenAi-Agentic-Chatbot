# Observed Public Design Evidence — Desktop Dark Set

**Date:** 21 November 2026  
**Platform:** Public website (`https://uptoskills.com`)  
**Viewport:** `1440×900`  
**Theme:** Default dark (`html.dark`)  
**Status:** Desktop styles are extracted from the original route set. Tablet/mobile default screenshots and per-route style evidence now exist for all 45 static routes and both auth routes, but responsive token consolidation, Interns OS, AI-assistant and light theme remain `UNKNOWN`.  
**Rule:** Values below are browser-computed or read from captured CSS/DOM. Visual guesses are labelled. No asset was downloaded or relicensed.

## 1. Capture sources

| Field | Value |
|---|---|
| Routes | `/`, `/intern-with-uptoskills`, `/ai-interview`, `/ai-assessment`, `/ai-resume-builder`, `/homejobs`, `/jobflow`, `/login`, `/register`, `/jobdetail/job-59273745` |
| Browser | Chromium `158.0.8127.18` via Playwright `1.65.0` |
| Evidence | `reference/public/<route>/1440x900/{styles.json,assets.json,structure.json,meta.json}` |
| Digest | `reference/public/_manifest/evidence-digest-20261121-desktop.json` |
| Targeted styles | `reference/public/_manifest/key-styles-20261121-desktop.json` |
| Report | `docs/m0/08-M0.1-capture-report.md` |

The site was already dark on every fresh browser context. `matchMedia('(prefers-color-scheme: dark)')` was `false`, so dark is an application default, not an OS preference.

## 2. Colors

| Token | Observed value | Usage | Source route / selector | Confidence |
|---|---|---|---|---|
| COLOR-001 | `rgb(17, 24, 39)` / `#111827` | Page canvas and fixed header | `/`, body/header computed background | Observed |
| COLOR-002 | `rgb(31, 41, 55)` / `#1f2937` | Elevated cards, panels, dark buttons | `/`, first card; AI panels; secondary button | Observed |
| COLOR-003 | `rgb(15, 23, 42)` → `rgb(30, 41, 59)` → `rgb(15, 23, 42)` | Footer gradient | `footer`, `linear-gradient(to bottom right, ...)` | Observed |
| COLOR-004 | `rgb(243, 244, 246)` / `#f3f4f6` | Primary text on dark surfaces | Header, headings, jobflow text | Observed |
| COLOR-005 | `rgb(209, 213, 219)` / `#d1d5db` | Secondary/body text | Marketing body copy, job metadata | Observed |
| COLOR-006 | `rgb(156, 163, 175)` / `#9ca3af` | Muted labels and meta | Nav labels, job metadata | Observed |
| COLOR-007 | `rgb(59, 130, 246)` → `rgb(37, 99, 235)` | Primary blue CTA gradient | `/`, “Start My Journey” | Observed |
| COLOR-008 | `rgb(249, 115, 22)` / `#f97316` | Orange CTA and section accents | `/intern-with-uptoskills`, “See Open Positions”; `/homejobs` headings `#fb923c` | Observed |
| COLOR-009 | `rgb(234, 88, 12)` / `#ea580c` | Orange CTA gradient end / hard shadow | Login button; internship CTA shadow | Observed |
| COLOR-010 | `rgb(96, 165, 250)` / `#60a5fa` | Blue heading accent | Internship `h2`; job “Read more” | Observed |
| COLOR-011 | `rgb(45, 212, 191)` / `#2dd4bf` | Teal outline secondary CTA | Home “Contact Us” | Observed |
| COLOR-012 | `rgb(192, 132, 252)` / `#c084fc` | Purple section accent | Home “Latest Competitions” | Observed |
| COLOR-013 | `rgb(55, 65, 81)` / `#374151` | Dark border/divider | Cards, buttons, header border (`#1f2937` for header bottom) | Observed |
| COLOR-014 | `rgb(191, 219, 254)` / `#bfdbfe` | Auth role-title blue | Login/register role tabs | Observed |
| COLOR-015 | `rgb(254, 215, 170)` / `#fed7aa` | Auth role-title orange | Login/register role tabs and “Sign In to Continue” | Observed |
| COLOR-016 | `rgb(153, 246, 228)` / `#99f6e4` | Auth role-title teal | Login/register Campus/Faculty tab | Observed |
| COLOR-017 | `UNKNOWN` | Success / warning / error semantic colors | Not systematically sampled | UNKNOWN |
| COLOR-018 | `UNKNOWN` | Focus ring | No focus-visible capture yet | UNKNOWN |

Home and AI hero headings use multi-colour child spans rather than one text colour. The home h1 container computed `rgb(0, 0, 0)`, but the rendered text is an orange/red/teal/blue gradient composition. The AI h1 renders blue + white lines. Do not use the container colour as the text token.

## 3. Typography

| Token | Role | Observed value | Source | Confidence |
|---|---|---|---|---|
| TYPE-001 | Marketing family | `"Plus Jakarta Sans", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif` | `/`, `/intern-with-uptoskills`, `/jobdetail/...` | Observed |
| TYPE-002 | Product/AI family | `ui-sans-serif, system-ui, sans-serif, "Apple Color Emoji", "Segoe UI Emoji", "Segoe UI Symbol", "Noto Color Emoji"` | AI routes, `/homejobs`, `/jobflow`, job detail | Observed |
| TYPE-003 | Auth family | System UI for shell; Google Sans/Roboto webfonts loaded on `/login` | `/login` network + computed styles | Observed |
| TYPE-004 | Resume-preview families | Declared `Inter`, `"Work Sans"`, `Lora` inside template previews | `/ai-resume-builder` computed styles; no matching font files observed | Observed / loading UNKNOWN |
| TYPE-005 | Body | `16px / 400 / 24px`, letter-spacing `normal` | All routes | Observed |
| TYPE-006 | H1 — home | `72px / 700 / 72px`, letter-spacing `-1.8px` | `/` | Observed |
| TYPE-007 | H1 — internship | `60px / 800 / 63px`, letter-spacing `-1.5px` | `/intern-with-uptoskills` | Observed |
| TYPE-008 | H1 — AI landing | `48px / 900 / 48px`, letter-spacing `-1.2px` | `/ai-interview`, `/ai-assessment` | Observed |
| TYPE-009 | H1 — resume builder | `48px / 800 / 48px`, letter-spacing `-1.2px` | `/ai-resume-builder` | Observed |
| TYPE-010 | H1 — job detail | `36px / 700 / 40px`, letter-spacing `normal` | PUB-D01 sample | Observed |
| TYPE-011 | H2 — marketing | `30px / 700 / 36px` | `/`, `/intern-with-uptoskills` | Observed |
| TYPE-012 | H2 — AI sections | `30px / 900 / 36px` and `36px / 900` | AI routes | Observed |
| TYPE-013 | Section/card heading | `14–20px / 600–900` | AI feature cards, job cards, auth roles | Observed |
| TYPE-014 | Button label | `14–18px / 500–900` | CTA samples | Observed |

Loaded font files:

| Family | File | Bytes | Source |
|---|---|---|---|
| Plus Jakarta Sans | `fonts.gstatic.com/s/plusjakartasans/v12/LDIoaomQNQcsA88c7O9yZ4KMCoOg4Ko40yyygA.woff2` | 21,728 | Home network |
| Plus Jakarta Sans | `fonts.gstatic.com/s/plusjakartasans/v12/LDIoaomQNQcsA88c7O9yZ4KMCoOg4Ko20yw.woff2` | 27,348 | Home/internship network |
| Google Sans | `fonts.gstatic.com/s/googlesans/v62/4UaRrENHsxJlGDuGo1OIlJfC6l_24rlCK1Yo_Iq2vgCI.woff2` | 55,256 | Login network |
| Roboto | `fonts.gstatic.com/s/roboto/v48/KFO7CnqEu92Fr1ME7kSn66aGLdTylUAMa3yUBA.woff2` | 40,128 | Login network |

## 4. Layout and containers

| Token | Observed value | Usage | Source |
|---|---|---|---|
| CONTAINER-001 | `max-width: 1280px`, side padding `48px` at 1440 | Marketing body, internship, home | Computed `max-w` containers |
| CONTAINER-002 | `max-width: 1280px`, side padding `32px` at 1440 | Job detail content | PUB-D01 |
| CONTAINER-003 | `max-width: 1152px` | AI interview content | `/ai-interview` |
| CONTAINER-004 | `max-width: 1024px`, side padding `16px` | Resume builder | `/ai-resume-builder` |
| CONTAINER-005 | `max-width: 1280px`; header height `65–69px` | Fixed header | All public routes |
| CONTAINER-006 | Collapsed rail width `56px`; `lg:ml-14` footer offset | Left navigation rail | Home |
| CONTAINER-007 | Footer height `850px` | Marketing footer | Home, internship, AI, job detail |

## 5. Radii and shadows

| Token | Observed value | Usage |
|---|---|---|
| RADIUS-001 | `6px` | Auth inputs/buttons, small cards |
| RADIUS-002 | `8px` | Primary blue/orange buttons, cards, chips |
| RADIUS-003 | `12px` | AI pricing/feature buttons, promo cards |
| RADIUS-004 | `16px` | Home cards, larger panels |
| RADIUS-005 | `9999px` | Pills, home CTAs, login header pill, icon chips |
| SHADOW-001 | `0 1px 3px rgba(0,0,0,.1), 0 1px 2px -1px rgba(0,0,0,.1)` | Small buttons/cards |
| SHADOW-002 | `0 4px 6px -1px rgba(0,0,0,.1), 0 2px 4px -2px rgba(0,0,0,.1)` | Header |
| SHADOW-003 | `0 10px 15px -3px rgba(0,0,0,.1), 0 4px 6px -4px rgba(0,0,0,.1)` | Hero CTAs |
| SHADOW-004 | `0 8px 32px rgba(0,0,0,.18)` | Login card |
| SHADOW-005 | `0 2px 0 0 #c2410c` | Internship orange CTA hard shadow |

## 6. Buttons

| Token | Variant | Observed style | Source |
|---|---|---|---|
| BTN-001 | Blue gradient pill | `linear-gradient(to right, #3b82f6, #2563eb)`, white, `9999px`, `14px 28px`, `56px` high, `16px/600` | Home “Start My Journey” |
| BTN-002 | Orange solid | `#f97316`, white, `8px`, `12px 24px`, `50px` high, `16px/600`, `0 2px 0 #c2410c` | Internship “See Open Positions” |
| BTN-003 | Blue product | `#2563eb`, white, `8px`, `12px 24px`, `46px` high, `14px/700` | AI interview “Start your free interview” |
| BTN-004 | Auth orange gradient | `#f97316 → #ea580c`, white, `6px`, `12px`, `52px` high, `18px/700` | Login “Login” |
| BTN-005 | Teal outline pill | Transparent, `#2dd4bf` text and `2px` border, `9999px`, `14px 28px`, `56px` high | Home “Contact Us” |
| BTN-006 | Dark secondary | `#1f2937`, white, `1px solid #374151`, `8px`, `12px 24px` | Internship “Show more positions” |
| BTN-007 | Blue secondary surface | `#2563eb`, white, `8–12px`, `12px 24px` | “Start free” / “Build my resume” |
| BTN-008 | Ghost link | Transparent, `#60a5fa`, no border | Job detail “Read more” |
| BTN-009 | Hover | `hover:scale-105` on primary pills; shadow increases; 150–300ms transitions | Home/internship |
| BTN-010 | Disabled/focus/loading | `UNKNOWN` | Not captured |

## 7. Navigation and footer

| Token | Observed value |
|---|---|
| NAV-001 | Fixed header, `#111827`, `65–69px` tall, `padding: 10px 32px`, bottom border `#1f2937`, shadow |
| NAV-002 | Logo `UptoSkills.webp`, displayed `44px` high, hover `scale(1.10)`; `active:scale(.95)` |
| NAV-003 | Desktop nav labels: Leagues, Jobs (label varies by route: “Jobs” / “Jobs & Internships”), Compete, Discover; 14–16px medium |
| NAV-004 | Login pill: black background, white, `9999px`, `8px 24px`, `36px` high |
| NAV-005 | For Enterprise: orange pill/CTA in header (visual observation) |
| NAV-006 | Discover opens a mega-menu with UptoSkills, Intern with Uptoskills, Refer & Earn, Campus Ambassador, UptoSkills Pro |
| NAV-007 | Search button opens a full overlay with category filters; no dedicated search input in the header |
| NAV-008 | Left rail: 56px collapsed, icon + 10px label tiles; “Toggle sidebar” expands it; no hover flyout |
| NAV-009 | Footer: 850px, dark gradient, white text, product/company/AI/support link groups, Google Search badge, theme button |

## 8. Forms and auth

| Token | Observed value |
|---|---|
| FORM-001 | Login: required `email` + `password`, no `name` attributes, no visible labels; placeholders “Email”/“Password” |
| FORM-002 | Login submit: full-width `350×52px`, orange gradient, `6px` radius, `18px/700` |
| FORM-003 | Register: role-card selection first (Candidate/Student, Corporate/HR, Campus/Faculty); “Continue” after selection |
| FORM-004 | No form was submitted; validation, OTP, OAuth, MFA and post-auth redirects are `UNKNOWN` |
| FORM-005 | Auth shell: dark, centered card, no public header/footer; role tabs use blue/orange/teal accent text |

## 9. Motion

| Token | Observed value |
|---|---|
| MOTION-001 | Tailwind transitions `150ms`, `200ms`, `300ms` |
| MOTION-002 | Primary CTA hover `scale(1.05)`; logo hover `scale(1.10)` |
| MOTION-003 | Mega-menu/search overlay open with duration-200/300 classes; exact easing not extracted |
| MOTION-004 | AOS CSS is loaded (`aos-PTugdkvS.css`); scroll-animation behavior not separately measured |
| MOTION-005 | Reduced-motion behavior `UNKNOWN` |

## 10. Theme and responsive status

| Item | Status |
|---|---|
| Default theme | Dark (`html.dark`) on all 10 routes |
| Theme control | Footer button labelled “Dark Mode” (icon glyph included in innerText) |
| Light theme | `UNKNOWN` — not captured |
| Desktop `1440×900` | Captured for 10 routes |
| Tablet `768×1024` | Captured for all 45 static routes plus `/login` and `/register`; cross-route token/layout analysis pending |
| Mobile `390×844` | Captured for all 45 static routes plus `/login` and `/register`; cross-route token/layout analysis pending |
| Breakpoints | `UNKNOWN`; only Tailwind-style `sm:`/`md:`/`lg:` class hints observed |

## 11. Asset inventory

| Asset ID | Type | Usage | Source URL | Intrinsic size | Bytes | Permission | Status |
|---|---|---|---|---|---|---|---|
| AST-PUB-001 | Logo | Header | `https://uptoskills.com/UptoSkills.webp` | `600×174` | 23,696 | unknown | OBSERVED |
| AST-PUB-002 | Icon / OG | Favicon, Apple touch icon, OG image | `https://uptoskills.com/uslogo.webp` | `668×398` | UNKNOWN | unknown | OBSERVED |
| AST-PUB-003 | Hero image | Home hero | `https://uptoskills.com/landing/image.webp` | `1536×1024` | 172,772 | unknown | OBSERVED |
| AST-PUB-004 | Mascot | Decorative background | `https://uptoskills.com/landing/mascot.webp` | UNKNOWN (rendered ~128px) | 2,306,476 | unknown | OBSERVED |
| AST-PUB-005 | Product icon | Scroll content | `landing/scrollcontenticons/campusambassador.webp` | UNKNOWN | 23,982 | unknown | OBSERVED |
| AST-PUB-006 | Product icon | Scroll content | `landing/scrollcontenticons/resumebuilder.webp` | UNKNOWN | 18,662 | unknown | OBSERVED |
| AST-PUB-007 | Product icon | Scroll content | `landing/scrollcontenticons/partnerwithus.webp` | UNKNOWN | 24,472 | unknown | OBSERVED |
| AST-PUB-008 | Product icon | Scroll content | `landing/scrollcontenticons/internwithus.webp` | UNKNOWN | 12,402 | unknown | OBSERVED |
| AST-PUB-009 | Product icon | Scroll content | `landing/scrollcontenticons/blogs.webp` | UNKNOWN | 15,930 | unknown | OBSERVED |
| AST-PUB-010 | Product icon | Scroll content | `landing/scrollcontenticons/shorts.webp` | UNKNOWN | 14,830 | unknown | OBSERVED |
| AST-PUB-011 | Product icon | Scroll content | `landing/scrollcontenticons/faq.webp` | UNKNOWN | 13,086 | unknown | OBSERVED |
| AST-PUB-012 | Product icon | Scroll content | `landing/scrollcontenticons/college.webp` | UNKNOWN | 6,202 | unknown | OBSERVED |
| AST-PUB-013 | Product icon | Scroll content | `landing/scrollcontenticons/support.webp` | UNKNOWN | 15,112 | unknown | OBSERVED |
| AST-PUB-014 | Product icon | Scroll content | `landing/scrollcontenticons/company.webp` | UNKNOWN | 6,682 | unknown | OBSERVED |
| AST-PUB-015 | Badge | Google Play | Wikimedia `Google_Play_Store_badge_EN.svg` | SVG | 2,989 | unknown | OBSERVED |
| AST-PUB-016 | Logo | Google Search footer badge | `googlelogo_color_92x30dp.png` | `184×60` | 3,831 | unknown | OBSERVED |
| AST-PUB-017 | Avatar | Testimonials | `ui-avatars.com/api/?name=...` | SVG | UNKNOWN | generated | OBSERVED |
| AST-PUB-018 | Company logo | Job cards | `gateway.uptoskills.com/api/img?src=...` | `160×160` typical | varies | unknown | OBSERVED |
| AST-PUB-019 | Company favicon | Job cards | `google.com/s2/favicons?domain=...` | `48–128px` | varies | unknown | OBSERVED |
| AST-PUB-020 | Font | Marketing | Plus Jakarta Sans WOFF2 | — | 21,728 / 27,348 | Google Fonts | OBSERVED |
| AST-PUB-021 | Font | Auth | Google Sans WOFF2 | — | 55,256 | Google Fonts | OBSERVED |
| AST-PUB-022 | Font | Auth | Roboto WOFF2 | — | 40,128 | Google Fonts | OBSERVED |
| AST-PUB-023 | Icon set | UI | Inline SVGs (counts: 50–371 per route) | varies | inline | unknown | OBSERVED |

No local asset files were saved in this batch. Company logos, testimonial avatars and brand imagery must not be reused until permission is established. Inline SVGs have not been de-duplicated or matched to an icon library.

## 12. Open items

1. Light theme tokens and theme-toggle behavior.
2. Focus-visible, disabled, loading and error states.
3. Tablet/mobile layout changes and real breakpoints from the responsive style evidence.
4. Complete icon library identification.
5. Font licensing and exact loading strategy for resume-preview fonts.
6. Company/testimonial image permissions.
7. `/homejobs` blank/lazy regions.
8. Auth validation, OTP, OAuth, MFA and post-auth states.
9. AI scoring/proctoring behavior and permissions.
10. Dynamic job/event/blog/Arena/profile data variance.
