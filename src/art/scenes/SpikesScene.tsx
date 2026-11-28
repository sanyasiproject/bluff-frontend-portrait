// Spike Attack: a stone temple arena seen from above, steel spikes shooting in from the left wall, crates and little people running and hiding
import type { ReactElement } from 'react';
import { SceneBg, Spark, url, type IdFn, type SceneProps } from './common';

const N = 5;
const S = 38;
const K = 0.66;
const X0 = 65;
const Y0 = 36;
const HOT = 2;

/** screen centre of tile (c, r) */
const at = (c: number, r: number) => [X0 + c * S + S / 2, Y0 + (r * S + S / 2) * K];

const INK = '#2a1a10';
const SKIN = '#f6c79e';

type Pose = 'run' | 'hide';

/** one limb from (x, y), swung by `a` degrees: a rounded stroke with a hand or shoe at the end */
function Limb({ x, y, len, a, w, col, end, er }: { x: number; y: number; len: number; a: number; w: number; col: string; end: string; er: number }) {
  return (
    <g transform={`rotate(${a} ${x} ${y})`}>
      <path d={`M${x} ${y}v${len}`} stroke={INK} strokeWidth={w + 2.4} strokeLinecap="round" />
      <path d={`M${x} ${y}v${len}`} stroke={col} strokeWidth={w} strokeLinecap="round" />
      <ellipse cx={x} cy={y + len + er * 0.4} rx={er * 1.2} ry={er} fill={end} stroke={INK} strokeWidth="1.1" />
    </g>
  );
}

/** a little person in a player colour, standing on (x, y): running (mid-stride, facing `dir`) or crouched in hiding with a worried face */
function Person({ x, y, col, hat, pose, dir = 1 }: { x: number; y: number; col: string; hat: 'cap' | 'band' | 'beanie'; pose: Pose; dir?: 1 | -1 }) {
  const run = pose === 'run';
  const lean = run ? 10 : -6;
  const legs = run ? (
    <>
      <Limb x={-3.5} y={-13} len={10} a={38} w={4.4} col="#41506b" end="#3b2a20" er={2.3} />
      <Limb x={3.5} y={-13} len={10} a={-34} w={4.4} col="#41506b" end="#3b2a20" er={2.3} />
    </>
  ) : (
    <>
      <path d="M-4-11l-5 5 4 6M4-11l5 5-3 6" stroke={INK} strokeWidth="6.6" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <path d="M-4-11l-5 5 4 6M4-11l5 5-3 6" stroke="#41506b" strokeWidth="4.2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <ellipse cx="-4.5" cy="0.6" rx="2.8" ry="2" fill="#3b2a20" stroke={INK} strokeWidth="1.1" />
      <ellipse cx="6.5" cy="0.6" rx="2.8" ry="2" fill="#3b2a20" stroke={INK} strokeWidth="1.1" />
    </>
  );
  const top = run ? -42 : -34;
  return (
    <g transform={`translate(${x} ${y}) scale(${dir * 1.05} 1.05)`}>
      <ellipse cy="0.5" rx="13" ry="3.6" fill="#1a0f08" opacity="0.38" />
      {run && <path d="M-26-30h10M-30-23h12M-24-16h8" stroke="#fff" strokeWidth="2" strokeLinecap="round" opacity="0.75" />}
      <g transform={`rotate(${lean} 0 ${run ? -13 : -10})`}>
        {legs}
        <Limb x={-6} y={top + 18} len={9} a={run ? -60 : 150} w={3.8} col={col} end={SKIN} er={2.1} />
        <rect x="-7.5" y={top + 15} width="15" height="17" rx="5.5" fill={col} stroke={INK} strokeWidth="1.3" />
        <path d={`M-7.5 ${top + 27}h15a5.5 5.5 0 0 1-5.5 5H-2a5.5 5.5 0 0 1-5.5-5z`} fill="#000" opacity="0.2" />
        <Limb x={6} y={top + 18} len={9} a={run ? 55 : -150} w={3.8} col={col} end={SKIN} er={2.1} />
        <g transform={`translate(0 ${top + 6})`}>
          <circle r="9.6" fill={SKIN} stroke={INK} strokeWidth="1.4" />
          {run ? (
            <>
              <ellipse cx="0" cy="0.5" rx="1.5" ry="2" fill={INK} />
              <ellipse cx="5.5" cy="0.5" rx="1.5" ry="2" fill={INK} />
              <path d="M0.5 5q3 2.6 6 0" stroke={INK} strokeWidth="1.3" fill="none" strokeLinecap="round" />
            </>
          ) : (
            <>
              <path d="M-6-4.5l3.5 1.4M6-4.5l-3.5 1.4" stroke={INK} strokeWidth="1.2" strokeLinecap="round" />
              <ellipse cx="-3.4" cy="0.3" rx="1.8" ry="2.3" fill={INK} />
              <ellipse cx="3.4" cy="0.3" rx="1.8" ry="2.3" fill={INK} />
              <ellipse cy="5.3" rx="1.7" ry="1.9" fill="#5a1020" />
            </>
          )}
          <ellipse cx="-6.3" cy="3.6" rx="1.7" ry="1" fill="#ff7b8f" opacity="0.55" />
          <ellipse cx="7" cy="3.6" rx="1.7" ry="1" fill="#ff7b8f" opacity="0.55" />
          {hat === 'cap' && (
            <>
              <path d="M-9.6-2.6a9.6 8.6 0 0 1 19.2 0z" fill={col} stroke={INK} strokeWidth="1.3" strokeLinejoin="round" />
              <path d="M2.5-3h10a1.6 1.6 0 0 1 0 3.2h-10z" fill={col} stroke={INK} strokeWidth="1.2" />
            </>
          )}
          {hat === 'band' && (
            <>
              <path d="M-9.4-6q9.4-3.8 18.8 0v4q-9.4-3.8-18.8 0z" fill={col} stroke={INK} strokeWidth="1.2" strokeLinejoin="round" />
              <path d="M-9-4.4l-6-3 .8 6.4z" fill={col} stroke={INK} strokeWidth="1.1" strokeLinejoin="round" />
            </>
          )}
          {hat === 'beanie' && (
            <>
              <path d="M-10-2a10 10 0 0 1 20 0z" fill={col} stroke={INK} strokeWidth="1.3" />
              <rect x="-10.4" y="-2.6" width="20.8" height="3" fill="#fff" stroke={INK} strokeWidth="1" />
              <circle cy="-12.6" r="2.8" fill="#fff" stroke={INK} strokeWidth="1.1" />
            </>
          )}
        </g>
      </g>
    </g>
  );
}

/** a wooden crate with metal corner plates, standing on (x, y) */
function Crate({ id, x, y }: { id: IdFn; x: number; y: number }) {
  const w = 28;
  const h = 19;
  const t = 12;
  const plate = (px: number, py: number) => (
    <g key={`${px}${py}`}>
      <rect x={px - 3} y={py - 3} width="6" height="6" rx="1" fill={url(id('metal'))} stroke="#4a5058" strokeWidth="0.5" />
      <circle cx={px} cy={py} r="0.9" fill="#3a3f46" />
    </g>
  );
  return (
    <g transform={`translate(${x - w / 2} ${y - h})`}>
      <ellipse cx={w / 2 + 3} cy={h + 1} rx={w / 2 + 3} ry="4" fill="#1a0f08" opacity="0.35" />
      <rect y={-t} width={w} height={t} fill={url(id('woodTop'))} stroke="#5c3510" strokeWidth="0.8" />
      <path d={`M0 ${-t / 2}H${w}`} stroke="#8a5420" strokeWidth="0.6" opacity="0.7" />
      <rect width={w} height={h} fill={url(id('wood'))} stroke="#5c3510" strokeWidth="0.8" />
      <rect x="2.5" y="2.5" width={w - 5} height={h - 5} fill="none" stroke="#6b3d12" strokeWidth="1.6" />
      <path d={`M3 ${h - 3}L${w - 3} 3`} stroke="#6b3d12" strokeWidth="2" />
      <path d={`M3 ${h / 2}H${w - 3}`} stroke="#6b3d12" strokeWidth="0.6" opacity="0.6" />
      {[plate(2.5, 2.5), plate(w - 2.5, 2.5), plate(2.5, h - 2.5), plate(w - 2.5, h - 2.5), plate(2.5, -t + 2.5), plate(w - 2.5, -t + 2.5)]}
      <path d={`M1 ${-t + 0.8}H${w - 1}`} stroke="#fff" strokeOpacity="0.5" strokeWidth="1" />
    </g>
  );
}

function Heart({ x, y }: { x: number; y: number }) {
  return (
    <path
      transform={`translate(${x} ${y}) scale(1.2)`}
      d="M0 3C-6-2-6-7-2.6-7.4-1-7.6 0-6.4 0-5.6 0-6.4 1-7.6 2.6-7.4 6-7 6-2 0 3Z"
      fill="#ff2d55"
      stroke="#fff"
      strokeWidth="0.9"
    />
  );
}

const CRACKS = ['M6 4l7 6 3 7', 'M24 3l-5 8 4 6', 'M9 20l6-4 9 2', 'M5 12l9-1'];

export function SpikesScene({ id, colors }: SceneProps) {
  const fw = N * S;
  const fh = N * S * K;
  const tiles: ReactElement[] = [];
  for (let r = 0; r < N; r++)
    for (let c = 0; c < N; c++) {
      const x = X0 + c * S + 1.5;
      const y = Y0 + r * S * K + 1.2;
      const crack = (r * 3 + c * 7) % 4;
      tiles.push(
        <g key={`${r}-${c}`}>
          <rect x={x} y={y} width={S - 3} height={S * K - 2.4} rx="2.5" fill={url(id((r + c) % 2 ? 'stoneA' : 'stoneB'))} />
          <path d={`M${x + 1.5} ${y + 1}H${x + S - 4.5}`} stroke="#fff" strokeOpacity="0.55" strokeWidth="1" />
          {(r + c) % 3 === 0 && <path transform={`translate(${x} ${y}) scale(1 ${K})`} d={CRACKS[crack]} stroke="#8c7b62" strokeWidth="0.8" fill="none" opacity="0.8" />}
        </g>,
      );
    }
  const hy = Y0 + HOT * S * K;
  const cy = hy + (S * K) / 2;
  const spikes: [number, number, number][] = [[-8, 104, 1.05], [8, 110, 1.05], [0, 120, 1.3]];
  const [rx, ry] = at(1.3, 0.6);
  const [hx, hy2] = at(4, HOT);
  const [bx, by] = at(2.2, 3.7);
  const [c1x, c1y] = at(3, HOT);
  const [c2x, c2y] = at(0, 4);
  const [c3x, c3y] = at(4, 0);
  const foot = (S * K) / 2 - 3;
  return (
    <g>
      <SceneBg id={id} colors={colors} />
      <defs>
        <linearGradient id={id('stoneA')} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#f1e8d6" />
          <stop offset="1" stopColor="#cdbd9f" />
        </linearGradient>
        <linearGradient id={id('stoneB')} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#e6dbc4" />
          <stop offset="1" stopColor="#c1b091" />
        </linearGradient>
        <linearGradient id={id('rimTop')} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#b9ab95" />
          <stop offset="1" stopColor="#7c6e5c" />
        </linearGradient>
        <linearGradient id={id('rimFront')} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#6e6252" />
          <stop offset="1" stopColor="#3f362c" />
        </linearGradient>
        <linearGradient id={id('wood')} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#e0a55e" />
          <stop offset="1" stopColor="#a8652a" />
        </linearGradient>
        <linearGradient id={id('woodTop')} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#f6cb8a" />
          <stop offset="1" stopColor="#c98a45" />
        </linearGradient>
        <linearGradient id={id('metal')} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="1" stopColor="#8d96a3" />
        </linearGradient>
        <linearGradient id={id('steel')} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="0.45" stopColor="#d3dae3" />
          <stop offset="1" stopColor="#5d6878" />
        </linearGradient>
        <linearGradient id={id('danger')} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#ff1f3d" stopOpacity="0.9" />
          <stop offset="1" stopColor="#ff1f3d" stopOpacity="0.4" />
        </linearGradient>
        <linearGradient id={id('streak')} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#fff" stopOpacity="0" />
          <stop offset="1" stopColor="#fff" stopOpacity="0.8" />
        </linearGradient>
      </defs>
      {/* the arena: shadow, front wall, rim top, floor well */}
      <rect x={X0 - 11} y={Y0 + 2} width={fw + 28} height={fh + 32} rx="12" fill="#16052e" opacity="0.45" />
      <rect x={X0 - 13} y={Y0 + fh} width={fw + 26} height="21" rx="6" fill={url(id('rimFront'))} />
      {[1, 2, 3, 4, 5].map((i) => (
        <path key={i} d={`M${X0 - 13 + i * ((fw + 26) / 6)} ${Y0 + fh + 9}v11`} stroke="#2a221a" strokeOpacity="0.5" strokeWidth="1.2" />
      ))}
      <rect x={X0 - 13} y={Y0 - 10} width={fw + 26} height={fh + 21} rx="7" fill={url(id('rimTop'))} />
      <rect x={X0 - 13} y={Y0 - 10} width={fw + 26} height={fh + 21} rx="7" fill="none" stroke="#fff" strokeOpacity="0.35" strokeWidth="1" />
      <rect x={X0 - 2} y={Y0 - 2} width={fw + 4} height={fh + 4} rx="3" fill="#3d3328" />
      {tiles}
      {/* danger: the spike row glows red */}
      <rect x={X0 + 2} y={hy + 1} width={S * 3 - 4} height={S * K - 2} rx="3" fill={url(id('danger'))} />
      <rect x={X0} y={hy - 2} width={S * 3} height={S * K + 4} rx="8" fill="#ff1f3d" opacity="0.45" filter={url(id('soft'))} />
      {/* the square in the crate's shadow stays safe */}
      <rect x={X0 + S * 4 + 2} y={hy + 1.5} width={S - 4} height={S * K - 3} rx="3" fill="#69f0ae" fillOpacity="0.28" stroke="#69f0ae" strokeWidth="1.6" />
      {/* spike slots along the left wall, the hot one open */}
      {[0, 1, 3, 4].map((r) => (
        <rect key={r} x={X0 - 11} y={Y0 + r * S * K + 6} width="7" height={S * K - 12} rx="2" fill="#2a221a" opacity="0.7" />
      ))}
      <rect x={X0 - 12} y={hy + 2} width="10" height={S * K - 4} rx="2" fill="#1a130d" />
      <path d={`M${X0 - 6} ${cy}H${X0 + 106}`} stroke={url(id('streak'))} strokeWidth="9" strokeLinecap="round" opacity="0.5" />
      {spikes.map(([dy, len, s]) => (
        <g key={dy}>
          <rect x={X0 - 10} y={cy + dy - 1.6 * s} width={len - 14} height={3.2 * s} fill="#6b7686" />
          <path d={`M${X0 + len - 34} ${cy + dy - 6.5 * s}L${X0 + len} ${cy + dy}L${X0 + len - 34} ${cy + dy + 6.5 * s}Z`} fill={url(id('steel'))} stroke="#3e4652" strokeWidth="0.6" />
          <path d={`M${X0 + len - 28} ${cy + dy - 2.6 * s}L${X0 + len - 3} ${cy + dy - 0.3}`} stroke="#fff" strokeWidth="1" strokeOpacity="0.9" strokeLinecap="round" />
        </g>
      ))}
      {/* pieces, back to front: a runner up top, one hiding behind the crate the spikes hit, one running clear below */}
      <Crate id={id} x={c3x} y={c3y + foot} />
      <Person x={rx} y={ry + foot} col="#ff5252" hat="cap" pose="run" />
      <Heart x={rx - 10} y={ry - 44} />
      <Heart x={rx + 4} y={ry - 47} />
      <Heart x={rx + 18} y={ry - 44} />
      <Person x={hx} y={hy2 + foot} col="#ffd740" hat="beanie" pose="hide" dir={-1} />
      <Crate id={id} x={c1x} y={c1y + foot} />
      <Crate id={id} x={c2x} y={c2y + foot} />
      <Person x={bx} y={by + foot} col="#40c4ff" hat="band" pose="run" />
      <Spark x={278} y={36} r={8} />
      <Spark x={40} y={150} r={6} fill="#fff6c2" />
      <Spark x={290} y={150} r={5} />
    </g>
  );
}
