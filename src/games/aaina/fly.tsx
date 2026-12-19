// The tile a push drops out: it slides off the far end of the line and flies to the spare tray (transform only)
import { useState, type CSSProperties, type RefObject } from 'react';
import { reducedMotion } from '../../lib/motion';
import { useTimeouts } from '../../lib/useTimeouts';
import type { AainaSlot, AainaTile } from '../../types';
import { TileArt } from './Art';
import { lineCells, N, PAD, pushDir, U, VIEW_SIZE } from './geom';

/** the flight, start to landing (ms) */
export const FLY_MS = 780;
/** TileArt draws its tile 10 / 11.2 of its box */
const ART = 11.2 / 10;

export function useTileFly(board: RefObject<HTMLElement | null>, tray: RefObject<HTMLElement | null>) {
  const later = useTimeouts();
  const [fly, setFly] = useState<{ key: number; tile: AainaTile; style: CSSProperties } | null>(null);
  const [landing, setLanding] = useState(false);

  /** sends the tile pushed out at the far end of `at`'s line to the tray */
  const launch = (key: number, at: AainaSlot, tile: AainaTile, delay = 0) => {
    const svg = board.current?.querySelector('svg.aa-board');
    const dest = tray.current;
    if (!svg || !dest || reducedMotion()) return;
    const r = svg.getBoundingClientRect();
    const d = dest.getBoundingClientRect();
    if (!r.width || !d.width) return;
    // the drawing keeps its square in the middle of the svg box
    const s = Math.min(r.width, r.height) / VIEW_SIZE;
    const left = r.left + (r.width - VIEW_SIZE * s) / 2;
    const top = r.top + (r.height - VIEW_SIZE * s) / 2;
    const far = lineCells(at)[N - 1];
    const cell = U * s;
    const box = cell * ART;
    const x = left + ((far % N) * U + PAD) * s - (box - cell) / 2;
    const y = top + (((far / N) | 0) * U + PAD) * s - (box - cell) / 2;
    const [dx, dy] = pushDir(at.side);
    const style = {
      left: x,
      top: y,
      width: box,
      height: box,
      animationDelay: `${delay}ms`,
      '--ox': `${dx * cell}px`,
      '--oy': `${dy * cell}px`,
      '--dx': `${d.left + d.width / 2 - x - box / 2}px`,
      '--dy': `${d.top + d.height / 2 - y - box / 2}px`,
      '--k': `${d.width / box}`,
    } as CSSProperties;
    setLanding(true);
    setFly({ key, tile, style });
    later(() => {
      setFly(null);
      setLanding(false);
    }, delay + FLY_MS);
  };

  const node = fly && (
    <div key={fly.key} className="aa-fly" style={fly.style} aria-hidden>
      <TileArt tile={fly.tile} />
    </div>
  );
  return { landing, launch, node };
}
