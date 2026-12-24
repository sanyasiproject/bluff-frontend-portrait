import { Suspense, useEffect, useRef, useState } from 'react';
import { useBack } from '../../lib/back';
import { cx } from '../../lib/cards';
import { confettiAt } from '../../lib/motion';
import { gameName } from '../../lib/tutorial';
import '../../styles/tutorial.css';
import '../../styles/games-info.css';
import { gameInfo, isPlugged, RANKS, type GameConfig, type GameKind, type Rank } from '../../types';
import { GAME_UI } from '../../games/registry';
import { BackButton } from '../BackButton';
import { Hand } from '../Hand';
import { HowToPlay } from '../HowToPlay';
import { hasLearn } from '../../learn';
import { LearnPage } from '../../learn/LearnButton';
import { BluffBoard, Crazy7Board } from './Boards';
import { LESSONS, START, type ButtonId, type TableState } from './lessons';

/** Rang has no practice round: its rules with the usual settings */
const RANG_RULES = { game: 'rang' } as GameConfig;

interface Props {
  game: GameKind;
  /** finished or skipped */
  onDone: () => void;
  /** closed with the back button */
  onClose: () => void;
}

/** games with a 1-minute practice round */
export const hasPractice = (kind: GameKind): boolean => LESSONS[kind].length > 0;

/** the practice round alone */
export const PracticePage = (props: Props) => <LessonPage {...props} />;

/** the help of a game: its played examples; without them a practice lesson, or a registry game's illustrated rules sheet */
export function TutorialPage(props: Props) {
  if (hasLearn(props.game)) return <LearnPage kind={props.game} onClose={props.onDone} />;
  if (props.game === 'rang') return <HowToPlay config={RANG_RULES} onClose={props.onDone} />;
  return isPlugged(props.game) && LESSONS[props.game].length === 0 ? <RulesSheet {...props} /> : <LessonPage {...props} />;
}

/** each registry game's picture rows */
const RULE_PICS: Partial<Record<GameKind, [string, string][]>> = {
  ludo: [
    ['🎲 6', 'A 6 opens a goti'],
    ['⭐', 'Stars and start squares are safe'],
    ['💥 🔁', 'A kill earns another roll'],
    ['🏠', 'Home needs the exact number'],
  ],
  snakes: [
    ['🪜', 'A ladder takes you up'],
    ['🐍', 'A snake head slides you down'],
    ['🎲 6', 'A 6 starts you and rolls again'],
    ['💯', 'Land on 100 to win'],
  ],
  rmcs: [
    ['📜', 'Open your secret chit'],
    ['👑', 'The Raja shows himself'],
    ['🧐', 'The Mantri finds the Chor'],
    ['🦹', 'Caught or escaped: points swap'],
  ],
  darts: [
    ['↕ ↔', 'Tap to stop each line, the dart flies'],
    ['🔥', 'Treble ring ×3, outer ring ×2'],
    ['💥', 'Below 0 is a bust'],
    ['0️⃣', 'Exactly 0 wins · ties: bull-off'],
  ],
  dots: [
    ['✏️', 'Draw one line a turn'],
    ['⬛', 'Close a box: it is yours'],
    ['🔁', 'A box gives another turn'],
    ['⚠️', "Don't draw a box's third side"],
  ],
  colorwar: [
    ['🎨', 'Start on any empty cell'],
    ['➕', 'Tap your cell to add a dot'],
    ['💥', '4 dots burst into neighbours'],
    ['🏆', 'Last colour standing wins'],
  ],
  chess: [
    ['👆', 'Tap a piece, then a square, or drag'],
    ['⏱️', 'Your clock runs on your turn'],
    ['🎲', '9 variants, from Standard to Atomic'],
    ['📈', 'Rated games move your rating from 800'],
  ],
  carrom: [
    ['↔️', 'Slide the striker on your baseline'],
    ['🎯', 'Pull back anywhere to aim, then Shoot'],
    ['⚪', 'Pocket your coins to shoot again'],
    ['👑', 'Cover the queen with your next coin'],
  ],
  bomb: [
    ['💣', 'Holding the bomb? Solve the task'],
    ['👆', 'One tap passes it on'],
    ['🔥', 'It glows hotter near the end'],
    ['💥', 'BOOM costs a heart'],
  ],
  seabattle: [
    ['⚓', 'Place 5 ships, not touching'],
    ['🎯', 'Fire at any rival sea'],
    ['🔥', 'A hit fires again'],
    ['⚡', 'Sink a ship to earn a power'],
  ],
  gomoku: [
    ['⚫', 'One stone a turn, anywhere empty'],
    ['🎯', 'The first stone goes in the centre'],
    ['🛡️', 'Block their threes and fours'],
    ['🏆', 'Five in a line wins'],
  ],
  sikka: [
    ['🪙', 'Drop a coin, it falls to the bottom'],
    ['🏆', 'Line up 4 across, down or diagonally'],
    ['🛡️', "Block your rivals' lines"],
    ['🤝', 'Jodi: partners share a colour'],
  ],
  goti: [
    ['⬛', 'Move diagonally on dark squares'],
    ['🦘', 'Jump a goti to capture it'],
    ['👑', 'Reach the far side for a king'],
    ['🚫', 'No moves left? You lose'],
  ],
  kanche: [
    ['🔮', 'Drop a marble on any empty edge'],
    ['↔️', 'Tilt: every loose marble rolls'],
    ['🔒', 'Touching marbles of your colour lock'],
    ['🎁', "Locking someone else's is a gift"],
  ],
  bingo: [
    ['🔢', 'Arrange 1 to 25 on your grid'],
    ['📣', 'Take turns calling a number'],
    ['✅', 'Called numbers mark every grid'],
    ['🏆', '5 lines lights B-I-N-G-O and wins'],
  ],
  nava: [
    ['⚪', 'Place your 9 gotis one by one'],
    ['↔️', 'Then slide to a next point'],
    ['⭕', 'Three in a line takes a goti'],
    ['🏆', 'Leave them 2 gotis or no move'],
  ],
  rasta: [
    ['🏃', 'Step one square, or build a wall'],
    ['🧱', 'Walls slow rivals, never fully block'],
    ['🦘', 'Jump over a pawn in your way'],
    ['🏁', 'First to the far side wins'],
  ],
  ank: [
    ['🔢', 'Same 6 numbers for everyone'],
    ['➕', 'Use + − × ÷, each number once'],
    ['🎯', 'Hit the target or get close'],
    ['⏰', '5 rounds against the clock'],
  ],
  tapu: [
    ['👣', 'Step one square, any direction'],
    ['🌊', 'Then sink one empty tile'],
    ['🚫', "Can't move on your turn? You're out"],
    ['🏆', 'Last one who can move wins'],
  ],
  sprint: [
    ['👆', 'Tap left or right to switch lanes'],
    ['⏩', 'Hold Gas to go faster'],
    ['⚡', 'Super powers: take a can, tap Power'],
    ['🚧', 'Cones, potholes and oil slow you down'],
  ],
  uttt: [
    ['#️⃣', 'Nine small boards in one big one'],
    ['➡️', 'Your cell sends them to that board'],
    ['🆓', 'Closed board? Free move'],
    ['🏆', 'Three boards in a line wins'],
  ],
  wordhunt: [
    ['👆', 'Drag through touching letters'],
    ['📏', '3+ letters (4+ on 5 × 5)'],
    ['★', 'Words only you find score double'],
    ['⏰', '3 rounds of 2 minutes'],
  ],
};

/** games whose own rules sheet already draws illustrated steps */
const OWN_PICS = new Set<GameKind>(['sikka', 'goti', 'kanche', 'bingo', 'nava', 'rasta', 'ank', 'tapu', 'nim', 'wythoff', 'fibnim', 'grundy', 'staircase', 'coinrow', 'stonerow', 'chomp', 'domineering', 'aaina', 'khazana']);

/** registry games: a few picture rows, then the full rules */
function RulesSheet({ game, onDone, onClose }: Props) {
  useBack(onClose);
  const Rules = isPlugged(game) ? GAME_UI[game].Rules : null;
  const info = gameInfo(game);
  const pics: [string, string][] = OWN_PICS.has(game) && Rules ? [] : RULE_PICS[game] ?? [];
  return (
    <div className="page tut-page rules-sheet" role="dialog" aria-modal aria-label={`How to play ${info.name}`}>
      <header className="page-head">
        <BackButton onClick={onClose} />
        <h2 className="grow">
          {info.emoji} How to play {info.name}
        </h2>
      </header>
      <div className="rules-sheet-body">
        {pics.length > 0 && (
          <div className="rules-pics">
            {pics.map(([pic, text]) => (
              <div key={text} className="rules-pic">
                <span aria-hidden>{pic}</span>
                <b>{text}</b>
              </div>
            ))}
          </div>
        )}
        {Rules && (
          <Suspense fallback={<p className="muted small">Loading…</p>}>
            <Rules />
          </Suspense>
        )}
      </div>
      <footer className="action-bar tut-actions">
        <button className="btn primary grow" onClick={onDone}>
          Got it
        </button>
      </footer>
    </div>
  );
}

/** a scripted practice game against Raju 🤖: each step waits for one exact tap */
function LessonPage({ game, onDone, onClose }: Props) {
  const steps = LESSONS[game];
  const [i, setI] = useState(0);
  const [t, setT] = useState<TableState>(() => ({ ...START, ...steps[0].set }));
  const [nudge, setNudge] = useState(0);
  const [hint, setHint] = useState<string | null>(null);
  /** which face-down card the player turned over */
  const picked = useRef(0);
  const centerRef = useRef<HTMLElement>(null);
  useBack(onClose);

  const step = steps[i];
  const tg = step.target;
  const crazy = game === 'crazy7';

  const advance = () => {
    const next = i + 1;
    if (next >= steps.length) return;
    setT((s) => ({ ...s, ...steps[next].set }));
    setI(next);
    setHint(null);
  };

  // Raju's moves and short pauses go on by themselves
  useEffect(() => {
    if (tg.kind !== 'auto') return;
    const timer = window.setTimeout(advance, tg.ms);
    return () => window.clearTimeout(timer);
  }, [i]);

  // the win
  useEffect(() => {
    if (tg.kind === 'button' && tg.id === 'done') confettiAt(centerRef.current, { count: 70, spread: 1.3 });
  }, [i]);

  const wrong = () => {
    setNudge((n) => n + 1);
    setHint(tg.kind === 'auto' ? 'Wait for Raju…' : (step.hint ?? 'Tap the one that glows'));
  };

  const tapCard = (id: string) => {
    if (tg.kind === 'select' && tg.ids.includes(id)) {
      const sel = t.selected.includes(id) ? t.selected.filter((x) => x !== id) : [...t.selected, id];
      setT((s) => ({ ...s, selected: sel }));
      if (sel.length === tg.ids.length && tg.ids.every((x) => sel.includes(x))) advance();
      return;
    }
    if (tg.kind === 'card' && tg.ids.includes(id)) return advance();
    wrong();
  };

  const tapButton = (id: ButtonId) => {
    if (tg.kind !== 'button' || tg.id !== id) return wrong();
    if (id === 'done') return onDone();
    advance();
  };

  const tapRank = (rank: Rank) => (tg.kind === 'rank' && tg.rank === rank ? advance() : wrong());

  const tapPick = (index: number) => {
    if (tg.kind !== 'pick') return wrong();
    picked.current = index;
    advance();
  };

  const glow = tg.kind === 'select' || tg.kind === 'card' ? tg.ids.filter((id) => !t.selected.includes(id)) : [];
  const isTarget = (id: ButtonId) => tg.kind === 'button' && tg.id === id;
  const label: Record<ButtonId, string> = {
    play: `Put down ${t.selected.length} · call a rank`,
    pass: 'Pass',
    bluff: 'Bluff!',
    pick: t.pickLabel,
    call: '📢 Last card',
    next: 'Next',
    done: "Done · I'm ready",
  };
  const finished = tg.kind === 'button' && tg.id === 'done';

  return (
    <div className="page tut-page" role="dialog" aria-modal aria-label={`How to play ${gameName(game)}`}>
      <header className="page-head">
        <BackButton onClick={onClose} />
        <h2 className="grow">Practice · {gameName(game)}</h2>
        {!finished && (
          <button className="link-btn tut-skip" onClick={onDone}>
            Skip
          </button>
        )}
      </header>
      <div className="tut-progress" aria-hidden>
        <i style={{ transform: `scaleX(${(i + 1) / steps.length})` }} />
      </div>

      <section className="tut-seats">
        <div className={cx('seat', t.botTurn && 'turn', t.botHit && 'c7-hit')}>
          <span className="avatar bot-avatar">🤖</span>
          <span className="seat-name">Raju</span>
          <span className="seat-count">
            <i className="mini-back" />
            <b key={t.bot} className="bump">
              {t.bot}
            </b>
          </span>
          {t.botSays && <span className="seat-action">{t.botSays}</span>}
        </div>
      </section>

      <section className="tut-center" ref={centerRef}>
        {crazy ? (
          <Crazy7Board t={t} deckTarget={isTarget('pick')} onDeck={() => tapButton('pick')} />
        ) : (
          <BluffBoard t={t} picked={picked.current} pickTarget={tg.kind === 'pick'} onPick={tapPick} />
        )}
        {t.banner && (
          <div key={t.banner} className={cx('c7-banner', t.myTurn && 'mine')} role="status">
            {t.banner}
          </div>
        )}
      </section>

      <p key={`${i}-${nudge}`} className={cx('tut-coach', nudge > 0 && hint && 'nudge')} aria-live="polite">
        {step.say}
        {hint && <small>{hint}</small>}
      </p>

      {t.rankSheet && (
        <div className="rank-grid tut-ranks">
          {RANKS.map((r) => (
            <button key={r} className={cx('rank-btn', tg.kind === 'rank' && tg.rank === r && 'tut-target')} onClick={() => tapRank(r)}>
              {r}
            </button>
          ))}
        </div>
      )}

      <section className={cx('hand-area tut-hand', t.myTurn && 'my-turn')}>
        <div className="hand-head">
          {t.myTurn ? <span className="your-turn">YOUR TURN</span> : <span>Your cards · {t.hand.length}</span>}
          {t.status && <span className="turn-hint">{t.status}</span>}
          {t.called && <span className="c7-tag call">📢 Said it</span>}
        </div>
        <Hand cards={t.hand} selected={t.selected} playable={glow} dimRest={crazy && t.myTurn} fresh={t.fresh} onToggle={tapCard} />
      </section>

      <footer className="action-bar tut-actions">
        {t.buttons.length === 0 ? (
          <p className="hint">{t.botTurn ? 'Raju is playing…' : ''}</p>
        ) : (
          t.buttons.map((id) => (
            <button
              key={id}
              className={cx('btn grow', id === 'bluff' ? 'danger' : id === 'pass' ? '' : 'primary', isTarget(id) && 'tut-target')}
              onClick={() => tapButton(id)}
            >
              {label[id]}
            </button>
          ))
        )}
      </footer>
    </div>
  );
}
