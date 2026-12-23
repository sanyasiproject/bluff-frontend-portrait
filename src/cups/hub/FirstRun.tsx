// The first time this phone sees a running cup: three picture cards (wait for your match · tap ▶ when it glows · win to go on);
// an open cup has its own three (tap Play now · play with whoever is here · best games count)
import { useState } from 'react';
import { devFirstRun } from './dev';
import { markSeen, wasSeen } from './util';

const KEY = 'firstRun';
const OPEN_KEY = 'firstOpen';

/** an hourglass beside a little bracket */
const Wait = () => (
  <svg viewBox="0 0 96 64" aria-hidden>
    <path d="M10 14h16v8h10M10 34h16v-12M36 22h12" fill="none" stroke="rgba(255,255,255,0.45)" strokeWidth="3" strokeLinecap="round" />
    <path d="M10 44h16v8h10M10 64h16v-12M36 52h12" fill="none" stroke="rgba(255,255,255,0.25)" strokeWidth="3" strokeLinecap="round" transform="translate(0 -10)" />
    <g transform="translate(58 8)">
      <path d="M2 0h28v6c0 8-9 12-9 20s9 12 9 20v6H2v-6c0-8 9-12 9-20S2 14 2 6z" fill="rgba(62,230,255,0.16)" stroke="#3ee6ff" strokeWidth="2.5" strokeLinejoin="round" />
      <path d="M8 8h16c-2 6-8 8-8 13c0-5-6-7-8-13zM7 46c2-6 9-8 9-13c0 5 7 7 9 13z" fill="#ffc531" />
    </g>
  </svg>
);

/** a gold ▶ button with rays */
const Glow = () => (
  <svg viewBox="0 0 96 64" aria-hidden>
    {Array.from({ length: 12 }, (_, i) => (
      <path key={i} d="M48 6v-6" stroke="#ffd75e" strokeWidth="3" strokeLinecap="round" opacity="0.7" transform={`rotate(${i * 30} 48 32) translate(0 -4)`} />
    ))}
    <circle cx="48" cy="32" r="21" fill="url(#cup-fr-gold)" stroke="#fff6c8" strokeWidth="2" />
    <path d="M43 22l14 10-14 10z" fill="#3a2400" />
    <defs>
      <radialGradient id="cup-fr-gold" cx="40%" cy="35%" r="70%">
        <stop offset="0" stopColor="#ffe9a0" />
        <stop offset="0.6" stopColor="#ffc531" />
        <stop offset="1" stopColor="#ff9a1a" />
      </radialGradient>
    </defs>
  </svg>
);

/** steps up to a trophy */
const Climb = () => (
  <svg viewBox="0 0 96 64" aria-hidden>
    <path d="M8 58h18v-12h18v-12h18v-12" fill="none" stroke="rgba(157,255,90,0.85)" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M56 16l6-6 6 6" fill="none" stroke="rgba(157,255,90,0.85)" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
    <g transform="translate(66 14)">
      <path d="M2 2h22c0 13-4 19-11 20C6 21 2 15 2 2z" fill="#ffc531" stroke="#fff1b0" strokeWidth="1.5" />
      <path d="M2 6c-6 0-6 9 1 10M24 6c6 0 6 9-1 10" fill="none" stroke="#ffc531" strokeWidth="2.5" />
      <rect x="10" y="22" width="6" height="8" fill="#e09a10" />
      <rect x="5" y="30" width="16" height="5" rx="1.5" fill="#ffab1a" />
    </g>
  </svg>
);

/** three faces round a small table */
const Table = () => (
  <svg viewBox="0 0 96 64" aria-hidden>
    <ellipse cx="48" cy="38" rx="25" ry="12" fill="#8b5cff" stroke="#c9b4ff" strokeWidth="2" />
    <path d="M41 36l7-5 7 5-7 5z" fill="#ffc531" />
    {[
      [16, 30, '#3ee6ff'],
      [48, 12, '#ff4fa3'],
      [80, 30, '#9dff5a'],
    ].map(([x, y, c]) => (
      <g key={String(x)} transform={`translate(${x} ${y})`}>
        <circle r="9" fill={String(c)} />
        <circle cx="-3" cy="-1" r="1.4" fill="#1a0f48" />
        <circle cx="3" cy="-1" r="1.4" fill="#1a0f48" />
        <path d="M-3.4 3c2 2.4 4.8 2.4 6.8 0" fill="none" stroke="#1a0f48" strokeWidth="1.6" strokeLinecap="round" />
      </g>
    ))}
  </svg>
);

const OPEN_CARDS = [
  { art: <Glow />, title: 'Tap Play now', line: 'Any time while it is open' },
  { art: <Table />, title: 'Play who is here', line: 'A new game each time' },
  { art: <Climb />, title: 'Your best 5 count', line: 'Play 3 to win coins' },
];

const CARDS = [
  { art: <Wait />, title: 'Wait for your match', line: 'We tell you when it starts' },
  { art: <Glow />, title: 'Tap ▶ when it glows', line: 'Join before the clock runs out' },
  { art: <Climb />, title: 'Win to go on', line: 'All the way to the trophy' },
];

/** shown until "Got it" (once per phone; open: an open cup's cards) */
export function FirstRun({ open = false }: { open?: boolean }) {
  const key = open ? OPEN_KEY : KEY;
  const [show, setShow] = useState(() => devFirstRun() || !wasSeen(key));
  if (!show) return null;
  const done = () => {
    markSeen(key);
    setShow(false);
  };
  return (
    <section className="cup-first" aria-label="How a cup goes">
      <header className="cup-first-head">
        <b>How a cup goes</b>
        <button type="button" className="btn small primary cup-first-ok" onClick={done}>
          Got it
        </button>
      </header>
      <ol className="cup-first-cards">
        {(open ? OPEN_CARDS : CARDS).map((c, i) => (
          <li key={c.title} className="cup-first-card" style={{ animationDelay: `${i * 120}ms` }}>
            <i className="cup-first-no">{i + 1}</i>
            <span className="cup-first-art">{c.art}</span>
            <b>{c.title}</b>
            <small>{c.line}</small>
          </li>
        ))}
      </ol>
    </section>
  );
}
