import { useState } from 'react';
import '../styles/app-ops.css';
import { activeBanner, bannerDismissed, dismissBanner } from '../lib/appSettings';
import { cx } from '../lib/cards';
import { useLang } from '../lib/i18n/lang';
import type { PublicSettings } from '../types';

/** the admin's message on top of Home; closed for this visit with ✕; Hindi text when the app is in Hindi */
export function AppBannerBar({ settings }: { settings: PublicSettings | null }) {
  const lang = useLang();
  const [, setClosed] = useState(0);
  const b = activeBanner(settings);
  if (!b || bannerDismissed(b)) return null;
  const hi = lang === 'hi' && !!b.textHi?.trim();
  return (
    <section className={cx('app-banner', b.kind === 'warn' && 'warn')} role={b.kind === 'warn' ? 'alert' : 'status'}>
      <span className="app-banner-icon" aria-hidden>
        {b.kind === 'warn' ? '⚠️' : '📣'}
      </span>
      <p className="grow" data-no-translate lang={hi ? 'hi' : 'en'}>
        {hi ? b.textHi : b.text}
      </p>
      <button
        type="button"
        className="app-banner-close"
        aria-label="Close"
        onClick={() => {
          dismissBanner(b);
          setClosed((n) => n + 1);
        }}
      >
        ✕
      </button>
    </section>
  );
}

/** maintenance: no new rooms for now; Rejoin still works */
export function MaintenanceCard({ settings }: { settings: PublicSettings }) {
  const lang = useLang();
  const m = settings.maintenance;
  const own = lang === 'hi' ? m.textHi?.trim() || m.text?.trim() : m.text?.trim();
  return (
    <section className="panel maint-card" role="status">
      <span className="maint-emoji" aria-hidden>
        🛠️
      </span>
      <div className="grow">
        <b>Quick maintenance</b>
        {own ? (
          <p className="muted small" data-no-translate>
            {own}
          </p>
        ) : (
          <p className="muted small">New rooms are paused for a few minutes. Games already running carry on.</p>
        )}
        <p className="muted small">You can still rejoin your room.</p>
      </div>
    </section>
  );
}
