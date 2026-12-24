// Domineering's sample board: small positions laid move by move with the game's own rules (a domino that does not fit throws), drawn by the game's own board
import '../../styles/learn-domineering.css';
import type { CSSProperties } from 'react';
import { DomBoard, domFits, domPartner, type DomDir } from '../../games/domineering/DomBoard';
import { cornerFits, DOM_TURNS, DomL } from '../../games/domineering/DomL';
import { TEAM_SEAT_COLORS } from '../../games/domineering/domTeams';
import { cx } from '../../lib/cards';
import { domineeringCornerCells, PARTY_COLORS, type DomineeringCorner, type DomineeringPiece } from '../../types';
import type { LearnPop } from '../types';

type Key = 'down' | 'across' | 'domino' | 'corner' | 'turn' | 'place';

export interface DomineeringScene {
  /** squares a side: 4 when missing */
  size?: number;
  /** what was laid, in turns: "B1|" a domino down from B1, "A3-" one across, "C1L0" an L corner (its 2 × 2 box, and which square of it stays empty) */
  laid: string[];
  /** who lays first and so lays down: you (0) when missing */
  first?: number;
  /** 2 vs 2: you and Ravi against Asha and Meera */
  teams?: boolean;
  /** settings of the room */
  both?: boolean;
  corners?: boolean;
  /** the last one was laid just now: it drops in with a ring */
  fresh?: boolean;
  /** tapped, but not laid yet */
  ghost?: string;
  /** squares where no domino of yours fits are dark, as in your turn */
  dark?: boolean;
  /** little dominoes, with numbers, on every place where this seat's domino fits */
  places?: number;
  /** "No room!" of whoever is next */
  stamp?: boolean;
  /** the game's buttons below the board, and the one that is picked */
  keys?: Key[];
  on?: Key;
  /** a small note in the corner: the clock, who left */
  note?: string;
}

const nameOf = (i: number, n: number) => `${String.fromCharCode(65 + (i % n))}${Math.floor(i / n) + 1}`;
/** selectors: a square ("B1"), a domino's two squares ("B1|", "A3-") and a button */
export const sq = (name: string): string => `[data-sq="${name}"]`;
export const two = (name: string): string => `[data-two="${name}"]`;
export const key = (k: Key): string => `[data-key="${k}"]`;

interface Move {
  cell: number;
  dir: DomDir | null;
  corner: DomineeringCorner | null;
}

const read = (text: string, n: number): Move => ({
  cell: (Number(text[1]) - 1) * n + text.charCodeAt(0) - 65,
  dir: text[2] === '|' ? 'down' : text[2] === '-' ? 'across' : null,
  corner: text[2] === 'L' ? (Number(text[3]) as DomineeringCorner) : null,
});

const covers = (m: Move, n: number): number[] => (m.corner !== null ? (domineeringCornerCells(n, m.cell, m.corner) ?? []) : [m.cell, domPartner(m.cell, n, m.dir!)]);

/** the way a seat lays; partners share it */
const wayOf = (s: DomineeringScene, seat: number): DomDir => (seat % 2 === (s.first ?? 0) % 2 ? 'down' : 'across');

/** the board after these moves, laid one by one in turns */
function replay(s: DomineeringScene) {
  const n = s.size ?? 4;
  const seats = s.teams ? 4 : 2;
  const cells = Array<number>(n * n).fill(-1);
  const pieces: DomineeringPiece[] = [];
  s.laid.forEach((text, i) => {
    const seat = ((s.first ?? 0) + i) % seats;
    const m = read(text, n);
    const ok = m.corner !== null ? !!s.corners && cornerFits(cells, n, m.cell, m.corner) : !!m.dir && (s.both || m.dir === wayOf(s, seat)) && domFits(cells, n, m.cell, m.dir);
    if (!ok) throw new Error(`${text} can not be laid`);
    const three = covers(m, n);
    for (const c of three) cells[c] = seat;
    pieces.push({ seat, cells: three });
  });
  return { n, seats, cells, pieces, next: ((s.first ?? 0) + s.laid.length) % seats, before: ((s.first ?? 0) + s.laid.length - 1 + seats) % seats };
}

/** everything a seat could lay now, as text */
export function movesOf(s: DomineeringScene, seat: number): string[] {
  const { n, cells } = replay(s);
  const ways: DomDir[] = s.both ? ['down', 'across'] : [wayOf(s, seat)];
  const all = cells.map((_, i) => i);
  const dominoes = ways.flatMap((d) => all.filter((i) => domFits(cells, n, i, d)).map((i) => nameOf(i, n) + (d === 'down' ? '|' : '-')));
  const corners = s.corners ? all.flatMap((i) => DOM_TURNS.filter((k) => cornerFits(cells, n, i, k)).map((k) => `${nameOf(i, n)}L${k}`)) : [];
  return [...dominoes, ...corners];
}

/** "Moves left" of you and Asha, as the game counts them */
export const left = (s: DomineeringScene): number[] => [0, 1].map((seat) => movesOf(s, seat).length);

/** the next one in turn lays this */
export const lay = (s: DomineeringScene, text: string, more: Partial<DomineeringScene> = {}): DomineeringScene => ({ ...s, ghost: undefined, on: undefined, places: undefined, laid: [...s.laid, text], fresh: true, ...more });

/** what a domino did to the moves left: "−2" flies to each player's number */
export function signs(from: DomineeringScene, to: DomineeringScene): LearnPop[] {
  const n = to.size ?? 4;
  const squares = covers(read(to.laid[to.laid.length - 1], n), n);
  const [a, b] = [left(from), left(to)];
  return [0, 1].flatMap((seat) => (a[seat] === b[seat] ? [] : [{ at: sq(nameOf(squares[seat], n)), text: `−${a[seat] - b[seat]}`, seat }]));
}

const LABEL: Record<Exclude<Key, 'place'>, string> = { down: 'Down ↕', across: 'Across ↔', domino: 'Domino ↕', corner: 'L corner', turn: '⟳ Turn' };

export function DomineeringScenes({ scene: s }: { scene: DomineeringScene }) {
  const { n, seats, cells, pieces, next, before } = replay(s);
  const colors: readonly string[] = s.teams ? TEAM_SEAT_COLORS : PARTY_COLORS;
  const dirs = Array.from({ length: seats }, (_, seat) => wayOf(s, seat));
  const newest = s.fresh && s.laid.length ? read(s.laid[s.laid.length - 1], n) : null;
  const ghost = s.ghost ? read(s.ghost, n) : null;
  // the Place button is there while your piece waits for it
  const mine = ghost ?? (before === 0 ? newest : null);
  const place = !mine ? '' : mine.corner !== null ? 'Place L' : mine.dir === 'across' ? 'Place ↔' : 'Place ↕';
  const box = (i: number, w: number, h: number): CSSProperties => ({ left: `${((i % n) / n) * 100}%`, top: `${(Math.floor(i / n) / n) * 100}%`, width: `${(w * 100) / n}%`, height: `${(h * 100) / n}%` });
  return (
    <div className={cx('lxdom', s.keys && 'keys')}>
      <div className="lxdom-board">
        <DomBoard
          mini
          size={n}
          cells={cells}
          laid={pieces}
          colors={colors}
          dirs={dirs}
          last={newest && { seq: s.laid.length, cell: newest.cell, dir: newest.dir ?? 'down', corner: newest.corner }}
          live={!!s.dark}
          myDir={ghost?.dir ?? dirs[0]}
          mySeat={0}
          stuck={s.stamp ? next : -1}
          lost={s.teams ? [next, (next + 2) % 4] : undefined}
          ghost={ghost?.dir ? ghost.cell : undefined}
        />
        <div className="lxdom-spots" aria-hidden>
          {ghost && ghost.corner !== null && (
            <i className="dmn-dom l ghost" style={{ ...box(ghost.cell, 2, 2), '--dc': colors[0] } as CSSProperties}>
              <DomL corner={ghost.corner} ghost />
            </i>
          )}
          {cells.map((_, i) => (
            <i key={i} data-sq={nameOf(i, n)} style={box(i, 1, 1)} />
          ))}
          {cells.map((_, i) => i >= n && <i key={i} data-two={`${nameOf(i - n, n)}|`} style={box(i - n, 1, 2)} />)}
          {cells.map((_, i) => i % n > 0 && <i key={i} data-two={`${nameOf(i - 1, n)}-`} style={box(i - 1, 2, 1)} />)}
          {(s.places === undefined ? [] : movesOf(s, s.places)).map((text, i) => {
            const m = read(text, n);
            const down = m.dir === 'down';
            const size = { left: `${(((m.cell % n) + (down ? 0.5 : 1)) * 100) / n}%`, top: `${((Math.floor(m.cell / n) + (down ? 1 : 0.5)) * 100) / n}%`, width: `${(down ? 40 : 80) / n}%`, height: `${(down ? 80 : 40) / n}%` };
            return (
              <b key={text} className="lxdom-fit" style={{ ...size, '--dc': colors[s.places!], '--dd': colors[s.both ? 1 - s.places! : s.places!] } as CSSProperties}>
                {i + 1}
              </b>
            );
          })}
        </div>
        {s.note && <span className="lxdom-note">{s.note}</span>}
      </div>
      {s.keys && (
        <div className="lxdom-keys">
          {s.keys.map((k) => (
            <span key={k} data-key={k} className={cx('lxdom-key', k === 'place' && 'go', k === 'place' && !place && 'off', s.on === k && 'on')}>
              {k === 'place' ? place || '↕' : LABEL[k]}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
