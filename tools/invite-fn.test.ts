// Tests the /i/<kind>/<CODE> invite preview function with a fake request and response: npm run test:invite
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { test } from 'node:test';
import handler, { cleanCupName, cleanName, cleanUser, CUP_ENTRIES, CUP_TOPS, ENTRY_LIMITS, OG_GAMES, parseInvite } from '../api/i.ts';
import { COIN_RULES_MAX, CUP_PRIZE_FIRST, CUPS, FRIEND_REWARD, GAME_CATALOG } from '../src/types.ts';

const ORIGIN = 'https://bluff-frontend-portrait.vercel.app';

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

// ---------- cups, "bring a friend" and the calendar file (the same tests in both apps) ----------

test('a cup link shows who invites, the cup, its game and its prize', () => {
  const html = call('/i/cup/ABCDE?by=Ravi&u=ravi_07&n=Diwali%20Cup&g=darts&p=24000').body;
  assert.equal(metaOf(html, 'og:title'), '🏆 Ravi invited you to Diwali Cup · Game Baithak');
  assert.equal(metaOf(html, 'og:description'), 'Win up to 24,000 coins at Darts. Free entry. Tap to join, no download. Code ABCDE.');
  assert.equal(metaOf(html, 'og:image'), `${ORIGIN}/og/cup-24000.jpg`);
  assert.equal(metaOf(html, 'og:url'), `${ORIGIN}/i/cup/ABCDE?n=Diwali+Cup&amp;g=darts&amp;p=24000`);
  assert.match(html, /content="0;url=\/\?cup=ABCDE&amp;by=Ravi&amp;u=ravi_07&amp;n=Diwali\+Cup&amp;g=darts&amp;p=24000">/);
  assert.equal(call('/api/i?kind=cup&code=abcde&by=Ravi&u=ravi_07&n=Diwali%20Cup&g=darts&p=24000').body, html);
});

test('a cup with an entry says so in the text and the picture', () => {
  const html = call('/i/cup/ABCDE?by=Ravi&u=ravi_07&n=Diwali%20Cup&g=darts&p=26500&e=500').body;
  assert.equal(metaOf(html, 'og:title'), '🏆 Ravi invited you to Diwali Cup · Game Baithak');
  assert.equal(metaOf(html, 'og:description'), 'Win up to 26,500 coins at Darts. Entry 500 coins. Tap to join, no download. Code ABCDE.');
  assert.equal(metaOf(html, 'og:image'), `${ORIGIN}/og/cup-entry-500.jpg`);
  assert.equal(metaOf(html, 'og:url'), `${ORIGIN}/i/cup/ABCDE?n=Diwali+Cup&amp;g=darts&amp;p=26500&amp;e=500`);
  assert.match(html, /content="0;url=\/\?cup=ABCDE&amp;by=Ravi&amp;u=ravi_07&amp;n=Diwali\+Cup&amp;g=darts&amp;p=26500&amp;e=500">/);
  // an amount without its own picture: the text says it, the picture doesn't
  const own = call('/i/cup/ABCDE?e=2500').body;
  assert.equal(metaOf(own, 'og:description'), 'A cup with friends. Entry 2,500 coins. Tap to join, no download. Code ABCDE.');
  assert.equal(metaOf(own, 'og:image'), `${ORIGIN}/og/cup-entry.jpg`);
});

test('an odd entry in a link is dropped, and the prize with it', () => {
  for (const e of ['', '0', '5', '-500', '1e3', '12.5', '1000001', '%3Cb%3E500']) {
    const html = call(`/i/cup/ABCDE?p=26500&e=${e}`).body;
    assert.equal(metaOf(html, 'og:description'), 'A cup with friends. Free entry. Tap to join, no download. Code ABCDE.', e);
    assert.equal(metaOf(html, 'og:image'), `${ORIGIN}/og/cup.jpg`, e);
    assert.match(html, /content="0;url=\/\?cup=ABCDE">/, e);
  }
  // more than all the prizes and entries together, or less than one entry
  for (const p of ['258001', '499']) assert.match(call(`/i/cup/ABCDE?p=${p}&e=500`).body, /content="0;url=\/\?cup=ABCDE&amp;e=500">/, p);
});

test('a cup link with nothing but its code still works', () => {
  const html = call('/i/cup/abcde').body;
  assert.equal(metaOf(html, 'og:title'), '🏆 You&#39;re invited to a cup · Game Baithak');
  assert.equal(metaOf(html, 'og:image'), `${ORIGIN}/og/cup.jpg`);
  assert.match(html, /content="0;url=\/\?cup=ABCDE">/);
});

test('odd values in a cup link are dropped', () => {
  const html = call(`/i/cup/ABCDE?n=${encodeURIComponent('"><img src=x onerror=alert(1)>Holi <b>Cup</b>')}&g=nope&p=999999&u=${encodeURIComponent('Bad User!')}`).body;
  assert.doesNotMatch(html, /<img|onerror|<b>/);
  assert.equal(metaOf(html, 'og:title'), '🏆 You&#39;re invited to Holi Cup · Game Baithak');
  assert.equal(metaOf(html, 'og:image'), `${ORIGIN}/og/cup.jpg`);
  assert.match(html, /content="0;url=\/\?cup=ABCDE&amp;n=Holi\+Cup">/);
  assert.equal(cleanCupName('A'.repeat(60))?.length, 32);
  assert.equal(cleanCupName('दिवाली कप 2026'), 'दिवाली कप 2026');
  assert.equal(cleanUser('ravi_07'), 'ravi_07');
  assert.equal(cleanUser('Ravi'), null);
});

test('every prize a cup can give has its picture', () => {
  assert.deepEqual([...CUP_TOPS], [...CUP_PRIZE_FIRST]);
  for (const name of ['cup', ...CUP_TOPS.map((t) => `cup-${t}`)]) assert.ok(existsSync(new URL(`../public/og/${name}.jpg`, import.meta.url)), `public/og/${name}.jpg`);
});

test('entries have their pictures, and their limits are the app\'s', () => {
  for (const name of ['cup-entry', ...CUP_ENTRIES.map((n) => `cup-entry-${n}`)]) assert.ok(existsSync(new URL(`../public/og/${name}.jpg`, import.meta.url)), `public/og/${name}.jpg`);
  assert.deepEqual({ ...ENTRY_LIMITS }, { min: CUPS.entryMin, max: COIN_RULES_MAX.cupEntry, people: CUPS.maxSolo });
});

test('a "bring a friend" link opens the app and says who sent it', () => {
  const html = call('/i/friend/ravi_07?by=Ravi').body;
  assert.equal(metaOf(html, 'og:title'), 'Ravi wants to play with you · Game Baithak');
  assert.match(metaOf(html, 'og:description') ?? '', new RegExp(`${FRIEND_REWARD.welcome.toLocaleString('en-IN')} coins after your first full game`));
  assert.match(html, /content="0;url=\/\?u=ravi_07&amp;by=Ravi">/);
  assert.match(call('/i/friend/x!').body, /content="0;url=\/">/);
});

test('a room link passes the sharer on, for the reward', () => {
  assert.match(call('/i/ludo/ABCD?by=Priya&u=priya&pin=1234').body, /content="0;url=\/\?room=ABCD&amp;pin=1234&amp;by=Priya&amp;u=priya">/);
  assert.match(call('/i/ludo/ABCD?by=Priya').body, /content="0;url=\/\?room=ABCD">/);
});

test('the calendar file has the time, a reminder and the link', () => {
  const at = Date.UTC(2026, 11, 24, 15, 30);
  const r = call(`/i/cup/ABCDE.ics?n=${encodeURIComponent('Diwali, Cup')}&at=${at}&end=${at + 3_600_000}`);
  assert.match(r.headers['content-type'], /^text\/calendar/);
  const lines = r.body.split('\r\n');
  for (const want of ['BEGIN:VCALENDAR', 'DTSTART:20261224T153000Z', 'DTEND:20261224T163000Z', 'SUMMARY:🏆 Diwali Cup · Game Baithak', `URL:${ORIGIN}/i/cup/ABCDE`, 'TRIGGER:-PT15M', 'END:VCALENDAR'])
    assert.ok(lines.includes(want), want);
  assert.ok(lines.every((l) => Buffer.byteLength(l) <= 75), 'lines of at most 75 bytes');
  // a long Hindi name is cut into short lines and reads back whole
  const long = 'दिवाली की रात का बड़ा लूडो कप';
  const folded = call(`/i/cup/ABCDE.ics?n=${encodeURIComponent(long)}&at=${at}&end=${at + 1}`).body;
  assert.ok(folded.split('\r\n').every((l) => Buffer.byteLength(l) <= 75));
  assert.ok(folded.replace(/\r\n /g, '').includes(`SUMMARY:🏆 ${long} · Game Baithak`));
  // odd times: the cup's page instead of a file
  for (const q of ['', '?at=1&end=2', `?at=${at}&end=${at}`, `?at=${at}&end=${at + 9 * 86_400_000}`]) assert.match(call(`/i/cup/ABCDE.ics${q}`).headers['content-type'], /text\/html/, q);
});
