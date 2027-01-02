import type { APIRoute } from 'astro';
import { getPaths } from '../lib/content';

// Every routable page (WordPress or fixtures), same list the catch-all route builds.
// No <lastmod>: WordPress's modified date isn't in the GraphQL query, and a made-up date is worse than none.
export const GET: APIRoute = async ({ site }) => {
  const origin = (site ?? new URL('https://theapplianceconnection.ca')).origin;
  const paths = ['/', ...(await getPaths()).map((p) => `${p}/`)].sort();
  const body =
    '<?xml version="1.0" encoding="UTF-8"?>\n' +
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
    paths.map((p) => `  <url><loc>${origin}${p}</loc></url>`).join('\n') +
    '\n</urlset>\n';
  return new Response(body, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
};
