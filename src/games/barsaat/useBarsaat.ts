// Barsaat's table state (byte-identical in Upright): picks and blocks, previews, the lock, the reveal's rings and pops, the log and the status line
import { useEffect, useMemo, useRef, useState } from 'react';
import { reducedMotion } from '../../lib/motion';
import type { BarsaatAction, BarsaatMoveInput, BarsaatView, RoomView } from '../../types';
import type { BoardPop } from './Board';
import { ACT_PAST, ACT_SIGN, baandhPlan, boardNow, canTap, cellName, countBlocks, flipsBetween, fmt, forMe, monsoonAfter, nadiPlan, paintOf, plus, type BarsaatBoardState } from './logic';

const ACT_VERB: Record<BarsaatAction['act'], string> = { dig: 'Dig', pile: 'Pile', dam: 'Dam' };

export type BarsaatTone = 'good' | 'bad' | 'gold' | 'info';

/** what the table plays and shows, so each app keeps its own sounds and banners */
export interface BarsaatFx {
  pick(): void;
  mud(): void;
  lock(): void;
  nope(): void;
  /** a reveal: rain (Nadi), dropped blocks or a monsoon (Baandh); mine = what I gained */
  reveal(monsoon: boolean, mine: number): void;
  say(text: string, tone: BarsaatTone, sub?: string, delay?: number): void;
  later(fn: () => void, ms: number): void;
}

/** "Asha", "Asha and Ravi", "Asha, Ravi and Meera" */
export const joinNames = (xs: string[]): string => (xs.length <= 1 ? (xs[0] ?? '') : `${xs.slice(0, -1).join(', ')} and ${xs[xs.length - 1]}`);

export function useBarsaat(view: RoomView, bv: BarsaatView, send: (move: BarsaatMoveInput) => Promise<boolean>, fx: BarsaatFx, name: (id: string) => string) {
  const me = view.meId;
  const mySeat = bv.seats.indexOf(me);
  const nadi = bv.mode === 'nadi';
  const playing = view.phase === 'playing' && !bv.over && bv.phase !== 'over';
  const inPlay = playing && mySeat >= 0 && !bv.out.includes(me);
  const iLocked = bv.lock.locked.includes(me) || !!bv.myLock;
  const build = bv.phase === 'build';
  const canLock = inPlay && build && !iLocked;
  const draftTurn = inPlay && bv.phase === 'draft' && bv.turnId === me;
  const myBlocks = bv.blocks[me] ?? 2;
  const hasDam = bv.damLeft.includes(me);

  const [sel, setSel] = useState<number | null>(null);
  const [act, setAct] = useState<BarsaatAction['act']>('dig');
  const [blocks, setBlocks] = useState<number[]>([]);
  const [busy, setBusy] = useState(false);
  const [pops, setPops] = useState<BoardPop[]>([]);
  const [rings, setRings] = useState<Map<number, string[]>>(new Map());
  const [log, setLog] = useState<string[]>([]);
  const useAct = act === 'dam' && !hasDam ? 'dig' : act;

  // a new round or draft pick: nothing chosen yet
  const stepKey = `${bv.phase}.${bv.round}.${bv.phase === 'draft' ? bv.fields.filter((f) => f >= 0).length : 0}`;
  useEffect(() => {
    setSel(null);
    setBlocks([]);
  }, [stepKey]);

  const now = useMemo(() => boardNow(bv), [bv.height, bv.fields, bv.mode]);
  const plan: BarsaatBoardState | null = useMemo(() => {
    if (!canLock) return null;
    if (nadi) return sel !== null ? nadiPlan(bv, { cell: sel, act: useAct }) : null;
    return blocks.length ? baandhPlan(bv, blocks) : null;
  }, [canLock, nadi, sel, useAct, blocks, now]);
  const flips = useMemo(() => (plan && nadi ? flipsBetween(now, plan) : new Set<number>()), [plan, now]);

  // badges: my plan, else what I locked
  const badges = new Map<number, { text: string; locked?: boolean }>();
  if (canLock && nadi && sel !== null) badges.set(sel, { text: ACT_SIGN[useAct] });
  if (canLock && !nadi) countBlocks(blocks).forEach((k, c) => badges.set(c, { text: `+${k}` }));
  if (bv.myLock && build) {
    if (bv.myLock.action) badges.set(bv.myLock.action.cell, { text: `🔒${ACT_SIGN[bv.myLock.action.act]}`, locked: true });
    countBlocks(bv.myLock.blocks).forEach((k, c) => badges.set(c, { text: `🔒+${k}`, locked: true }));
  }
  if (draftTurn && sel !== null) badges.set(sel, { text: '🚩' });

  const can = (i: number) => (canLock || draftTurn) && canTap(bv, i);
  const run = async (move: BarsaatMoveInput) => {
    if (busy) return false;
    setBusy(true);
    const ok = await send(move);
    setBusy(false);
    if (!ok) fx.nope();
    return ok;
  };

  const tap = (i: number) => {
    if (busy) return;
    if (draftTurn) {
      if (sel === i) return void takeField();
      fx.pick();
      return setSel(i);
    }
    if (!canLock || !canTap(bv, i)) return fx.nope();
    if (nadi) {
      fx.pick();
      return setSel((s) => (s === i ? null : i));
    }
    if (blocks.length >= myBlocks) {
      fx.nope();
      return fx.say('No blocks left', 'bad', 'Tap Clear to start again');
    }
    fx.mud();
    setBlocks((b) => [...b, i]);
  };
  const chooseAct = (a: BarsaatAction['act']) => {
    if (!canLock || (a === 'dam' && !hasDam)) return fx.nope();
    fx.mud();
    setAct(a);
  };
  const clear = () => {
    if (!blocks.length) return;
    fx.pick();
    setBlocks([]);
  };
  const lock = async () => {
    if (!canLock) return;
    if (nadi && sel === null) return fx.nope();
    if (!nadi && blocks.length !== myBlocks) return fx.nope();
    sentFor.current = bv.round;
    const ok = await run(nadi ? { type: 'lock', action: { cell: sel as number, act: useAct } } : { type: 'lock', blocks });
    if (ok) fx.lock();
  };
  const takeField = async () => {
    if (!draftTurn || sel === null) return;
    const ok = await run({ type: 'field', cell: sel });
    if (ok) fx.lock();
  };

  const nameOfSeat = (s: number) => name(bv.seats[s] ?? '');
  const addLog = (lines: string[]) => setLog((l) => [...lines, ...l].slice(0, 4));

  // was I still choosing when the step closed (then the server played for me)
  const wasChoosing = useRef(false);
  const sentFor = useRef(-1);
  const lastKey = bv.last ? `${bv.mode}.${bv.last.round}` : '';
  const seenKey = useRef(lastKey);
  useEffect(() => {
    const last = bv.last;
    if (!last || lastKey === seenKey.current) return;
    seenKey.current = lastKey;
    const still = reducedMotion();
    const seatColor = (s: number) => paintOf(bv, s);
    const ring = new Map<number, string[]>();
    const pop: BoardPop[] = [];
    bv.seats.forEach((id, s) => {
      const a = last.actions[id];
      if (a) {
        ring.set(a.cell, [...(ring.get(a.cell) ?? []), seatColor(s)]);
        pop.push({ key: `${lastKey}.${id}`, cell: a.cell, text: ACT_SIGN[a.act], color: seatColor(s) });
      }
      countBlocks(last.blocks[id] ?? []).forEach((k, c) => {
        ring.set(c, [...(ring.get(c) ?? []), seatColor(s)]);
        pop.push({ key: `${lastKey}.${id}.${c}`, cell: c, text: `+${k}`, color: seatColor(s) });
      });
    });
    setRings(ring);
    if (!still) setPops(pop);
    fx.later(() => {
      setRings((r) => (r === ring ? new Map() : r));
      setPops((p) => (p === pop ? [] : p));
    }, 2600);

    const mine = last.gained[me] ?? 0;
    const gains = bv.seats.filter((id) => !bv.out.includes(id)).map((id) => `${name(id)} ${plus(last.gained[id] ?? 0)}`);
    const scored = nadi || last.monsoon;
    fx.reveal(scored, mine);
    if (nadi) {
      const did = bv.seats.flatMap((id) => {
        const a = last.actions[id];
        return a ? [`${name(id)} ${ACT_PAST[a.act]} ${cellName(bv.size, a.cell)}`] : [];
      });
      addLog([`Rain after round ${last.round}: ${gains.join(', ')}`, ...(did.length ? [did.join(' · ')] : [])]);
    } else if (last.monsoon) {
      addLog([`Monsoon ×${monsoonAfter(last.round)} after round ${last.round}: ${gains.join(', ')}`]);
    } else {
      addLog([`Blocks dropped in round ${last.round}`]);
    }
    if (wasChoosing.current) fx.say("⏰ Time's up", 'bad', 'A move was made for you');
    else if (scored && mySeat >= 0) fx.say(nadi ? `🌧️ Rain after round ${last.round}` : `⛈️ Monsoon ×${monsoonAfter(last.round)}`, mine > 0 ? 'gold' : 'info', mine > 0 ? `${plus(mine)} for you` : 'Nothing for you this time', still ? 0 : 500);
  }, [lastKey]);
  useEffect(() => {
    wasChoosing.current = inPlay && build && !iLocked && sentFor.current !== bv.round;
  });

  // draft picks: "Asha takes a field"
  const fieldsSeen = useRef(bv.fields);
  useEffect(() => {
    const before = fieldsSeen.current;
    fieldsSeen.current = bv.fields;
    if (nadi || before === bv.fields || before.length !== bv.fields.length) return;
    const fresh = bv.fields.flatMap((f, i) => (f >= 0 && before[i] < 0 ? [f] : []));
    if (!fresh.length) return;
    fx.mud();
    addLog(fresh.map((s) => (bv.seats[s] === me ? 'You take a field' : `${nameOfSeat(s)} takes a field`)));
  }, [bv.fields]);

  // a new phase or the last round
  const phaseSeen = useRef(bv.phase);
  useEffect(() => {
    const was = phaseSeen.current;
    phaseSeen.current = bv.phase;
    if (was === 'draft' && bv.phase === 'build') fx.say('🧱 Fields set!', 'info', `Drop your blocks: ${bv.rounds} rounds`, 900);
  }, [bv.phase]);
  const roundSeen = useRef(bv.round);
  useEffect(() => {
    const was = roundSeen.current;
    roundSeen.current = bv.round;
    if (was !== bv.round && bv.round === bv.rounds && build && playing) fx.say('Last round!', 'info', nadi ? 'One more move each' : 'The big monsoon comes next', 2200);
  }, [bv.round]);

  // the lines under the board
  const waitFor = bv.seats.filter((id) => !bv.out.includes(id) && !bv.lock.locked.includes(id));
  const waiting = waitFor.length ? `Waiting for ${joinNames(waitFor.map(name))}` : 'The rain is coming';
  const myNow = mySeat >= 0 ? (bv.draining[mySeat] ?? now.score[mySeat] ?? 0) : 0;
  // 2v2: the previews add up my team (contestTeamSums), as the server pools them
  const duo = !!bv.teams;
  const teamNow = mySeat >= 0 ? forMe(bv, bv.draining.length ? bv.draining : now.score, mySeat) : 0;
  const teamPlan = plan && mySeat >= 0 ? forMe(bv, plan.score, mySeat) : 0;
  let status = '';
  let preview = '';
  if (bv.phase === 'draft' && playing) {
    if (draftTurn) {
      status = sel !== null ? `Field at ${cellName(bv.size, sel)}? Tap it again or Take field` : 'Your pick: tap a square for a field';
      if (sel !== null) preview = `This square holds ${fmt(Math.max(0, now.level[sel] - now.height[sel]))} water now`;
    } else status = bv.turnId ? `${name(bv.turnId)} is picking a field` : '';
  } else if (build && playing) {
    if (!inPlay) status = 'Everyone is choosing in secret';
    else if (iLocked) status = `Locked ✓ ${waiting}`;
    else if (nadi) status = sel === null ? 'Tap a land square: dig, pile or dam' : `${ACT_VERB[useAct]} ${cellName(bv.size, sel)}, then Lock in`;
    else status = blocks.length < myBlocks ? (myBlocks - blocks.length === 1 ? 'Drop 1 more block: tap a square' : `Drop ${myBlocks - blocks.length} blocks: tap squares`) : 'Lock in your blocks';
    if (mySeat >= 0 && duo) {
      if (nadi) preview = plan ? `Alone your team would drain ${fmt(teamPlan)} (now ${fmt(teamNow)})` : `Your team drains ${fmt(teamNow)} now`;
      else preview = plan ? `Your team's fields would hold ${fmt(teamPlan)} (now ${fmt(teamNow)})` : `Your team's fields hold ${fmt(teamNow)} now`;
    } else if (mySeat >= 0) {
      if (nadi) preview = plan ? `Alone you'd drain ${fmt(plan.score[mySeat])} (now ${fmt(myNow)})` : `You drain ${fmt(myNow)} now`;
      else preview = plan ? `Your fields would hold ${fmt(plan.score[mySeat])} (now ${fmt(myNow)})` : `Your fields hold ${fmt(myNow)} now`;
    }
  }
  const flipLine = flips.size ? (flips.size === 1 ? '1 square changes coast' : `${flips.size} squares change coast`) : '';

  return {
    me,
    mySeat,
    nadi,
    playing,
    inPlay,
    iLocked,
    canLock,
    draftTurn,
    myBlocks,
    hasDam,
    sel,
    act: useAct,
    blocks,
    busy,
    now,
    plan,
    shown: plan ?? now,
    flips,
    badges,
    rings,
    pops,
    log,
    status,
    preview,
    flipLine,
    can,
    tap,
    chooseAct,
    clear,
    lock,
    takeField,
    ready: nadi ? sel !== null : blocks.length === myBlocks,
  };
}

export type BarsaatState = ReturnType<typeof useBarsaat>;
