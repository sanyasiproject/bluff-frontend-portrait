import { dartScore, type DartThrow, type DartsView } from '../../types';
import { PREVIEW_IDS } from '../previewKit';

// Dev only: the server's Darts rules for the preview: rounds from the same first seat, hitting zero waits for the round,
// same-round finishers have a bull-off (one dart each, closest places higher, exact ties throw again)

/** the address the page opened with: the app may tidy the address bar before this chunk loads */
export const startQuery = () => new URLSearchParams(new URL((performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined)?.name ?? location.href).search);

/** &n=2..8 seats (4 by default) */
export const IDS = PREVIEW_IDS.slice(0, Math.min(8, Math.max(2, Number(startQuery().get('n')) || 4)));

/** the seats past the first four: some points left, still throwing */
const extraLeft = () => Object.fromEntries(IDS.slice(4).map((id, i) => [id, 90 + i * 17]));

export function startView(perTurn: number): DartsView {
  return { start: 301, perTurn, round: 1, waiting: [], bullOff: null, left: Object.fromEntries(IDS.map((id) => [id, 301])), turnId: 'me', thrown: [], turnStart: 301, last: null, places: {} };
}

/** a bull-off in progress: Priya and Meera have thrown, my dart decides it (Raju plays on for 4th) */
export function bullOffView(): DartsView {
  const b1: DartThrow = { seq: 41, playerId: 'b1', x: 0.05, y: 0.09, ...dartScore(0.05, 0.09), dart: 1, bust: false, dist: 0.103 };
  const b3: DartThrow = { seq: 42, playerId: 'b3', x: -0.21, y: 0.02, ...dartScore(-0.21, 0.02), dart: 1, bust: false, dist: 0.211 };
  return {
    start: 301,
    perTurn: 1,
    round: 7,
    waiting: [],
    bullOff: { ids: ['b1', 'b3', 'me'], thrown: [b1, b3], place: 1, round: 1 },
    left: { me: 0, b1: 0, b2: 64, b3: 0, ...extraLeft() },
    turnId: 'me',
    thrown: [],
    turnStart: 0,
    last: b3,
    places: {},
  };
}

const placed = (dv: DartsView) => Object.keys(dv.places).length;
/** still throwing ordinary turns */
const active = (dv: DartsView) => IDS.filter((id) => !dv.places[id] && !dv.waiting.includes(id));

/** the next seat after `from` this round (no wrapping) */
function nextInRound(dv: DartsView, from: string): string | null {
  const live = active(dv);
  return live.find((id) => IDS.indexOf(id) > IDS.indexOf(from)) ?? null;
}

/** a new round from the first seat, or the game's end when one player is left */
function newRound(dv: DartsView): DartsView {
  const live = active(dv);
  const places = { ...dv.places };
  if (live.length <= 1) {
    if (live[0]) places[live[0]] = placed(dv) + 1;
    return { ...dv, places, turnId: null, thrown: [] };
  }
  return { ...dv, round: dv.round + 1, turnId: live[0], thrown: [], turnStart: dv.left[live[0]] };
}

/** the round is over: one finisher is placed, two or more go to a bull-off */
function endRound(dv: DartsView): DartsView {
  if (dv.waiting.length === 1) return newRound({ ...dv, places: { ...dv.places, [dv.waiting[0]]: placed(dv) + 1 }, waiting: [] });
  if (dv.waiting.length > 1) return { ...dv, bullOff: { ids: [...dv.waiting], thrown: [], place: placed(dv) + 1, round: 1 }, waiting: [], turnId: dv.waiting[0], thrown: [] };
  return newRound(dv);
}

/** everyone in the bull-off has thrown: closest places higher; an exact tie for closest throws again */
export function settleBullOff(dv: DartsView): DartsView {
  const bo = dv.bullOff!;
  const darts = [...bo.thrown].sort((a, b) => (a.dist ?? 9) - (b.dist ?? 9));
  const best = darts.filter((d) => d.dist === darts[0].dist);
  if (best.length > 1) {
    const ids = bo.ids.filter((id) => best.some((d) => d.playerId === id));
    return { ...dv, bullOff: { ids, thrown: [], place: bo.place, round: bo.round + 1 }, turnId: ids[0] };
  }
  const places = { ...dv.places };
  darts.forEach((d, i) => (places[d.playerId] = bo.place + i));
  return newRound({ ...dv, places, bullOff: null });
}

/** the newest dart's number: it never goes back, also when a dart is taken back */
let newest = 0;

/** a dart lands at (x, y) for whoever's turn it is */
export function throwDart(dv: DartsView, x: number, y: number): DartsView {
  const pid = dv.turnId!;
  const s = dartScore(x, y);
  const seq = (newest = Math.max(newest, dv.last?.seq ?? 0) + 1);
  if (dv.bullOff) {
    const bo = dv.bullOff;
    const last: DartThrow = { seq, playerId: pid, x, y, ...s, dart: 1, bust: false, dist: Math.round(Math.hypot(x, y) * 1000) / 1000 };
    const thrown = [...bo.thrown, last];
    // the last one in: the server holds the picture a moment (the preview settles it after)
    const next = bo.ids.find((id) => !thrown.some((d) => d.playerId === id)) ?? pid;
    return { ...dv, last, bullOff: { ...bo, thrown }, turnId: next };
  }
  const after = dv.left[pid] - s.score;
  const bust = after < 0;
  const dart = dv.thrown.length + 1;
  const last: DartThrow = { seq, playerId: pid, x, y, ...s, dart, bust };
  const left = { ...dv.left, [pid]: bust ? dv.turnStart : after };
  let next: DartsView = { ...dv, left, last, thrown: [...dv.thrown, last] };
  if (after === 0) next = { ...next, waiting: [...next.waiting, pid] };
  if (!bust && after !== 0 && dart < dv.perTurn) return next;
  const turnId = nextInRound(next, pid);
  return turnId ? { ...next, turnId, thrown: [], turnStart: left[turnId] } : endRound({ ...next, thrown: [] });
}

/** everyone in the bull-off has thrown this round */
export const bullOffDone = (dv: DartsView) => !!dv.bullOff && dv.bullOff.ids.every((id) => dv.bullOff!.thrown.some((d) => d.playerId === id));
