// Staircase Nim's sample stairs: the game's own stairs on its felt; above them who plays and whose turn it is, below them the move buttons
import '../../styles/learn-staircase.css';
import { useEffect, useRef, useState, type CSSProperties, type RefObject } from 'react';
import { CountDock } from '../../games/mindkit/Dock';
import { TEAM_COLORS } from '../../games/mindkit/sides';
import { Stairs } from '../../games/staircase/Stairs';
import { cx } from '../../lib/cards';
import { PARTY_COLORS } from '../../types';

export const NAMES = ['You', 'Asha', 'Ravi', 'Meera'];

export interface StaircaseScene {
  /** coins on each step; steps[0] is step 1, the lowest */
  steps: number[];
  ground: number;
  players: number;
  /** whose turn it is (seat); null when a round or the game is over */
  turn: number | null;
  /** 2 vs 2: you and Ravi, Asha and Meera */
  teams?: boolean;
  /** the move just made */
  last?: { seq: number; seat: number; step: number; count: number };
  /** the coins you picked: which step, how many */
  pick?: [step: number, count: number];
  /** the buttons under the stairs, or what to tap */
  dock?: boolean;
  /** big words over the stairs */
  line?: string;
  /** beside a name: a place, or that the player is gone */
  marks?: Record<number, string>;
  /** no longer playing: left, or won a round */
  out?: number[];
}

/** the selectors of a step, its number, the ground, a player's name, the buttons; and where the finger taps the coins of a step */
export const step = (n: number): string => `.mk-stair-row > :nth-child(${n + 1})`;
export const block = (n: number): string => `${step(n)} .mk-block`;
export const coins = (n: number): string => `${step(n)} .mk-pile`;
export const tapAt = (n: number): string => `[data-tap="${n}"]`;
export const GROUND = '.mk-ground';
export const who = (seat: number): string => `[data-who="${seat}"]`;
export const MORE = '.mk-stepper .mk-btn:last-child';
export const GO = '[data-tap="go"]';

/** the stairs at the start of a sample */
export const stairs = (steps: number[], more: Partial<StaircaseScene> = {}): StaircaseScene => ({ steps, ground: 0, players: 2, turn: 0, ...more });

/** the next player still in, round the table */
function after(s: StaircaseScene, seat: number): number {
  for (let k = 1; k <= s.players; k++) if (!s.out?.includes((seat + k) % s.players)) return (seat + k) % s.players;
  return seat;
}

/** one move as the server makes it: the coins go one step down, from step 1 to the ground; then the next player's turn */
export function move(s: StaircaseScene, from: number, count: number): StaircaseScene {
  const seat = s.turn ?? 0;
  if (count < 1 || count > s.steps[from - 1]) throw new Error(`staircase sample: ${count} coins from step ${from}`);
  const steps = s.steps.map((n, i) => (i === from - 1 ? n - count : i === from - 2 ? n + count : n));
  return {
    ...s,
    steps,
    ground: s.ground + (from === 1 ? count : 0),
    turn: steps.some((n) => n > 0) ? after(s, seat) : null,
    last: { seq: (s.last?.seq ?? 0) + 1, seat, step: from, count },
    pick: undefined,
    line: undefined,
  };
}

const colorOf = (s: StaircaseScene, seat: number): string => (s.teams ? TEAM_COLORS[seat % 2] : PARTY_COLORS[seat]);

/** a column of the board: its middle, the top of its coins and the top of its wood */
interface Spot {
  x: number;
  coins: number;
  wood: number;
}

/** where the columns are; the stairs size themselves first, so it looks again a little later */
function useSpots(s: StaircaseScene, root: RefObject<HTMLDivElement>): { of: StaircaseScene; at: Spot[] } | null {
  const [spots, setSpots] = useState<{ of: StaircaseScene; at: Spot[] } | null>(null);
  useEffect(() => {
    const measure = () => {
      const box = root.current?.getBoundingClientRect();
      if (!box?.width) return;
      const at = [...root.current!.querySelectorAll('.mk-stair-row > *')].map((col) => {
        const pile = col.querySelector('.mk-pile')!.getBoundingClientRect();
        return { x: pile.left + pile.width / 2 - box.left, coins: pile.top - box.top, wood: col.querySelector('.mk-block, .mk-floor')!.getBoundingClientRect().top - box.top };
      });
      if (at.length) setSpots({ of: s, at });
    };
    const late = [0, 80, 400].map((ms) => window.setTimeout(measure, ms));
    window.addEventListener('resize', measure);
    return () => {
      late.forEach((t) => window.clearTimeout(t));
      window.removeEventListener('resize', measure);
    };
  }, [s, root]);
  return spots;
}

/** an arrow from where the coins were to where they are now, over the coins; and the places the finger taps */
function Way({ s, root }: { s: StaircaseScene; root: RefObject<HTMLDivElement> }) {
  const spots = useSpots(s, root);
  if (!spots) return null;
  const from = spots.of === s && s.last ? spots.at[s.last.step] : undefined;
  const to = from && spots.at[s.last!.step - 1];
  let line = '';
  let head = '';
  if (from && to) {
    const [x, y, end] = [from.x - 15, from.coins - 12, to.coins - 7];
    const top = Math.min(y, end - 16) - 4;
    line = `M${x} ${y}C${x - 8} ${top} ${to.x} ${top} ${to.x} ${end - 7}`;
    head = `M${to.x} ${end}l-6 -9h12z`;
  }
  return (
    <>
      {spots.at.map((p, i) => (
        <i key={i} className="lxsta-tap" data-tap={i} style={{ left: p.x, top: p.wood - 32 }} />
      ))}
      {line && (
        <svg key={s.last!.seq} className="lxsta-way" style={{ '--wc': colorOf(s, s.last!.seat) } as CSSProperties} aria-hidden>
          <path className="back" d={line} />
          <path className="back" d={head} />
          <path className="line" d={line} />
          <path className="head" d={head} />
        </svg>
      )}
    </>
  );
}

const nothing = () => undefined;

export function StaircaseScenes({ scene: s }: { scene: StaircaseScene }) {
  const root = useRef<HTMLDivElement>(null);
  const [from, count] = s.pick ?? [0, 0];
  return (
    <div className="lxsta mk-felt" style={{ '--me': colorOf(s, 0), '--mk-ink': '#f6e9c8', '--mk-gold': '#ffd54f' } as CSSProperties}>
      <div className="lxsta-who">
        {NAMES.slice(0, s.players).map((name, seat) => (
          <span key={name} data-who={seat} className={cx(s.turn === seat && 'turn', s.out?.includes(seat) && 'out')} style={{ '--c': colorOf(s, seat) } as CSSProperties}>
            <i aria-hidden />
            <b>{name}</b>
            {s.marks?.[seat] && <em>{s.marks[seat]}</em>}
          </span>
        ))}
      </div>
      <div ref={root} className="lxsta-room">
        <Stairs
          key={s.steps.length}
          steps={s.steps}
          ground={s.ground}
          sel={from ? from - 1 : null}
          pick={count}
          can={false}
          last={s.last ? { step: s.last.step, count: s.last.count, color: colorOf(s, s.last.seat), seq: s.last.seq } : null}
          fresh
          onStep={nothing}
          onCoin={nothing}
        />
        <Way s={s} root={root} />
        {s.line && <p className="lxsta-line">{s.line}</p>}
      </div>
      {s.dock && (
        <div className="lxsta-dock">
          <i className="lxsta-tap" data-tap="go" />
          {s.pick ? (
            <CountDock count={count} max={s.steps[from - 1]} sub={`of ${s.steps[from - 1]}`} go={from === 1 ? `Move ${count} off` : `Move ${count} down`} onCount={nothing} onGo={nothing} noMax />
          ) : (
            <p>{s.turn ? `${NAMES[s.turn]}’s turn` : 'Tap a step with coins'}</p>
          )}
        </div>
      )}
    </div>
  );
}
