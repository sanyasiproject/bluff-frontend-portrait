// "See a sample cup": made-up players go through each cup style step by step (who plays whom, who goes on, the points table, the winner),
// and a 🎮 Points per game tab: how each game ranks its players and the cup points per place
import { useEffect, useState, type CSSProperties } from 'react';
import { cx } from '../lib/cards';
import type { CupPointsRule, GameKind } from '../types';
import type { CupStyle } from './create/presets';
import { GamePoints } from './GamePoints';
import { CupModal, useCupGames } from './kit';
import { SAMPLE_CUPS, SAMPLE_PLAYERS, type SampleBlock, type SampleGame } from './sampleCups';
import { Trophy } from './Trophy';
import '../styles/cups-sample.css';

const AUTO_MS = 4000;
const PLACE = ['1st', '2nd', '3rd', '4th'];
const COLORS = ['#f59e0b', '#38bdf8', '#f472b6', '#4ade80', '#a78bfa', '#fb7185', '#2dd4bf', '#facc15'];

/** a sample player's coloured face and name */
function Who({ name, dim }: { name: string; dim?: boolean }) {
  const color = COLORS[SAMPLE_PLAYERS.indexOf(name) % COLORS.length];
  return (
    <span className={cx('csx-who', dim && 'dim')} data-no-translate>
      <i className="csx-face" style={{ '--c': color } as CSSProperties} aria-hidden>
        {name[0]}
      </i>
      {name}
    </span>
  );
}

/** one game: its seats, then places with ✓ goes on / ✕ out once played */
function GameCard({ g }: { g: SampleGame }) {
  const rows = g.places ?? g.seats;
  const played = !!g.places;
  return (
    <li className={cx('csx-game', played && 'played')}>
      <b className="csx-game-label">{g.label}</b>
      <ol>
        {rows.map((name, i) => {
          const on = played && g.advance !== undefined && i < g.advance;
          const out = played && g.advance !== undefined && i >= g.advance;
          return (
            <li key={name} className={cx(on && 'on', out && 'out')}>
              <Who name={name} dim={out} />
              {played && <small className="csx-place">{g.draw ? 'Draw' : g.seats.length === 2 ? (i === 0 ? 'Won' : 'Lost') : PLACE[i]}</small>}
              {on && <span className="csx-mark on" aria-label="goes on">✓</span>}
              {out && <span className="csx-mark out" aria-label="out">✕</span>}
            </li>
          );
        })}
      </ol>
      {!played && rows.length === 2 && (
        <span className="csx-vs" aria-hidden>
          VS
        </span>
      )}
    </li>
  );
}

function Block({ b }: { b: SampleBlock }) {
  if (b.kind === 'games')
    return (
      <section className="csx-block">
        {b.title && <h4>{b.title}</h4>}
        <ul className="csx-games">
          {b.games.map((g) => (
            <GameCard key={g.label} g={g} />
          ))}
        </ul>
      </section>
    );
  if (b.kind === 'table')
    return (
      <section className="csx-block">
        <h4>{b.title}</h4>
        <table className="csx-table">
          <thead>
            <tr>
              <th>#</th>
              <th className="name">Player</th>
              <th>Played</th>
              <th>Points</th>
            </tr>
          </thead>
          <tbody>
            {b.rows.map((r, i) => (
              <tr key={r.name} className={cx(i < b.cut && 'on', i === b.cut - 1 && 'cut')}>
                <td>{i + 1}</td>
                <td className="name">
                  <Who name={r.name} />
                </td>
                <td>{r.played}</td>
                <td>
                  <b>{r.pts}</b>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {b.cut > 0 && <small className="csx-cut-note">{`✓ Top ${b.cut} go on`}</small>}
      </section>
    );
  return (
    <section className={cx('csx-block', 'csx-names', b.tone)}>
      <h4>{b.title}</h4>
      {b.tone === 'champ' && <Trophy look="gold" size={64} glow shine />}
      <ul>
        {b.names.map((n) => (
          <li key={n}>
            <Who name={n} dim={b.tone === 'out'} />
          </li>
        ))}
      </ul>
    </section>
  );
}

/** a style's sample, or the points per game */
export type SampleTab = CupStyle | 'games';

/** the sample cups in a popup: a tab per style, Back / Next and Auto play through its steps; the last tab is points per game (kinds: a cup's own games, else every listed game) */
export function SampleCup({ start = 'ko', onClose, kinds, rule }: { start?: SampleTab; onClose: () => void; kinds?: GameKind[]; rule?: CupPointsRule }) {
  const listed = useCupGames();
  const [style, setStyle] = useState<SampleTab>(start);
  const [step, setStep] = useState(0);
  const [auto, setAuto] = useState(false);
  const cup = SAMPLE_CUPS.find((c) => c.style === style) ?? SAMPLE_CUPS[0];
  const last = cup.steps.length - 1;
  const now = cup.steps[Math.min(step, last)];

  // auto play moves on every few seconds and stops at the winner
  useEffect(() => {
    if (!auto) return;
    if (step >= last) return setAuto(false);
    const t = window.setTimeout(() => setStep((s) => s + 1), AUTO_MS);
    return () => window.clearTimeout(t);
  }, [auto, step, last]);

  const pick = (s: SampleTab) => {
    setStyle(s);
    setStep(0);
    setAuto(false);
  };
  const play = () => {
    if (step >= last) setStep(0);
    setAuto((a) => !a || step >= last);
  };

  return (
    <CupModal onClose={onClose} wide>
      <div className="csx">
        <header className="csx-head">
          <h3>See a sample cup</h3>
          <p className="muted small">{style === 'games' ? 'How each game decides 1st, 2nd, 3rd… and the cup points for each place.' : 'Made-up players. Tap Next to see how they move through the cup.'}</p>
        </header>
        <div className="csx-tabs" role="tablist" aria-label="Cup style">
          {SAMPLE_CUPS.map((c) => (
            <button key={c.style} type="button" role="tab" aria-selected={c.style === style} className={cx('csx-tab', c.style === style && 'on')} onClick={() => pick(c.style)}>
              {c.name}
            </button>
          ))}
          <button type="button" role="tab" aria-selected={style === 'games'} className={cx('csx-tab', style === 'games' && 'on')} onClick={() => pick('games')}>
            🎮 Points per game
          </button>
        </div>
        {style === 'games' ? (
          <>
            <GamePoints kinds={kinds ?? listed.map((g) => g.kind)} rule={rule} />
            <footer className="csx-foot">
              <span />
              <button type="button" className="btn primary small" onClick={onClose}>
                Got it
              </button>
            </footer>
          </>
        ) : (
          <>
            <div className="csx-stage" key={`${style}:${step}`} aria-live="polite">
              <p className="csx-step-no">
                {`Step ${step + 1} of ${cup.steps.length}`} · <b>{now.title}</b>
              </p>
              <p className="csx-say">{now.say}</p>
              <div className="csx-blocks">
                {now.blocks.map((b, i) => (
                  <Block key={i} b={b} />
                ))}
              </div>
            </div>
            <footer className="csx-foot">
              <button type="button" className="btn ghost small" disabled={step === 0} onClick={() => (setAuto(false), setStep((s) => Math.max(0, s - 1)))}>
                ‹ Back
              </button>
              <span className="csx-dots" aria-hidden>
                {cup.steps.map((_, i) => (
                  <i key={i} className={cx(i === step && 'on', i < step && 'done')} />
                ))}
              </span>
              <button type="button" className="btn ghost small" onClick={play}>
                {auto ? '⏸ Pause' : step >= last ? '↺ Again' : '▶ Auto play'}
              </button>
              {step < last ? (
                <button type="button" className="btn primary small" onClick={() => (setAuto(false), setStep((s) => s + 1))}>
                  Next ›
                </button>
              ) : (
                <button type="button" className="btn primary small" onClick={onClose}>
                  Got it
                </button>
              )}
            </footer>
          </>
        )}
      </div>
    </CupModal>
  );
}
