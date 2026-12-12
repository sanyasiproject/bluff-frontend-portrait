import { useEffect, useMemo, useRef, useState } from 'react';
import { SPRINT_LENGTHS, type PluggedMove, type SprintLength, type SprintMode, type SprintView } from '../../types';
import type { Auth } from '../../useAuth';
import type { Actions } from '../../useBluff';
import { useGameLook } from '../../lib/gameLooks';
import { PREVIEW_IDS, previewView } from '../previewKit';
import { SprintTable } from './SprintTable';
import { finishedRace, startRace, takeInput, tickRace, viewOf, type FakeRace } from './fakeRace';

// Dev only (?sprintPreview=1): a local race against 3 bots, no server. =2 for two cars, =over for the podium;
// Super powers by default (bots take cans and press Power), &mode=normal for a Normal race; &length=short|long, &traffic=heavy, &seed=N, &lag=ms (each way, default 80)

/** the server's views go out this often */
const PUSH_MS = 200;
/** the bots' car looks, all different, so every shape and sticker shows */
const BOT_LOOKS = [
  { car: 'sedan', decal: 'stripes' },
  { car: 'jeep', decal: 'flames' },
  { car: 'sports', decal: 'stars' },
];

export function SprintPreview({ auth, query }: { auth: Auth; query: string }) {
  const p = new URLSearchParams(query);
  const mode = p.get('sprintPreview') ?? '1';
  const ids = PREVIEW_IDS.slice(0, mode === '2' ? 2 : 4);
  const lengthId = (['short', 'normal', 'long'] as SprintLength[]).find((l) => l === p.get('length')) ?? 'normal';
  const length = SPRINT_LENGTHS[lengthId];
  const heavy = p.get('traffic') === 'heavy';
  const raceMode: SprintMode = p.get('mode') === 'normal' ? 'normal' : 'powers';
  const lag = Math.max(0, Number(p.get('lag') ?? 80) || 0);
  const seedOf = () => Number(p.get('seed')) || Math.floor(Math.random() * 1e9);
  const fresh = () => startRace(ids, length, heavy, seedOf(), ids.slice(1), Date.now(), raceMode);

  const [race, setRace] = useState<FakeRace>(() => (mode === 'over' ? finishedRace(ids, length, heavy, seedOf(), raceMode) : fresh()));
  const raceRef = useRef(race);
  raceRef.current = race;
  const [sv, setSv] = useState<SprintView>(() => viewOf(race, Date.now()));

  useEffect(() => {
    setSv(viewOf(race, Date.now()));
    const timers = new Set<number>();
    const id = window.setInterval(() => {
      const now = Date.now();
      tickRace(race, now);
      const v = viewOf(race, now);
      const t = window.setTimeout(() => {
        timers.delete(t);
        setSv(v);
      }, lag);
      timers.add(t);
    }, PUSH_MS);
    return () => {
      window.clearInterval(id);
      timers.forEach((t) => window.clearTimeout(t));
    };
  }, [race]);

  // my inputs reach the fake server `lag` ms later, and its answer comes back as late
  const actions = useMemo(
    () =>
      new Proxy({} as Actions, {
        get: (_, key) =>
          key === 'gameMove' || key === 'gameMoveQuiet'
            ? (m: PluggedMove) =>
                new Promise<boolean>((done) => {
                  if (m.kind !== 'sprint') return done(false);
                  window.setTimeout(() => {
                    const ok = takeInput(raceRef.current, 'me', m.move, Date.now());
                    window.setTimeout(() => done(ok), lag);
                  }, lag);
                })
            : key === 'rematch' || key === 'toLobby'
              ? async () => setRace(fresh())
              : async () => null,
      }),
    [],
  );

  // my car wears this phone's picks (every design open here), the bots one look each
  const myLook = useGameLook('sprint', 99);
  const base = previewView('sprint', sv, ids, { mode: raceMode, length: lengthId, traffic: heavy ? 'heavy' : 'normal' }, sv.phase === 'over' ? { places: sv.places } : null, null);
  const view = { ...base, players: base.players.map((p, i) => ({ ...p, look: p.id === 'me' ? myLook : BOT_LOOKS[(i - 1 + BOT_LOOKS.length) % BOT_LOOKS.length] })) };
  return <SprintTable view={view} actions={actions} bubbles={[]} auth={auth} />;
}
