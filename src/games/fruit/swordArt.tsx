// The picked sword designs (GAME_LOOKS fruit 'sword'), the same file in both apps (Wide and Upright): drawn lying along +x in a
// 240 × 64 box, pommel at the left, tip at the right, the grip's middle at (29, 33.5). The first design (katana) is each app's own
// original sword and isn't here. The grip is always wrapped in the player's colour; only the blade, guard and pommel change
import type { ReactNode } from 'react';

/** the sword designs, in GAME_LOOKS order; katana = the original sword */
export const SWORD_LOOKS = ['katana', 'talwar', 'bijli', 'gold'] as const;
export type SwordLook = (typeof SWORD_LOOKS)[number];
/** a design id from the server, unknown ones back to the original */
export const swordLook = (id: string | undefined): SwordLook => (SWORD_LOOKS as readonly string[]).includes(id ?? '') ? (id as SwordLook) : 'katana';

/** the grip in the player's colour, bulging in the middle (the same in every design so the colour reads the same) */
function Grip({ color, bands }: { color: string; bands: ReactNode }) {
  return (
    <>
      <path d="M17 28C28 24 40 24 51 27.5V39.5C40 43 28 43 17 39Z" fill={color} stroke="#1a1030" strokeWidth="1.4" />
      {bands}
      <path d="M18 30C29 27 40 27 50 29.5" stroke="#fff" strokeWidth="1" opacity=".35" fill="none" />
    </>
  );
}

/** Talwar: a broad, deeply curved blade of watered (wootz) steel with a raised false edge near the tip, gold inlay at the forte,
 *  a gold crossguard with curled lotus-bud quillons and a cup pommel with a finial */
function Talwar({ id, color }: { id: string; color: string }) {
  return (
    <>
      <defs>
        <linearGradient id={`${id}w`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f4f7fc" />
          <stop offset=".28" stopColor="#b9c6dc" />
          <stop offset=".6" stopColor="#4f6283" />
          <stop offset=".82" stopColor="#d5deec" />
          <stop offset="1" stopColor="#7d8db0" />
        </linearGradient>
        <linearGradient id={`${id}g`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff7c2" />
          <stop offset=".45" stopColor="#f0b92e" />
          <stop offset="1" stopColor="#8a5a00" />
        </linearGradient>
      </defs>
      <path d="M58 21.5C112 21.5 160 18 196 9.5L203 13.5C214 9.5 226 5 238 2C222 30 158 47.5 58 46.5Z" fill={`url(#${id}w)`} stroke="#26324a" strokeWidth="1.3" strokeLinejoin="round" />
      {/* the watered pattern and the polish along the back and the edge */}
      <path d="M66 30c10-2 16 2 26 0s16-2 26-1 16 1 26-1 16-3 26-4 14-3 22-6M68 38c12-2 18 2 30 0s18-2 30-2 18 0 28-3 16-4 24-7" stroke="#eef2f9" strokeWidth="1" fill="none" opacity=".5" />
      <path d="M64 25C114 24.6 162 21 194 13" stroke="#fff" strokeWidth="1.6" fill="none" strokeLinecap="round" opacity=".9" />
      <path d="M70 44C136 43 196 31 233 6" stroke="#f4f8fa" strokeWidth="1.2" fill="none" opacity=".7" />
      {/* gold inlay: a band and a vine at the forte */}
      <path d="M61.5 22.5v23" stroke={`url(#${id}g)`} strokeWidth="2.4" />
      <path d="M65 33c6-5 10-5 14 0s8 5 14 0 8-5 12 0" stroke={`url(#${id}g)`} strokeWidth="1.7" fill="none" strokeLinecap="round" />
      <circle cx="72" cy="29.3" r="1.7" fill="#f0b92e" />
      <circle cx="86" cy="37.4" r="1.7" fill="#f0b92e" />
      <circle cx="100" cy="29.3" r="1.5" fill="#f0b92e" />
      {/* the crossguard with curled quillons and lotus buds, and a langet over the blade */}
      <path d="M55 17c0-6 6-9 10-6M55 50c0 6 6 9 10 6" stroke={`url(#${id}g)`} strokeWidth="3.6" fill="none" strokeLinecap="round" />
      <circle cx="66.5" cy="11.5" r="2.8" fill={`url(#${id}g)`} stroke="#5a3608" strokeWidth=".9" />
      <circle cx="66.5" cy="55.5" r="2.8" fill={`url(#${id}g)`} stroke="#5a3608" strokeWidth=".9" />
      <rect x="50" y="16" width="10" height="35" rx="3.5" fill={`url(#${id}g)`} stroke="#5a3608" strokeWidth="1.2" />
      <path d="M58 33.5l9-5.5v11z" fill={`url(#${id}g)`} stroke="#5a3608" strokeWidth=".8" strokeLinejoin="round" />
      <Grip color={color} bands={<path d="M21 26.2v14.6M47 26.6v13.8" stroke={`url(#${id}g)`} strokeWidth="3" />} />
      {/* the cup pommel and its finial */}
      <path d="M17 25.5C10.5 25.5 6.5 29.5 5.5 33.5C6.5 37.5 10.5 41.5 17 41.5Z" fill={`url(#${id}g)`} stroke="#5a3608" strokeWidth="1.1" strokeLinejoin="round" />
      <path d="M5.5 33.5H1.2" stroke="#8a5a00" strokeWidth="2.6" strokeLinecap="round" />
      <ellipse cx="11" cy="30" rx="2" ry="3.6" fill="#fff6cc" opacity=".7" />
    </>
  );
}

/** Bijli: a jagged lightning-bolt blade, white-hot with a violet glow and a crackling core; a dark guard and pommel with a violet gem */
function Bijli({ id, color }: { id: string; color: string }) {
  const bolt = 'M58 23L128 19L120 26L190 14L182 21L238 5L196 30L204 25L134 37L142 31L58 45Z';
  return (
    <>
      <defs>
        <linearGradient id={`${id}e`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset=".38" stopColor="#efe9ff" />
          <stop offset=".72" stopColor="#b9a4e6" />
          <stop offset="1" stopColor="#f3eeff" />
        </linearGradient>
        <linearGradient id={`${id}k`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#77738c" />
          <stop offset=".5" stopColor="#2b2838" />
          <stop offset="1" stopColor="#0f0d16" />
        </linearGradient>
      </defs>
      {/* the glow round the bolt */}
      <path d={bolt} fill="none" stroke="#b388ff" strokeWidth="6" strokeLinejoin="round" opacity=".45" />
      <path d={bolt} fill={`url(#${id}e)`} stroke="#5e35b1" strokeWidth="1.3" strokeLinejoin="round" />
      {/* the crackling core */}
      <path d="M62 34L124 28L118 31L186 21L180 24L230 9" stroke="#9575cd" strokeWidth="3.4" fill="none" strokeLinecap="round" strokeLinejoin="round" opacity=".55" />
      <path d="M62 34L124 28L118 31L186 21L180 24L230 9" stroke="#fff" strokeWidth="1.6" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      {/* little sparks jumping off it */}
      <path className="fd-zip" d="M150 9l4 3-3 1 4 4M210 33l3 4-3 0 3 4M100 44l-3 4 3 0-3 4" stroke="#b388ff" strokeWidth="1.5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      {/* the guard: a dark bar with a bolt mark */}
      <rect x="50" y="15" width="10" height="37" rx="3" fill={`url(#${id}k)`} stroke="#000" strokeWidth="1.1" />
      <path d="M57 20l-4 7h4l-4 7M57 40l-4 4h4l-4 4" stroke="#e1d5ff" strokeWidth="1.4" fill="none" strokeLinejoin="round" strokeLinecap="round" />
      <Grip color={color} bands={<path d="M23 26.4v14M34 25v17M45 26v15" stroke="#1a1030" strokeWidth="2.6" />} />
      {/* the faceted pommel with a violet gem */}
      <path d="M17 24.5L9.5 26.5L4.5 33.5L9.5 40.5L17 42.5Z" fill={`url(#${id}k)`} stroke="#000" strokeWidth="1.1" strokeLinejoin="round" />
      <circle cx="10" cy="33.5" r="2.6" fill="#b388ff" stroke="#ede7ff" strokeWidth=".8" />
    </>
  );
}

/** Sona: a gold khanda, straight and widening to a broad pointed tip, a central rib, a reinforcing plate set with diamonds,
 *  a jewelled gold guard and a curved pommel spike */
function Sona({ id, color }: { id: string; color: string }) {
  return (
    <>
      <defs>
        <linearGradient id={`${id}a`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fffbe0" />
          <stop offset=".3" stopColor="#ffe08a" />
          <stop offset=".62" stopColor="#c8901a" />
          <stop offset=".82" stopColor="#fff0b3" />
          <stop offset="1" stopColor="#a87412" />
        </linearGradient>
        <linearGradient id={`${id}h`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff3b8" />
          <stop offset=".45" stopColor="#e8b43a" />
          <stop offset="1" stopColor="#7a4d0e" />
        </linearGradient>
      </defs>
      <path d="M58 24.5L196 18C222 16.5 234 24 239 33.5C234 43 222 50.5 196 49L58 43Z" fill={`url(#${id}a)`} stroke="#6b4300" strokeWidth="1.3" strokeLinejoin="round" />
      <path d="M64 33.7H222" stroke="#9a6a10" strokeWidth="1.6" opacity=".7" />
      <path d="M64 31.6H220" stroke="#fffbe6" strokeWidth="1.1" opacity=".9" />
      {/* the reinforcing plate along the back, set with diamonds */}
      <path d="M60 24.4L150 20.2L145 24.4L60 28.6Z" fill={`url(#${id}h)`} stroke="#6b4300" strokeWidth=".8" strokeLinejoin="round" />
      <circle cx="92" cy="25" r="1.6" fill="#e8fbff" stroke="#fff" strokeWidth=".5" />
      <circle cx="122" cy="23.5" r="1.5" fill="#e8fbff" stroke="#fff" strokeWidth=".5" />
      {/* engraved curls on the broad tip and a twinkle */}
      <path d="M212 27c6 0 9 3.5 5 6.5s-8 0-4-3M212 40c6 0 9-3.5 5-6.5" stroke="#8a5a00" strokeWidth="1" fill="none" opacity=".7" />
      <path className="fd-twinkle" d="M228 25l1.4 3.6 3.6 1.4-3.6 1.4-1.4 3.6-1.4-3.6-3.6-1.4 3.6-1.4z" fill="#fff" />
      {/* the jewelled guard */}
      <rect x="49" y="12" width="11" height="43" rx="4" fill={`url(#${id}h)`} stroke="#5a3608" strokeWidth="1.2" />
      <circle cx="54.5" cy="18.5" r="2.3" fill="#e8fbff" stroke="#7fb6c9" strokeWidth=".6" />
      <circle cx="54.5" cy="33.5" r="2.8" fill="#e8fbff" stroke="#7fb6c9" strokeWidth=".6" />
      <circle cx="54.5" cy="48.5" r="2.3" fill="#e8fbff" stroke="#7fb6c9" strokeWidth=".6" />
      <circle cx="53.6" cy="32.5" r=".9" fill="#fff" />
      <Grip color={color} bands={<path d="M23 26.5v14M34 25v17M45 26v15" stroke={`url(#${id}h)`} strokeWidth="2.8" />} />
      {/* the dome pommel and its curved spike */}
      <path d="M7 30C3 26 2.5 18 6.5 10.5" stroke={`url(#${id}h)`} strokeWidth="3" fill="none" strokeLinecap="round" />
      <circle cx="6.8" cy="10" r="2.3" fill={`url(#${id}h)`} stroke="#5a3608" strokeWidth=".8" />
      <path d="M17 24C10 24 6 28.5 6 33.5S10 43 17 43Z" fill={`url(#${id}h)`} stroke="#5a3608" strokeWidth="1.1" />
      <ellipse cx="11" cy="29" rx="2" ry="3.4" fill="#fff6cc" opacity=".7" />
    </>
  );
}

/** a picked design's drawing in the 240 × 64 box (nothing for katana: each app draws its own original); `id` keeps gradients apart */
export function SwordBody({ look, id, color }: { look: SwordLook; id: string; color: string }) {
  if (look === 'talwar') return <Talwar id={id} color={color} />;
  if (look === 'bijli') return <Bijli id={id} color={color} />;
  if (look === 'gold') return <Sona id={id} color={color} />;
  return null;
}
