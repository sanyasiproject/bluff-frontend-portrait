// Small drawn Navakankari boards: the rules sheet's pictures and the game-over recap board
import type { ReactNode } from 'react';
import { cx } from '../../lib/cards';
import { navaXY } from '../../types';
import { BoardInlay, CoinShape, Cup } from './NavaArt';

const XY = (p: number) => {
  const [x, y] = navaXY(p);
  return { x: x + 0.5, y: y + 0.5 };
};

/** a goti at a point, about the board's size */
function Goti({ p, seat, look, className }: { p: number; seat: number; look?: string; className?: string }) {
  const { x, y } = XY(p);
  return (
    <g className={className} transform={`translate(${x} ${y}) scale(0.0085)`}>
      <CoinShape seat={seat} look={look} />
    </g>
  );
}

/** a wooden board with gotis (point → seat) and extra marks on top; `looks` by seat (the recap's players), else Classic */
export function MiniBoard({ gotis, looks, className, under, children }: { gotis: Record<number, number> | number[]; looks?: readonly string[]; className?: string; under?: ReactNode; children?: ReactNode }) {
  const list = Array.isArray(gotis) ? gotis.map((s, p) => [p, s] as const).filter(([, s]) => s >= 0) : Object.entries(gotis).map(([p, s]) => [Number(p), s] as const);
  return (
    <svg className={cx('nv-mini', className)} viewBox="-0.15 -0.15 7.3 7.3" aria-hidden>
      <rect x="-0.15" y="-0.15" width="7.3" height="7.3" rx="0.35" className="nv-mini-frame" />
      <rect x="0.1" y="0.1" width="6.8" height="6.8" rx="0.2" className="nv-mini-face" />
      <BoardInlay />
      {Array.from({ length: 24 }, (_, p) => (
        <Cup key={p} {...XY(p)} />
      ))}
      {under}
      {list.map(([p, s]) => (
        <Goti key={p} p={p} seat={s} look={looks?.[s]} />
      ))}
      {children}
    </svg>
  );
}

/** an arrow between two points, straight or arched (for a flight) */
function Arrow({ from, to, arch }: { from: number; to: number; arch?: boolean }) {
  const a = XY(from);
  const b = XY(to);
  const mx = (a.x + b.x) / 2 + (arch ? (b.y - a.y) * 0.35 : 0);
  const my = (a.y + b.y) / 2 - (arch ? (b.x - a.x) * 0.35 + 0.6 : 0);
  return (
    <g className={cx('nv-pic-arrow', arch && 'arch')}>
      <path d={`M${a.x} ${a.y}Q${mx} ${my} ${b.x} ${b.y}`} markerEnd="url(#nv-pic-head)" />
    </g>
  );
}

/** a glowing target ring at a point */
const Ring = ({ p, fly }: { p: number; fly?: boolean }) => <circle className={cx('nv-pic-ring', fly && 'fly')} cx={XY(p).x} cy={XY(p).y} r="0.36" />;

/** a red cross over a goti that is taken */
const Cross = ({ p }: { p: number }) => {
  const { x, y } = XY(p);
  return <path className="nv-pic-x" d={`M${x - 0.3} ${y - 0.3}L${x + 0.3} ${y + 0.3}M${x + 0.3} ${y - 0.3}L${x - 0.3} ${y + 0.3}`} />;
};

/** a gold bar along a line of three */
const Gold = ({ a, b }: { a: number; b: number }) => <line className="nv-pic-gold" x1={XY(a).x} y1={XY(a).y} x2={XY(b).x} y2={XY(b).y} />;

/** the arrow head, once per picture set */
export function PicDefs() {
  return (
    <svg className="nv-defs" width="0" height="0" aria-hidden focusable="false">
      <defs>
        <marker id="nv-pic-head" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="4" markerHeight="4" orient="auto-start-reverse">
          <path d="M0 0L10 5L0 10z" fill="#69f0ae" />
        </marker>
      </defs>
    </svg>
  );
}

export interface RulePic {
  key: string;
  caption: string;
  pic: ReactNode;
}

/** the rules as pictures, in play order */
export function rulePics(flying: boolean): RulePic[] {
  const pics: RulePic[] = [
    { key: 'board', caption: '24 points, 9 gotis each', pic: <MiniBoard gotis={{ 0: 0, 10: 1, 20: 0, 6: 1 }} /> },
    {
      key: 'place',
      caption: 'Place your 9 gotis one by one',
      pic: (
        <MiniBoard gotis={{ 0: 0, 9: 1, 14: 0 }}>
          <Ring p={2} />
          <Ring p={21} />
          <g className="nv-pic-drop">
            <Goti p={2} seat={0} />
          </g>
        </MiniBoard>
      ),
    },
    {
      key: 'line',
      caption: 'Three in a line takes a goti',
      pic: (
        <MiniBoard gotis={{ 0: 0, 1: 0, 2: 0, 12: 1, 21: 1 }} under={<Gold a={0} b={2} />}>
          <Cross p={12} />
        </MiniBoard>
      ),
    },
    {
      key: 'safe',
      caption: 'Gotis in a line are safe while others are left',
      pic: (
        <MiniBoard gotis={{ 4: 1, 5: 1, 6: 1, 17: 1, 0: 0 }} under={<Gold a={4} b={6} />}>
          <Cross p={17} />
          <text className="nv-pic-shield" x={XY(5).x} y={XY(5).y - 0.55}>🛡️</text>
        </MiniBoard>
      ),
    },
    {
      key: 'slide',
      caption: 'Then slide to a next point',
      pic: (
        <MiniBoard gotis={{ 1: 0, 9: 1, 3: 0, 15: 1, 20: 0 }}>
          <Ring p={2} />
          <Arrow from={1} to={2} />
        </MiniBoard>
      ),
    },
  ];
  if (flying)
    pics.push({
      key: 'fly',
      caption: 'With 3 left, fly to any empty point',
      pic: (
        <MiniBoard gotis={{ 6: 0, 12: 0, 18: 0, 1: 1, 9: 1, 3: 1, 13: 1 }}>
          <Ring p={2} fly />
          <Arrow from={6} to={2} arch />
        </MiniBoard>
      ),
    });
  pics.push({
    key: 'win',
    caption: 'Leave them 2 gotis or no move',
    pic: (
      <MiniBoard gotis={{ 0: 0, 2: 0, 9: 0, 13: 0, 19: 0, 22: 1, 7: 1 }} className="nv-pic-win">
        <text className="nv-pic-crown" x="3.5" y="3.95">🏆</text>
      </MiniBoard>
    ),
  });
  return pics;
}
