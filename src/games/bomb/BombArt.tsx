import { memo } from 'react';
import { cx } from '../../lib/cards';

// Our own cartoon bomb: a glossy round body, a brass cap, a curly fuse with a spark and smoke puffs.
// heat 0..3 makes the glow hotter and the wobble faster (all in CSS). It wears its holder's design (GAME_LOOKS bomb 'bomb'):
// only the body changes; the heat glow, fuse, spark and smoke stay

/** the bomb designs, in GAME_LOOKS order; classic = the black ball */
export const BOMB_LOOKS = ['classic', 'patakha', 'nariyal', 'robo'] as const;
export type BombLook = (typeof BOMB_LOOKS)[number];
/** a design id from the server, unknown ones back to the classic ball */
export const bombLook = (id: string | undefined): BombLook => (BOMB_LOOKS as readonly string[]).includes(id ?? '') ? (id as BombLook) : 'classic';

/** the coconut's fibres: meridians from its top to its bottom (drawn upright, the coconut turned towards the fuse) */
const FIBRES = [-0.92, -0.74, -0.55, -0.36, -0.17, 0.02, 0.21, 0.4, 0.59, 0.78, 0.95].map((k, i) => ({ d: `M56 35Q${(56 + k * 88).toFixed(1)} 78 56 121`, light: i % 2 === 0 }));
/** the firecracker's body: a paper cylinder seen a little from above (drawn upright, then leant towards the fuse) */
const CRACKER = 'M24 42V116A32 7 0 0 0 88 116V42Z';
const ROBO = 'M14 58a22 22 0 0 1 22-22h40a22 22 0 0 1 22 22v42a22 22 0 0 1-22 22h-40a22 22 0 0 1-22-22Z';

/** the body of a picked design: the heat glow is drawn over it in the same shape */
function Body({ look }: { look: BombLook }) {
  if (look === 'patakha') {
    // Patakha: a fat teal paper cracker with gold bands, a gold top and a twist of paper round the fuse
    return (
      <g transform="rotate(12 56 78)">
        <path d={CRACKER} fill="url(#bm-cracker)" stroke="#00352c" strokeWidth="1.6" strokeLinejoin="round" />
        <path d="M24 50A32 7 0 0 0 88 50V57A32 7 0 0 1 24 57ZM24 102A32 7 0 0 0 88 102V109A32 7 0 0 1 24 109Z" fill="url(#bm-gold)" />
        {[[38, 72], [76, 66], [70, 94], [40, 92], [56, 82]].map(([x, y]) => (
          <path key={`${x},${y}`} d={`M${x} ${y - 4.5}l1.4 3.1 3.1 1.4-3.1 1.4-1.4 3.1-1.4-3.1-3.1-1.4 3.1-1.4z`} fill="#ffe082" />
        ))}
        <path className="bm-hot" d={CRACKER} fill="url(#bm-heat)" />
        <ellipse cx="56" cy="42" rx="32" ry="7" fill="url(#bm-gold)" stroke="#7a5200" strokeWidth="1.4" />
        <ellipse cx="53" cy="41" rx="18" ry="3" fill="#fff8d6" opacity="0.55" />
        <path d="M49.5 41.5L53 30H59L62.5 41.5Z" fill="#fff3c4" stroke="#8d6e00" strokeWidth="1.1" strokeLinejoin="round" />
        <rect x="30" y="60" width="7" height="44" rx="3.5" fill="#fff" opacity="0.22" />
      </g>
    );
  }
  if (look === 'nariyal') {
    // Nariyal: a hairy brown coconut, fibres running top to bottom, its three dark eyes and a tuft round the fuse
    return (
      <>
        <circle cx="56" cy="78" r="44" fill="url(#bm-coco)" stroke="#2a1608" strokeWidth="1.4" />
        <g transform="rotate(9 56 78)">
          {FIBRES.map((f) => (
            <path key={f.d} d={f.d} fill="none" stroke={f.light ? '#d9a066' : '#2a1608'} strokeOpacity={f.light ? 0.5 : 0.35} strokeWidth={f.light ? 1.7 : 1.3} strokeDasharray={f.light ? '6 3 9 4' : '4 5'} />
          ))}
          <circle cx="49" cy="46" r="3.4" fill="#2a1608" />
          <circle cx="63" cy="46" r="3.4" fill="#2a1608" />
          <circle cx="56" cy="53" r="3" fill="#2a1608" />
        </g>
        <circle className="bm-hot" cx="56" cy="78" r="44" fill="url(#bm-heat)" />
        <ellipse cx="38" cy="62" rx="11" ry="6.5" fill="#fff" opacity="0.22" transform="rotate(-35 38 62)" />
        <path d="M54 38Q58 24 66 27Q72 27 70 41Z" fill="#8d5a2b" stroke="#2a1608" strokeWidth="1.1" strokeLinejoin="round" />
        <path d="M60 31l-6-6M66 30l4-7M63 28l1-7M69 36l8-2" stroke="#c48a4e" strokeWidth="1.4" strokeLinecap="round" />
      </>
    );
  }
  // Robo: a riveted steel box with a dark screen, two glowing eyes, side bolts and the brass fuse cap
  return (
    <>
      <rect x="7" y="68" width="8" height="20" rx="3" fill="#607d8b" stroke="#263238" strokeWidth="1.2" />
      <rect x="97" y="68" width="8" height="20" rx="3" fill="#607d8b" stroke="#263238" strokeWidth="1.2" />
      <path d={ROBO} fill="url(#bm-steel)" stroke="#263238" strokeWidth="2" />
      <rect x="26" y="58" width="60" height="42" rx="13" fill="#1c2a33" stroke="#546e7a" strokeWidth="2.2" />
      <path d="M31 68h50M30 80h52M31 92h50" stroke="#4dd0e1" strokeOpacity="0.12" strokeWidth="2" />
      <ellipse cx="44" cy="76" rx="6" ry="7.5" fill="#84ffff" />
      <ellipse cx="68" cy="76" rx="6" ry="7.5" fill="#84ffff" />
      <path d="M48 91h16" stroke="#84ffff" strokeWidth="3" strokeLinecap="round" opacity="0.8" />
      {[[22, 44], [90, 44], [22, 114], [90, 114]].map(([x, y]) => (
        <circle key={`${x},${y}`} cx={x} cy={y} r="2.6" fill="#eceff1" stroke="#37474f" strokeWidth="1" />
      ))}
      <path className="bm-hot" d={ROBO} fill="url(#bm-heat)" />
      <path d="M24 50q8-10 22-11" stroke="#fff" strokeWidth="3.5" strokeLinecap="round" opacity="0.55" fill="none" />
    </>
  );
}

export const BombArt = memo(function BombArt({ heat, held, look: pick }: { heat: number; held: boolean; look?: string }) {
  const look = bombLook(pick);
  return (
    <div className={cx('bm-bomb', held && 'held', `heat-${heat}`)} aria-hidden>
      <i className="bm-glow" />
      <svg viewBox="0 0 120 130" className="bm-bomb-svg">
        <defs>
          <radialGradient id="bm-body" cx="38%" cy="36%" r="70%">
            <stop offset="0" stopColor="#5b6270" />
            <stop offset="0.35" stopColor="#2c313b" />
            <stop offset="1" stopColor="#0c0e12" />
          </radialGradient>
          <linearGradient id="bm-cap" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#8a6a1f" />
            <stop offset="0.45" stopColor="#f2d27a" />
            <stop offset="1" stopColor="#6d5214" />
          </linearGradient>
          <radialGradient id="bm-heat" cx="50%" cy="55%" r="55%">
            <stop offset="0" stopColor="#ff5722" stopOpacity="0.7" />
            <stop offset="1" stopColor="#ff5722" stopOpacity="0" />
          </radialGradient>
          {look === 'patakha' && (
            <>
              <linearGradient id="bm-cracker" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0" stopColor="#00594f" />
                <stop offset="0.3" stopColor="#1fa596" />
                <stop offset="0.42" stopColor="#7fd3c9" />
                <stop offset="0.58" stopColor="#1fa596" />
                <stop offset="1" stopColor="#003d34" />
              </linearGradient>
              <linearGradient id="bm-gold" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0" stopColor="#a87412" />
                <stop offset="0.4" stopColor="#ffe08a" />
                <stop offset="1" stopColor="#9c6b0a" />
              </linearGradient>
            </>
          )}
          {look === 'nariyal' && (
            <radialGradient id="bm-coco" cx="38%" cy="36%" r="70%">
              <stop offset="0" stopColor="#b07a45" />
              <stop offset="0.5" stopColor="#7a4a22" />
              <stop offset="1" stopColor="#3e230d" />
            </radialGradient>
          )}
          {look === 'robo' && (
            <linearGradient id="bm-steel" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#dfe6ea" />
              <stop offset="0.45" stopColor="#9fb0b9" />
              <stop offset="1" stopColor="#4f636e" />
            </linearGradient>
          )}
        </defs>
        {/* fuse: a curly cord from the cap */}
        <path className="bm-fuse" d="M68 30 C74 18 88 22 86 12 C85 6 92 3 96 6" fill="none" stroke="#c8a774" strokeWidth="4" strokeLinecap="round" />
        <path d="M68 30 C74 18 88 22 86 12 C85 6 92 3 96 6" fill="none" stroke="#7a5a2e" strokeWidth="4" strokeLinecap="round" strokeDasharray="2 3" opacity="0.6" />
        {look === 'classic' || look === 'robo' ? (
          <>
            {look === 'classic' ? (
              <>
                {/* body */}
                <circle cx="56" cy="78" r="44" fill="url(#bm-body)" />
                <circle className="bm-hot" cx="56" cy="78" r="44" fill="url(#bm-heat)" />
                <ellipse cx="40" cy="58" rx="13" ry="8" fill="#fff" opacity="0.28" transform="rotate(-30 40 58)" />
                <circle cx="34" cy="52" r="3.2" fill="#fff" opacity="0.7" />
              </>
            ) : (
              <Body look={look} />
            )}
            {/* cap */}
            <rect x="52" y="26" width="22" height="14" rx="3" fill="url(#bm-cap)" transform="rotate(28 63 33)" />
            <rect x="52" y="26" width="22" height="3" rx="1.5" fill="#fff6d0" opacity="0.6" transform="rotate(28 63 33)" />
          </>
        ) : (
          <Body look={look} />
        )}
      </svg>
      {/* the spark at the fuse tip and a few smoke puffs */}
      <span className="bm-spark">
        <i />
        <i />
        <i />
        <i />
      </span>
      <span className="bm-smoke">
        <i />
        <i />
        <i />
      </span>
    </div>
  );
});

/** a comic blast: a jagged star, a ring and smoke clouds */
export function Blast() {
  return (
    <div className="bm-blast" aria-hidden>
      <svg viewBox="-60 -60 120 120">
        <path
          d="M0 -56 L12 -24 L42 -40 L28 -10 L58 0 L28 12 L44 40 L12 26 L0 56 L-12 26 L-42 42 L-28 12 L-58 0 L-28 -10 L-40 -40 L-12 -24Z"
          fill="#ffd54f"
          stroke="#e65100"
          strokeWidth="4"
          strokeLinejoin="round"
        />
        <path d="M0 -34 L8 -14 L26 -22 L16 -4 L34 4 L14 10 L22 28 L4 16 L-6 32 L-10 14 L-30 20 L-18 2 L-34 -8 L-14 -12 L-20 -30Z" fill="#ff7043" />
        <text y="8" textAnchor="middle" fontSize="20" fontWeight="900" fill="#fff" stroke="#b71c1c" strokeWidth="1.4" style={{ paintOrder: 'stroke' }}>
          BOOM!
        </text>
      </svg>
      <i className="bm-ring" />
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <i key={i} className="bm-cloud" style={{ ['--a' as string]: `${i * 60 + 15}deg` }} />
      ))}
    </div>
  );
}

/** a heart: full or popped (back: it just came back) */
export function Heart({ full, pop, back }: { full: boolean; pop?: boolean; back?: boolean }) {
  return <i className={cx('bm-heart', !full && 'gone', pop && 'pop', back && 'back')}>{full || pop ? '❤️' : '🖤'}</i>;
}
