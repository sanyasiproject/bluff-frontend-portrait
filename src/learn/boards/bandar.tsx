// Bandar Aaya!'s sample board: the game's own courtyard, smaller. Rounds follow the server's rules (backend games/bandar/core.ts) with the game's shared functions
import '../../styles/learn-bandar.css';
import type { CSSProperties } from 'react';
import { BandarYard } from '../../games/bandar/BandarYard';
import { BANDAR_COLORS, bandarPlan, moveTargets } from '../../games/bandar/bits';
import { TEAM_COLORS } from '../../games/mindkit/sides';
import { cx } from '../../lib/cards';
import { BANDAR_BANANA_RADIUS, BANDAR_BANANA_ROUNDS, BANDAR_MOVES, BANDAR_SNATCH, bandarKidStep, bandarPreview, gridKing, type BandarKid, type BandarMonkey, type BandarView } from '../../types';

export const NAMES = ['You', 'Asha', 'Ravi', 'Meera', 'Kabir'];
const MARKS = ['Y', 'A', 'R', 'M', 'K'];

/** the courtyard and everything on it; an absent kid has cell -1 */
export interface Yard {
  size: number;
  trees: boolean[];
  gates: number[];
  homes: number[];
  mangoes: number[];
  kids: BandarKid[];
  monkeys: BandarMonkey[];
}
/** a line from one square to another: who is nearer */
interface Line {
  from: number;
  to: number;
  text?: string;
  /** the longer one: grey */
  far?: boolean;
  /** an arrow head: somebody goes there */
  go?: boolean;
  color?: string;
}
export interface BandarScene extends Yard {
  /** your squares glow */
  can?: boolean;
  /** the square you picked; red when a monkey would catch you there */
  sel?: number;
  /** arrows and dashed rings: where each monkey goes next */
  next?: boolean;
  /** the squares your banana reaches, in yellow */
  reach?: boolean;
  lines?: Line[];
  /** the buttons under the yard: your banana (`on`: it flies this round) and Lock in */
  keys?: { banana?: 'ready' | 'on'; done?: boolean };
  clock?: number;
  teams?: boolean;
  /** 2 vs 2: the mangoes of both teams */
  bank?: [number, number];
}

export const cell = (i: number): string => `.bn-yard > :nth-child(${i + 1})`;
/** where a sign stands: at the upper edge of a square; two signs: left and right */
export const over = (i: number, side: '' | 'l' | 'r' = ''): string => `[data-over="${i}${side}"]`;
export const key = (k: 'banana' | 'lock'): string => `[data-key="${k}"]`;

interface Round {
  /** all kids have moved, no monkey yet */
  moved: Yard;
  /** the monkeys have gone: whoever is caught or fights shares a square */
  met: Yard;
  /** monkeys that fought have run home, maybe onto a kid */
  back: Yard;
  /** the round is over */
  end: Yard;
  caught: number[];
  picked: number[];
  /** monkeys that fought and went home */
  sent: number[];
  /** mangoes lost, by seat */
  lost: number[];
}
/** one round: `to` is every kid's square; `drop` where the lost mangoes fall, `grow` where new ones come (both random in the game) */
export function play(y: Yard, to: number[], opt: { banana?: boolean; drop?: number[]; grow?: number[] } = {}): Round {
  const me = y.kids[0];
  const start = y.monkeys.map((m) => ({ ...m, pinned: opt.banana && gridKing(y.size, m.cell, me.cell) <= BANDAR_BANANA_RADIUS ? BANDAR_BANANA_ROUNDS : m.pinned }));
  const kids = y.kids.map((k, i) => ({ ...k, cell: k.cell < 0 ? -1 : to[i], banana: k.banana && !(opt.banana && i === 0) }));
  const caught = new Set<number>();
  const home = new Set<number>();
  // a kid that walks onto a monkey
  kids.forEach((k, i) =>
    start.forEach((m, j) => {
      if (m.cell === k.cell) {
        caught.add(i);
        home.add(j);
      }
    }),
  );
  const step = bandarPreview(y.size, y.trees, start, kids);
  const next = step.map((c, j) => (home.has(j) ? start[j].home : c));
  // monkeys on one square: all but the first go home
  const sent = next.flatMap((c, j) => (next.indexOf(c) < j ? [j] : []));
  const then = next.map((c, j) => (sent.includes(j) ? start[j].home : c));
  const landed = new Set<number>();
  then.forEach((c, j) =>
    kids.forEach((k, i) => {
      if (k.cell === c && !caught.has(i)) {
        caught.add(i);
        landed.add(j);
      }
    }),
  );
  const free = (i: number) => kids[i].cell >= 0 && !caught.has(i);
  const picked = kids.flatMap((k, i) => (free(i) && y.mangoes.includes(k.cell) && !kids.some((o, x) => x !== i && free(x) && o.cell === k.cell) ? [i] : []));
  const lost = kids.map((k, i) => (caught.has(i) ? Math.min(BANDAR_SNATCH, k.mangoes) : 0));
  const pinned = (m: BandarMonkey) => Math.max(0, m.pinned - 1);
  return {
    moved: { ...y, kids, monkeys: start },
    met: { ...y, kids, monkeys: start.map((m, j) => ({ ...m, cell: home.has(j) ? m.cell : step[j], pinned: pinned(m) })) },
    back: { ...y, kids, monkeys: start.map((m, j) => ({ ...m, cell: then[j], pinned: pinned(m) })) },
    end: {
      ...y,
      kids: kids.map((k, i) => ({ ...k, cell: caught.has(i) ? y.gates[i] : k.cell, mangoes: k.mangoes + (picked.includes(i) ? 1 : 0) - lost[i] })),
      monkeys: start.map((m, j) => ({ ...m, cell: landed.has(j) ? m.home : then[j], pinned: pinned(m) })),
      mangoes: [...y.mangoes.filter((c) => !picked.some((i) => kids[i].cell === c)), ...(opt.drop ?? []), ...(opt.grow ?? [])],
    },
    caught: [...caught].sort(),
    picked,
    sent,
    lost,
  };
}

/** whoever shares a square stands side by side, so that all can be seen */
function spread(y: Yard): Pick<Yard, 'kids' | 'monkeys'> {
  const all = [...y.monkeys, ...y.kids].map((p) => p.cell);
  const place = (c: number, at: number) => {
    const n = c < 0 ? 1 : all.filter((x) => x === c).length;
    if (n < 2) return c;
    const before = all.slice(0, at).filter((x) => x === c).length;
    const left = c % y.size === 0 ? 0 : (n - 1) / 2;
    return c + (before - left) * 0.46;
  };
  return {
    monkeys: y.monkeys.map((m, j) => ({ ...m, cell: place(m.cell, j) })),
    kids: y.kids.map((k, i) => ({ ...k, cell: place(k.cell, y.monkeys.length + i) })),
  };
}

const at = (size: number, i: number) => ({ x: (i % size) + 0.5, y: Math.floor(i / size) + 0.5 });

/** lines over the yard, from the edge of one piece to the edge of the other */
function Lines({ size, lines }: { size: number; lines: Line[] }) {
  return (
    <svg className="lxbn-lines" viewBox={`0 0 ${size} ${size}`} aria-hidden>
      {lines.map((l, k) => {
        const a = at(size, l.from);
        const b = at(size, l.to);
        const d = Math.hypot(b.x - a.x, b.y - a.y);
        const [ux, uy] = [(b.x - a.x) / d, (b.y - a.y) / d];
        const near = l.go ? 0.36 : 0.44;
        const [x1, y1, x2, y2] = [a.x + ux * near, a.y + uy * near, b.x - ux * (l.go ? 0.2 : 0.42), b.y - uy * (l.go ? 0.2 : 0.42)];
        const tip = l.go ? `M${x2} ${y2} l${-ux * 0.24 - uy * 0.15} ${-uy * 0.24 + ux * 0.15} M${x2} ${y2} l${-ux * 0.24 + uy * 0.15} ${-uy * 0.24 - ux * 0.15}` : '';
        return <path key={k} className={cx(l.far && 'far', l.go && 'go')} style={l.color ? { stroke: l.color } : undefined} d={`M${x1} ${y1} L${x2} ${y2} ${tip}`} />;
      })}
    </svg>
  );
}

export function BandarScenes({ scene: s }: { scene: BandarScene }) {
  const colors = s.kids.map((_, i) => (s.teams ? TEAM_COLORS[i % 2] : BANDAR_COLORS[i]));
  const v = s as unknown as BandarView;
  const from = s.kids[0].cell;
  const to = s.sel ?? from;
  const move = BANDAR_MOVES.findIndex((_, k) => bandarKidStep(s.size, s.trees, from, k) === to);
  const plan = from >= 0 && move >= 0 ? bandarPlan(v, 0, move, s.keys?.banana === 'on') : null;
  const shown = spread(s);
  return (
    <div className="lxbn">
      <div className={cx('lxbn-in', s.keys && 'keyed', s.size > 7 && 'big')}>
        {s.bank && (
          <div className="lxbn-bank">
            {s.bank.map((n, t) => (
              <span key={t} style={{ '--pc': TEAM_COLORS[t] } as CSSProperties}>
                <b>{t ? 'Asha + Meera' : 'You + Ravi'}</b> <b className="lxbn-sum">{n}</b>
              </span>
            ))}
          </div>
        )}
        <div className="bn-frame">
          <div className="lxbn-yard">
            <BandarYard
              size={s.size}
              trees={s.trees}
              gates={s.gates}
              homes={s.homes}
              mangoes={s.mangoes}
              kids={shown.kids}
              monkeys={shown.monkeys}
              colors={colors}
              marks={MARKS}
              me={0}
              targets={s.can ? moveTargets(v, 0) : undefined}
              sel={s.sel ?? null}
              ghosts={s.next ? (plan?.next ?? null) : null}
              danger={!!plan?.caught}
              pinFrom={s.reach ? from : null}
            />
            {s.mangoes.filter((c) => s.kids.some((k) => k.cell === c) && [...s.kids, ...s.monkeys].filter((p) => p.cell === c).length > 1).map((c) => (
              <i key={c} className="lxbn-top" style={{ '--n': s.size, left: `${(at(s.size, c).x / s.size) * 100}%`, top: `${(at(s.size, c).y / s.size) * 100}%` } as CSSProperties}>
                🥭
              </i>
            ))}
            {s.lines && <Lines size={s.size} lines={s.lines} />}
            <div className="lxbn-over" style={{ '--n': s.size } as CSSProperties} aria-hidden>
              {s.trees.map((_, i) => (
                <span key={i}>
                  {['', 'l', 'r'].map((side) => (
                    <i key={side} data-over={`${i}${side}`} className={side} />
                  ))}
                </span>
              ))}
            </div>
          </div>
        </div>
        {(s.keys || s.clock !== undefined) && (
          <div className={cx('lxbn-keys', s.keys?.done && 'done')}>
            {s.clock !== undefined && <span className="lxbn-clock">{`⏱ ${s.clock}s`}</span>}
            {s.keys?.banana && (
              <span data-key="banana" className={cx('lxbn-key', s.keys.banana)}>
                {s.keys.banana === 'on' ? '🍌 Throw!' : '🍌 Banana'}
              </span>
            )}
            {s.keys && (
              <span data-key="lock" className="lxbn-key go">
                Lock in
              </span>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
