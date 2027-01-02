import type { Faq, PageData, PageMatch, Testimonial } from './blocks/types';
import { pages as fixturePages } from '../fixtures/pages';
import seedTestimonials from '../../../cms/scripts/seed/testimonials.json';
import seedFaqs from '../../../cms/scripts/seed/faqs.json';
import { gqlQuery } from './graphql/client';
import { quoteText } from './testimonials';
import { mediaOrigin, rewriteMediaUrls } from './urls';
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
  serviceIcons: Record<string, string>;
  testimonials: Testimonial[];
  faqs: Faq[];
}

const useWordPress = Boolean(import.meta.env.WPGRAPHQL_URL);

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
  for (const r of roots) if (r.children?.some((c) => c.href === r.href)) r.toggleOnly = true;
  return roots;
}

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
  const serviceIcons: Record<string, string> = { ...SERVICE_ICONS };
  for (const s of data.services.nodes) {
    pages[`/services/${s.slug}`] = toPage(s, undefined, {
      appliances: s.appliances.nodes.map((a) => a.slug),
    });
    if (s.icon) serviceIcons[`/services/${s.slug}/`] = s.icon;
  }

  const phones: Record<RegionSlug, Phone> = { ...PHONES };
  for (const l of data.locations.nodes) {
    const hub = l.parent?.node.slug;
    if (hub) continue;
    const region = l.regions.nodes.map((r) => r.slug).find(isRegion) ?? l.slug;
    pages[`/${l.slug}`] = toPage(l, isRegion(region) ? region : undefined, { region, appliances: [] });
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
      answer: quoteText(f.content ?? ''),
      topics: f.faqTopics.nodes.map((t) => t.slug),
      regions: f.regions.nodes.map((r) => r.slug),
      priority: f.priority ?? 100,
      group: f.faqGroup || undefined,
    })),
    testimonials: data.testimonials.nodes.map((t) => ({
      slug: t.slug,
      author: t.title,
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

let cache: Promise<{ pages: Record<string, PageData>; site: SiteData }> | undefined;

function load() {
  if (import.meta.env.DEV) cache = undefined;
  cache ??= (useWordPress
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
      })
  ).then((content) => rewriteMediaUrls(content, mediaOrigin()));
  return cache;
}

export async function getPage(path: string): Promise<PageData | undefined> {
  return (await load()).pages[path];
}

export async function getPaths(): Promise<string[]> {
  return Object.keys((await load()).pages).filter((p) => p !== '/');
}

export async function getSite(): Promise<SiteData> {
  return (await load()).site;
}
