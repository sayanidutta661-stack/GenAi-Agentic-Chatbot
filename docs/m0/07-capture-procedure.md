# Capture Procedure — Public and Authorized Interns OS

**Purpose:** Produce a reproducible visual and behavioral reference set without changing production or accessing unauthorized data.  
**Status:** Procedure only. No new capture was performed in this M0 setup.

## 1. Preconditions

### Public captures

- Public pages only.
- Read-only browsing.
- No form submissions that create records.
- No payments, messages, uploads, applications, task submissions, or AI prompts that persist data.
- Respect rate limits; do not crawl aggressively.

### Interns OS captures

- Written authorization for the specific role and route.
- A dedicated read-only or demo account where possible.
- Own data only; no other interns’ records.
- Redact PII before storing.
- No credential, token, or cookie storage in the workspace.

If authorization is unclear, stop and mark the page **UNKNOWN**.

## 2. Viewports

| Name | Size | Device scale |
|---|---|---|
| Desktop | `1440×900` | 1 |
| Tablet | `768×1024` | 1 |
| Mobile | `390×844` | 1 |

Use the same browser, fonts, and scale for reference and recreation. Record deviations in `meta.json`.

## 3. Per-route capture steps

1. Open the route in a clean browser context.
2. Set the viewport and device scale.
3. Wait for network idle and visible content; do not interact with destructive controls.
4. Capture:
   - Full-page screenshot: `page.png`
   - Above-the-fold screenshot: `viewport.png`
   - DOM snapshot: `dom.html`
   - Computed styles: `styles.json`
   - Accessibility tree: `a11y.json`
   - Network HAR: `network.har` where useful
   - Console log: `console.json`
   - Metadata: `meta.json`
5. Capture safe states where they exist:
   - Default
   - Hover / focus-visible
   - Menu or dropdown open
   - Modal open (without submitting)
   - Form empty and validation error (synthetic input; no submission)
   - Loading, empty list, error/403/404
6. Redact PII and secrets before saving.
7. Save under `reference/<platform>/<route>/<viewport>/<state>/`.
8. Update the capture manifest.
9. Visually inspect the screenshot for clipping, missing fonts, or overlays.
10. Record any unknown or deviation in `06-unknown-deviation-register.md`.

## 4. Required metadata

```json
{
  "capture_id": "PUB-006-1440-default-20261121-001",
  "platform": "public",
  "route": "/intern-with-uptoskills",
  "page_label": "Internship Discovery",
  "viewport": "1440x900",
  "device_scale_factor": 1,
  "state": "default",
  "url": "https://uptoskills.com/intern-with-uptoskills",
  "captured_at": "2026-11-21T00:00:00Z",
  "captured_by": "intern",
  "browser": "UNKNOWN",
  "browser_version": "UNKNOWN",
  "auth_context": "public",
  "redaction_applied": false,
  "console_errors": 0,
  "notes": "UNKNOWN"
}
```

Do not include cookies, authorization headers, tokens, or personal data.

## 5. File naming

```text
<route>/<viewport>/<state>/
├── page.png
├── viewport.png
├── dom.html
├── styles.json
├── a11y.json
├── network.har
├── console.json
└── meta.json
```

Capture ID format:

`<platform>-<route-id>-<viewport>-<state>-<yyyymmdd>-<sequence>`

Example: `PUB-006-1440-default-20261121-001`.

## 6. Computed-style selector set

Record computed styles for:

- `html`, `body`
- Header, primary nav, dropdown, mobile menu
- Footer
- `h1`–`h6`
- Paragraph, link, label, small text
- Primary/secondary/ghost/destructive buttons
- Input, select, textarea, checkbox, radio
- Card, list row, table
- Badge, chip, tag
- Modal, drawer, tooltip
- Focus-visible state
- Any observed CSS custom properties on `:root`

Record: `font-family`, `font-size`, `font-weight`, `line-height`, `letter-spacing`, `color`, `background-color`, `border`, `border-radius`, `box-shadow`, `padding`, `margin`, `gap`, `width`, `max-width`, `height`, `display`, `grid-template-columns`, `transition`.

## 7. Screenshot quality checks

- No cookie banner or dev overlay covering content, unless captured as a separate state.
- No loading spinner in place of content.
- No missing font fallback unless it is the observed state.
- Full-page height includes the footer.
- No horizontal overflow at mobile.
- Text is legible at 100% zoom.
- Redaction is applied consistently.

## 8. Prohibited actions

- Do not bypass authentication or access controls.
- Do not use another person’s session or credentials.
- Do not submit applications, payments, task proofs, messages, or escalation tickets.
- Do not upload files to production.
- Do not run AI prompts that create persistent records.
- Do not export other interns’ data.
- Do not store credentials or tokens.
- Do not modify production content.

## 9. Completion criteria

A route is capture-complete when:

- Desktop, tablet, and mobile captures exist.
- Default and at least one interactive/error state exist for P0 pages.
- DOM, styles, accessibility, and metadata exist.
- PII is redacted.
- The manifest row is updated.
- The screenshot passes the quality checks.
- Unknowns are recorded.
