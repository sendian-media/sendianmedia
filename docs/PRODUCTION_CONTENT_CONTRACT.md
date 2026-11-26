# Production Content Contract — Sendian Media

## 1. Content Lifecycle & Storage Separation

Content is partitioned into four explicit lifecycle tiers (`ContentTier = 'fixture' | 'draft' | 'production' | 'archived'`) and five statuses (`draft | review | approved | published | archived`):

| Tier | Location | Allowed in `preview` / `staging` | Allowed in `production` |
|---|---|---|---|
| `fixture` | `src/fixtures/preview-registry.ts` | Yes (visibly badged) | **Strictly Forbidden** |
| `draft` | `src/content/` or Sanity `drafts.**` | Yes (non-indexable) | **Strictly Forbidden** |
| `production` | `src/content/production-registry.ts` & Sanity `published` | Optional | Yes (only if all gates pass) |
| `archived` | `src/content/` | Excluded | Excluded |

## 2. Typed Schemas (`src/schemas/content.ts`)

Every core entity is validated at build time with Zod:
- `ClientRecordSchema`: `id`, localized `name` and `industry`, `relationship` (`group-affiliated | external-client | other-verified`), `relationshipVerificationRef`, `approvedPublic`.
- `AssetRecordSchema`: `id`, `kind` (`approved-original | generated-brand-concept | generated-project-placeholder | video-poster-placeholder`), `path`, positive `width`/`height`, localized `alt`, `rightsRef`, `provenance`, `approvedPublic`.
- `DeliverableSchema`: `id`, `serviceId`, localized `title`, `verified`.
- `BusinessOutcomeSchema`: `id`, `kind` (`quantitative | qualitative | seed`), localized `label`, `value`, `evidenceRef`, `verified`, `approvedPublic`.
- `SupportingEvidenceSchema`: `id`, `kind` (`client-signoff | contract-scope | analytics-export | media-rights`), `referenceId`, `verifiedBy`, `verifiedAt`.
- `ProjectRecordSchema`: links `clientId`, `serviceIds`, `deliverables`, `assetIds`, `outcomeIds`, `evidenceIds`, `sourceTier`, `status`, `scopeVerified`, `publishApproved`, `publicationPermissionRef`, and `translations.en` / `translations.ar` (`reviewed`, `reviewedBy`).
- `LegalPageSchema`: `id: 'privacy'`, `sourceTier`, `status`, `approved`, `legalNoticeRef`, `dataController`, `retentionSummary`, and reviewed EN/AR sections.
- `ArticleRecordSchema`: Sanity article contract enforcing `sourceTier === 'production'`, `approved === true`, unique `locale/slug`, and allowlisted Portable Text (`normal | h2 | h3 | blockquote`, `bullet | number` lists, `strong`, `em`, sanitized `http/https/mailto` links).

## 3. Fail-Closed Publication Rules (`src/lib/validation/content-governance.ts`)

In `APP_MODE=production`, a case study is blocked unless **all** of the following hold:
1. `sourceTier === 'production'`, `status === 'published'`, `publishApproved === true`, `scopeVerified === true`, and non-empty `publicationPermissionRef`.
2. Linked client has `approvedPublic === true` and non-empty `relationshipVerificationRef`.
3. `evidenceIds.length >= 1` and all referenced evidence records exist.
4. `deliverables.length >= 1` and every deliverable has `verified === true`.
5. Every referenced asset has `kind === 'approved-original'`, `approvedPublic === true`, and non-empty `rightsRef`.
6. Any referenced outcome has `kind !== 'seed'`, `verified === true`, `approvedPublic === true`, and non-empty `evidenceRef` (missing outcomes are omitted cleanly rather than fabricated).
7. Both `en` and `ar` translations have `reviewed === true`, non-empty `reviewedBy`, and pass placeholder-wording rejection.
8. At least one valid production project exists (current empty `productionRegistry` intentionally blocks public release).

## 4. Defense-in-Depth Artifact Scan (`src/lib/validation/artifact-scan.ts`)

After Astro renders `dist/`, every `.html`, `.xml`, `.txt`, `.js`, `.css`, and `.json` file is scanned. Production builds fail if any output contains preview banners, demo badges, concept-only disclaimers, seeded metric wording, `data-demo-form`, unfinished legal copy, placeholder project artwork paths (`/assets/{corporate,radiance,technology,food,health,green}.svg`), dummy contact info, secret token patterns, or unexpected `noindex` tags.
