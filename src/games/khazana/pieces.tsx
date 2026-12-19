// Khazana's drawn pieces (SVG, centred on 0,0): the jeep, yes discs, no cubes, the fort, the rail halt and the treasure chest
const INK = '#1d1226';

/** a small open-top jeep facing right, in a player's colour */
export function Jeep({ color }: { color: string }) {
  return (
    <g>
      <ellipse cx="0" cy="7.4" rx="12.5" ry="2.6" fill="#000" opacity="0.32" />
      <circle cx="-12" cy="-1.6" r="3" fill={INK} />
      <circle cx="-12" cy="-1.6" r="1.2" fill="#9a948a" />
      <path d="M-11 2.6V-4.2Q-11 -6 -9.2 -6H3.2L6.4 -10.6H8.2L6.8 -6H9.6Q12.2 -5.6 12.4 -2.6V1.6Q12.4 3 11 3H-9.6Q-11 3 -11 2.6Z" fill={color} stroke={INK} strokeWidth="1.1" strokeLinejoin="round" />
      {/* the truck-art band along the side */}
      <path d="M-9.4 -2.5H10.6" stroke="#fff" strokeWidth="1.5" strokeDasharray="2.2 1.4" opacity="0.9" />
      <path d="M-11 0.7H12.4" stroke={INK} strokeWidth="0.8" opacity="0.35" />
      <path d="M-7.4 -6L-6.4 -11.2H-1.2L-0.2 -6" fill="none" stroke={INK} strokeWidth="1.4" strokeLinejoin="round" />
      <path d="M4 -6.4L6.6 -10.2" stroke="#d8f0ff" strokeWidth="1.6" strokeLinecap="round" />
      <circle cx="11.6" cy="-3.6" r="1.1" fill="#fff6b0" />
      {[-6.4, 6.6].map((x) => (
        <g key={x}>
          <circle cx={x} cy="3.2" r="3.5" fill={INK} />
          <circle cx={x} cy="3.2" r="1.4" fill="#d9d2c4" />
        </g>
      ))}
    </g>
  );
}

/** a yes disc: a flat round token with a white rim */
export function Disc({ color }: { color: string }) {
  return (
    <g>
      <ellipse cy="1.7" rx="5.2" ry="4.4" fill="#000" opacity="0.35" />
      <circle r="4.8" fill={color} stroke="#fff" strokeWidth="1.4" />
      <circle r="2.3" fill="none" stroke="#fff" strokeOpacity="0.55" strokeWidth="0.8" />
      <ellipse cx="-1.5" cy="-1.9" rx="1.6" ry="1" fill="#fff" opacity="0.7" />
    </g>
  );
}

const A = 4.8;
const S = A * 0.866;
const LEFT = `M0 0L${-S} ${-A / 2}V${A / 2}L0 ${A}Z`;
const RIGHT = `M0 0L${S} ${-A / 2}V${A / 2}L0 ${A}Z`;
const TOP = `M0 0L${-S} ${-A / 2}L0 ${-A}L${S} ${-A / 2}Z`;

/** a no cube: a small wooden cube, light on top, dark on the right */
export function Cube({ color }: { color: string }) {
  return (
    <g>
      <ellipse cy={A + 0.6} rx={S + 1.4} ry="1.8" fill="#000" opacity="0.35" />
      <path d={LEFT} fill={color} />
      <path d={RIGHT} fill={color} />
      <path d={RIGHT} fill="#000" opacity="0.32" />
      <path d={TOP} fill={color} />
      <path d={TOP} fill="#fff" opacity="0.42" />
      <path d={`${LEFT}${RIGHT}${TOP}`} fill="none" stroke={INK} strokeWidth="0.8" strokeLinejoin="round" />
    </g>
  );
}

/** a sandstone fort: a crenellated wall, two domed towers, a saffron flag */
export function Fort() {
  return (
    <g>
      <ellipse cy="7.6" rx="12" ry="2.2" fill="#000" opacity="0.3" />
      <path d="M-7 7V-1.5H-5.6V-3.6H-3.6V-1.5H-1V-3.6H1V-1.5H3.6V-3.6H5.6V-1.5H7V7Z" fill="#f5dca8" stroke="#5a3418" strokeWidth="1" strokeLinejoin="round" />
      {[-9, 9].map((x) => (
        <g key={x}>
          <rect x={x - 2.6} y="-4.6" width="5.2" height="11.6" fill="#ecc98a" stroke="#5a3418" strokeWidth="1" />
          <path d={`M${x - 3.2} -4.6Q${x} -9.6 ${x + 3.2} -4.6Z`} fill="#e0602b" stroke="#5a3418" strokeWidth="1" strokeLinejoin="round" />
        </g>
      ))}
      <path d="M-2.2 7V3.6Q0 0.6 2.2 3.6V7Z" fill="#5a3418" />
      <path d="M0 -1.5V-11.5" stroke="#5a3418" strokeWidth="0.9" />
      <path d="M0 -11.5L6 -9.6L0 -7.8Z" fill="#ff9800" stroke="#5a3418" strokeWidth="0.6" />
    </g>
  );
}

/** a rail halt: a little station house with a red tiled roof */
export function Halt() {
  return (
    <g>
      <rect x="-10.5" y="5" width="21" height="2.6" rx="0.8" fill="#8d6e63" stroke="#3e2516" strokeWidth="0.8" />
      <rect x="-7.5" y="-2.4" width="15" height="7.6" fill="#fff3d6" stroke="#3e2516" strokeWidth="1" />
      <path d="M-9.6 -2.2L-6.2 -7.6H6.2L9.6 -2.2Z" fill="#d84315" stroke="#3e2516" strokeWidth="1" strokeLinejoin="round" />
      <path d="M-7.4 -4.6H7.4" stroke="#ffab91" strokeWidth="0.8" />
      <rect x="-1.6" y="0.6" width="3.2" height="4.6" fill="#5a3418" />
      <rect x="-5.8" y="-0.4" width="2.8" height="2.6" fill="#4fc3f7" stroke="#3e2516" strokeWidth="0.6" />
      <rect x="3" y="-0.4" width="2.8" height="2.6" fill="#4fc3f7" stroke="#3e2516" strokeWidth="0.6" />
    </g>
  );
}

/** the khazana: an open chest heaped with gold */
export function Chest() {
  return (
    <g>
      <ellipse cy="8.4" rx="12" ry="2.6" fill="#000" opacity="0.38" />
      <path d="M-9 -3L-8 -11Q0 -14.4 8 -11L9 -3Z" fill="#7a3d17" stroke="#2e1406" strokeWidth="1" strokeLinejoin="round" />
      <path d="M-8.6 -6.6Q0 -9.6 8.6 -6.6" stroke="#ffc107" strokeWidth="1.6" fill="none" />
      <ellipse cy="-3" rx="8.6" ry="3.4" fill="#ffd54f" stroke="#c98a00" strokeWidth="0.8" />
      {[-4.5, -1, 2.6, 5.4, 0.8].map((x, i) => (
        <circle key={i} cx={x} cy={-3.6 - (i % 2) * 1.6} r="1.7" fill="#ffe57f" stroke="#c98a00" strokeWidth="0.6" />
      ))}
      <rect x="-10" y="-3" width="20" height="11" rx="1.6" fill="#a0582a" stroke="#2e1406" strokeWidth="1" />
      <rect x="-10" y="-3" width="20" height="2.2" fill="#ffc107" stroke="#2e1406" strokeWidth="0.6" />
      <path d="M-6 -0.8V8M6 -0.8V8" stroke="#ffc107" strokeWidth="1.8" />
      <rect x="-1.7" y="0.2" width="3.4" height="4.4" rx="0.8" fill="#ffd54f" stroke="#2e1406" strokeWidth="0.7" />
    </g>
  );
}

/** two pause bars on a red badge: this jeep misses its next turn */
export function StuckBadge() {
  return (
    <g>
      <circle r="5.4" fill="#ff5252" stroke="#fff" strokeWidth="1.3" />
      <path d="M-1.6 -2.4V2.4M1.6 -2.4V2.4" stroke="#fff" strokeWidth="1.5" strokeLinecap="round" />
    </g>
  );
}
