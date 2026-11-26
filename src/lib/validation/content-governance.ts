import type { ContentRegistry } from '../../content/production-registry.ts';
import { services } from '../../content/services.ts';
import type { AppConfig } from '../../schemas/config.ts';
import {
  ArticleRecordSchema,
  AssetRecordSchema,
  BusinessOutcomeSchema,
  ClientRecordSchema,
  LegalPageSchema,
  ProjectRecordSchema,
  SupportingEvidenceSchema,
  type ArticleRecord,
  type LegalPageRecord,
  type ResolvedProject,
} from '../../schemas/content.ts';

const FORBIDDEN_PRODUCTION_COPY_RE =
  /\b(concept only|placeholder|illustrative|demo numbers|sample article|draft\s*[-—]|must be reviewed and confirmed before launch)\b|تصور أولي|محتوى تجريبي|نتائج غير مؤكدة|يجب مراجعة مدة الاحتفاظ/i;

export interface GovernanceValidationResult {
  projects: ResolvedProject[];
  legal: LegalPageRecord;
}

function assertUniqueIds(label: string, items: readonly { id: string }[]): void {
  const seen = new Set<string>();
  for (const item of items) {
    if (seen.has(item.id)) {
      throw new Error(`Duplicate ${label} id: "${item.id}"`);
    }
    seen.add(item.id);
  }
}

export function validateAndResolveRegistry(config: AppConfig, registry: ContentRegistry): GovernanceValidationResult {
  const isProd = config.mode === 'production';

  const serviceIds = new Set(services.map((s) => s.id));
  assertUniqueIds('client', registry.clients);
  assertUniqueIds('asset', registry.assets);
  assertUniqueIds('outcome', registry.outcomes);
  assertUniqueIds('evidence', registry.evidence);
  assertUniqueIds('project', registry.projects);

  const clientMap = new Map(registry.clients.map((c) => [c.id, ClientRecordSchema.parse(c)]));
  const assetMap = new Map(registry.assets.map((a) => [a.id, AssetRecordSchema.parse(a)]));
  const outcomeMap = new Map(registry.outcomes.map((o) => [o.id, BusinessOutcomeSchema.parse(o)]));
  const evidenceMap = new Map(registry.evidence.map((e) => [e.id, SupportingEvidenceSchema.parse(e)]));

  if (!registry.legal) {
    throw new Error(`Content governance blocked (${config.mode}): missing legal privacy record`);
  }
  const legal = LegalPageSchema.parse(registry.legal);

  if (isProd) {
    if (legal.sourceTier !== 'production' || legal.status !== 'published' || !legal.approved) {
      throw new Error(
        'Production blocked: legal privacy notice must have sourceTier=production, status=published, and approved=true',
      );
    }
    if (!legal.legalNoticeRef?.trim() || !legal.dataController?.trim() || !legal.retentionSummary?.trim()) {
      throw new Error(
        'Production blocked: legal privacy notice requires legalNoticeRef, dataController, and retentionSummary',
      );
    }
    if (!legal.translations.en.reviewed || !legal.translations.ar.reviewed) {
      throw new Error('Production blocked: legal privacy notice translations must both be reviewed');
    }
    const legalText = [
      legal.translations.en.intro,
      ...legal.translations.en.sections.map((s) => `${s.heading} ${s.body}`),
      legal.translations.ar.intro,
      ...legal.translations.ar.sections.map((s) => `${s.heading} ${s.body}`),
    ].join('\n');
    if (FORBIDDEN_PRODUCTION_COPY_RE.test(legalText)) {
      throw new Error('Production blocked: legal privacy notice contains unfinished draft/placeholder wording');
    }
  }

  const resolvedProjects: ResolvedProject[] = [];

  for (const rawProject of registry.projects) {
    const project = ProjectRecordSchema.parse(rawProject);
    const client = clientMap.get(project.clientId);
    if (!client) {
      throw new Error(`Project "${project.id}" references missing client "${project.clientId}"`);
    }

    for (const sId of project.serviceIds) {
      if (!serviceIds.has(sId)) {
        throw new Error(`Project "${project.id}" references unknown service "${sId}"`);
      }
    }
    for (const deliv of project.deliverables) {
      if (!serviceIds.has(deliv.serviceId)) {
        throw new Error(
          `Project "${project.id}" deliverable "${deliv.id}" references unknown service "${deliv.serviceId}"`,
        );
      }
    }

    const projectAssets = project.assetIds.map((assetId) => {
      const asset = assetMap.get(assetId);
      if (!asset) {
        throw new Error(`Project "${project.id}" references missing asset "${assetId}"`);
      }
      return asset;
    });

    const projectOutcomes = project.outcomeIds.map((outcomeId) => {
      const outcome = outcomeMap.get(outcomeId);
      if (!outcome) {
        throw new Error(`Project "${project.id}" references missing outcome "${outcomeId}"`);
      }
      return outcome;
    });

    for (const evId of project.evidenceIds) {
      if (!evidenceMap.has(evId)) {
        throw new Error(`Project "${project.id}" references missing evidence "${evId}"`);
      }
    }

    if (isProd) {
      if (project.sourceTier !== 'production') {
        throw new Error(
          `Production blocked: project "${project.id}" has non-production sourceTier "${project.sourceTier}"`,
        );
      }
      if (project.status !== 'published' || !project.publishApproved || !project.scopeVerified) {
        throw new Error(
          `Production blocked: project "${project.id}" must be published with publishApproved=true and scopeVerified=true`,
        );
      }
      if (!project.publicationPermissionRef?.trim()) {
        throw new Error(`Production blocked: project "${project.id}" missing publicationPermissionRef`);
      }
      if (!client.approvedPublic || !client.relationshipVerificationRef?.trim()) {
        throw new Error(
          `Production blocked: client "${client.id}" for project "${project.id}" lacks approvedPublic or relationshipVerificationRef`,
        );
      }
      if (project.evidenceIds.length === 0) {
        throw new Error(`Production blocked: project "${project.id}" has no supporting evidenceIds`);
      }
      if (project.deliverables.length === 0 || project.deliverables.some((d) => !d.verified)) {
        throw new Error(`Production blocked: project "${project.id}" requires verified deliverables`);
      }
      for (const asset of projectAssets) {
        if (asset.kind !== 'approved-original' || !asset.approvedPublic || !asset.rightsRef?.trim()) {
          throw new Error(
            `Production blocked: asset "${asset.id}" on project "${project.id}" must be approved-original with approvedPublic=true and rightsRef`,
          );
        }
      }
      for (const outcome of projectOutcomes) {
        if (outcome.kind === 'seed' || !outcome.verified || !outcome.approvedPublic || !outcome.evidenceRef?.trim()) {
          throw new Error(
            `Production blocked: outcome "${outcome.id}" on project "${project.id}" is unverified, seeded, or lacks evidenceRef`,
          );
        }
      }
      if (!project.translations.en.reviewed || !project.translations.ar.reviewed) {
        throw new Error(`Production blocked: project "${project.id}" translations must be reviewed in both EN and AR`);
      }
      if (!project.translations.en.reviewedBy?.trim() || !project.translations.ar.reviewedBy?.trim()) {
        throw new Error(`Production blocked: project "${project.id}" translations must record reviewedBy`);
      }
      const projectText = [
        project.translations.en.tagline,
        project.translations.en.summary,
        project.translations.en.challenge,
        project.translations.ar.tagline,
        project.translations.ar.summary,
        project.translations.ar.challenge,
      ].join('\n');
      if (FORBIDDEN_PRODUCTION_COPY_RE.test(projectText)) {
        throw new Error(`Production blocked: project "${project.id}" contains forbidden draft/placeholder wording`);
      }
    }

    const primaryAsset = projectAssets[0];
    if (!primaryAsset) {
      throw new Error(`Project "${project.id}" has no primary asset`);
    }

    resolvedProjects.push({
      id: project.id,
      featured: project.featured,
      isDemo: project.sourceTier !== 'production' || project.status !== 'published' || !project.publishApproved,
      client,
      primaryAsset,
      galleryAssets: projectAssets,
      serviceIds: [...project.serviceIds],
      deliverables: [...project.deliverables],
      outcomes: isProd
        ? projectOutcomes.filter((o) => o.kind !== 'seed' && o.verified && o.approvedPublic)
        : projectOutcomes,
      translations: project.translations,
    });
  }

  if (isProd && resolvedProjects.length === 0) {
    throw new Error(
      'Production blocked: no approved published portfolio records exist in src/content/production-registry.ts',
    );
  }

  return {
    projects: resolvedProjects,
    legal,
  };
}

export function validateArticlesForMode(config: AppConfig, articles: readonly ArticleRecord[]): ArticleRecord[] {
  const isProd = config.mode === 'production';
  const seenLocaleSlug = new Set<string>();
  const validated: ArticleRecord[] = [];

  for (const raw of articles) {
    const article = ArticleRecordSchema.parse(raw);
    const key = `${article.locale}/${article.slug}`;
    if (seenLocaleSlug.has(key)) {
      throw new Error(`Duplicate article route "${key}"`);
    }
    seenLocaleSlug.add(key);

    if (isProd) {
      if (article.sourceTier !== 'production' || article.status !== 'published' || !article.approved) {
        throw new Error(`Production blocked: article "${key}" is not an approved published production article`);
      }
      const bodyText = `${article.title} ${article.excerpt} ${article.author}`;
      if (FORBIDDEN_PRODUCTION_COPY_RE.test(bodyText)) {
        throw new Error(`Production blocked: article "${key}" contains forbidden sample/draft wording`);
      }
    }
    validated.push(article);
  }

  return validated;
}
