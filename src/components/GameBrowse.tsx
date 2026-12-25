import { useEffect, useState } from 'react';
import { GameArt } from '../art/GameArt';
import { LearnButton } from '../learn/LearnButton';
import { PriceTag } from '../coins/PriceTag';
import { COIN_UI, tagCoins } from '../coins/text';
import { chatOn, gameListed, isNewGame, useAppSettings } from '../lib/appSettings';
import { cx } from '../lib/cards';
import { getLang } from '../lib/i18n/lang';
import { tr } from '../lib/i18n/translate';
import { sayInRoom } from '../lib/roomChat';
import { cantPay, useTalkCost } from '../lib/talkCost';
import { watcherMuted } from '../lib/watchTalk';
import { GAME_CATALOG, isPlugged, type GameInfo, type GameKind, type RoomView } from '../types';
import '../styles/game-browse.css';

// The lobby's game list for everyone but the host (players and watchers): read only, folded to the game picked;
// a tapped game gets a 💬 Suggest button that says "Let's play …" in the room chat (one suggestion every 10 s)

/** the lobby's own words for the hand-wired games; registry games use their catalog tagline */
export const GAME_DESC: Partial<Record<GameKind, string>> = {
  bluff: 'Lie about your cards, catch the liars',
  crazy7: 'Match suit or number; a 7 makes the next player pick 2',
  rang: 'Match colour or number; Skip, Reverse, +2 and wilds',
};

/** one suggestion per this long, per phone */
const COOLDOWN_MS = 10_000;
let lastSuggest = 0;

/** the chat line, in my app language */
const suggestLine = (g: GameInfo) => (getLang() === 'hi' ? `🎮 चलो ${tr(g.name)} खेलते हैं!` : `🎮 Let's play ${g.name}!`);

export function GameBrowse({ view }: { view: RoomView }) {
  const settings = useAppSettings();
  const [open, setOpen] = useState(false);
  const [pick, setPick] = useState<GameKind | null>(null);
  const [note, setNote] = useState<{ text: string; key: number } | null>(null);
  const [busy, setBusy] = useState(false);
  const game = view.config.game;
  // Bluff is the room's game unless another is picked
  const current: GameKind = isPlugged(game) || game === 'crazy7' || game === 'rang' ? game : 'bluff';
  // the same rule as the room chat box: admin switch on, and watchers only while the host lets them talk
  const canSuggest = chatOn('room', settings) && !watcherMuted(view);
  // someone other than the host holds the co-host role
  const coHostHere = !!view.coHostId && view.coHostId !== view.hostId;
  // a suggestion is a line of my own in the room chat, so it costs the same
  const cost = useTalkCost('typed');
  const poor = cantPay(cost);
  useEffect(() => {
    if (!note) return;
    const t = window.setTimeout(() => setNote(null), 2600);
    return () => window.clearTimeout(t);
  }, [note]);
  // the host switched to the game I had picked: nothing left to suggest
  useEffect(() => {
    if (pick === current) setPick(null);
  }, [current]);

  const suggest = async (g: GameInfo) => {
    if (busy) return;
    if (Date.now() - lastSuggest < COOLDOWN_MS) return setNote({ text: 'Wait a few seconds before suggesting again', key: Date.now() });
    setBusy(true);
    const err = await sayInRoom(suggestLine(g));
    setBusy(false);
    if (err) return setNote({ text: err, key: Date.now() });
    lastSuggest = Date.now();
    setPick(null);
    setOpen(false);
    setNote({ text: 'Sent to the room', key: Date.now() });
  };

  const games = GAME_CATALOG.filter((g) => gameListed(g.kind, settings) || g.kind === current);
  return (
    <section className="panel game-browse">
      <button type="button" className="fold-head" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
        <h2 className="section-title">Game</h2>
        <span className={cx('fold-btn', open && 'open')}>
          {open ? 'Hide' : 'All games'} <i aria-hidden>▾</i>
        </span>
      </button>
      {/* with a co-host in the room, both of them pick (the co-host never sees this list) */}
      {open && coHostHere && <p className="muted small gb-hint">{canSuggest ? 'The host or the co-host picks. Tap a game to suggest it.' : 'The host or the co-host picks the game.'}</p>}
      {open && !coHostHere && <p className="muted small gb-hint">{canSuggest ? 'Only the host picks. Tap a game to suggest it.' : 'Only the host picks the game.'}</p>}
      {/* folded, only the game picked shows; tapping a tile never changes the room's game */}
      <div className="seg game-seg game-art-seg">
        {games.map((g) => {
          const on = g.kind === current;
          if (!open && !on) return null;
          const picked = pick === g.kind && !on;
          return (
            <div key={g.kind} className={cx('gb-tile', picked && 'picked')}>
              <button
                type="button"
                className={cx('option game-art-opt', on && 'on')}
                aria-pressed={on || picked}
                onClick={() => {
                  if (!open || on) return setOpen(!open);
                  setPick(picked ? null : g.kind);
                }}
              >
                <span className="game-art-thumb">
                  <GameArt kind={g.kind} />
                  {isNewGame(g, settings) && <span className="nt-badge new gb-new">New</span>}
                  <PriceTag s={settings} kind={g.kind} className="cn-on-art" />
                </span>
                <b>{g.name}</b>
                <span>{GAME_DESC[g.kind] ?? g.tagline}</span>
              </button>
              <LearnButton kind={g.kind} className="under" config={g.kind === current ? view.config : undefined} />
              {picked && canSuggest && (
                <button type="button" className={cx('btn primary small gb-suggest', cost.price > 0 && 'priced', poor && 'cn-off')} disabled={busy || poor} onClick={() => void suggest(g)}>
                  {cost.price > 0 ? `💬 Suggest · 🪙 ${tagCoins(cost.price)}` : '💬 Suggest'}
                </button>
              )}
              {picked && canSuggest && poor && <p className="muted small gb-poor">{cost.login ? COIN_UI.talkLogin : COIN_UI.talkNeed(cost.price)}</p>}
            </div>
          );
        })}
      </div>
      {note && (
        <p key={note.key} className="gb-note" role="status">
          {note.text}
        </p>
      )}
    </section>
  );
}
