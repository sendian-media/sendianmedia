import type { AppConfig } from '../../schemas/config.ts';
import type { ArticleRecord, Locale, ResolvedProject } from '../../schemas/content.ts';
import { services } from '../../content/services.ts';
import { localePath, oppositeLocale } from '../localization/index.ts';

export interface RouteEntry {
  locale: Locale;
  path: string;
  noindex?: boolean;
  translationId?: string;
}

export function buildRouteInventory(
  config: AppConfig,
  projects: readonly ResolvedProject[],
  articles: readonly ArticleRecord[],
): RouteEntry[] {
  const routes: RouteEntry[] = [];
  for (const locale of ['en', 'ar'] as const) {
    const localArticles = articles.filter(
      (article) => article.locale === locale && (config.mode !== 'production' || article.sourceTier === 'production'),
    );
    const hasInsights = localArticles.length > 0;
    routes.push({ locale, path: '' });
    routes.push({ locale, path: 'work' });
    for (const p of projects) {
      routes.push({ locale, path: `work/${p.id}` });
    }
    routes.push({ locale, path: 'services' });
    for (const s of services) {
      routes.push({ locale, path: `services/${s.id}` });
    }
    routes.push({ locale, path: 'approach' });
    routes.push({ locale, path: 'about' });
    routes.push({ locale, path: 'contact' });
    routes.push({ locale, path: 'privacy' });
    routes.push({ locale, path: 'insights', noindex: !hasInsights });
    for (const article of localArticles) {
      routes.push({
        locale,
        path: `insights/${article.slug}`,
        translationId: article.id,
      });
    }
  }
  return routes;
}

export function findCounterpartRoute(current: RouteEntry, allRoutes: readonly RouteEntry[]): RouteEntry | undefined {
  const other = oppositeLocale(current.locale);
  return allRoutes.find((candidate) => {
    if (candidate.locale !== other) return false;
    if (current.translationId) {
      return candidate.translationId === current.translationId;
    }
    return candidate.path === current.path;
  });
}

export function buildSitemapXml(config: AppConfig, routes: readonly RouteEntry[]): string {
  const body =
    config.mode === 'production'
      ? routes
          .filter((r) => !r.noindex)
          .map((r) => `<url><loc>${escapeXml(config.site + localePath(r.locale, r.path))}</loc></url>`)
          .join('')
      : '';
  return `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${body}</urlset>`;
}

export function buildRobotsTxt(config: AppConfig): string {
  return config.mode === 'production'
    ? `User-agent: *\nAllow: /\nSitemap: ${config.site}/sitemap.xml\n`
    : 'User-agent: *\nDisallow: /\n';
}

export function buildOrganizationJsonLd(config: AppConfig): string {
  return JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: config.legal.legalName || 'Sendian Media',
    url: config.site,
    logo: `${config.site}/assets/mark-orange.svg`,
  }).replace(/</g, '\\u003c');
}

function escapeXml(value: string): string {
  return value.replace(
    /[&<>"']/g,
    (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' })[ch] ?? ch,
  );
}
