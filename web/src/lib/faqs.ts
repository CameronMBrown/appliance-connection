import type { Faq, FaqAttrs, PageMatch } from './blocks/types';

/**
 * Pick which FAQs an `ac/faq` block shows. Pure: no I/O, so it is unit-testable
 * (see faqs.test.ts). Same idea as testimonials.ts, with different rules.
 *
 * auto   → FAQs tagged for this page, then global ones. "Tagged for this page":
 *          the page's region is one of the FAQ's regions, or the page's topic
 *          ("home", "contact", a service slug) is one of its topics.
 *          Score: region AND topic match 3 · either 2 · global only 1 · else out.
 *          Then lowest priority first, then slug. A page with no region or
 *          topic (About) gets global FAQs only.
 * manual → exactly the pinned slugs, in order (unknown / unpublished skipped).
 *          The owner can pin ANY published FAQ, tagged for the page or not.
 *
 * Variants of one question (the four region versions of "Do you serve my
 * town?") share a `group`; a page never shows two of the same group.
 * Empty result = the block renders nothing (trust modules are data-driven).
 */
export function selectFaqs(
  all: Faq[],
  attrs: Pick<FaqAttrs, 'mode' | 'limit' | 'pinned' | 'filterRegion' | 'filterTopic'>,
  match: PageMatch = { appliances: [] },
): Faq[] {
  const published = all.filter((f) => !f.status || f.status === 'publish');

  if (attrs.mode === 'manual') {
    const bySlug = new Map(published.map((f) => [f.slug, f]));
    return (attrs.pinned ?? []).flatMap((slug) => bySlug.get(slug) ?? []);
  }

  const limit = Math.max(1, attrs.limit ?? 8);
  const region = attrs.filterRegion || match.region;
  const topic = attrs.filterTopic || match.topic;

  const score = (f: Faq): number => {
    const regionHit = Boolean(region) && f.regions.includes(region as string);
    const topicHit = Boolean(topic) && f.topics.includes(topic as string);
    if (regionHit && topicHit) return 3;
    if (regionHit || topicHit) return 2;
    return f.topics.includes('global') ? 1 : 0;
  };

  const ranked = published
    .map((f) => ({ f, score: score(f) }))
    .filter((x) => x.score > 0)
    .sort(
      (a, b) =>
        b.score - a.score ||
        (a.f.priority ?? 100) - (b.f.priority ?? 100) ||
        a.f.slug.localeCompare(b.f.slug),
    );

  const seen = new Set<string>();
  const out: Faq[] = [];
  for (const { f } of ranked) {
    if (f.group) {
      if (seen.has(f.group)) continue;
      seen.add(f.group);
    }
    out.push(f);
    if (out.length === limit) break;
  }
  return out;
}

/** schema.org FAQPage for the questions actually shown on the page. */
export function faqJsonLd(items: { question: string; answer: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: items.map((i) => ({
      '@type': 'Question',
      name: i.question,
      acceptedAnswer: { '@type': 'Answer', text: i.answer },
    })),
  };
}

/** JSON for an inline <script type="application/ld+json">: `<` escaped so an answer can never close the tag. */
export function jsonLdString(data: unknown): string {
  return JSON.stringify(data).replace(/</g, '\\u003c');
}
