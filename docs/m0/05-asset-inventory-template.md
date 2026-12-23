# Asset Inventory Template

**Status:** Template retained. 23 public desktop assets were observed and attributed in [09-observed-public-design-evidence.md](./09-observed-public-design-evidence.md); none were downloaded or approved for reuse. Interns OS and AI-assistant asset inventories remain unverified.  
**Rule:** Record provenance. Do not hotlink, copy private assets, or claim ownership.

The public-page screenshots are reference evidence, not locally captured or licensed asset files. Do not mark an asset `CAPTURED` solely because it appears in a screenshot.

## What to inventory

- Logos and brand marks
- Photography and illustrations
- Background images and textures
- Icons and icon-font glyphs
- Fonts and font files
- Video and audio
- Lottie/JSON animations
- Favicons, app icons, and PWA icons
- OG/social preview images
- Decorative SVGs
- Course, internship, event, blog, and profile images

## Required columns

| Column | Meaning |
|---|---|
| `asset_id` | Stable ID, e.g. `AST-PUB-001` |
| `platform` | `public`, `internops`, or `ai-assistant` |
| `route` | Route where the asset appears |
| `viewport` | Viewport used for observation |
| `asset_type` | `logo`, `image`, `icon`, `font`, `video`, `audio`, `animation`, `favicon`, `og-image`, `other` |
| `usage` | Header, hero, card, footer, background, etc. |
| `source_url` | Public URL or `UNKNOWN` |
| `local_filename` | File in the asset store, or `NOT CAPTURED` |
| `dimensions` | Intrinsic `width×height`, or `UNKNOWN` |
| `format` | PNG, JPG, WEBP, SVG, WOFF2, MP4, etc. |
| `file_size` | Bytes, or `UNKNOWN` |
| `alt_text` | Observed alt text, or `UNKNOWN` |
| `permission` | `public-reference`, `company-provided`, `licensed`, `unknown` |
| `status` | `OBSERVED`, `CAPTURED`, `MISSING`, `BLOCKED`, `UNKNOWN` |
| `checksum` | SHA-256 if a local file exists |
| `notes` | Provenance, redaction, or replacement notes |

Machine-readable template: `docs/m0/templates/asset-inventory-template.csv`.

## Recommended table

The example rows below are placeholders, not actual asset records. The column order matches the 16-column CSV template.

| Asset ID | Platform | Route | Viewport | Type | Usage | Source URL | Local file | Dimensions | Format | Size | Alt text | Permission | Status | Checksum | Notes |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| AST-PUB-EXAMPLE | public | `UNKNOWN` | `UNKNOWN` | logo | Header | `UNKNOWN` | `NOT CAPTURED` | `UNKNOWN` | `UNKNOWN` | `UNKNOWN` | `UNKNOWN` | `unknown` | `UNKNOWN` | `UNKNOWN` |
| AST-IOS-EXAMPLE | internops | `UNKNOWN` | `UNKNOWN` | logo | Header | `UNKNOWN` | `NOT CAPTURED` | `UNKNOWN` | `UNKNOWN` | `UNKNOWN` | `UNKNOWN` | `unknown` | `UNKNOWN` | Authorized evidence required |

## Capture method

1. Open the page in a browser with DevTools.
2. Record asset URLs from the Network panel, filtered by `Img`, `Media`, `Font`, and `Other`.
3. Record the DOM element and usage location.
4. Download only public assets that are safe to store locally and permitted by the site’s terms.
5. Compute dimensions and checksum locally.
6. Record the source route, viewport, and timestamp.
7. If an asset is private, inaccessible, or license-unknown, mark `BLOCKED` or `UNKNOWN`; do not copy it.

## Fonts

- Record computed `font-family`, loaded font files, weights, and styles.
- Do not bundle a font unless its license permits it.
- If the font cannot be identified, mark `UNKNOWN` and use a system fallback in the prototype with a recorded deviation.

## Icons

- Prefer the observed SVG or icon font.
- If the library is identifiable, record its name and version.
- If not, record the visual shape and mark `UNKNOWN`; do not substitute a different icon silently.

## Images

- Record intrinsic dimensions, not rendered dimensions.
- Record responsive sources (`srcset`, `<picture>`) if present.
- Record alt text exactly; do not invent accessible names.
- If an image contains a person or PII, do not copy it into the prototype without authorization.

## Status definitions

| Status | Meaning |
|---|---|
| `OBSERVED` | Seen in the page, but not downloaded. |
| `CAPTURED` | Local file exists with metadata and checksum. |
| `MISSING` | Referenced but unavailable. |
| `BLOCKED` | Cannot be captured due to access, permission, or policy. |
| `UNKNOWN` | Not enough evidence. |

## Completion criteria

- Every P0 page has its logo, hero, icon, and font assets recorded.
- Every captured asset has a source, dimensions, format, checksum, and permission status.
- Every missing or blocked asset is in the unknown/deviation register.
- No asset is marked `CAPTURED` without a local file and checksum.
