// Jhoomar's sample board: one small chandelier (and one for three players), drawn by the game's own board. What falls and every point come from the game's own rules
import { useEffect, useMemo, useRef, type CSSProperties } from 'react';
import { JhoomarBoard } from '../../games/jhoomar/JhoomarBoard';
import { beadColor, snipPreview } from '../../games/jhoomar/logic';
import { JHOOMAR_CUT, JHOOMAR_GOLD_POINTS, JHOOMAR_HANGING, JHOOMAR_RIVAL, jhoomarColour, jhoomarFalls, jhoomarLegal, type JhoomarBead, type JhoomarThread } from '../../types';
import type { LearnPop } from '../types';

/** beads by place (A1 is top left): 0 you, 1 Asha, 2 Ravi, -1 gold; threads by their two ends (row 0 is the ceiling) */
interface Lamp {
  beads: Record<string, number>;
  threads: string[];
}
/** a raid, a gold bead, a bead on two threads (C1) and a big fall (A) are all one cut away */
const TWO: Lamp = {
  beads: { A1: 0, B1: 1, C1: 0, D1: 1, A2: 1, B2: 0, C2: -1, D2: 0, A3: -1, D3: 1 },
  threads: 'A0-A1 B0-B1 C0-C1 D0-D1 B1-C1 A1-A2 B1-B2 C1-C2 D1-D2 A2-A3 D2-D3'.split(' '),
};
const THREE: Lamp = {
  beads: { A1: 0, B1: 2, C1: 0, D1: 2, A2: 1, B2: 0, C2: 1, D2: -1, A3: 2, D3: 1 },
  threads: 'A0-A1 B0-B1 C0-C1 D0-D1 A1-A2 B1-B2 C1-C2 D1-D2 A2-A3 D2-D3'.split(' '),
};
const COLS = 4;
const ROWS = 3;

/** who cuts (0 is you) and which thread: "A1-A2", from the ceiling "A0-A1" */
export type Cut = [seat: number, thread: string];

export interface JhoomarScene {
  /** the cuts so far, in order */
  cuts?: Cut[];
  /** your turn: the threads you may cut glow */
  mine?: boolean;
  /** the thread you tapped: what would fall is dashed */
  pick?: string;
  /** three players on their own chandelier */
  three?: boolean;
  /** 2 vs 2: partners share a colour */
  teams?: boolean;
  lastcut?: boolean;
}

/** the chandelier after the scene's cuts, played as on the server: the fallen beads, the cut thread and every thread at a fallen bead are gone */
export function played(s: JhoomarScene) {
  const lamp = s.three ? THREE : TWO;
  const names = Object.keys(lamp.beads);
  let beads: JhoomarBead[] = names.map((n) => ({ cell: (Number(n[1]) - 1) * COLS + n.charCodeAt(0) - 65, owner: lamp.beads[n], alive: true }));
  let threads: JhoomarThread[] = lamp.threads.map((t) => ({ a: names.indexOf(t.slice(0, 2)), b: names.indexOf(t.slice(3)), alive: true }));
  const basket = Array.from({ length: s.teams ? 4 : s.three ? 3 : 2 }, () => 0);
  let fell: number[] = [];
  for (const [seat, name] of s.cuts ?? []) {
    const cut = lamp.threads.indexOf(name);
    const p = snipPreview(beads, threads, jhoomarColour(seat, !!s.teams), cut, !!s.lastcut);
    fell = p.fell;
    const gone = new Set(fell);
    basket[seat] += p.gained;
    beads = beads.map((b, i) => (gone.has(i) ? { ...b, alive: false } : b));
    threads = threads.map((t, k) => (k === cut || gone.has(t.a) || gone.has(t.b) ? { ...t, alive: false } : t));
  }
  return { lamp, names, beads, threads, basket, fell };
}

/** everyone's points now: the basket and the own beads still hanging (Last cut: only the cuts) */
export function points(s: JhoomarScene): number[] {
  const { beads, basket } = played(s);
  return basket.map((n, seat) => n + (s.lastcut ? 0 : JHOOMAR_HANGING * beads.filter((b) => b.alive && b.owner === seat).length));
}

/** "🧺 3 + 📿 4 = 7": your basket and hanging beads */
export function sumOf(s: JhoomarScene): string {
  const all = points(s)[0];
  const basket = played(s).basket[0];
  return `🧺 ${basket} + 📿 ${all - basket} = ${all}`;
}

/** the selector of a bead's place ("A2") or a thread's ("A1-A2", "A0-A1"); it stays there after the fall. "A0": the ceiling over A */
export const at = (place: string): string => `[data-at="${place}"]`;
/** where the finger taps a thread: its very middle */
export const tapAt = (thread: string): string => at(`${thread}.`);

/** scissors on the scene's last cut, and its points: each on its bead, flying to its player */
export function signs(s: JhoomarScene): LearnPop[] {
  const { names, beads, fell } = played(s);
  const [who, thread] = s.cuts![s.cuts!.length - 1];
  const out: LearnPop[] = [{ at: at(`${thread}^`), text: '✂️' }];
  if (s.lastcut) return [...out, { at: at(`${thread}+`), text: `+${JHOOMAR_CUT}`, seat: who }];
  for (const i of fell) {
    const { owner } = beads[i];
    if (owner < 0) out.push({ at: at(names[i]), text: `+${JHOOMAR_GOLD_POINTS}`, seat: who });
    else if (owner === who) out.push({ at: at(names[i]), text: `−${JHOOMAR_HANGING}`, seat: who });
    else {
      // the lower seat's sign on the left, as their names stand
      const [mine, theirs] = who < owner ? ['<', '>'] : ['>', '<'];
      out.push({ at: at(names[i] + mine), text: `+${JHOOMAR_RIVAL}`, seat: who }, { at: at(names[i] + theirs), text: `−${JHOOMAR_HANGING}`, seat: owner });
    }
  }
  return out;
}

/** what the tapped thread would drop: a sign beside each bead (left of it, clear of the finger) */
export function preview(s: JhoomarScene): LearnPop[] {
  const { names, beads, fell } = played({ ...s, cuts: [...(s.cuts ?? []), [0, s.pick!]] });
  return fell.map((i) => ({ at: at(`${names[i]}<`), text: beads[i].owner < 0 ? `+${JHOOMAR_GOLD_POINTS}` : beads[i].owner ? `+${JHOOMAR_RIVAL}` : `−${JHOOMAR_HANGING}` }));
}

/** "+1" on every bead that still hangs, flying to its owner */
export function hangingPops(s: JhoomarScene): LearnPop[] {
  const { names, beads } = played(s);
  return beads.flatMap((b, i) => (b.alive && b.owner >= 0 ? [{ at: at(names[i]), text: `+${JHOOMAR_HANGING}`, seat: b.owner }] : []));
}

/** the places of beads and threads in the board's own measures (JhoomarBoard: 10 apart, 6 at the sides, a bead 2.7) */
function Places({ lamp }: { lamp: Lamp }) {
  const x = (n: string) => 6 + (n.charCodeAt(0) - 65) * 10;
  const y = (n: string) => Number(n[1]) * 10 || 2.2;
  const box = (name: string, cx: number, cy: number, w: number, h: number) => <rect key={name} data-at={name} x={cx - w / 2} y={cy - h / 2} width={w} height={h} />;
  return (
    <div className="jm-frame" style={{ position: 'absolute', top: 0, left: 0, visibility: 'hidden', '--jm-ratio': 42 / 36 } as CSSProperties} aria-hidden>
      <svg className="jm-svg" viewBox="0 0 42 36">
        {['A0', 'B0', 'C0', 'D0'].map((n) => box(n, x(n), y(n), 4, 2))}
        {Object.keys(lamp.beads).flatMap((n) => [box(n, x(n), y(n), 7.4, 7.4), box(`${n}<`, x(n) - 3.5, y(n), 1, 1), box(`${n}>`, x(n) + 3.5, y(n), 1, 1)])}
        {lamp.threads.flatMap((t) => {
          const [a, b] = t.split('-');
          const top = a.endsWith('0') ? 3.2 : y(a) + 2.7;
          const flat = a[1] === b[1];
          const [cx, cy, w, h] = flat ? [(x(a) + x(b)) / 2, y(a), 4.6, 3.2] : [x(b), (top + y(b) - 2.7) / 2, 3.2, y(b) - 2.7 - top];
          // the finger's place, the scissors' (over a flat thread, clear of the signs on its beads) and a sign's beside it
          return [box(t, cx, cy, w, h), box(`${t}.`, cx, cy, 1, 1), box(`${t}^`, cx, flat ? cy - 4 : cy, 1, 1), box(`${t}+`, cx + (cx > 30 ? -5 : 5), cy, 1, 1)];
        })}
      </svg>
    </div>
  );
}

export function JhoomarScenes({ scene }: { scene: JhoomarScene }) {
  const { lamp, beads, threads, fell } = useMemo(() => played(scene), [scene]);
  const pick = scene.pick ? lamp.threads.indexOf(scene.pick) : null;
  // the fall is shown only when the picture before was the same chandelier with that thread still there
  const before = useRef(scene);
  const last = useMemo(() => {
    const from = before.current.cuts ?? [];
    const cuts = scene.cuts ?? [];
    const next = cuts.length === from.length + 1 && from.every((c, i) => c[1] === cuts[i][1]) && !scene.three === !before.current.three;
    return { thread: next ? lamp.threads.indexOf(cuts[from.length][1]) : -1, fell: next ? fell : [], key: JSON.stringify(scene) };
  }, [scene]);
  useEffect(() => {
    before.current = scene;
  }, [scene]);
  return (
    <div style={{ position: 'relative' }}>
      <JhoomarBoard
        cols={COLS}
        rows={ROWS}
        beads={beads}
        threads={threads}
        mySeat={0}
        legal={new Set(scene.mine ? jhoomarLegal(beads, threads, 0) : [])}
        sel={pick}
        ghost={new Set(pick === null ? [] : jhoomarFalls(beads, threads, pick))}
        last={last}
        colorOf={(owner) => beadColor(owner, !!scene.teams)}
        label="Example chandelier"
      />
      <Places lamp={lamp} />
    </div>
  );
}
