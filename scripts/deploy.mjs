import { execSync, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { resolveConfig } from '../src/lib/config/index.ts';
import { scanBuiltArtifact } from '../src/lib/validation/artifact-scan.ts';
import { verifyReleaseManifest } from '../src/lib/validation/release-manifest.ts';

const VALID_TARGETS = {
  preview: 'wrangler.preview.jsonc',
  staging: 'wrangler.staging.jsonc',
  production: 'wrangler.production.jsonc',
};

export function validateDeployPreconditions(options = {}) {
  const env = options.env ?? process.env;
  const distDir = path.resolve(options.distDir ?? 'dist');
  const manifestPath = path.resolve(options.manifestPath ?? 'artifacts/release-manifest.json');
  const lockfilePath = path.resolve(options.lockfilePath ?? 'package-lock.json');
  const currentCommit = options.commitSha ?? execSync('git rev-parse HEAD', { encoding: 'utf8' }).trim();
  const isDirty = options.isDirty ?? execSync('git status --porcelain', { encoding: 'utf8' }).trim().length > 0;
  const maxAgeMs = options.maxAgeMs ?? 24 * 60 * 60 * 1000;

  const target = (env.DEPLOY_TARGET || '').trim().toLowerCase();
  if (!Object.hasOwn(VALID_TARGETS, target)) {
    throw new Error(`Deployment blocked: DEPLOY_TARGET must be one of ${Object.keys(VALID_TARGETS).join(', ')}`);
  }

  if (env.AUTHORIZED_DEPLOY !== 'yes') {
    throw new Error('Deployment blocked: explicit AUTHORIZED_DEPLOY=yes is required');
  }

  const { config } = resolveConfig(env);
  if (config.mode !== target) {
    throw new Error(`Deployment blocked: APP_MODE "${config.mode}" does not match DEPLOY_TARGET "${target}"`);
  }

  if (target !== 'production' && env.ACCESS_VERIFIED !== 'yes') {
    throw new Error(
      'Deployment blocked: non-production deployments require verified Cloudflare Access (ACCESS_VERIFIED=yes)',
    );
  }

  if (target === 'production') {
    if (env.PRODUCTION_AUTHORIZED !== 'true' || env.PRODUCTION_TARGET_APPROVED !== 'yes') {
      throw new Error(
        'Deployment blocked: production target requires PRODUCTION_AUTHORIZED=true and PRODUCTION_TARGET_APPROVED=yes',
      );
    }
    if (isDirty) {
      throw new Error('Deployment blocked: production deployments require a clean git working tree');
    }
  } else if (isDirty && env.ALLOW_DIRTY_DEPLOY !== 'yes') {
    throw new Error('Deployment blocked: dirty working tree detected (commit changes first)');
  }

  if (!fs.existsSync(manifestPath)) {
    throw new Error(`Deployment blocked: missing immutable release manifest at ${manifestPath}`);
  }

  const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
  const verification = verifyReleaseManifest({
    manifest,
    distDir,
    expectedCommitSha: currentCommit,
    expectedMode: target,
    expectedLockfilePath: lockfilePath,
    maxAgeMs,
  });

  if (!verification.ok) {
    throw new Error(`Deployment blocked:\n - ${verification.errors.join('\n - ')}`);
  }

  const scan = scanBuiltArtifact(distDir, target);
  if (scan.violations.length > 0) {
    throw new Error(`Deployment blocked by artifact scan:\n - ${scan.violations.join('\n - ')}`);
  }

  return {
    target,
    wranglerConfig: VALID_TARGETS[target],
    manifest,
  };
}

if (import.meta.url === `file://${process.argv[1].replace(/\\/g, '/')}` || process.argv[1]?.endsWith('deploy.mjs')) {
  const { target, wranglerConfig, manifest } = validateDeployPreconditions();
  console.log(`[deploy-gate] Verified manifest ${manifest.buildId} for ${target} (${wranglerConfig}).`);
  if (process.env.DRY_RUN === 'yes') {
    console.log('[deploy-gate] DRY_RUN=yes — skipping wrangler deploy.');
    process.exit(0);
  }
  const result = spawnSync(
    process.platform === 'win32' ? 'npx.cmd' : 'npx',
    ['--no-install', 'wrangler', 'deploy', '--config', wranglerConfig],
    { stdio: 'inherit', shell: process.platform === 'win32' },
  );
  process.exit(result.status ?? 1);
}
