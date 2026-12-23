// A cup's prize on its own page: the pot in the lobby (it grows and shrinks as people come and go, and says what the next player adds),
// the slim bar while the cup is on, and what I won at the end
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { cx } from '../../lib/cards';
import { formatCoins } from '../../lib/coins';
import { confettiAt, reducedMotion } from '../../lib/motion';
import { CUP_FINISH_DAILY, CUP_FINISH_PRIZE, CUP_PRIZE_DAILY, CUPS, type CupView } from '../../types';
import { prizeSides } from '../engine';
import { sfx } from '../kit';
import { Coins, PrizeMedals } from './bits';
import { Coin, CoinPile } from './Coin';
import { biggerSize, cupPlayers, cupPrizes, firstPrize, nextPrize, pileLevel, prizeRange, topOf } from './money';
import { PrizeCalc } from './PrizeCalc';

/** the change of the prize since the last look, shown for a moment ("+11,000") */
function useChange(value: number): { by: number; key: number } | null {
  const last = useRef(value);
  const [change, setChange] = useState<{ by: number; key: number } | null>(null);
  useEffect(() => {
    const by = value - last.current;
    last.current = value;
    if (by === 0) return;
    setChange({ by, key: Date.now() });
    const t = window.setTimeout(() => setChange(null), 2200);
    return () => window.clearTimeout(t);
  }, [value]);
  return change;
}

/** one step per size of the cup, up to its limit: filled so far, the next one glowing */
function Steps({ sides, cup }: { sides: number; cup: CupView }) {
  const { min } = prizeRange(cup.settings.teams);
  const max = cup.settings.maxSides;
  if (max < min) return null;
  const top = firstPrize(max, cup.settings.teams);
  return (
    <span className="cpz-steps" aria-hidden>
      {Array.from({ length: max - min + 1 }, (_, i) => min + i).map((k) => (
        <i key={k} className={cx(k <= sides && 'in', k === Math.max(min, sides + 1) && 'next')} style={{ '--h': `${22 + 78 * (firstPrize(k, cup.settings.teams) / top)}%` } as CSSProperties} />
      ))}
    </span>
  );
}

/** the lobby's pot; onInvite: people in the cup can call the next one; onGrow: the host can raise a full cup's size */
export function PrizePot({ cup, onInvite, onGrow }: { cup: CupView; onInvite?: () => void; onGrow?: () => void }) {
  const [calc, setCalc] = useState(false);
  const box = useRef<HTMLElement>(null);
  const s = cup.settings;
  const people = cup.entrants.filter((e) => !e.left).length;
  const sides = Math.floor(people / (s.teams ? 2 : 1));
  const prizes = cupPrizes(sides, s.teams);
  const first = prizes[0] ?? 0;
  const next = nextPrize(people, s);
  const bigger = next ? null : biggerSize(s);
  const change = useChange(first);
  const grew = change && change.by > 0 ? change.key : 0;
  useEffect(() => {
    if (!grew) return;
    sfx.nudge();
    if (!reducedMotion()) confettiAt(box.current, { count: 24, spread: 0.8 });
  }, [grew]);
  return (
    <section ref={box} className={cx('cpz-pot', change && (change.by > 0 ? 'is-up' : 'is-down'), !first && 'is-empty')} aria-label="Prize pot">
      <span className="cpz-pot-glow" aria-hidden />
      <header className="cpz-pot-top">
        <CoinPile level={pileLevel(first)} size={84} className="cpz-pot-pile" />
        <span className="cpz-pot-main">
          <small className="cpz-pot-kicker">{first ? '1st prize right now' : '1st prize can reach'}</small>
          <span className="cpz-pot-sum" aria-live="polite">
            <Coins n={first || topOf(s)} size={26} count className="cpz-big" />
            {change && (
              <em key={change.key} className={cx('cpz-pop', change.by < 0 && 'down')} data-no-translate>
                {`${change.by > 0 ? '+' : '−'}${formatCoins(Math.abs(change.by))}`}
              </em>
            )}
          </span>
          <small className="cpz-pot-free">Free entry</small>
        </span>
        <button type="button" className="cpz-calc-btn" onClick={() => setCalc(true)}>
          <span aria-hidden>🧮</span>
          <b>All prizes</b>
        </button>
      </header>
      {first > 0 && <PrizeMedals prizes={prizes} teams={s.teams} />}
      {people > prizes.length * (s.teams ? 2 : 1) && first > 0 && <small className="cpz-finish">{`Everyone else who plays to the end: ${formatCoins(CUP_FINISH_PRIZE)}`}</small>}
      <div className="cpz-next">
        <Steps sides={sides} cup={cup} />
        <span className="cpz-next-text">
          {next ? (
            <>
              <b>{first ? (next.people === 1 ? '1 more player' : `${next.people} more players`) : next.people === 1 ? '1 more player opens the prize' : `${next.people} more players open the prize`}</b>
              <span className="cpz-next-sum">
                <Coins n={next.first} size={14} />
                {first > 0 && <em data-no-translate>{`+${formatCoins(next.more)}`}</em>}
              </span>
              {next.third && <small>and a 3rd prize opens</small>}
            </>
          ) : bigger ? (
            <>
              <b>{`${onGrow ? 'Full! Make room for' : 'Full! The host can make room for'} ${bigger} ${s.teams ? 'teams' : 'players'}`}</b>
              <span className="cpz-next-sum">
                <Coins n={firstPrize(bigger, s.teams)} size={14} />
              </span>
            </>
          ) : (
            <b>The biggest prize a cup can have!</b>
          )}
        </span>
        {next && onInvite && (
          <button type="button" className="btn primary small cpz-next-btn" onClick={onInvite}>
            Invite
          </button>
        )}
        {bigger && onGrow && (
          <button type="button" className="btn primary small cpz-next-btn" onClick={onGrow}>
            Raise
          </button>
        )}
      </div>
      {calc && <PrizeCalc teams={s.teams} sides={Math.max(sides, prizeRange(s.teams).min)} now={sides} onClose={() => setCalc(false)} />}
    </section>
  );
}

/** an open cup's prize counts people with 3 games: how many so far, and (until it closes) what the next one adds */
function openNote(cup: CupView, sides: number, closing: boolean): string {
  const { min, max } = prizeRange(false);
  if (sides < min) return `The prize opens when ${min} people have played ${CUPS.openMin} games each`;
  const who = `${sides} people have played ${CUPS.openMin} games`;
  const more = !closing && sides < Math.min(max, cup.settings.maxSides) ? firstPrize(sides + 1, false) - firstPrize(sides, false) : 0;
  return more > 0 ? `${who}. The next one adds ${formatCoins(more)} to 1st` : who;
}

/** while the cup is on: what the top three play for (fewer when people never turned up); closing: an open cup past its time */
export function PrizeBar({ cup, closing = false }: { cup: CupView; closing?: boolean }) {
  const [calc, setCalc] = useState(false);
  const teams = cup.settings.teams;
  const sides = prizeSides(cup);
  const prizes = cupPrizes(sides, teams);
  const open = cup.settings.format === 'open';
  const missing = open ? 0 : cupPlayers(cup.sides.length - sides, teams);
  // an open cup with no prize yet shows what it can reach
  const reach = open && prizes.length === 0;
  return (
    <section className="cpz-live" aria-label="Prizes">
      <button type="button" className="cpz-live-in" onClick={() => setCalc(true)}>
        {prizes.length > 0 ? (
          <PrizeMedals prizes={prizes} teams={teams} />
        ) : reach ? (
          <span className="cpz-live-reach">
            <small>1st prize can reach</small>
            <Coins n={topOf(cup.settings)} size={22} className="cpz-big" />
          </span>
        ) : (
          <span className="cpz-live-none">No coins: too few people played</span>
        )}
        <i className="cpz-live-go" aria-hidden>
          🧮
        </i>
      </button>
      {open && <small className="cpz-live-note">{openNote(cup, sides, closing)}</small>}
      {missing > 0 && prizes.length > 0 && <small className="cpz-live-note">{missing === 1 ? "1 player didn't play, so the prize is lower" : `${missing} players didn't play, so the prize is lower`}</small>}
      {calc && <PrizeCalc teams={teams} sides={Math.max(sides, prizeRange(teams).min)} now={sides} onClose={() => setCalc(false)} />}
    </section>
  );
}

/** coins on a finished cup's podium step (nothing for a cup from before prizes) */
export function PodiumCoins({ cup, place }: { cup: CupView; place: number }) {
  const at = cup.prizes?.filter((p) => p.place === place) ?? [];
  const won = at[0];
  if (!won) return null;
  return (
    <span className="cpz-podium">
      <Coins n={won.coins} size={13} />
      {at.length > 1 && <small>each</small>}
    </span>
  );
}

/** what I won, counting up; the day's limit says why nothing came */
export function MyPrize({ cup, meId }: { cup: CupView; meId: string | null }) {
  const mine = cup.prizes?.find((p) => p.id === meId);
  const [from, setFrom] = useState(0);
  const coins = mine?.coins ?? 0;
  useEffect(() => {
    const t = window.setTimeout(() => setFrom(coins), 500);
    return () => window.clearTimeout(t);
  }, [coins]);
  if (!mine || mine.state === 'gone') return null;
  const finish = mine.place === 0;
  if (mine.state === 'limit')
    return (
      <div className="cpz-mine is-limit">
        <Coin size={22} />
        <span>
          <b>{finish ? `You already got ${CUP_FINISH_DAILY} finish prizes today` : `You've already won ${CUP_PRIZE_DAILY} cup prizes today`}</b>
          <small>Come back tomorrow to win more coins</small>
        </span>
      </div>
    );
  return (
    <div className="cpz-mine" role="status">
      <CoinPile level={pileLevel(mine.coins)} size={58} />
      <span>
        <small>{finish ? 'For playing to the end' : 'You won'}</small>
        <Coins n={from} size={24} count plus className="cpz-big" />
        <small>{mine.state === 'due' ? 'Your coins are on the way' : 'Added to your coins'}</small>
      </span>
    </div>
  );
}
