#!/usr/bin/env node
/**
 * Pre-flight checks on a BUILT site (web/dist). Run after a production build:
 *
 *   npm run preflight                 # builds, then checks
 *   node web/scripts/preflight.mjs [dist-dir] [--allow-local]
 *
 * Exits 1 on any ERROR (do not deploy), 0 otherwise. WARNs are judgement calls.
 * --allow-local downgrades "localhost leaked into the build" to a WARN, so you can
 * run the SEO and content checks against a local build.
 *
 * What it proves, from the output alone (nothing here reads WordPress):
 *   - no local host (localhost, 127.0.0.1, *.local, *.test, ports) anywhere in the HTML/JS/CSS/XML
 *   - every page: title, unique description, canonical on the real origin, one h1, OG tags, valid JSON-LD
 *   - every internal link, image and script resolves to a file in the build
 *   - sitemap.xml lists every page; robots.txt is open and points at the sitemap
 *   - the contact form posts to a real https endpoint
 *   - no unfinished copy (placeholder / lorem / TODO / "to follow")
 */
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const args = process.argv.slice(2);
const allowLocal = args.includes('--allow-local');
const dist = resolve(args.find((a) => !a.startsWith('--')) ?? fileURLToPath(new URL('../dist', import.meta.url)));
const PRODUCTION_ORIGIN = process.env.SITE_URL || 'https://theapplianceconnection.ca';

const LOCAL = /\b(?:localhost|127\.0\.0\.1|0\.0\.0\.0)(?::\d+)?|\/\/[\w.-]+\.(?:local|localhost|test)\b(?::\d+)?/i;
const UNFINISHED = /\b(?:placeholder|lorem ipsum|todo|tbd|to follow|coming soon|photo not yet supplied)\b/i;

const findings = [];
const add = (level, where, msg) => findings.push({ level, where, msg });
const err = (w, m) => add('ERROR', w, m);
const warn = (w, m) => add('WARN', w, m);

if (!existsSync(dist)) {
  console.error(`No build at ${dist}. Run: npm run build`);
  process.exit(1);
}

const walk = (dir) =>
  readdirSync(dir).flatMap((f) => {
    const p = join(dir, f);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });
const files = walk(dist);
const rel = (p) => '/' + relative(dist, p).split('\\').join('/');
const pages = files.filter((f) => f.endsWith('.html')).filter((f) => !f.endsWith('/404.html'));
const text = (f) => readFileSync(f, 'utf8');

for (const f of files.filter((f) => /\.(html|js|css|xml|txt|json|svg)$/.test(f))) {
  const m = text(f).match(new RegExp(LOCAL.source, 'gi'));
  if (m) {
    const hosts = [...new Set(m)].slice(0, 3).join(', ');
    (allowLocal ? warn : err)(rel(f), `${m.length}× local host in build (${hosts}). Set WPGRAPHQL_URL / PUBLIC_MEDIA_URL / PUBLIC_FORM_ENDPOINT to production.`);
  }
}

const seen = { title: new Map(), description: new Map() };
const meta = (html, re) => html.match(re)?.[1]?.replace(/&#38;/g, '&').replace(/&amp;/g, '&');
const resolvesLocally = (url, from) => {
  const clean = url.split('#')[0].split('?')[0];
  if (!clean) return true;
  const base = clean.startsWith('/') ? join(dist, clean) : join(from, '..', clean);
  return existsSync(base) && statSync(base).isFile() ? true : existsSync(join(base, 'index.html'));
};

for (const f of pages) {
  const where = rel(f);
  const html = text(f);
  const title = meta(html, /<title>([^<]*)<\/title>/);
  const desc = meta(html, /<meta name="description" content="([^"]*)"/);
  const canonical = meta(html, /<link rel="canonical" href="([^"]*)"/);

  if (!title) err(where, 'no <title>');
  else {
    if (title.length > 70) warn(where, `title is ${title.length} chars (Google cuts ~60): "${title}"`);
    (seen.title.get(title) ?? seen.title.set(title, []).get(title)).push(where);
  }
  if (!desc) err(where, 'no meta description');
  else {
    if (desc.length < 70 || desc.length > 170) warn(where, `description is ${desc.length} chars (aim 70–160)`);
    (seen.description.get(desc) ?? seen.description.set(desc, []).get(desc)).push(where);
  }

  const wantCanonical = new URL(where.replace(/index\.html$/, ''), PRODUCTION_ORIGIN).href;
  if (!canonical) err(where, 'no canonical link');
  else if (canonical !== wantCanonical) err(where, `canonical ${canonical} ≠ ${wantCanonical}`);

  const robots = meta(html, /<meta name="robots" content="([^"]*)"/);
  if (!robots) warn(where, 'no meta robots');
  else if (/noindex/.test(robots)) (process.env.PUBLIC_NOINDEX === '1' ? warn : err)(where, `meta robots is "${robots}"`);

  const h1 = (html.match(/<h1[\s>]/g) ?? []).length;
  if (h1 !== 1) err(where, `${h1} <h1> elements (want exactly 1)`);
  if (!/<html[^>]*\slang="/.test(html)) err(where, '<html> has no lang');
  if (!/<meta name="viewport"/.test(html)) err(where, 'no viewport meta');
  for (const p of ['og:title', 'og:description', 'og:image', 'og:url']) {
    if (!new RegExp(`<meta property="${p}"`).test(html)) err(where, `missing ${p}`);
  }

  for (const [, json] of html.matchAll(/<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)) {
    try {
      JSON.parse(json);
    } catch (e) {
      err(where, `invalid JSON-LD: ${e.message}`);
    }
  }
  if (where === '/index.html' && !/HomeAndConstructionBusiness/.test(html)) err(where, 'home page has no LocalBusiness JSON-LD');

  const noAlt = (html.match(/<img\b(?![^>]*\balt\b)[^>]*>/g) ?? []).length;
  if (noAlt) err(where, `${noAlt} <img> with no alt attribute`);

  const refs = new Set([...html.matchAll(/\b(?:href|src)="(\/[^"/][^"]*|\/)"/g)].map((m) => m[1]));
  for (const ref of refs) if (!resolvesLocally(ref, f)) err(where, `broken internal reference ${ref}`);
  for (const [, ss] of html.matchAll(/\bsrcset="([^"]*)"/g)) {
    for (const part of ss.split(',')) {
      const u = part.trim().split(/\s+/)[0];
      if (u.startsWith('/') && !u.startsWith('//') && !resolvesLocally(u, f)) err(where, `broken srcset entry ${u}`);
    }
  }
  const insecure = [...html.matchAll(/\b(?:src|href|action)="(http:\/\/[^"]+)"/g)].map((m) => m[1]).filter((u) => !LOCAL.test(u));
  if (insecure.length) err(where, `${insecure.length} http:// (not https) reference, e.g. ${insecure[0]}`);

  const visible = html.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, ' ').replace(/<[^>]+>/g, ' ');
  const un = visible.match(UNFINISHED);
  if (un) err(where, `unfinished copy: "${un[0]}"`);
}

for (const [kind, map] of Object.entries(seen)) {
  for (const [value, where] of map) if (where.length > 1) err(where.join(', '), `duplicate ${kind}: "${value.slice(0, 80)}"`);
}

const sitemapFile = join(dist, 'sitemap.xml');
if (!existsSync(sitemapFile)) err('/sitemap.xml', 'missing');
else {
  const locs = new Set([...text(sitemapFile).matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]));
  for (const f of pages) {
    const url = new URL(rel(f).replace(/index\.html$/, ''), PRODUCTION_ORIGIN).href;
    if (!locs.has(url)) err('/sitemap.xml', `does not list ${url}`);
  }
  for (const l of locs) if (!l.startsWith(PRODUCTION_ORIGIN)) err('/sitemap.xml', `${l} is not on ${PRODUCTION_ORIGIN}`);
}
const robotsFile = join(dist, 'robots.txt');
if (!existsSync(robotsFile)) err('/robots.txt', 'missing');
else {
  const r = text(robotsFile);
  if (/^Disallow:\s*\/\s*$/m.test(r)) (process.env.PUBLIC_NOINDEX === '1' ? warn : err)('/robots.txt', 'blocks the whole site');
  if (!/^Sitemap:\s*https:\/\//m.test(r) && process.env.PUBLIC_NOINDEX !== '1') err('/robots.txt', 'no https Sitemap line');
}
if (!existsSync(join(dist, '404.html'))) err('/404.html', 'missing');

const contact = join(dist, 'contact/index.html');
if (existsSync(contact)) {
  const html = text(contact);
  const ep = html.match(/endpoint&quot;:\[0,&quot;([^&]*)&quot;\]|"endpoint":\[0,"([^"]*)"\]/);
  const url = ep?.[1] ?? ep?.[2];
  if (!url) err('/contact/', 'form island has no endpoint (set WPGRAPHQL_URL or PUBLIC_FORM_ENDPOINT at build)');
  else if (!url.startsWith('https://')) (allowLocal ? warn : err)('/contact/', `form endpoint is not https: ${url}`);
} else err('/contact/', 'page missing');

const oldList = fileURLToPath(new URL('../../docs/old-site-urls.txt', import.meta.url));
const htaccessFile = fileURLToPath(new URL('../public/.htaccess', import.meta.url));
if (existsSync(oldList)) {
  const rules = existsSync(htaccessFile)
    ? [...text(htaccessFile).matchAll(/^RewriteRule\s+(\S+)\s+\S+\s+\[[^\]]*R=301/gm)].map((m) => new RegExp(m[1]))
    : [];
  for (const line of text(oldList).split('\n')) {
    const path = line.trim();
    if (!path || path.startsWith('#')) continue;
    // Per-directory rules match the path without its leading slash.
    const redirected = path !== '/' && rules.some((r) => r.source !== '^(.*)$' && r.test(path.slice(1)));
    if (!resolvesLocally(path, join(dist, 'x')) && !redirected) err(path, 'old-site URL has no page and no 301 in web/public/.htaccess');
    if (redirected && resolvesLocally(path, join(dist, 'x'))) warn(path, 'has a redirect AND a page; the redirect hides the page');
  }
}

const order = { ERROR: 0, WARN: 1 };
findings.sort((a, b) => order[a.level] - order[b.level] || a.where.localeCompare(b.where));
for (const f of findings) console.log(`${f.level.padEnd(5)} ${f.where}  ${f.msg}`);
const errors = findings.filter((f) => f.level === 'ERROR').length;
console.log(`\n${pages.length} pages checked. ${errors} error(s), ${findings.length - errors} warning(s).`);
process.exit(errors ? 1 : 0);
