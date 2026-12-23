// The prize calculator: pick how many play (slider, − + or a bar) and see what the top three win; the bars show how fast it climbs
import { useState, type CSSProperties } from 'react';
import { cx } from '../../lib/cards';
import { compactCoins, formatCoins } from '../../lib/coins';
import { CUP_FINISH_DAILY, CUP_FINISH_PRIZE, CUP_PRIZE_DAILY, CUP_PRIZE_MIN } from '../../types';
import { Seg, Stepper } from '../bits';
import { CupModal } from '../kit';
import { Coins, PrizeMedals } from './bits';
import { CoinPile } from './Coin';
import { cupPrizes, firstPrize, pileLevel, prizeRange, TOP_PRIZE } from './money';

const RULES = [
  'Free entry: coins are only added, never taken',
  `Everyone else who plays to the end gets ${formatCoins(CUP_FINISH_PRIZE)} coins, up to ${CUP_FINISH_DAILY} times a day`,
  'Players count once they finish a game. No-shows lower the prize',
  'Players who share a place split its prize. Partners split theirs',
  `You can win ${CUP_PRIZE_DAILY} cup prizes a day`,
  'A cup that ends early gives no coins',
];

export function PrizeCalc({ teams: startTeams = false, sides, now, onClose }: {
  teams?: boolean;
  /** sides picked at first */
  sides?: number;
  /** sides in this cup right now, marked on the bars */
  now?: number;
  onClose: () => void;
}) {
  const [teams, setTeams] = useState(startTeams);
  const [picked, setPicked] = useState(sides ?? 8);
  const { min, max } = prizeRange(teams);
  const n = Math.min(max, Math.max(min, picked));
  const prizes = cupPrizes(n, teams);
  const more = n < max ? firstPrize(n + 1, teams) - prizes[0] : 0;
  const noun = teams ? 'teams' : 'players';
  const switchTo = (t: boolean) => {
    setTeams(t);
    setPicked(t ? Math.ceil(n / 2) : n * 2);
  };
  return (
    <CupModal onClose={onClose} wide>
      <div className="cpz-calc">
        <header className="cpz-calc-head">
          <h3>Prize calculator</h3>
          <button type="button" className="cup-x" aria-label="Close" onClick={onClose}>
            ✕
          </button>
        </header>
        <div className="cpz-calc-body">
          <section className="cpz-calc-pick">
            <Seg
              label="Who plays"
              size="sm"
              value={teams}
              onChange={switchTo}
              options={[
                { value: false, label: 'Solo', icon: '👤' },
                { value: true, label: 'Teams of 2', icon: '👥' },
              ]}
            />
            <Stepper value={n} min={min} max={max} onChange={setPicked} label={teams ? 'Teams' : 'Players'} format={(v) => `${v} ${noun}`} />
            <input className="cpz-range" type="range" min={min} max={max} value={n} aria-label={teams ? 'Teams' : 'Players'} onChange={(e) => setPicked(Number(e.target.value))} style={{ '--at': `${((n - min) / (max - min)) * 100}%` } as CSSProperties} />
            <div className="cpz-calc-sum">
              <CoinPile level={pileLevel(prizes[0])} size={78} />
              <span>
                <small>1st place wins</small>
                <Coins n={prizes[0]} size={24} count className="cpz-big" />
              </span>
            </div>
          </section>
          <section className="cpz-calc-show">
            <PrizeMedals prizes={prizes} teams={teams} />
            <div className="cpz-bars" role="group" aria-label={teams ? '1st prize by number of teams' : '1st prize by number of players'}>
              {Array.from({ length: max - min + 1 }, (_, i) => min + i).map((k) => {
                const first = firstPrize(k, teams);
                return (
                  <button
                    key={k}
                    type="button"
                    className={cx('cpz-bar', k === n && 'on', k < n && 'under', k === now && 'now')}
                    aria-pressed={k === n}
                    aria-label={`${k} ${noun}: ${formatCoins(first)}`}
                    style={{ '--h': `${Math.max(7, (first / TOP_PRIZE) * 100)}%` } as CSSProperties}
                    onClick={() => setPicked(k)}
                  >
                    <i aria-hidden>{k === n && <em data-no-translate>{compactCoins(first)}</em>}</i>
                    <small>{k}</small>
                  </button>
                );
              })}
            </div>
            <p className="cpz-calc-next">{more > 0 ? (teams ? `One more team adds ${formatCoins(more)} to 1st` : `One more player adds ${formatCoins(more)} to 1st`) : 'The biggest cup, the biggest prize!'}</p>
          </section>
        </div>
        <ul className="cpz-rules" aria-label="Good to know">
          {RULES.map((r) => (
            <li key={r}>{r}</li>
          ))}
          <li>{`At least ${CUP_PRIZE_MIN} people must play`}</li>
        </ul>
      </div>
    </CupModal>
  );
}
