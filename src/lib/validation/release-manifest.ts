import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import type { AppMode } from '../../schemas/config.ts';

export interface ManifestFileEntry {
  path: string;
  sha256: string;
  bytes: number;
}

export interface ReleaseManifest {
  schemaVersion: 1;
  buildId: string;
  commitSha: string;
  mode: AppMode;
  site: string;
  builtAt: string;
  contentRevision: string;
  lockfileSha256: string;
  configValidated: boolean;
  artifactDigestSha256: string;
  fileCount: number;
  files: ManifestFileEntry[];
}

export function sha256Buffer(data: Buffer | string): string {
  return crypto.createHash('sha256').update(data).digest('hex');
}

export function sha256File(filePath: string): string {
  return sha256Buffer(fs.readFileSync(filePath));
}

function collectSortedFiles(dir: string): string[] {
  const out: string[] = [];
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      out.push(...collectSortedFiles(full));
    } else if (entry.isFile()) {
      out.push(full);
    }
  }
  return out.sort((a, b) => a.localeCompare(b));
}

export function computeDirectoryEntries(distDir: string): {
  files: ManifestFileEntry[];
  aggregateDigest: string;
} {
  const absDist = path.resolve(distDir);
  const absFiles = collectSortedFiles(absDist);
  const files: ManifestFileEntry[] = absFiles.map((absFile) => {
    const rel = path.relative(absDist, absFile).replace(/\\/g, '/');
    const bytes = fs.statSync(absFile).size;
    return {
      path: rel,
      sha256: sha256File(absFile),
      bytes,
    };
  });
  const aggregateInput = files.map((f) => `${f.sha256}  ${f.path}  ${f.bytes}`).join('\n');
  return {
    files,
    aggregateDigest: sha256Buffer(aggregateInput),
  };
}

export function buildReleaseManifest(params: {
  distDir: string;
  commitSha: string;
  mode: AppMode;
  site: string;
  contentRevision: string;
  lockfilePath: string;
  configValidated: boolean;
  buildId?: string;
}): ReleaseManifest {
  const lockfileSha256 = fs.existsSync(params.lockfilePath) ? sha256File(params.lockfilePath) : 'MISSING_LOCKFILE';
  const { files, aggregateDigest } = computeDirectoryEntries(params.distDir);
  const builtAt = new Date().toISOString();
  const buildId = params.buildId ?? `${params.mode}-${params.commitSha.slice(0, 8)}-${aggregateDigest.slice(0, 12)}`;

  return {
    schemaVersion: 1,
    buildId,
    commitSha: params.commitSha,
    mode: params.mode,
    site: params.site,
    builtAt,
    contentRevision: params.contentRevision,
    lockfileSha256,
    configValidated: params.configValidated,
    artifactDigestSha256: aggregateDigest,
    fileCount: files.length,
    files,
  };
}

export function verifyReleaseManifest(params: {
  manifest: ReleaseManifest;
  distDir: string;
  expectedCommitSha: string;
  expectedMode: AppMode;
  expectedLockfilePath: string;
  maxAgeMs?: number;
}): { ok: boolean; errors: string[] } {
  const errors: string[] = [];
  const { manifest } = params;

  if (manifest.schemaVersion !== 1) {
    errors.push(`Unsupported manifest schemaVersion: ${String(manifest.schemaVersion)}`);
  }
  if (!manifest.configValidated) {
    errors.push('Manifest indicates configuration was not validated');
  }
  if (manifest.mode !== params.expectedMode) {
    errors.push(`Manifest mode "${manifest.mode}" does not match target mode "${params.expectedMode}"`);
  }
  if (manifest.commitSha !== params.expectedCommitSha) {
    errors.push(`Stale or mismatched commit SHA: manifest=${manifest.commitSha}, head=${params.expectedCommitSha}`);
  }
  if (!fs.existsSync(params.expectedLockfilePath)) {
    errors.push(`Missing lockfile at ${params.expectedLockfilePath}`);
  } else {
    const currentLockSha = sha256File(params.expectedLockfilePath);
    if (manifest.lockfileSha256 !== currentLockSha) {
      errors.push('Dependency lockfile hash changed since build');
    }
  }

  if (params.maxAgeMs !== undefined) {
    const builtMs = Date.parse(manifest.builtAt);
    if (!Number.isFinite(builtMs) || Date.now() - builtMs > params.maxAgeMs) {
      errors.push('Artifact manifest is stale or has invalid timestamp');
    }
  }

  const { files, aggregateDigest } = computeDirectoryEntries(params.distDir);
  if (files.length !== manifest.fileCount) {
    errors.push(`Artifact file count mismatch: manifest=${manifest.fileCount}, actual=${files.length}`);
  }
  if (aggregateDigest !== manifest.artifactDigestSha256) {
    errors.push('Artifact checksum mismatch: dist/ was modified after build');
  }

  return { ok: errors.length === 0, errors };
}
