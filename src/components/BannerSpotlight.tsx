// A new admin announcement opens once as a big card on Home, so nobody misses it; the bar stays on top until closed
import { useEffect, useState } from 'react';
import '../styles/banner-spotlight.css';
import { useLang } from '../lib/i18n/lang';
import type { AppBanner } from '../types';
import { Backdrop } from './Overlays';

const SEEN_KEY = 'bluff.bannerSeen';

const seenKey = (): string | null => {
  try {
    return localStorage.getItem(SEEN_KEY);
  } catch {
    return null;
  }
};

export function BannerSpotlight({ banner }: { banner: AppBanner | null }) {
  const lang = useLang();
  const key = banner ? `${banner.kind}:${banner.text}` : null;
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!key || seenKey() === key) return;
    let t: ReturnType<typeof setTimeout>;
    // waits for other popups (daily bonus, gifts) to close first
    const tryOpen = () => {
      if (document.querySelector('.backdrop')) t = setTimeout(tryOpen, 1500);
      else setOpen(true);
    };
    t = setTimeout(tryOpen, 900);
    return () => clearTimeout(t);
  }, [key]);

  if (!open || !banner || !key) return null;
  const close = () => {
    try {
      localStorage.setItem(SEEN_KEY, key);
    } catch {
      // private mode: shown again next visit
    }
    setOpen(false);
  };
  const hi = lang === 'hi' && !!banner.textHi?.trim();
  const warn = banner.kind === 'warn';
  return (
    <Backdrop center onClose={close}>
      <div className={`banner-spot ${warn ? 'warn' : 'info'}`} onClick={(e) => e.stopPropagation()} role="alertdialog" aria-labelledby="banner-spot-title">
        <span className="banner-spot-icon" aria-hidden>
          {warn ? '⚠️' : '📣'}
        </span>
        <h3 id="banner-spot-title">{warn ? 'Important' : 'Announcement'}</h3>
        <p data-no-translate lang={hi ? 'hi' : 'en'}>
          {hi ? banner.textHi : banner.text}
        </p>
        <button type="button" className="btn primary block" onClick={close}>
          Got it
        </button>
      </div>
    </Backdrop>
  );
}
