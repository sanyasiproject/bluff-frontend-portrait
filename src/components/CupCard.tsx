// Knockout cup screens (the same file in both apps): the lobby card, the host's setup sheet,
// the bracket everyone sees, and the cup tab over any game
import { useEffect, useRef, useState } from 'react';
import { cx } from '../lib/cards';
import { Avatar } from './Avatar';
import { Backdrop } from './Overlays';
import { CUP, CUP_TEXT, cupFeeds, cupGameNumbers, cupRoundName, cupShape, cupSizes, gameInfo, type CupGroupView, type CupView, type RoomView } from '../types';
import '../styles/cup.css';

export interface CupStartOpts {
  size: number;
  order: string[] | null;
}

/** avatar by member id, for everyone still in the room */
type Faces = Record<string, string | null>;
/** setup, lobby, a game on, or its game-over screen */
type Stage = 'setup' | RoomView['phase'];
type Edit = { picked: string | null; onTap: (id: string) => void };

const facesOf = (view: RoomView): Faces => Object.fromEntries([...view.players, ...view.watchers].map((p) => [p.id, p.avatar ?? null]));
const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

/** what the bracket needs to say where everyone goes: game numbers, and which game feeds each seat */
function mapOf(rounds: CupGroupView[][]) {
  const numbers = cupGameNumbers(rounds);
  const feeds = rounds.map((_, r) => cupFeeds(rounds, r));
  /** the game whose winner takes this seat; null for round 1 or a round 1 free pass */
  const sourceOf = (r: number, g: number, s: number): number | null => {
    if (r === 0) return null;
    const i = feeds[r - 1].findIndex((f) => f && f[0] === g && f[1] === s);
    if (i < 0) return null;
    return numbers[r - 1][i] ?? sourceOf(r - 1, i, 0);
  };
  /** the game this game's winner plays next; null: the winner takes the cup */
  const destOf = (r: number, g: number): number | null => {
    const f = feeds[r]?.[g];
    if (!f) return null;
    return numbers[r + 1][f[0]] ?? destOf(r + 1, f[0]);
  };
  const real = rounds.flat().filter((g) => g.ids.length > 1);
  return { numbers, sourceOf, destOf, total: real.length, played: real.filter((g) => g.winner !== null).length };
}

/** played and total games, for the cup button: "3/7" */
export function cupProgress(cup: CupView): string {
  const m = mapOf(cup.rounds);
  return `${m.played}/${m.total}`;
}

/* ---------- lobby ---------- */

/** lobby: the cup while it's on; for the host with no cup, a card that opens the setup. Null for older servers */
export function CupCard({ view, isHost, onStart, onEnd }: { view: RoomView; isHost: boolean; onStart: (opts: CupStartOpts) => void; onEnd: () => void }) {
  const [setup, setSetup] = useState(false);
  if (view.cup === undefined || view.phase !== 'lobby') return null;
  if (!view.cup) {
    if (!isHost) return null;
    return (
      <section className="panel cup-card cup-pitch">
        <div className="cup-pitch-row">
          <span className="cup-pitch-icon" aria-hidden>
            🏆
          </span>
          <div className="grow">
            <h2 className="section-title">Knockout cup</h2>
            <p className="muted small">A mini tournament for 3 to 8 people. Winners go on until one champion is left.</p>
          </div>
        </div>
        <button type="button" className="btn primary block" onClick={() => setSetup(true)}>
          Set up a cup
        </button>
        {setup && <CupSetup view={view} onStart={onStart} onClose={() => setSetup(false)} />}
      </section>
    );
  }
  return (
    <section className="panel cup-card">
      <CupBoard view={view} cup={view.cup} onEnd={isHost ? onEnd : undefined} />
    </section>
  );
}

/** a sheet with the cup (or, for the host with no cup yet, its setup): the landscape lobby's Cup button */
export function CupSheet({ view, isHost, onStart, onEnd, onClose }: { view: RoomView; isHost: boolean; onStart: (opts: CupStartOpts) => void; onEnd: () => void; onClose: () => void }) {
  if (!view.cup) return isHost ? <CupSetup view={view} onStart={onStart} onClose={onClose} /> : null;
  return (
    <Backdrop onClose={onClose}>
      <CupBoard view={view} cup={view.cup} onEnd={isHost && view.phase === 'lobby' ? onEnd : undefined} />
      <button type="button" className="btn ghost block" onClick={onClose}>
        Close
      </button>
    </Backdrop>
  );
}

/** over any game: a tab on the screen's edge that opens the bracket for everyone */
export function CupTab({ view }: { view: RoomView }) {
  const [open, setOpen] = useState(false);
  const cup = view.cup;
  if (!cup || view.phase === 'lobby') return null;
  const over = view.phase === 'over';
  return (
    <>
      {!open && (
        <button type="button" className={cx('cup-tab', over && 'fresh')} aria-label="Knockout cup: see the bracket" onClick={() => setOpen(true)}>
          <span aria-hidden>🏆</span>
          <b>{over ? 'See the cup' : cupProgress(cup)}</b>
        </button>
      )}
      {open && (
        <Backdrop onClose={() => setOpen(false)}>
          <CupBoard view={view} cup={cup} />
          <button type="button" className="btn ghost block" onClick={() => setOpen(false)}>
            Back to the game
          </button>
        </Backdrop>
      )}
    </>
  );
}

/* ---------- the board everyone sees ---------- */

function CupBoard({ view, cup, onEnd }: { view: RoomView; cup: CupView; onEnd?: () => void }) {
  const [rules, setRules] = useState(false);
  const [sure, setSure] = useState(false);
  const faces = facesOf(view);
  return (
    <div className="cup-board">
      <div className="cup-head">
        <h2 className="section-title grow">🏆 Knockout cup</h2>
        <button type="button" className="link-btn" aria-expanded={rules} onClick={() => setRules((r) => !r)}>
          {rules ? 'Hide' : 'How it works'}
        </button>
      </div>
      {rules && <CupRules />}
      <p className="cup-facts">{`${plural(Object.keys(cup.names).length, 'player', 'players')} · ${gameInfo(cup.game).name} · ${cup.size === 2 ? '1 vs 1' : `games of ${cup.size}`} · ${cup.picked ? 'groups made by the host' : 'names drawn at random'}`}</p>
      <CupStatus cup={cup} meId={view.meId} faces={faces} stage={view.phase} />
      <CupBracket cup={cup} meId={view.meId} faces={faces} stage={view.phase} />
      {onEnd &&
        (sure ? (
          <div className="cup-sure">
            <span className="grow">{cup.championId ? 'Close the cup for everyone?' : 'End the cup for everyone?'}</span>
            <button type="button" className="btn small ghost" onClick={() => setSure(false)}>
              No
            </button>
            <button type="button" className="btn small danger" onClick={onEnd}>
              Yes
            </button>
          </div>
        ) : (
          <button type="button" className="btn small ghost cup-end" onClick={() => setSure(true)}>
            {cup.championId ? 'Close cup' : 'End cup'}
          </button>
        ))}
    </div>
  );
}

function CupRules() {
  return (
    <ul className="cup-rules">
      <li>Everyone not watching plays. 1st place in each game goes on, the rest are out.</li>
      <li>When the numbers don't divide, some games are smaller, and a player left alone gets a free pass.</li>
      <li>Leaving means you're out. A draw or a stopped game is played again.</li>
      <li>The last one left wins the cup.</li>
    </ul>
  );
}

/** where I stand, in one line */
function meLine(cup: CupView, meId: string, stage: Stage, numbers: (number | null)[][]): { tone: string; text: string } {
  if (cup.championId === meId) return { tone: 'champ', text: '🏆 You won the cup!' };
  if (!(meId in cup.names)) return { tone: 'watch', text: "👀 You're watching the cup" };
  for (let r = 0; r < cup.rounds.length; r++) {
    for (let i = 0; i < cup.rounds[r].length; i++) {
      const g = cup.rounds[r][i];
      if (g.ids.includes(meId) && g.winner && g.winner !== meId) return { tone: 'out', text: `❌ You're out. ${cup.names[g.winner]} won Game ${numbers[r][i]}` };
    }
  }
  const now = cup.current && cup.rounds[cup.current.round][cup.current.group];
  if (now?.ids.includes(meId)) return { tone: 'play', text: stage === 'playing' ? "🎮 You're playing this game. Good luck!" : '🎮 You play this game. Get ready!' };
  for (let r = 0; r < cup.rounds.length; r++) {
    const i = cup.rounds[r].findIndex((g) => g.winner === null && g.ids.includes(meId) && g.ids.length > 1);
    if (i >= 0) return { tone: 'wait', text: `⏳ You're through! Your next game: Game ${numbers[r][i]} (${cupRoundName(r, cup.rounds.length)})` };
  }
  return { tone: 'wait', text: "⏳ You're through! Wait for your game" };
}

/** the game on now (or next), its players' faces, my place in the cup, and how far the cup has come */
function CupStatus({ cup, meId, faces, stage }: { cup: CupView; meId: string; faces: Faces; stage: Stage }) {
  const m = mapOf(cup.rounds);
  const me = meLine(cup, meId, stage, m.numbers);
  const champ = cup.championId;
  const at = cup.current;
  const now = at && cup.rounds[at.round][at.group];
  return (
    <div className="cup-status">
      {champ ? (
        <div className="cup-champ">
          <Avatar name={cup.names[champ]} avatar={faces[champ] ?? null} size="lg" member={champ} />
          <span className="cup-champ-text">{CUP_TEXT.champion(champ === meId ? `${cup.names[champ]} (you)` : cup.names[champ])}</span>
        </div>
      ) : (
        at &&
        now && (
          <div className={cx('cup-now', stage === 'playing' && 'live')}>
            <span className="cup-now-label">{`${stage === 'playing' ? 'Now playing' : 'Up next'} · ${cupRoundName(at.round, cup.rounds.length)} · Game ${m.numbers[at.round][at.group]}`}</span>
            <div className="cup-now-faces">
              {now.ids.map((id, i) =>
                id ? (
                  <span key={id} className="cup-now-player">
                    {i > 0 && <i className="cup-now-vs">vs</i>}
                    <span className="cup-now-face">
                      <Avatar name={cup.names[id]} avatar={faces[id] ?? null} size="sm" member={id} />
                      <span className={cx('cup-now-name', id === meId && 'me', cup.gone.includes(id) && 'left')} data-no-translate>
                        {id === meId ? 'You' : cup.names[id]}
                      </span>
                    </span>
                  </span>
                ) : null,
              )}
            </div>
          </div>
        )
      )}
      {/* the champion's own line would only repeat the banner */}
      {me.tone !== 'champ' && <p className={cx('cup-me', me.tone)}>{me.text}</p>}
      <div className="cup-progress">
        <span className="cup-progress-bar" aria-hidden>
          <i style={{ width: `${m.total ? (m.played / m.total) * 100 : 0}%` }} />
        </span>
        <span className="cup-progress-text">{`${m.played} of ${m.total} games played`}</span>
      </div>
    </div>
  );
}

/** the whole cup: a column per round, a card per game, where each winner goes, and the champion */
function CupBracket({ cup, meId, faces, stage, edit }: { cup: CupView; meId: string; faces: Faces; stage: Stage; edit?: Edit }) {
  const m = mapOf(cup.rounds);
  const box = useRef<HTMLDivElement>(null);
  const key = cup.current ? `${cup.current.round}:${cup.current.group}` : cup.championId ? 'won' : '';
  // the game on now in the middle, so people see it without scrolling
  useEffect(() => {
    const el = box.current;
    const on = el?.querySelector<HTMLElement>('.cup-game.now, .cup-trophy.won');
    const col = on?.closest<HTMLElement>('.cup-col');
    if (el && col) el.scrollLeft = Math.max(0, col.offsetLeft - (el.clientWidth - col.offsetWidth) / 2);
  }, [key]);
  const last = cup.rounds.length - 1;
  /** what an empty spot says: who fills it */
  const emptyText = (r: number, i: number, s: number) => {
    if (r === 0) return stage === 'setup' ? 'Drawn at start' : '?';
    const n = m.sourceOf(r, i, s);
    return n ? `Winner of Game ${n}` : 'Free pass';
  };
  return (
    <div className="cup-bracket" ref={box}>
      {cup.rounds.map((round, r) => (
        <div key={r} className="cup-col">
          <h4 className="cup-col-head">
            {cupRoundName(r, cup.rounds.length)}
            <small>{plural(round.filter((g) => g.ids.length > 1).length, 'game', 'games')}</small>
          </h4>
          <div className="cup-col-body">
            {round.map((g, i) => {
              const dest = m.destOf(r, i);
              const seats = g.ids.map((id, s) => <Seat key={s} id={id} cup={cup} meId={meId} faces={faces} g={g} edit={r === 0 ? edit : undefined} empty={emptyText(r, i, s)} />);
              if (g.ids.length === 1) {
                return (
                  <div key={i} className="cup-pass">
                    <span className="cup-pass-tag">🎟️ Free pass</span>
                    {seats}
                    <span className="cup-game-foot">{dest ? `Goes to Game ${dest}` : 'Takes the cup'}</span>
                  </div>
                );
              }
              const now = cup.current?.round === r && cup.current.group === i;
              const state = g.winner ? 'done' : now ? 'now' : 'later';
              const label = state === 'done' ? (g.how === 'walkover' ? 'Others left' : 'Played') : state === 'now' ? (stage === 'playing' ? '▶ Playing now' : 'Up next') : 'Later';
              return (
                <div key={i} className={cx('cup-game', stage !== 'setup' && state)}>
                  <div className="cup-game-head">
                    <b>{`Game ${m.numbers[r][i]}`}</b>
                    {stage !== 'setup' && <span className={cx('cup-state', state)}>{label}</span>}
                  </div>
                  {seats}
                  <span className="cup-game-foot">{r === last ? 'Winner takes the cup' : `Winner goes to Game ${dest}`}</span>
                </div>
              );
            })}
          </div>
        </div>
      ))}
      <div className="cup-col cup-col-champ">
        <h4 className="cup-col-head">Champion</h4>
        <div className="cup-col-body">
          <div className={cx('cup-trophy', cup.championId && 'won')}>
            <span className="cup-trophy-cup" aria-hidden>
              🏆
            </span>
            <span className="cup-trophy-name" data-no-translate>
              {cup.championId ? (cup.championId === meId ? `${cup.names[cup.championId]} (you)` : cup.names[cup.championId]) : '?'}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

/** one player in a game card, or the empty spot an earlier game fills */
function Seat({ id, cup, meId, faces, g, edit, empty }: { id: string | null; cup: CupView; meId: string; faces: Faces; g: CupGroupView; edit?: Edit; empty: string }) {
  if (!id) return <div className="cup-seat empty">{empty}</div>;
  const game = g.ids.length > 1;
  const left = cup.gone.includes(id) && g.winner !== id;
  const won = game && g.winner === id;
  const lost = left || (g.winner !== null && g.winner !== id);
  const body = (
    <>
      <Avatar name={cup.names[id]} avatar={faces[id] ?? null} size="sm" member={id} />
      <span className="cup-seat-name" data-no-translate>
        {id === meId ? `${cup.names[id]} (you)` : cup.names[id]}
      </span>
      <span className="cup-seat-mark">{won ? '👑' : left ? 'left' : lost ? '✕' : ''}</span>
    </>
  );
  const cls = cx('cup-seat', won && 'won', lost && 'lost', id === meId && 'me', edit?.picked === id && 'picked');
  return edit ? (
    <button type="button" className={cx(cls, 'editable')} aria-pressed={edit.picked === id} onClick={() => edit.onTap(id)}>
      {body}
    </button>
  ) : (
    <div className={cls}>{body}</div>
  );
}

/* ---------- the host's setup ---------- */

/** host, no cup yet: who's in, players in each game, random or hand-made groups, and the exact bracket it makes */
function CupSetup({ view, onStart, onClose }: { view: RoomView; onStart: (opts: CupStartOpts) => void; onClose: () => void }) {
  const info = gameInfo(view.config.game);
  const sizes = cupSizes(info);
  const [sizePick, setSize] = useState(2);
  const [byHand, setByHand] = useState(false);
  const [order, setOrder] = useState<string[]>([]);
  const [picked, setPicked] = useState<string | null>(null);
  const [rules, setRules] = useState(false);

  const entrants = [...view.players.filter((p) => !p.bot), ...view.watchers.filter((w) => !w.byChoice)];
  const names: Record<string, string> = Object.fromEntries(entrants.map((e) => [e.id, e.name]));
  // keep the host's order for people still here; newcomers go last
  const ids = [...order.filter((id) => id in names), ...entrants.map((e) => e.id).filter((id) => !order.includes(id))];
  const size = sizes.includes(sizePick) ? sizePick : 2;
  const count = entrants.length;
  const faces = facesOf(view);

  const problem =
    sizes.length === 0
      ? CUP_TEXT.oneVsOne(info.name)
      : view.players.some((p) => p.bot)
        ? CUP_TEXT.noBots
        : view.config.stake > 0 || view.config.ranked
          ? CUP_TEXT.free
          : view.config.teams && info.teams
            ? CUP_TEXT.noTeams
            : count < CUP.min || count > CUP.max
              ? CUP_TEXT.needCount
              : '';

  // tap one name, then another: they swap places
  const tap = (id: string) => {
    if (!picked) return setPicked(id);
    if (picked !== id) {
      const next = [...ids];
      const a = next.indexOf(picked);
      const b = next.indexOf(id);
      [next[a], next[b]] = [next[b], next[a]];
      setOrder(next);
    }
    setPicked(null);
  };

  // the bracket this setup makes: round 1 as placed (or still to draw), later rounds empty
  let k = 0;
  const preview: CupView | null =
    count >= 2
      ? {
          game: view.config.game,
          size,
          picked: byHand,
          names,
          rounds: cupShape(count, size).map((games, r) => games.map((n) => ({ ids: Array.from({ length: n }, () => (r === 0 && byHand ? ids[k++] : null)), winner: null, how: null }))),
          current: null,
          championId: null,
          gone: [],
        }
      : null;
  const shapeLine = (n: number) => {
    const shape = cupShape(count, n);
    return `${plural(shape.length, 'round', 'rounds')} · ${plural(shape.flat().filter((x) => x > 1).length, 'game', 'games')}`;
  };
  const step = (n: number) => (sizes.length > 0 ? n : n - 1);

  return (
    <Backdrop onClose={onClose}>
      <div className="cup-head">
        <h2 className="section-title grow">🏆 Set up a knockout cup</h2>
        <button type="button" className="link-btn" aria-expanded={rules} onClick={() => setRules((r) => !r)}>
          {rules ? 'Hide' : 'How it works'}
        </button>
      </div>
      {rules && <CupRules />}

      <section className="cup-step">
        <h3 className="cup-step-title">
          <span className="cup-step-n">1</span>
          {`Who's in · ${plural(count, 'player', 'players')}`}
        </h3>
        <div className="cup-faces">
          {entrants.map((e) => (
            <span key={e.id} className="cup-face">
              <Avatar name={e.name} avatar={faces[e.id] ?? null} size="sm" member={e.id} />
              <span data-no-translate>{e.id === view.meId ? 'You' : e.name}</span>
            </span>
          ))}
        </div>
        <p className="muted small">People on Watch sit out. Bots can't play a cup.</p>
      </section>

      {sizes.length > 0 && (
        <section className="cup-step">
          <h3 className="cup-step-title">
            <span className="cup-step-n">2</span>Players in each game
          </h3>
          <div className="cup-options">
            {sizes.map((n) => (
              <button key={n} type="button" className={cx('cup-option', size === n && 'on')} aria-pressed={size === n} onClick={() => setSize(n)}>
                <b>{n === 2 ? '⚔️ 1 vs 1' : `👥 ${n} players`}</b>
                {count >= CUP.min && <small>{shapeLine(n)}</small>}
              </button>
            ))}
          </div>
        </section>
      )}

      <section className="cup-step">
        <h3 className="cup-step-title">
          <span className="cup-step-n">{step(3)}</span>Groups
        </h3>
        <div className="cup-options">
          <button type="button" className={cx('cup-option', !byHand && 'on')} aria-pressed={!byHand} onClick={() => setByHand(false)}>
            <b>🎲 Random draw</b>
            <small>Names are shuffled when you start</small>
          </button>
          <button type="button" className={cx('cup-option', byHand && 'on')} aria-pressed={byHand} onClick={() => setByHand(true)}>
            <b>✋ I'll pick</b>
            <small>You decide who plays whom</small>
          </button>
        </div>
      </section>

      {preview && (
        <section className="cup-step">
          <h3 className="cup-step-title">
            <span className="cup-step-n">{step(4)}</span>How the cup goes
          </h3>
          {byHand && <p className={cx('cup-hint', picked && 'on')}>{picked ? `Now tap who ${names[picked]} swaps with` : 'Tap two names to swap them'}</p>}
          <CupBracket cup={preview} meId={view.meId} faces={faces} stage="setup" edit={byHand ? { picked, onTap: tap } : undefined} />
        </section>
      )}

      {problem && <p className="form-note">{problem}</p>}
      <div className="cup-actions">
        <button type="button" className="btn ghost" onClick={onClose}>
          Cancel
        </button>
        <button
          type="button"
          className="btn primary grow"
          disabled={!!problem}
          onClick={() => {
            onStart({ size, order: byHand ? ids : null });
            onClose();
          }}
        >
          Start the cup
        </button>
      </div>
    </Backdrop>
  );
}
