// Run: node --test web/src/lib/urls.test.ts   (Node 22+, native TS stripping)
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { isLocalUrl, mediaOrigin, rewriteMediaString, rewriteMediaUrls } from './urls.ts';

const O = 'https://cms.example.ca';

test('rewrites absolute local, absolute foreign and relative media URLs to one origin', () => {
  assert.equal(
    rewriteMediaString('http://localhost:10018/wp-content/uploads/a.avif', O),
    `${O}/wp-content/uploads/a.avif`,
  );
  assert.equal(
    rewriteMediaString('https://old-host.com/wp-content/uploads/a.avif', O),
    `${O}/wp-content/uploads/a.avif`,
  );
  assert.equal(rewriteMediaString('/wp-content/uploads/a.avif', O), `${O}/wp-content/uploads/a.avif`);
});

test('rewrites every entry of a srcset', () => {
  const out = rewriteMediaString(
    'http://localhost:10018/wp-content/uploads/a-150.avif 150w, /wp-content/uploads/a-300.avif 300w',
    O,
  );
  assert.equal(out, `${O}/wp-content/uploads/a-150.avif 150w, ${O}/wp-content/uploads/a-300.avif 300w`);
});

test('leaves everything else alone, deep', () => {
  const input = { a: ['/services/', { u: 'http://localhost:10018/wp-content/x.png' }], n: 3, s: 'https://x.ca/about/' };
  assert.deepEqual(rewriteMediaUrls(input, O), {
    a: ['/services/', { u: `${O}/wp-content/x.png` }],
    n: 3,
    s: 'https://x.ca/about/',
  });
});

test('mediaOrigin: explicit wins, else the GraphQL origin, else empty', () => {
  assert.equal(mediaOrigin({ PUBLIC_MEDIA_URL: 'https://m.ca/', WPGRAPHQL_URL: 'https://w.ca/graphql' }), 'https://m.ca');
  assert.equal(mediaOrigin({ WPGRAPHQL_URL: 'https://cms.ca/graphql' }), 'https://cms.ca');
  assert.equal(mediaOrigin({}), '');
});

test('isLocalUrl', () => {
  for (const u of ['http://localhost:10018/x', 'http://127.0.0.1/', 'https://site.local/', 'https://a.test/x'])
    assert.ok(isLocalUrl(u), u);
  for (const u of ['https://theapplianceconnection.ca/', 'https://cms.theapplianceconnection.ca/graphql'])
    assert.ok(!isLocalUrl(u), u);
});
