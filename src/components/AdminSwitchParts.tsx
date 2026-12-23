// Pieces of the admin ⚙️ Switches tab: drafts and their diff, a game's row and sheet, the banner and maintenance editors
import type { CSSProperties } from 'react';
import { freeChoices } from '../fun/prices';
import { cx } from '../lib/cards';
import { BANNER_MAX, gameInfo, gameOpt, type AppBanner, type AppMaintenance, type BannerKind, type GameConfig, type GameKind, type GameSwitch, type SettingsPatch } from '../types';
import { Backdrop } from './Overlays';

export interface BannerDraft {
  on: boolean;
  text: string;
  textHi: string;
  kind: BannerKind;
  /** ms since epoch; null: until removed */
  until: number | null;
}

export const bannerDraft = (b: AppBanner | null): BannerDraft =>
  b ? { on: true, text: b.text, textHi: b.textHi ?? '', kind: b.kind, until: b.until ?? null } : { on: false, text: '', textHi: '', kind: 'info', until: null };

/** the banner a draft saves as; null: none */
export function bannerOf(d: BannerDraft): AppBanner | null {
  if (!d.on || !d.text.trim()) return null;
  return { text: d.text.trim(), kind: d.kind, ...(d.textHi.trim() ? { textHi: d.textHi.trim() } : {}), ...(d.until ? { until: d.until } : {}) };
}

const sameBanner = (a: AppBanner | null, b: AppBanner | null) =>
  (a?.text ?? '') === (b?.text ?? '') && (a?.textHi ?? '') === (b?.textHi ?? '') && (a?.kind ?? '') === (b?.kind ?? '') && (a?.until ?? 0) === (b?.until ?? 0);

const sameMaint = (a: AppMaintenance, b: AppMaintenance) => a.on === b.on && (a.text ?? '') === (b.text ?? '') && (a.textHi ?? '') === (b.textHi ?? '');

const optsKey = (o: GameConfig['opts'] | undefined) => JSON.stringify(Object.entries(o ?? {}).sort(([a], [b]) => a.localeCompare(b)));

const newText = (v: boolean | null | undefined) => (v === true ? 'NEW' : v === false ? 'not new' : 'NEW as the catalog');

/** what changed between the saved switches and the drafts: the PUT body and a line per change for the confirm popup */
export function diffSwitches(
  saved: { games: Record<GameKind, GameSwitch>; banner: AppBanner | null; maintenance: AppMaintenance },
  games: Record<GameKind, GameSwitch>,
  banner: BannerDraft,
  maint: AppMaintenance,
): { patch: SettingsPatch; lines: string[] } {
  const patch: SettingsPatch = {};
  const lines: string[] = [];
  for (const kind of Object.keys(games) as GameKind[]) {
    const a = saved.games[kind];
    const b = games[kind];
    const part: Partial<GameSwitch> = {};
    const name = gameInfo(kind).name;
    if (a.enabled !== b.enabled) (part.enabled = b.enabled), lines.push(`${name}: ${b.enabled ? 'on' : 'off'}`);
    if (a.hidden !== b.hidden) (part.hidden = b.hidden), lines.push(`${name}: ${b.hidden ? 'hidden' : 'shown'}`);
    if ((a.isNew ?? null) !== (b.isNew ?? null)) (part.isNew = b.isNew ?? null), lines.push(`${name}: ${newText(b.isNew)}`);
    if (optsKey(a.defaults) !== optsKey(b.defaults)) (part.defaults = b.defaults ?? {}), lines.push(`${name}: new option defaults`);
    if (Object.keys(part).length) patch.games = { ...patch.games, [kind]: part };
  }
  const nextBanner = bannerOf(banner);
  if (!sameBanner(saved.banner, nextBanner)) {
    patch.banner = nextBanner;
    lines.push(nextBanner ? `Banner: "${nextBanner.text}"` : 'Banner removed');
  }
  const m: AppMaintenance = { on: maint.on, ...(maint.text?.trim() ? { text: maint.text.trim() } : {}), ...(maint.textHi?.trim() ? { textHi: maint.textHi.trim() } : {}) };
  if (!sameMaint(saved.maintenance, m)) {
    patch.maintenance = m;
    lines.push(m.on === saved.maintenance.on ? 'Maintenance text' : m.on ? 'Maintenance ON: no new rooms' : 'Maintenance off');
  }
  return { patch, lines };
}

/** one game in the list: its state as chips; tap to change */
export function GameSwitchRow({ kind, sw, changed, onOpen }: { kind: GameKind; sw: GameSwitch; changed: boolean; onOpen: () => void }) {
  const g = gameInfo(kind);
  const isNew = sw.isNew ?? g.isNew ?? false;
  const opts = Object.keys(sw.defaults ?? {}).length;
  return (
    <li>
      <button type="button" className={cx('panel sw-row', !sw.enabled && 'off', changed && 'changed')} onClick={onOpen} style={{ '--from': g.colors[0] } as CSSProperties}>
        <span className="sw-emoji" aria-hidden>
          {g.emoji}
        </span>
        <span className="grow sw-name">
          <b>{g.name}</b>
          <span className="sw-chips">
            <span className={cx('sw-chip', sw.enabled ? 'ok' : 'bad')}>{sw.enabled ? 'On' : 'Off'}</span>
            {sw.hidden && <span className="sw-chip warn">Hidden</span>}
            {isNew && <span className="sw-chip new">NEW</span>}
            {opts > 0 && <span className="sw-chip">{opts === 1 ? '1 default' : `${opts} defaults`}</span>}
            {changed && <span className="sw-chip edit">Not saved</span>}
          </span>
        </span>
        <span className="chevron" aria-hidden>
          ›
        </span>
      </button>
    </li>
  );
}

export function Seg<T extends string>({ value, options, onPick, label }: { value: T; options: [T, string][]; onPick: (v: T) => void; label: string }) {
  return (
    <div className="mini-seg" role="group" aria-label={label}>
      {options.map(([v, text]) => (
        <button key={v} type="button" className={cx(v === value && 'on')} aria-pressed={v === value} onClick={() => onPick(v)}>
          {text}
        </button>
      ))}
    </div>
  );
}

/** a game's options as the lobby shows them, without the choices that cost coins: nobody pays for a choice the admin made */
function DefaultRows({ kind, opts, onPick }: { kind: GameKind; opts: GameConfig['opts']; onPick: (id: string, value: string | number | boolean) => void }) {
  const config = { game: kind, opts };
  const shown = gameInfo(kind).options.filter((o) => freeChoices(o).length > 1 && (!o.when || gameOpt(config, o.when.id) === o.when.value));
  return (
    <>
      {shown.map((o) => {
        const choices = freeChoices(o);
        const value = gameOpt<string | number | boolean>(config, o.id);
        if (choices.some((c) => c.hint)) {
          return (
            <div key={o.id}>
              <p className="label">{o.label}</p>
              <div className="seg">
                {choices.map((c) => (
                  <button key={String(c.value)} type="button" className={cx('option', c.value === value && 'on')} aria-pressed={c.value === value} onClick={() => c.value !== value && onPick(o.id, c.value)}>
                    <b>{c.label}</b>
                    <span>{c.hint ?? ''}</span>
                  </button>
                ))}
              </div>
            </div>
          );
        }
        return (
          <div key={o.id} className="setting-row stacked">
            <div className="grow">
              <b>{o.label}</b>
              {o.hint && <span>{o.hint}</span>}
            </div>
            <Seg label={o.label} value={String(value)} options={choices.map((c): [string, string] => [String(c.value), c.label])} onPick={(v) => v !== String(value) && onPick(o.id, choices.find((c) => String(c.value) === v)!.value)} />
          </div>
        );
      })}
    </>
  );
}

/** one game's switches and the option defaults its new rooms start with */
export function GameSwitchSheet({ kind, sw, onChange, onClose }: { kind: GameKind; sw: GameSwitch; onChange: (next: GameSwitch) => void; onClose: () => void }) {
  const g = gameInfo(kind);
  const newVal = sw.isNew === true ? 'yes' : sw.isNew === false ? 'no' : 'auto';
  const hasDefaults = Object.keys(sw.defaults ?? {}).length > 0;
  return (
    <Backdrop onClose={onClose}>
      <div className="sw-sheet">
        <h3>
          <span aria-hidden>{g.emoji}</span> {g.name}
        </h3>
        <div className="setting-row stacked">
          <div className="grow">
            <b>Game</b>
            <span>{sw.enabled ? 'New rooms and games allowed' : 'Off: no new games; running games finish'}</span>
          </div>
          <Seg label="Game on or off" value={sw.enabled ? 'on' : 'off'} options={[['on', 'On'], ['off', 'Off']]} onPick={(v) => onChange({ ...sw, enabled: v === 'on' })} />
        </div>
        <div className="setting-row stacked">
          <div className="grow">
            <b>On Home</b>
            <span>{sw.hidden ? 'Hidden from lists; still playable by code or invite' : 'Shown on Home and in the game picker'}</span>
          </div>
          <Seg label="Shown or hidden" value={sw.hidden ? 'hidden' : 'shown'} options={[['shown', 'Shown'], ['hidden', 'Hidden']]} onPick={(v) => onChange({ ...sw, hidden: v === 'hidden' })} />
        </div>
        <div className="setting-row stacked">
          <div className="grow">
            <b>NEW badge</b>
            <span>{`Catalog says: ${g.isNew ? 'NEW' : 'not new'}`}</span>
          </div>
          <Seg
            label="NEW badge"
            value={newVal}
            options={[['auto', 'Catalog'], ['yes', 'NEW'], ['no', 'Not new']]}
            onPick={(v) => onChange({ ...sw, isNew: v === 'auto' ? null : v === 'yes' })}
          />
        </div>
        <h4 className="sw-sub">New rooms start with</h4>
        {g.options.every((o) => freeChoices(o).length < 2) ? (
          <p className="muted small">This game has no options to preset.</p>
        ) : (
          <>
            <DefaultRows kind={kind} opts={sw.defaults ?? {}} onPick={(id, value) => onChange({ ...sw, defaults: { ...sw.defaults, [id]: value } })} />
            <button type="button" className="btn small ghost" disabled={!hasDefaults} onClick={() => onChange({ ...sw, defaults: {} })}>
              Reset to the game's own defaults
            </button>
          </>
        )}
        <button type="button" className="btn primary block" onClick={onClose}>
          Done
        </button>
      </div>
    </Backdrop>
  );
}

const ENDS: [string, number | null][] = [['No end', null], ['1 hour', 3_600_000], ['6 hours', 21_600_000], ['1 day', 86_400_000], ['3 days', 259_200_000], ['1 week', 604_800_000]];

/** the banner on top of Home: on/off, English and Hindi text, info or warning, when it ends */
export function BannerEditor({ d, onChange }: { d: BannerDraft; onChange: (d: BannerDraft) => void }) {
  const left = d.until ? d.until - Date.now() : null;
  return (
    <section className="panel as-panel">
      <div className="setting-row">
        <div className="grow">
          <h3>📣 Banner</h3>
          <span className="muted small">{d.on ? 'Shown on top of Home' : 'No banner'}</span>
        </div>
        <Seg label="Banner on or off" value={d.on ? 'on' : 'off'} options={[['on', 'On'], ['off', 'Off']]} onPick={(v) => onChange({ ...d, on: v === 'on' })} />
      </div>
      {d.on && (
        <>
          <label className="label" htmlFor="sw-b-en">English</label>
          <textarea id="sw-b-en" className="input sw-text" maxLength={BANNER_MAX} rows={2} value={d.text} onChange={(e) => onChange({ ...d, text: e.target.value })} />
          <label className="label" htmlFor="sw-b-hi">Hindi (optional)</label>
          <textarea id="sw-b-hi" className="input sw-text" lang="hi" maxLength={BANNER_MAX} rows={2} value={d.textHi} onChange={(e) => onChange({ ...d, textHi: e.target.value })} />
          <div className="setting-row">
            <b className="grow">Style</b>
            <Seg label="Banner style" value={d.kind} options={[['info', '📣 Info'], ['warn', '⚠️ Warning']]} onPick={(v) => onChange({ ...d, kind: v })} />
          </div>
          <p className="label">Ends</p>
          <div className="sw-ends">
            {ENDS.map(([text, ms]) => (
              <button key={text} type="button" className={cx('nt-chip', ms === null && !d.until && 'on')} onClick={() => onChange({ ...d, until: ms === null ? null : Date.now() + ms })}>
                {text}
              </button>
            ))}
          </div>
          {left !== null && (
            <p className={cx('small', left <= 0 ? 'form-error' : 'muted')} data-no-translate>
              {left <= 0 ? 'Already ended: pick a new end' : `Ends ${new Date(d.until!).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}`}
            </p>
          )}
        </>
      )}
    </section>
  );
}

/** maintenance: new rooms paused, a card on Home; the text is optional */
export function MaintenanceEditor({ m, onChange }: { m: AppMaintenance; onChange: (m: AppMaintenance) => void }) {
  return (
    <section className={cx('panel as-panel', m.on && 'sw-maint-on')}>
      <div className="setting-row">
        <div className="grow">
          <h3>🛠️ Maintenance</h3>
          <span className="muted small">{m.on ? 'No new rooms; rejoin still works' : 'Off: everything open'}</span>
        </div>
        <Seg label="Maintenance" value={m.on ? 'on' : 'off'} options={[['on', 'On'], ['off', 'Off']]} onPick={(v) => onChange({ ...m, on: v === 'on' })} />
      </div>
      {m.on && (
        <>
          <label className="label" htmlFor="sw-m-en">Card text (optional)</label>
          <textarea id="sw-m-en" className="input sw-text" maxLength={BANNER_MAX} rows={2} value={m.text ?? ''} onChange={(e) => onChange({ ...m, text: e.target.value })} />
          <label className="label" htmlFor="sw-m-hi">Hindi (optional)</label>
          <textarea id="sw-m-hi" className="input sw-text" lang="hi" maxLength={BANNER_MAX} rows={2} value={m.textHi ?? ''} onChange={(e) => onChange({ ...m, textHi: e.target.value })} />
        </>
      )}
    </section>
  );
}
