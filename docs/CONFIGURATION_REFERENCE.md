# Configuration Reference — Sendian Media

All environment configuration is parsed and strictly validated by `resolveConfig()` in `src/lib/config/index.ts` against `AppConfigSchema` in `src/schemas/config.ts`.

## 1. Environment Modes (`APP_MODE`)

| Mode | Purpose | Indexing | Fixtures / Mock Form | Required External IDs |
|---|---|---|---|---|
| `development` | Local Astro dev server | `noindex,nofollow` | Allowed | None |
| `preview` | Private preview build (default) | `noindex,nofollow` | Allowed | None |
| `staging` | Protected pre-release verification | `noindex,nofollow` | Allowed unless disabled | Optional test IDs |
| `production` | Public release build | `index,follow` | **Forbidden** | All production gates required |

## 2. Variable Contract

| Variable | Classification | Validation Rules | Required in Production |
|---|---|---|---|
| `APP_MODE` | Build config | Exact enum: `development \| preview \| staging \| production` | Yes |
| `SITE_URL` | Public origin | Origin only; in production must be HTTPS and not `localhost`, `*.workers.dev`, `staging.*`, `preview.*`, or `example.*` | Yes |
| `LEGAL_NAME` | Public legal entity | Non-empty, rejects placeholder words (`test`, `demo`, `example`, `placeholder`, `tbd`) | Yes |
| `PRIVACY_APPROVED` | Release gate | Must be `'true'` | Yes |
| `CONTENT_APPROVED` | Release gate | Must be `'true'` | Yes |
| `BRAND_APPROVED` | Release gate | Must be `'true'` | Yes |
| `PRODUCTION_AUTHORIZED` | Release gate | Must be `'true'` | Yes |
| `CONTACT_EMAIL` | Public contact | Valid email; in production rejects `example.*`, `.invalid`, `.test`, `test@`, `demo@` | Yes |
| `CONTACT_PHONE` | Public contact | Optional; if set in production, valid international `+` phone without dummy zeros | Optional |
| `SANITY_PROJECT_ID` | Public project ID | `^[a-z0-9]{5,16}$`, rejects placeholder prefixes (`test*`, `demo*`, `sample*`, etc.) | Yes |
| `SANITY_DATASET` | Public dataset | `^[a-z0-9](?:[a-z0-9_-]{0,62}[a-z0-9])?$`; in production rejects `test`, `demo`, `draft`, `staging` | Yes |
| `SANITY_API_VERSION` | API pin | Valid calendar `YYYY-MM-DD` date (`>= 2021-03-25`) | Yes |
| `SANITY_READ_TOKEN` | **Build-only secret** | Stored in `secrets.sanityReadToken`, never placed in `AppConfig`, HTML, or JS | If private dataset |
| `HUBSPOT_PORTAL_ID` | Public embed ID | `^[1-9]\d{4,11}$`, rejects repeated single-digit placeholders | Yes |
| `HUBSPOT_REGION` | Public embed region | Exact enum: `na1 \| na2 \| eu1 \| ap1` | Yes |
| `HUBSPOT_FORM_EDITOR` | Public embed mode | Exact enum: `modern \| legacy` | Yes |
| `HUBSPOT_FORM_ID_EN` | Public form GUID | Standard UUID, rejects nil (`0000...`) and repeated-char UUIDs | Yes |
| `HUBSPOT_FORM_ID_AR` | Public form GUID | Standard UUID, distinct from `HUBSPOT_FORM_ID_EN` | Yes |
| `GA4_ENABLED` | Analytics toggle | Boolean (`true` by default in production unless explicitly `'false'`) | Optional |
| `GA4_MEASUREMENT_ID` | Public GA4 ID | `^G-[A-Z0-9]{6,12}$`, rejects `G-XXXXXXXXXX`, `G-00000000`, `G-TEST*` | When `GA4_ENABLED=true` |
| `ALLOW_PREVIEW_FIXTURES` | Preview safety flag | **Must not be `'true'`** in `production` | Forbidden in prod |
| `USE_MOCK_CONTACT_FORM` | Preview safety flag | **Must not be `'true'`** in `production` | Forbidden in prod |

Syntactic validation confirms format only; actual account ownership, form CRM mappings, and consent behavior remain operational verification gates (Batch B / release acceptance).
