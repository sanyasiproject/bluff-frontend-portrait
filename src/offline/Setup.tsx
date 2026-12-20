import { useState } from 'react';
import { cx } from '../lib/cards';
import { gameInfo, seatLimitOf } from '../types';
import { BackButton } from '../components/BackButton';
import { useBack } from '../lib/back';
import { defaultSetup } from './save';
import { SetupOptions } from './SetupOptions';
import { fitSeats, SetupSeats } from './SetupSeats';
import { OFFLINE_GAMES, type OfflineKind, type OfflineSetup } from './setupTypes';

// Offline setup: pick one of the 9 games, its settings, and 2–4 seats; then play on this phone

export function OfflineSetupScreen({ initial, resume, onStart, onResume, onBack }: { initial: OfflineSetup; resume: OfflineSetup | null; onStart: (s: OfflineSetup) => void; onResume: () => void; onBack: () => void }) {
  const [setup, setSetup] = useState(initial);
  useBack(onBack);
  const info = gameInfo(setup.game);
  // one phone seats at most 5 (seatLimitOf), even for games online rooms play with 8
  const most = seatLimitOf(setup.game, { offline: true });
  const people = setup.seats.filter((s) => s.bot === undefined);
  const names = people.map((s) => s.name.trim().toLowerCase());
  const dupes = names.some((n, i) => names.indexOf(n) !== i);
  const teamsOk = info.teams && setup.seats.length === 4;
  const problem = people.length === 0 ? 'Add at least one person' : dupes ? 'Give each person a different name' : null;

  const pickGame = (game: OfflineKind) => {
    if (game === setup.game) return;
    const fresh = defaultSetup(game);
    setSetup({ ...fresh, flipBoard: setup.flipBoard, seats: fitSeats(game, setup.seats) });
  };

  return (
    <main className="screen off-screen">
      <header className="off-head">
        <BackButton onClick={onBack} />
        <h2 className="grow">📴 Play offline</h2>
      </header>
      <p className="off-badge">One phone · no internet needed · no coins, XP or ratings</p>

      {resume && (
        <button type="button" className="panel rejoin off-resume" onClick={onResume}>
          <span className="grow">
            <b>{`▶️ Resume ${gameInfo(resume.game).emoji} ${gameInfo(resume.game).name}`}</b>
            <br />
            <span className="muted small" data-no-translate>
              {resume.seats.map((s) => s.name).join(', ')}
            </span>
          </span>
          <span aria-hidden>→</span>
        </button>
      )}

      <section className="panel">
        <h3 className="section-title">Game</h3>
        <div className="off-games" role="group" aria-label="Game">
          {OFFLINE_GAMES.map((k) => {
            const g = gameInfo(k);
            return (
              <button
                key={k}
                type="button"
                className={cx('off-game', k === setup.game && 'on')}
                style={{ background: `linear-gradient(135deg, ${g.colors[0]}, ${g.colors[1]})` }}
                aria-pressed={k === setup.game}
                onClick={() => pickGame(k)}
              >
                <span className="off-game-emoji" aria-hidden>
                  {g.emoji}
                </span>
                <span className="off-game-name">{g.name}</span>
              </button>
            );
          })}
        </div>
        <p className="muted small off-tagline">{info.tagline}</p>
      </section>

      <section className="panel">
        <h3 className="section-title">
          Players <span className="muted small">{info.minPlayers === most ? `${most}` : `${info.minPlayers}–${most}`}</span>
        </h3>
        <SetupSeats setup={setup} onChange={(seats) => setSetup({ ...setup, seats, teams: setup.teams && seats.length === 4 })} />
      </section>

      <section className="panel">
        <h3 className="section-title">Settings</h3>
        <SetupOptions setup={setup} onPick={(id, value) => setSetup({ ...setup, opts: { ...setup.opts, [id]: value } })} />
        {teamsOk && (
          <div className="setting-row stacked">
            <div className="grow">
              <b>👥 Teams</b>
              <span>2 vs 2: partners sit opposite (seats 1 & 3, 2 & 4)</span>
            </div>
            <div className="mini-seg" role="group" aria-label="Teams">
              <button type="button" className={cx(!setup.teams && 'on')} aria-pressed={!setup.teams} onClick={() => setSetup({ ...setup, teams: false })}>
                Off
              </button>
              <button type="button" className={cx(setup.teams && 'on')} aria-pressed={setup.teams} onClick={() => setSetup({ ...setup, teams: true })}>
                2 vs 2
              </button>
            </div>
          </div>
        )}
        {setup.game === 'chess' && (
          <div className="setting-row stacked">
            <div className="grow">
              <b>🔄 Turn the board</b>
              <span>Each person sees the board from their side</span>
            </div>
            <div className="mini-seg" role="group" aria-label="Turn the board">
              <button type="button" className={cx(!setup.flipBoard && 'on')} aria-pressed={!setup.flipBoard} onClick={() => setSetup({ ...setup, flipBoard: false })}>
                Off
              </button>
              <button type="button" className={cx(setup.flipBoard && 'on')} aria-pressed={setup.flipBoard} onClick={() => setSetup({ ...setup, flipBoard: true })}>
                On
              </button>
            </div>
          </div>
        )}
      </section>

      <div className="off-start">
        {problem && <p className="muted small off-problem">{problem}</p>}
        <button
          type="button"
          className="btn primary block shine"
          disabled={!!problem}
          onClick={() => onStart({ ...setup, teams: teamsOk && setup.teams, seats: setup.seats.map((s, i) => ({ ...s, name: s.name.trim() || `Player ${i + 1}` })) })}
        >
          {`${info.emoji} Start ${info.name}`}
        </button>
      </div>
    </main>
  );
}
