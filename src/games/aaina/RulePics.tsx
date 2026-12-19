// Aaina Mahal's rules as small drawings: a beam bouncing to a mural, a push shifting a line, the blocked way back
import type { ReactNode } from 'react';
import { PARTY_COLORS } from '../../types';
import { AainaDefs, Lamp, Mural, Ray, TileFace, useAainaIds, type ArtId } from './Art';
import { U } from './geom';

const GOLD = '#f6c453';
const C = PARTY_COLORS[1];

function Pic({ title, sub, view, children }: { title: string; sub: string; view: string; children: (id: ArtId) => ReactNode }) {
  const id = useAainaIds();
  return (
    <figure className="aa-rule-pic">
      <svg className="aa-board mini" viewBox={view} aria-hidden>
        <AainaDefs id={id} />
        {children(id)}
      </svg>
      <figcaption>
        {title}
        <small>{sub}</small>
      </figcaption>
    </figure>
  );
}

/** a few tiles in a row or grid: [col, row, tile] */
const Tiles = ({ id, list }: { id: ArtId; list: [number, number, number][] }) => (
  <>
    {list.map(([c, r, t]) => (
      <g key={`${c}.${r}`} transform={`translate(${c * U} ${r * U})`}>
        <TileFace id={id} tile={t} vein={(c + r) % 4} odd={(c + r) % 2 === 1} />
      </g>
    ))}
  </>
);

/** a gold arrow from (x1, y1) to (x2, y2) */
const Arrow = ({ x1, y1, x2, y2 }: { x1: number; y1: number; x2: number; y2: number }) => {
  const a = Math.atan2(y2 - y1, x2 - x1);
  const h = (k: number) => `${x2 - 2.6 * Math.cos(a + k)} ${y2 - 2.6 * Math.sin(a + k)}`;
  return <path d={`M${x1} ${y1}L${x2} ${y2}M${h(0.6)}L${x2} ${y2}L${h(-0.6)}`} fill="none" stroke={GOLD} strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />;
};

const GRID: [number, number, number][] = [
  [0, 0, 0], [1, 0, 0], [2, 0, 2],
  [0, 1, 0], [1, 1, 1], [2, 1, 0],
  [0, 2, 0], [1, 2, 0], [2, 2, 1],
];
const BOUNCE = { points: [[-0.5, 0.5], [2.5, 0.5], [2.5, 2.5], [-0.5, 2.5]] as [number, number][], exit: { side: 'L' as const, index: 2 } };

const VIEW = '-16 -8 64 48';

export function AainaRulePics() {
  return (
    <div className="aa-rules-pics">
      <Pic title="Light bounces" sub="Every mirror turns it" view={VIEW}>
        {(id) => (
          <g transform="translate(6 1)">
            <rect x="-1" y="-1" width="32" height="32" rx="1.5" fill="#0c0720" stroke={GOLD} strokeWidth="0.8" />
            <Tiles id={id} list={GRID} />
            <Ray beam={BOUNCE} color={C} />
            <g transform="translate(-5 5)">
              <Lamp id={id} color={C} />
            </g>
            <g transform="translate(-5 25)">
              <Mural id={id} value={2} lit={C} />
            </g>
          </g>
        )}
      </Pic>
      <Pic title="Push a line" sub="The tile pushed out is the next spare" view={VIEW}>
        {(id) => (
          <>
            {/* before: the spare waits at the left end */}
            <rect x="-1" y="-1" width="32" height="12" rx="1.5" fill="#0c0720" stroke={GOLD} strokeWidth="0.8" />
            <Tiles id={id} list={[[0, 0, 1], [1, 0, 0], [2, 0, 2]]} />
            <g transform="translate(-14 0)">
              <TileFace id={id} tile={2} vein={2} />
              <rect x="0.2" y="0.2" width="9.6" height="9.6" rx="1" fill="none" stroke={GOLD} strokeWidth="0.6" strokeDasharray="1.6 1" />
            </g>
            <Arrow x1={-3.6} y1={5} x2={-0.6} y2={5} />
            <path d="M13 13.4L15 15.6L17 13.4" fill="none" stroke="#cfc6e6" strokeWidth="0.8" strokeLinecap="round" strokeLinejoin="round" />
            {/* after: every tile one place on, the last one out */}
            <rect x="-1" y="19" width="32" height="12" rx="1.5" fill="#0c0720" stroke={GOLD} strokeWidth="0.8" />
            <Tiles id={id} list={[[0, 2, 2], [1, 2, 1], [2, 2, 0]]} />
            <rect x="0.2" y="20.2" width="9.6" height="9.6" rx="1" fill="none" stroke={GOLD} strokeWidth="0.6" />
            <Arrow x1={31} y1={25} x2={34.4} y2={25} />
            <g transform="translate(35 20)" opacity="0.55">
              <TileFace id={id} tile={2} vein={1} />
            </g>
          </>
        )}
      </Pic>
      <Pic title="No pushing back" sub="Not at the far end of the last push" view={VIEW}>
        {(id) => (
          <>
            <rect x="-1" y="9" width="32" height="12" rx="1.5" fill="#0c0720" stroke={GOLD} strokeWidth="0.8" />
            <Tiles id={id} list={[[0, 1, 2], [1, 1, 1], [2, 1, 0]]} />
            <g className="aa-arrow can picked" transform="translate(-8 15)">
              <circle className="aa-arrow-disc" r="5" />
              <path className="aa-chev" d="M-1.6 -2.7L1.5 0L-1.6 2.7" />
            </g>
            <g className="aa-arrow blocked" transform="translate(38 15)">
              <circle className="aa-arrow-disc" r="5" />
              <path className="aa-chev" transform="rotate(180)" d="M-1.6 -2.7L1.5 0L-1.6 2.7" />
              <path className="aa-slash" d="M-3.3 3.3L3.3 -3.3" />
            </g>
            <text x="15" y="33" textAnchor="middle" fontSize="4.2" fontWeight="800" fill="#cfc6e6">
              {'in here, so not back there'}
            </text>
          </>
        )}
      </Pic>
    </div>
  );
}
