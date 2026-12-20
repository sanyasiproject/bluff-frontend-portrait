import { useEffect, useState } from 'react';
import { PRESET_NAME_MAX, PRESETS_PER_GAME, gameInfo, seatLimitOf, seatRulesOf, type RoomPreset, type RoomView } from '../types';
import type { Auth } from '../useAuth';
import type { Actions } from '../useBluff';
import { deletePreset, listPresets, savePreset } from '../lib/presets';
import { Backdrop } from './Overlays';

// Host lobby tools: 🔒 lock the room with a PIN, and ⭐ saved settings (presets)

export function RoomPrivacy({ view, actions, auth }: { view: RoomView; actions: Actions; auth: Auth }) {
  const [pinOpen, setPinOpen] = useState(false);
  const [presetsOpen, setPresetsOpen] = useState(false);
  const locked = !!view.locked;
  return (
    <section className="panel room-privacy">
      <div className="setting-row">
        <div className="grow">
          <b>{locked ? '🔒 Locked with PIN' : '🔓 Open room'}</b>
          <span>{locked && view.pin ? `PIN ${view.pin} · only you see it; invites carry it` : 'Anyone with the code can join'}</span>
        </div>
        <button className="btn small" onClick={() => setPinOpen(true)}>
          {locked ? 'Change' : '🔒 Lock with PIN'}
        </button>
      </div>
      <button className="btn ghost block" onClick={() => setPresetsOpen(true)}>
        ⭐ Presets · save or load settings
      </button>
      {pinOpen && <PinEditor current={view.pin ?? null} onSave={(pin) => actions.setPin(pin)} onClose={() => setPinOpen(false)} />}
      {presetsOpen && <PresetsSheet view={view} actions={actions} auth={auth} onClose={() => setPresetsOpen(false)} />}
    </section>
  );
}

function PinEditor({ current, onSave, onClose }: { current: string | null; onSave: (pin: string | null) => Promise<unknown>; onClose: () => void }) {
  const [pin, setPin] = useState(current ?? '');
  const save = async (v: string | null) => {
    await onSave(v);
    onClose();
  };
  return (
    <Backdrop center onClose={onClose}>
      <div className="confirm-box pin-sheet">
        <h3>🔒 Room PIN</h3>
        <p className="muted small">4 digits. Friends need it to join; your invite link carries it.</p>
        <input className="input pin-input" inputMode="numeric" autoComplete="off" maxLength={4} aria-label="Room PIN" placeholder="1234" value={pin} onChange={(e) => setPin(e.target.value.replace(/\D/g, '').slice(0, 4))} />
        <div className="confirm-actions">
          {current ? (
            <button className="btn ghost" onClick={() => void save(null)}>
              🔓 Remove PIN
            </button>
          ) : (
            <button className="btn ghost" onClick={onClose}>
              Cancel
            </button>
          )}
          <button className="btn primary" disabled={pin.length !== 4 || pin === current} onClick={() => void save(pin)}>
            {current ? 'Change' : 'Lock'}
          </button>
        </div>
      </div>
    </Backdrop>
  );
}

function PresetsSheet({ view, actions, auth, onClose }: { view: RoomView; actions: Actions; auth: Auth; onClose: () => void }) {
  const token = auth.user ? auth.token : null;
  const game = view.config.game;
  const [list, setList] = useState<RoomPreset[] | null>(null);
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const bots = view.players.filter((p) => p.bot).length;
  const run = async (fn: () => Promise<RoomPreset[]>) => {
    setError('');
    try {
      setList(await fn());
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong');
    }
  };
  useEffect(() => void run(() => listPresets(token, game)), [token, game]);
  const load = async (p: RoomPreset) => {
    await actions.setConfig(p.config);
    // seat the preset's bots in free seats (the table's seats: up to 8 casual, 5 ranked or Pair up)
    const free = Math.max(0, seatLimitOf(p.game, seatRulesOf(p.config, !!view.cupMatch)) - view.players.length);
    for (let i = bots; i < Math.min(p.bots, bots + free); i++) await actions.addBot();
    actions.toast(`⭐ Loaded ${p.name}`);
    onClose();
  };
  const full = (list?.length ?? 0) >= PRESETS_PER_GAME && !list?.some((p) => p.name === name.trim());
  return (
    <Backdrop onClose={onClose}>
      <h3>{`⭐ Presets · ${gameInfo(game).name}`}</h3>
      <p className="muted small">{token ? 'Saved on your account' : 'Saved on this phone (log in to keep them on your account)'}</p>
      {list === null ? (
        <p className="muted small">Loading…</p>
      ) : list.length === 0 ? (
        <p className="muted small">No presets yet.</p>
      ) : (
        <ul className="player-list preset-list">
          {list.map((p) => (
            <li key={p.id} className="player-row">
              <span className="grow" data-no-translate>
                {p.name}
              </span>
              <button className="btn small primary" onClick={() => void load(p)}>
                Load
              </button>
              <button className="icon-btn" aria-label={`Delete ${p.name}`} onClick={() => void run(() => deletePreset(token, p))}>
                🗑️
              </button>
            </li>
          ))}
        </ul>
      )}
      <p className="label">⭐ Save these settings</p>
      <div className="join-row">
        <input className="input" maxLength={PRESET_NAME_MAX} placeholder="e.g. Sunday Ludo" aria-label="Preset name" value={name} onChange={(e) => setName(e.target.value)} />
        <button className="btn" disabled={!name.trim() || full} onClick={() => void run(() => savePreset(token, name.trim(), view.config, bots)).then(() => setName(''))}>
          Save
        </button>
      </div>
      {full && <p className="muted small">{`Up to ${PRESETS_PER_GAME} presets per game: delete one first`}</p>}
      {error && <p className="error-text small">{error}</p>}
      <button className="btn ghost block" onClick={onClose}>
        Close
      </button>
    </Backdrop>
  );
}
