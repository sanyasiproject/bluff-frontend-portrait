// Which cups screen is open (the list, the create wizard or one cup), kept for this tab so a reload or a finished match comes back to it
import { useSyncExternalStore } from 'react';
// first: it reads who shared the link before this file tidies the address
import '../bring/from';
import { inviteCode } from '../lib/invite';
import { COIN_RULES_MAX, CUP_PRIZE_FIRST, CUPS, GAME_CATALOG, type CupSettings, type GameKind } from '../types';

export type CupPage = 'list' | 'create' | 'cup';

/** what an invite link says about its cup: shown while a sleeping server wakes up */
export interface CupHint {
  name: string | null;
  game: GameKind | null;
  /** the most 1st place can win */
  top: number | null;
  /** coins to come in (null: free entry) */
  entry: number | null;
}

export interface CupNav {
  /** the cups screens show whenever no room is open */
  open: boolean;
  page: CupPage;
  /** the cup shown on page 'cup' */
  code: string | null;
  /** the create wizard's starting rules (a copy, or the lobby cup being edited) */
  initial: CupSettings | null;
  /** the wizard saves these rules to this lobby cup instead of making a new one */
  editCode: string | null;
  /** opened from a ?cup= link or a typed code: a guest sees the cup first (CupLanding), and it waits through Log in / Sign up */
  fromLink: boolean;
  /** who shared the link (?by=Ravi), for "Ravi invited you" */
  by: string | null;
  hint: CupHint | null;
  /** a guest went back Home from it: the cup waits in Home's strip */
  hold: boolean;
  /** Join was tapped before the cup's page (a guest on its link, a card, the next cup): the page joins by itself, or asks first when it costs coins */
  join: boolean;
}

const KEY = 'bluff.cupNav';
const CLOSED: CupNav = { open: false, page: 'list', code: null, initial: null, editCode: null, fromLink: false, by: null, hint: null, hold: false, join: false };
const CODE = new RegExp(`^[A-Z]{${CUPS.codeLength}}$`);

/** a first name from a link: letters, spaces, dots and dashes, at most 20 */
const cleanBy = (raw: string | null | undefined): string | null => {
  const name = [...(raw ?? '').replace(/[^\p{L}\p{M}\p{N} .'-]/gu, ' ').trim()].slice(0, 20).join('').trim();
  return name || null;
};

/** a cup code as typed or linked (letters only, upper case), or null */
export function cleanCupCode(raw: string | null | undefined): string | null {
  const code = (raw ?? '').toUpperCase().replace(/[^A-Z]/g, '');
  return CODE.test(code) ? code : null;
}

/** a cup's name from a link: letters, numbers and a few signs, at most 32 */
const cleanCup = (raw: string | null | undefined): string | null =>
  [...(raw ?? '').replace(/[^\p{L}\p{M}\p{N} &'!-]/gu, ' ').replace(/\s+/g, ' ').trim()].slice(0, CUPS.nameMax).join('').trim() || null;

/** a whole number of coins from a link, within these limits */
function cleanCoins(raw: unknown, min: number, max: number): number | null {
  const n = /^\d{1,9}$/.test(String(raw)) ? Number(raw) : -1;
  return n >= min && n <= max ? n : null;
}

/** what 1st place can win: one of the prizes, or with an entry any amount up to the biggest prize and all the entries */
const cleanTop = (raw: unknown, entry: number | null): number | null =>
  entry ? cleanCoins(raw, entry, CUP_PRIZE_FIRST[CUP_PRIZE_FIRST.length - 1] + entry * CUPS.maxSolo) : (CUP_PRIZE_FIRST.find((t) => String(t) === String(raw)) ?? null);

/** ?n=&g=&p=&e=, or the same as this tab kept it; null when it says nothing usable */
function cleanHint(name: unknown, game: unknown, top: unknown, pay: unknown): CupHint | null {
  const entry = cleanCoins(pay, CUPS.entryMin, COIN_RULES_MAX.cupEntry);
  const hint: CupHint = {
    name: cleanCup(typeof name === 'string' ? name : null),
    game: GAME_CATALOG.find((g) => g.kind === game)?.kind ?? null,
    top: cleanTop(top, entry),
    entry,
  };
  return hint.name || hint.game || hint.top || hint.entry ? hint : null;
}

/** /?cup=CODE&by=Name&n=&g=&p=&e= from an invite link (or /i/cup/CODE, when the app opens there without network); dropped from the
 * address so a reload doesn't open it again (the tab keeps it) */
function takeLink(): Pick<CupNav, 'by' | 'hint'> & { code: string } | null {
  try {
    const q = new URLSearchParams(location.search);
    const path = /^\/i\/cup\/([a-z]+)\/?$/i.exec(location.pathname)?.[1];
    if (!q.has('cup') && !path) return null;
    const code = cleanCupCode(path ?? q.get('cup'));
    const link = { by: cleanBy(q.get('by')), hint: cleanHint(q.get('n'), q.get('g'), q.get('p'), q.get('e')) };
    for (const key of ['cup', 'by', 'n', 'g', 'p', 'e']) q.delete(key);
    const rest = q.toString();
    history.replaceState(history.state, '', `${path ? '/' : location.pathname}${rest ? `?${rest}` : ''}${location.hash}`);
    return code ? { code, ...link } : null;
  } catch {
    return null;
  }
}

function load(): CupNav {
  const link = takeLink();
  if (link) return { ...CLOSED, open: true, page: 'cup', fromLink: true, ...link };
  try {
    // a room's invite link wins over the cup page this tab had open
    if (inviteCode()) {
      sessionStorage.removeItem(KEY);
      return CLOSED;
    }
    const raw = sessionStorage.getItem(KEY);
    const saved = raw ? (JSON.parse(raw) as Partial<CupNav>) : null;
    if (!saved || typeof saved.open !== 'boolean') return CLOSED;
    const page: CupPage = saved.page === 'create' || saved.page === 'cup' ? saved.page : 'list';
    const code = cleanCupCode(saved.code);
    if (page === 'cup' && !code) return { ...CLOSED, open: saved.open };
    // a link waiting for a guest's log in (or sign up) keeps waiting after a reload
    const fromLink = page === 'cup' && saved.fromLink === true;
    const hint = cleanHint(saved.hint?.name, saved.hint?.game, saved.hint?.top, saved.hint?.entry);
    return { ...CLOSED, ...saved, page, code, editCode: cleanCupCode(saved.editCode), fromLink, by: cleanBy(saved.by), hint, hold: fromLink && saved.hold === true, join: fromLink && saved.join === true };
  } catch {
    return CLOSED;
  }
}

let nav: CupNav = load();
const listeners = new Set<() => void>();

function set(next: CupNav): void {
  nav = next;
  try {
    if (next.open) sessionStorage.setItem(KEY, JSON.stringify(next));
    else sessionStorage.removeItem(KEY);
  } catch {
    // storage blocked: the screens still work, a reload starts at Home
  }
  listeners.forEach((l) => l());
}

const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => {
    listeners.delete(l);
  };
};

/** the cups screens as they stand */
export const useCupNav = (): CupNav => useSyncExternalStore(subscribe, () => nav, () => nav);
export const getCupNav = (): CupNav => nav;

/** the cups list (🏆 Cups on Home) */
export const openCups = () => set({ ...CLOSED, open: true });

/** one cup's page (a non-member sees Join there); login: a guest typed it, so they see the cup first and it waits through Log in;
 * join: Join was already tapped, so the page takes it from there */
export const openCup = (code: string, opts: { login?: boolean; by?: string | null; join?: boolean } = {}) => {
  const clean = cleanCupCode(code);
  set(clean ? { ...CLOSED, open: true, page: 'cup', code: clean, fromLink: !!opts.login, by: cleanBy(opts.by), join: !!opts.join } : { ...CLOSED, open: true });
};

/** the create wizard: blank, from a copy of some rules, or editing a lobby cup's rules (editCode) */
export const openCreate = (initial?: CupSettings | null, editCode?: string | null) =>
  set({ ...CLOSED, open: true, page: 'create', initial: initial ?? null, editCode: cleanCupCode(editCode), code: cleanCupCode(editCode) });

/** back to Home */
export const closeCups = () => set(CLOSED);

/** a guest leaves the link's page for Home: the cup waits in Home's strip */
export const holdCup = () => set({ ...nav, hold: true, join: false });
/** ... and comes back to it */
export const showCup = () => set({ ...nav, hold: false });
/** a guest tapped Join (or just wants to log in): join: the cup's page joins by itself once they are in */
export const askJoin = (join: boolean) => {
  if (nav.join !== join) set({ ...nav, join });
};
/** true once, when Join was tapped for this cup before its page opened */
export function takeJoin(code: string): boolean {
  if (!nav.join || nav.code !== code) return false;
  set({ ...nav, join: false });
  return true;
}
