import type { APIRoute } from 'astro';
import { getSiteRuntime } from '../lib/site-runtime.ts';
import { buildSitemapXml } from '../lib/seo/index.ts';

export const GET: APIRoute = async () => {
  const { config, routes } = await getSiteRuntime();
  return new Response(buildSitemapXml(config, routes), {
    headers: { 'content-type': 'application/xml; charset=utf-8' },
  });
};
