import { lazy, Suspense, useState } from 'react';
import { useAppSettings, gameListed } from '../lib/appSettings';
import { cx } from '../lib/cards';
import { useGameLook } from '../lib/gameLooks';
import { GAME_CATALOG, GAME_LOOKS, levelOf, type GameKind } from '../types';
import type { Auth } from '../useAuth';
import { FullPage } from './FullPage';
import { GameLookSlots, usesLudoLooks } from './GameLookTiles';
import { LookPicker } from './LookPicker';
import { Backdrop } from './Overlays';

// My looks: every game in catalog order, each opening its slots of design tiles; Ludo and Saanp Seedhi open the Ludo looks,
// Bluff, Crazy 7 and Rang the card back and table picker

const LudoLookPicker = lazy(() => import('../games/ludo/LookPicker').then((m) => ({ default: m.LudoLookPicker })));

const CARD_GAMES: readonly GameKind[] = ['bluff', 'crazy7', 'rang'];

/** the designs a game shows now, as their emojis */
function NowPicks({ kind, level }: { kind: GameKind; level: number }) {
  const picks = useGameLook(kind, level);
  const icons = (GAME_LOOKS[kind] ?? []).map((s) => s.looks.find((l) => l.id === picks[s.slot])?.emoji ?? '').join(' ');
  return <span className="ml-game-now" aria-hidden>{icons}</span>;
}

/** the full page; `level` overrides my account level (dev preview) */
export function MyLooksPage({ auth, onClose, level: forced }: { auth: Auth; onClose: () => void; level?: number }) {
  const level = forced ?? (auth.user ? levelOf(auth.user.stats) : 1);
  const settings = useAppSettings();
  const [open, setOpen] = useState<GameKind | null>(null);
  const [sheet, setSheet] = useState<'ludo' | 'cards' | null>(null);
  const games = GAME_CATALOG.filter((g) => gameListed(g.kind, settings));
  return (
    <FullPage title="My looks" onBack={onClose}>
      <div className="ml-page">
        <p className="ml-intro">{auth.user || forced ? `Level ${level} · new designs unlock as you level up` : 'Log in and level up to unlock more'}</p>
        <p className="muted small">Everyone at the table sees your pick. Colours that tell players apart never change.</p>
        <ul className="ml-games">
          {games.map((g) => {
            const slots = !!GAME_LOOKS[g.kind];
            const ludo = usesLudoLooks(g.kind);
            const isOpen = open === g.kind;
            if (!slots && !ludo && !CARD_GAMES.includes(g.kind)) return null;
            return (
              <li key={g.kind} className={cx('ml-game', isOpen && 'open')}>
                <button
                  type="button"
                  className="ml-game-head"
                  aria-expanded={slots ? isOpen : undefined}
                  onClick={() => (slots ? setOpen(isOpen ? null : g.kind) : setSheet(ludo ? 'ludo' : 'cards'))}
                >
                  <span className="ml-game-emoji" aria-hidden>
                    {g.emoji}
                  </span>
                  <b>{g.name}</b>
                  {slots ? <NowPicks kind={g.kind} level={level} /> : <small className="ml-game-now">{ludo ? 'Ludo looks' : 'Card back and table'}</small>}
                  <i className="ml-chev" aria-hidden>
                    {slots && isOpen ? '▾' : '›'}
                  </i>
                </button>
                {isOpen && <GameLookSlots kind={g.kind} level={level} />}
              </li>
            );
          })}
        </ul>
      </div>
      {sheet && (
        <Backdrop onClose={() => setSheet(null)}>
          <div className="ml-sheet">
            {sheet === 'ludo' ? (
              <Suspense fallback={null}>
                <LudoLookPicker level={level} />
              </Suspense>
            ) : auth.user ? (
              <LookPicker auth={auth} />
            ) : (
              <p className="muted">Log in to pick a card back and table</p>
            )}
            <button type="button" className="btn primary block" onClick={() => setSheet(null)}>
              Done
            </button>
          </div>
        </Backdrop>
      )}
    </FullPage>
  );
}

/** Profile → Looks: the button that opens My looks */
export function MyLooksButton({ auth }: { auth: Auth }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" className="btn block" onClick={() => setOpen(true)}>
        🎨 My looks for every game
      </button>
      {open && <MyLooksPage auth={auth} onClose={() => setOpen(false)} />}
    </>
  );
}
