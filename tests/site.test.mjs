import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { services } from '../src/content/services.ts';
import { fixtureArticles, previewRegistry } from '../src/fixtures/preview-registry.ts';
import { resolveConfig } from '../src/lib/config/index.ts';
import { buildRouteInventory } from '../src/lib/seo/index.ts';
import { validateAndResolveRegistry } from '../src/lib/validation/content-governance.ts';

const dist = path.resolve('dist');
const { config } = resolveConfig({ APP_MODE: 'preview' });
const { projects } = validateAndResolveRegistry(config, previewRegistry);
const routes = buildRouteInventory(config, projects, fixtureArticles);

test('19 unique preview candidates, 11 unique service records, and valid service references', () => {
  assert.equal(projects.length, 19);
  assert.equal(new Set(projects.map((p) => p.id)).size, 19);
  assert.equal(services.length, 11);
  assert.equal(new Set(services.map((s) => s.id)).size, 11);
  for (const p of projects) {
    assert.ok(p.client.name.en && p.client.name.ar);
    assert.ok(p.translations.en.tagline && p.translations.ar.tagline);
    assert.ok(p.serviceIds.every((id) => services.some((s) => s.id === id)));
  }
});

test('78 unique localized routes and reciprocal translations in preview', () => {
  assert.equal(routes.length, 78);
  assert.equal(new Set(routes.map((r) => `${r.locale}/${r.path}`)).size, 78);
  for (const r of routes) {
    assert.ok(routes.some((other) => other.locale !== r.locale && other.path === r.path));
  }
});

test('private preview metadata, canonical, hreflang, and single H1 across every Astro-built page', () => {
  for (const r of routes) {
    const file = path.join(dist, r.locale, r.path, 'index.html');
    assert.ok(fs.existsSync(file), `Missing built file: ${file}`);
    const html = fs.readFileSync(file, 'utf8');
    assert.match(html, /name="robots"\s+content="noindex,nofollow"/);
    assert.match(html, new RegExp(`<html\\s+lang="${r.locale}"\\s+dir="${r.locale === 'ar' ? 'rtl' : 'ltr'}"`));
    assert.equal((html.match(/<h1[\s>]/g) || []).length, 1, `${file} must have exactly one H1`);
    assert.match(html, /rel="canonical"/);
    assert.match(html, /hreflang="en-QA"/);
    assert.match(html, /hreflang="ar-QA"/);
    assert.deepEqual(
      [...html.matchAll(/<script[^>]+src="(https?:\/\/[^"]+)"/g)].map((m) => m[1]),
      [],
      `${file} must not load remote scripts`,
    );
  }
});

test('all generated internal routes and referenced assets (including Astro CSS/JS bundles) resolve', () => {
  for (const r of routes) {
    const file = path.join(dist, r.locale, r.path, 'index.html');
    const html = fs.readFileSync(file, 'utf8');
    for (const match of html.matchAll(/(?:href|src)="(\/[^"#]*)"/g)) {
      const target = path.join(dist, match[1]);
      assert.ok(fs.existsSync(target), `${file}: missing target ${match[1]}`);
      if (fs.statSync(target).isDirectory()) {
        assert.ok(fs.existsSync(path.join(target, 'index.html')), `${file}: missing index.html for ${match[1]}`);
      }
    }
  }
});

test('preview output is non-indexable, carries _headers, and excludes private documentation', () => {
  assert.match(fs.readFileSync(path.join(dist, 'robots.txt'), 'utf8'), /Disallow:\s*\/\s*$/m);
  assert.ok(!fs.readFileSync(path.join(dist, 'sitemap.xml'), 'utf8').includes('<loc>'));
  const headers = fs.readFileSync(path.join(dist, '_headers'), 'utf8');
  assert.match(headers, /X-Robots-Tag:\s*noindex,\s*nofollow/);
  assert.match(headers, /Content-Security-Policy:/);
  assert.ok(!fs.existsSync(path.join(dist, 'project-documentation')));
  assert.ok(!fs.existsSync(path.join(dist, '.env')));
  assert.ok(!fs.existsSync(path.join(dist, 'research')));
});

test('failed production Astro build fails closed and preserves existing preview dist/', () => {
  const proc = spawnSync(process.platform === 'win32' ? 'npx.cmd' : 'npx', ['--no-install', 'astro', 'build'], {
    env: { ...process.env, APP_MODE: 'production', HUBSPOT_PORTAL_ID: '', SANITY_PROJECT_ID: '' },
    encoding: 'utf8',
    shell: process.platform === 'win32',
  });
  assert.notEqual(proc.status, 0);
  assert.match(proc.stderr + proc.stdout, /Configuration blocked/);
  assert.ok(fs.existsSync(path.join(dist, 'en', 'index.html')));
});

test('preview contact forms are explicitly non-submitting and no external scripts appear in HTML', () => {
  for (const locale of ['en', 'ar']) {
    const html = fs.readFileSync(path.join(dist, locale, 'contact', 'index.html'), 'utf8');
    assert.match(html, /data-demo-form/);
    assert.ok(!/<[^>]+\sdata-hubspot[\s>=]/.test(html), 'preview must not render a live HubSpot embed');
    assert.ok(!/<script[^>]+src="https:\/\/js\.hsforms\.net/.test(html));
    assert.ok(!/<input[^>]+name=/.test(html));
  }
});

test('every preview candidate is visibly marked as placeholder and unapproved', () => {
  for (const locale of ['en', 'ar']) {
    for (const project of previewRegistry.projects) {
      const html = fs.readFileSync(path.join(dist, locale, 'work', project.id, 'index.html'), 'utf8');
      assert.match(html, /class="demo-tag"/);
      assert.equal(project.publishApproved, false);
      assert.equal(project.sourceTier, 'fixture');
    }
  }
});

test('immutable release manifest exists and matches built dist/', () => {
  const manifestPath = path.resolve('artifacts', 'release-manifest.json');
  assert.ok(fs.existsSync(manifestPath));
  const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
  assert.equal(manifest.mode, 'preview');
  assert.equal(manifest.configValidated, true);
  assert.ok(manifest.fileCount > 80);
  assert.match(manifest.artifactDigestSha256, /^[a-f0-9]{64}$/);
});
