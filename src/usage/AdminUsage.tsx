import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { api, errorText } from '../lib/api';
import { cx } from '../lib/cards';
import { getLang } from '../lib/i18n/lang';
import { USAGE_LIMITS, USAGE_WARN, type AdminUsage as Usage, type UsageBar, type UsageLimits } from '../types';
import '../styles/usage.css';

type Id = keyof UsageLimits;
const SITES: { name: string; what: string; link: string; ids: Id[] }[] = [
  { name: 'Render', what: 'The game server', link: 'https://dashboard.render.com/', ids: ['renderGb', 'renderHours', 'cpuPct', 'memoryMb'] },
  { name: 'MongoDB', what: 'The database', link: 'https://cloud.mongodb.com/', ids: ['dbOps', 'dbMb'] },
  { name: 'Vercel', what: 'Both apps', link: 'https://vercel.com/dashboard', ids: ['vercelFiles', 'vercelGb'] },
];
const NAMES: Record<Id, { label: string; unit: string; full: string }> = {
  renderGb: { label: 'Data sent this month', unit: 'GB', full: 'The game stops until next month, or costs extra' },
  renderHours: { label: 'Hours awake this month', unit: 'h', full: 'The game stops until next month' },
  cpuPct: { label: 'Processor, busiest 5 minutes', unit: '%', full: 'Games get slow' },
  memoryMb: { label: 'Memory, highest', unit: 'MB', full: 'The server restarts' },
  dbOps: { label: 'Reads and writes in one second, highest', unit: '', full: 'The database slows down' },
  dbMb: { label: 'Space used', unit: 'MB', full: 'New games may not be saved' },
  vercelFiles: { label: 'Files downloaded this month', unit: '', full: 'The apps can be paused' },
  vercelGb: { label: 'Data downloaded this month', unit: 'GB', full: 'The apps can be paused' },
};
const RENDER_SAYS: Record<Usage['render'], string> = {
  missing: 'Counted by our own server. Add a read-only Render key to see Render’s own number.',
  ok: 'Data is Render’s own number, up to an hour late.',
  refused: 'Render refused the key. Our own count is shown.',
  failed: 'Render didn’t answer. Our own count is shown.',
};

const num = (n: number) => n.toLocaleString('en-IN', { maximumFractionDigits: n < 10 ? 2 : n < 100 ? 1 : 0 });
const withUnit = (n: number, unit: string) => (unit === '%' ? `${num(n)}%` : unit ? `${num(n)} ${unit}` : num(n));
const size = (bytes: number) => (bytes >= 1e9 ? `${num(bytes / 1e9)} GB` : bytes >= 1e6 ? `${num(bytes / 1e6)} MB` : `${num(bytes / 1e3)} KB`);
const date = (iso: string) => new Date(iso.length === 10 ? `${iso}T12:00:00Z` : iso).toLocaleDateString(getLang() === 'hi' ? 'hi-IN' : 'en-IN', { day: 'numeric', month: 'short', timeZone: 'Asia/Kolkata' });
const hour = (h: number) => `${h % 12 || 12} ${h < 12 ? 'AM' : 'PM'}`;

/** how full a bar is (%); a month that will pass its limit is at least yellow */
const pct = (b: UsageBar) => ((b.used ?? 0) / b.limit) * 100;
const level = (b: UsageBar) => (pct(b) >= USAGE_WARN.near ? 'near' : pct(b) >= USAGE_WARN.soon || b.fullOn ? 'soon' : 'ok');

/** the limits that need a look; loaded once when the admin page opens, for the mark on its tab */
export function useUsageWarnings(token: string | null | undefined): number {
  const [n, setN] = useState(0);
  useEffect(() => {
    let off = false;
    api<Usage>('/admin/usage', { token }).then((u) => !off && setN(u.bars.filter((b) => level(b) !== 'ok').length), () => undefined);
    return () => void (off = true);
  }, [token]);
  return n;
}

function Bar({ b }: { b: UsageBar }) {
  const { label, unit, full } = NAMES[b.id];
  const at = level(b);
  return (
    <div className={cx('hu-bar', at)}>
      <div className="hu-row">
        <span className="hu-label">
          <span>{label}</span> {b.estimate && <em>about</em>}
        </span>
        {b.used === null ? (
          <b>unknown</b>
        ) : (
          <b data-no-translate>
            {withUnit(b.used, '')} / {withUnit(b.limit, unit)}
          </b>
        )}
      </div>
      <div className="hu-meter" role="img" aria-label={`${Math.round(pct(b))}%`}>
        <i style={{ width: `${Math.min(100, pct(b))}%` }} />
      </div>
      <div className="hu-row hu-small">
        <span>
          {b.kind === 'peak' && <span>Last 7 days</span>}
          {b.kind === 'now' && <span>Right now</span>}
          {b.kind === 'month' &&
            (b.fullOn ? (
              <>
                <span>{b.used !== null && b.used >= b.limit ? 'Limit reached' : 'Full on about'}</span> {(b.used ?? 0) < b.limit && <b data-no-translate>{date(b.fullOn)}</b>}
              </>
            ) : b.expect === null ? (
              <span>Too early to guess the month</span>
            ) : (
              <>
                <span>By month end, about</span> <b data-no-translate>{withUnit(b.expect, unit)}</b>
              </>
            ))}
        </span>
        <span data-no-translate>{Math.round(pct(b))}%</span>
      </div>
      {at !== 'ok' && (
        <p className="hu-small hu-full">
          <span>If it fills up:</span> <span>{full}</span>
        </p>
      )}
    </div>
  );
}

/** changing the limits when a plan changes */
function Limits({ limits, onSave, onClose }: { limits: UsageLimits; onSave: (change: Partial<UsageLimits>) => Promise<void>; onClose: () => void }) {
  const [draft, setDraft] = useState(() => Object.fromEntries(Object.entries(limits).map(([k, v]) => [k, String(v)])) as Record<Id, string>);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const save = async (e: FormEvent) => {
    e.preventDefault();
    const change = Object.fromEntries((Object.keys(NAMES) as Id[]).filter((k) => Number(draft[k]) !== limits[k]).map((k) => [k, Number(draft[k])]));
    if (Object.values(change).some((v) => !(v > 0))) return setError('A limit must be a number above 0');
    if (Object.keys(change).length === 0) return onClose();
    setBusy(true);
    try {
      await onSave(change);
      onClose();
    } catch (err) {
      setError(errorText(err));
      setBusy(false);
    }
  };
  return (
    <form className="panel hu-box" onSubmit={(e) => void save(e)}>
      <h3>Change limits</h3>
      <p className="hu-small">Change these when you change a plan. This does not change the plan itself.</p>
      {SITES.map((s) => (
        <fieldset key={s.name} className="hu-fields">
          <legend data-no-translate>{s.name}</legend>
          {s.ids.map((id) => (
            <label key={id}>
              <span>
                <span>{NAMES[id].label}</span> <span data-no-translate>{NAMES[id].unit && `(${NAMES[id].unit})`}</span>
              </span>
              <input inputMode="decimal" value={draft[id]} onChange={(e) => setDraft({ ...draft, [id]: e.target.value.replace(/[^\d.]/g, '') })} />
            </label>
          ))}
        </fieldset>
      ))}
      {error && <p className="form-error">{error}</p>}
      <div className="hu-btns">
        <button type="button" className="btn small ghost" onClick={() => setDraft(Object.fromEntries(Object.entries(USAGE_LIMITS).map(([k, v]) => [k, String(v)])) as Record<Id, string>)}>
          Free plan limits
        </button>
        <button type="button" className="btn small ghost" onClick={onClose}>
          Cancel
        </button>
        <button type="submit" className="btn small" disabled={busy}>
          Save
        </button>
      </div>
    </form>
  );
}

/** what sent this month's data, the busiest hours and the last days */
function Where({ u }: { u: Usage }) {
  const { api: fromApi, live, db } = u.split;
  const all = Math.max(1, fromApi + live + db);
  const parts = [
    { label: 'Live games', n: live, c: 'live' },
    { label: 'Opening pages and lists', n: fromApi, c: 'api' },
    { label: 'Database and other sites', n: db, c: 'db' },
  ];
  const busy = u.hours.map((n, h) => ({ n, h })).filter((x) => x.n > 0).sort((a, b) => b.n - a.n).slice(0, 3);
  const total = (d: Usage['days'][number]) => d.render ?? d.api + d.live + d.db;
  const most = Math.max(1, ...u.days.map(total));
  return (
    <section className="panel hu-box">
      <h3>What sends the data</h3>
      <div className="hu-split" aria-hidden>
        {parts.map((p) => (
          <i key={p.c} className={p.c} style={{ width: `${(p.n / all) * 100}%` }} />
        ))}
      </div>
      <ul className="hu-list">
        {parts.map((p) => (
          <li key={p.c}>
            <i className={p.c} aria-hidden />
            <span>{p.label}</span>
            <b data-no-translate>
              {size(p.n)} · {Math.round((p.n / all) * 100)}%
            </b>
          </li>
        ))}
      </ul>
      {busy.length > 0 && (
        <p className="hu-small">
          <span>Busiest hours</span> <b data-no-translate>{busy.map((x) => hour(x.h)).join(', ')}</b>
        </p>
      )}
      <h4>Data by day</h4>
      <ol className="hu-days">
        {u.days.map((d) => (
          <li key={d.day}>
            <span data-no-translate>{date(d.day)}</span>
            <span className="hu-day" aria-hidden>
              <i style={{ width: `${(total(d) / most) * 100}%` }} />
            </span>
            <b data-no-translate>{size(total(d))}</b>
          </li>
        ))}
      </ol>
    </section>
  );
}

/** admins: how close Render, MongoDB and Vercel are to their limits */
export function AdminUsage({ token }: { token: string | null | undefined }) {
  const [u, setU] = useState<Usage | null>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [edit, setEdit] = useState(false);
  const load = useCallback(async () => {
    setBusy(true);
    try {
      setU(await api<Usage>('/admin/usage', { token }));
      setError('');
    } catch (err) {
      setError(errorText(err));
    } finally {
      setBusy(false);
    }
  }, [token]);
  useEffect(() => void load(), [load]);

  const bars = new Map(u?.bars.map((b) => [b.id, b]));
  const warn = u?.bars.filter((b) => level(b) !== 'ok') ?? [];
  return (
    <div className="hu-page">
      <div className="hu-top">
        <span className="hu-small">
          {u?.since && (
            <>
              <span>Counting since</span> <b data-no-translate>{date(u.since)}</b>
            </>
          )}
        </span>
        <button type="button" className="btn small ghost" disabled={!u} onClick={() => setEdit(!edit)}>
          Change limits
        </button>
        <button type="button" className="btn small ghost" disabled={busy} onClick={() => void load()}>
          ↻ Refresh
        </button>
      </div>
      {error && <p className="form-error">{error}</p>}
      {!u && !error && <p className="hu-small">Loading…</p>}
      {u && edit && (
        <Limits limits={u.limits} onClose={() => setEdit(false)} onSave={async (body) => setU(await api<Usage>('/admin/usage/limits', { method: 'PUT', body, token }))} />
      )}
      {u && (
        <>
          <p className={cx('hu-sum', warn.some((b) => level(b) === 'near') ? 'near' : warn.length > 0 ? 'soon' : 'ok')}>
            {warn.length === 0 ? <span>✅ Everything is inside its limits</span> : <span>{`⚠️ ${warn.length} ${warn.length === 1 ? 'limit needs' : 'limits need'} a look`}</span>}
          </p>
          <div className="hu-grid">
            {SITES.map((s) => (
              <section key={s.name} className="panel hu-box">
                <h3>
                  <span data-no-translate>{s.name}</span> <small>{s.what}</small>
                </h3>
                {s.ids.map((id) => bars.has(id) && <Bar key={id} b={bars.get(id)!} />)}
                {s.name === 'Render' && <p className="hu-small">{RENDER_SAYS[u.render]}</p>}
                {s.name === 'Vercel' && <p className="hu-small">Our own guess, from phones that got a new version. Vercel’s site has the exact number.</p>}
                <a className="hu-link" href={s.link} target="_blank" rel="noreferrer">
                  <span>See more on</span> <span data-no-translate>{s.name} ↗</span>
                </a>
              </section>
            ))}
            <Where u={u} />
          </div>
        </>
      )}
    </div>
  );
}
