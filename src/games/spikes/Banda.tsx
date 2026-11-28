// Spike Attack's little person ("banda"): head with a seat hat, torso in the player colour, two arms and two legs; CSS moves the limbs
import { memo, type CSSProperties } from 'react';
import { cx } from '../../lib/cards';

export type BandaMood = 'idle' | 'run' | 'scared' | 'hurt' | 'out' | 'cheer';

interface Props {
  /** seat index: picks the hat shape (cap, headband, spiky hair, beanie) */
  seat: number;
  mood?: BandaMood;
  /** the player colour; inherits --c when left out */
  color?: string;
  className?: string;
}

const INK = '#2a1a10';
const SKIN = '#f6c79e';
const C = 'var(--c, #ff5252)';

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
export const Banda = memo(function Banda({ seat, mood = 'idle', color, className }: Props) {
  return (
    <svg viewBox="-24 -42 48 74" className={cx('bd', `bd-${mood}`, className)} style={color ? ({ '--c': color } as CSSProperties) : undefined} aria-hidden focusable="false">
      <g className="bd-all">
        <Limb cls="bd-leg bd-l" d="M-4.5 12L-5 25" end={[-5.5, 27.5, 3.9, 2.6]} endFill="#3b2a20" w={5.5} col="#41506b" />
        <Limb cls="bd-leg bd-r" d="M4.5 12L5 25" end={[5.5, 27.5, 3.9, 2.6]} endFill="#3b2a20" w={5.5} col="#41506b" />
        <Limb cls="bd-arm bd-l" d="M-8.5-4L-13 8" end={[-13.5, 9.5, 2.8, 2.8]} endFill={SKIN} w={4.6} col={C} />
        <g className="bd-torso">
          <rect x="-10" y="-8" width="20" height="22" rx="7" fill={C} stroke={INK} strokeWidth="1.6" />
          <path d="M-10 7h20a7 7 0 0 1-7 7H-3a7 7 0 0 1-7-7z" fill="#000" opacity=".2" />
          <path d="M-6-5.5q6-2.5 12 0" stroke="#fff" strokeOpacity=".45" strokeWidth="1.6" fill="none" strokeLinecap="round" />
        </g>
        <Limb cls="bd-arm bd-r" d="M8.5-4L13 8" end={[13.5, 9.5, 2.8, 2.8]} endFill={SKIN} w={4.6} col={C} />
        <g className="bd-head">
          <circle cy="-20" r="12.5" fill={SKIN} stroke={INK} strokeWidth="1.7" />
          <Face mood={mood} />
          <Hat seat={seat} />
        </g>
      </g>
    </svg>
  );
});
