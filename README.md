# Sendian Media — Website implementation / private preview v0.1.0

A bilingual, portfolio-first, dark editorial agency website, based on the November 25, 2026 master documentation. This package contains the working static preview, all implementation files, an Astro route adapter, Sanity Studio source, native HubSpot Forms integration code and Cloudflare configuration. **Private preview only. Not production-ready.** No live service has been changed.

## Start immediately (Windows)
1. Extract ZIP to a normal directory. Install Node.js 22.12+ if needed.
2. Double-click `start-preview.bat`, or open a terminal in this folder and run `npm run dev`.
3. Open `http://localhost:4321/en/`. Arabic: `http://localhost:4321/ar/`.

macOS/Linux: `sh start-preview.sh`. No npm installation required for the tested build. `npm run build` writes `dist/`; `npm run preview` serves the existing output. The archive includes built preview HTML/CSS/JS. Root URL redirects to `/en/` in the browser. Keep the terminal running; Ctrl+C stops the local preview.

## What's implemented
- 78 localized routes (39 per language), plus root and real 404. Eight P0 and three P1 service pages in preview; 19 portfolio candidate case pages; About, Work, Services, Approach, Contact, Privacy and sample Insights.
- Responsive design, original abstract SVG brand concept and illustrative project artwork, sourced emblem vector, typography fallback, RTL, mobile navigation, three portfolio filters with reset/count, six-channel explorer, keyboard/reduced-motion/no-JS fallback.
- Private sample case metrics and visible placeholder labeling; no actual enquiry transmission or analytics requests in default mode.
- SEO metadata, canonical, alternate locales, sitemap and robots generation, noindex in preview; Cloudflare configuration and production build guardrails.
- Sanity published-article fetch at build time, Studio schemas, Portable Text renderer (supported subset); native modern or legacy HubSpot embed with success callback, consent-gated GA4 adapter. Real accounts not connected.

## Architecture and files
```
src/lib/content.mjs     central bilingual service, portfolio, channel and sample article data
src/lib/render.mjs      reusable HTML rendering functions / layouts / page templates
src/lib/config.mjs      environment config and production gate
src/lib/sanity.mjs      Sanity published GROQ fetch and validation
src/lib/build.mjs       shared route and SEO outputs
src/pages/              Astro static adapter and endpoint routes
public/assets/          generated SVG illustrations and sourced emblem
public/styles/site.css  responsive design system
public/scripts/site.js  progressive client-side behavior
scripts/                tested static builder, local server, artwork and deploy guard
studio/                 Sanity Studio configuration and schemas
configuration/         integration setup and production data example
project-documentation/ private source-of-truth documents and original brand PDFs
verification/          screenshots and validation report
tests/                 Node assertions and offline browser smoke checks
dist/                  built private-preview site
```

## Astro and dependency setup
Network access to npm was unavailable during creation. The implementation uses shared plain ESM renderers and an Astro catch-all adapter to compile the same route model after dependencies are installed. `npm install` on your connected workstation creates a lockfile; then `npm run build:astro` outputs `dist-astro/`. Review output parity and run Astro/Studio CI before using this as the primary build. Astro and Studio compilation, TS checking, package audit and lockfile have not been completed here. Native JS is used for the shared renderer; `tsconfig.json` and Studio TypeScript are included. Do not mistake the successful dependency-free build for verified Astro compilation.

## Editing
- Replace illustration IDs in the central content data and update image references/components; illustrations are SVG concept art, not photos or client evidence. For genuine project media add optimized WebP/AVIF and accessible metadata, extend image helper to handle approved asset paths. Candidate content is intentionally marked unapproved; actual case-study narratives and metrics need individual replacement/review. Do not just toggle `approved` flags on seeded data.
- `public/assets/mark.svg` and `mark-orange.svg` use path geometry extracted directly from p.5 of the supplied vector PDF. The temporary typeset wordmark is not the approved original lockup; replace when source available. The approved font families are named in CSS; fallback system fonts were used in preview. Install/license actual webfonts through the project (not included).
- Editorial team uses Sanity after account setup; see `configuration/SETUP.md`. No generated client art or demo article should enter a public build.
- HubSpot native form settings and GA4 config are described in `configuration/SETUP.md`. `.env.example` contains names only. Do not add credentials to public output.

## Tests and release
`npm run build && npm test` verifies 9 test cases including every generated route and root-relative asset link, translation pairing and production failure. `python tests/browser_check.py` requires Python Playwright and Chromium; it inlines generated resources to test UI offline (browser network was restricted). Test real local HTTP, browsers, accessibility, performance, vendor services, live headers and Cloudflare Access separately. Full acceptance checklist in source documentation.

**Do not deploy this preview publicly.** Cloudflare Access must protect staging; robots/noindex are not privacy controls. Production build intentionally rejects missing approvals, form IDs, account config and unapproved portfolio. The production data model and copy need real records and a final legal review. This archive does not supply account credentials, active deployment, real photography, or approved result claims. A private preview build is a functioning development deliverable, not launch authorization.
