// Piece designs each player picks (GAME_LOOKS chess "pieces"), seen by everyone on that player's side: a finish over
// whichever piece set the phone shows. White always stays light and black dark; only grain, veins or a gold trim change.
// Shared byte-identical by both apps (with pieceArt.tsx).
import { gameLookOf } from '../../lib/gameLooks';
import type { PublicPlayer } from '../../types';

export type PieceFinish = 'classic' | 'carved' | 'marble' | 'royal';
export type PieceFinishes = { w: PieceFinish; b: PieceFinish };
export const PLAIN_FINISHES: PieceFinishes = { w: 'classic', b: 'classic' };

const FINISHES: readonly PieceFinish[] = ['classic', 'carved', 'marble', 'royal'];
export const finishOf = (id: string | null | undefined): PieceFinish => FINISHES.find((f) => f === id) ?? 'classic';

/** each side's finish: the look of the player sitting there (classic for an empty side or an older server) */
export function chessFinishes(players: readonly PublicPlayer[], sides: { w?: string | null; b?: string | null }): PieceFinishes {
  return {
    w: finishOf(gameLookOf(players, 'chess', sides.w).pieces),
    b: finishOf(gameLookOf(players, 'chess', sides.b).pieces),
  };
}

type Ink = { fill: string; edge: string; line: string };
type Flat = { fill: string; lit: string; edge: string };

/** Staunton set: body fill, outline, detail lines */
export const FINISH_INK: Record<PieceFinish, { w: Ink; b: Ink }> = {
  classic: { w: { fill: '#f7f1e3', edge: '#2b2118', line: '#2b2118' }, b: { fill: '#34302d', edge: '#120f0d', line: '#e9dfc9' } },
  // pale maple and dark walnut
  carved: { w: { fill: '#f8e9cb', edge: '#22140a', line: '#3a2210' }, b: { fill: '#3b271a', edge: '#120a05', line: '#ecd6ae' } },
  // white and nero stone
  marble: { w: { fill: '#f8f7f4', edge: '#29292d', line: '#29292d' }, b: { fill: '#2b2c30', edge: '#0a0a0c', line: '#e8e5df' } },
  royal: { w: { fill: '#f7f1e3', edge: '#2b2118', line: '#2b2118' }, b: { fill: '#34302d', edge: '#120f0d', line: '#e6c36a' } },
};

/** Modern set: fill, lit left half, outline */
export const FINISH_FLAT: Record<PieceFinish, { w: Flat; b: Flat }> = {
  classic: { w: { fill: '#ffffff', lit: '#ffffff', edge: '#9aa3b5' }, b: { fill: '#262a38', lit: '#454b61', edge: '#0d0f16' } },
  carved: { w: { fill: '#f8eacd', lit: '#fdf4e4', edge: '#5a3b1b' }, b: { fill: '#3a2619', lit: '#5c3f2b', edge: '#110904' } },
  marble: { w: { fill: '#f9f8f5', lit: '#ffffff', edge: '#9b9893' }, b: { fill: '#2a2b30', lit: '#46484f', edge: '#0a0a0d' } },
  royal: { w: { fill: '#ffffff', lit: '#ffffff', edge: '#9aa3b5' }, b: { fill: '#262a38', lit: '#454b61', edge: '#0d0f16' } },
};

export const GOLD = '#d6a93e';

// wood: grain running up the turned piece, with a "cathedral" arch in the middle
const GRAIN =
  'M25 2C23 28 28 50 25 72S26 90 24 98M32 2C34 26 30 48 33 70S31 90 33 98M39 4C37 24 41 44 38 64S40 88 39 98M61 4C63 24 59 44 62 64S60 88 61 98M68 2C66 26 70 48 67 70S69 90 67 98M75 2C77 28 72 50 75 72S74 90 76 98';
const ARCH = 'M45 96C45 74 47 60 50 50C53 60 55 74 55 96M42 96C42 70 45 52 50 38C55 52 58 70 58 96M48 96C48 80 49 70 50 64C51 70 52 80 52 96';
// stone: a main vein with a few thinner ones
const VEIN_MAIN = 'M10 28C24 31 29 44 41 47S58 60 68 58S82 69 92 80';
const VEIN_THIN = 'M30 4C35 15 33 24 43 31S51 40 49 52M62 10C57 21 63 29 58 39S67 49 73 52M16 68C27 64 36 73 46 70S57 82 66 92M41 47C46 55 43 61 52 66';

const TEX = {
  carved: { w: { c: '#a06d36', o: 0.36 }, b: { c: '#8a6142', o: 0.62 } },
  marble: { w: { c: '#75716c', o: 0.5 }, b: { c: '#efebe3', o: 0.36 } },
};

/** the grain or veins, drawn over the piece (clip it to the body) */
export function FinishTexture({ finish, color }: { finish: PieceFinish; color: 'w' | 'b' }) {
  if (finish === 'carved') {
    const t = TEX.carved[color];
    return (
      <g fill="none" stroke={t.c} strokeOpacity={t.o} strokeLinecap="round">
        <path d={GRAIN} strokeWidth="1.5" />
        <path d={ARCH} strokeWidth="1.3" />
      </g>
    );
  }
  if (finish === 'marble') {
    const t = TEX.marble[color];
    return (
      <g fill="none" stroke={t.c} strokeOpacity={t.o} strokeLinecap="round" strokeLinejoin="round">
        <path d={VEIN_MAIN} strokeWidth="1.8" />
        <path d={VEIN_THIN} strokeWidth="0.9" />
      </g>
    );
  }
  return null;
}

export const hasTexture = (f: PieceFinish) => f === 'carved' || f === 'marble';
