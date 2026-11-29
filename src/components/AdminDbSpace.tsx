import { cx } from "../lib/cards";
import { DB_SPACE_WARN_PCT, type AdminDbSpace as Space } from "../types";

/** bytes as MB: 2 decimals under 1 MB, 1 under 100, then whole */
function mb(bytes: number): string {
  const m = bytes / 1_048_576;
  return `${m < 1 ? m.toFixed(2) : m < 100 ? m.toFixed(1) : Math.round(m)} MB`;
}

/** admin Stats: database space against the free plan (red above DB_SPACE_WARN_PCT) and the biggest collections; unknown when the server can't tell */
export function AdminDbSpace({ space }: { space?: Space }) {
  const s = space?.stats ?? null;
  const top = space?.top ?? null;
  const pct = space && s ? (s.usedBytes / space.limitBytes) * 100 : 0;
  const warn = pct > DB_SPACE_WARN_PCT;
  const max = Math.max(1, ...(top ?? []).map((c) => c.bytes));
  return (
    <section className="panel as-panel">
      <h3>Database space</h3>
      <div className={cx("as-db-meter", warn && "warn")} aria-hidden>
        <i style={{ width: `${Math.min(100, pct)}%` }} />
      </div>
      <dl className="as-facts">
        <div className={cx("as-fact", "as-db-used", warn && "warn")}>
          <dt>Used</dt>
          {space && s ? (
            <dd data-no-translate>
              {mb(s.usedBytes)} / {mb(space.limitBytes)} · {Math.round(pct)}%
            </dd>
          ) : (
            <dd>unknown</dd>
          )}
        </div>
        {s && (
          <>
            <Fact label="Data" value={mb(s.dataBytes)} />
            <Fact label="Indexes" value={mb(s.indexBytes)} />
            <Fact label="On disk" value={mb(s.storageBytes)} />
            <Fact
              label="Documents"
              value={s.objects.toLocaleString("en-IN")}
            />
          </>
        )}
      </dl>
      <p className="muted small as-db-sub">Biggest collections</p>
      {top ? (
        <ol className="as-top">
          {top.map((c) => (
            <li key={c.name}>
              <span className="as-top-name" data-no-translate>
                {c.name}
              </span>
              <span className="as-top-bar" aria-hidden>
                <i style={{ width: `${(c.bytes / max) * 100}%` }} />
              </span>
              <b className="as-num" data-no-translate>
                {mb(c.bytes)}
              </b>
            </li>
          ))}
        </ol>
      ) : (
        <p className="muted small as-db-sub">unknown</p>
      )}
    </section>
  );
}

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <div className="as-fact">
      <dt>{label}</dt>
      <dd data-no-translate>{value}</dd>
    </div>
  );
}
