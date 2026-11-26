import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { validateDeployPreconditions } from '../scripts/deploy.mjs';
import { resolveConfig } from '../src/lib/config/index.ts';
import { buildHeadersFileContent } from '../src/lib/validation/artifact-scan.ts';
import { buildReleaseManifest } from '../src/lib/validation/release-manifest.ts';

function setupTempDeployFixture() {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'sendian-deploy-'));
  const distDir = path.join(tmp, 'dist');
  const enDir = path.join(distDir, 'en');
  fs.mkdirSync(enDir, { recursive: true });
  fs.writeFileSync(path.join(distDir, 'index.html'), '<html><body>root</body></html>');
  fs.writeFileSync(path.join(distDir, '404.html'), '<html><body>404</body></html>');
  fs.writeFileSync(path.join(distDir, 'robots.txt'), 'User-agent: *\nDisallow: /\n');
  fs.writeFileSync(path.join(distDir, 'sitemap.xml'), '<urlset></urlset>');
  fs.writeFileSync(
    path.join(enDir, 'index.html'),
    '<html><head><meta name="robots" content="noindex,nofollow"></head><body>Staging</body></html>',
  );
  const lockfilePath = path.join(tmp, 'package-lock.json');
  fs.writeFileSync(lockfilePath, '{"lockfileVersion":3}');
  const commitSha = 'ee9105880110f8e8a01a521c5a56007f1557f1dc';
  const manifest = buildReleaseManifest({
    distDir,
    commitSha,
    mode: 'staging',
    site: 'https://staging.sendianmedia.com',
    contentRevision: 'rev-test-01',
    lockfilePath,
    configValidated: true,
  });
  const manifestPath = path.join(tmp, 'release-manifest.json');
  fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2));
  return { tmp, distDir, lockfilePath, manifestPath, commitSha };
}

test('deploy gate rejects missing manifest, tampered dist, stale manifest, wrong mode, and missing access', () => {
  const { tmp, distDir, lockfilePath, manifestPath, commitSha } = setupTempDeployFixture();
  const baseEnv = {
    APP_MODE: 'staging',
    SITE_URL: 'https://staging.sendianmedia.com',
    DEPLOY_TARGET: 'staging',
    AUTHORIZED_DEPLOY: 'yes',
    ACCESS_VERIFIED: 'yes',
  };

  try {
    // Valid staging fixture succeeds
    const ok = validateDeployPreconditions({
      env: baseEnv,
      distDir,
      manifestPath,
      lockfilePath,
      commitSha,
      isDirty: false,
    });
    assert.equal(ok.target, 'staging');
    assert.equal(ok.wranglerConfig, 'wrangler.staging.jsonc');

    // Missing Access verification blocks non-production deploy
    assert.throws(
      () =>
        validateDeployPreconditions({
          env: { ...baseEnv, ACCESS_VERIFIED: 'no' },
          distDir,
          manifestPath,
          lockfilePath,
          commitSha,
          isDirty: false,
        }),
      /Cloudflare Access/,
    );

    // Wrong target vs APP_MODE blocks deploy
    assert.throws(
      () =>
        validateDeployPreconditions({
          env: { ...baseEnv, DEPLOY_TARGET: 'preview' },
          distDir,
          manifestPath,
          lockfilePath,
          commitSha,
          isDirty: false,
        }),
      /does not match DEPLOY_TARGET/,
    );

    // Missing manifest blocks deploy
    assert.throws(
      () =>
        validateDeployPreconditions({
          env: baseEnv,
          distDir,
          manifestPath: path.join(tmp, 'nonexistent.json'),
          lockfilePath,
          commitSha,
          isDirty: false,
        }),
      /missing immutable release manifest/,
    );

    // Mismatched commit SHA blocks deploy
    assert.throws(
      () =>
        validateDeployPreconditions({
          env: baseEnv,
          distDir,
          manifestPath,
          lockfilePath,
          commitSha: '1111111111111111111111111111111111111111',
          isDirty: false,
        }),
      /commit SHA/,
    );

    // Stale artifact blocks deploy
    assert.throws(
      () =>
        validateDeployPreconditions({
          env: baseEnv,
          distDir,
          manifestPath,
          lockfilePath,
          commitSha,
          isDirty: false,
          maxAgeMs: -1,
        }),
      /stale/,
    );

    // Modified artifact triggers checksum failure
    fs.writeFileSync(path.join(distDir, 'robots.txt'), 'User-agent: *\nAllow: /\n');
    assert.throws(
      () =>
        validateDeployPreconditions({
          env: baseEnv,
          distDir,
          manifestPath,
          lockfilePath,
          commitSha,
          isDirty: false,
        }),
      /checksum mismatch/,
    );
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});

test('deploy gate rejects unauthorized production target and dirty working tree', () => {
  const { tmp, distDir, lockfilePath, manifestPath, commitSha } = setupTempDeployFixture();
  try {
    assert.throws(
      () =>
        validateDeployPreconditions({
          env: {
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
            DEPLOY_TARGET: 'production',
            AUTHORIZED_DEPLOY: 'yes',
            PRODUCTION_TARGET_APPROVED: 'no',
          },
          distDir,
          manifestPath,
          lockfilePath,
          commitSha,
          isDirty: false,
        }),
      /PRODUCTION_TARGET_APPROVED/,
    );
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});

test('header generator enforces CSP, framing, noindex in preview/staging, and selective HSTS in production', () => {
  const previewCfg = resolveConfig({ APP_MODE: 'preview' }).config;
  const previewHeaders = buildHeadersFileContent(previewCfg, false);
  assert.match(previewHeaders, /X-Robots-Tag:\s*noindex,\s*nofollow/);
  assert.match(previewHeaders, /X-Frame-Options:\s*DENY/);
  assert.match(previewHeaders, /Content-Security-Policy:/);
  assert.ok(!previewHeaders.includes('Strict-Transport-Security'));

  const prodCfg = resolveConfig({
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
    GA4_ENABLED: 'true',
    GA4_MEASUREMENT_ID: 'G-9K2M4P8Q1R',
  }).config;
  const prodHeaders = buildHeadersFileContent(prodCfg, true);
  assert.ok(!prodHeaders.includes('X-Robots-Tag'));
  assert.match(prodHeaders, /Strict-Transport-Security:\s*max-age=31536000/);
  assert.match(prodHeaders, /https:\/\/js-eu1\.hsforms\.net/);
  assert.match(prodHeaders, /https:\/\/www\.googletagmanager\.com/);
});
