// My ready match as a ticket: a game-art stub (a slot-machine spin for surprise games), VS faces, the join clock and one big ▶ Play
import { useEffect, useState, type CSSProperties } from 'react';
import { GameArt } from '../../art/GameArt';
import { cx } from '../../lib/cards';
import { reducedMotion } from '../../lib/motion';
import { gameInfo, type CupMatchView, type CupView, type GameKind } from '../../types';
import { Countdown, SideAvatars, sideLabel } from '../bits';
import { prizeSides } from '../engine';
import { potOf, prizesWith } from '../entry/amounts';
import { prefetchGame } from '../kit';
import { Coins } from '../prize/bits';
import type { CupsSource } from '../source';
import { gameOf, markSeen, matchName, namesText, othersIn, seriesText, wasSeen, type MeInCup } from './util';

/** the game's picture; a surprise game spins through the cup's games first (once per phone) */
function SlotArt({ cup, m }: { cup: CupView; m: CupMatchView }) {
  const game = gameOf(m);
  const key = `spin:${cup.id}:${m.id}`;
  const [spin] = useState(() => cup.settings.games.mode === 'surprise' && !!game && !wasSeen(key) && !reducedMotion());
  useEffect(() => {
    if (spin) markSeen(key);
  }, [spin, key]);
  if (!game) return <GameArt kind="surprise" emoji="🎲" colors={['#8b5cff', '#ff4fa3']} />;
  if (!spin) return <GameArt kind={gameInfo(game).kind} />;
  const kinds = [...new Set(cup.settings.games.list.map((g) => g.game))].filter((k) => k !== game);
  const reel: GameKind[] = [...kinds, ...kinds, ...kinds].slice(0, 7);
  reel.push(game);
  const to = (-100 * (reel.length - 1)) / reel.length;
  return (
    <span className="cup-slot" aria-hidden>
      <span className="cup-slot-reel" style={{ '--to': `${to}%` } as CSSProperties}>
        {reel.map((k, i) => (
          <span key={i} className="cup-slot-cell">
            <GameArt kind={gameInfo(k).kind} />
          </span>
        ))}
      </span>
    </span>
  );
}

export function Ticket({ cup, m, mine, source, offline }: { cup: CupView; m: CupMatchView; mine: MeInCup; source: CupsSource; offline?: boolean }) {
  const [busy, setBusy] = useState(false);
  const game = gameOf(m);
  useEffect(() => prefetchGame(game), [game]);
  const others = othersIn(cup, m, mine.side);
  const score = mine.side ? seriesText(m, [mine.side, ...others]) : null;
  const series = m.bestOf > 1 ? (m.games.length ? `Game ${m.games.length + 1} of ${m.bestOf} · ${score}` : `Best of ${m.bestOf}`) : null;
  // the final says what it's worth
  const stake = m.phase === 'final' && m.label !== 'Third place' ? (prizesWith(prizeSides(cup), cup.settings.teams, potOf(cup))[0] ?? 0) : 0;
  const play = async () => {
    setBusy(true);
    const ok = await source.play(cup.id, m.id);
    if (!ok) setBusy(false);
  };
  return (
    <section className="cup-ticket" aria-label={`Your ${matchName(m)} is ready`}>
      <div className="cup-ticket-in">
        <div className="cup-ticket-stub">
          <span className="cup-ticket-art">
            <SlotArt cup={cup} m={m} />
          </span>
          <b className="cup-ticket-game">{game ? gameInfo(game).name : 'Surprise'}</b>
        </div>
        <div className="cup-ticket-main">
          <header className="cup-ticket-head">
            <span className="cup-ticket-kicker">
              <i aria-hidden>🎟️</i>
              <span className="cup-ticket-your">Your</span>
              <span>{matchName(m)}</span>
            </span>
            {m.deadline ? <Countdown to={m.deadline} from={m.readyAt} ring size={44} className="cup-ticket-ring" /> : <span className="cup-ticket-free">No rush</span>}
          </header>
          <div className={cx('cup-ticket-vs', others.length > 1 && 'many')}>
            <span className="cup-ticket-face is-me">
              <SideAvatars cup={cup} side={mine.side} size="lg" />
              <b>You</b>
            </span>
            <i className="cup-ticket-vsmark" aria-hidden>
              VS
            </i>
            <span className="cup-ticket-face is-them">
              <span className="cup-ticket-stack">
                {others.slice(0, 3).map((s) => (
                  <SideAvatars key={s} cup={cup} side={s} size={others.length > 1 ? 'md' : 'lg'} />
                ))}
              </span>
              <b data-no-translate>{others.length > 2 ? `${sideLabel(cup, others[0])} +${others.length - 1}` : namesText(others.map((s) => sideLabel(cup, s)))}</b>
            </span>
          </div>
          {stake > 0 && (
            <span className="cpz-stake">
              <small>Winner takes</small>
              <Coins n={stake} size={16} />
            </span>
          )}
          {series && <small className="cup-ticket-series">{series}</small>}
          <button type="button" className="btn primary block shine cup-ticket-play" disabled={busy || offline || !!m.hold} onClick={() => void play()}>
            {busy ? 'Opening table…' : '▶ Play'}
          </button>
        </div>
      </div>
    </section>
  );
}
