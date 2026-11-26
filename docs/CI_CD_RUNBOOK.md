# CI/CD Runbook — Sendian Media

Workflow definition: `.github/workflows/ci.yml`  
Permissions: Least-privilege `permissions: { contents: read }`. CI does **not** perform automatic deployments.

## 1. Required CI Gates (`website-gates` & `studio-gates`)

| Step | Command | Purpose |
|---|---|---|
| Clean install (website) | `npm ci` | Verifies reproducible install from `package-lock.json` on Node `.nvmrc` (`22.23.5`) |
| Type checking | `npm run check` | `astro check && tsc --noEmit` across all `.astro` and `.ts` files |
| Linting & formatting | `npm run lint` | `eslint .` + Prettier style check |
| Content governance | `npm run validate:content` | Runs `scripts/validate-content.mjs` against schemas & registries |
| Authoritative build | `npm run build` | Runs `astro build`, writes `_headers`, scans `dist/`, generates `artifacts/release-manifest.json` |
| Unit & negative regression | `npm test` | Runs 26 tests across `site`, `config`, `governance`, and `deploy` suites |
| Browser & a11y smoke | `npm run test:browser` | Real HTTP Playwright suite across 5 viewports, EN/AR, RTL, reduced motion, no-JS, and `axe-core` |
| Dependency audit | `npm run audit:deps` | Fails on any `high` or `critical` vulnerability in website dependencies |
| Secret scan | `grep -rnE ...` | Checks source and `dist/` for leaked token prefixes |
| Studio install & check | `npm ci`, `npm run check`, `npm run lint` | Validates Sanity Studio separately using `studio/package-lock.json` |
| Studio build | `npx sanity build dist --yes` | Verifies Studio compiles with isolated non-production CI project ID (`ci123456`) |

## 2. Diagnostic vs Owner-Dependent Gates

- **Diagnostic in CI:** `studio` `npm audit --audit-level=high` (`continue-on-error: true`) tracks two transitive CLI-only high advisories (`js-yaml`, `smol-toml` under `@sanity/cli -> @vercel/frameworks`) documented in `docs/SECURITY_AND_REPOSITORY_GOVERNANCE.md`.
- **Owner-dependent gates (outside PR CI):**
  - Live Sanity `published` dataset fetch & webhook rebuild test.
  - Live HubSpot EN/AR embed submission & CRM property verification.
  - Live GA4 `DebugView` consent & event deduplication check.
  - Cloudflare Access authentication probe, DNS cutover, and rollback drill.
  - Protected `main` branch rules & GitHub `production` environment reviewer approval.

## 3. Windows Local Development Note

The project requires Node `>=22.23.4` (`.nvmrc`: `22.23.5`). If the workstation PATH defaults to an older Node runtime (e.g., Node 20), activate Node `22.23.5` via nvm (`nvm use 22.23.5` or prepend `C:\Users\samer\AppData\Local\nvm\v22.23.5` to `PATH`) before running `npm` scripts.
