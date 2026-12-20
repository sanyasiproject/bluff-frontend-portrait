// Mela Maidan: a grassy fairground map of round plots joined by sandy paths, pink and teal striped-awning stalls that never touch a rival's, gold coins on the free plots, a new pink stall dropping onto the front plot, a ferris wheel and bunting behind
import { SceneBg, Spark, url, type IdFn, type SceneProps } from './common';
import { FlatCoin, GoldDefs } from './NimScene';

type Pt = [number, number];
const PLOT: Record<string, Pt> = {
  A: [62, 110], B: [118, 92], C: [176, 98], D: [234, 86], E: [282, 110],
  F: [84, 152], G: [144, 140], H: [204, 144], I: [262, 154], J: [174, 176],
};
const PATHS = ['AB', 'BC', 'CD', 'DE', 'AF', 'FG', 'GH', 'HI', 'IE', 'BG', 'CH', 'DI', 'GJ', 'HJ'];
const PINK: [string, string] = ['#ff4f8b', '#ad1457'];
const TEAL: [string, string] = ['#1de9b6', '#00796b'];
/** stalls by plot; no pink plot shares a path with a teal one */
const STALLS: [string, [string, string]][] = [['D', TEAL], ['B', PINK], ['A', PINK], ['E', TEAL], ['F', PINK], ['I', TEAL]];
/** coins on the free plots */
const COINS: [string, number][] = [['C', 3], ['G', 2], ['H', 1]];

/** a market stall with a striped awning, base centre at (0, 0) */
function Stall({ c, ghost }: { c: [string, string]; ghost?: boolean }) {
  const stripes = Array.from({ length: 6 }, (_, i) => {
    const tl = -10 + (20 / 6) * i;
    const bl = -17 + (34 / 6) * i;
    return <path key={i} d={`M${tl.toFixed(2)} -42H${(tl + 20 / 6).toFixed(2)}L${(bl + 34 / 6).toFixed(2)} -29H${bl.toFixed(2)}Z`} fill={i % 2 ? '#fffaf0' : c[0]} />;
  });
  const scallops = Array.from({ length: 6 }, (_, i) => (
    <path key={i} d={`M${(-17 + (34 / 6) * i).toFixed(2)} -29a${(17 / 6).toFixed(2)} 2.8 0 0 0 ${(34 / 6).toFixed(2)} 0Z`} fill={i % 2 ? '#fffaf0' : c[0]} stroke={c[1]} strokeWidth="0.6" />
  ));
  return (
    <g opacity={ghost ? 0.85 : 1}>
      {!ghost && <ellipse cx="3" cy="1.5" rx="19" ry="5.5" fill="#0b2a12" opacity="0.4" />}
      <path d="M-12.5 -14V-30M12.5 -14V-30" stroke="#6d4c41" strokeWidth="2.2" strokeLinecap="round" />
      <rect x="-14" y="-15" width="28" height="15" rx="2" fill={c[1]} />
      <rect x="-14" y="-15" width="28" height="4" rx="1.5" fill="#ffe0b2" />
      <path d="M-14 -6H14" stroke="#fff" strokeOpacity="0.5" strokeWidth="1.6" />
      <circle cx="-7" cy="-17.5" r="2.6" fill="#ffca28" stroke="#b7791f" strokeWidth="0.6" />
      <circle cx="0" cy="-17.5" r="2.6" fill="#ff7043" stroke="#bf360c" strokeWidth="0.6" />
      <circle cx="7" cy="-17.5" r="2.6" fill="#9ccc65" stroke="#33691e" strokeWidth="0.6" />
      {stripes}
      {scallops}
      <path d="M-10 -42H10L17 -29H-17Z" fill="none" stroke={c[1]} strokeWidth="1" strokeLinejoin="round" />
      <path d="M-9 -41H-1" stroke="#fff" strokeOpacity="0.8" strokeWidth="1.2" strokeLinecap="round" />
      <path d="M0 -42V-51" stroke="#6d4c41" strokeWidth="1.4" strokeLinecap="round" />
      <path d="M0.5 -51l8 2.5l-8 2.5Z" fill={c[0]} stroke={c[1]} strokeWidth="0.6" />
    </g>
  );
}

/** a ferris wheel with gondolas and bulbs, centre at (0, 0) */
function Wheel() {
  const n = 8;
  return (
    <g>
      <path d="M0 0L-20 52M0 0L20 52" stroke="#eceff1" strokeWidth="3" strokeLinecap="round" />
      <circle r="31" fill="none" stroke="#fff" strokeOpacity="0.85" strokeWidth="2.4" />
      <circle r="24" fill="none" stroke="#fff" strokeOpacity="0.5" strokeWidth="1.2" />
      {Array.from({ length: n }, (_, i) => {
        const a = (i * 2 * Math.PI) / n;
        const x = 31 * Math.cos(a);
        const y = 31 * Math.sin(a);
        return (
          <g key={i}>
            <path d={`M0 0L${x.toFixed(1)} ${y.toFixed(1)}`} stroke="#fff" strokeOpacity="0.6" strokeWidth="1" />
            <rect x={x - 4} y={y} width="8" height="7" rx="2.5" fill={['#ff4f8b', '#ffca28', '#1de9b6', '#ff7043'][i % 4]} stroke="#fff" strokeOpacity="0.7" strokeWidth="0.6" />
            <circle cx={(27.5 * Math.cos(a + Math.PI / n)).toFixed(1)} cy={(27.5 * Math.sin(a + Math.PI / n)).toFixed(1)} r="1.3" fill="#fff59d" />
          </g>
        );
      })}
      <circle r="4" fill="#ffca28" stroke="#fff" strokeWidth="1" />
    </g>
  );
}

/** a string of pennant flags hanging along a curve from a through b, sagging to the control point k */
function Bunting({ a, k, b }: { a: Pt; k: Pt; b: Pt }) {
  const at = (t: number): Pt => [
    (1 - t) ** 2 * a[0] + 2 * (1 - t) * t * k[0] + t * t * b[0],
    (1 - t) ** 2 * a[1] + 2 * (1 - t) * t * k[1] + t * t * b[1],
  ];
  const cols = ['#ff4f8b', '#ffca28', '#1de9b6', '#ff7043', '#b388ff'];
  return (
    <g>
      <path d={`M${a.join(' ')}Q${k.join(' ')} ${b.join(' ')}`} stroke="#fff" strokeOpacity="0.7" strokeWidth="1" fill="none" />
      {Array.from({ length: 9 }, (_, i) => {
        const [x, y] = at(0.06 + i * 0.11);
        return <path key={i} d={`M${(x - 4.5).toFixed(1)} ${y.toFixed(1)}h9l-4.5 9Z`} fill={cols[i % cols.length]} stroke="#fff" strokeOpacity="0.5" strokeWidth="0.5" />;
      })}
    </g>
  );
}

/** a round dirt plot */
function Plot({ id, p }: { id: IdFn; p: Pt }) {
  return (
    <g>
      <ellipse cx={p[0]} cy={p[1] + 2} rx="21" ry="10.5" fill="#8d6331" />
      <ellipse cx={p[0]} cy={p[1]} rx="21" ry="10.5" fill={url(id('plot'))} stroke="#fff3e0" strokeOpacity="0.6" strokeWidth="1" />
    </g>
  );
}

export function MelaScene({ id, colors }: SceneProps) {
  const [gx, gy] = PLOT.J;
  const stalls = [
    ...STALLS.map(([k, c]) => ({ y: PLOT[k][1], el: <g key={k} transform={`translate(${PLOT[k][0]} ${PLOT[k][1]})`}><Stall c={c} /></g> })),
    {
      y: gy,
      el: (
        <g key="new" transform={`translate(${gx} ${gy - 14})`} filter={url(id('shadow'))}>
          <Stall c={PINK} ghost />
        </g>
      ),
    },
  ].sort((a, b) => a.y - b.y);
  const pathD = PATHS.map(([a, b]) => `M${PLOT[a].join(' ')}L${PLOT[b].join(' ')}`).join('');
  return (
    <g>
      <SceneBg id={id} colors={colors} />
      <GoldDefs id={id} />
      <defs>
        <radialGradient id={id('grass')} cx="0.35" cy="0.25" r="0.85">
          <stop offset="0" stopColor="#b7f06a" />
          <stop offset="0.55" stopColor="#5fb83a" />
          <stop offset="1" stopColor="#2f7d2a" />
        </radialGradient>
        <radialGradient id={id('plot')} cx="0.4" cy="0.3" r="0.8">
          <stop offset="0" stopColor="#ffe9c2" />
          <stop offset="0.6" stopColor="#ecc68d" />
          <stop offset="1" stopColor="#cf9f5f" />
        </radialGradient>
      </defs>
      {/* behind the ground: the big wheel and a string of flags */}
      <g transform="translate(262 40)" opacity="0.92">
        <Wheel />
      </g>
      <Bunting a={[-4, 10]} k={[92, 52]} b={[196, 6]} />
      {/* the fairground: grass, sandy paths, round plots */}
      <g filter={url(id('shadow'))}>
        <ellipse cx="168" cy="140" rx="160" ry="62" fill="#1f5a1f" />
        <ellipse cx="168" cy="132" rx="160" ry="62" fill={url(id('grass'))} />
      </g>
      <path d="M40 132l-2 -4M40 132l1 -5M40 132l3 -4M300 140l-2 -4M300 140l1 -5M300 140l3 -4M118 182l-2 -4M118 182l1 -5M118 182l3 -4M232 182l-2 -4M232 182l1 -5M232 182l3 -4" stroke="#2e7d32" strokeWidth="1.2" strokeLinecap="round" />
      <path d={pathD} stroke="#b58a52" strokeWidth="12" strokeLinecap="round" />
      <path d={pathD} stroke="#f7e2b8" strokeWidth="8.5" strokeLinecap="round" />
      {Object.entries(PLOT).map(([k, p]) => (
        <Plot key={k} id={id} p={p} />
      ))}
      {COINS.map(([k, n]) => {
        const [x, y] = PLOT[k];
        return (
          <g key={k}>
            {Array.from({ length: n }, (_, i) => (
              <FlatCoin key={i} id={id} x={x + (i - (n - 1) / 2) * 9} y={y + 1 - (i % 2) * 2} rx={6.5} />
            ))}
          </g>
        );
      })}
      {/* the plot the new pink stall is dropping onto */}
      <ellipse cx={gx} cy={gy} rx="22" ry="11" fill="#ff4f8b" opacity="0.3" />
      <ellipse cx={gx + 2} cy={gy + 1} rx="15" ry="5" fill="#3a0a1e" opacity="0.35" />
      <ellipse cx={gx} cy={gy} rx="22" ry="11" fill="none" stroke="#fff" strokeWidth="1.8" strokeDasharray="4 3" />
      {stalls.map((s) => s.el)}
      <path d={`M${gx - 24} ${gy - 40}v12M${gx + 24} ${gy - 40}v12M${gx - 29} ${gy - 32}v8M${gx + 29} ${gy - 32}v8`} stroke="#fff" strokeOpacity="0.85" strokeWidth="2" strokeLinecap="round" />
      <Spark x={36} y={58} r={6} />
      <Spark x={204} y={30} r={5} fill="#fff6c2" />
      <Spark x={300} y={180} r={5} />
    </g>
  );
}
