# Public Dynamic Route Evidence

**Date:** 21 November 2026  
**Method:** Public sitemap lookup followed by read-only page capture. No forms were submitted, no accounts were used, and no media playback was initiated.  
**Status:** Eight dynamic route patterns have one public sample at desktop, tablet, and mobile. The profile pattern remains unsampled.

## Samples

| ID | Pattern | Sample route | Rendered title | Viewports |
|---|---|---|---|---|
| PUB-D01 | `/jobdetail/job-{id}` | `/jobdetail/job-59273745` | KYC Operations Analyst 1 at Citi - Job Details \| Uptoskills | 1440×900, 768×1024, 390×844 |
| PUB-D02 | `/events/{id}` | `/events/92241495` | HackFest - Hackathon \| Uptoskills | 1440×900, 768×1024, 390×844 |
| PUB-D03 | `/leagues/{id}/view` | `/leagues/105/view` | MLOps Fundamentals - Machine Learning League \| Uptoskills | 1440×900, 768×1024, 390×844 |
| PUB-D04 | `/help/category/{id}` | `/help/category/17` | Common Guides \| Help Center \| Uptoskills | 1440×900, 768×1024, 390×844 |
| PUB-D05 | `/blog/{slug}` | `/blog/a-fresh-start-in-harare-inside-india-s-bold-new-squad-changes-for-the-zimbabwe-t20is` | A Fresh Start in Harare: Inside India’s Bold New Squad Changes for the Zimbabwe T20Is \| UptoSkills Blog | 1440×900, 768×1024, 390×844 |
| PUB-D06 | `/blog-shorts/{id}` | `/blog-shorts/27660304` | Learn. Grow. Upskill. Repeat. … \| Uptoskills | 1440×900, 768×1024, 390×844 |
| PUB-D07 | `/arena/{slug}` | `/arena/count-pairs-with-equal-digit-sum` | Count Pairs with Equal Digit Sum: Medium Coding Problem | 1440×900, 768×1024, 390×844 |
| PUB-D08 | `/arena/topics/{slug}` | `/arena/topics/recursion` | Recursion Coding Problems for Practice \| UptoSkills Arena | 1440×900, 768×1024, 390×844 |
| PUB-D09 | `/profile/{slug}` | — | UNKNOWN | PENDING; profile data not sampled |

## Evidence locations

- Samples are stored under `reference/public/_dynamic/<family>/<pattern>/<viewport>/`.
- Each captured sample includes viewport and full-page PNGs, text, DOM, accessibility snapshot, structure/styles, network/console, and `meta.json` with the final URL, status, dimensions, and checksums.
- The dynamic-pattern status is in `docs/m0/manifests/public-dynamic-routes.csv`.
- The screenshot records are in `reference/public/_manifest/capture-log-20261121-responsive.csv`; the 7 additional dynamic samples include desktop images in that log as well as tablet/mobile images.

## Limits

- These are one-time public examples, not coverage of all listed dynamic URLs or content states.
- `/profile/{slug}` can contain personal profile content and remains unsampled. Do not collect profile data without explicit authorized scope.
- The short-video page was captured without clicking playback controls. Some client-side pages may use internal scrolling; a full-page height equal to the viewport does not establish that all internal content was traversed.
- No role, ownership, or API authorization behavior is inferred from a public route or HTTP 200 response.
