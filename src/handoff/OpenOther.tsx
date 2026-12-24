import { useId, type MouseEvent } from 'react';
import { cx } from '../lib/cards';
import { isInstalled, isIos } from '../lib/install';
import { useLang } from '../lib/i18n/lang';
import { loadAuthToken, loadTabSession } from '../lib/storage';
import { APP_NAMES, OTHER, otherLink, sendKey } from './link';
import '../styles/handoff.css';

/** the other app's phone, held its way, with turn arrows */
function TurnPhone({ size = 20 }: { size?: number }) {
  const id = useId();
  return (
    <svg className="other-phone" width={size} height={size} viewBox="0 0 24 24" focusable="false" aria-hidden>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#3ee6ff" />
          <stop offset="1" stopColor="#8f6bff" />
        </linearGradient>
      </defs>
      <g transform={OTHER === 'wide' ? 'rotate(90 12 12)' : undefined}>
        <rect x="7.6" y="4.4" width="8.8" height="15.2" rx="2.3" fill="#1b1035" stroke="#fff" strokeWidth="1.7" />
        <rect x="9.6" y="6.8" width="4.8" height="9.2" rx="0.9" fill={`url(#${id})`} />
        <path d="M11 17.7h2" stroke="#fff" strokeWidth="1.1" strokeLinecap="round" />
      </g>
      <g fill="none" stroke="#ffd75e" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
        <path d="M17.6 2.4a9.8 9.8 0 0 1 4 5.2M22.4 4.7l-.8 2.9-2.8-.9" />
        <path d="M6.4 21.6a9.8 9.8 0 0 1-4-5.2M1.6 19.3l.8-2.9 2.8.9" />
      </g>
    </svg>
  );
}

/**
 * opens the other app (Wide ↔ Upright) with my login and, at a table, my seat.
 * pill: Home's top bar and the lobby's settings panel · icon: a lobby's top bar · row: Settings and the lobby page · menu: a button in the table's ⋯ menu ·
 * title: beside that menu's title (a low Wide screen has no room for one more button)
 */
export function OpenOther({ place }: { place: 'pill' | 'icon' | 'row' | 'menu' | 'title' }) {
  // the link carries the language
  useLang();
  const name = APP_NAMES[OTHER];

  // the key joins the link only while the tap uses it, so a copied link never carries one
  const go = (e: MouseEvent<HTMLAnchorElement>) => {
    const a = e.currentTarget;
    // an installed iPhone app shows the other app over itself and keeps its place; elsewhere the whole page moves on
    // (out of the Wide app's turned frame too), and Android hands it to the other app when that is installed
    const over = isIos() && isInstalled();
    a.href = otherLink(sendKey(), over);
    a.target = over ? '_blank' : '_top';
    window.setTimeout(() => (a.href = otherLink()), 0);
  };
  const link = {
    href: otherLink(),
    target: '_top',
    rel: 'noopener',
    // lib/orientation.ts (Wide) keeps full screen out of this tap
    'data-leaves': true,
    onClick: go,
    onAuxClick: (e: MouseEvent<HTMLAnchorElement>) => e.button === 1 && go(e),
  };

  if (place === 'pill' || place === 'icon') {
    return (
      <a {...link} className={cx(place === 'pill' ? 'other-pill' : 'icon-btn other-icon')} aria-label={`Open Game Baithak ${name}`}>
        <TurnPhone size={place === 'pill' ? 20 : 24} />
        {place === 'pill' && (
          <>
            <span aria-hidden data-no-translate>
              {name}
            </span>
            {/* instead, where this app's own tag had to go: beside the logo the name alone would read as this app's */}
            <span aria-hidden className="other-open">{`Open ${name}`}</span>
          </>
        )}
      </a>
    );
  }
  if (place === 'menu' || place === 'title') {
    return (
      <a {...link} className={place === 'menu' ? 'btn block other-menu' : 'other-pill'}>
        <TurnPhone />
        <span>{`Continue in the ${name} app`}</span>
      </a>
    );
  }
  const seat = loadAuthToken() ? 'Your login and your seat come along' : 'Your seat comes along';
  return (
    <section className="panel notify-row other-row">
      <div className="setting-row">
        <TurnPhone size={30} />
        <div className="grow">
          <b>{`Switch to the ${name} app`}</b>
          <span>{loadTabSession() ? seat : `${OTHER === 'wide' ? 'For a phone held sideways' : 'For a phone held upright'}. Your login comes along`}</span>
        </div>
        <a {...link} className="other-pill">
          {`Open ${name}`}
        </a>
      </div>
    </section>
  );
}
