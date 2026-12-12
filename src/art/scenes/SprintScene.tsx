// Sadak Sprint: a three-lane road from above, little cars racing right to a chequered line, one on nitro, a see-through ghost car, a cone, oil, a pothole and a glowing nitro can
import { SceneBg, Spark, url, type IdFn, type SceneProps } from './common';

const LANE = 36;
const KERB = ['#e53935', '#fff'];

/** a top-down car facing right, centred on (x, y) */
function Car({ id, x, y, body, dark, ghost = false }: { id: IdFn; x: number; y: number; body: string; dark: string; ghost?: boolean }) {
  return (
    <g transform={`translate(${x} ${y})`} opacity={ghost ? 0.45 : 1} filter={ghost ? undefined : url(id('shadow'))}>
      {[[-15, -13.5], [-15, 8.5], [7, -13.5], [7, 8.5]].map(([wx, wy]) => (
        <rect key={`${wx}${wy}`} x={wx} y={wy} width="9" height="5" rx="1.6" fill="#16161c" />
      ))}
      <rect x="-21" y="-11" width="42" height="22" rx="8" fill={body} stroke={ghost ? '#fff' : dark} strokeWidth={ghost ? 1.4 : 1} strokeDasharray={ghost ? '3 2' : undefined} />
      <rect x="-21" y="-2.6" width="42" height="5.2" fill="#fff" opacity="0.32" />
      <rect x="-9" y="-8" width="11" height="16" rx="3.5" fill={dark} opacity="0.55" />
      <path d="M3 -8.5Q10 0 3 8.5L-1 7.5V-7.5Z" fill="#1c2738" />
      <path d="M4.5 -6Q7.5 -2 6.8 1" stroke="#9fd3ff" strokeWidth="1.2" fill="none" strokeLinecap="round" />
      <rect x="-16.5" y="-7" width="5" height="14" rx="2" fill="#1c2738" />
      <ellipse cx="19" cy="-7" rx="1.6" ry="2.4" fill="#fff59d" />
      <ellipse cx="19" cy="7" rx="1.6" ry="2.4" fill="#fff59d" />
      <rect x="-21" y="-9.5" width="1.8" height="4" rx="0.8" fill="#ff1744" />
      <rect x="-21" y="5.5" width="1.8" height="4" rx="0.8" fill="#ff1744" />
      <rect x="-21" y="-11" width="42" height="22" rx="8" fill={url(id('sheen'))} opacity="0.6" />
    </g>
  );
}

export function SprintScene({ id, colors }: SceneProps) {
  const kerbs = Array.from({ length: 30 }, (_, i) => -210 + i * 14);
  const flag = Array.from({ length: 36 }, (_, i) => i);
  return (
    <g>
      <SceneBg id={id} colors={colors} />
      <defs>
        <linearGradient id={id('road')} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#4a4f5c" />
          <stop offset="0.5" stopColor="#3b3f4a" />
          <stop offset="1" stopColor="#2e313a" />
        </linearGradient>
        <linearGradient id={id('grass')} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#7ed957" />
          <stop offset="1" stopColor="#3fa34d" />
        </linearGradient>
        <linearGradient id={id('flame')} x1="1" y1="0" x2="0" y2="0">
          <stop offset="0" stopColor="#fff9c4" />
          <stop offset="0.35" stopColor="#ffb300" />
          <stop offset="0.75" stopColor="#ff3d00" stopOpacity="0.8" />
          <stop offset="1" stopColor="#ff3d00" stopOpacity="0" />
        </linearGradient>
        <linearGradient id={id('can')} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#0091ea" />
          <stop offset="0.45" stopColor="#80d8ff" />
          <stop offset="1" stopColor="#01579b" />
        </linearGradient>
        <radialGradient id={id('pit')} cx="0.45" cy="0.4" r="0.6">
          <stop offset="0" stopColor="#0d0e12" />
          <stop offset="0.75" stopColor="#1e2028" />
          <stop offset="1" stopColor="#5a5f6c" />
        </radialGradient>
      </defs>
      {/* the road, leaning a little: grass verges, red-white kerbs, asphalt, dashed lanes */}
      <g transform="translate(160 106) rotate(-7)">
        <g filter={url(id('shadow'))}>
          <rect x="-220" y="-80" width="440" height="160" fill={url(id('grass'))} />
        </g>
        {kerbs.map((x, i) => (
          <g key={x}>
            <rect x={x} y="-61" width="14" height="7" fill={KERB[i % 2]} />
            <rect x={x} y="54" width="14" height="7" fill={KERB[(i + 1) % 2]} />
          </g>
        ))}
        <rect x="-220" y="-54" width="440" height="108" fill={url(id('road'))} />
        <path d={`M-220 ${-LANE / 2}H220M-220 ${LANE / 2}H220`} stroke="#fff" strokeOpacity="0.85" strokeWidth="2.4" strokeDasharray="14 10" />
        {/* the finish line */}
        {flag.map((i) => (
          <rect key={i} x={118 + (i % 2) * 6} y={-54 + Math.floor(i / 2) * 6} width="6" height="6" fill={(i + Math.floor(i / 2)) % 2 ? '#111' : '#fff'} />
        ))}
        {/* a traffic cone in the top lane */}
        <g transform="translate(-92 -36)">
          <rect x="-8" y="5" width="16" height="4" rx="1.5" fill="#e65100" />
          <path d="M-5.5 5L0 -10L5.5 5Z" fill="#ff9100" stroke="#bf360c" strokeWidth="0.8" strokeLinejoin="round" />
          <path d="M-3.4 -1H3.4L4.3 1.8H-4.3Z" fill="#fff" />
        </g>
        {/* an oil patch and a pothole in the bottom lane */}
        <g transform="translate(-36 36)">
          <path d="M-14 -3Q-12 -10 -2 -8Q6 -12 12 -5Q17 1 10 6Q2 11 -6 7Q-15 6 -14 -3Z" fill="#0b0b10" opacity="0.92" />
          <path d="M-6 -4Q0 -7 6 -3" stroke="#b388ff" strokeWidth="1.6" fill="none" strokeLinecap="round" opacity="0.8" />
          <path d="M-3 2Q3 0 7 3" stroke="#64ffda" strokeWidth="1.3" fill="none" strokeLinecap="round" opacity="0.7" />
        </g>
        <g transform="translate(84 36)">
          <ellipse rx="13" ry="9" fill="#6d7280" />
          <path d="M-11 -2Q-9 -8 -1 -7Q8 -9 11 -1Q10 6 2 7Q-8 8 -11 -2Z" fill={url(id('pit'))} />
          <path d="M-13 -4l-4 -2M11 5l5 2M4 -8l2 -4" stroke="#23252d" strokeWidth="1.2" strokeLinecap="round" />
        </g>
        {/* a glowing nitro can ahead in the middle lane */}
        <g transform="translate(58 0)">
          <circle r="15" fill="#40c4ff" opacity="0.55" filter={url(id('soft'))} />
          <rect x="-6" y="-10" width="12" height="20" rx="3" fill={url(id('can'))} stroke="#e1f5fe" strokeWidth="1" />
          <rect x="-3" y="-13" width="6" height="3.5" rx="1" fill="#b0bec5" />
          <path d="M1.5 -6L-3 1H0.5L-1.5 7L3.5 -1H0Z" fill="#fff59d" />
        </g>
        {/* speed lines and a nitro flame behind the boosting car */}
        <path d="M-150 -6H-104M-140 4H-98M-160 12H-118M-132 -13H-100" stroke="#fff" strokeOpacity="0.7" strokeWidth="2" strokeLinecap="round" />
        <path d="M-50 -5Q-72 -9 -82 0Q-72 9 -50 5Z" fill={url(id('flame'))} />
        <path d="M-50 -2.5Q-62 -3 -66 0Q-62 3 -50 2.5Z" fill="#e1f5fe" opacity="0.9" />
        <Car id={id} x={-30} y={0} body="#40c4ff" dark="#01579b" />
        <Car id={id} x={36} y={-36} body="#ff5252" dark="#8e0000" />
        <Car id={id} x={-118} y={36} body="#ffd740" dark="#8d6e00" />
        <Car id={id} x={22} y={36} body="#69f0ae" dark="#00695c" ghost />
      </g>
      <Spark x={292} y={28} r={8} />
      <Spark x={26} y={30} r={6} fill="#fff6c2" />
      <Spark x={300} y={178} r={5} />
    </g>
  );
}
