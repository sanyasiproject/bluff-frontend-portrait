// Dhoop Chhaon's table state (byte-identical in Upright): my plan of up to two actions, the sunshine preview, the lock, the reveal's pops, the log and the status line
import { useEffect, useMemo, useRef, useState } from 'react';
import { reducedMotion } from '../../lib/motion';
import { DHOOP_ACTIONS, dhoopCost, type DhoopAction, type DhoopMoveInput, type DhoopView, type RoomView } from '../../types';
import { badgeText, type BoardBadge, type BoardPop } from './Board';
import { KIND_NAME, cellName, checkDraft, dhoopTeam, kindAt, dayOf, fallWord, joinNames, phaseName, pieceColor, planLine, saleValue, sunPreview, tapDraft, type DhoopBoardNow } from './logic';

export type DhoopTone = 'good' | 'bad' | 'gold' | 'info';

/** what the table plays and shows, so each app keeps its own sounds and banners */
export interface DhoopFx {
  pick(kind: DhoopAction['kind']): void;
  undo(): void;
  lock(): void;
  nope(): void;
  /** a phase revealed: sold = someone sold, mine = my sale points */
  reveal(sold: boolean, mine: number): void;
  say(text: string, tone: DhoopTone, sub?: string, delay?: number): void;
  later(fn: () => void, ms: number): void;
}

const PAST: Record<DhoopAction['kind'], string> = { plant: 'planted', grow: 'grew', sell: 'sold' };

export function useDhoop(view: RoomView, dv: DhoopView, send: (move: DhoopMoveInput) => Promise<boolean>, fx: DhoopFx, name: (id: string) => string) {
  const me = view.meId;
  const mySeat = dv.seats.indexOf(me);
  const playing = view.phase === 'playing' && !dv.over;
  const inPlay = playing && mySeat >= 0 && !dv.out.includes(me);
  const iLocked = dv.lock.locked.includes(me) || !!dv.myLock;
  const canLock = inPlay && !iLocked;
  const mySun = dv.sun[me] ?? 0;

  const [draft, setDraft] = useState<DhoopAction[]>([]);
  const [busy, setBusy] = useState(false);
  const [pops, setPops] = useState<BoardPop[]>([]);
  const [bumped, setBumped] = useState<Set<number>>(new Set());
  const [log, setLog] = useState<string[]>([]);

  // a new phase: nothing planned yet
  useEffect(() => setDraft([]), [dv.moves]);

  const real: DhoopBoardNow = useMemo(() => ({ owner: dv.owner, height: dv.height }), [dv.owner, dv.height]);
  const plan = canLock ? draft : (dv.myLock ?? []);
  const check = useMemo(() => checkDraft(dv, mySeat, mySun, plan), [real, plan, mySeat, mySun]);
  const shown = check.list.length ? check.board : real;
  const sun = mySeat >= 0 && !dv.over ? sunPreview(shown, dv.size, dv.phase, mySeat, dhoopTeam(dv)) : null;

  const badges = new Map<number, BoardBadge>();
  check.list.forEach((a, k) => {
    const sale = a.kind === 'sell' ? ` +${saleValue(dv, a.cell)}` : '';
    badges.set(a.cell, { text: `${badgeText(k, a.kind, !canLock)}${sale}`, locked: !canLock });
  });

  const nameOfSeat = (s: number) => name(dv.seats[s] ?? '');
  let preview = '';
  let shadeLine = '';
  if (sun && inPlay) {
    preview = `${check.list.length && canLock ? 'With this plan you' : 'You'} earn +${sun.earn} ☀️ at ${phaseName(dv.phase).toLowerCase()}'s end`;
    const rivals = [...new Set(sun.shaded.filter((s) => s.by !== mySeat).map((s) => s.by))];
    const own = sun.shaded.filter((s) => s.by === mySeat);
    if (rivals.length) shadeLine = `Shaded by ${joinNames(rivals.map((s) => `${nameOfSeat(s)}'s ${KIND_NAME[Math.max(...sun.shaded.filter((x) => x.by === s).map((x) => x.byHeight))]}`))}`;
    else if (own.length) shadeLine = `Your own ${KIND_NAME[own[0].byHeight]} shades ${own.length === 1 ? 'a piece' : `${own.length} pieces`} of yours`;
    else if (sun.earn > 0) shadeLine = 'All your pieces are in the sun';
  }
  const line = canLock ? planLine(dv, check.list) : '';

  // each reveal: sale pops, the changed pieces bump, the log
  const seen = useRef(dv.last?.phase ?? -1);
  useEffect(() => {
    const last = dv.last;
    if (!last || last.phase === seen.current) return;
    seen.current = last.phase;
    const still = reducedMotion();
    const changed = new Set<number>();
    const fresh: BoardPop[] = [];
    const said: string[] = [];
    for (const id of dv.seats) {
      const acts = last.actions[id] ?? [];
      const seat = dv.seats.indexOf(id);
      for (const a of acts) {
        if (a.done) changed.add(a.cell);
        if (a.done && a.kind === 'sell') fresh.push({ key: `${last.phase}.${a.cell}`, cell: a.cell, text: `+${last.sold[id] ?? ''}`, color: pieceColor(dv, seat) });
      }
      if (!dv.out.includes(id) && last.actions[id]) {
        const done = acts.filter((a) => a.done).map((a) => `${PAST[a.kind]} ${cellName(dv.size, a.cell)}`);
        const bounced = acts.filter((a) => !a.done).length;
        said.push(`${name(id)} ${done.length ? done.join(', ') : 'waited'}${bounced ? ' (a clash, refunded)' : ''}`);
      }
    }
    const sunLine = `Sunshine: ${dv.seats.filter((id) => !dv.out.includes(id)).map((id) => `${name(id)} +${last.income[id] ?? 0}`).join(' · ')}`;
    setLog((l) => [`${phaseName(last.phase)}: ${said.join(' · ')}`, sunLine, ...l].slice(0, 4));
    if (!still) {
      setBumped(changed);
      setPops(fresh);
      fx.later(() => setPops((p) => p.filter((x) => !x.key.startsWith(`${last.phase}.`))), 2300);
    }
    const mine = last.sold[me] ?? 0;
    fx.reveal(Object.keys(last.sold).length > 0, mine);
    const clash = (last.actions[me] ?? []).some((a) => !a.done);
    if (mine > 0) fx.say(`💰 +${mine} for your tower`, 'gold', `The tariff drops to ${dv.tariff}`, 300);
    else if (clash) fx.say('Clash! Someone planted on the same cell', 'bad', 'Nobody planted there; your sunshine came back', 300);
    else if (!dv.over && dv.phase % 3 === 0) fx.say(`Day ${dayOf(dv.phase)} · ${phaseName(dv.phase)}`, 'info', `Shadows fall ${fallWord(dv.phase)}`, 400);
  }, [dv.last?.phase]);

  // cells I can tap now: a planned one (to take it back), or one whose action is allowed and affordable next
  const open = useMemo(() => {
    const out = new Set<number>();
    if (!canLock) return out;
    for (const a of check.list) out.add(a.cell);
    if (check.list.length >= DHOOP_ACTIONS) return out;
    const b = check.board;
    b.owner.forEach((_, i) => {
      const kind = kindAt(b, mySeat, i);
      if (!kind || out.has(i)) return;
      const cost = dhoopCost(b.owner, b.height, dv.size, mySeat, { kind, cell: i });
      if (cost !== null && check.total + cost <= mySun) out.add(i);
    });
    return out;
  }, [canLock, check, mySeat, mySun]);
  const can = (i: number) => !busy && open.has(i);
  const tap = (i: number) => {
    if (!canLock || busy) return;
    const res = tapDraft(dv, mySeat, mySun, draft, i);
    if (res.error) {
      fx.nope();
      fx.say(res.error, 'bad');
      return;
    }
    const added = res.draft.find((a) => a.cell === i);
    if (added) fx.pick(added.kind);
    else fx.undo();
    setDraft(res.draft);
  };
  const clear = () => {
    fx.undo();
    setDraft([]);
  };
  const lock = async () => {
    if (!canLock || busy) return;
    setBusy(true);
    const ok = await send({ type: 'lock', actions: check.list.map(({ kind, cell }) => ({ kind, cell })) });
    setBusy(false);
    if (ok) fx.lock();
    else fx.nope();
  };

  const waitingIds = dv.seats.filter((id) => !dv.out.includes(id) && !dv.lock.locked.includes(id) && id !== me);
  let status = '';
  if (playing) {
    if (canLock) status = busy ? 'Locking…' : check.list.length ? 'Lock in your plan' : 'Tap cells to plan up to 2 actions, then Lock in';
    else if (inPlay) status = waitingIds.length ? `Locked ✓ Waiting for ${joinNames(waitingIds.map(name))}` : 'Locked ✓ The sun moves…';
    else status = 'Everyone is planning in secret';
  }
  return { playing, inPlay, canLock, busy, open, draft: check.list, total: check.total, mySun, shown, real, badges, preview, shadeLine, line, status, log, pops, bumped, can, tap, clear, lock };
}

export type DhoopState = ReturnType<typeof useDhoop>;
