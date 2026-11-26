# Integration Setup & Environment Guide

> Note: Vendor integrations have not been connected to live Sendian Media accounts yet.

## Build & Local Preview
- Node.js `>=22.23.4` (`22.23.5` in `.nvmrc`) and npm `10.9.9`.
- Install locked dependencies: `npm ci`.
- Preview build & loopback server: `npm run build && npm run preview`, then open `http://127.0.0.1:4321/en/` or `/ar/`.
- To load local environment variables for builds: `node --env-file=.env ./node_modules/.bin/astro build` (or export variables in shell). Never commit `.env`.
- `APP_MODE=preview` (default) enforces `noindex,nofollow`, isolates `src/fixtures/preview-registry.ts`, and disables live HubSpot/GA4 requests.

## Sanity Studio (`studio/`)
1. Create an agency-owned Sanity project and dataset at `sanity.io/manage`.
2. `cd studio && npm ci`, set `SANITY_STUDIO_PROJECT_ID` and `SANITY_STUDIO_DATASET`, then run `npm run dev` (or `npm run build` to verify Studio compilation).
3. In root `.env`, set `SANITY_PROJECT_ID`, `SANITY_DATASET`, `SANITY_API_VERSION` (`YYYY-MM-DD`), and build-only `SANITY_READ_TOKEN` if the dataset is private.
4. Production builds fetch only `approved == true` documents using `perspective=published`; missing Sanity configuration or invalid documents fail closed.

## HubSpot Forms
1. Create separate English and Arabic HubSpot forms (`HUBSPOT_FORM_ID_EN` and `HUBSPOT_FORM_ID_AR` must be distinct non-placeholder UUIDs).
2. Configure `HUBSPOT_PORTAL_ID`, `HUBSPOT_REGION` (`na1 | na2 | eu1 | ap1`), and `HUBSPOT_FORM_EDITOR` (`modern | legacy`).
3. Verify live submission, CRM property mapping, notifications, and `generate_lead` deduplication against test records before production signoff.

## Cloudflare Workers Static Assets
- Three isolated configs exist: `wrangler.preview.jsonc`, `wrangler.staging.jsonc`, and `wrangler.production.jsonc` (`workers_dev: false`, `preview_urls: false`).
- `npm run deploy` (`scripts/deploy.mjs`) requires `DEPLOY_TARGET`, `AUTHORIZED_DEPLOY=yes`, `ACCESS_VERIFIED=yes` (for preview/staging), clean Git working tree, and valid `artifacts/release-manifest.json` matching `HEAD`, `package-lock.json`, and `dist/` checksums.
- See [docs/DEPLOYMENT_AND_ROLLBACK.md](../docs/DEPLOYMENT_AND_ROLLBACK.md) for promotion, CSP/headers, and rollback procedures.

## Analytics & SEO
- `GA4_ENABLED=true` and valid `GA4_MEASUREMENT_ID` (`G-...`) are consent-gated in `production` mode only.
- Verify Search Console domain ownership, canonical redirects, and sitemap submission during production cutover.
