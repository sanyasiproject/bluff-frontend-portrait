// Mini diagrams of how a cup runs: a knockout bracket into a trophy, a league table with its top going on, groups feeding a bracket,
// an open evening whose tables fill up as people come, and each playoff
import type { ReactNode } from 'react';
import { cx } from '../lib/cards';
import type { CupFormat, CupPlayoff } from '../types';

const LINE = 'rgba(255, 255, 255, 0.5)';
const GOLD = '#ffc531';
const FONT = "system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif";

/** a path of joined lines; gold for the winner's way */
const Ln = ({ d, gold, dash }: { d: string; gold?: boolean; dash?: boolean }) => (
  <path d={d} fill="none" stroke={gold ? GOLD : LINE} strokeWidth={gold ? 2.2 : 1.5} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={dash ? '3 3' : undefined} />
);

/** a rounded pill with a short label (a rank, a match name) */
function Pill({ x, y, text, w = 18, tone = 'plain' }: { x: number; y: number; text: string; w?: number; tone?: 'plain' | 'gold' | 'pink' | 'cyan' | 'violet' }) {
  const fill = { plain: 'rgba(255,255,255,0.14)', gold: 'rgba(255,197,49,0.9)', pink: 'rgba(255,79,163,0.85)', cyan: 'rgba(62,230,255,0.8)', violet: 'rgba(139,92,255,0.85)' }[tone];
  const ink = tone === 'gold' || tone === 'cyan' ? '#2a1a00' : '#fff';
  return (
    <g>
      <rect x={x - w / 2} y={y - 6} width={w} height={12} rx={6} fill={fill} stroke="rgba(255,255,255,0.35)" strokeWidth="0.8" />
      <text x={x} y={y + 2.6} textAnchor="middle" fontSize="7.5" fontWeight="800" fontFamily={FONT} fill={ink}>
        {text}
      </text>
    </g>
  );
}

/** a small gold cup at (x, y) = its top centre */
function Cup({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <circle cx="0" cy="11" r="15" fill="rgba(255,197,49,0.18)" />
      <path d="M-9 0h18c0 9-4 14-9 15c-5-1-9-6-9-15z" fill={GOLD} stroke="#a85d05" strokeWidth="0.8" />
      <path d="M-9 3c-6 0-6 8 1 9M9 3c6 0 6 8-1 9" fill="none" stroke={GOLD} strokeWidth="1.8" />
      <path d="M-2 15h4l1 5h-6z" fill={GOLD} />
      <rect x="-7" y="20" width="14" height="4" rx="1.2" fill="#a85d05" />
      <path d="M-5 3c0 4 1 7 3 9" fill="none" stroke="#fff" strokeOpacity="0.7" strokeWidth="1.4" strokeLinecap="round" />
    </g>
  );
}

const DOT_COLORS = ['#ff4fa3', '#3ee6ff', '#9dff5a', '#ffc531', '#8b5cff', '#ff8a3d', '#2fb8ff', '#ff5252'];

function Knockout() {
  const ys = [10, 22, 34, 46, 58, 70, 82, 94];
  return (
    <>
      {ys.map((y, i) => (
        <circle key={y} cx="8" cy={y} r="3.6" fill={DOT_COLORS[i]} />
      ))}
      <Ln d="M12 10H28V22H12M12 34H28V46H12M12 58H28V70H12M12 82H28V94H12" />
      <Ln d="M28 16H52V40H28M28 64H52V88H28" />
      <Ln d="M52 28H78V76H52" />
      <Ln d="M78 52H104" />
      <Ln d="M12 10H28V16H52V28H78V52H104" gold />
      <Pill x={116} y={52} text="Final" w={26} tone="gold" />
      <Cup x={146} y={38} />
    </>
  );
}

/** league rows: ranks, names as bars, points; the top `cut` in a green band over a dashed line */
function TableRows({ x, y, rows = 5, cut = 2, w = 84, gap = 15, crown }: { x: number; y: number; rows?: number; cut?: number; w?: number; gap?: number; crown?: boolean }) {
  const pts = [12, 9, 7, 4, 2, 1];
  return (
    <g>
      {cut > 0 && <rect x={x - 3} y={y - 7} width={w + 6} height={cut * gap} rx="6" fill="rgba(157,255,90,0.16)" stroke="rgba(157,255,90,0.45)" strokeWidth="0.8" />}
      {Array.from({ length: rows }, (_, i) => (
        <g key={i} transform={`translate(${x} ${y + i * gap})`}>
          <circle cx="6" cy="0" r="5" fill={i === 0 ? GOLD : i < cut ? 'rgba(157,255,90,0.8)' : 'rgba(255,255,255,0.2)'} />
          <text x="6" y="2.6" textAnchor="middle" fontSize="7" fontWeight="900" fontFamily={FONT} fill={i < cut ? '#14240a' : '#fff'}>
            {i + 1}
          </text>
          <rect x="15" y="-3" width={w - 42 - i * 3} height="6" rx="3" fill="rgba(255,255,255,0.3)" />
          <text x={w - 4} y="2.6" textAnchor="end" fontSize="7.5" fontWeight="900" fontFamily={FONT} fill="#fff">
            {pts[i] ?? 0}
          </text>
          {crown && i === 0 && <text x={w + 8} y="3" fontSize="9" textAnchor="middle">👑</text>}
        </g>
      ))}
      {cut > 0 && cut < rows && <Ln d={`M${x - 3} ${y - 7 + cut * gap + 0.5}H${x + w + 3}`} dash />}
    </g>
  );
}

function Groups() {
  const box = (y: number, name: string, tone: 'pink' | 'cyan') => (
    <g>
      <rect x="4" y={y} width="58" height="40" rx="7" fill="rgba(255,255,255,0.07)" stroke="rgba(255,255,255,0.3)" strokeWidth="0.9" />
      <Pill x={14} y={y + 1} text={name} w={14} tone={tone} />
      {[0, 1, 2].map((i) => (
        <g key={i}>
          <rect x="10" y={y + 11 + i * 9} width="46" height="6" rx="3" fill={i < 2 ? 'rgba(157,255,90,0.4)' : 'rgba(255,255,255,0.18)'} />
          <text x="13.5" y={y + 16.2 + i * 9} fontSize="5.5" fontWeight="900" fontFamily={FONT} fill="#fff">
            {i + 1}
          </text>
        </g>
      ))}
    </g>
  );
  return (
    <>
      {box(6, 'A', 'pink')}
      {box(54, 'B', 'cyan')}
      {/* A1 v B2 and B1 v A2 */}
      <Ln d="M62 20C72 20 70 34 80 34M62 77C72 77 70 34 80 34" />
      <Ln d="M62 29C72 29 70 66 80 66M62 68C72 68 70 66 80 66" />
      <Pill x={89} y={34} text="SF" w={18} />
      <Pill x={89} y={66} text="SF" w={18} />
      <Ln d="M98 34H106V50M98 66H106V50M106 50H112" />
      <Ln d="M62 20C72 20 70 34 80 34M98 34H106V50H112" gold />
      <Pill x={124} y={50} text="Final" w={24} tone="gold" />
      <Cup x={150} y={36} s={0.9} />
    </>
  );
}

/** a round table with its people around it; hour: when, on the line below */
function OpenTable({ x, y, r, people, first }: { x: number; y: number; r: number; people: number; first: number }) {
  return (
    <g>
      <ellipse cx={x} cy={y} rx={r} ry={r * 0.72} fill="rgba(139,92,255,0.75)" stroke="rgba(255,255,255,0.55)" strokeWidth="1" />
      <path d={`M${x - 3.4} ${y}l3.4-2.6 3.4 2.6-3.4 2.6z`} fill={GOLD} />
      {Array.from({ length: people }, (_, i) => {
        const a = -Math.PI / 2 + (i * 2 * Math.PI) / people + (people === 2 ? Math.PI / 2 : 0);
        return <circle key={i} cx={x + Math.cos(a) * (r + 4.5)} cy={y + Math.sin(a) * (r * 0.72 + 4.5)} r="3.7" fill={DOT_COLORS[(first + i) % DOT_COLORS.length]} stroke="rgba(20,10,60,0.6)" strokeWidth="0.7" />;
      })}
    </g>
  );
}

/** an open evening: the moon, small tables that grow as friends come, the hours below, and the cup at closing time */
function Open() {
  return (
    <>
      <circle cx="17" cy="16" r="13" fill="rgba(255,233,168,0.16)" />
      <circle cx="17" cy="16" r="8" fill="#ffe9a8" />
      <circle cx="14.5" cy="14" r="1.7" fill="#eccf7f" />
      <circle cx="19.5" cy="18.5" r="2.1" fill="#eccf7f" />
      <circle cx="19" cy="12.5" r="1" fill="#eccf7f" />
      {[[40, 9], [66, 15], [92, 7], [118, 13], [52, 22]].map(([x, y]) => (
        <circle key={x} cx={x} cy={y} r="0.9" fill="#fff" opacity="0.7" />
      ))}
      <OpenTable x={22} y={54} r={7} people={2} first={0} />
      <OpenTable x={62} y={52} r={9} people={3} first={2} />
      <OpenTable x={106} y={49} r={11} people={5} first={3} />
      <Ln d="M8 82H122" />
      <Ln d="M8 82H122" gold />
      {[['7 PM', 22], ['8', 62], ['9 PM', 106]].map(([t, x]) => (
        <g key={String(x)}>
          <circle cx={x} cy="82" r="2.6" fill={GOLD} />
          <text x={x} y="95" textAnchor="middle" fontSize="7.5" fontWeight="800" fontFamily={FONT} fill="#fff">
            {t}
          </text>
        </g>
      ))}
      <Ln d="M122 82C136 82 144 78 145 70" gold />
      <Cup x={146} y={38} />
    </>
  );
}

/** the playoffs after a league table, drawn from the right edge of the table at x0 */
function PlayoffFlow({ playoff, x0 = 0 }: { playoff: CupPlayoff; x0?: number }): ReactNode {
  const X = (x: number) => x0 + x;
  switch (playoff) {
    case 'none':
      return <Cup x={X(30)} y={26} s={1.05} />;
    case 'final':
      return (
        <>
          <Pill x={X(10)} y={30} text="1" w={14} tone="gold" />
          <Pill x={X(10)} y={66} text="2" w={14} tone="violet" />
          <Ln d={`M${X(17)} 30H${X(26)}V48M${X(17)} 66H${X(26)}V48M${X(26)} 48H${X(32)}`} />
          <Pill x={X(44)} y={48} text="Final" w={24} tone="gold" />
          <Cup x={X(68)} y={34} s={0.9} />
        </>
      );
    case 'ladder3':
      return (
        <>
          <Pill x={X(10)} y={20} text="1" w={14} tone="gold" />
          <Pill x={X(10)} y={58} text="2" w={14} tone="violet" />
          <Pill x={X(10)} y={82} text="3" w={14} tone="violet" />
          <Ln d={`M${X(17)} 58H${X(24)}V70M${X(17)} 82H${X(24)}V70M${X(24)} 70H${X(28)}`} />
          <Pill x={X(38)} y={70} text="SF" w={18} />
          <Ln d={`M${X(17)} 20H${X(52)}V44M${X(47)} 70H${X(52)}V44M${X(52)} 44H${X(56)}`} />
          <Pill x={X(66)} y={44} text="Final" w={22} tone="gold" />
          <Cup x={X(70)} y={60} s={0.75} />
        </>
      );
    case 'semis4':
      return (
        <>
          {[['1', 12], ['4', 34], ['2', 62], ['3', 86]].map(([t, y]) => (
            <Pill key={t} x={X(10)} y={Number(y)} text={String(t)} w={14} tone={t === '1' ? 'gold' : 'violet'} />
          ))}
          <Ln d={`M${X(17)} 12H${X(24)}V23M${X(17)} 34H${X(24)}V23M${X(24)} 23H${X(28)}M${X(17)} 62H${X(24)}V74M${X(17)} 86H${X(24)}V74M${X(24)} 74H${X(28)}`} />
          <Pill x={X(38)} y={23} text="SF1" w={20} />
          <Pill x={X(38)} y={74} text="SF2" w={20} />
          <Ln d={`M${X(48)} 23H${X(53)}V48M${X(48)} 74H${X(53)}V48M${X(53)} 48H${X(56)}`} />
          <Pill x={X(66)} y={48} text="Final" w={22} tone="gold" />
          <Cup x={X(70)} y={64} s={0.72} />
        </>
      );
    case 'ipl4':
      return (
        <>
          {[['1', 10], ['2', 30], ['3', 64], ['4', 86]].map(([t, y]) => (
            <Pill key={t} x={X(9)} y={Number(y)} text={String(t)} w={13} tone={t === '1' ? 'gold' : 'violet'} />
          ))}
          <Ln d={`M${X(15)} 10H${X(21)}V20M${X(15)} 30H${X(21)}V20M${X(21)} 20H${X(24)}M${X(15)} 64H${X(21)}V75M${X(15)} 86H${X(21)}V75M${X(21)} 75H${X(24)}`} />
          <Pill x={X(32)} y={20} text="Q1" w={16} tone="cyan" />
          <Pill x={X(32)} y={75} text="E" w={14} tone="pink" />
          <Ln d={`M${X(32)} 26V50H${X(40)}M${X(39)} 75H${X(44)}V56`} dash />
          <Pill x={X(48)} y={53} text="Q2" w={16} tone="cyan" />
          <Ln d={`M${X(40)} 20H${X(60)}V30M${X(56)} 53H${X(60)}V30`} />
          <Pill x={X(66)} y={22} text="Final" w={22} tone="gold" />
          <Cup x={X(70)} y={60} s={0.72} />
        </>
      );
    case 'table3':
    case 'table4': {
      const n = playoff === 'table3' ? 3 : 4;
      const ys = n === 3 ? [22, 48, 74] : [14, 38, 62, 86];
      return (
        <>
          {ys.map((y, i) => (
            <Pill key={y} x={X(9)} y={y} text={String(i + 1)} w={13} tone={i === 0 ? 'gold' : 'violet'} />
          ))}
          {ys.map((y) => (
            <Ln key={`l${y}`} d={`M${X(16)} ${y}C${X(26)} ${y} ${X(24)} 50 ${X(34)} 50`} />
          ))}
          <rect x={X(34)} y="36" width="26" height="28" rx="7" fill="rgba(139,92,255,0.55)" stroke="rgba(255,255,255,0.45)" strokeWidth="0.9" />
          <text x={X(47)} y="54" textAnchor="middle" fontSize="12">🎲</text>
          <Ln d={`M${X(60)} 50H${X(64)}`} gold />
          <Cup x={X(72)} y={38} s={0.8} />
        </>
      );
    }
  }
}

function League({ playoff }: { playoff: CupPlayoff }) {
  const top = { none: 1, final: 2, ladder3: 3, semis4: 4, ipl4: 4, table3: 3, table4: 4 }[playoff];
  return (
    <>
      <TableRows x={6} y={14} rows={5} cut={playoff === 'none' ? 0 : Math.min(top, 4)} w={66} gap={17} crown={playoff === 'none'} />
      <PlayoffFlow playoff={playoff} x0={82} />
    </>
  );
}

/** a cup format in a picture; a league shows its playoff (default: top 2 to a final) */
export function FormatArt({ format, playoff, className }: { format: CupFormat; playoff?: CupPlayoff; className?: string }) {
  return (
    <svg className={cx('cup-format-art', `is-${format}`, className)} viewBox="0 0 160 100" aria-hidden focusable="false">
      {format === 'knockout' ? <Knockout /> : format === 'groups' ? <Groups /> : format === 'open' ? <Open /> : <League playoff={playoff ?? 'final'} />}
    </svg>
  );
}

/** one playoff choice in a picture (the playoff picker): the table's top on the left, the way to the trophy */
export function PlayoffArt({ playoff, className }: { playoff: CupPlayoff; className?: string }) {
  return (
    <svg className={cx('cup-format-art', 'is-playoff', `po-${playoff}`, className)} viewBox="0 0 100 100" aria-hidden focusable="false">
      {playoff === 'none' ? (
        <>
          <TableRows x={8} y={16} rows={5} cut={0} w={62} gap={17} />
          <Cup x={86} y={8} s={0.8} />
        </>
      ) : (
        <PlayoffFlow playoff={playoff} x0={4} />
      )}
    </svg>
  );
}
