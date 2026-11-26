import fs from 'node:fs';
import path from 'node:path';
import type { AppConfig, AppMode } from '../../schemas/config.ts';

export interface ArtifactScanResult {
  scannedFiles: number;
  violations: string[];
}

const PRODUCTION_FORBIDDEN_PATTERNS: readonly { label: string; pattern: RegExp }[] = [
  { label: 'preview banner text', pattern: /PRIVATE PREVIEW|معاينة خاصة/i },
  { label: 'demo badge label', pattern: /Concept\s*\/\s*placeholder|تصور أولي|محتوى تجريبي/i },
  { label: 'concept-only case label', pattern: /Concept only|A private concept case study|دراسة حالة تجريبية خاصة/i },
  {
    label: 'seeded metric disclaimer',
    pattern:
      /No verified outcomes have been entered|Demo numbers are examples|Illustrative touchpoints|نقاط تواصل افتراضية/i,
  },
  { label: 'demo form marker', pattern: /data-demo-form|Preview form · no data is sent|نموذج تجريبي/i },
  {
    label: 'unfinished legal text',
    pattern:
      /Draft — not an approved legal notice|مسودة — ليست إشعاراً قانونياً|must be reviewed and confirmed before launch|يجب مراجعة مدة الاحتفاظ/i,
  },
  { label: 'sample article label', pattern: /SAMPLE ARTICLE|مقال تجريبي/i },
  { label: 'fixture identifier', pattern: /demo-brand-01/i },
  { label: 'placeholder contact', pattern: /@example\.(invalid|com|org|net)|\+97400000000/i },
  {
    label: 'placeholder project artwork path',
    pattern: /\/assets\/(corporate|radiance|technology|food|health|green)\.svg/i,
  },
];

const SECRET_LEAK_PATTERNS: readonly { label: string; pattern: RegExp }[] = [
  { label: 'GitHub token prefix', pattern: /\bgh[pousr]_[A-Za-z0-9]{20,}\b/ },
  { label: 'Bearer authorization header', pattern: /Authorization["']?\s*:\s*["']Bearer\s+[A-Za-z0-9._-]{12,}/i },
  { label: 'Private env var name/value leak', pattern: /SANITY_READ_TOKEN\s*=|CLOUDFLARE_API_TOKEN\s*=/ },
];

const TEXT_EXTENSIONS = new Set(['.html', '.xml', '.txt', '.js', '.mjs', '.css', '.json']);

function walkFiles(dir: string): string[] {
  const results: string[] = [];
  if (!fs.existsSync(dir)) return results;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...walkFiles(full));
    } else if (entry.isFile()) {
      results.push(full);
    }
  }
  return results;
}

export function scanBuiltArtifact(distDir: string, mode: AppMode): ArtifactScanResult {
  const absDist = path.resolve(distDir);
  const files = walkFiles(absDist);
  const violations: string[] = [];
  let scannedFiles = 0;

  if (!fs.existsSync(path.join(absDist, 'index.html'))) {
    violations.push('Missing root index.html in build output');
  }
  if (!fs.existsSync(path.join(absDist, '404.html'))) {
    violations.push('Missing 404.html in build output');
  }
  if (!fs.existsSync(path.join(absDist, 'robots.txt'))) {
    violations.push('Missing robots.txt in build output');
  }
  if (!fs.existsSync(path.join(absDist, 'sitemap.xml'))) {
    violations.push('Missing sitemap.xml in build output');
  }
  if (fs.existsSync(path.join(absDist, 'project-documentation')) || fs.existsSync(path.join(absDist, 'research'))) {
    violations.push('Private documentation directory exposed in build output');
  }

  for (const file of files) {
    const rel = path.relative(absDist, file).replace(/\\/g, '/');
    const ext = path.extname(file).toLowerCase();
    if (!TEXT_EXTENSIONS.has(ext)) continue;

    scannedFiles++;
    const content = fs.readFileSync(file, 'utf8');

    for (const check of SECRET_LEAK_PATTERNS) {
      if (check.pattern.test(content)) {
        violations.push(`${rel}: detected ${check.label}`);
      }
    }

    if (mode === 'production') {
      for (const check of PRODUCTION_FORBIDDEN_PATTERNS) {
        if (check.pattern.test(content)) {
          violations.push(`${rel}: forbidden production artifact match (${check.label})`);
        }
      }
      // Production content pages (excluding root redirect, 404, and empty insights index) must not carry noindex.
      if (
        ext === '.html' &&
        rel !== 'index.html' &&
        rel !== '404.html' &&
        !rel.endsWith('/insights/index.html') &&
        /name="robots"\s+content="noindex/i.test(content)
      ) {
        violations.push(`${rel}: unexpected noindex directive on production page`);
      }
    } else if (ext === '.html' && rel !== 'index.html' && rel !== '404.html') {
      if (!/name="robots"\s+content="noindex,nofollow"/i.test(content)) {
        violations.push(`${rel}: non-production page missing noindex,nofollow meta`);
      }
    }
  }

  return { scannedFiles, violations };
}

export function buildHeadersFileContent(config: AppConfig, enableHsts = false): string {
  const hsScriptHosts =
    'https://js.hsforms.net https://js-eu1.hsforms.net https://js-na2.hsforms.net https://js-ap1.hsforms.net';
  const hsFormHosts =
    'https://forms.hsforms.com https://forms-eu1.hsforms.com https://forms-na2.hsforms.com https://forms-ap1.hsforms.com https://forms.hubspot.com';
  const gaHosts =
    config.analytics.ga4Enabled && config.mode === 'production' ? ' https://www.googletagmanager.com' : '';
  const gaConnectHosts =
    config.analytics.ga4Enabled && config.mode === 'production'
      ? ' https://www.google-analytics.com https://region1.google-analytics.com https://analytics.google.com'
      : '';

  const scriptSrc = config.mode === 'production' ? `'self' ${hsScriptHosts}${gaHosts}` : `'self'`;
  const connectSrc = config.mode === 'production' ? `'self' ${hsFormHosts}${gaConnectHosts}` : `'self'`;
  const frameSrc = config.mode === 'production' ? hsFormHosts : `'none'`;

  const csp = [
    "default-src 'self'",
    "base-uri 'self'",
    "object-src 'none'",
    "frame-ancestors 'none'",
    "form-action 'self' https://forms.hsforms.com https://forms-eu1.hsforms.com https://forms-na2.hsforms.com https://forms-ap1.hsforms.com",
    `script-src ${scriptSrc}`,
    "style-src 'self'",
    "img-src 'self' data: https://cdn.sanity.io",
    "font-src 'self'",
    `connect-src ${connectSrc}`,
    `frame-src ${frameSrc}`,
  ].join('; ');

  const lines = [
    '/*',
    '  X-Content-Type-Options: nosniff',
    '  Referrer-Policy: strict-origin-when-cross-origin',
    '  X-Frame-Options: DENY',
    '  Permissions-Policy: camera=(), microphone=(), geolocation=(), interest-cohort=()',
    `  Content-Security-Policy: ${csp}`,
  ];

  if (config.mode !== 'production') {
    lines.push('  X-Robots-Tag: noindex, nofollow');
    lines.push('  Cache-Control: no-store');
  } else if (enableHsts) {
    lines.push('  Strict-Transport-Security: max-age=31536000');
  }

  return lines.join('\n') + '\n';
}
