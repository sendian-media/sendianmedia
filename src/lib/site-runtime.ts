import { productionRegistry, type ContentRegistry } from '../content/production-registry.ts';
import { previewRegistry } from '../fixtures/preview-registry.ts';
import type { AppConfig } from '../schemas/config.ts';
import type { ArticleRecord, LegalPageRecord, ResolvedProject } from '../schemas/content.ts';
import { resolveConfig } from './config/index.ts';
import { loadArticles } from './integrations/sanity.ts';
import { buildRouteInventory, type RouteEntry } from './seo/index.ts';
import { validateAndResolveRegistry } from './validation/content-governance.ts';

export interface SiteRuntime {
  config: AppConfig;
  projects: ResolvedProject[];
  legal: LegalPageRecord;
  articles: ArticleRecord[];
  routes: RouteEntry[];
}

let cachedRuntimePromise: Promise<SiteRuntime> | null = null;
let cachedEnvSignature = '';

function getEnvSignature(env: Record<string, string | undefined>): string {
  return JSON.stringify([
    env.APP_MODE,
    env.SITE_URL,
    env.SANITY_PROJECT_ID,
    env.SANITY_DATASET,
    env.SANITY_API_VERSION,
    env.HUBSPOT_PORTAL_ID,
    env.HUBSPOT_REGION,
    env.HUBSPOT_FORM_EDITOR,
    env.HUBSPOT_FORM_ID_EN,
    env.HUBSPOT_FORM_ID_AR,
    env.GA4_ENABLED,
    env.GA4_MEASUREMENT_ID,
    env.CONTACT_EMAIL,
    env.CONTACT_PHONE,
    env.LEGAL_NAME,
    env.PRIVACY_APPROVED,
    env.CONTENT_APPROVED,
    env.BRAND_APPROVED,
    env.PRODUCTION_AUTHORIZED,
    env.ALLOW_PREVIEW_FIXTURES,
    env.USE_MOCK_CONTACT_FORM,
  ]);
}

export async function loadSiteRuntime(
  env: Record<string, string | undefined> = process.env,
  overrideRegistry?: ContentRegistry,
  overrideArticles?: readonly ArticleRecord[],
): Promise<SiteRuntime> {
  const { config, secrets } = resolveConfig(env);
  const registry = overrideRegistry ?? (config.mode === 'production' ? productionRegistry : previewRegistry);

  const { projects, legal } = validateAndResolveRegistry(config, registry);
  const articles = overrideArticles ? [...overrideArticles] : await loadArticles(config, secrets.sanityReadToken);
  const routes = buildRouteInventory(config, projects, articles);

  return {
    config,
    projects,
    legal,
    articles,
    routes,
  };
}

export async function getSiteRuntime(): Promise<SiteRuntime> {
  const sig = getEnvSignature(process.env);
  if (!cachedRuntimePromise || cachedEnvSignature !== sig) {
    cachedEnvSignature = sig;
    cachedRuntimePromise = loadSiteRuntime(process.env);
  }
  return cachedRuntimePromise;
}

export function resetSiteRuntimeCache(): void {
  cachedRuntimePromise = null;
  cachedEnvSignature = '';
}
