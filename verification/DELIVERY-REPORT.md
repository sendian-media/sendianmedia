# Delivery verification — 2026-11-25

Status: **PRIVATE_PREVIEW_READY / PRODUCTION_HOLD**. No production deployment attempted.

## Verified evidence
- Node 22.16.0, npm 10.9.2; dependency-free build completed, 78 locale routes plus root and 404.
- `npm test`: 9/9 assertions passed; per-route HTML, links/assets, locale pairing, noindex, preview safety and failed production build preservation. See `node-tests.txt`.
- `python tests/browser_check.py`: 22/22 checks passed, see `browser-check.json`. Offline Chromium with CSS, SVG and JS inlined from the built artifact because network navigation is blocked in this environment. English and Arabic home at 320, 390, 768, 1024 and 1440 widths; no horizontal overflow. Navigation open/escape, portfolio filters/reset, six-channel selector, mock form, no-JS fallback and no browser JS errors.
- Full-page screenshots in this directory. Screens inspected: initial desktop and mobile; subsequent refined layout captured. Browser checks use actual output HTML, but do not prove a live HTTP request or vendor integration.
- Mark: 2 filled vector paths extracted from the approved PDF page 5 white-on-graphite treatment, with native coordinate geometry preserved. No font files bundled. Concept imagery generated programmatically; actual photography and client deliverables not supplied. The temporary text wordmark is not an original lockup.

## Limitations and gates
| Gate | Status |
|---|---|
| Real Astro compiler and package lock | BLOCKED — registry DNS unavailable; Astro adapter included but untested |
| TypeScript strict application checking | NOT RUN — most shared application code is ESM JS |
| Sanity Studio build and real publish/unpublish | NOT RUN — dependencies and account config unavailable |
| HubSpot native form submit, CRM mappings, events | NOT RUN — actual IDs, editor and account needed |
| SEO / GA4 / GBP baseline and permissions | NOT RUN — account access needed |
| Full creative approval, genuine project assets and business copy | PENDING — all case projects are demo candidates; no genuine performance claims |
| Real photography, final logo lockup, licensed typeface assets | PENDING |
| Legal entity/contact/retention/privacy | PENDING |
| Production-safe content renderer | PENDING — replace demo narrative and asset mapping with approved project fields; example schema supplied; do not flip approval flags on current fixtures |
| Lighthouse, axe, screen readers, real device, network and cross-browser tests | NOT RUN |
| Cloudflare Access, DNS, canonical redirects, production headers, rollback | NOT RUN — no remote deploy |
| Full analytics/CRM closed loop | PENDING — basic event code only; test real conversion and map CRM states |

## Decision deviations from original specification
The source documentation proposes an Astro + TypeScript primary build and original cinematic photography. To deliver a runnable artifact despite unavailable npm, the tested build uses Node ESM static generation and a shared Astro route adapter; the photographic placeholders are original vector concept artworks and the font families use fallback in this environment. Core preview routes include all P1 pages as illustrative scope, not as confirmed publishable services. No live Sanity or HubSpot account, analytics, production DNS or deployment has been touched. The exact final public release gates remain those in `project-documentation/Sendian_Media_Project_Documentation/docs/24-release-acceptance.md`; their status is not overwritten by this offline smoke run.

The initial documentation has been retained unchanged in `project-documentation/`. This report describes implementation differences and takes precedence only as factual evidence of what was actually built/tested.
