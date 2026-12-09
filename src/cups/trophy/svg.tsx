// Small SVG helpers for the trophies: gradients, stars, sparkles
export type Id = (name: string) => string;

export const url = (id: string) => `url(#${id})`;

/** a 5-point star path round (cx, cy) */
export function starPath(cx: number, cy: number, outer: number, inner: number): string {
  const pts: string[] = [];
  for (let i = 0; i < 10; i++) {
    const r = i % 2 ? inner : outer;
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    pts.push(`${(cx + r * Math.cos(a)).toFixed(2)} ${(cy + r * Math.sin(a)).toFixed(2)}`);
  }
  return `M${pts.join('L')}Z`;
}

/** the star's facets: each point split in a lit half and a shaded half */
export function starFacets(cx: number, cy: number, outer: number, inner: number): { lit: string; shade: string } {
  const at = (i: number) => {
    const r = i % 2 ? inner : outer;
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    return `${(cx + r * Math.cos(a)).toFixed(2)} ${(cy + r * Math.sin(a)).toFixed(2)}`;
  };
  let lit = '';
  let shade = '';
  for (let p = 0; p < 10; p += 2) {
    lit += `M${cx} ${cy}L${at((p + 9) % 10)}L${at(p)}Z`;
    shade += `M${cx} ${cy}L${at(p)}L${at(p + 1)}Z`;
  }
  return { lit, shade };
}

/** a 4-point sparkle path round (x, y) */
export function sparkPath(x: number, y: number, s: number): string {
  return `M${x} ${y - s}L${x + s * 0.28} ${y - s * 0.28}L${x + s} ${y}L${x + s * 0.28} ${y + s * 0.28}L${x} ${y + s}L${x - s * 0.28} ${y + s * 0.28}L${x - s} ${y}L${x - s * 0.28} ${y - s * 0.28}Z`;
}

/** a gradient from stops [offset, colour] */
export function Grad({ id, stops, vertical, x1, y1, x2, y2 }: { id: string; stops: [number, string][]; vertical?: boolean; x1?: number; y1?: number; x2?: number; y2?: number }) {
  return (
    <linearGradient id={id} x1={x1 ?? 0} y1={y1 ?? 0} x2={x2 ?? (vertical ? 0 : 1)} y2={y2 ?? (vertical ? 1 : 0)}>
      {stops.map(([o, c]) => (
        <stop key={o} offset={o} stopColor={c} />
      ))}
    </linearGradient>
  );
}

/** a round gem with a highlight */
export function Gem({ x, y, r, color, rim }: { x: number; y: number; r: number; color: string; rim?: string }) {
  return (
    <g>
      <circle cx={x} cy={y} r={r} fill={color} stroke={rim} strokeWidth={rim ? r * 0.35 : 0} />
      <circle cx={x - r * 0.3} cy={y - r * 0.32} r={r * 0.34} fill="#fff" opacity="0.85" />
    </g>
  );
}
