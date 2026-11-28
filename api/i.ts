// Vercel Function behind /i/<kind>/<CODE>: a tiny page with Open Graph tags for chat previews, then on to /?room=CODE
// Everything comes from the URL; it never calls the backend (which may be asleep)

/** game names for preview titles; tools/invite-fn.test.ts checks them against GAME_CATALOG */
export const OG_GAMES: Record<string, string> = {
  bluff: 'Bluff', crazy7: 'Crazy 7', rang: 'Rang', ludo: 'Ludo', snakes: 'Saanp Seedhi', rmcs: 'Raja Mantri Chor Sipahi',
  darts: 'Darts', dots: 'Dots and Boxes', colorwar: 'Colour Wars', fruit: 'Fruit Slice Duel', spikes: 'Spike Attack', chess: 'Chess',
  carrom: 'Carrom', bomb: 'Bomb Pass', seabattle: 'Sea Battle', gomoku: 'Five in a Row', uttt: 'Ultimate Tic-Tac-Toe', wordhunt: 'Word Grid Hunt',
};

export const APP_TITLE = 'Game Baithak';
export const APP_FULL = 'Game Baithak Upright';

export interface InviteParts {
  kind: string | null;
  code: string | null;
  pin: string | null;
  by: string | null;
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
  };
}

const ESC: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
export const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ESC[c]);

/** the app link the page sends players on to */
export function targetPath(p: InviteParts): string {
  if (!p.code) return '/';
  return `/?room=${p.code}${p.pin ? `&pin=${p.pin}` : ''}`;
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
  const to = targetPath(p);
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
    meta('og:image:alt', game ? `${game} on ${APP_TITLE}` : APP_TITLE),
    '<meta name="twitter:card" content="summary_large_image">',
    `<meta http-equiv="refresh" content="0;url=${esc(to)}">`,
    `<link rel="canonical" href="${esc(self)}">`,
    '<meta name="theme-color" content="#12062e">',
    '</head><body style="background:#12062e;color:#fff;font-family:system-ui,sans-serif;text-align:center;padding:40px 16px">',
    `<p>Opening ${esc(APP_TITLE)}…</p>`,
    `<p><a style="color:#3ee6ff" href="${esc(to)}">Tap here if nothing happens</a></p>`,
    '</body></html>',
  ].join('\n');
}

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
  const parts = parseInvite(req.url ?? '/');
  res.statusCode = 200;
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.setHeader('Cache-Control', 'public, max-age=60, s-maxage=3600');
  res.end(inviteHtml(parts, originOf(req.headers)));
}
