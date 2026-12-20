// Mirchi Maidan table state for both apps: my seat, plant picks, digger orders (sent as drafts), the lock, toasts and the log
import { useEffect, useMemo, useRef, useState } from 'react';
import { sfx } from '../../lib/sounds';
import type { MirchiMoveInput, MirchiOrder, MirchiView, RoomView } from '../../types';
import { diggerName, isHome, mateSeatOf, myDiggers, orderCell, plantable, plantCount, targetsOf, useLockLeft } from './logic';

export interface MirchiToast {
  key: number;
  text: string;
  tone: 'good' | 'bad' | 'gold' | '';
}

const WAIT: MirchiOrder = { kind: 'wait' };
const same = (a: MirchiOrder | null | undefined, b: MirchiOrder | null | undefined) => JSON.stringify(a ?? WAIT) === JSON.stringify(b ?? WAIT);

/** one round's reveal in words: burns, then baskets banked (the announcer's line) */
export function revealLine(v: MirchiView, name: (id: string) => string): string {
  const l = v.last;
  if (!l) return '';
  const parts: string[] = [];
  for (const b of l.burns) {
    const who = name(v.seats[b.seat]);
    if (b.planter < 0) parts.push(`${who} burnt on a wild chilli`);
    else if (b.planter === b.seat) parts.push(`${who} burnt on their own chilli`);
    else parts.push(`${who} burnt on ${name(v.seats[b.planter])}'s chilli`);
  }
  for (const [id, k] of Object.entries(l.banked)) parts.push(`${name(id)} banked ${k} basket${k === 1 ? '' : 's'}`);
  const digs = Object.values(l.orders).flat().filter((o) => o.kind === 'dig').length;
  if (parts.length === 0) parts.push(digs === 1 ? '1 dig, no burns' : `${digs} digs, no burns`);
  return `Round ${l.round}: ${parts.join(' · ')}`;
}

export function useMirchi(view: RoomView, v: MirchiView, send: (m: MirchiMoveInput) => Promise<boolean>, name: (id: string) => string) {
  const meId = view.meId;
  const seat = v.seats.indexOf(meId);
  const seated = seat >= 0 && !v.out.includes(meId) && view.players.some((p) => p.id === meId);
  const live = seated && view.phase === 'playing' && !v.over;
  const locked = v.lock.locked.includes(meId);
  const left = useLockLeft(v);
  const need = plantCount(v);
  const diggers = myDiggers(v, seat);
  const [busy, setBusy] = useState(false);
  const [picks, setPicks] = useState<number[]>([]);
  const [sel, setSel] = useState<number | null>(seated ? 0 : null);
  const [plantMode, setPlantMode] = useState(false);
  const [orders, setOrders] = useState<MirchiOrder[]>(() => v.myLock ?? v.myDraft ?? diggers.map(() => WAIT));
  const [toast, setToast] = useState<MirchiToast | null>(null);
  const [log, setLog] = useState<string[]>(() => (v.last ? [revealLine(v, name)] : []));
  const [fresh, setFresh] = useState<Set<number>>(new Set());

  // the server's drafts win (a partner on my seat may set them too)
  const serverOrders = JSON.stringify(v.myLock ?? v.myDraft ?? null);
  useEffect(() => {
    const s = v.myLock ?? v.myDraft;
    if (s) setOrders(s.map((o) => ({ ...o })));
  }, [serverOrders]);
  // a new round starts clean (the drafts come back from the server)
  const step = useRef(`${v.phase}|${v.round}`);
  useEffect(() => {
    const key = `${v.phase}|${v.round}`;
    if (step.current === key) return;
    step.current = key;
    setPlantMode(false);
    setOrders((v.myLock ?? v.myDraft ?? diggers.map(() => WAIT)).map((o) => ({ ...o })));
    setSel(seated ? 0 : null);
  }, [v.phase, v.round]);

  const showToast = (text: string, tone: MirchiToast['tone']) => {
    setToast({ key: Date.now(), text, tone });
  };
  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 2600);
    return () => window.clearTimeout(t);
  }, [toast?.key]);

  // each reveal: the log line, my news as a toast, a shake on fresh burns
  const seenRound = useRef(v.last?.round ?? 0);
  useEffect(() => {
    const l = v.last;
    if (!l || l.round === seenRound.current) return;
    seenRound.current = l.round;
    setLog((xs) => [revealLine(v, name), ...xs].slice(0, 6));
    setFresh(new Set(l.burns.map((b) => b.cell)));
    const t = window.setTimeout(() => setFresh(new Set()), 1400);
    const mineBurnt = l.burns.filter((b) => b.seat === seat);
    // burn pay comes only from a rival (2v2: the other team)
    const mate = mateSeatOf(v, seat);
    const onMine = l.burns.filter((b) => b.planter === seat && b.seat !== seat && b.seat !== mate);
    const banked = l.banked[meId] ?? 0;
    if (mineBurnt.length) {
      sfx.caught();
      const b = mineBurnt[0];
      showToast(b.planter < 0 ? `🔥 Digger ${diggerName(b.k)} hit a wild chilli` : b.planter === seat ? `🔥 Digger ${diggerName(b.k)} hit your own chilli` : `🔥 Digger ${diggerName(b.k)} burnt on ${name(v.seats[b.planter])}'s chilli`, 'bad');
    } else if (onMine.length) {
      sfx.truth();
      showToast(`🌶️ ${name(v.seats[onMine[0].seat])} burnt on your chilli: +2`, 'gold');
    } else if (banked > 0) {
      sfx.win();
      showToast(`🧺 You banked ${banked} basket${banked === 1 ? '' : 's'}`, 'good');
    } else if (l.burns.length) sfx.caught();
    else sfx.deal();
    return () => window.clearTimeout(t);
  }, [v.last?.round]);
  useEffect(() => {
    if (v.phase === 'play' && v.round === 1 && seated) showToast('🌶️ Chillies planted. Start digging!', 'gold');
  }, [v.phase]);

  const d = sel !== null ? diggers[sel] : undefined;
  const hot = useMemo(() => (live && !locked && v.phase === 'play' && d ? targetsOf(v, d) : null), [live, locked, v.phase, d?.cell, v.open.join(','), sel]);
  const holding = sel !== null && !!v.myHolding[sel];
  const sniffing = orders.some((o) => o.kind === 'sniff');
  const pickups = orders.filter((o) => o.kind === 'pickup').length;

  const act = async (m: MirchiMoveInput) => {
    setBusy(true);
    const ok = await send(m);
    setBusy(false);
    return ok;
  };
  const setOrder = (k: number, o: MirchiOrder) => {
    if (!live || locked || busy) return;
    setOrders((xs) => xs.map((x, i) => (i === k ? o : x)));
    setPlantMode(false);
    void send({ type: 'set', digger: k, order: o });
  };
  const nextDigger = (k: number) => {
    const n = diggers.length;
    for (let j = 1; j < n; j++) if (orders[(k + j) % n]?.kind === 'wait') return setSel((k + j) % n);
  };
  const tapCell = (cell: number) => {
    if (!live) return;
    if (v.phase === 'plant') {
      if (locked) return;
      if (picks.includes(cell)) return setPicks(picks.filter((c) => c !== cell));
      if (!plantable(v, cell)) return;
      if (picks.length >= need) return showToast(`You plant ${need} chillies`, '');
      sfx.play(1);
      return setPicks([...picks, cell]);
    }
    if (locked) return;
    if (sel !== null && hot) {
      const was = orders[sel];
      let o: MirchiOrder | null = null;
      if (plantMode && hot.plant.has(cell)) o = { kind: 'plant', cell };
      else if (!plantMode && hot.dig.has(cell)) o = { kind: 'dig', cell };
      else if (!plantMode && hot.walk.has(cell)) o = { kind: 'walk', to: cell };
      if (o) {
        sfx.play(1);
        setOrder(sel, same(was, o) ? WAIT : o);
        if (!same(was, o)) nextDigger(sel);
        return;
      }
    }
    const mineHere = diggers.find((x) => x.cell === cell);
    if (mineHere) {
      setSel(mineHere.k);
      setPlantMode(false);
    }
  };
  const lock = async () => {
    if (!live || locked || busy) return;
    if (v.phase === 'plant') {
      if (picks.length !== need) return showToast(`Pick ${need - picks.length} more`, '');
      if (await act({ type: 'plant', cells: picks })) sfx.pass();
      return;
    }
    if (await act({ type: 'lock', orders })) sfx.pass();
  };

  // what the selected digger can do besides the field
  const can = {
    pickup: !!d && isHome(v, d.cell) && !v.myHolding[d.k] && v.mySpares - pickups + (orders[d.k]?.kind === 'pickup' ? 1 : 0) > 0,
    plant: holding,
    sniff: v.sniffLeft.includes(meId) && (!sniffing || orders[sel ?? -1]?.kind === 'sniff'),
  };

  const waitingFor = v.seats.filter((id) => !v.out.includes(id) && !v.lock.locked.includes(id)).length;
  let status = '';
  if (view.phase === 'playing' && !v.over) {
    if (v.phase === 'plant') status = !seated ? 'Everyone is planting chillies' : locked ? `Planted. Waiting for ${waitingFor} more` : `Plant ${need} chillies: tap closed cells`;
    else if (!seated) status = `Round ${v.round} of ${v.rounds}: orders going in`;
    else if (locked) status = `Locked in. Waiting for ${waitingFor} more`;
    else status = 'Give each digger an order, then lock in';
  }
  const chosen = v.phase === 'plant' ? (locked ? v.myChillies : picks) : [];
  return {
    seat, seated, live, locked, left, need, diggers, busy, picks: new Set(chosen), setPicks, sel, setSel, plantMode, setPlantMode, orders, hot,
    toast, log, fresh, can, status, setOrder, tapCell, lock, orderCell,
  };
}

export type MirchiState = ReturnType<typeof useMirchi>;
