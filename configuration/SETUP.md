# Integration setup (not performed against real accounts)

## Build and preview
- Node 22.12 or later. The offline static renderer requires no package installation. Run `npm run dev`, then open http://localhost:4321/en/ or /ar/.
- `dist/` is the generated preview output. Serve it over HTTP (do not double-click HTML files; asset URLs are root-relative).
- Internet-connected environment: run `npm install` to resolve Astro/Wrangler and create the lockfile, then `npm run build:astro`; inspect output in `dist-astro/`, compare routes and test before adopting it as the main build. Astro/Studio package installation and Astro compilation could not be exercised in the delivery environment. The tested fallback is Node-based static generation, not an Astro compiler run.
- To load local environment values use `node --env-file=.env scripts/build.mjs`; keep `.env` outside public output and Git. `APP_MODE=preview` always disables live forms and analytics. Do not add actual production credentials to preview fixture content.

## Sanity Studio
1. Create an agency-owned project and dataset at sanity.io/manage. Decide whether to use a private dataset and restricted read token. Add editorial users under least privilege.
2. `cd studio`, run `npm install`, set `SANITY_STUDIO_PROJECT_ID` and `SANITY_STUDIO_DATASET` in your shell, then `npm run dev`. For deployment configure authorized Studio hosting and access; `studio.sendianmedia.com` is proposed, not configured.
3. Create Author/Category records; create an article with locale, stable translation group, slug, excerpt, body, publication date, SEO and `approved=true` only after editorial review. Create separate Arabic/English documents. Supported body is paragraphs, H2/H3, quotes, lists, links and basic inline formatting; embedded images and nested lists are not supported in this implementation. Hero images are supported separately. Confirm accessibility and image rights.
4. In root `.env` set `SANITY_PROJECT_ID`, `SANITY_DATASET`, `SANITY_API_VERSION`, and build-only `SANITY_READ_TOKEN` when necessary. Build with `node --env-file=.env scripts/build.mjs`. Fetch uses explicit published perspective. Validate test articles and unpublish/delete behavior. Missing CMS config in preview uses local sample; actual provider failure aborts build.
5. Create a protected Cloudflare build/deploy hook only after production authorization. Filter published changes, including unpublish/delete; test failures and previous-deployment retention. Never commit hook URLs or read tokens. Prefer signed intermediary/CI workflow if validation required. No hook is currently installed.

## HubSpot Forms
1. Marketing > Forms. Create separate EN and AR forms with shared CRM properties: name, company, email, service interest, description, optional phone and budget; privacy/consent per reviewed policy. Use updated editor where possible.
2. Copy the actual embed code from each form. Enter portal ID, region, form IDs and editor type in `.env`. Default `HUBSPOT_FORM_EDITOR=modern` uses the updated `hs-form-frame` embed and global events; `legacy` uses `hbspt.forms.create`. Confirm both against exact copied code and vendor plan. No private token is required to embed.
3. Style the iframe using HubSpot's own form editor. Do not manipulate the iframe DOM. Verify mobile and RTL presentation, domain authorization, anti-spam settings, and privacy/cookie behavior. Alternative verified email/phone required for production.
4. Native form submits to HubSpot. Validate actual contact creation, consent, mapped properties, notifications and original/last-touch attribution. Set service/locale context using supported HubSpot configuration; hidden-field mapping has not been verified. HubSpot tracking code may be required for vendor attribution, subject to consent/legal review. See https://knowledge.hubspot.com/forms/set-up-and-style-your-form-on-an-external-site and https://knowledge.hubspot.com/forms/find-your-form-guid.
5. Confirm `generate_lead` only on a documented success event for this form ID; one successful conversion event per contact-page visit currently deduped. Validate against real test form. Never send form field contents to GA4. CRM property/lifecycle and closed-loop events remain account-side configuration work.

## Cloudflare
- No Cloudflare mutation has been performed. `wrangler.jsonc` targets a preview Worker with no public route, workers.dev disabled, static `dist/` assets and actual 404 behavior. `npm run deploy` is intentionally guarded; don't publish without explicit authorization and protected hostname.
- Configure Cloudflare Access before exposing any private preview hostname. `noindex`, robots.txt and preview header are not authentication. Test unauthenticated denial, preview DNS, real response codes, headers and rollback.
- Production: inventory all existing DNS and legacy routes, preserve other subdomains/services, verify Search Console, create separate production deployment config and authorized environment. Replace placeholder project artwork and copy, actual privacy notice and approved full logo lockup before launch; see release gates. No production hostname has been bound.

## Analytics and SEO
- Set GA4 ID only after property and consent review. Optional analytics disabled until visitor accepts. Verify actual DebugView/events and no PII. Existing adapter tracks touchpoint and portfolio filters, and successful HubSpot form event. Pageview generated via gtag only after opt-in. Additional contact click and service/project tracking and CRM reporting are pending live verification/configuration.
- Verify domain property with DNS TXT; capture indexed routes/history, submit final sitemap after launch. Google Business Profile only if eligible. DataForSEO research is already preserved in private documentation; no API calls at runtime. No SEO API credential should appear in the codebase.
