import { fixtureArticles } from '../../fixtures/preview-registry.ts';
import type { AppConfig } from '../../schemas/config.ts';
import { ArticleRecordSchema, type ArticleRecord, type PortableTextBlock } from '../../schemas/content.ts';
import { validateArticlesForMode } from '../validation/content-governance.ts';

const SANITY_QUERY = `*[_type == "article" && approved == true && !(_id in path("drafts.**"))]{
  "id": translationGroup,
  "slug": slug.current,
  locale,
  title,
  excerpt,
  "date": publishedAt,
  "author": author->name,
  body,
  "heroUrl": hero.asset->url,
  "heroAlt": hero.alt,
  seo
}`;

export function sanitizeExternalUrl(raw: string): string {
  try {
    const parsed = new URL(raw);
    return ['https:', 'http:', 'mailto:'].includes(parsed.protocol) ? parsed.toString() : '';
  } catch {
    return '';
  }
}

export async function loadArticles(
  config: AppConfig,
  sanityReadToken = '',
  fetchImpl: typeof fetch = fetch,
): Promise<ArticleRecord[]> {
  if (!config.sanity.projectId) {
    if (config.mode === 'production') {
      throw new Error('Production blocked: Sanity project ID is required');
    }
    if (!config.previewFlags.allowPreviewFixtures) {
      return [];
    }
    return validateArticlesForMode(config, fixtureArticles);
  }

  const url = `https://${config.sanity.projectId}.api.sanity.io/v${config.sanity.apiVersion}/data/query/${config.sanity.dataset}?query=${encodeURIComponent(SANITY_QUERY)}&perspective=published`;

  const response = await fetchImpl(url, {
    headers: sanityReadToken ? { Authorization: `Bearer ${sanityReadToken}` } : {},
    signal: AbortSignal.timeout(20000),
  });

  if (!response.ok) {
    throw new Error(`Sanity fetch failed with HTTP ${response.status}`);
  }

  const payload = (await response.json()) as { result?: unknown };
  if (!Array.isArray(payload.result)) {
    throw new Error('Invalid Sanity query payload: expected result array');
  }

  const parsedArticles = payload.result.map((item) => {
    const rec = item as Record<string, unknown>;
    return ArticleRecordSchema.parse({
      id: rec.id,
      slug: rec.slug,
      locale: rec.locale,
      sourceTier: 'production',
      status: 'published',
      approved: true,
      title: rec.title,
      excerpt: rec.excerpt,
      date: rec.date,
      author: rec.author,
      heroUrl:
        typeof rec.heroUrl === 'string' && rec.heroUrl ? sanitizeExternalUrl(rec.heroUrl) || undefined : undefined,
      heroAlt: typeof rec.heroAlt === 'string' ? rec.heroAlt : undefined,
      seo: rec.seo && typeof rec.seo === 'object' ? rec.seo : undefined,
      body: rec.body as PortableTextBlock[],
    });
  });

  return validateArticlesForMode(config, parsedArticles);
}
