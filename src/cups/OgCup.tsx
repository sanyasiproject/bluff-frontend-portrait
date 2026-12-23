// Dev only: the 1200×630 chat preview picture for cup links (public/og/cup.jpg and cup-<coins>.jpg; cup-entry.jpg and cup-entry-<coins>.jpg for cups with an entry), drawn by each app's picture tool
import type { CSSProperties } from 'react';
import { BaithakLogo, BaithakWordmark } from '../art/BaithakLogo';
import { Icon } from '../art/icons';
import { formatCoins } from '../lib/coins';
import { ENTRY_UI } from './entry/text';
import { Trophy } from './Trophy';

const FONT = 'system-ui, -apple-system, sans-serif';
const abs = (s: CSSProperties): CSSProperties => ({ position: 'absolute', ...s });
/** confetti: left, top, size, colour, turn */
const BITS: [number, number, number, string, number][] = [
  [64, 96, 16, '#3ee6ff', 20], [152, 520, 14, '#ff4fa3', -30], [470, 74, 18, '#ffd75e', 40], [540, 470, 12, '#9bff8a', 12],
  [1108, 92, 18, '#ff4fa3', -18], [1010, 62, 12, '#3ee6ff', 30], [1138, 452, 14, '#ffd75e', 48], [548, 62, 12, '#ffffff', 24],
];

/** a cup's picture; top: the most its 1st place can win (null: the link doesn't say); entry: the coins to come in (null: free, 0: one without its own picture) */
export function OgCup({ top, entry }: { top: number | null; entry: number | null }) {
  const amount = top ? formatCoins(top).replace(/[^\d,]/g, '') : '';
  return (
    <div className="og-card" style={{ position: 'relative', width: 1200, height: 630, overflow: 'hidden', background: 'radial-gradient(circle at 27% 46%, #6a35c9 0%, #35167a 38%, #120b2e 78%)', color: '#fff', font: `700 32px/1.2 ${FONT}` }}>
      <div style={abs({ left: -280, top: -330, width: 1200, height: 1200, borderRadius: '50%', background: 'repeating-conic-gradient(rgba(255, 215, 94, .17) 0deg 9deg, transparent 9deg 22deg)', maskImage: 'radial-gradient(circle, #000 18%, transparent 64%)', WebkitMaskImage: 'radial-gradient(circle, #000 18%, transparent 64%)' })} />
      {BITS.map(([left, y, size, color, turn]) => (
        <i key={`${left}-${y}`} style={abs({ left, top: y, width: size, height: size * 0.6, background: color, borderRadius: 3, transform: `rotate(${turn}deg)` })} />
      ))}
      <div style={abs({ left: 92, top: 56, filter: 'drop-shadow(0 26px 30px rgba(0, 0, 0, .55))' })}>
        <Trophy kind="knockout" tier="gold" size={440} glow />
      </div>
      <div style={abs({ left: 580, right: 48, top: 92 })}>
        <div style={{ display: 'inline-block', padding: '10px 22px', borderRadius: 999, background: '#ffd75e', color: '#3a1d00', font: `900 28px/1 ${FONT}`, letterSpacing: 1.5 }}>CUP WITH FRIENDS</div>
        <div style={{ marginTop: 30, font: `900 ${top ? 62 : 104}px/1.02 ${FONT}`, textShadow: '0 5px 0 rgba(0, 0, 0, .35)' }}>{top ? 'Win up to' : 'Join the cup, win coins'}</div>
        {top && (
          <>
            <div style={{ font: `900 ${amount.length > 7 ? 134 : 160}px/1.04 ${FONT}`, letterSpacing: -3, color: '#ffd75e', textShadow: '0 7px 0 #7a3f00, 0 18px 40px rgba(0, 0, 0, .6)', whiteSpace: 'nowrap' }}>{amount}</div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 16, font: `900 58px/1.1 ${FONT}` }}>
              coins <Icon name="coins" size={68} />
            </div>
          </>
        )}
      </div>
      <div style={abs({ left: 0, right: 0, bottom: 0, height: 112, background: 'linear-gradient(180deg, rgba(12, 7, 32, 0), rgba(12, 7, 32, .92) 60%)' })} />
      <div style={abs({ left: 580, bottom: 34, font: `800 32px/1 ${FONT}`, color: '#fff' })}>{entry === 0 ? 'Tap to join' : `${ENTRY_UI.share(entry ?? 0)}. Tap to join`}</div>
      <div style={abs({ left: 48, bottom: 24, display: 'flex', alignItems: 'center', gap: 14 })}>
        <BaithakLogo size={58} />
        <BaithakWordmark size={36} showVariant />
      </div>
    </div>
  );
}
