// Spike Attack's little person ("banda"): head with a seat hat, torso in the player colour, two arms and two legs; CSS moves the limbs.
// Each player's look (seen by everyone) changes the figure, never its colour or its seat shape: Billi adds cat ears, whiskers and a tail;
// Robot a steel head, bolts and a chest panel; Raja a crown in the player colour shaped like the seat's hat (cap, band, spikes, dome)
import { memo, type CSSProperties } from 'react';
import { cx } from '../../lib/cards';
import { gameLookOf } from '../../lib/gameLooks';
import type { PublicPlayer } from '../../types';

export type BandaMood = 'idle' | 'run' | 'scared' | 'hurt' | 'out' | 'cheer';

/** each player's figure look by id (the player's pick, Classic by default) */
export const figureLooks = (players: readonly PublicPlayer[], ids: readonly string[]): Record<string, string> => Object.fromEntries(ids.map((id) => [id, gameLookOf(players, 'spikes', id).player]));

interface Props {
  /** seat index: picks the hat shape (cap, headband, spiky hair, beanie) */
  seat: number;
  /** the player's look (classic, cat, robot, king); Classic when left out */
  look?: string;
  mood?: BandaMood;
  /** the player colour; inherits --c when left out */
  color?: string;
  className?: string;
}

const INK = '#2a1a10';
const SKIN = '#f6c79e';
const C = 'var(--c, #ff5252)';
const GOLD = '#ffd54f';
const STEEL = '#c9d3dc';

/** the hat per seat, so players differ by shape as well as colour */
function Hat({ seat }: { seat: number }) {
  switch (seat % 4) {
    case 0:
      return (
        <g className="bd-hat">
          <path d="M-12.5-23a12.5 11 0 0 1 25 0z" fill={C} stroke={INK} strokeWidth="1.6" strokeLinejoin="round" />
          <path d="M3-23.5h13a2 2 0 0 1 0 4H3z" fill={C} stroke={INK} strokeWidth="1.6" strokeLinejoin="round" />
          <circle cy="-34" r="1.8" fill="#fff" stroke={INK} strokeWidth="1" />
        </g>
      );
    case 1:
      return (
        <g className="bd-hat">
          <path d="M-12.6-27.5q12.6-5 25.2 0v5q-12.6-5-25.2 0z" fill={C} stroke={INK} strokeWidth="1.5" strokeLinejoin="round" />
          <path d="M-12-25l-7-4 1 8z" fill={C} stroke={INK} strokeWidth="1.4" strokeLinejoin="round" />
        </g>
      );
    case 2:
      return (
        <g className="bd-hat">
          <path d="M-12-24l-2-8 6 3 1-9 6 6 4-8 3 9 6-3-2 9a13 13 0 0 0-22 1z" fill={C} stroke={INK} strokeWidth="1.5" strokeLinejoin="round" />
        </g>
      );
    default:
      return (
        <g className="bd-hat">
          <path d="M-13-22a13 13 0 0 1 26 0z" fill={C} stroke={INK} strokeWidth="1.6" strokeLinejoin="round" />
          <path d="M-13.5-22.5h27v3.5h-27z" fill="#fff" stroke={INK} strokeWidth="1.3" strokeLinejoin="round" />
          <circle cy="-36.5" r="3.6" fill="#fff" stroke={INK} strokeWidth="1.3" />
        </g>
      );
  }
}

/** Raja: a crown in the player colour with gold, shaped like the seat's hat so seats still differ by shape */
function Crown({ seat }: { seat: number }) {
  const line = { stroke: INK, strokeLinejoin: 'round' as const };
  switch (seat % 4) {
    case 0:
      return (
        <g className="bd-hat">
          <path d="M-12-23l-.8-11.5 6.6 5.2L0-36.5l6.2 7.2 6.6-5.2L12-23z" fill={C} strokeWidth="1.6" {...line} />
          <path d="M-12.2-26.2h24.4v3.4h-24.4z" fill={GOLD} strokeWidth="1.2" {...line} />
          {[-12.8, 0, 12.8].map((x) => (
            <circle key={x} cx={x} cy={x ? -34.5 : -36.8} r="1.8" fill={GOLD} stroke={INK} strokeWidth="1" />
          ))}
        </g>
      );
    case 1:
      return (
        <g className="bd-hat">
          <path d="M-12.6-27.5q12.6-5 25.2 0v5q-12.6-5-25.2 0z" fill={C} strokeWidth="1.5" {...line} />
          <path d="M-4.2-29.6 0-36.4l4.2 6.8z" fill={C} strokeWidth="1.4" {...line} />
          <path d="M0-33.6l2 3-2 3-2-3z" fill={GOLD} strokeWidth="1" {...line} />
        </g>
      );
    case 2:
      return (
        <g className="bd-hat">
          <path d="M-12.5-23l-1.2-13 5.2 6.2 4-8.8L0-30.4l4.5-8.2 4 8.8 5.2-6.2-1.2 13z" fill={C} strokeWidth="1.5" {...line} />
          <path d="M-12.6-26.2h25.2v3.4h-25.2z" fill={GOLD} strokeWidth="1.2" {...line} />
        </g>
      );
    default:
      return (
        <g className="bd-hat">
          <path d="M-13-22a13 13 0 0 1 26 0z" fill={C} strokeWidth="1.6" {...line} />
          <path d="M0-35v12.5M-8.5-30.5q8.5 4 17 0" stroke={GOLD} strokeWidth="1.6" fill="none" strokeLinecap="round" />
          <path d="M-13.5-22.5h27v3.5h-27z" fill={GOLD} strokeWidth="1.3" {...line} />
          <circle cy="-37" r="3.2" fill={GOLD} stroke={INK} strokeWidth="1.2" />
        </g>
      );
  }
}

/** Billi: cat ears behind the hat (they poke out at the sides) */
const CatEars = () => (
  <g className="bd-ears">
    <path d="M-13.5-22.5-14.6-38l9.4 6.6z" fill={C} stroke={INK} strokeWidth="1.5" strokeLinejoin="round" />
    <path d="M13.5-22.5 14.6-38l-9.4 6.6z" fill={C} stroke={INK} strokeWidth="1.5" strokeLinejoin="round" />
    <path d="M-12.6-27.5-13.3-34.6l4.6 3.4zM12.6-27.5l.7-7.1-4.6 3.4z" fill="#fff" opacity=".6" />
  </g>
);

/** Billi: a nose and whiskers over the cheeks */
const Whiskers = () => (
  <g stroke={INK} strokeWidth=".9" strokeLinecap="round" fill="none">
    <path d="M-8-16.6l-9-1.6M-8-14.8h-9.4M-8-13l-8.6 2M8-16.6l9-1.6M8-14.8h9.4M8-13l8.6 2" />
    <path d="M-1.4-17.4h2.8L0-15.9z" fill={INK} />
  </g>
);

/** Billi: a tail in the player colour, curling up behind */
const Tail = () => (
  <g className="bd-tail">
    <path d="M-8 10q-11 1-12-13" stroke={INK} strokeWidth="6.4" strokeLinecap="round" fill="none" />
    <path d="M-8 10q-11 1-12-13" stroke={C} strokeWidth="3.6" strokeLinecap="round" fill="none" />
  </g>
);

/** the face: eyes and a mouth that follow the mood */
function Face({ mood }: { mood: BandaMood }) {
  if (mood === 'hurt')
    return (
      <g stroke={INK} strokeWidth="1.8" strokeLinecap="round" fill="none">
        <path d="M-7-21.5l3 1.5-3 1.5M7-21.5l-3 1.5 3 1.5" />
        <path d="M-3.5-12.5q1.75-2 3.5 0t3.5 0" />
      </g>
    );
  if (mood === 'out')
    return (
      <g stroke={INK} strokeWidth="1.6" strokeLinecap="round" fill="none">
        <path d="M-6.5-21.5l3 3m0-3l-3 3M3.5-21.5l3 3m0-3l-3 3" />
        <path d="M-2.5-12.5h5" />
      </g>
    );
  const scared = mood === 'scared';
  return (
    <g>
      {scared && <path d="M-7.5-27l5 2M7.5-27l-5 2" stroke={INK} strokeWidth="1.6" strokeLinecap="round" />}
      <ellipse cx="-4.5" cy="-20.5" rx={scared ? 2.4 : 1.9} ry={scared ? 3 : 2.5} fill={INK} />
      <ellipse cx="4.5" cy="-20.5" rx={scared ? 2.4 : 1.9} ry={scared ? 3 : 2.5} fill={INK} />
      <circle cx="-3.9" cy="-21.6" r=".8" fill="#fff" />
      <circle cx="5.1" cy="-21.6" r=".8" fill="#fff" />
      {scared ? (
        <ellipse cy="-13" rx="2.3" ry="2.6" fill="#5a1020" stroke={INK} strokeWidth="1" />
      ) : mood === 'cheer' ? (
        <path d="M-4.5-15h9q-.5 5-4.5 5t-4.5-5z" fill="#5a1020" stroke={INK} strokeWidth="1.2" strokeLinejoin="round" />
      ) : (
        <path d="M-3.8-14.5q3.8 3.4 7.6 0" stroke={INK} strokeWidth="1.7" fill="none" strokeLinecap="round" />
      )}
      <ellipse cx="-8.4" cy="-15.5" rx="2.2" ry="1.3" fill="#ff7b8f" opacity=".55" />
      <ellipse cx="8.4" cy="-15.5" rx="2.2" ry="1.3" fill="#ff7b8f" opacity=".55" />
    </g>
  );
}

/** one limb: a rounded stroke with a hand or a shoe at the end, swung from its top by CSS */
function Limb({ cls, d, end, endFill, w, col }: { cls: string; d: string; end: [number, number, number, number]; endFill: string; w: number; col: string }) {
  return (
    <g className={cls}>
      <path d={d} stroke={INK} strokeWidth={w + 3} strokeLinecap="round" fill="none" />
      <path d={d} stroke={col} strokeWidth={w} strokeLinecap="round" fill="none" />
      <ellipse cx={end[0]} cy={end[1]} rx={end[2]} ry={end[3]} fill={endFill} stroke={INK} strokeWidth="1.4" />
    </g>
  );
}

/** the whole figure, feet at y = 30; drawn once per mood change */
export const Banda = memo(function Banda({ seat, look = 'classic', mood = 'idle', color, className }: Props) {
  const cat = look === 'cat';
  const robot = look === 'robot';
  const king = look === 'king';
  const hand = robot ? STEEL : SKIN;
  return (
    <svg viewBox="-24 -42 48 74" className={cx('bd', `bd-${mood}`, className)} style={color ? ({ '--c': color } as CSSProperties) : undefined} aria-hidden focusable="false">
      <g className="bd-all">
        {cat && <Tail />}
        <Limb cls="bd-leg bd-l" d="M-4.5 12L-5 25" end={[-5.5, 27.5, 3.9, 2.6]} endFill="#3b2a20" w={5.5} col="#41506b" />
        <Limb cls="bd-leg bd-r" d="M4.5 12L5 25" end={[5.5, 27.5, 3.9, 2.6]} endFill="#3b2a20" w={5.5} col="#41506b" />
        <Limb cls="bd-arm bd-l" d="M-8.5-4L-13 8" end={[-13.5, 9.5, 2.8, 2.8]} endFill={hand} w={4.6} col={C} />
        <g className="bd-torso">
          <rect x="-10" y="-8" width="20" height="22" rx="7" fill={C} stroke={INK} strokeWidth="1.6" />
          <path d="M-10 7h20a7 7 0 0 1-7 7H-3a7 7 0 0 1-7-7z" fill="#000" opacity=".2" />
          <path d="M-6-5.5q6-2.5 12 0" stroke="#fff" strokeOpacity=".45" strokeWidth="1.6" fill="none" strokeLinecap="round" />
          {robot && (
            <>
              <rect x="-5" y="-2.5" width="10" height="7" rx="1.5" fill="#fff" fillOpacity=".85" stroke={INK} strokeWidth="1" />
              <circle cx="-2" cy="1" r="1.3" fill={GOLD} stroke={INK} strokeWidth=".6" />
              <path d="M1 -.2h2.4M1 2.2h2.4" stroke={INK} strokeWidth=".9" strokeLinecap="round" />
            </>
          )}
          {king && <circle cy="1" r="2.6" fill={GOLD} stroke={INK} strokeWidth="1" />}
        </g>
        <Limb cls="bd-arm bd-r" d="M8.5-4L13 8" end={[13.5, 9.5, 2.8, 2.8]} endFill={hand} w={4.6} col={C} />
        <g className="bd-head">
          {cat && <CatEars />}
          {robot ? (
            <>
              <rect x="-15.4" y="-23" width="4" height="6" rx="1.2" fill="#8d99a6" stroke={INK} strokeWidth="1.2" />
              <rect x="11.4" y="-23" width="4" height="6" rx="1.2" fill="#8d99a6" stroke={INK} strokeWidth="1.2" />
              <rect x="-12.5" y="-32.5" width="25" height="24" rx="5.5" fill={STEEL} stroke={INK} strokeWidth="1.7" />
            </>
          ) : (
            <circle cy="-20" r="12.5" fill={SKIN} stroke={INK} strokeWidth="1.7" />
          )}
          <Face mood={mood} />
          {cat && <Whiskers />}
          {king ? <Crown seat={seat} /> : <Hat seat={seat} />}
        </g>
      </g>
    </svg>
  );
});
