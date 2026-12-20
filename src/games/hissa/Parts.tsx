// Hissa's board and tally, the same in both layouts: the strip of goods on a walnut-framed felt (knives in the gaps), or the piles once a free split is made
import type { CSSProperties, ReactNode } from 'react';
import { cx } from '../../lib/cards';
import { HISSA_GOODS, type HissaView } from '../../types';
import { TEAM_COLORS, TEAM_MARKS } from '../mindkit/sides';
import { goodTops, PILE_COLORS, PILE_NAMES, pieceOfTiles, tileAria, tileBg, tileEmoji, tileNum } from './logic';

export type BoardMode = 'cutStrip' | 'cutFree' | 'choose' | 'watch';

interface BoardProps {
  v: HissaView;
  mode: BoardMode;
  /** strip cut: my knives so far (gap indexes) */
  knives: number[];
  /** free cut: my pile for each tile (-1 none yet) */
  piles: number[];
  /** choose: the piece I picked to take */
  pick: number | null;
  colorOf: (id: string) => string;
  name: (id: string) => string;
  onGap: (gap: number) => void;
  onTile: (tile: number) => void;
  onPiece: (piece: number) => void;
}

function Tile({ v, i, extra, style, onClick, label, badge }: { v: HissaView; i: number; extra?: string | false; style?: CSSProperties; onClick?: () => void; label: string; badge?: string }) {
  const t = v.tiles[i];
  const body = (
    <>
      <span className="hs-emoji" aria-hidden>
        {tileEmoji(t)}
      </span>
      <b className="hs-n">{tileNum(t)}</b>
      {badge && <i className="hs-badge">{badge}</i>}
    </>
  );
  const cls = cx('hs-tile', t.good < 0 && 'spoiled', extra);
  const st = { '--bg': tileBg(t), '--i': i, ...style } as CSSProperties;
  return onClick ? (
    <button className={cls} style={st} aria-label={label} onClick={onClick}>
      {body}
    </button>
  ) : (
    <span className={cls} style={st} role="img" aria-label={label}>
      {body}
    </span>
  );
}

export function HissaBoard({ v, mode, knives, piles, pick, colorOf, name, onGap, onTile, onPiece }: BoardProps) {
  const pieceOf = pieceOfTiles(v);
  const k = v.seats.length - v.out.length;
  const ringOf = (piece: number): CSSProperties | undefined => {
    const who = piece >= 0 ? v.taken[piece] : null;
    return who ? ({ '--ring': colorOf(who) } as CSSProperties) : undefined;
  };
  const whoText = (piece: number) => {
    const who = piece >= 0 ? v.taken[piece] : null;
    if (who) return `, taken by ${name(who)}`;
    if (mode === 'choose' && piece >= 0) return pick === piece ? ', picked: tap Take' : ', tap to pick this piece';
    return '';
  };

  // a free split once made: the piles side by side
  if (v.split === 'free' && v.pieces) {
    return (
      <div className="hs-frame">
        <div className="hs-felt hs-piles" key={`p${v.round}`}>
          {v.pieces.map((p, pi) => {
            const free = v.taken[pi] === null;
            const can = mode === 'choose' && free;
            return (
              <button
                key={pi}
                className={cx('hs-pile', !free && 'taken', can && 'can', pick === pi && 'picked')}
                style={ringOf(pi)}
                disabled={!can}
                aria-label={`Pile ${PILE_NAMES[pi] ?? pi + 1}: ${p.map((t) => tileAria(v.tiles[t])).join('; ')}${whoText(pi)}`}
                onClick={() => onPiece(pi)}
              >
                {p.map((t) => (
                  <Tile key={t} v={v} i={t} label={tileAria(v.tiles[t])} />
                ))}
                {!free && <i className="hs-owner">{name(v.taken[pi]!)}</i>}
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  // the strip: tiles with a gap between each pair (knives go in the gaps)
  const cutGaps = new Set<number>();
  if (v.pieces && v.split === 'strip') v.pieces.slice(0, -1).forEach((p) => cutGaps.add(p[p.length - 1]));
  const full = knives.length >= k - 1;
  const items: ReactNode[] = [];
  v.tiles.forEach((_, i) => {
    const piece = pieceOf[i];
    const free = piece >= 0 && v.taken[piece] === null;
    if (mode === 'cutFree') {
      const p = piles[i];
      items.push(
        <Tile
          key={`t${i}`}
          v={v}
          i={i}
          extra={cx('can', p >= 0 && 'piled')}
          style={p >= 0 ? ({ '--ring': PILE_COLORS[p] } as CSSProperties) : undefined}
          badge={p >= 0 ? PILE_NAMES[p] : undefined}
          label={`${tileAria(v.tiles[i])}${p >= 0 ? `, in pile ${PILE_NAMES[p]}` : ', tap to put it in the chosen pile'}`}
          onClick={() => onTile(i)}
        />,
      );
    } else {
      const can = mode === 'choose' && free;
      items.push(
        <Tile
          key={`t${i}`}
          v={v}
          i={i}
          extra={cx(piece >= 0 && !free && 'taken', can && 'can', pick !== null && piece === pick && 'picked')}
          style={ringOf(piece)}
          label={`${tileAria(v.tiles[i])}${whoText(piece)}`}
          onClick={can ? () => onPiece(piece) : undefined}
        />,
      );
    }
    if (i < v.tiles.length - 1) {
      const knife = mode === 'cutStrip' ? knives.includes(i) : cutGaps.has(i);
      const tap = mode === 'cutStrip' && (knife || !full);
      items.push(
        <button
          key={`g${i}`}
          className={cx('hs-gap', knife && 'knife', mode === 'cutStrip' && 'open', tap && 'can')}
          disabled={!tap}
          aria-label={knife ? `Knife between tiles ${i + 1} and ${i + 2}${mode === 'cutStrip' ? ', tap to lift it' : ''}` : `Gap between tiles ${i + 1} and ${i + 2}`}
          onClick={() => onGap(i)}
        >
          {knife && (
            <span className="hs-knife" aria-hidden>
              🔪
            </span>
          )}
        </button>,
      );
    }
  });
  return (
    <div className="hs-frame">
      <div className="hs-felt hs-strip" key={`s${v.round}`} data-n={v.tiles.length}>
        {items}
      </div>
    </div>
  );
}

/** every player's baskets of each good (the most of a good in gold) and spoiled tiles; 2v2: each team's pooled baskets and points */
export function HissaTally({ v, colorOf, initial }: { v: HissaView; colorOf: (id: string) => string; initial: (id: string) => string }) {
  if (v.teams && v.teamHave) return <TeamTally v={v} pool={v.teamHave} />;
  const tops = goodTops(v);
  return (
    <table className="hs-tally" aria-label="Baskets each player holds">
      <thead>
        <tr>
          <th />
          {HISSA_GOODS.map((g) => (
            <th key={g.id} aria-label={g.name}>
              {g.emoji}
            </th>
          ))}
          <th aria-label="Spoiled">🤢</th>
        </tr>
      </thead>
      <tbody>
        {v.seats.map((id) => {
          const h = v.have[id] ?? [0, 0, 0, 0, 0, 0];
          return (
            <tr key={id} className={cx(v.out.includes(id) && 'out')}>
              <th>
                <span className="hs-lead" style={{ '--pc': colorOf(id) } as CSSProperties} data-no-translate>
                  {initial(id)}
                </span>
              </th>
              {HISSA_GOODS.map((g, i) => (
                <td key={g.id} className={cx(h[i] > 0 && h[i] === tops[i] && 'top')}>
                  {h[i]}
                </td>
              ))}
              <td className={cx(h[5] > 0 && 'bad')}>{h[5] ? `−${2 * h[5]}` : '0'}</td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}

/** 2v2: the two teams' pooled baskets (they score, not the players), the most of a good in gold, each team's points last */
function TeamTally({ v, pool }: { v: HissaView; pool: [number[], number[]] }) {
  const tops = HISSA_GOODS.map((_, g) => Math.max(0, pool[0][g] ?? 0, pool[1][g] ?? 0));
  return (
    <table className="hs-tally hs-tally-teams" aria-label="Baskets each team holds">
      <thead>
        <tr>
          <th />
          {HISSA_GOODS.map((g) => (
            <th key={g.id} aria-label={g.name}>
              {g.emoji}
            </th>
          ))}
          <th aria-label="Spoiled">🤢</th>
          <th aria-label="Points">🏆</th>
        </tr>
      </thead>
      <tbody>
        {pool.map((h, t) => (
          <tr key={t} className={cx(v.teams![t].every((id) => v.out.includes(id)) && 'out')}>
            <th>
              <span className="hs-lead hs-tlead" style={{ '--pc': TEAM_COLORS[t] } as CSSProperties}>
                {TEAM_MARKS[t]}
              </span>
            </th>
            {HISSA_GOODS.map((g, i) => (
              <td key={g.id} className={cx(h[i] > 0 && h[i] === tops[i] && 'top')}>
                {h[i]}
              </td>
            ))}
            <td className={cx(h[5] > 0 && 'bad')}>{h[5] ? `−${2 * h[5]}` : '0'}</td>
            <td className="hs-tpts">{v.teamScores?.[t] ?? 0}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
