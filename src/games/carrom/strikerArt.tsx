// The picked striker designs (GAME_LOOKS carrom 'striker'), the same file in both apps (Wide and Upright). The striker shows the
// design of the player whose shot it is. Every design keeps it plainly a striker: bigger than the coins, never cream like a
// white coin, near-black like a black coin or red like the queen. Drawn in a unit circle and scaled by r; the first design
// (classic) is each app's own original striker and isn't here
const STAR8 = Array.from({ length: 16 }, (_, i) => {
  const a = (i * Math.PI) / 8 - Math.PI / 2;
  const k = i % 2 ? 0.13 : 0.3;
  return `${(Math.cos(a) * k).toFixed(3)} ${(Math.sin(a) * k).toFixed(3)}`;
}).join('L');
const HEX = Array.from({ length: 6 }, (_, i) => {
  const a = (i * Math.PI) / 3;
  return `${(Math.cos(a) * 0.26).toFixed(3)} ${(Math.sin(a) * 0.26).toFixed(3)}`;
}).join('L');
/** grain lines across a disc: chords that bend a little, alternately */
const GRAIN = [-0.78, -0.55, -0.3, -0.06, 0.18, 0.42, 0.66, 0.86]
  .map((k, i) => {
    const h = Math.sqrt(1 - k * k) * 0.98;
    return `M${(-h).toFixed(3)} ${k}Q0 ${(k + (i % 2 ? 0.09 : -0.07)).toFixed(3)} ${h.toFixed(3)} ${k}`;
  })
  .join('');
const STARS: [number, number, number][] = [[-0.45, -0.22, 0.055], [0.3, -0.52, 0.045], [0.56, 0.18, 0.05], [-0.22, 0.56, 0.045], [0.12, 0.06, 0.075], [-0.62, 0.3, 0.035], [0.4, 0.56, 0.035], [-0.08, -0.68, 0.04]];

/** the striker designs, in GAME_LOOKS order; classic = the original striker */
export const STRIKER_LOOKS = ['classic', 'wood', 'steel', 'galaxy'] as const;
export type StrikerLook = (typeof STRIKER_LOOKS)[number];
/** a design id from the server, unknown ones back to the original */
export const strikerLook = (id: string | undefined): StrikerLook => (STRIKER_LOOKS as readonly string[]).includes(id ?? '') ? (id as StrikerLook) : 'classic';

/** the designs' gradients, once per board svg */
export function StrikerDefs() {
  return (
    <defs>
      <radialGradient id="crs-wood" cx="0.38" cy="0.32" r="0.78">
        <stop offset="0" stopColor="#f0be86" />
        <stop offset="0.55" stopColor="#bf7a3c" />
        <stop offset="1" stopColor="#7a4119" />
      </radialGradient>
      <radialGradient id="crs-steel" cx="0.36" cy="0.3" r="0.8">
        <stop offset="0" stopColor="#ffffff" />
        <stop offset="0.45" stopColor="#c3cad2" />
        <stop offset="0.8" stopColor="#7d8792" />
        <stop offset="1" stopColor="#4b535c" />
      </radialGradient>
      <radialGradient id="crs-galaxy" cx="0.4" cy="0.35" r="0.8">
        <stop offset="0" stopColor="#b9a2ff" />
        <stop offset="0.4" stopColor="#6a3fd6" />
        <stop offset="0.8" stopColor="#2f1678" />
        <stop offset="1" stopColor="#1b0c4c" />
      </radialGradient>
    </defs>
  );
}

/** a picked design's disc at the origin, radius r (no shadow: each app draws its own); nothing for classic */
export function StrikerBody({ look, r }: { look: StrikerLook; r: number }) {
  if (look === 'classic') return null;
  return (
    <g transform={`scale(${r})`}>
      {look === 'wood' && (
        <>
          {/* Sheesham: honey rosewood with straight grain, a brass rim and a brass star inlay */}
          <circle r="1" fill="url(#crs-wood)" />
          <path d={GRAIN} fill="none" stroke="#6e3510" strokeOpacity="0.42" strokeWidth="0.045" />
          <circle r="0.93" fill="none" stroke="#f0c75a" strokeWidth="0.1" />
          <circle r="0.985" fill="none" stroke="#4a230b" strokeWidth="0.035" />
          <path d={`M${STAR8}Z`} fill="#f3cf63" stroke="#8a5a12" strokeWidth="0.03" strokeLinejoin="round" />
        </>
      )}
      {look === 'steel' && (
        <>
          {/* Steel: polished metal with lathe rings, a knurled rim and a hex bolt in the middle */}
          <circle r="1" fill="url(#crs-steel)" />
          <circle r="0.84" fill="none" stroke="#fff" strokeOpacity="0.4" strokeWidth="0.03" />
          <circle r="0.7" fill="none" stroke="#3c444c" strokeOpacity="0.28" strokeWidth="0.025" />
          <circle r="0.56" fill="none" stroke="#fff" strokeOpacity="0.35" strokeWidth="0.03" />
          <circle r="0.91" fill="none" stroke="#353c43" strokeOpacity="0.75" strokeWidth="0.11" strokeDasharray="0.055 0.055" />
          <path d={`M${HEX}Z`} fill="#5d6670" stroke="#2e343a" strokeWidth="0.035" strokeLinejoin="round" />
          <circle r="0.11" fill="#b4bcc5" />
        </>
      )}
      {look === 'galaxy' && (
        <>
          {/* Galaxy: a violet night with pink and cyan nebula swirls, stars and a glowing cyan rim */}
          <circle r="1" fill="url(#crs-galaxy)" />
          <path d="M-0.72 0.12C-0.45-0.5 0.38-0.62 0.56-0.12C0.68 0.28 0.22 0.5-0.08 0.3" fill="none" stroke="#ff80ab" strokeOpacity="0.5" strokeWidth="0.2" strokeLinecap="round" />
          <path d="M0.66 0.36C0.24 0.78-0.48 0.6-0.56 0.06" fill="none" stroke="#80deea" strokeOpacity="0.45" strokeWidth="0.16" strokeLinecap="round" />
          {STARS.map(([x, y, s]) => (
            <circle key={`${x},${y}`} cx={x} cy={y} r={s} fill="#fff" />
          ))}
          <path d="M0.12-0.05V0.17M0.01 0.06H0.23" stroke="#fff" strokeWidth="0.03" strokeLinecap="round" />
          <circle r="0.94" fill="none" stroke="#84ffff" strokeWidth="0.08" />
          <circle r="0.995" fill="none" stroke="#e0ffff" strokeOpacity="0.6" strokeWidth="0.025" />
        </>
      )}
      {/* the gloss, as on every piece */}
      <ellipse cx="-0.32" cy="-0.42" rx="0.42" ry="0.2" fill="#fff" opacity="0.42" transform="rotate(-30 -0.32 -0.42)" />
    </g>
  );
}
