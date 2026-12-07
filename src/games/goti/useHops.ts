// Plays the last move hop by hop on the board it was made on: taken gotis stay till the chain ends, then fade; a crown flips
import { useEffect, useRef, useState } from 'react';
import { reducedMotion } from '../../lib/motion';
import { sfx } from '../../lib/sounds';
import type { GotiPiece, GotiView } from '../../types';
import { jumpedBetween } from './lib';

export interface Hops {
  seq: number;
  /** the board before the move */
  cells: (GotiPiece | null)[];
  piece: GotiPiece;
  path: number[];
  captured: number[];
  /** the index in path the piece stands on */
  step: number;
  /** pieces already jumped, still on the board */
  hit: number[];
  /** the chain is over: taken pieces fade */
  fading: boolean;
}

export const HOP_MS = 240;
const FADE_MS = 320;

/** the move being played (null when the board shows the server's cells) and the square of a fresh crown */
export function useHops(gv: GotiView, onLanded: (crowned: boolean) => void) {
  const timers = useRef<number[]>([]);
  const before = useRef(gv.cells);
  const seen = useRef(gv.last?.seq ?? null);
  const [hops, setHops] = useState<Hops | null>(null);
  const [crown, setCrown] = useState<{ seq: number; at: number } | null>(null);
  const landed = useRef(onLanded);
  landed.current = onLanded;

  const clear = () => {
    timers.current.forEach((id) => window.clearTimeout(id));
    timers.current = [];
  };
  const later = (fn: () => void, ms: number) => timers.current.push(window.setTimeout(fn, ms));
  useEffect(() => clear, []);

  useEffect(() => {
    const last = gv.last;
    const old = before.current;
    if (!last || last.seq === seen.current) return;
    seen.current = last.seq;
    clear();
    setCrown(null);
    const end = last.path[last.path.length - 1];
    const finish = () => {
      setHops(null);
      if (last.crowned) {
        sfx.ludoHome();
        setCrown({ seq: last.seq, at: end });
      }
      landed.current(last.crowned);
    };
    const piece = old[last.path[0]];
    if (reducedMotion() || last.path.length < 2 || !piece) {
      (last.captured.length ? sfx.chessCapture : sfx.gomokuStone)();
      return finish();
    }
    const seq = last.seq;
    setHops({ seq, cells: old, piece, path: last.path, captured: last.captured, step: 0, hit: [], fading: false });
    const hit: number[] = [];
    for (let k = 1; k < last.path.length; k++) {
      later(() => {
        const j = jumpedBetween(old, gv.size, last.path[k - 1], last.path[k]);
        if (j !== null) hit.push(j);
        setHops((h) => (h && h.seq === seq ? { ...h, step: k, hit: [...hit] } : h));
        (j !== null ? sfx.chessCapture : sfx.gomokuStone)();
      }, 40 + (k - 1) * HOP_MS);
    }
    const done = 40 + (last.path.length - 1) * HOP_MS;
    if (last.captured.length) {
      later(() => setHops((h) => (h && h.seq === seq ? { ...h, fading: true } : h)), done);
      later(finish, done + FADE_MS);
    } else later(finish, done);
  }, [gv.last?.seq]);

  // the board before the next move
  useEffect(() => {
    before.current = gv.cells;
  }, [gv.cells]);

  // a new game: nothing left playing
  useEffect(() => {
    if (gv.last) return;
    clear();
    seen.current = null;
    setHops(null);
    setCrown(null);
  }, [gv.last === null]);

  return { hops, crown };
}
