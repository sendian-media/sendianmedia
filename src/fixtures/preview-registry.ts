import type { ContentRegistry } from '../content/production-registry.ts';
import {
  ArticleRecordSchema,
  AssetRecordSchema,
  BusinessOutcomeSchema,
  ClientRecordSchema,
  LegalPageSchema,
  ProjectRecordSchema,
  type ArticleRecord,
} from '../schemas/content.ts';

type CandidateSeed = readonly [
  id: string,
  en: string,
  ar: string,
  te: string,
  ta: string,
  image: string,
  industry: string,
  industryAr: string,
  scope: readonly string[],
];

const candidates: readonly CandidateSeed[] = [
  [
    'sendian-group',
    'Sendian Group',
    'مجموعة سنديان',
    'Corporate ecosystem',
    'منظومة مؤسسية متكاملة',
    'corporate',
    'Corporate',
    'المؤسسات',
    ['branding', 'web-design-development', 'corporate-communications'],
  ],
  [
    'radiance',
    'Radiance Café & Catering',
    'راديانس للمقاهي والضيافة',
    'From space to screen',
    'من المكان إلى الشاشة',
    'radiance',
    'Hospitality',
    'الضيافة',
    ['branding', 'graphic-design', 'media-production'],
  ],
  [
    'el-abb-technology',
    'El Abb Technology',
    'العب للتكنولوجيا',
    'Complexity, clarified',
    'تبسيط التعقيد',
    'technology',
    'Technology',
    'التكنولوجيا',
    ['web-design-development', 'corporate-communications'],
  ],
  [
    'colosseum',
    'Colosseum / Sendian Food Industries',
    'كولوسيوم / سنديان للصناعات الغذائية',
    'Making manufacturing visible',
    'إبراز قدرات التصنيع',
    'food',
    'Manufacturing',
    'الصناعة',
    ['media-production', 'corporate-communications'],
  ],
  [
    'sendian-pharmacy',
    'Sendian Pharmacy',
    'صيدلية سنديان',
    'Digital care',
    'الرعاية الرقمية',
    'health',
    'Healthcare',
    'الرعاية الصحية',
    ['web-design-development', 'branding', 'ecommerce'],
  ],
  [
    'verde',
    'Verde Landscaping',
    'فيردي لتنسيق الحدائق',
    'Growing with purpose',
    'نمو مستدام',
    'green',
    'Environment',
    'البيئة',
    ['branding', 'web-design-development', 'media-production'],
  ],
  [
    'siss',
    'SISS',
    'سنديان للأنظمة الأمنية',
    'Engineering trust',
    'هندسة الثقة',
    'technology',
    'Technology',
    'التكنولوجيا',
    ['web-design-development', 'corporate-communications'],
  ],
  [
    'sendian-paints',
    'Sendian Paints',
    'دهانات سنديان',
    'A product story',
    'قصة المنتج',
    'food',
    'Manufacturing',
    'الصناعة',
    ['branding', 'media-production'],
  ],
  [
    'sendian-medical',
    'Sendian Medical',
    'سنديان الطبية',
    'A clear healthcare presence',
    'حضور صحي واضح',
    'health',
    'Healthcare',
    'الرعاية الصحية',
    ['branding', 'corporate-communications'],
  ],
  [
    'verde-nursery',
    'Verde Greenhouses & Nursery',
    'مشاتل وبيوت فيردي المحمية',
    'Cultivating a presence',
    'تنمية الحضور',
    'green',
    'Environment',
    'البيئة',
    ['media-production', 'branding'],
  ],
  [
    'pasta-roma',
    'Pasta Roma',
    'باستا روما',
    'A taste of the brand',
    'مذاق العلامة',
    'food',
    'Food',
    'الأغذية',
    ['branding', 'media-production'],
  ],
  [
    'al-forno',
    'Al Forno',
    'آل فورنو',
    'Product storytelling',
    'سرد قصة المنتج',
    'food',
    'Food',
    'الأغذية',
    ['branding', 'media-production'],
  ],
  [
    'dolce-doro',
    'Dolce D’Oro',
    'دولتشي دورو',
    'The product experience',
    'تجربة المنتج',
    'food',
    'Food',
    'الأغذية',
    ['branding', 'media-production'],
  ],
  [
    'creamland',
    'Creamland',
    'كريملاند',
    'A distinctive shelf presence',
    'حضور مميز للمنتج',
    'food',
    'Food',
    'الأغذية',
    ['branding', 'graphic-design'],
  ],
  [
    'sendian-fresh',
    'Sendian Fresh',
    'سنديان فريش',
    'Fresh by design',
    'تصميم يعكس الطزاجة',
    'green',
    'Food',
    'الأغذية',
    ['branding', 'media-production'],
  ],
  [
    'sendian-resources',
    'Sendian Resources',
    'سنديان للموارد',
    'People and opportunity',
    'الأفراد والفرص',
    'corporate',
    'Corporate',
    'المؤسسات',
    ['branding', 'corporate-communications'],
  ],
  [
    'el-abb-holding',
    'El Abb Holding',
    'العب القابضة',
    'A unified corporate presence',
    'حضور مؤسسي موحد',
    'corporate',
    'Corporate',
    'المؤسسات',
    ['branding', 'web-design-development'],
  ],
  [
    'el-abb-foodstuff',
    'El Abb Foodstuff',
    'العب للمواد الغذائية',
    'Distribution, explained',
    'إبراز التوزيع',
    'food',
    'Food',
    'الأغذية',
    ['corporate-communications'],
  ],
  [
    'a-to-z-marine',
    'A to Z Marine & Offshore Services',
    'إيه تو زد للخدمات البحرية',
    'A clearer B2B story',
    'رسالة مؤسسية واضحة',
    'technology',
    'Marine',
    'الخدمات البحرية',
    ['corporate-communications', 'web-design-development'],
  ],
  [
    'el-abb-ifm',
    'El Abb IFM',
    'العب لإدارة المرافق',
    'Integrated facility management',
    'إدارة مرافق متكاملة',
    'corporate',
    'Facility management',
    'إدارة المرافق',
    ['web-design-development', 'corporate-communications'],
  ],
  [
    'riviera',
    'Riviera Qatar',
    'ريفييرا قطر',
    'Every gift begins with a feeling',
    'كل هدية تبدأ بشعور',
    'radiance',
    'Flowers & gifts',
    'الزهور والهدايا',
    ['web-design-development', 'branding'],
  ],
  [
    'sendian-ifm',
    'Sendian IFM',
    'سنديان لإدارة المرافق',
    'Facility management, made visible',
    'إدارة مرافق واضحة',
    'corporate',
    'Facility management',
    'إدارة المرافق',
    ['web-design-development', 'media-production'],
  ],
  [
    'ym-group',
    'YM Group',
    'واي إم جروب',
    'Building spaces with purpose',
    'نبني مساحات بهدف',
    'corporate',
    'Construction',
    'المقاولات',
    ['web-design-development', 'branding'],
  ],
];

const conceptImages = [
  'corporate',
  'radiance',
  'technology',
  'food',
  'health',
  'green',
  'identity',
  'website',
  'social',
  'media',
  'advertising',
  'print',
];

// Owner-supplied device mockups, one per project shot; the first is the card cover.
const projectPhotos: Record<string, ReadonlyArray<{ file: string; altEn: string; altAr: string }>> = {
  'a-to-z-marine': [
    {
      file: 'a-to-z-marine-1',
      altEn: 'A to Z Marine website on a laptop at dusk',
      altAr: 'موقع إيه تو زد للخدمات البحرية على حاسوب محمول',
    },
  ],
  'el-abb-holding': [
    {
      file: 'el-abb-holding-1',
      altEn: 'El Abb Holding website on a monitor in a warm interior',
      altAr: 'موقع العب القابضة على شاشة في مساحة دافئة',
    },
  ],
  'el-abb-ifm': [
    {
      file: 'el-abb-ifm-1',
      altEn: 'El Abb IFM website on a laptop in a Doha lobby',
      altAr: 'موقع العب لإدارة المرافق على حاسوب في بهو بالدوحة',
    },
    {
      file: 'el-abb-ifm-2',
      altEn: 'El Abb IFM website on a laptop near a window',
      altAr: 'موقع العب لإدارة المرافق على حاسوب قرب نافذة',
    },
  ],
  riviera: [
    {
      file: 'riviera-1',
      altEn: 'Riviera Qatar flower delivery website on a laptop',
      altAr: 'موقع ريفييرا قطر لتوصيل الزهور على حاسوب محمول',
    },
  ],
  'sendian-group': [
    {
      file: 'sendian-group-2',
      altEn: 'Sendian Group website on a laptop on a stone plinth',
      altAr: 'موقع مجموعة سنديان على حاسوب فوق قاعدة حجرية',
    },
  ],
  'sendian-ifm': [
    {
      file: 'sendian-ifm-1',
      altEn: 'Sendian IFM portfolio on a silver laptop',
      altAr: 'ملف سنديان لإدارة المرافق على حاسوب فضي',
    },
    {
      file: 'sendian-ifm-2',
      altEn: 'Sendian IFM facility management website on a laptop',
      altAr: 'موقع سنديان لإدارة المرافق على حاسوب محمول',
    },
  ],
  siss: [
    {
      file: 'siss-1',
      altEn: 'SISS security website on a premium monitor',
      altAr: 'موقع سنديان للأنظمة الأمنية على شاشة كبيرة',
    },
    {
      file: 'siss-2',
      altEn: 'SISS security website on a studio monitor',
      altAr: 'موقع سنديان للأنظمة الأمنية على شاشة استوديو',
    },
  ],
  'ym-group': [
    {
      file: 'ym-group-1',
      altEn: 'YM Group website on a monitor in an architectural studio',
      altAr: 'موقع واي إم جيروب على شاشة في استوديو معماري',
    },
  ],
};

const photoIdsByProject: Record<string, string[]> = Object.fromEntries(
  Object.entries(projectPhotos).map(([projectId, shots]) => [
    projectId,
    shots.map((shot) => `${projectId}-${shot.file}`),
  ]),
);

const projectPhotoAssets = Object.entries(projectPhotos).flatMap(([projectId, shots]) =>
  shots.map((shot) =>
    AssetRecordSchema.parse({
      id: `${projectId}-${shot.file}`,
      kind: 'approved-original',
      path: `/assets/projects/${shot.file}.jpg`,
      width: 1600,
      height: 900,
      alt: { en: shot.altEn, ar: shot.altAr },
      provenance: 'Owner-supplied project mockup, 2026-12-02',
      approvedPublic: false,
    }),
  ),
);

const fixtureAssets = [
  ...conceptImages.map((imageId) =>
    AssetRecordSchema.parse({
      id: `concept-${imageId}`,
      kind: 'generated-project-placeholder',
      path: `/assets/${imageId}.svg`,
      width: 1200,
      height: 800,
      alt: {
        en: 'Illustrative project artwork',
        ar: 'تصور بصري للمشروع',
      },
      provenance: 'Programmatic SVG concept artwork generated for private preview only',
      approvedPublic: false,
    }),
  ),

  // Owner-supplied brand key visual for Sendian Group; cleared for this working copy only.
  AssetRecordSchema.parse({
    id: 'sendian-group-hero',
    kind: 'approved-original',
    path: '/assets/sendian-group.jpg',
    width: 1536,
    height: 1024,
    alt: {
      en: 'Sendian Group tower in Doha beneath the group wordmark',
      ar: 'برج مجموعة سنديان في الدوحة تحت شعار المجموعة',
    },
    provenance: 'Owner-supplied brand key visual, 2026-12-02',
    approvedPublic: false,
  }),
  ...projectPhotoAssets,
];

const fixtureOutcomes = [
  BusinessOutcomeSchema.parse({
    id: 'seed-touchpoints',
    kind: 'seed',
    label: {
      en: 'Illustrative touchpoints',
      ar: 'نقاط تواصل افتراضية',
    },
    value: '6',
    verified: false,
    approvedPublic: false,
  }),
  BusinessOutcomeSchema.parse({
    id: 'seed-languages',
    kind: 'seed',
    label: {
      en: 'Illustrative languages',
      ar: 'لغات افتراضية',
    },
    value: '2',
    verified: false,
    approvedPublic: false,
  }),
];

const fixtureClients = candidates.map(([id, en, ar, , , , industry, industryAr], index) =>
  ClientRecordSchema.parse({
    id,
    name: { en, ar },
    industry: { en: industry, ar: industryAr },
    relationship: index < 16 ? 'group-affiliated' : 'other-verified',
    approvedPublic: false,
  }),
);

// The projects with real owner-supplied artwork lead the home carousel.
const featuredIds = new Set([
  'sendian-group',
  'a-to-z-marine',
  'el-abb-holding',
  'el-abb-ifm',
  'riviera',
  'sendian-ifm',
  'siss',
  'ym-group',
]);

const fixtureProjects = candidates.map(([id, en, ar, te, ta, image, , , scope], index) =>
  ProjectRecordSchema.parse({
    id,
    clientId: id,
    sourceTier: 'fixture',
    status: 'draft',
    scopeVerified: false,
    publishApproved: false,
    featured: featuredIds.has(id),
    serviceIds: [...scope],
    deliverables: scope.map((serviceId) => ({
      id: `${id}-${serviceId}`,
      serviceId,
      title: { en: `${en} — ${serviceId}`, ar: `${ar} — ${serviceId}` },
      verified: false,
    })),
    assetIds: [
      ...(id === 'sendian-group' ? ['sendian-group-hero'] : []),
      ...(photoIdsByProject[id] ?? (id === 'sendian-group' ? [] : [`concept-${image}`])),
    ],
    outcomeIds: index === 0 ? ['seed-touchpoints', 'seed-languages'] : [],
    evidenceIds: [],
    translations: {
      en: {
        title: en,
        tagline: te,
        summary: 'A private concept case study. Illustrative assets and planned scope, not verified client results.',
        challenge:
          'This proposed case narrative explores how a cohesive identity and clear communications could support customer understanding. Confirm the real challenge, dates and agency scope with the client before publication.',
        scopeIntro: 'Potential connected deliverables.',
        seoTitle: te,
        seoDescription: en,
        reviewed: false,
      },
      ar: {
        title: ar,
        tagline: ta,
        summary: 'دراسة حالة تجريبية خاصة. التصاميم توضيحية والنطاق مقترح والنتائج غير مؤكدة.',
        challenge:
          'يستكشف هذا التصور كيف تدعم الهوية المتسقة والاتصال الواضح فهم العملاء. يجب تأكيد التحدي الحقيقي والتواريخ ونطاق العمل قبل النشر.',
        scopeIntro: 'مخرجات متكاملة مقترحة.',
        seoTitle: ta,
        seoDescription: ar,
        reviewed: false,
      },
    },
  }),
);

const fixtureLegal = LegalPageSchema.parse({
  id: 'privacy',
  sourceTier: 'fixture',
  status: 'draft',
  approved: false,
  translations: {
    en: {
      eyebrow: 'LEGAL',
      title: 'Privacy notice',
      intro: 'How information is handled on this website.',
      reviewed: false,
      sections: [
        {
          heading: 'Information you provide',
          body: 'When you choose to contact us, the production enquiry form may collect your name, company, contact details and project description. The information is used to respond to your request.',
        },
        {
          heading: 'Providers and analytics',
          body: 'HubSpot is intended to process enquiries. Analytics, when enabled with consent, measures interactions without sending form contents to Google Analytics. Cloudflare hosts the site and Sanity provides published editorial content.',
        },
        {
          heading: 'Questions and rights',
          body: 'Contact the agency for requests concerning your personal data. Retention, lawful basis, transfers and rights procedures must be reviewed and confirmed before launch.',
        },
      ],
    },
    ar: {
      eyebrow: 'قانوني',
      title: 'إشعار الخصوصية',
      intro: 'كيفية التعامل مع المعلومات في هذا الموقع.',
      reviewed: false,
      sections: [
        {
          heading: 'المعلومات التي تقدمها',
          body: 'عند التواصل معنا، قد يجمع النموذج اسمك وشركتك وبيانات الاتصال ووصف المشروع للرد على طلبك.',
        },
        {
          heading: 'المزودون والتحليلات',
          body: 'يستخدم HubSpot لمعالجة الاستفسارات. تقيس التحليلات التفاعلات عند الموافقة دون إرسال محتوى النماذج إلى Google Analytics. تستضيف Cloudflare الموقع ويوفر Sanity المحتوى التحريري.',
        },
        {
          heading: 'الأسئلة والحقوق',
          body: 'تواصل مع الوكالة بشأن بياناتك الشخصية. يجب مراجعة مدة الاحتفاظ والأساس القانوني ونقل البيانات وإجراءات الحقوق قبل الإطلاق.',
        },
      ],
    },
  },
});

export const previewRegistry: ContentRegistry = {
  clients: fixtureClients,
  assets: fixtureAssets,
  outcomes: fixtureOutcomes,
  evidence: [],
  projects: fixtureProjects,
  legal: fixtureLegal,
};

export const fixtureArticles: readonly ArticleRecord[] = [
  ArticleRecordSchema.parse({
    id: 'connected-marketing',
    slug: 'connected-marketing',
    locale: 'en',
    sourceTier: 'fixture',
    status: 'draft',
    approved: false,
    title: 'Why your website and social media need to work together',
    excerpt: 'A practical perspective on a connected customer journey.',
    date: '2026-11-25',
    author: 'Sendian Media editorial',
    imageId: 'website',
    body: [
      {
        type: 'paragraph',
        text: 'Customers rarely move in a straight line. A post may create awareness, a website can establish credibility, and an enquiry can begin on a different channel.',
      },
      { type: 'heading', text: 'Design the handoff' },
      {
        type: 'paragraph',
        text: 'Give each channel a clear purpose and keep your message consistent. A relevant landing page should continue the conversation started by a campaign.',
      },
      { type: 'heading', text: 'Measure the business outcome' },
      {
        type: 'paragraph',
        text: 'Distinguish clicks from enquiries, enquiries from qualified opportunities, and opportunities from actual sales.',
      },
    ],
  }),
  ArticleRecordSchema.parse({
    id: 'connected-marketing',
    slug: 'connected-marketing',
    locale: 'ar',
    sourceTier: 'fixture',
    status: 'draft',
    approved: false,
    title: 'لماذا يجب أن يعمل موقعك وحسابات التواصل معاً؟',
    excerpt: 'نظرة عملية إلى رحلة عميل مترابطة.',
    date: '2026-11-25',
    author: 'فريق التحرير',
    imageId: 'website',
    body: [
      {
        type: 'paragraph',
        text: 'لا يسير العملاء دائماً في مسار واحد. قد يبدأ الاهتمام بمنشور ثم ينتقل إلى الموقع الإلكتروني قبل التواصل.',
      },
      { type: 'heading', text: 'ربط نقاط التواصل' },
      {
        type: 'paragraph',
        text: 'حدد دور كل قناة وحافظ على اتساق الرسالة، واجعل صفحة الوصول امتداداً للحملة.',
      },
      { type: 'heading', text: 'قياس النتائج' },
      {
        type: 'paragraph',
        text: 'ميّز بين النقرات والاستفسارات والفرص المؤهلة والمبيعات الفعلية.',
      },
    ],
  }),
];
