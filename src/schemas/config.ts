import { z } from 'zod';

export const APP_MODES = ['development', 'preview', 'staging', 'production'] as const;
export type AppMode = (typeof APP_MODES)[number];

export const HUBSPOT_REGIONS = ['na1', 'na2', 'eu1', 'ap1'] as const;
export type HubSpotRegion = (typeof HUBSPOT_REGIONS)[number];

export const HUBSPOT_EDITORS = ['modern', 'legacy'] as const;
export type HubSpotEditor = (typeof HUBSPOT_EDITORS)[number];

const PLACEHOLDER_WORD_RE =
  /\b(test|testing|demo|example|placeholder|sample|dummy|changeme|tbd|todo|localhost|invalid)\b/i;

const NIL_UUID_RE = /^0{8}-0{4}-0{4}-0{4}-0{12}$/i;
const REPEATED_HEX_UUID_RE = /^([0-9a-f])\1{7}-\1{4}-\1{4}-\1{4}-\1{12}$/i;
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function isValidCalendarDate(dateStr: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return false;
  const [yStr, mStr, dStr] = dateStr.split('-');
  const y = Number(yStr);
  const m = Number(mStr);
  const d = Number(dStr);
  if (y < 2021 || y > 2035 || m < 1 || m > 12 || d < 1 || d > 31) return false;
  const dt = new Date(Date.UTC(y, m - 1, d));
  if (dt.getUTCFullYear() !== y || dt.getUTCMonth() !== m - 1 || dt.getUTCDate() !== d) {
    return false;
  }
  // Sanity API versions must be on or after the earliest supported date 2021-03-25.
  return dateStr >= '2021-03-25';
}

export function isProductionSafeUrl(raw: string): boolean {
  try {
    const u = new URL(raw);
    if (u.protocol !== 'https:') return false;
    if (u.pathname !== '/' && u.pathname !== '') return false;
    if (u.search || u.hash || u.username || u.password) return false;
    const host = u.hostname.toLowerCase();
    if (
      host === 'localhost' ||
      host === '127.0.0.1' ||
      host === '::1' ||
      host.endsWith('.local') ||
      host.endsWith('.invalid') ||
      host.endsWith('.example') ||
      host === 'example.com' ||
      host.endsWith('.example.com') ||
      host.endsWith('.workers.dev') ||
      host.startsWith('staging.') ||
      host.startsWith('preview.')
    ) {
      return false;
    }
    return host.includes('.');
  } catch {
    return false;
  }
}

export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) && email.length <= 254;
}

export function isProductionSafeEmail(email: string): boolean {
  if (!isValidEmail(email)) return false;
  const lower = email.toLowerCase();
  const domain = lower.split('@')[1] ?? '';
  if (
    domain === 'example.com' ||
    domain === 'example.org' ||
    domain === 'example.net' ||
    domain.endsWith('.invalid') ||
    domain.endsWith('.test') ||
    domain.endsWith('.localhost') ||
    lower.startsWith('test@') ||
    lower.startsWith('demo@')
  ) {
    return false;
  }
  return true;
}

export function isProductionSafePhone(phone: string): boolean {
  if (!phone) return true;
  if (!/^\+[1-9]\d{6,14}$/.test(phone.replace(/[\s()-]/g, ''))) return false;
  const digits = phone.replace(/\D/g, '');
  if (/^(\d)\1+$/.test(digits) || digits.endsWith('000000')) return false;
  return true;
}

export function isValidHubSpotPortalId(portalId: string): boolean {
  if (!/^[1-9]\d{4,11}$/.test(portalId)) return false;
  // Reject trivial all-same-digit placeholders like 11111111.
  return !/^(\d)\1+$/.test(portalId);
}

export function isValidHubSpotFormId(formId: string): boolean {
  if (!UUID_RE.test(formId)) return false;
  if (NIL_UUID_RE.test(formId) || REPEATED_HEX_UUID_RE.test(formId)) return false;
  return true;
}

export function isValidGa4Id(gaId: string): boolean {
  if (!/^G-[A-Z0-9]{6,12}$/.test(gaId)) return false;
  const suffix = gaId.slice(2);
  if (/^X+$/.test(suffix) || /^0+$/.test(suffix) || /^TEST/i.test(suffix)) return false;
  return true;
}

const SANITY_PLACEHOLDER_RE = /^(?:test|demo|example|placeholder|sample|dummy|changeme)[a-z0-9]*$/i;

export function isValidSanityProjectId(projectId: string): boolean {
  if (!/^[a-z0-9]{5,16}$/.test(projectId)) return false;
  return !SANITY_PLACEHOLDER_RE.test(projectId);
}

export function isValidSanityDataset(dataset: string): boolean {
  return /^[a-z0-9](?:[a-z0-9_-]{0,62}[a-z0-9])?$/.test(dataset);
}

export const AppConfigSchema = z
  .object({
    mode: z.enum(APP_MODES),
    site: z.url(),
    legal: z.object({
      legalName: z.string(),
      privacyApproved: z.boolean(),
      contentApproved: z.boolean(),
      brandApproved: z.boolean(),
      releaseAuthorized: z.boolean(),
    }),
    contact: z.object({
      email: z.string(),
      phone: z.string(),
    }),
    sanity: z.object({
      projectId: z.string(),
      dataset: z.string(),
      apiVersion: z.string(),
      hasReadToken: z.boolean(),
    }),
    hubspot: z.object({
      portalId: z.string(),
      region: z.enum(HUBSPOT_REGIONS),
      editor: z.enum(HUBSPOT_EDITORS),
      formEn: z.string(),
      formAr: z.string(),
    }),
    analytics: z.object({
      ga4Enabled: z.boolean(),
      ga4MeasurementId: z.string(),
    }),
    previewFlags: z.object({
      allowPreviewFixtures: z.boolean(),
      useMockContactForm: z.boolean(),
    }),
  })
  .superRefine((cfg, ctx) => {
    // Canonical URL must never include trailing slash, query, or hash.
    try {
      const parsed = new URL(cfg.site);
      if (parsed.pathname !== '/' || parsed.search || parsed.hash) {
        ctx.addIssue({
          code: 'custom',
          path: ['site'],
          message: 'SITE_URL must be an origin without path, query, or hash',
        });
      }
    } catch {
      ctx.addIssue({
        code: 'custom',
        path: ['site'],
        message: 'SITE_URL must be a valid URL',
      });
    }

    // Validate Sanity config whenever Sanity is configured or in production.
    if (cfg.sanity.projectId) {
      if (!isValidSanityProjectId(cfg.sanity.projectId)) {
        ctx.addIssue({
          code: 'custom',
          path: ['sanity', 'projectId'],
          message: 'SANITY_PROJECT_ID must be 5-16 lowercase alphanumeric characters without placeholder words',
        });
      }
      if (!isValidSanityDataset(cfg.sanity.dataset)) {
        ctx.addIssue({
          code: 'custom',
          path: ['sanity', 'dataset'],
          message: 'SANITY_DATASET must follow Sanity dataset naming rules (1-64 chars, [a-z0-9_-], alphanumeric ends)',
        });
      }
      if (!isValidCalendarDate(cfg.sanity.apiVersion)) {
        ctx.addIssue({
          code: 'custom',
          path: ['sanity', 'apiVersion'],
          message: 'SANITY_API_VERSION must be a valid YYYY-MM-DD date (>= 2021-03-25)',
        });
      }
    }

    // Validate optional identifiers even in non-production if explicitly supplied.
    if (cfg.contact.email && !isValidEmail(cfg.contact.email)) {
      ctx.addIssue({
        code: 'custom',
        path: ['contact', 'email'],
        message: 'CONTACT_EMAIL must be a valid email address',
      });
    }
    if (cfg.hubspot.portalId && !isValidHubSpotPortalId(cfg.hubspot.portalId)) {
      ctx.addIssue({
        code: 'custom',
        path: ['hubspot', 'portalId'],
        message: 'HUBSPOT_PORTAL_ID must be a 5-12 digit positive integer',
      });
    }
    if (cfg.hubspot.formEn && !isValidHubSpotFormId(cfg.hubspot.formEn)) {
      ctx.addIssue({
        code: 'custom',
        path: ['hubspot', 'formEn'],
        message: 'HUBSPOT_FORM_ID_EN must be a valid non-placeholder UUID',
      });
    }
    if (cfg.hubspot.formAr && !isValidHubSpotFormId(cfg.hubspot.formAr)) {
      ctx.addIssue({
        code: 'custom',
        path: ['hubspot', 'formAr'],
        message: 'HUBSPOT_FORM_ID_AR must be a valid non-placeholder UUID',
      });
    }
    if (cfg.analytics.ga4MeasurementId && !isValidGa4Id(cfg.analytics.ga4MeasurementId)) {
      ctx.addIssue({
        code: 'custom',
        path: ['analytics', 'ga4MeasurementId'],
        message: 'GA4_MEASUREMENT_ID must match G-[A-Z0-9]{6,12} without placeholder values',
      });
    }

    if (cfg.mode !== 'production') return;

    // Production fail-closed checks
    if (!isProductionSafeUrl(cfg.site)) {
      ctx.addIssue({
        code: 'custom',
        path: ['site'],
        message:
          'Production SITE_URL must be a canonical HTTPS domain (not localhost, workers.dev, staging, or example)',
      });
    }
    if (cfg.previewFlags.allowPreviewFixtures) {
      ctx.addIssue({
        code: 'custom',
        path: ['previewFlags', 'allowPreviewFixtures'],
        message: 'Preview fixtures are forbidden in production builds',
      });
    }
    if (cfg.previewFlags.useMockContactForm) {
      ctx.addIssue({
        code: 'custom',
        path: ['previewFlags', 'useMockContactForm'],
        message: 'Mock contact form is forbidden in production builds',
      });
    }
    if (!cfg.legal.legalName.trim() || PLACEHOLDER_WORD_RE.test(cfg.legal.legalName)) {
      ctx.addIssue({
        code: 'custom',
        path: ['legal', 'legalName'],
        message: 'LEGAL_NAME must be an approved non-placeholder business entity name in production',
      });
    }
    if (!cfg.legal.privacyApproved) {
      ctx.addIssue({
        code: 'custom',
        path: ['legal', 'privacyApproved'],
        message: 'PRIVACY_APPROVED must be true in production',
      });
    }
    if (!cfg.legal.contentApproved) {
      ctx.addIssue({
        code: 'custom',
        path: ['legal', 'contentApproved'],
        message: 'CONTENT_APPROVED must be true in production',
      });
    }
    if (!cfg.legal.brandApproved) {
      ctx.addIssue({
        code: 'custom',
        path: ['legal', 'brandApproved'],
        message: 'BRAND_APPROVED must be true in production',
      });
    }
    if (!cfg.legal.releaseAuthorized) {
      ctx.addIssue({
        code: 'custom',
        path: ['legal', 'releaseAuthorized'],
        message: 'PRODUCTION_AUTHORIZED must be true in production',
      });
    }
    if (!isProductionSafeEmail(cfg.contact.email)) {
      ctx.addIssue({
        code: 'custom',
        path: ['contact', 'email'],
        message: 'CONTACT_EMAIL must be a valid non-placeholder email in production',
      });
    }
    if (!isProductionSafePhone(cfg.contact.phone)) {
      ctx.addIssue({
        code: 'custom',
        path: ['contact', 'phone'],
        message: 'CONTACT_PHONE must be a valid international phone number when provided in production',
      });
    }
    if (!cfg.sanity.projectId) {
      ctx.addIssue({
        code: 'custom',
        path: ['sanity', 'projectId'],
        message: 'SANITY_PROJECT_ID is required in production',
      });
    }
    if (['test', 'demo', 'draft', 'staging'].includes(cfg.sanity.dataset.toLowerCase())) {
      ctx.addIssue({
        code: 'custom',
        path: ['sanity', 'dataset'],
        message: 'Production SANITY_DATASET cannot be test/demo/draft/staging',
      });
    }
    if (!cfg.hubspot.portalId) {
      ctx.addIssue({
        code: 'custom',
        path: ['hubspot', 'portalId'],
        message: 'HUBSPOT_PORTAL_ID is required in production',
      });
    }
    if (!cfg.hubspot.formEn || !cfg.hubspot.formAr) {
      ctx.addIssue({
        code: 'custom',
        path: ['hubspot'],
        message: 'Both HUBSPOT_FORM_ID_EN and HUBSPOT_FORM_ID_AR are required in production',
      });
    }
    if (
      cfg.hubspot.formEn &&
      cfg.hubspot.formAr &&
      cfg.hubspot.formEn.toLowerCase() === cfg.hubspot.formAr.toLowerCase()
    ) {
      ctx.addIssue({
        code: 'custom',
        path: ['hubspot', 'formAr'],
        message: 'HUBSPOT_FORM_ID_EN and HUBSPOT_FORM_ID_AR must reference distinct localized forms',
      });
    }
    if (cfg.analytics.ga4Enabled && !cfg.analytics.ga4MeasurementId) {
      ctx.addIssue({
        code: 'custom',
        path: ['analytics', 'ga4MeasurementId'],
        message: 'GA4_MEASUREMENT_ID is required when GA4 is enabled in production',
      });
    }
  });

export type AppConfig = z.infer<typeof AppConfigSchema>;
