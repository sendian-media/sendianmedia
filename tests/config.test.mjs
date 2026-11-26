import assert from 'node:assert/strict';
import test from 'node:test';
import { resolveConfig } from '../src/lib/config/index.ts';

function validProductionEnv() {
  return {
    APP_MODE: 'production',
    SITE_URL: 'https://sendianmedia.com',
    LEGAL_NAME: 'Sendian Media W.L.L.',
    PRIVACY_APPROVED: 'true',
    CONTENT_APPROVED: 'true',
    BRAND_APPROVED: 'true',
    PRODUCTION_AUTHORIZED: 'true',
    CONTACT_EMAIL: 'hello@sendianmedia.com',
    CONTACT_PHONE: '+97444001122',
    SANITY_PROJECT_ID: 'zp7mbokg',
    SANITY_DATASET: 'production',
    SANITY_API_VERSION: '2025-02-19',
    SANITY_READ_TOKEN: 'sk_live_secret_do_not_expose',
    HUBSPOT_PORTAL_ID: '48291042',
    HUBSPOT_REGION: 'eu1',
    HUBSPOT_FORM_EDITOR: 'modern',
    HUBSPOT_FORM_ID_EN: 'df93f0c1-2919-44ef-9446-6a29f9a7f7ff',
    HUBSPOT_FORM_ID_AR: '8a14c2e9-55b0-4c9a-8a3f-112233445566',
    GA4_ENABLED: 'true',
    GA4_MEASUREMENT_ID: 'G-9K2M4P8Q1R',
  };
}

test('accepts all four explicit environment modes with valid settings', () => {
  for (const mode of ['development', 'preview', 'staging']) {
    const { config } = resolveConfig({ APP_MODE: mode });
    assert.equal(config.mode, mode);
  }
  const { config, secrets } = resolveConfig(validProductionEnv());
  assert.equal(config.mode, 'production');
  assert.equal(config.sanity.hasReadToken, true);
  assert.equal('sanityReadToken' in config, false);
  assert.equal(secrets.sanityReadToken, 'sk_live_secret_do_not_expose');
});

test('rejects unknown APP_MODE', () => {
  assert.throws(() => resolveConfig({ APP_MODE: 'canary' }), /Configuration blocked/);
});

test('rejects invalid production SITE_URL values', () => {
  for (const badSite of [
    'http://sendianmedia.com',
    'https://localhost',
    'https://sendian.workers.dev',
    'https://staging.sendianmedia.com',
    'https://example.com',
    'https://sendianmedia.com/en',
  ]) {
    assert.throws(
      () => resolveConfig({ ...validProductionEnv(), SITE_URL: badSite }),
      /SITE_URL/,
      `Expected rejection for ${badSite}`,
    );
  }
});

test('rejects invalid HubSpot region, portal ID, and malformed/duplicate form UUIDs', () => {
  assert.throws(() => resolveConfig({ ...validProductionEnv(), HUBSPOT_REGION: 'mars-1' }), /region/);
  for (const badPortal of ['123', '11111111', '012345', 'abcde']) {
    assert.throws(() => resolveConfig({ ...validProductionEnv(), HUBSPOT_PORTAL_ID: badPortal }), /HUBSPOT_PORTAL_ID/);
  }
  for (const badForm of [
    'not-a-uuid',
    '00000000-0000-0000-0000-000000000000',
    '11111111-1111-1111-1111-111111111111',
  ]) {
    assert.throws(() => resolveConfig({ ...validProductionEnv(), HUBSPOT_FORM_ID_EN: badForm }), /HUBSPOT_FORM_ID_EN/);
  }
  assert.throws(
    () =>
      resolveConfig({
        ...validProductionEnv(),
        HUBSPOT_FORM_ID_AR: validProductionEnv().HUBSPOT_FORM_ID_EN,
      }),
    /distinct localized forms/,
  );
});

test('supports all official HubSpot regions including ap1 and na2', () => {
  for (const region of ['na1', 'na2', 'eu1', 'ap1']) {
    const { config } = resolveConfig({ ...validProductionEnv(), HUBSPOT_REGION: region });
    assert.equal(config.hubspot.region, region);
  }
});

test('rejects invalid GA4 measurement IDs and allows explicitly disabled GA4', () => {
  for (const badGa of ['UA-12345-1', 'G-XXXXXXXXXX', 'G-00000000', 'G-TEST1234', 'invalid-ga']) {
    assert.throws(() => resolveConfig({ ...validProductionEnv(), GA4_MEASUREMENT_ID: badGa }), /GA4_MEASUREMENT_ID/);
  }
  const { config } = resolveConfig({
    ...validProductionEnv(),
    GA4_ENABLED: 'false',
    GA4_MEASUREMENT_ID: '',
  });
  assert.equal(config.analytics.ga4Enabled, false);
});

test('rejects invalid Sanity project ID, dataset, and calendar date API version', () => {
  for (const badProject of ['bad!', 'test', 'demo12', 'abc']) {
    assert.throws(() => resolveConfig({ ...validProductionEnv(), SANITY_PROJECT_ID: badProject }), /SANITY_PROJECT_ID/);
  }
  for (const badDataset of ['_invalid', 'invalid-', 'staging', 'test', 'BadCase']) {
    assert.throws(
      () => resolveConfig({ ...validProductionEnv(), SANITY_DATASET: badDataset }),
      /SANITY_DATASET|dataset/i,
    );
  }
  for (const badDate of ['2025-02-30', '2020-01-01', 'v2025-02-19', 'latest']) {
    assert.throws(() => resolveConfig({ ...validProductionEnv(), SANITY_API_VERSION: badDate }), /SANITY_API_VERSION/);
  }
});

test('rejects placeholder contact/legal fields, missing approvals, and preview flags in production', () => {
  assert.throws(() => resolveConfig({ ...validProductionEnv(), CONTACT_EMAIL: 'test@example.com' }), /CONTACT_EMAIL/);
  assert.throws(() => resolveConfig({ ...validProductionEnv(), CONTACT_PHONE: '+97400000000' }), /CONTACT_PHONE/);
  assert.throws(() => resolveConfig({ ...validProductionEnv(), LEGAL_NAME: 'Placeholder Company' }), /LEGAL_NAME/);
  for (const flag of ['PRIVACY_APPROVED', 'CONTENT_APPROVED', 'BRAND_APPROVED', 'PRODUCTION_AUTHORIZED']) {
    assert.throws(() => resolveConfig({ ...validProductionEnv(), [flag]: 'false' }), new RegExp(flag));
  }
  assert.throws(() => resolveConfig({ ...validProductionEnv(), ALLOW_PREVIEW_FIXTURES: 'true' }), /Preview fixtures/);
  assert.throws(() => resolveConfig({ ...validProductionEnv(), USE_MOCK_CONTACT_FORM: 'true' }), /Mock contact form/);
});
