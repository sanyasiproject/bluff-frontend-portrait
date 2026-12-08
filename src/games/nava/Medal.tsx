// The phase medallion drawn in the board's heart: Place, Slide, Fly, Take, then the result
import { cx } from '../../lib/cards';

export type MedalKind = 'place' | 'slide' | 'fly' | 'take' | 'win' | 'draw';

/** a small line icon for each phase, drawn in a 24 box */
function Icon({ kind }: { kind: MedalKind }) {
  switch (kind) {
    case 'place':
      return (
        <>
          <path d="M12 2v9M8 7l4 4 4-4" />
          <ellipse cx="12" cy="17.5" rx="7" ry="3.5" className="fill" />
        </>
      );
    case 'slide':
      return <path d="M3 12h18M7 8l-4 4 4 4M17 8l4 4-4 4" />;
    case 'fly':
      return <path d="M2 13l20-8-6 15-4-6zM12 14l10-9" />;
    case 'take':
      return (
        <>
          <circle cx="12" cy="12" r="8" />
          <path d="M8.5 8.5l7 7M15.5 8.5l-7 7" />
        </>
      );
    case 'win':
      return <path d="M7 4h10v5a5 5 0 0 1-10 0zM7 6H4a3 3 0 0 0 3 4M17 6h3a3 3 0 0 1-3 4M12 14v4M8 21h8" />;
    default:
      return <path d="M4 12h6l2-2 2 2h6M7 9l-3 3 3 3M17 9l3 3-3 3" />;
  }
}

/** the medallion at the board's centre (3.5, 3.5) in board units */
export function Medal({ kind, text, count }: { kind: MedalKind; text: string; count?: number }) {
  return (
    <g className="nv-medal-at" transform="translate(3.5 3.5)">
      <g key={kind} className={cx('nv-medal', `m-${kind}`)}>
        <circle className="nv-medal-disc" r="0.5" />
        <g className="nv-medal-ic" transform="translate(-0.19 -0.4) scale(0.016)">
          <Icon kind={kind} />
        </g>
        <text className="nv-medal-t" y="0.29">
          {text}
        </text>
        {count !== undefined && (
          <g transform="translate(0.42 -0.42)">
            <circle className="nv-medal-nb" r="0.2" />
            <text className="nv-medal-n" y="0.08">{`×${count}`}</text>
          </g>
        )}
      </g>
    </g>
  );
}
