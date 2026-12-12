import { lazy, Suspense, useEffect, useState } from 'react';
import { saveGameLook } from '../lib/gameLooks';
import { loadPref, savePref } from '../lib/storage';
import { saveLudoLook } from '../games/ludo/looks';
import { gameInfo, gameLooksUnlocked, GAME_LOOKS, levelOf, LUDO_LOOKS, type GameKind, type LudoLookKind } from '../types';
import type { Auth } from '../useAuth';
import { Backdrop } from './Overlays';
import '../styles/my-looks.css';

// "New looks unlocked": after a level-up (kept across reloads by the last level seen, per account), on Home or in the lobby,
// every design the new level opens with Use now. Dev only: ?looksPreview=unlock|page|lobby (&level=N, &game=kind)

const LooksTabPreview = lazy(() => import('./GameLooksList').then((m) => ({ default: m.LooksTabPreview })));
const GameLookSheet = lazy(() => import('./GameLookTiles').then((m) => ({ default: m.GameLookSheet })));

const seenKey = (userId: string) => `looks.seenLevel.${userId}`;
const LUDO_NAMES: Record<LudoLookKind, string> = { board: 'Board', goti: 'Gotis', dice: 'Dice' };

interface Unlock {
  key: string;
  /** one pick per slot: using one design of a slot drops the other's tick */
  slot: string;
  emoji: string;
  name: string;
  /** "Chess · Pieces" */
  where: string;
  use: () => void;
}

/** everything a climb from `from` to `to` opens: game looks, then Ludo looks */
function unlocksOf(from: number, to: number): Unlock[] {
  const out: Unlock[] = gameLooksUnlocked(from, to).map(({ kind, slot, look }) => {
    const info = gameInfo(kind);
    const slotName = GAME_LOOKS[kind]?.find((s) => s.slot === slot)?.name ?? '';
    return { key: `${kind}.${slot}.${look.id}`, slot: `${kind}.${slot}`, emoji: look.emoji, name: look.name, where: `${info.emoji} ${info.name} · ${slotName}`, use: () => saveGameLook(kind, slot, look.id) };
  });
  for (const kind of Object.keys(LUDO_LOOKS) as LudoLookKind[])
    for (const l of LUDO_LOOKS[kind])
      if (l.level > from && l.level <= to) out.push({ key: `ludo.${kind}.${l.id}`, slot: `ludo.${kind}`, emoji: l.emoji, name: l.name, where: `🎲 Ludo · ${LUDO_NAMES[kind]}`, use: () => saveLudoLook({ [kind]: l.id }) });
  return out;
}

const devQuery = import.meta.env.DEV ? new URLSearchParams(location.search) : null;
const devMode = devQuery?.get('looksPreview') ?? null;
const devLevel = Math.max(1, Number(devQuery?.get('level')) || 9);

/** queued after a level-up; shows only when `ready` (Home or the lobby, no other popup up) */
export function LookUnlocks({ auth, ready }: { auth: Auth; ready: boolean }) {
  const userId = auth.user?.id ?? null;
  const level = auth.user ? levelOf(auth.user.stats) : 0;
  const [climb, setClimb] = useState<{ from: number; to: number } | null>(() => (devMode === 'unlock' ? { from: 1, to: devLevel } : null));
  // slot → the design used from this list
  const [used, setUsed] = useState<Record<string, string>>({});
  const [devOpen, setDevOpen] = useState(devMode === 'page' || devMode === 'lobby');

  useEffect(() => {
    if (!userId || level < 1) return;
    const seen = Number(loadPref(seenKey(userId))) || 0;
    // first time on this phone: count from now, no flood of old unlocks
    if (!seen || level < seen) return void savePref(seenKey(userId), String(level));
    if (level === seen) return;
    if (unlocksOf(seen, level).length === 0) return void savePref(seenKey(userId), String(level));
    setClimb((c) => ({ from: Math.min(c?.from ?? seen, seen), to: level }));
  }, [userId, level]);

  if (devOpen) {
    const close = () => setDevOpen(false);
    return (
      <Suspense fallback={null}>
        {devMode === 'page' ? <LooksTabPreview auth={auth} onClose={close} level={devLevel} /> : <GameLookSheet kind={(devQuery?.get('game') ?? 'sprint') as GameKind} level={devLevel} guest={!auth.user} onClose={close} />}
      </Suspense>
    );
  }
  if (!climb || (!ready && devMode !== 'unlock')) return null;
  const list = unlocksOf(climb.from, climb.to);
  const close = () => {
    if (userId && devMode !== 'unlock') savePref(seenKey(userId), String(climb.to));
    setClimb(null);
    setUsed({});
  };
  return (
    <Backdrop onClose={close}>
      <div className="ml-sheet ml-unlock">
        <h3>🎉 New looks unlocked</h3>
        <p className="muted small">{`Level ${climb.to}: try them now, or any time in Profile → Looks.`}</p>
        <ul className="ml-unlocks">
          {list.map((u) => {
            const on = used[u.slot] === u.key;
            return (
              <li key={u.key}>
                <span className="ml-emoji" aria-hidden>
                  {u.emoji}
                </span>
                <span className="ml-unlock-text">
                  <b>{u.name}</b>
                  <small>{u.where}</small>
                </span>
                <button
                  type="button"
                  className={`btn small${on ? '' : ' primary'}`}
                  disabled={on}
                  onClick={() => {
                    u.use();
                    setUsed((s) => ({ ...s, [u.slot]: u.key }));
                  }}
                >
                  {on ? '✓ Using' : 'Use now'}
                </button>
              </li>
            );
          })}
        </ul>
        <button type="button" className="btn block" onClick={close}>
          Close
        </button>
      </div>
    </Backdrop>
  );
}
