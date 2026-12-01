import { z } from 'zod';

export const LOCALES = ['en', 'ar'] as const;
export type Locale = (typeof LOCALES)[number];

export const CONTENT_TIERS = ['fixture', 'draft', 'production', 'archived'] as const;
export type ContentTier = (typeof CONTENT_TIERS)[number];

export const CONTENT_STATUSES = ['draft', 'review', 'approved', 'published', 'archived'] as const;
export type ContentStatus = (typeof CONTENT_STATUSES)[number];

export const ASSET_KINDS = [
  'approved-original',
  'generated-brand-concept',
  'generated-project-placeholder',
  'video-poster-placeholder',
] as const;
export type AssetKind = (typeof ASSET_KINDS)[number];

export const RELATIONSHIP_TYPES = ['group-affiliated', 'external-client', 'other-verified'] as const;
export type RelationshipType = (typeof RELATIONSHIP_TYPES)[number];

const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export const LocalizedStringSchema = z.object({
  en: z.string().min(1),
  ar: z.string().min(1),
});

export const ServiceSchema = z.object({
  id: z.string().regex(SLUG_RE),
  en: z.string().min(1),
  ar: z.string().min(1),
  descriptionEn: z.string().min(1),
  descriptionAr: z.string().min(1),
  outcomesEn: z.array(z.string().min(1)).min(1),
  outcomesAr: z.array(z.string().min(1)).min(1),
  imageId: z.string().regex(SLUG_RE),
  priority: z.enum(['P0', 'P1']),
});
export type ServiceRecord = z.infer<typeof ServiceSchema>;

export const ChannelSchema = z.object({
  id: z.string().regex(SLUG_RE),
  en: z.string().min(1),
  ar: z.string().min(1),
  contrastEn: z.string().min(1),
  contrastAr: z.string().min(1),
  descriptionEn: z.string().min(1),
  descriptionAr: z.string().min(1),
  brokenEn: z.string().min(1),
  brokenAr: z.string().min(1),
});
export type ChannelRecord = z.infer<typeof ChannelSchema>;

export const ProcessStepSchema = z.object({
  en: z.string().min(1),
  ar: z.string().min(1),
  descriptionEn: z.string().min(1),
  descriptionAr: z.string().min(1),
});
export type ProcessStep = z.infer<typeof ProcessStepSchema>;

export const ClientRecordSchema = z.object({
  id: z.string().regex(SLUG_RE),
  name: LocalizedStringSchema,
  industry: LocalizedStringSchema,
  relationship: z.enum(RELATIONSHIP_TYPES),
  relationshipVerificationRef: z.string().optional(),
  approvedPublic: z.boolean(),
});
export type ClientRecord = z.infer<typeof ClientRecordSchema>;

export const AssetRecordSchema = z.object({
  id: z.string().regex(SLUG_RE),
  kind: z.enum(ASSET_KINDS),
  path: z.string().startsWith('/assets/'),
  width: z.number().int().positive(),
  height: z.number().int().positive(),
  alt: LocalizedStringSchema,
  credit: z.string().optional(),
  rightsRef: z.string().optional(),
  provenance: z.string().min(1),
  approvedPublic: z.boolean(),
});
export type AssetRecord = z.infer<typeof AssetRecordSchema>;

export const DeliverableSchema = z.object({
  id: z.string().regex(SLUG_RE),
  serviceId: z.string().regex(SLUG_RE),
  title: LocalizedStringSchema,
  verified: z.boolean(),
});
export type DeliverableRecord = z.infer<typeof DeliverableSchema>;

export const BusinessOutcomeSchema = z.object({
  id: z.string().regex(SLUG_RE),
  kind: z.enum(['quantitative', 'qualitative', 'seed']),
  label: LocalizedStringSchema,
  value: z.string().min(1),
  unit: z.string().optional(),
  baseline: z.string().optional(),
  period: z.string().optional(),
  evidenceRef: z.string().optional(),
  verified: z.boolean(),
  approvedPublic: z.boolean(),
});
export type BusinessOutcome = z.infer<typeof BusinessOutcomeSchema>;

export const SupportingEvidenceSchema = z.object({
  id: z.string().regex(SLUG_RE),
  kind: z.enum(['client-signoff', 'contract-scope', 'analytics-export', 'media-rights']),
  referenceId: z.string().min(3),
  verifiedBy: z.string().min(2),
  verifiedAt: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
});
export type SupportingEvidence = z.infer<typeof SupportingEvidenceSchema>;

export const ProjectTranslationSchema = z.object({
  title: z.string().min(1),
  tagline: z.string().min(1),
  summary: z.string().min(1),
  challenge: z.string().min(1),
  scopeIntro: z.string().min(1),
  seoTitle: z.string().min(1),
  seoDescription: z.string().min(1),
  reviewed: z.boolean(),
  reviewedBy: z.string().optional(),
});
export type ProjectTranslation = z.infer<typeof ProjectTranslationSchema>;

export const ProjectRecordSchema = z.object({
  id: z.string().regex(SLUG_RE),
  clientId: z.string().regex(SLUG_RE),
  sourceTier: z.enum(CONTENT_TIERS),
  status: z.enum(CONTENT_STATUSES),
  scopeVerified: z.boolean(),
  publishApproved: z.boolean(),
  publicationPermissionRef: z.string().optional(),
  featured: z.boolean(),
  serviceIds: z.array(z.string().regex(SLUG_RE)).min(1),
  deliverables: z.array(DeliverableSchema),
  assetIds: z.array(z.string().regex(SLUG_RE)).min(1),
  outcomeIds: z.array(z.string().regex(SLUG_RE)),
  evidenceIds: z.array(z.string().regex(SLUG_RE)),
  translations: z.object({
    en: ProjectTranslationSchema,
    ar: ProjectTranslationSchema,
  }),
});
export type ProjectRecord = z.infer<typeof ProjectRecordSchema>;

export const PortableSpanSchema = z.object({
  _type: z.literal('span'),
  text: z.string(),
  marks: z.array(z.string()).optional(),
});

export const PortableMarkDefSchema = z.object({
  _key: z.string().min(1),
  _type: z.literal('link'),
  href: z.string().min(1),
});

export const PortableTextBlockSchema = z.union([
  z.object({
    type: z.enum(['paragraph', 'heading']),
    text: z.string().min(1),
  }),
  z.object({
    _type: z.literal('block'),
    style: z.enum(['normal', 'h2', 'h3', 'blockquote']).optional(),
    listItem: z.enum(['bullet', 'number']).optional(),
    markDefs: z.array(PortableMarkDefSchema).optional(),
    children: z.array(PortableSpanSchema).min(1),
  }),
]);
export type PortableTextBlock = z.infer<typeof PortableTextBlockSchema>;

export const ArticleRecordSchema = z.object({
  id: z.string().min(1),
  slug: z.string().regex(SLUG_RE),
  locale: z.enum(LOCALES),
  sourceTier: z.enum(CONTENT_TIERS),
  status: z.enum(CONTENT_STATUSES),
  approved: z.boolean(),
  title: z.string().min(1),
  excerpt: z.string().min(1),
  date: z.string().min(10),
  author: z.string().min(1),
  imageId: z.string().regex(SLUG_RE).optional(),
  heroUrl: z.url().optional(),
  heroAlt: z.string().optional(),
  seo: z
    .object({
      title: z.string().optional(),
      description: z.string().optional(),
    })
    .optional(),
  body: z.array(PortableTextBlockSchema).min(1),
});
export type ArticleRecord = z.infer<typeof ArticleRecordSchema>;

export const LegalLocaleSchema = z.object({
  eyebrow: z.string().min(1),
  title: z.string().min(1),
  intro: z.string().min(1),
  sections: z
    .array(
      z.object({
        heading: z.string().min(1),
        body: z.string().min(1),
      }),
    )
    .min(1),
  reviewed: z.boolean(),
});

export const LegalPageSchema = z.object({
  id: z.literal('privacy'),
  sourceTier: z.enum(CONTENT_TIERS),
  status: z.enum(CONTENT_STATUSES),
  approved: z.boolean(),
  legalNoticeRef: z.string().optional(),
  dataController: z.string().optional(),
  retentionSummary: z.string().optional(),
  translations: z.object({
    en: LegalLocaleSchema,
    ar: LegalLocaleSchema,
  }),
});
export type LegalPageRecord = z.infer<typeof LegalPageSchema>;

export interface ResolvedProject {
  id: string;
  featured: boolean;
  isDemo: boolean;
  client: ClientRecord;
  primaryAsset: AssetRecord;
  galleryAssets: AssetRecord[];
  serviceIds: string[];
  deliverables: DeliverableRecord[];
  outcomes: BusinessOutcome[];
  translations: ProjectRecord['translations'];
}
