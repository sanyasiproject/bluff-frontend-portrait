// Tests the /i/<kind>/<CODE> invite preview function with a fake request and response: npm run test:invite
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { test } from 'node:test';
import handler, { cleanName, OG_GAMES, parseInvite } from '../api/i.ts';
import { GAME_CATALOG } from '../src/types.ts';

function call(url: string, headers: Record<string, string> = { host: 'bluff-frontend-portrait.vercel.app' }) {
  const out = { status: 0, headers: {} as Record<string, string>, body: '' };
  handler({ url, headers }, {
    set statusCode(n: number) { out.status = n; },
    get statusCode() { return out.status; },
    setHeader: (k: string, v: string) => (out.headers[k.toLowerCase()] = v),
    end: (b: string) => (out.body = b),
  });
  return out;
}

const metaOf = (html: string, prop: string) => new RegExp(`<meta property="${prop}" content="([^"]*)">`).exec(html)?.[1];

test('every catalog game has a name and a preview image', () => {
  for (const g of GAME_CATALOG) {
    assert.equal(OG_GAMES[g.kind], g.name, g.kind);
    assert.ok(existsSync(new URL(`../public/og/${g.kind}.jpg`, import.meta.url)), `public/og/${g.kind}.jpg`);
  }
  assert.equal(Object.keys(OG_GAMES).length, GAME_CATALOG.length);
  assert.ok(existsSync(new URL('../public/og/default.jpg', import.meta.url)));
});

test('each game gets its own tags', () => {
  for (const g of GAME_CATALOG) {
    const r = call(`/i/${g.kind}/ABCD?by=Priya`);
    assert.equal(r.status, 200);
    assert.match(r.headers['content-type'], /text\/html/);
    assert.equal(metaOf(r.body, 'og:title'), `Priya invited you to play ${g.name.replace(/'/g, '&#39;')} · Game Baithak`);
    assert.equal(metaOf(r.body, 'og:image'), `https://bluff-frontend-portrait.vercel.app/og/${g.kind}.jpg`);
    assert.equal(metaOf(r.body, 'og:url'), `https://bluff-frontend-portrait.vercel.app/i/${g.kind}/ABCD`);
    assert.match(metaOf(r.body, 'og:description') ?? '', /Room ABCD/);
  }
});

test('the rewritten path (/api/i?kind=&code=) reads the same', () => {
  const r = call('/api/i?kind=ludo&code=wxyz&by=Ravi&pin=1234');
  assert.equal(metaOf(r.body, 'og:title'), 'Ravi invited you to play Ludo · Game Baithak');
  assert.match(r.body, /<meta http-equiv="refresh" content="0;url=\/\?room=WXYZ&amp;pin=1234">/);
});

test('redirects players to the room, with the PIN when there is one', () => {
  assert.match(call('/i/ludo/ABCD').body, /content="0;url=\/\?room=ABCD">/);
  assert.match(call('/i/ludo/ABCD?pin=0042').body, /content="0;url=\/\?room=ABCD&amp;pin=0042">/);
  assert.match(call('/i/ludo/ABCD?pin=12x4').body, /content="0;url=\/\?room=ABCD">/);
  assert.match(call('/i/ludo/AB1').body, /content="0;url=\/">/);
  assert.doesNotMatch(call('/i/ludo/ABCD').body, /<script/);
});

test('names are escaped, cut short and stripped of HTML', () => {
  assert.equal(cleanName('<script>alert(1)</script>Priya'), 'alert');
  assert.equal(cleanName('<b>Priya</b> Sharma'), 'Priya');
  assert.equal(cleanName('"><img src=x onerror=alert(1)>'), null);
  assert.equal(cleanName('प्रिया शर्मा'), 'प्रिया');
  assert.equal(cleanName("O'Neil"), "O'Neil");
  assert.equal(cleanName('A'.repeat(50))?.length, 20);
  assert.equal(cleanName('   '), null);
  const r = call(`/i/chess/ABCD?by=${encodeURIComponent('"><svg onload=x>Bob')}`);
  assert.doesNotMatch(r.body, /<svg|onload/);
  assert.equal(metaOf(r.body, 'og:title'), 'Bob invited you to play Chess · Game Baithak');
  assert.equal(metaOf(call("/i/ludo/ABCD?by=D'Souza").body, 'og:title'), 'D&#39;Souza invited you to play Ludo · Game Baithak');
});

test('unknown games and no name fall back politely', () => {
  const r = call('/i/nope/ABCD');
  assert.equal(parseInvite('/i/nope/ABCD').kind, null);
  assert.equal(metaOf(r.body, 'og:image'), 'https://bluff-frontend-portrait.vercel.app/og/default.jpg');
  assert.equal(metaOf(r.body, 'og:title'), 'Join my game of games · Game Baithak');
});

test('an odd host header never reaches the page', () => {
  const r = call('/i/ludo/ABCD', { host: 'evil.com"><x' });
  assert.equal(metaOf(r.body, 'og:image'), 'https://bluff-frontend-portrait.vercel.app/og/ludo.jpg');
  assert.equal(metaOf(call('/i/ludo/ABCD', { host: 'localhost:5191' }).body, 'og:image'), 'http://localhost:5191/og/ludo.jpg');
});
