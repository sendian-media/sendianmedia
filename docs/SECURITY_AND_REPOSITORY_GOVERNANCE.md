# Security & Repository Governance — Sendian Media

## 1. Repository Exposure Review

Reviewed working tree, `.gitignore`, and starting commit `ee9105880110f8e8a01a521c5a56007f1557f1dc` on `https://github.com/rosannimoreira-droid/sendian-media-website`:

| Category | Status in `ee91058` | Batch A Action |
|---|---|---|
| `project-documentation/` (private research, competitor quotations, brand PDFs) | Excluded via `.gitignore` before initial commit; **not** in Git history | Kept excluded; documented `MANIFEST.sha256` verification workflow for authorized developers |
| `.env` / live credentials / tokens | Not present in `ee91058` or working tree | `.gitignore` enforces `.env` / `.env.*` (`!.env.example`); local pattern scan confirmed 0 leaked secrets |
| Generated HTML build artifacts (`dist/`) | Tracked in `ee91058` (stale static copy) | Removed from Git tracking (`git rm -r --cached dist`) and added `dist/` + `artifacts/` + `.astro/` to `.gitignore` |
| Verification screenshots (`verification/*.png`) | Tracked preview screenshots of illustrative demo site | Retained outside `dist/`; contains no real client evidence or secrets |
| Named candidate portfolio records | Present in `src/lib/content.mjs` as unapproved preview candidates | Isolated into `src/fixtures/preview-registry.ts` with `sourceTier: 'fixture'` and blocked from production builds |

## 2. Dependency Vulnerability & License Governance

- **Website (`package.json`):** Upgraded `astro` to `7.4.13` and `zod` to `4.6.7`. `npm audit --audit-level=high` reports **0 vulnerabilities** across 474 packages. All direct dependencies use permissive OSI licenses (MIT / Apache-2.0 / ISC).
- **Sanity Studio (`studio/package.json`):** Upgraded to `sanity@6.25.0`, `react@19.2.2`, `styled-components@6.1.15`. `npm audit` reports 2 transitive high advisories (`js-yaml`, `smol-toml` inside `@sanity/cli -> @vercel/frameworks`) and moderate CLI advisories (`glob`, `minimatch`, `i18next`).
  - **Accepted Temporary Exception (Batch A):** `@vercel/frameworks` is invoked only by the local/CI Sanity CLI framework detector and is never bundled into the static website (`dist/`) or the Studio browser runtime. Tracked for upstream Sanity CLI patch; documented in CI (`continue-on-error: true` diagnostic step on Studio audit while website `audit:deps` remains a strict blocking gate).

## 3. Recommended GitHub Repository & Branch Protections (Owner Action Required)

Remote inspection via `gh api repos/rosannimoreira-droid/sendian-media-website/branches/main/protection` returned `HTTP 404 (Branch not protected)`, and repository visibility is currently `public` (per owner selection).

| Control | Local / Repo Implementation | Remote GitHub Status |
|---|---|---|
| Least-privilege CI workflow token (`contents: read`) | Implemented in `.github/workflows/ci.yml` | Active on workflow definition |
| Require pull request before merging to `main` | Documented | **PENDING OWNER ACTION** |
| Require passing CI status checks (`Website & Governance Gates`, `Sanity Studio Gates`) | Defined in `.github/workflows/ci.yml` | **PENDING OWNER ACTION** |
| Require code-owner / peer review approval | Recommended | **PENDING OWNER ACTION** |
| Block force pushes & branch deletion on `main` | Recommended | **PENDING OWNER ACTION** |
| GitHub `production` environment with required reviewers | Recommended | **PENDING OWNER ACTION** |
| Repository visibility review (`private` vs `public`) | `project-documentation/` and `dist/` excluded locally | **OWNER CHOICE (`public`)** |
