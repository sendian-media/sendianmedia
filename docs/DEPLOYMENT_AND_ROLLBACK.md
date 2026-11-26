# Deployment & Rollback Runbook — Sendian Media

## 1. Environment-Isolated Wrangler Configurations

| Target (`DEPLOY_TARGET`) | Wrangler Config | Worker Name | Access Protection | Indexing |
|---|---|---|---|---|
| `preview` | `wrangler.preview.jsonc` | `sendian-media-preview` | Cloudflare Access required (`ACCESS_VERIFIED=yes`) | `noindex, nofollow` |
| `staging` | `wrangler.staging.jsonc` | `sendian-media-staging` | Cloudflare Access required (`ACCESS_VERIFIED=yes`) | `noindex, nofollow` |
| `production` | `wrangler.production.jsonc` | `sendian-media-production` | Public after owner signoff | `index, follow` |

All three configurations set `"workers_dev": false` and `"preview_urls": false` so unauthenticated preview URLs are not exposed by default.

## 2. Local Preview Server (`scripts/serve.mjs`)

- Binds to `127.0.0.1:4321` by default (refuses non-loopback `HOST` unless `ALLOW_NON_LOOPBACK=yes`).
- Serves `dist/` with `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `X-Frame-Options: DENY`, `X-Robots-Tag: noindex, nofollow`, `Cache-Control: no-store`, and `Permissions-Policy`.

## 3. HTTP Security Headers (`dist/_headers`)

Generated automatically at `astro:build:done`:
- `X-Content-Type-Options: nosniff`
- `Referrer-Policy: strict-origin-when-cross-origin`
- `X-Frame-Options: DENY`
- `Permissions-Policy: camera=(), microphone=(), geolocation=(), interest-cohort=()`
- `Content-Security-Policy`:
  - `preview`/`staging`: `default-src 'self'; base-uri 'self'; object-src 'none'; frame-ancestors 'none'; form-action 'self' ...; script-src 'self'; style-src 'self'; img-src 'self' data: https://cdn.sanity.io; font-src 'self'; connect-src 'self'; frame-src 'none'` + `X-Robots-Tag: noindex, nofollow` + `Cache-Control: no-store`.
  - `production`: allows configured HubSpot embed hosts (`js*.hsforms.net`, `forms*.hsforms.com`, `forms.hubspot.com`), Sanity CDN images (`https://cdn.sanity.io`), and GA4 (`https://www.googletagmanager.com`, `https://www.google-analytics.com`, `https://region1.google-analytics.com`, `https://analytics.google.com`) when `GA4_ENABLED=true`.
- `Strict-Transport-Security: max-age=31536000` is emitted **only** in `production` when `ENABLE_HSTS=true` after owner HTTPS/subdomain verification.

## 4. Release Manifest & Deployment Gate (`scripts/deploy.mjs`)

Every `npm run build` writes `artifacts/release-manifest.json` (gitignored, outside `dist/`) recording:
`buildId`, `commitSha`, `mode`, `site`, `builtAt`, `contentRevision`, `lockfileSha256`, `configValidated`, `fileCount`, `artifactDigestSha256`, and per-file SHA-256 entries.

`npm run deploy` (`scripts/deploy.mjs`) fails closed if:
- `DEPLOY_TARGET` is missing or not `preview | staging | production`.
- `AUTHORIZED_DEPLOY !== 'yes'`.
- `APP_MODE !== DEPLOY_TARGET`.
- Non-production deploy lacks `ACCESS_VERIFIED=yes`.
- Production deploy lacks `PRODUCTION_AUTHORIZED=true`, `PRODUCTION_TARGET_APPROVED=yes`, or has a dirty working tree.
- `artifacts/release-manifest.json` is missing, older than 24h (`maxAgeMs`), mismatched on `commitSha` or `package-lock.json` hash, or `dist/` files/checksums were altered after build.
- Final `scanBuiltArtifact('dist', target)` detects any violation.

## 5. Promotion & Rollback Procedure (Owner-Dependent)

1. **Protected Staging Promotion:** Build with staging env vars, verify Cloudflare Access policy blocks unauthenticated requests on staging hostname, run `DEPLOY_TARGET=staging AUTHORIZED_DEPLOY=yes ACCESS_VERIFIED=yes npm run deploy`, capture deployment ID and header probe evidence.
2. **Production Cutover (Only after Batch B/C & release acceptance):** Inventory DNS/subdomains, build clean RC on `main`, run `DEPLOY_TARGET=production AUTHORIZED_DEPLOY=yes PRODUCTION_AUTHORIZED=true PRODUCTION_TARGET_APPROVED=yes npm run deploy`, verify live HTTP status codes, headers, 404, EN/AR forms, and GA4.
3. **Rollback:** Do not delete previous Cloudflare Worker deployment version during cutover. On any P0 defect (fixture leak, broken nav/locale, form failure, secret leak), immediately roll back to the previous verified Cloudflare Worker version (`wrangler rollback --config wrangler.production.jsonc`), verify restored routes and headers, and record the incident.
