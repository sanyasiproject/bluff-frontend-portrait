// The samples' own part in each app: where the boards' styles are, the rules as text and the help of games without a sample. Not copied by Wide's tools/sync-cups-ui.sh
import { Suspense } from 'react';
import { createPortal } from 'react-dom';
import { CardRules } from '../components/CardRules';
import { PracticePage, TutorialPage } from '../components/tutorial/TutorialPage';
import { GAME_UI } from '../games/registry';
import { lazyRetry } from '../lib/lazyRetry';
import { gameOpt, isPlugged, type ChessVariant, type GameConfig, type GameKind } from '../types';

const ChessRules = lazyRetry(() => import('../games/chess/Rules').then((m) => ({ default: m.ChessRules })));

export { hasPractice } from '../components/tutorial/TutorialPage';

export const boardStyles: Partial<Record<GameKind, () => Promise<unknown>>> = {
  barsaat: () => Promise.all([import('../styles/barsaat.css'), import('../styles/barsaat-ui.css')]),
  hadd: () => Promise.all([import('../styles/hadd-board.css'), import('../styles/hadd-rules.css')]),
  hawa: () => Promise.all([import('../styles/hawa-board.css'), import('../styles/hawa-rules.css')]),
  jhoomar: () => import('../styles/jhoomar-board.css'),
  khotasikka: () => Promise.all([import('../styles/khotasikka-parts.css'), import('../styles/khotasikka-rules.css'), import('../styles/khotasikka.css')]),
  bandar: () => Promise.all([import('../styles/bandar-rules.css'), import('../styles/bandar-ui.css'), import('../styles/bandar-yard.css'), import('../styles/bandar.css')]),
  mirchi: () => import('../styles/mirchi.css'),
  raatbazaar: () => Promise.all([import('../styles/raat-board.css'), import('../styles/raat-rules.css'), import('../styles/raat.css')]),
  hissa: () => import('../styles/hissa.css'),
  imli: () => Promise.all([import('../styles/imli-ui.css'), import('../styles/imli.css')]),
  dhoop: () => Promise.all([import('../styles/dhoop-ui.css'), import('../styles/dhoop.css')]),
  mela: () => Promise.all([import('../styles/mela-ui.css'), import('../styles/mela.css')]),
  khazana: () => Promise.all([import('../styles/khazana-map.css'), import('../styles/khazana-rules.css'), import('../styles/khazana-tips.css'), import('../styles/khazana-ui.css'), import('../styles/khazana.css')]),
  nim: () => Promise.all([import('../styles/mind.css'), import('../styles/mind-coins.css'), import('../styles/mind-games.css')]),
  wythoff: () => Promise.all([import('../styles/mind.css'), import('../styles/mind-coins.css'), import('../styles/mind-games.css')]),
  fibnim: () => Promise.all([import('../styles/mind.css'), import('../styles/mind-coins.css'), import('../styles/mind-games.css')]),
  grundy: () => Promise.all([import('../styles/mind.css'), import('../styles/mind-coins.css'), import('../styles/mind-games.css')]),
  staircase: () => Promise.all([import('../styles/mind.css'), import('../styles/mind-coins.css'), import('../styles/mind-games.css')]),
  coinrow: () => Promise.all([import('../styles/coinrow-coin.css'), import('../styles/coinrow-ui.css'), import('../styles/coinrow.css')]),
  stonerow: () => Promise.all([import('../styles/coinrow-coin.css'), import('../styles/coinrow-ui.css'), import('../styles/stonerow.css')]),
  chomp: () => Promise.all([import('../styles/coinrow-ui.css'), import('../styles/chomp.css')]),
  domineering: () => Promise.all([import('../styles/coinrow-ui.css'), import('../styles/domineering-ui.css'), import('../styles/domineering.css')]),
  rasta: () => Promise.all([import('../styles/rasta-court.css'), import('../styles/rasta-rules.css'), import('../styles/rasta.css')]),
};

/** the game's rules in words; with the room's settings when it is open in a room */
export function RulesText({ kind, config }: { kind: GameKind; config?: GameConfig }) {
  if (!isPlugged(kind)) return <CardRules config={config ?? ({ game: kind } as GameConfig)} />;
  const Rules = GAME_UI[kind].Rules;
  if (!Rules) return null;
  return <Suspense fallback={<p>Loading…</p>}>{kind === 'chess' && config ? <ChessRules variant={gameOpt<ChessVariant>(config, 'variant')} /> : <Rules />}</Suspense>;
}

/** the game's 1-minute practice round, opened from the sample's page */
export function Practice({ kind, onClose }: { kind: GameKind; onClose: () => void }) {
  return createPortal(<PracticePage game={kind} onDone={onClose} onClose={onClose} />, document.body);
}

/** a game that has no played cases yet: its practice round or rules page */
export function OldHelp({ kind, onClose }: { kind: GameKind; onClose: () => void }) {
  return createPortal(<TutorialPage game={kind} onDone={onClose} onClose={onClose} />, document.body);
}
