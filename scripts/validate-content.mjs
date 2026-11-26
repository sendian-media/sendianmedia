import { loadSiteRuntime } from '../src/lib/site-runtime.ts';

const runtime = await loadSiteRuntime(process.env);
console.log(
  `Content governance OK (${runtime.config.mode}): ${runtime.projects.length} projects, ${runtime.articles.length} articles, ${runtime.routes.length} routes.`,
);
