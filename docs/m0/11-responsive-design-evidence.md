# Responsive Design Evidence — Initial Extraction

**Date:** 21 November 2026  
**Scope:** Default responsive captures at tablet `768×1024` and mobile `390×844`  
**Status:** Partial evidence extraction; no implementation tokens are finalized.

## Sources and sample

- 55 route samples have desktop, tablet, and mobile captures: all 45 static routes, `/login`, `/register`, and 8 dynamic route samples.
- 110 responsive `styles.json` files were extracted by `tools/capture-responsive.cjs` (55 routes × 2 viewport sizes). Each records viewport/document dimensions, computed body style, first visible heading, and first header where present.
- 234 screenshot records are in `reference/public/_manifest/capture-log-20261121-responsive.csv`: 220 tablet/mobile images (viewport and full page) plus 14 desktop images for the 7 additional dynamic samples.
- The responsive pass used the installed Chrome `157.0.8103.80`; desktop captures used the recorded Playwright Chromium `158.0.8127.18`. Browser-version differences are a comparison limitation.

## Measured observations

| Property | Observation | Evidence | Confidence |
|---|---|---|---|
| Body canvas | `rgb(17, 24, 39)` (`#111827`) in 110/110 responsive style samples | Each responsive route/viewport `styles.json`; e.g. `reference/public/_root/768x1024/styles.json` | High for captured pages; does not establish a source CSS variable |
| Body font size | `16px` in 110/110 samples | Same responsive `styles.json` set | High for captured body styles |
| Body font family | `ui-sans-serif, system-ui, sans-serif, "Apple Color Emoji", "Segoe UI Emoji", "Segoe UI Symbol", "Noto Color Emoji"` in 110/110 samples | Same responsive `styles.json` set | High for body; headings and components may override it |
| First visible heading size | Varies by route; observed values span `12px`–`76px` at tablet and `12px`–`48.75px` at mobile, where a visible heading exists | `styles.json` `firstH1` values (50 route samples per viewport) | High for sampled first headings; not a shared scale |
| Horizontal overflow | 1/55 tablet documents are wider than the viewport; 0/55 mobile documents | `structure.json` / `meta.json`; `/startupthon` tablet document width is 827px | High for the recorded pages; cause still unknown |
| Theme | Captures use the dark default theme | Body canvas values and screenshots | High for this state; light theme remains unknown |

## Token decisions not yet supported

The sample does not establish exact breakpoints between the measured viewport widths. The current responsive style extraction also does not measure a complete spacing scale, container widths across routes, component-specific card/button variants, shadow/radius scales, reduced-motion behavior, or interaction states at mobile/tablet. These remain **UNKNOWN** rather than inferred from screenshots.

## Next extraction work

1. Compare route DOM and styles for shared header, navigation, footer, card, button, and content-container measurements at each viewport.
2. Inspect `/startupthon` overflow using its DOM/styles and record the responsible element before deciding whether to reproduce it.
3. Measure light theme and keyboard/focus states only through safe public interactions.
4. Consolidate tokens with route, selector, viewport, source file, and confidence attached.
5. Keep public, Interns OS, and assistant tokens separated if later evidence shows they use different shells.

## Targeted component measurements — homepage sample

These measurements add one route-specific reference point; they do **not** establish a site-wide shared component system. The responsive capture script records body and heading styles only. The desktop key-style extraction contains selected header, container, and button evidence for the homepage.

| Element | Measured value | Evidence | Confidence / limit |
|---|---|---|---|
| Fixed homepage header | 1440×65px at desktop; `position: fixed`; computed background `rgb(17, 24, 39)`; padding `10px 32px`; shadow `0 4px 6px -1px` and `0 2px 4px -2px` at 10% black | `reference/public/_manifest/key-styles-20261121-desktop.json`, `routes[PUB-001].styles.header`; desktop viewport 1440×900 | High for this captured route/state/viewport. Tablet/mobile header measurements were not emitted by the responsive style extractor. |
| Homepage content containers | Most frequent measured max-width/padding/width tuple: `1280px | 48px | 48px | 1280` (11 elements); one full-width element is `1440px | 0px | 0px | 1440` | Same manifest, `routes[PUB-001].containers` | High for the selected desktop DOM elements; not evidence that every route uses the same container. |
| Homepage primary calls to action | “Start My Journey”: 211×56px, 16px text, 14px vertical / 28px horizontal padding, pill radius. “Contact Us”: 174×56px with same typography/padding/radius. | Same manifest, `routes[PUB-001].styles.keyTexts` | High for the named visible controls on the captured homepage; button variants differ (for example “Explore Pro” is 142×42px, 14px text, 10px/20px padding, 12px radius). |
| Homepage hero H1 | Desktop 72px/72px; tablet 48px/60px; mobile 48px/60px. At tablet/mobile the recorded heading is at x=24/y=156 and x=16/y=127 respectively; its box width is 344px and 358px. | Desktop key-style manifest above; `reference/public/_root/768x1024/structure.json`; `reference/public/_root/390x844/structure.json` | High for this heading in the captured viewport states. It shows responsive size changes, not a general heading scale. |

The responsive `styles.json` files currently expose body, first heading, first fixed header candidate, and heading records; `firstHeader` is null in the homepage tablet/mobile records. The detailed desktop measurements therefore cannot be safely projected onto smaller viewports. Header/navigation, footer, card, and button cross-route/mobile sampling remains open work. Exact breakpoints and site-wide shared tokens remain **UNKNOWN**.
