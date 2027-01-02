import type { APIRoute } from 'astro';

// Generated so the Sitemap line always carries the real public origin (astro.config `site`).
// PUBLIC_NOINDEX=1 (staging) blocks everything; the layout adds a matching <meta robots>.
export const GET: APIRoute = ({ site }) => {
  const origin = (site ?? new URL('https://theapplianceconnection.ca')).origin;
  const body =
    import.meta.env.PUBLIC_NOINDEX === '1'
      ? 'User-agent: *\nDisallow: /\n'
      : `User-agent: *\nAllow: /\n\nSitemap: ${origin}/sitemap.xml\n`;
  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
