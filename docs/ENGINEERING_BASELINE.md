# Engineering Baseline — Sendian Media

**Status:** Batch A Foundation (`remediation/batch-a-foundation`)  
**Starting Baseline Commit:** `ee9105880110f8e8a01a521c5a56007f1557f1dc`  
**Audit Baseline Referenced:** Production readiness 41/100; 35 findings (11 blockers, 21 high, 3 medium); verdict `HOLD_FOR_REMEDIATION`.  
**Note on Audit Document:** `Sendian_Media_Independent_Audit_2026-11-25.md` was not present on disk in the workspace; baseline findings (F01–F10, F33–F35) were tracked from the Batch A specification and independently reproduced against commit `ee91058`.

## 1. Runtime & Toolchain Versions

| Component | Baseline (`ee91058`) | Batch A Remediated |
|---|---|---|
| Node.js (pinned) | Undeclared on PATH (`v20.20.2` default, `v22.18.0` via nvm) | `>=22.23.4` (`22.23.5` pinned in `.nvmrc` & `package.json`) |
| npm (pinned) | `10.8.2` / `10.9.3` (no `packageManager`) | `npm@10.9.9` pinned in `package.json` |
| Website build system | Dual (`scripts/build.mjs` HTML strings + untested Astro adapter) | Single authoritative `astro@7.4.13` (`npm run build` -> `astro build`) |
| TypeScript & checking | `allowJs: true`, `checkJs: false`, no `@astrojs/check` | `typescript@5.9.3` strict (`noUncheckedIndexedAccess: true`), `@astrojs/check@0.9.12` |
| Schema validation | Ad-hoc regexes in `src/lib/config.mjs` | `zod@4.6.7` in `src/schemas/config.ts` and `src/schemas/content.ts` |
| Linting & formatting | None | `eslint@10.15.0`, `typescript-eslint@8.74.0`, `eslint-plugin-astro@1.7.0`, `prettier@3.10.1` |
| Accessibility testing | None | `axe-core@4.14.1` integrated into Playwright `tests/browser_check.py` |
| Sanity Studio | `sanity@^4.0.0`, no lockfile, unbuilt | `sanity@6.25.0`, `react@19.2.2`, `styled-components@6.1.15`, locked & building |
| Lockfiles | None | `package-lock.json` and `studio/package-lock.json` |

## 2. Sanitized Source-of-Truth Reference

The full master documentation archive (`Sendian_Media_Project_Documentation_v1.zip`, 42 files) resides outside the public repository under `project-documentation/` (gitignored) because it contains internal commercial research and private competitor quotation benchmarks.

All 42 files in `project-documentation/Sendian_Media_Project_Documentation/` were verified against `MANIFEST.sha256` on 2026-11-27. Authorized developers obtain the private documentation archive from the Sendian Media project owner/secure drive and verify integrity with `MANIFEST.sha256` before referencing private brand PDFs (`logo-master.pdf`, `visual-identity.pdf`) or internal research.

## 3. Baseline Reproduction Summary (Pre-Remediation `ee91058`)

- `npm run build:astro` failed: `astro` binary not installed (`node_modules/` absent, no lockfiles).
- `npm test` failed on Windows: `node --test tests/*.test.mjs` unexpanded glob; running `node --test tests/site.test.mjs` directly passed 9/9 preview checks.
- `python tests/browser_check.py` failed on Windows: hardcoded `/usr/bin/chromium` and used inlined HTML instead of HTTP.
- **F02 reproduced:** `assertProduction()` accepted `APP_MODE=production` with `SITE_URL=http://localhost`, `HUBSPOT_REGION=invalid-region`, `GA4_MEASUREMENT_ID=invalid-ga`, `CONTACT_EMAIL=not-an-email`, `SANITY_PROJECT_ID=!!!invalid!!!`, and nil UUIDs.
- **F01 reproduced:** Toggling a single project record's `approved` and `status` flags bypassed the production portfolio check while allowing placeholder artwork, seeded metrics, and draft legal text.
- **F08/Remote governance:** GitHub `main` branch protection returned HTTP 404 (unprotected); repository visibility is `public`.
