# Sendian Media — Website (Batch A Remediation Candidate) 
# push - 2

A bilingual, portfolio-first, dark editorial agency website built with **Astro + TypeScript** static generation, native CSS, and lightweight client-side enhancements. **Private preview only. Not production-ready.** No live service has been changed.

## Quick Start (Local Preview)
1. Ensure Node.js `>=22.23.4` (`22.23.5` pinned in `.nvmrc`) and npm `>=10.9.9` are active.
2. Install reproducible dependencies: `npm ci` (and `npm --prefix studio ci` for Sanity Studio).
3. Build and serve the static preview: `npm run build && npm run preview` (or `npm run dev` for Astro dev server).
4. Open `http://127.0.0.1:4321/en/` (Arabic: `http://127.0.0.1:4321/ar/`).

## Authoritative Architecture
`npm run build` runs the single authoritative **Astro** static build (`astro build`), compiling `src/pages/` and `src/components/` directly into `dist/`, validating configuration (`src/schemas/config.ts`) and content governance (`src/lib/validation/content-governance.ts`), generating `dist/_headers`, scanning the build output (`src/lib/validation/artifact-scan.ts`), and writing an immutable release manifest to `artifacts/release-manifest.json`.

```text
src/
  components/   reusable Astro layout, navigation, home, portfolio, services, insights & form components
  layouts/      BaseLayout.astro
  pages/        index, 404, robots.txt, sitemap.xml, and [locale]/* static routes
  content/      approved services, channels, process, and production-registry.ts
  fixtures/     preview-registry.ts (isolated private preview fixtures; forbidden in production)
  schemas/      Zod schemas for environment configuration and production content contracts
  lib/          config, localization, seo, integrations (Sanity), runtime & validation
  styles/       site.css
  scripts/      site.ts
studio/         independent Sanity Studio workspace with studio/package-lock.json
docs/           permanent Batch A engineering baseline, contracts, runbooks & audit register
configuration/  integration setup and production record template
tests/          Node unit/config/governance/deploy tests and Playwright + axe-core browser suite
verification/   screenshots and browser verification output
```

## Quality Gates
- `npm run check` — `astro check && tsc --noEmit`
- `npm run lint` — `eslint .` + Prettier formatting verification
- `npm run validate:content` — schema & content-tier governance validation
- `npm run build` — authoritative Astro static build + artifact scan + release manifest
- `npm test` — 26 Node tests (`site`, `config`, `governance`, `deploy`)
- `npm run test:browser` — 32 real-HTTP Playwright + `axe-core` checks (desktop, mobile, RTL, reduced motion, no-JS)
- `npm run audit:deps` — dependency vulnerability check (`0` high/critical in website)

See [docs/BATCH_A_COMPLETION_REPORT.md](docs/BATCH_A_COMPLETION_REPORT.md) and [docs/AUDIT_REMEDIATION_REGISTER.md](docs/AUDIT_REMEDIATION_REGISTER.md) for current remediation status and remaining external blockers.

**Do not deploy preview builds publicly.** Cloudflare Access must protect preview/staging hostnames; `noindex` and `robots.txt` are not authentication. Production builds fail closed until approved production content, assets, legal copy, and vendor account IDs are supplied.
