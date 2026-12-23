// 1200×630 chat preview card for one game: its GameArt scene full-bleed, the game name and Game Baithak Upright branding; cups get their own (src/cups/OgCup)
import { renderToStaticMarkup } from 'react-dom/server';
import { CUP_ENTRIES } from '../api/i';
import { GameArt } from '../src/art/GameArt';
import { BaithakLogo, BaithakWordmark } from '../src/art/BaithakLogo';
import { ART_FONT } from '../src/art/scenes/common';
import { OgCup } from '../src/cups/OgCup';
import { CUP_PRIZE_FIRST, GAME_CATALOG } from '../src/types';

const W = 1200;
const H = 630;

function OgCard({ kind }: { kind: string | null }) {
  const info = GAME_CATALOG.find((g) => g.kind === kind);
  const name = info?.name ?? 'Games with friends';
  const line = info ? 'Tap the link to join my room' : 'Ludo, Bluff, Chess, Carrom and more';
  const size = name.length > 16 ? 64 : 84;
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
      <defs>
        <linearGradient id="og-shade" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0.35" stopColor="#12062e" stopOpacity="0" />
          <stop offset="0.72" stopColor="#12062e" stopOpacity="0.78" />
          <stop offset="1" stopColor="#12062e" stopOpacity="0.95" />
        </linearGradient>
      </defs>
      <svg x="0" y="0" width={W} height={H}>
        {info ? <GameArt kind={info.kind} /> : <GameArt kind="ludo" colors={['#7c4dff', '#ff4fa3']} />}
      </svg>
      <rect width={W} height={H} fill="url(#og-shade)" />
      <rect x="10" y="10" width={W - 20} height={H - 20} rx="28" fill="none" stroke="#fff" strokeOpacity="0.28" strokeWidth="3" />
      <g fontFamily={ART_FONT}>
        <text x="56" y="482" fontSize={size} fontWeight="900" fill="#fff" stroke="#12062e" strokeOpacity="0.5" strokeWidth="6" paintOrder="stroke">
          {info ? `${info.emoji} ${name}` : name}
        </text>
        <text x="58" y="532" fontSize="32" fontWeight="700" fill="#fff" fillOpacity="0.9">{line}</text>
      </g>
      <svg x="56" y="548" width="64" height="64"><BaithakLogo size={64} /></svg>
      <svg x="132" y="556" height="48" width="560"><BaithakWordmark size={48} showVariant /></svg>
    </svg>
  );
}

/** the card as a whole HTML page, ready for a headless screenshot */
export function ogPage(kind: string | null): string {
  const cup = /^cup(-entry)?(?:-(\d+))?$/.exec(kind ?? '');
  const svg = renderToStaticMarkup(cup ? <OgCup top={cup[1] ? null : Number(cup[2]) || null} entry={cup[1] ? Number(cup[2]) || 0 : null} /> : <OgCard kind={kind} />);
  return `<!doctype html><html><head><meta charset="utf-8"><style>html,body{margin:0;padding:0;width:${W}px;height:${H}px;overflow:hidden;background:#12062e}svg{display:block}</style></head><body>${svg}</body></html>`;
}

export const OG_KINDS: string[] = [...GAME_CATALOG.map((g) => g.kind), 'cup', ...CUP_PRIZE_FIRST.map((n) => `cup-${n}`), 'cup-entry', ...CUP_ENTRIES.map((n) => `cup-entry-${n}`)];
