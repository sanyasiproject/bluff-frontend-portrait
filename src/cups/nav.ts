// Which cups screen is open (the list, the create wizard or one cup), kept for this tab so a reload or a finished match comes back to it
import { useSyncExternalStore } from 'react';
import { CUPS, type CupSettings } from '../types';

export type CupPage = 'list' | 'create' | 'cup';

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
  /** opened from a ?cup= link or a typed code: a guest is asked to log in (and the code waits through Log in / Sign up) */
  fromLink: boolean;
  /** who shared the link (?by=Ravi), for "Ravi invited you" */
  by: string | null;
}

const KEY = 'bluff.cupNav';
const CLOSED: CupNav = { open: false, page: 'list', code: null, initial: null, editCode: null, fromLink: false, by: null };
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

/** /?cup=CODE&by=Name from an invite link; dropped from the address so a reload doesn't open it again (the tab keeps it) */
function takeLink(): { code: string; by: string | null } | null {
  try {
    const q = new URLSearchParams(location.search);
    if (!q.has('cup')) return null;
    const code = cleanCupCode(q.get('cup'));
    const by = cleanBy(q.get('by'));
    q.delete('cup');
    q.delete('by');
    const rest = q.toString();
    history.replaceState(history.state, '', `${location.pathname}${rest ? `?${rest}` : ''}${location.hash}`);
    return code ? { code, by } : null;
  } catch {
    return null;
  }
}

function load(): CupNav {
  const link = takeLink();
  if (link) return { ...CLOSED, open: true, page: 'cup', code: link.code, fromLink: true, by: link.by };
  try {
    const raw = sessionStorage.getItem(KEY);
    const saved = raw ? (JSON.parse(raw) as Partial<CupNav>) : null;
    if (!saved || typeof saved.open !== 'boolean') return CLOSED;
    const page: CupPage = saved.page === 'create' || saved.page === 'cup' ? saved.page : 'list';
    const code = cleanCupCode(saved.code);
    if (page === 'cup' && !code) return { ...CLOSED, open: saved.open };
    // a link waiting for a guest's log in (or sign up) keeps waiting after a reload
    return { ...CLOSED, ...saved, page, code, editCode: cleanCupCode(saved.editCode), fromLink: page === 'cup' && saved.fromLink === true, by: cleanBy(saved.by) };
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

/** one cup's page (a non-member sees Join there); login: a guest typed or tapped it, so Log in comes first and the code waits */
export const openCup = (code: string, opts: { login?: boolean; by?: string | null } = {}) => {
  const clean = cleanCupCode(code);
  set(clean ? { ...CLOSED, open: true, page: 'cup', code: clean, fromLink: !!opts.login, by: cleanBy(opts.by) } : { ...CLOSED, open: true });
};

/** the create wizard: blank, from a copy of some rules, or editing a lobby cup's rules (editCode) */
export const openCreate = (initial?: CupSettings | null, editCode?: string | null) =>
  set({ ...CLOSED, open: true, page: 'create', initial: initial ?? null, editCode: cleanCupCode(editCode), code: cleanCupCode(editCode) });

/** back to Home */
export const closeCups = () => set(CLOSED);
