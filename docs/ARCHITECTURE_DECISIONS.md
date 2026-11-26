# Architecture Decisions — Sendian Media

## ADR-001: Single Authoritative Astro Static Architecture
- **Context:** Baseline `ee91058` maintained two competing rendering pipelines: a handwritten Node HTML-string builder (`scripts/build.mjs`, `src/lib/render.mjs`, `src/lib/build.mjs`) and an untested catch-all Astro wrapper (`src/pages/[...path].astro`).
- **Decision:** Retire the handwritten HTML-string renderer and catch-all wrapper completely. Use Astro 7 (`output: 'static'`, `trailingSlash: 'always'`, `build.format: 'directory'`, `inlineStylesheets: 'never'`) with typed components under `src/components/`, `src/layouts/BaseLayout.astro`, and file-based localized routes under `src/pages/[locale]/`.
- **Consequences:** Single source of truth for HTML, CSS (`src/styles/site.css`), TypeScript client behavior (`src/scripts/site.ts`), SEO metadata, and static output in `dist/`.

## ADR-002: Fail-Closed Astro Integration for Integrity & Manifests
- **Context:** Direct `astro build` invocations could bypass external pre/post wrapper scripts.
- **Decision:** Attach `sendianIntegrityIntegration()` directly in `astro.config.mjs`:
  - `astro:build:start` calls `getSiteRuntime()`, executing strict config validation (`src/lib/config/index.ts`) and content governance (`src/lib/validation/content-governance.ts`) **before** Astro clears `dist/`, preserving any prior build on failure.
  - `astro:build:done` writes environment-specific `dist/_headers`, runs `scanBuiltArtifact(distDir, mode)`, and writes an immutable release manifest to `artifacts/release-manifest.json`.
- **Consequences:** Both `npm run build` and `npx astro build` enforce identical safety invariants.

## ADR-003: Separate Package Boundary for Sanity Studio
- **Context:** `studio/` requires React 19, `styled-components`, and Sanity v6 (`1,000+` packages), whereas the public website is a pure static Astro build with zero React runtime dependencies.
- **Decision:** Keep `studio/` as an independent package with its own `studio/package.json`, `studio/package-lock.json`, `studio/tsconfig.json`, and `studio/eslint.config.mjs`.
- **Consequences:** Keeps website dependency footprint clean (0 audit vulnerabilities in root) and prevents React/styled-components hoisting conflicts, while allowing independent Studio CI verification (`check`, `lint`, `sanity build`).

## ADR-004: Environment-Separated Content Tiers
- **Context:** Mixing demo candidates and production content in one array allowed flag-flipping to leak placeholder content.
- **Decision:** Physically separate `src/fixtures/preview-registry.ts` (demo projects, concept assets, seed metrics, draft legal notice, sample articles) from `src/content/production-registry.ts`. In `production` mode, `src/lib/site-runtime.ts` loads only `productionRegistry` and live Sanity `published` perspective queries.
- **Consequences:** Preview fixtures cannot enter a production build even if flags are mutated.

## ADR-005: Separate Cloudflare Wrangler Configs per Environment
- **Context:** A single `wrangler.jsonc` risks deploying preview or unverified builds to the wrong Worker target.
- **Decision:** Maintain distinct `wrangler.preview.jsonc`, `wrangler.staging.jsonc`, and `wrangler.production.jsonc` configurations, all disabling `workers_dev` and `preview_urls`, invoked exclusively through `scripts/deploy.mjs` after manifest checksum verification.
