// The samples' own part in each app: where the boards' styles are, the rules as text and the help of games without a sample. Not copied by Wide's tools/sync-cups-ui.sh
import { Suspense } from 'react';
import { createPortal } from 'react-dom';
import { CardRules } from '../components/CardRules';
import { TutorialPage } from '../components/tutorial/TutorialPage';
import { GAME_UI } from '../games/registry';
import { lazyRetry } from '../lib/lazyRetry';
import { gameOpt, isPlugged, type ChessVariant, type GameConfig, type GameKind } from '../types';

const ChessRules = lazyRetry(() => import('../games/chess/Rules').then((m) => ({ default: m.ChessRules })));

export const boardStyles: Partial<Record<GameKind, () => Promise<unknown>>> = {
  barsaat: () => Promise.all([import('../styles/barsaat.css'), import('../styles/barsaat-ui.css')]),
  hadd: () => Promise.all([import('../styles/hadd-board.css'), import('../styles/hadd-rules.css')]),
  hawa: () => Promise.all([import('../styles/hawa-board.css'), import('../styles/hawa-rules.css')]),
  jhoomar: () => import('../styles/jhoomar-board.css'),
};

/** the game's rules in words; with the room's settings when it is open in a room */
export function RulesText({ kind, config }: { kind: GameKind; config?: GameConfig }) {
  if (!isPlugged(kind)) return <CardRules config={config ?? ({ game: kind } as GameConfig)} />;
  const Rules = GAME_UI[kind].Rules;
  if (!Rules) return null;
  return <Suspense fallback={<p>Loading…</p>}>{kind === 'chess' && config ? <ChessRules variant={gameOpt<ChessVariant>(config, 'variant')} /> : <Rules />}</Suspense>;
}

/** a game that has no played cases yet: its practice round or rules page */
export function OldHelp({ kind, onClose }: { kind: GameKind; onClose: () => void }) {
  return createPortal(<TutorialPage game={kind} onDone={onClose} onClose={onClose} />, document.body);
}
