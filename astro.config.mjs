import { execSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'astro/config';
import { resolveConfig } from './src/lib/config/index.ts';
import { getSiteRuntime } from './src/lib/site-runtime.ts';
import { buildHeadersFileContent, scanBuiltArtifact } from './src/lib/validation/artifact-scan.ts';
import { buildReleaseManifest, sha256Buffer } from './src/lib/validation/release-manifest.ts';

function readGitSha() {
  try {
    return execSync('git rev-parse HEAD', { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
  } catch {
    return '0000000000000000000000000000000000000000';
  }
}

/** @returns {import('astro').AstroIntegration} */
function sendianIntegrityIntegration() {
  return {
    name: 'sendian-release-integrity',
    hooks: {
      'astro:build:start': async () => {
        // Fail closed before build proceeds if configuration or content governance fails.
        await getSiteRuntime();
      },
      'astro:build:done': async ({ dir }) => {
        const distDir = fileURLToPath(dir);
        const { config } = resolveConfig();
        const runtime = await getSiteRuntime();

        const enableHsts = process.env.ENABLE_HSTS === 'true' && config.mode === 'production';
        fs.writeFileSync(path.join(distDir, '_headers'), buildHeadersFileContent(config, enableHsts), 'utf8');

        const scan = scanBuiltArtifact(distDir, config.mode);
        if (scan.violations.length > 0) {
          throw new Error(`Artifact safety scan failed (${config.mode}):\n - ${scan.violations.join('\n - ')}`);
        }

        const contentRevision = sha256Buffer(
          JSON.stringify({
            projectIds: runtime.projects.map((p) => p.id),
            articleKeys: runtime.articles.map((a) => `${a.locale}/${a.slug}/${a.date}`),
            legalStatus: `${runtime.legal.sourceTier}:${runtime.legal.status}:${runtime.legal.approved}`,
          }),
        ).slice(0, 16);

        const manifest = buildReleaseManifest({
          distDir,
          commitSha: readGitSha(),
          mode: config.mode,
          site: config.site,
          contentRevision,
          lockfilePath: path.resolve('package-lock.json'),
          configValidated: true,
        });

        const artifactsDir = path.resolve('artifacts');
        fs.mkdirSync(artifactsDir, { recursive: true });
        fs.writeFileSync(
          path.join(artifactsDir, 'release-manifest.json'),
          JSON.stringify(manifest, null, 2) + '\n',
          'utf8',
        );

        console.log(
          `[sendian-integrity] Verified ${runtime.routes.length} localized routes (${config.mode}), scanned ${scan.scannedFiles} files, manifest ${manifest.buildId}.`,
        );
      },
    },
  };
}

export default defineConfig({
  site: (process.env.SITE_URL || 'https://sendianmedia.com').replace(/\/+$/, ''),
  output: 'static',
  trailingSlash: 'always',
  outDir: './dist',
  build: {
    format: 'directory',
    inlineStylesheets: 'never',
  },
  integrations: [sendianIntegrityIntegration()],
});
