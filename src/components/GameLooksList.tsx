import { lazy, Suspense, useState, type ReactNode } from 'react';
import { useAppSettings, gameListed } from '../lib/appSettings';
import { cx } from '../lib/cards';
import { useGameLook } from '../lib/gameLooks';
import { BACKS, currentLook, TABLES } from '../lib/look';
import { useLudoLook } from '../games/ludo/looks';
import { GAME_CATALOG, GAME_LOOKS, LUDO_GOTI_LOOKS, LUDO_DICE_LOOKS, type GameKind } from '../types';
import type { Auth } from '../useAuth';
import { FullPage } from './FullPage';
import { GameLookSlots, usesLudoLooks } from './GameLookTiles';
import { LookPicker } from './LookPicker';

// Profile → Looks: every game in catalog order as a folding row (emoji, name, the designs in use); opening one shows its design
// tiles in place. Ludo and Saanp Seedhi unfold the Ludo looks; Bluff, Crazy 7 and Rang share one row with the table and card back

const LudoLookPicker = lazy(() => import('../games/ludo/LookPicker').then((m) => ({ default: m.LudoLookPicker })));

const CARD_GAMES: readonly GameKind[] = ['bluff', 'crazy7', 'rang'];
/** the card games' one row */
const CARDS = 'cards';

/** the designs a game shows now, as their emojis */
function NowPicks({ kind, level }: { kind: GameKind; level: number }) {
  const picks = useGameLook(kind, level);
  const icons = (GAME_LOOKS[kind] ?? []).map((s) => s.looks.find((l) => l.id === picks[s.slot])?.emoji ?? '').join(' ');
  return <span className="ml-game-now" aria-hidden>{icons}</span>;
}

/** my goti and dice looks, as their emojis */
function LudoNow({ level }: { level: number }) {
  const look = useLudoLook(level);
  const icons = [LUDO_GOTI_LOOKS.find((l) => l.id === look.goti)?.emoji, LUDO_DICE_LOOKS.find((l) => l.id === look.dice)?.emoji].filter(Boolean).join(' ');
  return <span className="ml-game-now" aria-hidden>{icons}</span>;
}

/** my table and card back, as their emojis (nothing for guests) */
function CardsNow({ auth, level }: { auth: Auth; level: number }) {
  const user = auth.user;
  if (!user) return null;
  const pick = currentLook(level, user.tableTheme, user.cardBack);
  const icons = [TABLES.find((t) => t.id === pick.table)?.emoji, BACKS.find((b) => b.id === pick.back)?.emoji].filter(Boolean).join(' ');
  return <span className="ml-game-now" aria-hidden>{icons}</span>;
}

/** one folding row */
function Row({ id, emoji, name, now, open, onToggle, children }: { id: string; emoji: string; name: string; now: ReactNode; open: boolean; onToggle: (id: string) => void; children: ReactNode }) {
  return (
    <li className={cx('ml-game', open && 'open')}>
      <button type="button" className="ml-game-head" aria-expanded={open} onClick={() => onToggle(id)}>
        <span className="ml-game-emoji" aria-hidden>
          {emoji}
        </span>
        <b>{name}</b>
        {now}
        <i className="ml-chev" aria-hidden>
          {open ? '▾' : '›'}
        </i>
      </button>
      {open && <div className="ml-game-body">{children}</div>}
    </li>
  );
}

/** the list itself, inline on the Looks tab; `level` is my account level (1 for guests) */
export function GameLooksList({ auth, level }: { auth: Auth; level: number }) {
  const settings = useAppSettings();
  const [open, setOpen] = useState<string | null>(null);
  const toggle = (id: string) => setOpen((o) => (o === id ? null : id));
  const games = GAME_CATALOG.filter((g) => gameListed(g.kind, settings));
  const cards = games.filter((g) => CARD_GAMES.includes(g.kind));
  let cardsShown = false;
  return (
    <section className="panel stack-tight ml-page">
      <h3 className="section-title">🎨 Game looks</h3>
      <p className="ml-intro">{auth.user ? `Level ${level} · new designs unlock as you level up` : 'Log in and level up to unlock more'}</p>
      <p className="muted small">Everyone at the table sees your pick. Colours that tell players apart never change.</p>
      <ul className="ml-games">
        {games.map((g) => {
          if (CARD_GAMES.includes(g.kind)) {
            // the three card games share one row, where the first of them stands
            if (cardsShown) return null;
            cardsShown = true;
            return (
              <Row
                key={CARDS}
                id={CARDS}
                emoji="🃏"
                name={cards.map((c) => c.name).join(' · ')}
                now={<CardsNow auth={auth} level={level} />}
                open={open === CARDS}
                onToggle={toggle}
              >
                {auth.user ? <LookPicker auth={auth} /> : <p className="muted small">Log in to pick a card back and table</p>}
              </Row>
            );
          }
          if (usesLudoLooks(g.kind))
            return (
              <Row key={g.kind} id={g.kind} emoji={g.emoji} name={g.name} now={<LudoNow level={level} />} open={open === g.kind} onToggle={toggle}>
                <Suspense fallback={null}>
                  <LudoLookPicker level={level} compact />
                </Suspense>
              </Row>
            );
          if (!GAME_LOOKS[g.kind]) return null;
          return (
            <Row key={g.kind} id={g.kind} emoji={g.emoji} name={g.name} now={<NowPicks kind={g.kind} level={level} />} open={open === g.kind} onToggle={toggle}>
              <GameLookSlots kind={g.kind} level={level} />
            </Row>
          );
        })}
      </ul>
    </section>
  );
}

/** dev only (?homePreview=1&looksPreview=page&level=N): the Looks tab's list on its own page */
export function LooksTabPreview({ auth, level, onClose }: { auth: Auth; level: number; onClose: () => void }) {
  return (
    <FullPage title="Looks" onBack={onClose}>
      <GameLooksList auth={auth} level={level} />
    </FullPage>
  );
}
