import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { productionRegistry } from '../src/content/production-registry.ts';
import { previewRegistry } from '../src/fixtures/preview-registry.ts';
import { resolveConfig } from '../src/lib/config/index.ts';
import { loadArticles } from '../src/lib/integrations/sanity.ts';
import { scanBuiltArtifact } from '../src/lib/validation/artifact-scan.ts';
import { validateAndResolveRegistry, validateArticlesForMode } from '../src/lib/validation/content-governance.ts';

function validProductionConfig() {
  return resolveConfig({
    APP_MODE: 'production',
    SITE_URL: 'https://sendianmedia.com',
    LEGAL_NAME: 'Sendian Media W.L.L.',
    PRIVACY_APPROVED: 'true',
    CONTENT_APPROVED: 'true',
    BRAND_APPROVED: 'true',
    PRODUCTION_AUTHORIZED: 'true',
    CONTACT_EMAIL: 'hello@sendianmedia.com',
    SANITY_PROJECT_ID: 'zp7mbokg',
    SANITY_DATASET: 'production',
    SANITY_API_VERSION: '2025-02-19',
    HUBSPOT_PORTAL_ID: '48291042',
    HUBSPOT_REGION: 'eu1',
    HUBSPOT_FORM_ID_EN: 'df93f0c1-2919-44ef-9446-6a29f9a7f7ff',
    HUBSPOT_FORM_ID_AR: '8a14c2e9-55b0-4c9a-8a3f-112233445566',
    GA4_ENABLED: 'false',
  }).config;
}

function makeSyntheticProductionRegistry() {
  return {
    clients: [
      {
        id: 'acme-qatar',
        name: { en: 'Acme Qatar', ar: 'أكمي قطر' },
        industry: { en: 'Industrial', ar: 'الصناعة' },
        relationship: 'external-client',
        relationshipVerificationRef: 'CONTRACT-2026-014',
        approvedPublic: true,
      },
    ],
    assets: [
      {
        id: 'acme-hero',
        kind: 'approved-original',
        path: '/assets/approved/acme-hero.avif',
        width: 1600,
        height: 1000,
        alt: { en: 'Acme Qatar brand collateral photograph', ar: 'صورة مطبوعات علامة أكمي قطر' },
        credit: 'Sendian Production',
        rightsRef: 'RIGHTS-2026-014',
        provenance: 'Client-approved original shoot 2026-10',
        approvedPublic: true,
      },
    ],
    outcomes: [
      {
        id: 'acme-enquiries',
        kind: 'quantitative',
        label: { en: 'Verified qualified enquiries in Q3', ar: 'الاستفسارات المؤهلة الموثقة في الربع الثالث' },
        value: '42',
        evidenceRef: 'CRM-EXPORT-2026-Q3',
        verified: true,
        approvedPublic: true,
      },
    ],
    evidence: [
      {
        id: 'ev-acme-01',
        kind: 'client-signoff',
        referenceId: 'SIGNOFF-ACME-2026-11',
        verifiedBy: 'Marketing Lead',
        verifiedAt: '2026-11-10',
      },
    ],
    projects: [
      {
        id: 'acme-qatar-rebrand',
        clientId: 'acme-qatar',
        sourceTier: 'production',
        status: 'published',
        scopeVerified: true,
        publishApproved: true,
        publicationPermissionRef: 'PUB-PERM-2026-11',
        featured: true,
        serviceIds: ['branding', 'web-design-development'],
        deliverables: [
          {
            id: 'deliv-brand',
            serviceId: 'branding',
            title: { en: 'Brand identity system', ar: 'نظام الهوية البصرية' },
            verified: true,
          },
        ],
        assetIds: ['acme-hero'],
        outcomeIds: ['acme-enquiries'],
        evidenceIds: ['ev-acme-01'],
        translations: {
          en: {
            title: 'Acme Qatar',
            tagline: 'Industrial clarity across web and print',
            summary: 'Bilingual brand and website transformation for an industrial supplier in Doha.',
            challenge: 'Unify fragmented product documentation and digital enquiry touchpoints.',
            scopeIntro: 'Approved deliverables delivered in 2026.',
            seoTitle: 'Acme Qatar case study',
            seoDescription: 'Bilingual brand and website transformation for Acme Qatar.',
            reviewed: true,
            reviewedBy: 'Editorial Lead',
          },
          ar: {
            title: 'أكمي قطر',
            tagline: 'وضوح صناعي عبر الويب والمطبوعات',
            summary: 'تطوير الهوية والموقع ثنائي اللغة لمورد صناعي في الدوحة.',
            challenge: 'توحيد الكتيبات التقنية ونقاط التواصل الرقمية.',
            scopeIntro: 'المخرجات المعتمدة المنجزة في عام 2026.',
            seoTitle: 'دراسة حالة أكمي قطر',
            seoDescription: 'تطوير الهوية والموقع ثنائي اللغة لشركة أكمي قطر.',
            reviewed: true,
            reviewedBy: 'المراجع العربي',
          },
        },
      },
    ],
    legal: {
      id: 'privacy',
      sourceTier: 'production',
      status: 'published',
      approved: true,
      legalNoticeRef: 'LEGAL-QA-2026-01',
      dataController: 'Sendian Media W.L.L., Doha, Qatar',
      retentionSummary: 'Enquiry records retained for 24 months unless deletion is requested.',
      translations: {
        en: {
          eyebrow: 'LEGAL',
          title: 'Privacy notice',
          intro: 'Published privacy policy for Sendian Media W.L.L.',
          reviewed: true,
          sections: [
            {
              heading: 'Controller and purpose',
              body: 'Sendian Media W.L.L. processes enquiry details solely to respond to business requests.',
            },
          ],
        },
        ar: {
          eyebrow: 'قانوني',
          title: 'إشعار الخصوصية',
          intro: 'سياسة الخصوصية المعتمدة لشركة سنديان ميديا.',
          reviewed: true,
          sections: [
            {
              heading: 'جهة التحكم والغرض',
              body: 'تعالج سنديان ميديا بيانات الاستفسار للرد على طلبات الأعمال فقط.',
            },
          ],
        },
      },
    },
  };
}

test('default production registry fails closed because no verified production records exist', () => {
  const cfg = validProductionConfig();
  assert.throws(() => validateAndResolveRegistry(cfg, productionRegistry), /missing legal privacy record/);
});

test('flipping approval flags on a preview fixture does not permit production publication', () => {
  const cfg = validProductionConfig();
  const tampered = {
    ...previewRegistry,
    projects: previewRegistry.projects.map((p, i) =>
      i === 0 ? { ...p, status: 'published', publishApproved: true, scopeVerified: true } : p,
    ),
    legal: previewRegistry.legal ? { ...previewRegistry.legal, status: 'published', approved: true } : null,
  };
  assert.throws(() => validateAndResolveRegistry(cfg, tampered), /Production blocked/);
});

test('missing evidence, unapproved assets, seeded outcomes, and unreviewed translations block production', () => {
  const cfg = validProductionConfig();

  const missingEvidence = makeSyntheticProductionRegistry();
  missingEvidence.projects = [{ ...missingEvidence.projects[0], evidenceIds: [] }];
  assert.throws(() => validateAndResolveRegistry(cfg, missingEvidence), /evidenceIds/);

  const badAsset = makeSyntheticProductionRegistry();
  badAsset.assets = [{ ...badAsset.assets[0], kind: 'generated-project-placeholder', approvedPublic: false }];
  assert.throws(() => validateAndResolveRegistry(cfg, badAsset), /approved-original/);

  const seededOutcome = makeSyntheticProductionRegistry();
  seededOutcome.outcomes = [{ ...seededOutcome.outcomes[0], kind: 'seed', verified: false }];
  assert.throws(() => validateAndResolveRegistry(cfg, seededOutcome), /unverified, seeded/);

  const unreviewedAr = makeSyntheticProductionRegistry();
  unreviewedAr.projects = [
    {
      ...unreviewedAr.projects[0],
      translations: {
        ...unreviewedAr.projects[0].translations,
        ar: { ...unreviewedAr.projects[0].translations.ar, reviewed: false },
      },
    },
  ];
  assert.throws(() => validateAndResolveRegistry(cfg, unreviewedAr), /reviewed in both EN and AR/);

  const draftLegal = makeSyntheticProductionRegistry();
  draftLegal.legal = { ...draftLegal.legal, sourceTier: 'draft' };
  assert.throws(() => validateAndResolveRegistry(cfg, draftLegal), /legal privacy notice/);
});

test('fully valid synthetic production fixture succeeds and allows omitting outcomes without fabrication', () => {
  const cfg = validProductionConfig();
  const valid = makeSyntheticProductionRegistry();
  const result = validateAndResolveRegistry(cfg, valid);
  assert.equal(result.projects.length, 1);
  assert.equal(result.projects[0]?.outcomes.length, 1);

  const withoutOutcomes = makeSyntheticProductionRegistry();
  withoutOutcomes.projects = [{ ...withoutOutcomes.projects[0], outcomeIds: [] }];
  const omittedResult = validateAndResolveRegistry(cfg, withoutOutcomes);
  assert.equal(omittedResult.projects[0]?.outcomes.length, 0);
});

test('Sanity loader blocks production when unconfigured, rejects drafts/bad responses, and validates clean articles', async () => {
  const prodCfg = validProductionConfig();
  await assert.rejects(
    () => loadArticles({ ...prodCfg, sanity: { ...prodCfg.sanity, projectId: '' } }),
    /Sanity project ID is required/,
  );

  const fixtureArticle = {
    id: 'art-1',
    slug: 'art-1',
    locale: 'en',
    sourceTier: 'fixture',
    status: 'draft',
    approved: false,
    title: 'Draft fixture',
    excerpt: 'Excerpt',
    date: '2026-11-25',
    author: 'Author',
    body: [{ type: 'paragraph', text: 'Body' }],
  };
  assert.throws(() => validateArticlesForMode(prodCfg, [fixtureArticle]), /Production blocked/);
});

test('production artifact scanner catches forbidden demo labels, placeholder images, and secret leaks', () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'sendian-scan-'));
  try {
    fs.writeFileSync(path.join(tmpDir, 'index.html'), '<html><body>ok</body></html>');
    fs.writeFileSync(path.join(tmpDir, '404.html'), '<html><body>404</body></html>');
    fs.writeFileSync(path.join(tmpDir, 'robots.txt'), 'User-agent: *\nAllow: /\n');
    fs.writeFileSync(path.join(tmpDir, 'sitemap.xml'), '<urlset></urlset>');
    fs.mkdirSync(path.join(tmpDir, 'en'), { recursive: true });
    fs.writeFileSync(
      path.join(tmpDir, 'en', 'index.html'),
      '<html><head><meta name="robots" content="noindex,nofollow"></head><body><img src="/assets/corporate.svg"><span class="demo-tag">Concept / placeholder</span></body></html>',
    );

    const result = scanBuiltArtifact(tmpDir, 'production');
    assert.ok(result.violations.some((v) => v.includes('demo badge label')));
    assert.ok(result.violations.some((v) => v.includes('placeholder project artwork path')));
    assert.ok(result.violations.some((v) => v.includes('unexpected noindex')));
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});
