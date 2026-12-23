// Vercel Function behind /i/<kind>/<CODE>: a tiny page with Open Graph tags for chat previews, then on to /?room=CODE.
// /i/cup/<CODE> is a cup's page, /i/cup/<CODE>.ics its calendar entry, /i/friend/<username> an invite to the app
// Everything comes from the URL; it never calls the backend (which may be asleep)

/** game names for preview titles; tools/invite-fn.test.ts checks them against GAME_CATALOG */
export const OG_GAMES: Record<string, string> = {
  barsaat: 'Barsaat', hadd: 'Hadd', hawa: 'Hawa Ka Rukh', jhoomar: 'Jhoomar', khotasikka: 'Khota Sikka', bandar: 'Bandar Aaya!',
  mirchi: 'Mirchi Maidan', raatbazaar: 'Raat Bazaar', hissa: 'Hissa', imli: 'Imli Daana', dhoop: 'Dhoop Chhaon',
  mela: 'Mela Maidan', aaina: 'Aaina Mahal', khazana: 'Khazana Khoj', nim: 'Nim', wythoff: 'Wythoff', fibnim: 'Fibonacci Nim',
  grundy: 'Grundy Split', staircase: 'Staircase Nim', coinrow: 'Coins in a Row', stonerow: 'Row of Piles', chomp: 'Chomp',
  domineering: 'Domineering', ludo: 'Ludo', sikka: 'Sikka Line', goti: 'Goti Kood', kanche: 'Kanche Jhatka', bingo: 'Bingo',
  nava: 'Navakankari', rasta: 'Rasta Rok', ank: 'Ank Nishana', tapu: 'Tapu', snakes: 'Saanp Seedhi',
  rmcs: 'Raja Mantri Chor Sipahi', spikes: 'Spike Attack', sprint: 'Sadak Sprint', fruit: 'Fruit Slice Duel', darts: 'Darts',
  colorwar: 'Colour Wars', dots: 'Dots and Boxes', carrom: 'Carrom', seabattle: 'Sea Battle', bomb: 'Bomb Pass',
  gomoku: 'Five in a Row', uttt: 'Ultimate Tic-Tac-Toe', wordhunt: 'Word Grid Hunt', chess: 'Chess', bluff: 'Bluff',
  crazy7: 'Crazy 7', rang: 'Rang',
};

export const APP_TITLE = 'Game Baithak';
export const APP_FULL = 'Game Baithak Upright';

export interface InviteParts {
  kind: string | null;
  code: string | null;
  pin: string | null;
  by: string | null;
  /** the sharer's username, for the reward for bringing a friend */
  user: string | null;
}

/** an inviter's first name: tags and odd characters dropped, one word, at most 20 letters */
export function cleanName(raw: string | null | undefined): string | null {
  if (!raw) return null;
  const noTags = raw.replace(/<[^>]*>?/g, ' ');
  const first = noTags.replace(/[^\p{L}\p{M}\p{N} .'-]/gu, ' ').trim().split(/\s+/)[0] ?? '';
  const name = [...first].slice(0, 20).join('').replace(/^[.'-]+|[.'-]+$/g, '');
  return name || null;
}

/** reads /i/<kind>/<CODE>?by=…&pin=… (or the rewritten /api/i?kind=…&code=…) */
export function parseInvite(rawUrl: string): InviteParts {
  const u = new URL(rawUrl, 'http://x');
  const m = /^\/i\/([^/]+)\/([^/]+)\/?$/.exec(u.pathname);
  const kindRaw = (m?.[1] ?? u.searchParams.get('kind') ?? '').toLowerCase();
  const codeRaw = (m?.[2] ?? u.searchParams.get('code') ?? '').toUpperCase();
  const pin = u.searchParams.get('pin') ?? '';
  return {
    kind: Object.hasOwn(OG_GAMES, kindRaw) ? kindRaw : null,
    code: /^[A-Z]{4}$/.test(codeRaw) ? codeRaw : null,
    pin: /^[0-9]{4}$/.test(pin) ? pin : null,
    by: cleanName(u.searchParams.get('by')),
    user: cleanUser(u.searchParams.get('u')),
  };
}

const ESC: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
export const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ESC[c]);

/** the app link the page sends players on to */
export function targetPath(p: InviteParts): string {
  if (!p.code) return '/';
  // with a username, the name goes along too ("Ravi invited you")
  const from = p.user ? `&${new URLSearchParams({ ...(p.by ? { by: p.by } : {}), u: p.user }).toString()}` : '';
  return `/?room=${p.code}${p.pin ? `&pin=${p.pin}` : ''}${from}`;
}

/** the preview page: Open Graph tags for chat apps, a meta refresh (no inline script, the CSP forbids it) for people */
export function inviteHtml(p: InviteParts, origin: string): string {
  const game = p.kind ? OG_GAMES[p.kind] : null;
  const what = game ? `play ${game}` : 'play';
  const title = p.by ? `${p.by} invited you to ${what} · ${APP_TITLE}` : `Join my game of ${game ?? 'games'} · ${APP_TITLE}`;
  const desc = p.code
    ? `Room ${p.code}. Tap to join, no download needed. Free games with friends on ${APP_FULL}.`
    : `Free games with friends on ${APP_FULL}. No download needed.`;
  const image = `${origin}/og/${p.kind ?? 'default'}.jpg`;
  const self = `${origin}/i/${p.kind ?? 'bluff'}/${p.code ?? ''}`;
  return linkPage({ title, description: desc, image, url: self, go: targetPath(p), opening: APP_TITLE }, game ? `${game} on ${APP_TITLE}` : APP_TITLE);
}

/** the page itself: tags for chat apps, then on to the app */
function linkPage({ title, description: desc, image, url: self, go: to, opening }: LinkCard, alt: string): string {
  const meta = (prop: string, content: string) => `<meta property="${prop}" content="${esc(content)}">`;
  return [
    '<!doctype html>',
    '<html lang="en"><head><meta charset="utf-8">',
    '<meta name="viewport" content="width=device-width, initial-scale=1">',
    `<title>${esc(title)}</title>`,
    `<meta name="description" content="${esc(desc)}">`,
    meta('og:type', 'website'),
    meta('og:site_name', APP_FULL),
    meta('og:title', title),
    meta('og:description', desc),
    meta('og:url', self),
    meta('og:image', image),
    meta('og:image:width', '1200'),
    meta('og:image:height', '630'),
    meta('og:image:alt', alt),
    '<meta name="twitter:card" content="summary_large_image">',
    `<meta http-equiv="refresh" content="0;url=${esc(to)}">`,
    `<link rel="canonical" href="${esc(self)}">`,
    '<meta name="theme-color" content="#12062e">',
    '</head><body style="background:#12062e;color:#fff;font-family:system-ui,sans-serif;text-align:center;padding:40px 16px">',
    `<p>Opening ${esc(opening)}…</p>`,
    `<p><a style="color:#3ee6ff" href="${esc(to)}">Tap here if nothing happens</a></p>`,
    '</body></html>',
  ].join('\n');
}

// ---------- cup links, "bring a friend" links and the calendar file (this part is the same in both apps) ----------

/** what a chat app shows for a link, and where people go next */
export interface LinkCard {
  title: string;
  description: string;
  image: string;
  url: string;
  go: string;
  /** "Opening Diwali Cup…" while the app loads */
  opening: string;
}

/** 1st prizes a cup can give, each with its own picture /og/cup-<coins>.jpg (a test keeps them in step with CUP_PRIZE_FIRST) */
export const CUP_TOPS: readonly number[] = [17_000, 20_000, 24_000, 30_000, 39_000, 50_000, 63_000, 78_000, 95_000, 115_000, 140_000, 170_000, 205_000, 250_000];

/** entries a host picks with one tap, each with its own picture /og/cup-entry-<coins>.jpg; any other gets /og/cup-entry.jpg, which names no amount */
export const CUP_ENTRIES: readonly number[] = [100, 500, 1_000, 5_000];

/** the smallest and the biggest entry a cup can have, and the most people who pay it (a test keeps them in step with CUPS and COIN_RULES_MAX) */
export const ENTRY_LIMITS = { min: 10, max: 1_000_000, people: 16 } as const;

const coins = (n: number): string => n.toLocaleString('en-IN');

/** /i/<kind>/<code>, or the rewrite's ?kind=&code= */
const partsOf = (u: URL): [string, string] => {
  const [i, kind, code] = u.pathname.split('/').filter(Boolean);
  return i === 'i' ? [kind ?? '', code ?? ''] : [u.searchParams.get('kind') ?? '', u.searchParams.get('code') ?? ''];
};

/** a cup's name from the link: letters, numbers and a few signs, at most 32 */
export const cleanCupName = (raw: string | null | undefined): string | null =>
  [...(raw ?? '').slice(0, 200).replace(/<[^>]*>?/g, ' ').replace(/[^\p{L}\p{M}\p{N} &'!-]/gu, ' ').replace(/\s+/g, ' ').trim()].slice(0, 32).join('').trim() || null;

/** a username as accounts have them, else null */
export const cleanUser = (raw: string | null | undefined): string | null => (raw && /^[a-z0-9_]{3,20}$/.test(raw) ? raw : null);

/** a whole number of coins within these limits, else null */
const amountOf = (raw: string | null, min: number, max: number): number | null => (raw && /^\d{1,9}$/.test(raw) && Number(raw) >= min && Number(raw) <= max ? Number(raw) : null);

/** a cup's card: who invites, its name, game, entry and the most 1st place can win. All of it comes from the link, so a sleeping server never matters */
function cupCard(u: URL, code: string, origin: string, gameName: (kind: string) => string | null): LinkCard {
  const by = cleanName(u.searchParams.get('by'));
  const user = cleanUser(u.searchParams.get('u'));
  const name = cleanCupName(u.searchParams.get('n'));
  const kind = (u.searchParams.get('g') ?? '').toLowerCase();
  const game = gameName(kind);
  const entry = amountOf(u.searchParams.get('e'), ENTRY_LIMITS.min, ENTRY_LIMITS.max);
  // the entries go to the winners too, so with one the top can be any amount
  const prize = u.searchParams.get('p');
  const top = entry ? amountOf(prize, entry, CUP_TOPS[CUP_TOPS.length - 1] + entry * ENTRY_LIMITS.people) : (CUP_TOPS.find((t) => String(t) === prize) ?? null);
  // the cup's own facts go on to the app and stay in og:url (some apps read the page again from there)
  const facts = new URLSearchParams();
  if (name) facts.set('n', name);
  if (game) facts.set('g', kind);
  if (top) facts.set('p', String(top));
  if (entry) facts.set('e', String(entry));
  const go = new URLSearchParams({ cup: code });
  if (by) go.set('by', by);
  if (user) go.set('u', user);
  facts.forEach((v, k) => go.set(k, v));
  const what = name ?? 'a cup';
  const win = top ? `Win up to ${coins(top)} coins${game ? ` at ${game}` : ''}.` : game ? `A ${game} cup with friends.` : 'A cup with friends.';
  const query = facts.toString();
  return {
    title: `🏆 ${by ? `${by} invited you to ${what}` : `You're invited to ${what}`} · Game Baithak`,
    description: `${win} ${entry ? `Entry ${coins(entry)} coins` : 'Free entry'}. Tap to join, no download. Code ${code}.`,
    image: `${origin}/og/${entry ? `cup-entry${CUP_ENTRIES.includes(entry) ? `-${entry}` : ''}` : top ? `cup-${top}` : 'cup'}.jpg`,
    url: `${origin}/i/cup/${code}${query ? `?${query}` : ''}`,
    go: `/?${go.toString()}`,
    opening: name ?? 'the cup',
  };
}

/** /i/friend/ravi_07?by=Ravi: play with me, and both of us get a reward */
function friendCard(u: URL, user: string, origin: string): LinkCard {
  const by = cleanName(u.searchParams.get('by'));
  return {
    title: `${by ? `${by} wants to play with you` : 'Come and play with me'} · Game Baithak`,
    description: 'Ludo, Carrom, Chess, Bluff and many more games with friends. 1,000 coins after your first full game. Free, no download.',
    image: `${origin}/og/default.jpg`,
    url: `${origin}/i/friend/${user}`,
    go: `/?${new URLSearchParams({ u: user, ...(by ? { by } : {}) }).toString()}`,
    opening: 'Game Baithak',
  };
}

/** the card of a cup or friend link; null for a room link */
export function cardOf(u: URL, origin: string, gameName: (kind: string) => string | null): LinkCard | null {
  const [kind, code] = partsOf(u);
  if (kind === 'cup' && /^[a-z]{5}$/i.test(code)) return cupCard(u, code.toUpperCase(), origin, gameName);
  const user = kind === 'friend' ? cleanUser(code.toLowerCase()) : null;
  return user ? friendCard(u, user, origin) : null;
}

const DAY_MS = 86_400_000;

/** /i/cup/CODE.ics?n=&at=&end=: the cup as a calendar entry with a reminder 15 minutes before (null: not such a link, or odd times) */
export function icsOf(u: URL, origin: string): string | null {
  const [kind, file] = partsOf(u);
  const code = kind === 'cup' ? /^([a-z]{5})\.ics$/i.exec(file)?.[1].toUpperCase() : undefined;
  const at = Number(u.searchParams.get('at'));
  const end = Number(u.searchParams.get('end'));
  if (!code || !Number.isSafeInteger(at) || !Number.isSafeInteger(end) || at < DAY_MS || at > 4e12 || end <= at || end - at > 2 * DAY_MS) return null;
  const stamp = (t: number) => new Date(t).toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '');
  const text = (s: string) => s.replace(/[\\;,]/g, (c) => `\\${c}`);
  const link = `${origin}/i/cup/${code}`;
  // a calendar line holds 75 bytes; the rest goes on the next one after a space
  const fold = (line: string) => {
    const rows = [''];
    for (const ch of line) {
      if (new TextEncoder().encode(rows[rows.length - 1] + ch).length > 74) rows.push(' ');
      rows[rows.length - 1] += ch;
    }
    return rows.join('\r\n');
  };
  return (
    [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//Game Baithak//Cups//EN',
      'BEGIN:VEVENT',
      `UID:cup-${code}-${at}@gamebaithak`,
      `DTSTAMP:${stamp(at)}`,
      `DTSTART:${stamp(at)}`,
      `DTEND:${stamp(end)}`,
      `SUMMARY:${text(`🏆 ${cleanCupName(u.searchParams.get('n')) ?? 'Cup'} · Game Baithak`)}`,
      `DESCRIPTION:${text(`Open the cup: ${link}`)}`,
      `URL:${link}`,
      'BEGIN:VALARM',
      'ACTION:DISPLAY',
      'DESCRIPTION:The cup starts soon',
      'TRIGGER:-PT15M',
      'END:VALARM',
      'END:VEVENT',
      'END:VCALENDAR',
    ]
      .map(fold)
      .join('\r\n') + '\r\n'
  );
}

// ---------- end of the part both apps share ----------

/** the site's own origin; the host header is checked so it can't put odd text into the page */
export function originOf(headers: Record<string, string | string[] | undefined>): string {
  const pick = (h: string | string[] | undefined) => (Array.isArray(h) ? h[0] : h) ?? '';
  const host = pick(headers['x-forwarded-host']) || pick(headers.host);
  const safeHost = /^[a-z0-9.-]+(:[0-9]{1,5})?$/i.test(host) ? host : 'bluff-frontend-portrait.vercel.app';
  const local = /^(localhost|127\.0\.0\.1)(:|$)/.test(safeHost);
  const proto = pick(headers['x-forwarded-proto']) === 'http' || local ? 'http' : 'https';
  return `${proto}://${safeHost}`;
}

interface Req {
  url?: string;
  headers: Record<string, string | string[] | undefined>;
}
interface Res {
  statusCode: number;
  setHeader(name: string, value: string): unknown;
  end(body: string): unknown;
}

export default function handler(req: Req, res: Res) {
  const url = new URL(req.url ?? '/', 'http://x');
  const origin = originOf(req.headers);
  res.statusCode = 200;
  const ics = icsOf(url, origin);
  if (ics) {
    // inline: iPhones show the entry with an Add button
    res.setHeader('Content-Type', 'text/calendar; charset=utf-8');
    res.setHeader('Content-Disposition', 'inline; filename="game-baithak-cup.ics"');
    res.setHeader('Cache-Control', 'public, max-age=300');
    res.end(ics);
    return;
  }
  const card = cardOf(url, origin, (kind) => (Object.hasOwn(OG_GAMES, kind) ? OG_GAMES[kind] : null));
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.setHeader('Cache-Control', 'public, max-age=60, s-maxage=3600');
  res.end(card ? linkPage(card, card.title) : inviteHtml(parseInvite(req.url ?? '/'), origin));
}
