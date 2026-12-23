# Design Token Evidence Template

**Status:** Template retained for new platforms and viewports. Measured public desktop values are recorded in `docs/m0/09-observed-public-design-evidence.md`; Interns OS, AI-assistant, light-theme, tablet and mobile token sets remain `UNKNOWN`.  
**Rule:** Do not invent values. If a token is not observed, enter `UNKNOWN`.

## How to use

1. Capture a route at a known viewport.
2. Inspect computed styles for the selectors listed below.
3. Record the observed value, unit, source route/viewport, selector, and evidence file.
4. Mark confidence as `Observed`, `Inferred`, or `UNKNOWN`.
5. Keep public platform, Interns OS, and the AI assistant tokens separate.

The AI assistant's audit-derived dark theme is **not** the platform theme. Do not mix token sets.

## Capture metadata

| Field | Value |
|---|---|
| Token set ID | `UNKNOWN` |
| Platform | `public` / `internops` / `ai-assistant` |
| Route | `UNKNOWN` |
| Viewport | `UNKNOWN` |
| Browser / version | `UNKNOWN` |
| Captured by | `UNKNOWN` |
| Captured at | `UNKNOWN` |
| Evidence file | `UNKNOWN` |
| Notes | `UNKNOWN` |

## Colors

| Token ID | Token name | Observed value | Source route / viewport | Selector or CSS variable | Evidence | Confidence | Status |
|---|---|---|---|---|---|---|---|
| COLOR-001 | Canvas / page background | `UNKNOWN` | `UNKNOWN` | `UNKNOWN` | `UNKNOWN` | `UNKNOWN` | OPEN |
| COLOR-002 | Primary surface | `UNKNOWN` | `UNKNOWN` | `UNKNOWN` | `UNKNOWN` | `UNKNOWN` | OPEN |
| COLOR-003 | Secondary surface | `UNKNOWN` | `UNKNOWN` | `UNKNOWN` | `UNKNOWN` | `UNKNOWN` | OPEN |
| COLOR-004 | Primary text | `UNKNOWN` | `UNKNOWN` | `UNKNOWN` | `UNKNOWN` | `UNKNOWN` | OPEN |
| COLOR-005 | Muted text | `UNKNOWN` | `UNKNOWN` | `UNKNOWN` | `UNKNOWN` | `UNKNOWN` | OPEN |
| COLOR-006 | Primary accent | `UNKNOWN` | `UNKNOWN` | `UNKNOWN` | `UNKNOWN` | `UNKNOWN` | OPEN |
| COLOR-007 | Secondary accent | `UNKNOWN` | `UNKNOWN` | `UNKNOWN` | `UNKNOWN` | `UNKNOWN` | OPEN |
| COLOR-008 | Success | `UNKNOWN` | `UNKNOWN` | `UNKNOWN` | `UNKNOWN` | `UNKNOWN` | OPEN |
| COLOR-009 | Warning | `UNKNOWN` | `UNKNOWN` | `UNKNOWN` | `UNKNOWN` | `UNKNOWN` | OPEN |
| COLOR-010 | Error | `UNKNOWN` | `UNKNOWN` | `UNKNOWN` | `UNKNOWN` | `UNKNOWN` | OPEN |
| COLOR-011 | Border / divider | `UNKNOWN` | `UNKNOWN` | `UNKNOWN` | `UNKNOWN` | `UNKNOWN` | OPEN |
| COLOR-012 | Focus ring | `UNKNOWN` | `UNKNOWN` | `UNKNOWN` | `UNKNOWN` | `UNKNOWN` | OPEN |

Record exact CSS values (`rgb()`, `hsl()`, hex) and the browser-computed result. Do not normalize by eye.

## Typography

| Token ID | Role | Font family | Fallback stack | Weight | Size | Line height | Letter spacing | Source | Confidence | Status |
|---|---|---|---|---|---|---|---|---|---|---|
| TYPE-001 | Body | `UNKNOWN` | `UNKNOWN` | `UNKNOWN` | `UNKNOWN` | `UNKNOWN` | `UNKNOWN` | `UNKNOWN` | `UNKNOWN` | OPEN |
| TYPE-002 | Heading 1 | `UNKNOWN` | `UNKNOWN` | `UNKNOWN` | `UNKNOWN` | `UNKNOWN` | `UNKNOWN` | `UNKNOWN` | `UNKNOWN` | OPEN |
| TYPE-003 | Heading 2 | `UNKNOWN` | `UNKNOWN` | `UNKNOWN` | `UNKNOWN` | `UNKNOWN` | `UNKNOWN` | `UNKNOWN` | `UNKNOWN` | OPEN |
| TYPE-004 | Heading 3 | `UNKNOWN` | `UNKNOWN` | `UNKNOWN` | `UNKNOWN` | `UNKNOWN` | `UNKNOWN` | `UNKNOWN` | `UNKNOWN` | OPEN |
| TYPE-005 | Button | `UNKNOWN` | `UNKNOWN` | `UNKNOWN` | `UNKNOWN` | `UNKNOWN` | `UNKNOWN` | `UNKNOWN` | `UNKNOWN` | OPEN |
| TYPE-006 | Label / meta | `UNKNOWN` | `UNKNOWN` | `UNKNOWN` | `UNKNOWN` | `UNKNOWN` | `UNKNOWN` | `UNKNOWN` | `UNKNOWN` | OPEN |
| TYPE-007 | Code / numeric | `UNKNOWN` | `UNKNOWN` | `UNKNOWN` | `UNKNOWN` | `UNKNOWN` | `UNKNOWN` | `UNKNOWN` | `UNKNOWN` | OPEN |

Record loaded font files from the network panel. If a font is only guessed from appearance, mark `Inferred`, not `Observed`.

## Font weights and sizes

| Token ID | Weight / size | Usage | Source | Confidence | Status |
|---|---|---|---|---|---|
| FONT-001 | `UNKNOWN` | `UNKNOWN` | `UNKNOWN` | `UNKNOWN` | OPEN |
| FONT-002 | `UNKNOWN` | `UNKNOWN` | `UNKNOWN` | `UNKNOWN` | OPEN |
| FONT-003 | `UNKNOWN` | `UNKNOWN` | `UNKNOWN` | `UNKNOWN` | OPEN |

## Spacing

| Token ID | Token name | Observed value | Usage | Source | Confidence | Status |
|---|---|---|---|---|---|---|
| SPACE-001 | Base unit | `UNKNOWN` | `UNKNOWN` | `UNKNOWN` | `UNKNOWN` | OPEN |
| SPACE-002 | Section padding | `UNKNOWN` | `UNKNOWN` | `UNKNOWN` | `UNKNOWN` | OPEN |
| SPACE-003 | Card padding | `UNKNOWN` | `UNKNOWN` | `UNKNOWN` | `UNKNOWN` | OPEN |
| SPACE-004 | Stack gap | `UNKNOWN` | `UNKNOWN` | `UNKNOWN` | `UNKNOWN` | OPEN |
| SPACE-005 | Inline gap | `UNKNOWN` | `UNKNOWN` | `UNKNOWN` | `UNKNOWN` | OPEN |
| SPACE-006 | Page gutter | `UNKNOWN` | `UNKNOWN` | `UNKNOWN` | `UNKNOWN` | OPEN |

Measure with bounding boxes, not visual estimation. Record `px` or `rem` exactly.

## Container widths

| Token ID | Container | Observed width | Max-width | Padding | Source | Confidence | Status |
|---|---|---|---|---|---|---|---|
| CONTAINER-001 | Page content | `UNKNOWN` | `UNKNOWN` | `UNKNOWN` | `UNKNOWN` | `UNKNOWN` | OPEN |
| CONTAINER-002 | Header inner | `UNKNOWN` | `UNKNOWN` | `UNKNOWN` | `UNKNOWN` | `UNKNOWN` | OPEN |
| CONTAINER-003 | Footer inner | `UNKNOWN` | `UNKNOWN` | `UNKNOWN` | `UNKNOWN` | `UNKNOWN` | OPEN |
| CONTAINER-004 | Card grid | `UNKNOWN` | `UNKNOWN` | `UNKNOWN` | `UNKNOWN` | `UNKNOWN` | OPEN |
| CONTAINER-005 | Sidebar | `UNKNOWN` | `UNKNOWN` | `UNKNOWN` | `UNKNOWN` | `UNKNOWN` | OPEN |

## Border radius

| Token ID | Token name | Observed value | Usage | Source | Confidence | Status |
|---|---|---|---|---|---|---|
| RADIUS-001 | Small | `UNKNOWN` | `UNKNOWN` | `UNKNOWN` | `UNKNOWN` | OPEN |
| RADIUS-002 | Medium | `UNKNOWN` | `UNKNOWN` | `UNKNOWN` | `UNKNOWN` | OPEN |
| RADIUS-003 | Large | `UNKNOWN` | `UNKNOWN` | `UNKNOWN` | `UNKNOWN` | OPEN |
| RADIUS-004 | Pill / full | `UNKNOWN` | `UNKNOWN` | `UNKNOWN` | `UNKNOWN` | OPEN |

## Shadows

| Token ID | Token name | Observed value | Usage | Source | Confidence | Status |
|---|---|---|---|---|---|---|
| SHADOW-001 | Card | `UNKNOWN` | `UNKNOWN` | `UNKNOWN` | `UNKNOWN` | OPEN |
| SHADOW-002 | Dropdown | `UNKNOWN` | `UNKNOWN` | `UNKNOWN` | `UNKNOWN` | OPEN |
| SHADOW-003 | Modal | `UNKNOWN` | `UNKNOWN` | `UNKNOWN` | `UNKNOWN` | OPEN |
| SHADOW-004 | Focus / glow | `UNKNOWN` | `UNKNOWN` | `UNKNOWN` | `UNKNOWN` | OPEN |

## Buttons

| Token ID | Variant | Background | Text | Border | Radius | Padding | Height | Hover | Focus | Disabled | Source | Status |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| BTN-001 | Primary | `UNKNOWN` | `UNKNOWN` | `UNKNOWN` | `UNKNOWN` | `UNKNOWN` | `UNKNOWN` | `UNKNOWN` | `UNKNOWN` | `UNKNOWN` | `UNKNOWN` | OPEN |
| BTN-002 | Secondary | `UNKNOWN` | `UNKNOWN` | `UNKNOWN` | `UNKNOWN` | `UNKNOWN` | `UNKNOWN` | `UNKNOWN` | `UNKNOWN` | `UNKNOWN` | `UNKNOWN` | OPEN |
| BTN-003 | Ghost / text | `UNKNOWN` | `UNKNOWN` | `UNKNOWN` | `UNKNOWN` | `UNKNOWN` | `UNKNOWN` | `UNKNOWN` | `UNKNOWN` | `UNKNOWN` | `UNKNOWN` | OPEN |
| BTN-004 | Destructive | `UNKNOWN` | `UNKNOWN` | `UNKNOWN` | `UNKNOWN` | `UNKNOWN` | `UNKNOWN` | `UNKNOWN` | `UNKNOWN` | `UNKNOWN` | `UNKNOWN` | OPEN |

Capture default, hover, focus-visible, active, disabled, loading, and icon-only states where they exist.

## Cards

| Token ID | Card type | Background | Border | Radius | Padding | Shadow | Hover | Source | Status |
|---|---|---|---|---|---|---|---|---|---|
| CARD-001 | Internship / job card | `UNKNOWN` | `UNKNOWN` | `UNKNOWN` | `UNKNOWN` | `UNKNOWN` | `UNKNOWN` | `UNKNOWN` | OPEN |
| CARD-002 | Feature card | `UNKNOWN` | `UNKNOWN` | `UNKNOWN` | `UNKNOWN` | `UNKNOWN` | `UNKNOWN` | `UNKNOWN` | OPEN |
| CARD-003 | Stat / metric card | `UNKNOWN` | `UNKNOWN` | `UNKNOWN` | `UNKNOWN` | `UNKNOWN` | `UNKNOWN` | `UNKNOWN` | OPEN |
| CARD-004 | Table / list row | `UNKNOWN` | `UNKNOWN` | `UNKNOWN` | `UNKNOWN` | `UNKNOWN` | `UNKNOWN` | `UNKNOWN` | OPEN |

## Navigation

| Token ID | Element | Height | Background | Text | Active state | Hover | Sticky / fixed | Source | Status |
|---|---|---|---|---|---|---|---|---|---|
| NAV-001 | Header | `UNKNOWN` | `UNKNOWN` | `UNKNOWN` | `UNKNOWN` | `UNKNOWN` | `UNKNOWN` | `UNKNOWN` | OPEN |
| NAV-002 | Primary nav item | `UNKNOWN` | `UNKNOWN` | `UNKNOWN` | `UNKNOWN` | `UNKNOWN` | `UNKNOWN` | `UNKNOWN` | OPEN |
| NAV-003 | Dropdown / mega-menu | `UNKNOWN` | `UNKNOWN` | `UNKNOWN` | `UNKNOWN` | `UNKNOWN` | `UNKNOWN` | `UNKNOWN` | OPEN |
| NAV-004 | Mobile menu | `UNKNOWN` | `UNKNOWN` | `UNKNOWN` | `UNKNOWN` | `UNKNOWN` | `UNKNOWN` | `UNKNOWN` | OPEN |
| NAV-005 | Footer | `UNKNOWN` | `UNKNOWN` | `UNKNOWN` | `UNKNOWN` | `UNKNOWN` | `UNKNOWN` | `UNKNOWN` | OPEN |

## Breakpoints

| Token ID | Breakpoint name | Observed min/max width | Layout change | Source | Confidence | Status |
|---|---|---|---|---|---|---|
| BP-001 | Mobile | `UNKNOWN` | `UNKNOWN` | `UNKNOWN` | `UNKNOWN` | OPEN |
| BP-002 | Tablet | `UNKNOWN` | `UNKNOWN` | `UNKNOWN` | `UNKNOWN` | OPEN |
| BP-003 | Desktop | `UNKNOWN` | `UNKNOWN` | `UNKNOWN` | `UNKNOWN` | OPEN |
| BP-004 | Wide desktop | `UNKNOWN` | `UNKNOWN` | `UNKNOWN` | `UNKNOWN` | OPEN |

Breakpoints must be inferred from layout changes across captured widths or from CSS variables/media queries where legally inspectable. Do not assume standard Tailwind breakpoints.

## Responsive behavior

| Token ID | Component / page | Mobile behavior | Tablet behavior | Desktop behavior | Evidence | Status |
|---|---|---|---|---|---|---|
| RESP-001 | Header / navigation | `UNKNOWN` | `UNKNOWN` | `UNKNOWN` | `UNKNOWN` | OPEN |
| RESP-002 | Hero | `UNKNOWN` | `UNKNOWN` | `UNKNOWN` | `UNKNOWN` | OPEN |
| RESP-003 | Card grid | `UNKNOWN` | `UNKNOWN` | `UNKNOWN` | `UNKNOWN` | OPEN |
| RESP-004 | Filters | `UNKNOWN` | `UNKNOWN` | `UNKNOWN` | `UNKNOWN` | OPEN |
| RESP-005 | Footer | `UNKNOWN` | `UNKNOWN` | `UNKNOWN` | `UNKNOWN` | OPEN |
| RESP-006 | Data table | `UNKNOWN` | `UNKNOWN` | `UNKNOWN` | `UNKNOWN` | OPEN |

## Animation and transitions

| Token ID | Element | Property | Duration | Easing | Trigger | Reduced motion | Source | Status |
|---|---|---|---|---|---|---|---|---|
| MOTION-001 | Button hover | `UNKNOWN` | `UNKNOWN` | `UNKNOWN` | `UNKNOWN` | `UNKNOWN` | `UNKNOWN` | OPEN |
| MOTION-002 | Menu / dropdown | `UNKNOWN` | `UNKNOWN` | `UNKNOWN` | `UNKNOWN` | `UNKNOWN` | `UNKNOWN` | OPEN |
| MOTION-003 | Modal | `UNKNOWN` | `UNKNOWN` | `UNKNOWN` | `UNKNOWN` | `UNKNOWN` | `UNKNOWN` | OPEN |
| MOTION-004 | Page transition | `UNKNOWN` | `UNKNOWN` | `UNKNOWN` | `UNKNOWN` | `UNKNOWN` | `UNKNOWN` | OPEN |

## Completion criteria

A token set is complete when:

- Every P0 page has a captured source.
- Colors, typography, spacing, containers, radii, and shadows have observed values or explicit `UNKNOWN`.
- Button/card/navigation states are recorded.
- Breakpoints are supported by observed layout changes.
- No value is marked `Observed` without a source route, viewport, selector, and evidence file.

Machine-readable template: `docs/m0/templates/design-tokens-template.csv`.
