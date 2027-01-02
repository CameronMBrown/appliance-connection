/**
 * Deployment-independent URLs.
 *
 * WordPress stores media as absolute URLs on whatever host it ran on when the
 * file was uploaded (today: Local, http://localhost:10018). Copy that database
 * to a server and every image still points at the old host. Instead of trusting
 * stored URLs, Astro rewrites anything under /wp-content/ to ONE configured
 * media origin, so no environment's host name ever reaches the built HTML.
 *
 * The fixtures and seed JSON store these paths relative ("/wp-content/uploads/…"),
 * which also works untouched inside the WP editor (same origin as the media).
 */

export function originOf(url: string | undefined): string {
  if (!url) return '';
  try {
    return new URL(url).origin;
  } catch {
    return '';
  }
}

/**
 * Where /wp-content/ files are served from, no trailing slash. PUBLIC_MEDIA_URL
 * wins; otherwise the WordPress origin behind WPGRAPHQL_URL.
 */
export function mediaOrigin(env: Record<string, string | undefined> = import.meta.env): string {
  const explicit = env.PUBLIC_MEDIA_URL?.trim();
  if (explicit) return explicit.replace(/\/+$/, '');
  return originOf(env.WPGRAPHQL_URL);
}

const WP_CONTENT = /(?:https?:)?(?:\/\/[^\s"',()]+?)?(\/wp-content\/)/g;

export function rewriteMediaString(value: string, origin: string): string {
  if (!value.includes('/wp-content/')) return value;
  return value.replace(WP_CONTENT, (_m, path: string) => `${origin}${path}`);
}

export function rewriteMediaUrls<T>(value: T, origin: string): T {
  if (typeof value === 'string') return rewriteMediaString(value, origin) as T;
  if (Array.isArray(value)) return value.map((v) => rewriteMediaUrls(v, origin)) as T;
  if (value && typeof value === 'object') {
    return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, rewriteMediaUrls(v, origin)])) as T;
  }
  return value;
}

export const LOCAL_HOST_PATTERN =
  /\b(?:localhost|127\.0\.0\.1|0\.0\.0\.0)(?::\d+)?|\/\/[\w.-]+\.(?:local|localhost|test)\b(?::\d+)?/i;

export const isLocalUrl = (url: string | undefined): boolean => Boolean(url && LOCAL_HOST_PATTERN.test(url));

export function formEndpoint(env: Record<string, string | undefined> = import.meta.env): string {
  const explicit = env.PUBLIC_FORM_ENDPOINT?.trim();
  if (explicit) return explicit;
  const wp = originOf(env.WPGRAPHQL_URL);
  return wp ? `${wp}/wp-json/ac/v1/quote` : '';
}
