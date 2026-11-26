import {
  AppConfigSchema,
  type AppConfig,
  type AppMode,
  type HubSpotEditor,
  type HubSpotRegion,
} from '../../schemas/config.ts';

export interface BuildSecrets {
  sanityReadToken: string;
}

export interface ResolvedRuntimeConfig {
  config: AppConfig;
  secrets: BuildSecrets;
}

export function resolveConfig(env: Record<string, string | undefined> = process.env): ResolvedRuntimeConfig {
  const rawMode = (env.APP_MODE ?? 'preview').trim().toLowerCase();
  const rawSite = (env.SITE_URL ?? 'https://sendianmedia.com').trim().replace(/\/+$/, '');
  const rawRegion = (env.HUBSPOT_REGION ?? 'na1').trim().toLowerCase();
  const rawEditor = (env.HUBSPOT_FORM_EDITOR ?? 'modern').trim().toLowerCase();
  const gaId = (env.GA4_MEASUREMENT_ID ?? '').trim();
  const gaEnabledRaw = env.GA4_ENABLED?.trim().toLowerCase();
  const ga4Enabled = gaEnabledRaw === 'true' ? true : gaEnabledRaw === 'false' ? false : rawMode === 'production';

  const sanityReadToken = (env.SANITY_READ_TOKEN ?? '').trim();

  const candidate = {
    mode: rawMode as AppMode,
    site: rawSite,
    legal: {
      legalName: (env.LEGAL_NAME ?? '').trim(),
      privacyApproved: env.PRIVACY_APPROVED === 'true',
      contentApproved: env.CONTENT_APPROVED === 'true',
      brandApproved: env.BRAND_APPROVED === 'true',
      releaseAuthorized: env.PRODUCTION_AUTHORIZED === 'true',
    },
    contact: {
      email: (env.CONTACT_EMAIL ?? '').trim(),
      phone: (env.CONTACT_PHONE ?? '').trim(),
    },
    sanity: {
      projectId: (env.SANITY_PROJECT_ID ?? '').trim(),
      dataset: (env.SANITY_DATASET ?? 'production').trim(),
      apiVersion: (env.SANITY_API_VERSION ?? '2025-02-19').trim(),
      hasReadToken: Boolean(sanityReadToken),
    },
    hubspot: {
      portalId: (env.HUBSPOT_PORTAL_ID ?? '').trim(),
      region: rawRegion as HubSpotRegion,
      editor: rawEditor as HubSpotEditor,
      formEn: (env.HUBSPOT_FORM_ID_EN ?? '').trim(),
      formAr: (env.HUBSPOT_FORM_ID_AR ?? '').trim(),
    },
    analytics: {
      ga4Enabled,
      ga4MeasurementId: gaId,
    },
    previewFlags: {
      allowPreviewFixtures:
        env.ALLOW_PREVIEW_FIXTURES === 'true' || (rawMode !== 'production' && env.ALLOW_PREVIEW_FIXTURES !== 'false'),
      useMockContactForm:
        env.USE_MOCK_CONTACT_FORM === 'true' || (rawMode !== 'production' && env.USE_MOCK_CONTACT_FORM !== 'false'),
    },
  };

  const parsed = AppConfigSchema.safeParse(candidate);
  if (!parsed.success) {
    const details = parsed.error.issues
      .map((issue) => `${issue.path.join('.') || 'config'}: ${issue.message}`)
      .join('; ');
    throw new Error(`Configuration blocked (${rawMode}): ${details}`);
  }

  return {
    config: parsed.data,
    secrets: {
      sanityReadToken,
    },
  };
}

export function assertValidConfig(env: Record<string, string | undefined> = process.env): ResolvedRuntimeConfig {
  return resolveConfig(env);
}

export function isIndexableMode(mode: AppMode): boolean {
  return mode === 'production';
}
