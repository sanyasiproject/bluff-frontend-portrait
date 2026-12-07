import { useCallback, useEffect, useState } from 'react';
import { api, errorText } from '../lib/api';
import { timeAgo } from '../lib/dates';
import { GAME_CATALOG, type AdminAuditEntry, type AdminSettingsResponse, type AppMaintenance, type AppSettings, type GameKind, type GameSwitch, type SettingsPatch } from '../types';
import type { Auth } from '../useAuth';
import { BannerEditor, bannerDraft, diffSwitches, GameSwitchRow, GameSwitchSheet, MaintenanceEditor, type BannerDraft } from './AdminSwitchParts';
import { addChatDiff, ChatEditor, chatOf } from './AdminChatSwitches';
import { addBlockedDiff, blockedText, BlockedWordsEditor } from './AdminBlockedWords';
import { ConfirmBox } from './ConfirmBox';

/** saves a patch of the remote switches; the answer is the whole saved state */
export const saveSwitches = (token: string | null, patch: SettingsPatch) => api<AdminSettingsResponse>('/admin/settings', { method: 'PUT', body: patch, token });

/** admin ⚙️ Switches: per game on/off, hidden, NEW and option defaults; the Home banner; maintenance; one Save with a confirm */
export function AdminSwitches({ auth }: { auth: Auth }) {
  const [saved, setSaved] = useState<AppSettings | null>(null);
  const [audit, setAudit] = useState<AdminAuditEntry[]>([]);
  const [games, setGames] = useState<Record<GameKind, GameSwitch> | null>(null);
  const [banner, setBanner] = useState<BannerDraft>(bannerDraft(null));
  const [maint, setMaint] = useState<AppMaintenance>({ on: false });
  const [chat, setChat] = useState(chatOf(null));
  const [words, setWords] = useState('');
  const [open, setOpen] = useState<GameKind | null>(null);
  const [asking, setAsking] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [note, setNote] = useState('');

  const take = useCallback((r: AdminSettingsResponse) => {
    setSaved(r.settings);
    setAudit(r.audit ?? []);
    setGames(r.settings.games);
    setBanner(bannerDraft(r.settings.banner));
    setMaint(r.settings.maintenance ?? { on: false });
    setChat(chatOf(r.settings));
    setWords(blockedText(r.settings));
  }, []);

  const load = useCallback(() => {
    setError('');
    api<AdminSettingsResponse>('/admin/settings', { token: auth.token })
      .then(take)
      .catch((err) => setError(errorText(err)));
  }, [auth.token, take]);
  useEffect(load, [load]);

  if (saved && !saved.games) return <p className="form-error">This server has no remote switches yet</p>;
  if (!saved || !games) return <div className="as-wrap">{error ? <p className="form-error">{error}</p> : <p className="muted small">Loading…</p>}</div>;

  const { patch, lines } = diffSwitches(saved, games, banner, maint);
  addChatDiff(saved, chat, patch, lines);
  addBlockedDiff(saved, words, patch, lines);
  const dirty = lines.length > 0;

  const save = async () => {
    setAsking(false);
    setBusy(true);
    setError('');
    try {
      take(await saveSwitches(auth.token, patch));
      setNote('Saved. Every open app has the change now.');
    } catch (err) {
      setError(errorText(err));
    } finally {
      setBusy(false);
    }
  };

  const reset = () => {
    setGames(saved.games);
    setBanner(bannerDraft(saved.banner));
    setMaint(saved.maintenance);
    setChat(chatOf(saved));
    setWords(blockedText(saved));
    setNote('');
  };

  return (
    <div className="as-wrap sw-wrap">
      <MaintenanceEditor m={maint} onChange={setMaint} />
      <BannerEditor d={banner} onChange={setBanner} />
      <ChatEditor chat={chat} onChange={setChat} />
      <BlockedWordsEditor text={words} onChange={setWords} />

      <section className="panel as-panel">
        <h3>🎮 Games</h3>
        <p className="muted small">Off: no new games. Hidden: off Home lists, still joinable by code.</p>
        <ul className="sw-list">
          {GAME_CATALOG.map((g) => (
            <GameSwitchRow key={g.kind} kind={g.kind} sw={games[g.kind]} changed={!!patch.games?.[g.kind]} onOpen={() => setOpen(g.kind)} />
          ))}
        </ul>
      </section>

      <section className="panel as-panel">
        <h3>Last changes</h3>
        {audit.length === 0 ? (
          <p className="muted small">No changes yet</p>
        ) : (
          <ul className="sw-audit">
            {audit.slice(0, 8).map((a) => (
              <li key={a.id}>
                <span className="muted small">
                  <b data-no-translate>{a.by ?? 'An admin'}</b> · {timeAgo(a.at)}
                </span>
                <span className="sw-audit-lines" data-no-translate>
                  {a.changes.join('\n')}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>

      {error && <p className="form-error">{error}</p>}
      {note && !dirty && <p className="form-ok small">{note}</p>}

      {dirty && !open && !asking && (
        <div className="sw-savebar">
          <button type="button" className="btn ghost" disabled={busy} onClick={reset}>
            Undo
          </button>
          <button type="button" className="btn primary grow" disabled={busy} onClick={() => setAsking(true)}>
            {lines.length === 1 ? 'Save 1 change' : `Save ${lines.length} changes`}
          </button>
        </div>
      )}

      {open && (
        <GameSwitchSheet kind={open} sw={games[open]} onChange={(next) => setGames({ ...games, [open]: next })} onClose={() => setOpen(null)} />
      )}
      {asking && (
        <ConfirmBox
          title="Save these changes?"
          body={
            <span className="sw-confirm-lines" data-no-translate>
              {lines.join('\n')}
            </span>
          }
          action="Save for everyone"
          danger={!!patch.maintenance?.on || Object.values(patch.games ?? {}).some((p) => p.enabled === false)}
          onConfirm={() => void save()}
          onCancel={() => setAsking(false)}
        />
      )}
    </div>
  );
}
