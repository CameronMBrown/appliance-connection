import type { Faq, PageData, PageMatch, Testimonial } from './blocks/types';
import { pages as fixturePages } from '../fixtures/pages';
import seedTestimonials from '../../../cms/scripts/seed/testimonials.json';
import seedFaqs from '../../../cms/scripts/seed/faqs.json';
import { gqlQuery } from './graphql/client';
import { quoteText } from './testimonials';
import { EDITOR_BLOCKS, normaliseBlocks } from './graphql/blocks';
import {
  FOOTER_LINKS,
  LEGAL_LINKS,
  NAV,
  PHONES,
  SERVICE_ICONS,
  withIcons,
  type NavItem,
  type Phone,
  type RegionSlug,
} from './site';

/**
 * The content seam. With WPGRAPHQL_URL set (web/.env), every page, the menus
 * and the region phones come from WordPress. Without it, the typed fixtures
 * stand in, so the site still builds offline or without Local running.
 *
 * Routes and renderers don't care which source answered.
 *
 * URL scheme (mirrored in cms/mu-plugins/ac-core/headless.php):
 *   page          /  (front page)  ·  /{slug}
 *   ac_service    /services/{slug}
 *   ac_location   /{hub}  ·  /{hub}/{town}
 * Keys have no trailing slash ('/' for home).
 */

export interface SiteData {
  nav: NavItem[];
  footerLinks: NavItem[];
  legalLinks: NavItem[];
  phones: Record<RegionSlug, Phone>;
  /** Service path → icon URL (the Service's `ac_icon` meta in WP). */
  serviceIcons: Record<string, string>;
  /** Published testimonials (ac_testimonial CPT; the committed seed JSON offline). */
  testimonials: Testimonial[];
  /** Published FAQs (ac_faq CPT; the committed seed JSON offline). Drafts never get here. */
  faqs: Faq[];
}

const useWordPress = Boolean(import.meta.env.WPGRAPHQL_URL);

// ---------------------------------------------------------------------------
// WordPress
// ---------------------------------------------------------------------------

const SEO = 'title seoTitle seoDescription';

const ALL_CONTENT = /* GraphQL */ `
  query AllContent {
    pages(first: 100) {
      nodes { ${SEO} slug uri isFrontPage ${EDITOR_BLOCKS} }
    }
    services(first: 100, where: { orderby: { field: MENU_ORDER, order: ASC } }) {
      nodes { ${SEO} slug icon appliances { nodes { slug } } ${EDITOR_BLOCKS} }
    }
    testimonials(first: 200) {
      nodes {
        slug title content date town source sourceUrl reviewDate featured shortReview
        regions { nodes { slug } }
        appliances { nodes { slug } }
      }
    }
    faqs(first: 300) {
      nodes {
        slug title content priority faqGroup
        regions { nodes { slug } }
        faqTopics { nodes { slug } }
      }
    }
    locations(first: 100) {
      nodes {
        ${SEO} slug phone
        parent { node { slug } }
        regions { nodes { slug } }
        ${EDITOR_BLOCKS}
      }
    }
    primary: menuItems(first: 100, where: { location: PRIMARY }) { nodes { ...Item } }
    footer: menuItems(first: 100, where: { location: FOOTER }) { nodes { ...Item } }
    legal: menuItems(first: 100, where: { location: LEGAL }) { nodes { ...Item } }
  }
  fragment Item on MenuItem { id parentId label url order }
`;

interface WpNode {
  title: string;
  seoTitle?: string | null;
  seoDescription?: string | null;
  slug: string;
  editorBlocks: Parameters<typeof normaliseBlocks>[0];
}
interface WpMenuItem {
  id: string;
  parentId: string | null;
  label: string;
  url: string;
  order: number;
}
interface AllContent {
  pages: { nodes: (WpNode & { uri: string; isFrontPage: boolean })[] };
  services: { nodes: (WpNode & { icon?: string | null; appliances: { nodes: { slug: string }[] } })[] };
  testimonials: {
    nodes: {
      slug: string;
      title: string;
      content: string | null;
      date: string;
      town?: string | null;
      source?: string | null;
      sourceUrl?: string | null;
      reviewDate?: string | null;
      featured?: boolean | null;
      shortReview?: boolean | null;
      regions: { nodes: { slug: string }[] };
      appliances: { nodes: { slug: string }[] };
    }[];
  };
  faqs: {
    nodes: {
      slug: string;
      title: string;
      content: string | null;
      priority?: number | null;
      faqGroup?: string | null;
      regions: { nodes: { slug: string }[] };
      faqTopics: { nodes: { slug: string }[] };
    }[];
  };
  locations: {
    nodes: (WpNode & {
      phone?: string | null;
      parent?: { node: { slug: string } } | null;
      regions: { nodes: { slug: string }[] };
    })[];
  };
  primary: { nodes: WpMenuItem[] };
  footer: { nodes: WpMenuItem[] };
  legal: { nodes: WpMenuItem[] };
}

const SUFFIX = ' — The Appliance Connection';

const toPage = (n: WpNode, region?: RegionSlug, match?: PageMatch): PageData => ({
  title: n.seoTitle || `${n.title}${SUFFIX}`,
  description: n.seoDescription || undefined,
  region,
  match,
  blocks: normaliseBlocks(n.editorBlocks),
});

const isRegion = (slug?: string): slug is RegionSlug => slug === 'durham' || slug === 'peterborough';

/** Flat WP menu items (parentId links) → the nested NavItem tree the header takes. */
function toNav(items: WpMenuItem[]): NavItem[] {
  const sorted = [...items].sort((a, b) => a.order - b.order);
  const byId = new Map(sorted.map((i) => [i.id, { label: i.label, href: i.url } as NavItem]));
  const roots: NavItem[] = [];
  for (const i of sorted) {
    const node = byId.get(i.id)!;
    const parent = i.parentId ? byId.get(i.parentId) : undefined;
    if (parent) (parent.children ??= []).push(node);
    else roots.push(node);
  }
  // A parent whose url repeats one of its own children (Service Areas → /durham/,
  // with Durham Region under it) is only a grouping: the header label toggles the
  // dropdown instead of navigating to that first child.
  for (const r of roots) if (r.children?.some((c) => c.href === r.href)) r.toggleOnly = true;
  return roots;
}

/** "905.259.6545" → tel digits with country code, e.g. "19052596545". */
const telFor = (phone: string) => {
  const digits = phone.replace(/\D/g, '');
  return digits.length === 10 ? `1${digits}` : digits;
};

async function loadFromWordPress(): Promise<{ pages: Record<string, PageData>; site: SiteData }> {
  const data = await gqlQuery<AllContent>(ALL_CONTENT);
  const pages: Record<string, PageData> = {};

  for (const p of data.pages.nodes) {
    const path = p.isFrontPage ? '/' : p.uri.replace(/\/$/, '');
    pages[path] = toPage(p);
  }
  // A service with no icon set in WP keeps the bundled fallback.
  const serviceIcons: Record<string, string> = { ...SERVICE_ICONS };
  for (const s of data.services.nodes) {
    // A service matches testimonials through its shared ac_appliance terms.
    pages[`/services/${s.slug}`] = toPage(s, undefined, {
      appliances: s.appliances.nodes.map((a) => a.slug),
    });
    if (s.icon) serviceIcons[`/services/${s.slug}/`] = s.icon;
  }

  const phones: Record<RegionSlug, Phone> = { ...PHONES };
  for (const l of data.locations.nodes) {
    const hub = l.parent?.node.slug;
    // v1 scope: only the region hubs route (Durham, Peterborough). Sub-region
    // locations (towns) may still exist in WP for later use, but don't get a page yet.
    if (hub) continue;
    // The ac_region term is the source of truth; the hub slug is the fallback.
    const region = l.regions.nodes.map((r) => r.slug).find(isRegion) ?? l.slug;
    // Testimonials match on the hub's region term, so Kawartha Lakes / Northumberland
    // hubs match too even though they have no region phone.
    pages[`/${l.slug}`] = toPage(l, isRegion(region) ? region : undefined, { region, appliances: [] });
    // Region hubs carry the region's phone number (ac_phone meta).
    if (isRegion(l.slug) && l.phone) {
      phones[l.slug] = { ...PHONES[l.slug], phone: l.phone, tel: telFor(l.phone) };
    }
  }

  const site: SiteData = {
    nav: withIcons(data.primary.nodes.length ? toNav(data.primary.nodes) : NAV, serviceIcons),
    footerLinks: data.footer.nodes.length ? toNav(data.footer.nodes) : FOOTER_LINKS,
    legalLinks: data.legal.nodes.length ? toNav(data.legal.nodes) : LEGAL_LINKS,
    phones,
    serviceIcons,
    faqs: data.faqs.nodes.map((f) => ({
      slug: f.slug,
      question: f.title,
      // The editor stores the answer as paragraph blocks: render (and mark up) as plain text.
      answer: quoteText(f.content ?? ''),
      topics: f.faqTopics.nodes.map((t) => t.slug),
      regions: f.regions.nodes.map((r) => r.slug),
      priority: f.priority ?? 100,
      group: f.faqGroup || undefined,
    })),
    testimonials: data.testimonials.nodes.map((t) => ({
      slug: t.slug,
      author: t.title,
      // The editor stores the quote as a paragraph block: render as plain text.
      quote: quoteText(t.content ?? ''),
      town: t.town || undefined,
      source: t.source || undefined,
      sourceUrl: t.sourceUrl || undefined,
      date: t.reviewDate || t.date.slice(0, 10),
      featured: Boolean(t.featured),
      shortReview: Boolean(t.shortReview),
      regions: t.regions.nodes.map((r) => r.slug),
      appliances: t.appliances.nodes.map((a) => a.slug),
    })),
  };
  return { pages, site };
}

// ---------------------------------------------------------------------------
// Public API — one fetch per build, shared by every page (module-level cache).
// ---------------------------------------------------------------------------

let cache: Promise<{ pages: Record<string, PageData>; site: SiteData }> | undefined;

function load() {
  // `astro dev` renders on each request: skip the cache there so a WP edit
  // shows on refresh. `astro build` fetches once for all pages.
  if (import.meta.env.DEV) cache = undefined;
  cache ??= useWordPress
    ? loadFromWordPress()
    : Promise.resolve({
        pages: fixturePages,
        site: {
          nav: withIcons(NAV, SERVICE_ICONS),
          footerLinks: FOOTER_LINKS,
          legalLinks: LEGAL_LINKS,
          phones: PHONES,
          serviceIcons: SERVICE_ICONS,
          testimonials: seedTestimonials.testimonials as Testimonial[],
          faqs: seedFaqs.faqs
            .filter((f) => f.status === 'publish')
            .map(({ slug, question, answer, topics, regions, priority, group }) => ({
              slug,
              question,
              answer,
              topics,
              regions,
              priority,
              group: group || undefined,
            })),
        },
      });
  return cache;
}

export async function getPage(path: string): Promise<PageData | undefined> {
  return (await load()).pages[path];
}

/** Every routable path except '/', for the catch-all route's getStaticPaths. */
export async function getPaths(): Promise<string[]> {
  return Object.keys((await load()).pages).filter((p) => p !== '/');
}

export async function getSite(): Promise<SiteData> {
  return (await load()).site;
}
