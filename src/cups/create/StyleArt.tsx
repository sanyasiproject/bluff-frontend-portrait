// A cup style in a picture: the format diagrams, plus tables of 3 or 4 feeding semi-finals and a final
import { cx } from '../../lib/cards';
import type { CupSettings } from '../../types';
import { FormatArt } from '../FormatArt';
import { styleOf } from './presets';

const LINE = 'rgba(255, 255, 255, 0.5)';
const GOLD = '#ffc531';
const FONT = "system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif";
const DOTS = ['#ff4fa3', '#3ee6ff', '#9dff5a', '#ffc531', '#8b5cff', '#ff8a3d', '#2fb8ff', '#ff5252'];

const Ln = ({ d, gold }: { d: string; gold?: boolean }) => (
  <path d={d} fill="none" stroke={gold ? GOLD : LINE} strokeWidth={gold ? 2.2 : 1.5} strokeLinecap="round" strokeLinejoin="round" />
);

function Pill({ x, y, text, w, gold }: { x: number; y: number; text: string; w: number; gold?: boolean }) {
  return (
    <g>
      <rect x={x - w / 2} y={y - 6} width={w} height={12} rx={6} fill={gold ? 'rgba(255,197,49,0.9)' : 'rgba(255,255,255,0.14)'} stroke="rgba(255,255,255,0.35)" strokeWidth="0.8" />
      <text x={x} y={y + 2.6} textAnchor="middle" fontSize="7.5" fontWeight="800" fontFamily={FONT} fill={gold ? '#2a1a00' : '#fff'}>
        {text}
      </text>
    </g>
  );
}

/** a small gold cup; (x, y) is its top centre */
function Cup({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle cx="0" cy="11" r="15" fill="rgba(255,197,49,0.18)" />
      <path d="M-9 0h18c0 9-4 14-9 15c-5-1-9-6-9-15z" fill={GOLD} stroke="#a85d05" strokeWidth="0.8" />
      <path d="M-9 3c-6 0-6 8 1 9M9 3c6 0 6 8-1 9" fill="none" stroke={GOLD} strokeWidth="1.8" />
      <path d="M-2 15h4l1 5h-6z" fill={GOLD} />
      <rect x="-7" y="20" width="14" height="4" rx="1.2" fill="#a85d05" />
      <path d="M-5 3c0 4 1 7 3 9" fill="none" stroke="#fff" strokeOpacity="0.7" strokeWidth="1.4" strokeLinecap="round" />
    </g>
  );
}

/** four tables of `size`; the top `go` of each (gold rims) go on to two semi-finals (or one final table), then the cup */
function Tables({ size, go, duel }: { size: number; go: number; duel: boolean }) {
  const ys = [4, 28, 52, 76];
  const w = 10 + size * 8;
  return (
    <>
      {ys.map((y, t) => (
        <g key={y}>
          <rect x="3" y={y} width={w} height="20" rx="6" fill="rgba(255,255,255,0.07)" stroke="rgba(255,255,255,0.3)" strokeWidth="0.9" />
          {Array.from({ length: size }, (_, i) => (
            <circle key={i} cx={11 + i * 8} cy={y + 10} r="3.2" fill={DOTS[(t * size + i) % DOTS.length]} opacity={i < go ? 1 : 0.35} stroke={i < go ? GOLD : 'none'} strokeWidth="1.1" />
          ))}
        </g>
      ))}
      {duel ? (
        <>
          <Ln d={`M${w + 3} 14H${w + 13}V26H${w + 21}M${w + 3} 38H${w + 13}V26`} />
          <Ln d={`M${w + 3} 62H${w + 13}V74H${w + 21}M${w + 3} 86H${w + 13}V74`} />
          <Pill x={w + 31} y={26} text="SF" w={18} />
          <Pill x={w + 31} y={74} text="SF" w={18} />
          <Ln d={`M${w + 40} 26H${w + 48}V50H${w + 56}M${w + 40} 74H${w + 48}V50`} />
          <Ln d={`M${w + 3} 14H${w + 13}V26H${w + 21}M${w + 40} 26H${w + 48}V50H${w + 56}`} gold />
          <Pill x={w + 70} y={50} text="Final" w={26} gold />
          <Cup x={w + 100} y={36} />
        </>
      ) : (
        <>
          <Ln d={`M${w + 3} 14H${w + 20}V50M${w + 3} 38H${w + 20}M${w + 3} 62H${w + 20}M${w + 3} 86H${w + 20}V50H${w + 34}`} />
          <Ln d={`M${w + 3} 14H${w + 20}V50H${w + 34}`} gold />
          <Pill x={w + 50} y={50} text="Final" w={30} gold />
          <Cup x={w + 86} y={36} />
        </>
      )}
    </>
  );
}

/** the picture for these rules' style (a card that isn't picked: pass applyStyle(s, style)) */
export function StyleArt({ settings: s, className }: { settings: CupSettings; className?: string }) {
  const style = styleOf(s);
  if (style !== 'tables') return <FormatArt format={s.format} playoff={s.playoff} className={className} />;
  return (
    <svg className={cx('cup-format-art', 'is-tables', className)} viewBox="0 0 160 100" aria-hidden focusable="false">
      <Tables size={s.koSize} go={Math.min(s.koAdvance, s.koSize - 1)} duel={s.koDuelFinals} />
    </svg>
  );
}
