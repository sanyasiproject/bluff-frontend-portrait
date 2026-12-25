import '../../styles/tutorial.css';
import { gameName } from '../../lib/tutorial';
import { gameInfo, isPlugged, type GameKind } from '../../types';
import { Backdrop } from '../Overlays';
import { hasLearn } from '../../learn';
import { listedGames, useAppSettings } from '../../lib/appSettings';

/** lobby: the first time someone plays this game, the practice lesson is offered once */
export function LessonOffer({ game, onPractice, onSkip }: { game: GameKind; onPractice: () => void; onSkip: () => void }) {
  // Rang and registry games have a rules sheet, not a practice game
  const sheetOnly = game === 'rang' || isPlugged(game);
  return (
    <Backdrop center onClose={onSkip}>
      <div className="confirm-box tut-offer">
        <span className="tut-offer-emoji" aria-hidden>
          {gameInfo(game).emoji}
        </span>
        <h3>First time playing {gameName(game)}?</h3>
        <p className="muted">
          {hasLearn(game)
            ? 'See it on the board with short examples. You can open them again any time with “How to play” on the game.'
            : sheetOnly
            ? 'Read the rules in 1 minute. You can open them again any time from 📘 How to play.'
            : 'Learn it in 1 minute with a practice game against Raju 🤖. You can open it again any time from 📘 How to play.'}
        </p>
        <div className="confirm-actions">
          <button className="btn ghost" onClick={onSkip}>
            Skip
          </button>
          <button className="btn primary" onClick={onPractice}>
            {hasLearn(game) ? 'Show me' : sheetOnly ? 'Show rules' : 'Practice now'}
          </button>
        </div>
      </div>
    </Backdrop>
  );
}

/** Home: pick which lesson to open; every listed game, the card games and Ludo (practice rounds) first */
export function LessonChooser({ onPick, onClose }: { onPick: (game: GameKind) => void; onClose: () => void }) {
  const settings = useAppSettings();
  const games = listedGames(settings);
  const first: GameKind[] = ['bluff', 'crazy7', 'ludo'];
  const ordered = [...first.flatMap((k) => games.filter((g) => g.kind === k)), ...games.filter((g) => !first.includes(g.kind))];
  return (
    <Backdrop onClose={onClose}>
      <h3>📘 How to play</h3>
      <p className="muted small">Pick a game: a 1-minute practice round, short played examples, or the rules.</p>
      <div className="tut-choices">
        {ordered.map((g) => (
          <button key={g.kind} className="option" onClick={() => onPick(g.kind)}>
            <b>{`${g.emoji} ${g.name}`}</b>
            <span>{g.tagline}</span>
            {hasLearn(g.kind) && <em className="lx-has">▶️ With examples</em>}
          </button>
        ))}
      </div>
      <button className="btn ghost block" onClick={onClose}>
        Close
      </button>
    </Backdrop>
  );
}
