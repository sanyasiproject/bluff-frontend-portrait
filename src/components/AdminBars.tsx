// Small hand-drawn SVG charts for the admin Games and Economy tabs (no chart library)

const W = 340;

/** "2026-11-28" → "28" */
const dayNum = (day: string) => String(Number(day.slice(8, 10)));

/** short numbers for axis labels: 1200 → 1.2k, 3400000 → 34L */
export function short(n: number): string {
  const a = Math.abs(n);
  const sign = n < 0 ? '-' : '';
  if (a >= 10_000_000) return `${sign}${(a / 10_000_000).toFixed(a >= 100_000_000 ? 0 : 1)}Cr`;
  if (a >= 100_000) return `${sign}${(a / 100_000).toFixed(a >= 1_000_000 ? 0 : 1)}L`;
  if (a >= 1000) return `${sign}${(a / 1000).toFixed(a >= 10_000 ? 0 : 1)}k`;
  return `${sign}${Math.round(a)}`;
}

export interface BarRow {
  key: string;
  label: string;
  value: number;
  /** text at the bar's end; default the value */
  text?: string;
  color?: string;
  dim?: boolean;
}

/** a horizontal bar per row, longest first as given */
export function HBars({ rows, label }: { rows: BarRow[]; label: string }) {
  const max = Math.max(1, ...rows.map((r) => r.value));
  const rowH = 22;
  const nameW = 118;
  const barW = W - nameW - 44;
  return (
    <svg className="ab-svg" viewBox={`0 0 ${W} ${rows.length * rowH + 4}`} role="img" aria-label={label}>
      {rows.map((r, i) => {
        const y = i * rowH + 2;
        const w = Math.max(r.value > 0 ? 2 : 0, (barW * r.value) / max);
        return (
          <g key={r.key} opacity={r.dim ? 0.5 : 1}>
            <text x={0} y={y + 14} className="ab-name">
              {r.label.length > 18 ? `${r.label.slice(0, 17)}…` : r.label}
            </text>
            <rect x={nameW} y={y + 4} width={barW} height={12} rx={6} className="ab-track" />
            <rect x={nameW} y={y + 4} width={w} height={12} rx={6} fill={r.color ?? 'var(--gold)'} />
            <text x={nameW + barW + 6} y={y + 14} className="ab-val">
              {r.text ?? short(r.value)}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

/** starts by hour of the day (IST), 24 columns; the busiest hour stands out */
export function HourBars({ hours }: { hours: number[] }) {
  const H = 120;
  const base = 100;
  const max = Math.max(1, ...hours);
  const top = hours.indexOf(Math.max(...hours));
  const slot = W / 24;
  return (
    <svg className="ab-svg" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Games started by hour, busiest ${top}:00`}>
      <line x1={0} x2={W} y1={base} y2={base} className="as-axis" />
      {hours.map((n, h) => {
        const bh = ((base - 10) * n) / max;
        return <rect key={h} x={h * slot + 1.5} y={base - bh} width={slot - 3} height={bh} rx={2} className={h === top && n > 0 ? 'ab-hot' : 'ab-bar'} />;
      })}
      {[0, 6, 12, 18, 23].map((h) => (
        <text key={h} x={h * slot + slot / 2} y={base + 14} textAnchor="middle" className="as-day">
          {h}
        </text>
      ))}
      <text x={2} y={9} className="as-max">
        {short(max)}
      </text>
    </svg>
  );
}

/** a tiny line of starts per day for a table cell */
export function Spark({ values }: { values: number[] }) {
  const w = 56;
  const h = 18;
  if (values.length < 2) return null;
  const max = Math.max(1, ...values);
  const pts = values.map((v, i) => `${((w - 2) * i) / (values.length - 1) + 1},${h - 1 - ((h - 2) * v) / max}`).join(' ');
  return (
    <svg className="ab-spark" viewBox={`0 0 ${w} ${h}`} width={w} height={h} aria-hidden>
      <polyline points={pts} fill="none" stroke="var(--nt-cyan, #4dc3ff)" strokeWidth="1.5" strokeLinejoin="round" />
    </svg>
  );
}

export interface StackPart {
  key: string;
  color: string;
}

/** per day: coins in stacked up, coins out stacked down, the net as a dot */
export function StackDays({
  days,
  inParts,
  outParts,
  label,
}: {
  days: { day: string; in: Record<string, number | undefined>; out: Record<string, number | undefined>; net: number }[];
  inParts: StackPart[];
  outParts: StackPart[];
  label: string;
}) {
  const H = 190;
  const mid = 90;
  const sum = (r: Record<string, number | undefined>) => Object.values(r).reduce<number>((a, b) => a + (b ?? 0), 0);
  const max = Math.max(1, ...days.map((d) => Math.max(sum(d.in), sum(d.out))));
  const scale = (mid - 12) / max;
  const slot = W / Math.max(1, days.length);
  const bw = Math.max(2, slot * 0.7);
  const every = Math.ceil(days.length / 8);
  return (
    <svg className="ab-svg" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={label}>
      <line x1={0} x2={W} y1={mid} y2={mid} className="as-axis" />
      <text x={2} y={9} className="as-max">{`+${short(max)}`}</text>
      <text x={2} y={mid * 2 - 4} className="as-max">{`-${short(max)}`}</text>
      {days.map((d, i) => {
        const x = i * slot + (slot - bw) / 2;
        let up = mid;
        let down = mid;
        return (
          <g key={d.day}>
            {inParts.map((p) => {
              const h = (d.in[p.key] ?? 0) * scale;
              if (h <= 0) return null;
              up -= h;
              return <rect key={p.key} x={x} y={up} width={bw} height={h} fill={p.color} />;
            })}
            {outParts.map((p) => {
              const h = (d.out[p.key] ?? 0) * scale;
              if (h <= 0) return null;
              const y = down;
              down += h;
              return <rect key={p.key} x={x} y={y} width={bw} height={h} fill={p.color} />;
            })}
            <circle cx={x + bw / 2} cy={mid - d.net * scale} r={Math.min(3, bw / 2)} className="ab-net" />
            {i % every === 0 && (
              <text x={x + bw / 2} y={H - 4} textAnchor="middle" className="as-day">
                {dayNum(d.day)}
              </text>
            )}
          </g>
        );
      })}
    </svg>
  );
}
