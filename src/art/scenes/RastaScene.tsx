// Rasta Rok: a 9x9 stone courtyard, a teal and an orange goti racing to the far edges, red brick walls in the grooves, one dropping in
import type { ReactElement } from 'react';
import { SceneBg, Spark, url, type SceneProps } from './common';
import { Goti } from './pieces';

// courtyard edges (cells 0..9) on a board leaning away from us
const N = 9;
const P = (u: number, v: number): [number, number] => {
  const t = v / N;
  const tt = (t * (1 + 0.25 * t)) / 1.25;
  const hw = 90 + 30 * tt;
  return [158 + (u / N - 0.5) * 2 * hw, 42 + 132 * tt];
};
const poly = (pts: [number, number][]) => `M${pts.map((p) => p.map((n) => n.toFixed(1)).join(' ')).join('L')}Z`;
const up = (p: [number, number], h: number): [number, number] => [p[0], p[1] - h];
const STONE = ['#d9cbb4', '#cbbba2', '#e2d6c2', '#c4b39a'];
const H = 14;

/** a brick wall lying in a row groove at v, from column u for two cells; lift raises it */
function RowWall({ u, v, lift = 0 }: { u: number; v: number; lift?: number }) {
  const b1 = up(P(u + 0.06, v), lift);
  const b2 = up(P(u + 1.94, v), lift);
  const t1 = up(b1, H);
  const t2 = up(b2, H);
  const k1 = up(P(u + 0.06, v - 0.16), lift + H);
  const k2 = up(P(u + 1.94, v - 0.16), lift + H);
  const w = b2[0] - b1[0];
  const joints: string[] = [];
  for (let row = 0; row < 3; row++) {
    const y = t1[1] + (row * H) / 3;
    joints.push(`M${b1[0]} ${y}H${b2[0]}`);
    for (let j = row % 2 ? 0.5 : 1; j < 4; j++) joints.push(`M${b1[0] + (w * j) / 4} ${y}v${H / 3}`);
  }
  return (
    <g>
      <path d={poly([t1, t2, k2, k1])} fill="#e88a5c" />
      <path d={poly([b1, b2, t2, t1])} fill="#b84a22" />
      <path d={joints.join('')} stroke="#f6c9a4" strokeOpacity="0.75" strokeWidth="0.9" />
      <path d={poly([b1, b2, t2, t1])} fill="none" stroke="#5a1e08" strokeOpacity="0.6" strokeWidth="0.8" />
    </g>
  );
}

/** a brick wall standing in a column groove at u, from row v for two cells */
function ColWall({ u, v }: { u: number; v: number }) {
  const a = P(u - 0.12, v + 0.06);
  const b = P(u - 0.12, v + 1.94);
  const c = P(u + 0.12, v + 1.94);
  const joints: string[] = [];
  for (let j = 1; j < 3; j++) {
    const p = P(u - 0.12, v + 0.06 + (1.88 * j) / 3);
    joints.push(`M${p[0]} ${p[1]}v${-H}`);
  }
  return (
    <g>
      <path d={poly([a, b, up(b, H), up(a, H)])} fill="#a3401c" />
      <path d={joints.join('')} stroke="#f6c9a4" strokeOpacity="0.6" strokeWidth="0.9" />
      <path d={poly([up(a, H), up(b, H), up(c, H), up(P(u + 0.12, v + 0.06), H)])} fill="#e88a5c" />
      <path d={poly([b, c, up(c, H), up(b, H)])} fill="#c4552a" />
    </g>
  );
}

export function RastaScene({ id, colors }: SceneProps) {
  const slabs: ReactElement[] = [];
  for (let r = 0; r < N; r++)
    for (let c = 0; c < N; c++) {
      const g = 0.06;
      const q = [P(c + g, r + g), P(c + 1 - g, r + g), P(c + 1 - g, r + 1 - g), P(c + g, r + 1 - g)];
      slabs.push(
        <g key={`${r}${c}`}>
          <path d={poly(q)} fill={STONE[(r * 7 + c * 3 + ((r * c) % 5)) % 4]} />
          <path d={`M${q[3].join(' ')}L${q[0].join(' ')}L${q[1].join(' ')}`} fill="none" stroke="#fffaf0" strokeOpacity="0.75" strokeWidth="1" />
          <path d={`M${q[1].join(' ')}L${q[2].join(' ')}L${q[3].join(' ')}`} fill="none" stroke="#6d5d48" strokeOpacity="0.6" strokeWidth="1.2" />
        </g>,
      );
    }
  const rim = poly([P(-0.4, -0.4), P(N + 0.4, -0.4), P(N + 0.4, N + 0.4), P(-0.4, N + 0.4)]);
  const teal = P(3.5, 6.55);
  const orange = P(6.5, 1.45);
  const tealPath = [P(3.5, 6.1), P(3.5, 0.55)];
  return (
    <g>
      <SceneBg id={id} colors={colors} />
      <defs>
        <linearGradient id={id('rim')} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#8f8373" />
          <stop offset="1" stopColor="#5e5446" />
        </linearGradient>
        <linearGradient id={id('sun')} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity="0.3" />
          <stop offset="0.6" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
      </defs>
      {/* the courtyard: stone edge, dark grooves, paving slabs */}
      <g filter={url(id('shadow'))}>
        <path d={rim} fill="#3e352b" transform="translate(0 9)" />
        <path d={rim} fill={url(id('rim'))} />
      </g>
      <path d={poly([P(0, 0), P(N, 0), P(N, N), P(0, N)])} fill="#4a3d30" />
      {slabs}
      <path d={poly([P(0, 0), P(N, 0), P(N, N), P(0, N)])} fill={url(id('sun'))} />
      {/* goal edges: teal heads for the far edge, orange for the near one */}
      <path d={poly([P(0, -0.4), P(N, -0.4), P(N, 0), P(0, 0)])} fill="#1de9b6" opacity="0.9" />
      <path d={`M${P(0, -0.2).join(' ')}L${P(N, -0.2).join(' ')}`} stroke="#a7ffeb" strokeWidth="6" filter={url(id('soft'))} />
      <path d={poly([P(0, N), P(N, N), P(N, N + 0.4), P(0, N + 0.4)])} fill="#ff9100" opacity="0.9" />
      <path d={`M${P(0, N + 0.2).join(' ')}L${P(N, N + 0.2).join(' ')}`} stroke="#ffd180" strokeWidth="6" filter={url(id('soft'))} />
      {/* the walls already down, far to near */}
      <RowWall u={0} v={2} />
      <ColWall u={3} v={4} />
      <RowWall u={1} v={7} />
      {/* teal's run to the far edge */}
      <path d={`M${tealPath[0].join(' ')}L${tealPath[1].join(' ')}`} stroke="#fff" strokeWidth="2.6" strokeDasharray="0.1 5.5" strokeLinecap="round" />
      <path d={`M${tealPath[1][0]} ${tealPath[1][1] - 6}l-6 9h12Z`} fill="#fff" stroke="#fff" strokeWidth="1.5" strokeLinejoin="round" />
      <Goti id={id} k="o" x={orange[0]} y={orange[1]} s={0.76} light="#ffcc80" dark="#e65100" />
      {/* a new wall dropping into the groove in front of orange */}
      <path d={poly([P(6.04, 3.07), P(7.96, 3.07), P(7.96, 2.93), P(6.04, 2.93)])} fill="#fff" opacity="0.6" />
      <path d={`M${P(6.6, 3)[0]} ${P(6.6, 3)[1] - 30}v-8M${P(7.4, 3)[0]} ${P(7.4, 3)[1] - 30}v-8`} stroke="#fff" strokeOpacity="0.85" strokeWidth="2.2" strokeLinecap="round" />
      <g filter={url(id('shadow'))}>
        <RowWall u={6} v={3} lift={9} />
      </g>
      <Goti id={id} k="t" x={teal[0]} y={teal[1]} s={0.95} light="#a7ffeb" dark="#00897b" />
      <Spark x={286} y={34} r={8} />
      <Spark x={30} y={120} r={6} fill="#fff6c2" />
      <Spark x={292} y={170} r={5} />
    </g>
  );
}
