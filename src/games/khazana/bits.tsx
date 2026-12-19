// Khazana's panel bits shared by both apps: jeep and mark icons, the secret tip card, the legend, a cell's card and the tips list
import type { CSSProperties, ReactNode } from 'react';
import { cx } from '../../lib/cards';
import type { KhazanaView } from '../../types';
import { cellWords, optionsOf, type Allows, type KhazanaMapData } from './hex';
import { Cube, Disc, Jeep } from './pieces';

/** a small jeep in a player's colour */
export function JeepIcon({ color, size = 26 }: { color: string; size?: number }) {
  return (
    <svg className="kz-icon" width={size} height={Math.round(size * 0.74)} viewBox="-15.5 -13 31 23" aria-hidden>
      <Jeep color={color} />
    </svg>
  );
}

/** a yes disc or a no cube */
export function MarkIcon({ kind, color, size = 16 }: { kind: 'yes' | 'no'; color: string; size?: number }) {
  return (
    <svg className="kz-icon" width={size} height={size} viewBox="-7 -7 14 14" aria-hidden>
      {kind === 'yes' ? <Disc color={color} /> : <Cube color={color} />}
    </svg>
  );
}

/** my secret tip in a truck-art striped frame, with the helper's count under it */
export function TipCard({ tip, count, watching, children }: { tip: string | null; count: number | null; watching: boolean; children?: ReactNode }) {
  return (
    <div className="kz-tip">
      <div className="kz-tip-in">
        <small>{watching ? '👀 Watching' : '🤫 Your secret tip'}</small>
        <b>{tip ?? 'Tips stay secret till the end'}</b>
        {count !== null ? (
          <span className="kz-count">
            <em>{count}</em>
            <span>{count === 1 ? 'cell still possible' : 'cells still possible'}</span>
          </span>
        ) : (
          !watching && <span className="kz-count off">Only you know this</span>
        )}
        {children}
      </div>
    </div>
  );
}

/** disc = yes, cube = no, and the tips sheet's button */
export function Legend({ color, onTips }: { color: string; onTips: () => void }) {
  return (
    <div className="kz-legend">
      <span>
        <MarkIcon kind="yes" color={color} />
        <span>Yes</span>
      </span>
      <span>
        <MarkIcon kind="no" color={color} />
        <span>No</span>
      </span>
      <button type="button" className="kz-tips-btn" onClick={onTips}>
        📜 All tips
      </button>
    </div>
  );
}

/** the picked cell: where it is, every mark on it, and a short note */
export function CellCard({ map, cell, marks, colorOf, nameOf, note, tone }: { map: KhazanaMapData; cell: number; marks: KhazanaView['marks']; colorOf: (id: string) => string; nameOf: (id: string) => string; note?: ReactNode; tone?: 'good' | 'bad' | '' }) {
  const here = marks.filter((k) => k.cell === cell);
  return (
    <div className={cx('kz-cell', tone)}>
      <b className="kz-cell-name">{cellWords(map, cell)}</b>
      {here.length > 0 && (
        <span className="kz-cell-marks">
          {here.map((k) => (
            <span key={k.playerId} className="kz-cell-mark" title={`${nameOf(k.playerId)}: ${k.kind}`}>
              <MarkIcon kind={k.kind} color={colorOf(k.playerId)} size={14} />
            </span>
          ))}
        </span>
      )}
      {note && <small className="kz-cell-note">{note}</small>}
    </div>
  );
}

/** every tip this map can deal; dots show which rivals could still hold each one, worked out from their marks */
export function TipsList({ v, allows, me, colorOf, nameOf }: { v: KhazanaView; allows: Allows; me: string | null; colorOf: (id: string) => string; nameOf: (id: string) => string }) {
  const rivals = v.seats.filter((id) => id !== me);
  const opts = new Map(rivals.map((id) => [id, new Set(optionsOf(v, allows, id))]));
  const mine = v.myTip?.id ?? null;
  return (
    <div className="kz-tips-list">
      <div className="kz-tips-rivals">
        {rivals.map((id) => {
          const n = opts.get(id)?.size ?? 0;
          return (
            <span key={id} className="kz-tips-rival" style={{ '--pc': colorOf(id) } as CSSProperties}>
              <JeepIcon color={colorOf(id)} size={22} />
              <b data-no-translate>{nameOf(id)}</b>
              <small>{v.tips?.[id] ? 'tip shown' : n === 1 ? '1 tip fits' : `${n} tips fit`}</small>
            </span>
          );
        })}
      </div>
      <ul>
        {v.tipPool.map((t) => {
          const holders = rivals.filter((id) => opts.get(id)?.has(t.id));
          const isMine = t.id === mine;
          const dead = !isMine && holders.length === 0;
          return (
            <li key={t.id} className={cx('kz-tipline', isMine && 'mine', dead && 'dead')}>
              <span className="kz-tipline-text">{t.text}</span>
              <span className="kz-tipline-who">
                {isMine ? (
                  <em>You</em>
                ) : (
                  holders.map((id) => <i key={id} className="kz-dot" style={{ background: colorOf(id) }} title={nameOf(id)} />)
                )}
              </span>
            </li>
          );
        })}
      </ul>
      <p className="kz-tips-note">A coloured dot: that rival could still hold the tip. Each yes or no they give rules tips out.</p>
    </div>
  );
}
