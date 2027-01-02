/**
 * Structured data (schema.org JSON-LD) builders. Pure functions, no Astro, so
 * they are unit-testable (seo.test.ts).
 *
 * Rules we hold to: only mark up what is visible on the site, and only facts in
 * docs/businessinfo.md. No address (it is a service-area business with no public
 * premises), no rating (no verified reviews), no founder, no price range.
 */
import type { NavItem, Phone } from './site';

export const BRAND = 'The Appliance Connection';

/** Public profiles of this business (Google Business Profile, then the directory listings). */
const GOOGLE_PROFILE = 'https://www.google.com/maps?cid=2076381878502802044';
const PROFILES = [
  GOOGLE_PROFILE,
  'https://www.homestars.com/profile/2779721-the-appliance-connection',
  'https://www.yellowpages.ca/bus/Ontario/Hampton/The-Appliance-Connection/5872539.html',
];

export const DESCRIPTION =
  'Appliance installation, gas piping and plumbing across Durham Region, Peterborough, Kawartha Lakes and Northumberland. Over 30 years of experience.';

const area = (name: string) => ({ '@type': 'AdministrativeArea', name: `${name}, Ontario` });

/** "Gas piping — The Appliance Connection" → "Gas piping". */
export const pageName = (title: string) => title.replace(/\s+[—|-]\s+The Appliance Connection$/, '');

const cleanPath = (path: string) => (path === '/' ? '/' : `${path.replace(/\/+$/, '')}/`);

/** Region hubs: each gets its own Service, limited to that area. */
const REGION_PAGES: Record<string, string> = {
  '/durham/': 'Durham Region',
  '/peterborough/': 'Peterborough',
  '/kawartha-lakes/': 'Kawartha Lakes',
  '/northumberland/': 'Northumberland County',
};

/** Service areas as published on the site (businessinfo.md → Where). */
const AREAS = ['Durham Region', 'Peterborough', 'Kawartha Lakes', 'Northumberland County'];

/** "19052596545" → "+19052596545" (E.164, what schema.org and Google expect). */
export const e164 = (tel: string) => `+${tel.replace(/\D/g, '')}`;

export type JsonLd = Record<string, unknown>;

/** The business + the website. Emitted on every page (BaseLayout); page nodes point at these @ids. */
export function businessJsonLd(origin: string, phones: Phone[], logoUrl: string, description?: string): JsonLd[] {
  return [
    {
      '@context': 'https://schema.org',
      '@type': 'HomeAndConstructionBusiness',
      '@id': `${origin}/#business`,
      name: BRAND,
      url: `${origin}/`,
      logo: logoUrl,
      image: logoUrl,
      ...(description && { description }),
      sameAs: PROFILES,
      hasMap: GOOGLE_PROFILE,
      telephone: phones[0] ? e164(phones[0].tel) : undefined,
      contactPoint: phones.map((p) => ({
        '@type': 'ContactPoint',
        contactType: 'customer service',
        telephone: e164(p.tel),
        areaServed: p.name,
        availableLanguage: 'en',
      })),
      areaServed: AREAS.map(area),
    },
    {
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      '@id': `${origin}/#website`,
      url: `${origin}/`,
      name: BRAND,
      publisher: { '@id': `${origin}/#business` },
      inLanguage: 'en-CA',
    },
  ];
}

const flatten = (items: NavItem[]): NavItem[] => items.flatMap((i) => [i, ...(i.children ? flatten(i.children) : [])]);

/**
 * Home › (Services ›) Page. Names come from the nav (what visitors see); a path
 * the nav doesn't list falls back to the page title without the brand suffix.
 * "Service Areas" is a dropdown label, not a page, so it is not a crumb.
 */
export function breadcrumbJsonLd(origin: string, path: string, title: string, nav: NavItem[]): JsonLd | undefined {
  const clean = cleanPath(path);
  if (clean === '/') return undefined;
  const labels = new Map(flatten(nav).map((i) => [i.href, i.label]));
  const trail: { name: string; href: string }[] = [{ name: 'Home', href: '/' }];
  if (clean.startsWith('/services/')) trail.push({ name: labels.get('/services/') ?? 'Services', href: '/services/' });
  trail.push({ name: labels.get(clean) ?? pageName(title), href: clean });
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: trail.map((t, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: t.name,
      item: `${origin}${t.href}`,
    })),
  };
}

/** A service page or a region hub as a schema.org Service from the business. */
export function serviceJsonLd(origin: string, path: string, name: string, description?: string): JsonLd | undefined {
  const clean = cleanPath(path);
  const region = REGION_PAGES[clean];
  if (!region && !/^\/services\/[^/]+\/$/.test(clean)) return undefined;
  return {
    '@context': 'https://schema.org',
    '@type': 'Service',
    '@id': `${origin}${clean}#service`,
    name: region ? `Appliance installation in ${region}` : name,
    ...(description && { description }),
    url: `${origin}${clean}`,
    provider: { '@id': `${origin}/#business` },
    areaServed: region ? area(region) : AREAS.map(area),
  };
}

/** The page itself, typed by what it is. The services index also lists the services it links to. */
export function webPageJsonLd(origin: string, path: string, title: string, description?: string, nav: NavItem[] = []): JsonLd {
  const clean = cleanPath(path);
  const url = `${origin}${clean}`;
  const type =
    clean === '/about/' ? 'AboutPage' : clean === '/contact/' ? 'ContactPage' : clean === '/services/' ? 'CollectionPage' : 'WebPage';
  const services = clean === '/services/' ? (flatten(nav).find((i) => i.href === '/services/')?.children ?? []) : [];
  return {
    '@context': 'https://schema.org',
    '@type': type,
    '@id': `${url}#webpage`,
    url,
    name: pageName(title),
    ...(description && { description }),
    isPartOf: { '@id': `${origin}/#website` },
    about: { '@id': `${origin}/#business` },
    inLanguage: 'en-CA',
    ...(services.length > 0 && {
      mainEntity: {
        '@type': 'ItemList',
        itemListElement: services.map((s, i) => ({
          '@type': 'ListItem',
          position: i + 1,
          name: s.label,
          url: `${origin}${s.href}`,
        })),
      },
    }),
  };
}

/** For an inline <script type="application/ld+json">: `<` escaped so content can never close the tag. */
export const ldString = (data: JsonLd | JsonLd[]) => JSON.stringify(data).replace(/</g, '\\u003c');
