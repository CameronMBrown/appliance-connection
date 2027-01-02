// Run: node --test web/src/lib/seo.test.ts   (Node 22+, native TS stripping)
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { breadcrumbJsonLd, businessJsonLd, e164, ldString, serviceJsonLd, webPageJsonLd } from './seo.ts';

const O = 'https://theapplianceconnection.ca';
const NAV = [
  { label: 'Services', href: '/services/', children: [{ label: 'Gas piping', href: '/services/gas-piping/' }] },
  { label: 'Service Areas', href: '/durham/', children: [{ label: 'Durham Region', href: '/durham/' }] },
];

test('e164', () => assert.equal(e164('19052596545'), '+19052596545'));

test('business graph has no address or rating, and both phones', () => {
  const [biz, site] = businessJsonLd(O, [{ name: 'Durham Region', phone: '905.259.6545', tel: '19052596545' }, { name: 'Peterborough', phone: '705.742.0306', tel: '17057420306' }], `${O}/logo.png`);
  assert.equal(biz['@id'], `${O}/#business`);
  assert.ok(!('address' in biz) && !('aggregateRating' in biz));
  assert.equal((biz.contactPoint as unknown[]).length, 2);
  assert.equal(site['@type'], 'WebSite');
});

test('breadcrumbs: service nests under Services, region does not invent a Service Areas crumb', () => {
  const svc = breadcrumbJsonLd(O, '/services/gas-piping', 'Gas piping — The Appliance Connection', NAV)!;
  assert.deepEqual((svc.itemListElement as { name: string }[]).map((i) => i.name), ['Home', 'Services', 'Gas piping']);
  const reg = breadcrumbJsonLd(O, '/durham', 'x', NAV)!;
  assert.deepEqual((reg.itemListElement as { name: string }[]).map((i) => i.name), ['Home', 'Durham Region']);
  assert.equal(breadcrumbJsonLd(O, '/', 'Home', NAV), undefined);
});

test('breadcrumb falls back to the title minus the brand suffix', () => {
  const b = breadcrumbJsonLd(O, '/about', 'About — The Appliance Connection', NAV)!;
  assert.equal((b.itemListElement as { name: string }[])[1].name, 'About');
});

test('serviceJsonLd only for a service detail page', () => {
  assert.ok(serviceJsonLd(O, '/services/gas-piping', 'Gas piping'));
  assert.equal(serviceJsonLd(O, '/services', 'Services'), undefined);
  assert.equal(serviceJsonLd(O, '/about', 'About'), undefined);
});

test('region hubs get a Service limited to their area', () => {
  const s = serviceJsonLd(O, '/durham', 'x')!;
  assert.equal(s.name, 'Appliance installation in Durham Region');
  assert.deepEqual(s.areaServed, { '@type': 'AdministrativeArea', name: 'Durham Region, Ontario' });
});

test('webPage is typed by page and the services index lists services', () => {
  assert.equal(webPageJsonLd(O, '/about', 'About')['@type'], 'AboutPage');
  assert.equal(webPageJsonLd(O, '/contact', 'Contact')['@type'], 'ContactPage');
  const idx = webPageJsonLd(O, '/services', 'Services', undefined, NAV);
  assert.equal((idx.mainEntity as { itemListElement: unknown[] }).itemListElement.length, 1);
});

test('ldString cannot close the script tag', () => assert.ok(!ldString({ a: '</script>' }).includes('</')));
