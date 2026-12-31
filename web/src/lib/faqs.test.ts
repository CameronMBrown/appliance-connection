// Run: node --test web/src/lib/faqs.test.ts   (Node 22+, native TS stripping)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import seed from '../../../cms/scripts/seed/faqs.json' with { type: 'json' };
import { faqJsonLd, jsonLdString, selectFaqs } from './faqs.ts';
import type { Faq } from './blocks/types';

const f = (slug: string, over: Partial<Faq> = {}): Faq => ({
  slug,
  question: `q ${slug}`,
  answer: `a ${slug}`,
  topics: [],
  regions: [],
  ...over,
});

const all = [
  f('gas-a', { topics: ['gas-piping'], priority: 20 }),
  f('gas-b', { topics: ['gas-piping'], priority: 10 }),
  f('gas-draft', { topics: ['gas-piping'], priority: 1, status: 'draft' }),
  f('kitchen', { topics: ['kitchens'] }),
  f('global', { topics: ['global'], priority: 1 }),
  f('durham-towns', { regions: ['durham'], group: 'towns', priority: 1 }),
  f('peterborough-towns', { regions: ['peterborough'], group: 'towns', priority: 1 }),
  f('both', { regions: ['durham'], topics: ['contact'], priority: 50 }),
];

const slugs = (xs: Faq[]) => xs.map((x) => x.slug);

test('service page: topic matches by priority, then global; other topics and drafts excluded', () => {
  assert.deepEqual(slugs(selectFaqs(all, {}, { appliances: [], topic: 'gas-piping' })), ['gas-b', 'gas-a', 'global']);
});

test('region page: only that region, then global', () => {
  assert.deepEqual(slugs(selectFaqs(all, {}, { appliances: [], region: 'durham' })), ['durham-towns', 'both', 'global']);
});

test('region AND topic match outranks either alone', () => {
  const out = selectFaqs(all, {}, { appliances: [], region: 'durham', topic: 'contact' });
  assert.equal(out[0].slug, 'both');
});

test('page with no region or topic: global FAQs only', () => {
  assert.deepEqual(slugs(selectFaqs(all, {}, { appliances: [] })), ['global']);
});

test('group: two variants never show together', () => {
  const out = selectFaqs(all, { filterRegion: 'durham' }, { appliances: [], region: 'peterborough' });
  assert.equal(slugs(out).filter((s) => s.endsWith('-towns')).length, 1);
  assert.equal(out[0].slug, 'durham-towns');
});

test('limit applies', () => {
  assert.equal(selectFaqs(all, { limit: 1 }, { appliances: [], topic: 'gas-piping' }).length, 1);
});

test('block overrides win over the page match', () => {
  const out = selectFaqs(all, { filterTopic: 'kitchens' }, { appliances: [], topic: 'gas-piping' });
  assert.deepEqual(slugs(out), ['kitchen', 'global']);
});

test('manual mode: pinned order, any tag, skips unknown and drafts', () => {
  const out = selectFaqs(all, { mode: 'manual', pinned: ['kitchen', 'gas-draft', 'nope', 'durham-towns'] });
  assert.deepEqual(slugs(out), ['kitchen', 'durham-towns']);
});

test('json-ld: FAQPage with every shown question, and "<" cannot close the script', () => {
  const ld = faqJsonLd([{ question: 'Q?', answer: 'A </script><b>' }]);
  assert.equal(ld['@type'], 'FAQPage');
  assert.equal(ld.mainEntity[0].acceptedAnswer.text, 'A </script><b>');
  assert.ok(!jsonLdString(ld).includes('</script>'));
});

// ---- The real seed data: the guarantees the FAQ plan promises ---------------------

const real = seed.faqs as Faq[];
const SERVICES = ['appliance-installation', 'gas-piping', 'kitchens', 'laundry-rooms', 'plumbing-fixtures', 'heaters'];
const REGIONS = ['durham', 'peterborough', 'kawartha-lakes', 'northumberland'];

test('seed: slugs unique; drafts have no answer; published always have one', () => {
  assert.equal(new Set(real.map((x) => x.slug)).size, real.length);
  for (const x of real) {
    if (x.status === 'draft') assert.equal(x.answer, '', `${x.slug} is a draft with an answer`);
    else assert.ok(x.answer.length > 0, `${x.slug} is published with no answer`);
  }
});

test('seed: every service page shows at least 4 and at most 8 FAQs', () => {
  for (const topic of SERVICES) {
    const n = selectFaqs(real, {}, { appliances: [], topic }).length;
    assert.ok(n >= 4 && n <= 8, `${topic}: ${n}`);
  }
});

test('seed: every region page shows at least 4 and at most 8 FAQs', () => {
  for (const region of REGIONS) {
    const out = selectFaqs(real, {}, { appliances: [], region });
    assert.ok(out.length >= 4 && out.length <= 8, `${region}: ${out.length}`);
    // Regional questions are the region's own, never another region's.
    for (const x of out) assert.ok(x.regions.length === 0 || x.regions.includes(region), `${region} got ${x.slug}`);
  }
});

test('seed: region pages do not carry identical sets', () => {
  const sets = REGIONS.map((r) => slugs(selectFaqs(real, {}, { appliances: [], region: r })).join());
  assert.equal(new Set(sets).size, REGIONS.length);
});

test('seed: no draft, pending or repair-claim content can reach a page', () => {
  const pages = [...SERVICES.map((topic) => ({ topic })), { topic: 'home' }, { topic: 'contact' }, ...REGIONS.map((region) => ({ region }))];
  for (const p of pages) {
    for (const x of selectFaqs(real, {}, { appliances: [], ...p })) {
      assert.notEqual(x.status, 'draft', `${x.slug} is a draft`);
      assert.ok(!/call us for repairs|service and repair/i.test(x.answer), `${x.slug} claims repairs`);
      assert.ok(!/placeholder|flat.rate/i.test(x.answer), `${x.slug} has placeholder or unsupported wording`);
    }
  }
});

test('seed: key first questions', () => {
  const first = (m: object) => selectFaqs(real, {}, { appliances: [], ...m })[0].slug;
  assert.equal(first({ topic: 'appliance-installation' }), 'brands-and-appliance-types');
  assert.equal(first({ topic: 'gas-piping' }), 'licensed-gas-fitter');
  assert.equal(first({ topic: 'heaters' }), 'heaters-we-install');
  assert.equal(first({ region: 'durham' }), 'towns-served-durham');
});
