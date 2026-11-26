import type { APIRoute } from 'astro';
import { getSiteRuntime } from '../lib/site-runtime.ts';
import { buildRobotsTxt } from '../lib/seo/index.ts';

export const GET: APIRoute = async () => {
  const { config } = await getSiteRuntime();
  return new Response(buildRobotsTxt(config), {
    headers: { 'content-type': 'text/plain; charset=utf-8' },
  });
};
