// Khota Sikka: a shining brass balance tipped left with numbered coins on both pans, a velvet tray of numbered coins, the cracked fake glowing red under a magnifying glass
import { ART_FONT, SceneBg, Spark, url, type IdFn, type SceneProps } from './common';

const f = (n: number) => n.toFixed(1);
// the beam's pivot, half length and tip (left pan down)
const PX = 160;
const PY = 36;
const L = 74;
const TIP = 10;
const A = (TIP * Math.PI) / 180;
const LH: [number, number] = [PX - L * Math.cos(A), PY + L * Math.sin(A)];
const RH: [number, number] = [PX + L * Math.cos(A), PY - L * Math.sin(A)];
const DROP = 46;
const INK = '#4a2c00';
// the fake coin in the tray, under the lens
const FX = 236;
const FY = 168;

/** an upright coin seen face-on with an embossed number, centre (x, y) */
function Coin({ id, x, y, r = 11, n }: { id: IdFn; x: number; y: number; r?: number; n: number }) {
  return (
    <g>
      <circle cx={x + 1} cy={y + 1.6} r={r} fill="#6b4300" />
      <circle cx={x} cy={y} r={r} fill={url(id('face'))} stroke={INK} strokeWidth="0.9" />
      <circle cx={x} cy={y} r={r * 0.76} fill="none" stroke="#a87400" strokeOpacity="0.7" strokeWidth="1" />
      <text x={x + 0.7} y={y + 1.2} textAnchor="middle" dominantBaseline="central" fontSize={r * 1.1} fontWeight="900" fill="#fff3c4" opacity="0.7" fontFamily={ART_FONT}>{n}</text>
      <text x={x} y={y + 0.5} textAnchor="middle" dominantBaseline="central" fontSize={r * 1.1} fontWeight="900" fill="#6b3f00" fontFamily={ART_FONT}>{n}</text>
      <path d={`M${f(x - r * 0.62)} ${f(y - r * 0.3)}a${r * 0.66} ${r * 0.66} 0 0 1 ${f(r * 0.5)} ${f(-r * 0.4)}`} fill="none" stroke="#fff" strokeOpacity="0.8" strokeWidth="1.2" strokeLinecap="round" />
    </g>
  );
}

/** a coin lying flat in the tray at (x, y); the fake one is cracked */
function FlatCoin({ id, x, y, n, fake, k = 1 }: { id: IdFn; x: number; y: number; n: number; fake?: boolean; k?: number }) {
  const rx = 13 * k;
  const ry = rx * 0.66;
  const th = 3.2 * k;
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d={`M${-rx} 0v${th}a${rx} ${ry} 0 0 0 ${rx * 2} 0v${-th}Z`} fill={url(id('edge'))} stroke={INK} strokeWidth="0.7" />
      <ellipse rx={rx} ry={ry} fill={url(id(fake ? 'fface' : 'face'))} stroke={INK} strokeWidth="0.8" />
      <ellipse rx={rx * 0.76} ry={ry * 0.76} fill="none" stroke="#a87400" strokeOpacity="0.6" strokeWidth={0.9 * k} />
      <g transform={`scale(1 ${ry / rx})`}>
        <text y={0.8 * k} textAnchor="middle" dominantBaseline="central" fontSize={13 * k} fontWeight="900" fill={fake ? '#7a1408' : '#6b3f00'} fontFamily={ART_FONT}>{n}</text>
      </g>
      {fake && <path d={`M${-rx * 0.85} ${-ry * 0.3}l${4 * k} ${1.5 * k}l${2 * k} ${-3 * k}l${4 * k} ${3.4 * k}l${3 * k} ${-2.2 * k}l${4.5 * k} ${4 * k}l${3 * k} ${-1.6 * k}`} fill="none" stroke="#3a0d00" strokeWidth={1.3 * k} strokeLinejoin="round" strokeLinecap="round" />}
      <ellipse cx={-rx * 0.38} cy={-ry * 0.42} rx={rx * 0.3} ry={ry * 0.2} fill="#fff" opacity="0.65" />
    </g>
  );
}

/** a pan hung from the hook at (hx, hy) on three cords, holding upright coins [dx, dy, n] */
function Pan({ id, hx, hy, coins }: { id: IdFn; hx: number; hy: number; coins: [number, number, number][] }) {
  const ry = hy + DROP;
  return (
    <g>
      <path d={`M${f(hx)} ${f(hy)}L${f(hx - 28)} ${f(ry)}M${f(hx)} ${f(hy)}L${f(hx + 28)} ${f(ry)}M${f(hx)} ${f(hy)}L${f(hx)} ${f(ry - 6)}`} stroke="#6b4300" strokeWidth="1.3" />
      <circle cx={hx} cy={hy} r="3.2" fill="none" stroke={INK} strokeWidth="3.4" />
      <circle cx={hx} cy={hy} r="3.2" fill="none" stroke="#ffd54d" strokeWidth="1.8" />
      <ellipse cx={hx} cy={ry} rx="30" ry="6.5" fill="#6b4300" stroke={INK} strokeWidth="0.9" />
      {coins.map(([dx, dy, n]) => (
        <Coin key={n} id={id} x={hx + dx} y={ry + dy} n={n} />
      ))}
      <path d={`M${f(hx - 30)} ${f(ry)}A30 6.5 0 0 0 ${f(hx + 30)} ${f(ry)}Q${f(hx + 26)} ${f(ry + 14)} ${f(hx)} ${f(ry + 14)}Q${f(hx - 26)} ${f(ry + 14)} ${f(hx - 30)} ${f(ry)}Z`} fill={url(id('brass'))} stroke={INK} strokeWidth="0.9" />
      <path d={`M${f(hx - 24)} ${f(ry + 4)}Q${f(hx - 18)} ${f(ry + 10)} ${f(hx - 6)} ${f(ry + 11)}`} fill="none" stroke="#fff" strokeOpacity="0.75" strokeWidth="1.6" strokeLinecap="round" />
    </g>
  );
}

export function KhotaSikkaScene({ id, colors }: SceneProps) {
  const shadow = url(id('shadow'));
  const hx = FX + 15;
  const hy = FY - 15;
  return (
    <g>
      <SceneBg id={id} colors={colors} />
      <defs>
        <linearGradient id={id('brass')} x1="0" y1="0" x2="0.2" y2="1">
          <stop offset="0" stopColor="#fff7c2" />
          <stop offset="0.35" stopColor="#f5c842" />
          <stop offset="0.72" stopColor="#c98d12" />
          <stop offset="1" stopColor="#7a5200" />
        </linearGradient>
        <linearGradient id={id('brassV')} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#7a5200" />
          <stop offset="0.3" stopColor="#fff1a8" />
          <stop offset="0.6" stopColor="#e0a526" />
          <stop offset="1" stopColor="#6b4300" />
        </linearGradient>
        <radialGradient id={id('face')} cx="0.38" cy="0.3" r="0.8">
          <stop offset="0" stopColor="#fff6c8" />
          <stop offset="0.4" stopColor="#ffd54d" />
          <stop offset="0.78" stopColor="#e2a313" />
          <stop offset="1" stopColor="#a86f00" />
        </radialGradient>
        <radialGradient id={id('fface')} cx="0.38" cy="0.3" r="0.8">
          <stop offset="0" stopColor="#fff0d8" />
          <stop offset="0.4" stopColor="#f0b25a" />
          <stop offset="0.8" stopColor="#c8642a" />
          <stop offset="1" stopColor="#8a2e10" />
        </radialGradient>
        <linearGradient id={id('edge')} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#6e4300" />
          <stop offset="0.3" stopColor="#c08a10" />
          <stop offset="0.5" stopColor="#f6cd55" />
          <stop offset="1" stopColor="#653c00" />
        </linearGradient>
        <linearGradient id={id('velvet')} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#5a0f24" />
          <stop offset="1" stopColor="#9c1d3a" />
        </linearGradient>
        <linearGradient id={id('wood')} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#b5733a" />
          <stop offset="1" stopColor="#5a2e10" />
        </linearGradient>
        <radialGradient id={id('halo')} cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#2b1300" stopOpacity="0.42" />
          <stop offset="1" stopColor="#2b1300" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={id('hot')} cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#ffea80" stopOpacity="0.95" />
          <stop offset="0.35" stopColor="#ff5722" stopOpacity="0.8" />
          <stop offset="1" stopColor="#ff1744" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={id('glass')} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#e1f5fe" stopOpacity="0.55" />
          <stop offset="0.5" stopColor="#b3e5fc" stopOpacity="0.12" />
          <stop offset="1" stopColor="#4fc3f7" stopOpacity="0.3" />
        </linearGradient>
        <clipPath id={id('lens')}>
          <circle cx={FX} cy={FY - 2} r="20" />
        </clipPath>
      </defs>
      <ellipse cx="160" cy="74" rx="150" ry="82" fill={url(id('halo'))} />
      {/* the stand: plinth, dome and pillar */}
      <g filter={shadow}>
        <path d={`M${PX - 34} 136v6a34 7 0 0 0 68 0v-6Z`} fill="#7a5200" stroke={INK} strokeWidth="0.9" />
        <ellipse cx={PX} cy="136" rx="34" ry="7" fill={url(id('brass'))} stroke={INK} strokeWidth="0.9" />
        <path d={`M${PX - 22} 136Q${PX - 20} 121 ${PX - 7} 119H${PX + 7}Q${PX + 20} 121 ${PX + 22} 136Z`} fill={url(id('brassV'))} stroke={INK} strokeWidth="0.9" />
        <rect x={PX - 4.5} y={PY} width="9" height={120 - PY} fill={url(id('brassV'))} stroke={INK} strokeWidth="0.9" />
        {[72, 102].map((y) => (
          <ellipse key={y} cx={PX} cy={y} rx="7.5" ry="3.6" fill={url(id('brassV'))} stroke={INK} strokeWidth="0.8" />
        ))}
        <path d={`M${PX - 16} ${PY - 2}A16 16 0 0 1 ${PX + 16} ${PY - 2}Z`} fill={url(id('brass'))} stroke={INK} strokeWidth="0.9" />
        <path d={`M${PX} ${PY - 17}v4M${PX - 11} ${PY - 13}l2.2 2.2M${PX + 11} ${PY - 13}l-2.2 2.2`} stroke={INK} strokeWidth="1.2" strokeLinecap="round" />
      </g>
      <g filter={shadow}>
        <Pan id={id} hx={LH[0]} hy={LH[1] + 5} coins={[[-11, -5, 3], [11, -5, 8], [0, -23, 6]]} />
        <Pan id={id} hx={RH[0]} hy={RH[1] + 5} coins={[[-10, -5, 2], [10, -5, 7]]} />
      </g>
      {/* the beam, its needle leaning to the heavy side */}
      <g transform={`rotate(${-TIP} ${PX} ${PY})`} filter={shadow}>
        <path d={`M${PX - 44} ${PY + 3}Q${PX} ${PY + 14} ${PX + 44} ${PY + 3}`} fill="none" stroke={INK} strokeWidth="4" strokeLinecap="round" />
        <path d={`M${PX - 44} ${PY + 3}Q${PX} ${PY + 14} ${PX + 44} ${PY + 3}`} fill="none" stroke="#f5c842" strokeWidth="2.2" strokeLinecap="round" />
        <rect x={PX - L - 4} y={PY - 3.4} width={2 * L + 8} height="6.8" rx="3.4" fill={url(id('brass'))} stroke={INK} strokeWidth="0.9" />
        <path d={`M${PX - L} ${PY - 1.6}H${PX + L}`} stroke="#fff" strokeOpacity="0.7" strokeWidth="1.1" strokeLinecap="round" />
        <circle cx={PX - L - 6} cy={PY} r="4" fill={url(id('brass'))} stroke={INK} strokeWidth="0.9" />
        <circle cx={PX + L + 6} cy={PY} r="4" fill={url(id('brass'))} stroke={INK} strokeWidth="0.9" />
        <path d={`M${PX - 2.6} ${PY}L${PX} ${PY - 18}L${PX + 2.6} ${PY}Z`} fill="#c62828" stroke={INK} strokeWidth="0.8" strokeLinejoin="round" />
        <circle cx={PX} cy={PY} r="6" fill={url(id('brass'))} stroke={INK} strokeWidth="0.9" />
        <circle cx={PX} cy={PY} r="2.2" fill={INK} />
      </g>
      {/* the velvet tray of coins in front */}
      <g filter={shadow}>
        <path d="M34 148H286L298 190H22Z" fill={url(id('wood'))} stroke="#3a1a06" strokeWidth="1" strokeLinejoin="round" />
      </g>
      <path d="M44 153H276L285 185H35Z" fill={url(id('velvet'))} stroke="#2e0812" strokeWidth="0.8" strokeLinejoin="round" />
      <path d="M35 148.8H285" stroke="#f3c08a" strokeOpacity="0.8" strokeWidth="1.2" />
      {[[68, 1], [114, 4], [160, 9]].map(([x, n]) => (
        <FlatCoin key={n} id={id} x={x} y={FY} n={n} k={1.12} />
      ))}
      <ellipse cx={FX} cy={FY} rx="44" ry="26" fill={url(id('hot'))} />
      <FlatCoin id={id} x={FX} y={FY} n={5} fake k={1.12} />
      {/* the magnifying glass over the fake, showing it bigger */}
      <g filter={shadow}>
        <path d={`M${hx} ${hy}L${hx + 26} ${hy - 22}`} stroke="#3a1a06" strokeWidth="9" strokeLinecap="round" />
        <path d={`M${hx + 7} ${hy - 6}L${hx + 26} ${hy - 22}`} stroke={url(id('wood'))} strokeWidth="6.4" strokeLinecap="round" />
        <path d={`M${hx + 1} ${hy - 1}L${hx + 7} ${hy - 6}`} stroke="#f5c842" strokeWidth="6.4" />
        <circle cx={FX} cy={FY - 2} r="20" fill="none" stroke={INK} strokeWidth="6.4" />
      </g>
      <g clipPath={url(id('lens'))}>
        <path d="M30 150H290V190H30Z" fill={url(id('velvet'))} />
        <ellipse cx={FX} cy={FY} rx="34" ry="24" fill={url(id('hot'))} />
        <FlatCoin id={id} x={FX} y={FY - 1} n={5} fake k={1.55} />
        <circle cx={FX} cy={FY - 2} r="20" fill={url(id('glass'))} />
      </g>
      <circle cx={FX} cy={FY - 2} r="20" fill="none" stroke={url(id('brass'))} strokeWidth="4" />
      <path d={`M${FX - 13} ${FY - 10}a15 15 0 0 1 9 -7`} fill="none" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" opacity="0.85" />
      <Spark x={FX - 26} y={FY - 24} r={6} fill="#ffe0c8" />
      <Spark x={RH[0] + 14} y={RH[1] - 10} r={6} />
      <Spark x={42} y={38} r={7} fill="#fff6c2" />
      <Spark x={118} y={22} r={3.5} />
    </g>
  );
}
