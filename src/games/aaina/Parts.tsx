// Aaina Mahal's small parts: the spare tray (round, spare tile, flip, the push worked out, push), a lantern chip, the player chips and the end recap
import type { CSSProperties, ReactNode, Ref } from 'react';
import { YouAreBanner, colorName } from '../../components/PlayerColor';
import { cx } from '../../lib/cards';
import type { AainaTile, AainaView, RoomView } from '../../types';
import type { ChatBubble } from '../../useBluff';
import { PartySeat, type PartyTable } from '../dots/party';
import { AainaBoard, type AainaLamp, type AainaRayDraw } from './Board';
import { TileArt } from './Art';
import { lineName, tileName, type AainaPlan } from './geom';

export interface GainLine {
  key: string;
  text: string;
  color: string;
  none?: boolean;
}

/** "Round 4 of 8" with a pip per round */
export function RoundMeter({ round, rounds }: { round: number; rounds: number }) {
  return (
    <div className="aa-round">
      <b>{`Round ${round} of ${rounds}`}</b>
      <span className="aa-pips" aria-hidden>
        {Array.from({ length: rounds }, (_, i) => (
          <i key={i} className={cx(i < round - 1 && 'done', i === round - 1 && 'now')} />
        ))}
      </span>
    </div>
  );
}

interface TrayProps {
  round: number;
  rounds: number;
  /** the spare as it would go in (turned or not) */
  tile: AainaTile;
  /** my turn: flip and push are mine */
  mine: boolean;
  busy: boolean;
  /** the line under the tile when it isn't my turn */
  waiting: string;
  plan: AainaPlan | null;
  gains: GainLine[];
  onFlip?: () => void;
  onPush?: () => void;
  tileRef?: Ref<HTMLDivElement>;
  /** the tile is still flying here */
  landing?: boolean;
  /** the last push in words */
  lastLine?: string;
  className?: string;
  children?: ReactNode;
}

/** the spare tray: round, the spare tile, Flip, what a picked push would do, and Push */
export function SpareTray({ round, rounds, tile, mine, busy, waiting, plan, gains, onFlip, onPush, tileRef, landing, lastLine, className, children }: TrayProps) {
  return (
    <div className={cx('aa-tray', mine && 'mine', className)}>
      <RoundMeter round={round} rounds={rounds} />
      <div className="aa-spare">
        <div ref={tileRef} className={cx('aa-spare-tile', landing ? 'landing' : 'landed')}>
          <TileArt tile={tile} />
        </div>
        <span className="aa-spare-text">
          <b>Spare tile</b>
          <small>{tileName(tile)}</small>
        </span>
        {mine && (
          <button className="btn aa-flip" disabled={tile === 0 || busy} onClick={onFlip} aria-label={tile === 0 ? "A plain tile can't flip" : 'Flip the mirror'}>
            <span aria-hidden>🔄</span>
            <span>{tile === 0 ? 'No flip' : 'Flip'}</span>
          </button>
        )}
      </div>
      <div className={cx('aa-plan', plan && 'on')} role="status">
        {mine ? (
          plan ? (
            <>
              <b>{`If you push ${lineName(plan.at)}`}</b>
              {gains.map((g) => (
                <span key={g.key} className={cx('aa-gain', g.none && 'none')} style={{ '--gc': g.color } as CSSProperties}>
                  {g.text}
                </span>
              ))}
            </>
          ) : (
            <span className="aa-hint">Tap a gold arrow to try a push</span>
          )
        ) : (
          <>
            {waiting && <span className="aa-hint">{waiting}</span>}
            {lastLine && <span className="aa-last">{lastLine}</span>}
          </>
        )}
      </div>
      {mine && (
        <button className="btn primary aa-push shine" disabled={!plan || busy} onClick={onPush}>
          {busy ? 'Pushing…' : plan ? `Push ${lineName(plan.at)}` : 'Pick an arrow'}
        </button>
      )}
      {children}
    </div>
  );
}

/** a player's lantern as a tiny icon for chips and cards */
export function LampChip({ color, dim }: { color: string; dim?: boolean }) {
  return (
    <svg className={cx('aa-lamp-chip', dim && 'dim')} viewBox="-6 -6.5 12 12" aria-hidden>
      <circle r="5.4" fill={color} opacity="0.28" />
      <path d="M-3.7 0.6Q0 5.2 3.7 0.6Z" fill="#e6b84a" stroke="#5a3c0c" strokeWidth="0.35" />
      <path d="M0 -4.6C1.7 -2.5 1.6 -0.8 0 0C-1.6 -0.8 -1.7 -2.5 0 -4.6Z" fill={color} stroke="#fff" strokeWidth="0.45" />
    </svg>
  );
}

/** the palace as it ended, beside the game in numbers */
export function AainaRecap({ av, lamps, rays }: { av: AainaView; lamps: AainaLamp[]; rays: AainaRayDraw[] }) {
  const total = Object.values(av.scores).reduce((a, b) => a + b, 0);
  return (
    <div className="aa-recap">
      <div className="aa-recap-map" aria-hidden>
        <AainaBoard mini tiles={av.tiles} lamps={lamps} murals={av.murals} rays={rays} />
      </div>
      <ul className="aa-recap-stats">
        <li>
          <b>{av.moves}</b>
          <small>pushes</small>
        </li>
        <li>
          <b>{av.rounds}</b>
          <small>rounds</small>
        </li>
        <li>
          <b>{total}</b>
          <small>points lit</small>
        </li>
      </ul>
    </div>
  );
}

/** every player's chip above the board in seat order; a player who left stays as a dim chip with their points */
export function AainaChips({ t, view, bubbles, order, colorOf, turnId, turnEndsAt, out, tag }: {
  t: PartyTable;
  view: RoomView;
  bubbles: ChatBubble[];
  order: string[];
  colorOf: (id: string) => string;
  turnId: string | null;
  turnEndsAt: number | null;
  out: (id: string) => boolean;
  tag: (id: string) => ReactNode;
}) {
  const ids = order.slice(0, 4);
  const all = [...view.players, ...view.leftPlayers];
  const mine = view.players.some((p) => p.id === view.meId) ? colorOf(view.meId) : null;
  return (
    <div className="pg-chips" data-n={ids.length}>
      {mine && <YouAreBanner color={mine} name={colorName(mine)} icon={<LampChip color={mine} />} playing={t.playing} />}
      {ids.map((id) =>
        view.players.some((p) => p.id === id) ? (
          <PartySeat
            key={id}
            t={t}
            view={view}
            bubbles={bubbles}
            id={id}
            color={colorOf(id)}
            turn={id === turnId && t.playing}
            turnEndsAt={turnEndsAt}
            extra={cx('pg-chip', id === view.meId && 'pg-me', out(id) && 'aa-out')}
            tag={tag(id)}
            icon={<LampChip color={colorOf(id)} />}
          />
        ) : (
          <div key={id} className="seat pg-seat pg-chip aa-gone" style={{ '--pc': colorOf(id) } as CSSProperties}>
            <span className="avatar aa-gone-av" aria-hidden>
              👋
            </span>
            <span className="seat-name" data-no-translate>
              {all.find((p) => p.id === id)?.name ?? '?'}
            </span>
            <span className="ld-chip-stats pg-chip-stats">{tag(id)}</span>
          </div>
        ),
      )}
    </div>
  );
}
