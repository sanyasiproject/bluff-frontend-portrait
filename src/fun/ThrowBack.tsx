// Someone threw at me: for a few seconds a small card offers to throw three back. The same file in both apps.
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type RefObject } from 'react';
import { THROW_BACK_MS, THROWS, type RoomView, type ThrowEvent } from '../types';
import { coverOf, freeSpot } from './freeSpot';
import { funSelfId, mutedMember, onFunEvent, talkOn, useFunRoom, useFunSettings, watcherMuted } from './kit';
import { LAYER_UI } from './layerText';
import { PayButton } from './PayButton';
import { useExtraCost } from './prices';

/** the emoji lands first */
const LAND_MS = 900;
/** gone a little before the server says it's too late */
const EARLY_MS = 1_000;
/** closed: no card for this long */
const AWAY_MS = 60_000;
/** several of one answer count as one throw */
const BURST_MS = 1_500;
/** looks again this often whether the card is in the way */
const LOOK_MS = 800;

interface Hit {
  key: number;
  from: string;
  emoji: string;
  /** the card goes at this time (Date.now) */
  until: number;
  /** how long the card shows (ms) */
  ms: number;
}

/** at a table the card keeps off the board, the hand, the buttons and pop-ups: a slim one beside the board, or none while there's no room */
function useOutOfTheWay(card: RefObject<HTMLDivElement>, from: string | null, atTable: boolean): void {
  useLayoutEffect(() => {
    const el = card.current;
    if (!el || !from) return;
    const top = () => {
      el.classList.remove('slim');
      el.style.left = el.style.top = '';
    };
    const look = () => {
      const now = coverOf(el);
      // it never jumps from under a finger: only what it must not cover moves it
      if (now === 'ok') return void (el.style.visibility = '');
      if (!atTable) return void (el.style.visibility = now === 'never' && document.querySelector('[role="dialog"]') ? 'hidden' : '');
      if (now === 'board' && el.classList.contains('slim') && el.style.visibility === '') return;
      top();
      if (coverOf(el) === 'ok') return void (el.style.visibility = '');
      el.classList.add('slim');
      const spot = freeSpot(el, el.offsetWidth, el.offsetHeight);
      if (spot) {
        el.style.left = `${spot.left}px`;
        el.style.top = `${spot.top}px`;
      }
      el.style.visibility = spot ? '' : 'hidden';
    };
    look();
    const t = window.setInterval(look, LOOK_MS);
    return () => {
      window.clearInterval(t);
      top();
      el.style.visibility = '';
    };
  }, [from, atTable]);
}

const nameOf = (view: RoomView, id: string) => [...view.players, ...(view.mates ?? []), ...view.watchers].find((p) => p.id === id)?.name ?? null;

/** the card over the room's screens; nothing until a throw hits me and I can pay for an answer */
export function ThrowBack() {
  const room = useFunRoom();
  const cost = useExtraCost('throwBack');
  const quick = talkOn(useFunSettings(), 'quick');
  const [hit, setHit] = useState<Hit | null>(null);
  const card = useRef<HTMLDivElement>(null);
  const paying = useRef(false);
  const awayUntil = useRef(0);
  const wait = useRef(0);
  /** a newer throw, not on the card yet. The server answers the last one, so the button must not pay for the older card */
  const newer = useRef<Omit<Hit, 'ms'> | null>(null);
  const view = room?.view ?? null;
  const can = !!view && cost.price > 0 && !cost.login && !cost.short && quick && !watcherMuted(view);
  const live = useRef({ view, can });
  live.current = { view, can };
  const inRoom = view !== null;

  const drop = () => {
    window.clearTimeout(wait.current);
    newer.current = null;
    setHit(null);
  };
  const showNewer = () => {
    const n = newer.current;
    window.clearTimeout(wait.current);
    newer.current = null;
    const ms = n ? n.until - Date.now() : 0;
    setHit(n && ms >= 1_000 ? { ...n, ms } : null);
  };

  useEffect(() => {
    if (!inRoom) return;
    let last: { from: string; index: number; at: number } | null = null;
    let seq = 0;
    const off = onFunEvent<ThrowEvent>('throw', (e) => {
      const { view: v, can: ok } = live.current;
      const emoji = THROWS[e.index];
      const me = v && funSelfId(v);
      const at = Date.now();
      if (!v || !emoji || e.to !== me || e.from === me) return;
      // an answer would go to them now, so the older card goes too
      if (mutedMember(v, e.from)) return drop();
      if (!ok || at < awayUntil.current) return;
      const same = e.pack === 'back' && last?.from === e.from && last.index === e.index && at - last.at < BURST_MS;
      if (same) return;
      last = { from: e.from, index: e.index, at };
      newer.current = { key: ++seq, from: e.from, emoji, until: at + THROW_BACK_MS - EARLY_MS };
      const show = () => {
        // between the two taps the card stays as it is
        if (paying.current || card.current?.querySelector('.fun-pay.ask')) wait.current = window.setTimeout(show, 300);
        else showNewer();
      };
      window.clearTimeout(wait.current);
      wait.current = window.setTimeout(show, LAND_MS + (e.delay ?? 0));
    });
    return () => {
      off();
      drop();
    };
  }, [inRoom]);

  // its time ran out
  useEffect(() => {
    if (!hit) return;
    const t = window.setTimeout(() => setHit((h) => (h === hit ? null : h)), Math.max(0, hit.until - Date.now()));
    return () => window.clearTimeout(t);
  }, [hit]);

  const name = view && hit ? nameOf(view, hit.from) : null;
  const shown = !!hit && !!name && can;
  useOutOfTheWay(card, shown ? hit.from : null, view?.phase !== 'lobby');
  if (!room || !hit || !name || !can) return null;

  const pay = async (price: number) => {
    // something else was thrown meanwhile: show that first, nothing is paid
    const n = newer.current;
    if (n && (n.from !== hit.from || n.emoji !== hit.emoji)) return showNewer();
    paying.current = true;
    try {
      if ((await room.actions.throwBack(price, hit.from)) && !newer.current) setHit(null);
    } finally {
      paying.current = false;
    }
  };
  const close = () => {
    awayUntil.current = Date.now() + AWAY_MS;
    drop();
  };

  return (
    <div ref={card} key={hit.from} className={view?.phase === 'lobby' ? 'fun-tb lobby' : 'fun-tb'} role="group" aria-label={LAYER_UI.back}>
      <span key={hit.key} className="fun-tb-emoji" aria-hidden>{hit.emoji}</span>
      <span className="fun-tb-who">{LAYER_UI.threw(name)}</span>
      <PayButton cost={cost} onPay={pay} className="fun-tb-pay">{LAYER_UI.back}</PayButton>
      <button type="button" className="fun-tb-x" aria-label={LAYER_UI.close} onClick={close}>✕</button>
      <i key={`t${hit.key}`} className="fun-tb-line" style={{ '--tb-ms': `${hit.ms}ms` } as CSSProperties} aria-hidden />
    </div>
  );
}
