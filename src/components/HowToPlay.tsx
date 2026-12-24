// In-game 📘 How to play: the game's rules over the table, as the lobby shows them; the game keeps going underneath
import '../styles/how-to-play.css';
import { Suspense } from 'react';
import { GAME_UI } from '../games/registry';
import { lazyRetry } from '../lib/lazyRetry';
import { gameInfo, gameOpt, isPlugged, type ChessVariant, type GameConfig } from '../types';
import { hasLearn } from '../learn';
import { LearnPage } from '../learn/LearnButton';
import { CardRules } from './CardRules';
import { Backdrop } from './Overlays';

// chess shows the rules of this table's variant, as in the lobby
const ChessRules = lazyRetry(() => import('../games/chess/Rules').then((m) => ({ default: m.ChessRules })));

export function HowToPlay({ config, onClose }: { config: GameConfig; onClose: () => void }) {
  // played cases, where the game has them
  if (hasLearn(config.game)) return <LearnPage kind={config.game} config={config} onClose={onClose} />;
  const info = gameInfo(config.game);
  const Rules = isPlugged(config.game) ? GAME_UI[config.game].Rules : null;
  return (
    <Backdrop onClose={onClose}>
      {/* the emoji on its own, so the words translate (7️⃣ starts with a digit) */}
      <h3 className="htp-title">
        <span aria-hidden>{info.emoji}</span> {`How to play ${info.name}`}
      </h3>
      <div className="rules htp-body">
        {Rules ? (
          <Suspense fallback={<p className="muted small">Loading…</p>}>
            {config.game === 'chess' ? <ChessRules variant={gameOpt<ChessVariant>(config, 'variant')} /> : <Rules />}
          </Suspense>
        ) : (
          <CardRules config={config} />
        )}
      </div>
      <button className="btn primary block htp-done" onClick={onClose}>
        Got it
      </button>
    </Backdrop>
  );
}
