// Small shared pieces of the cups screens: sides, games, status pills, countdowns, choices, sections, empty, loading, offline and error states
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { GameArt } from '../art/GameArt';
import { Avatar } from '../components/Avatar';
import { cx } from '../lib/cards';
import { gameInfo, type CupEntrant, type CupTeamView, type CupView, type GameKind } from '../types';
import { ENTRY_UI } from './entry/text';
import { useCupOnline, useServerNow } from './kit';

/** what a side needs to be named and drawn */
export type SideCup = Pick<CupView, 'entrants' | 'teams'>;

export const entrantOf = (cup: SideCup, id: string | null | undefined): CupEntrant | null => (id ? (cup.entrants.find((e) => e.id === id) ?? null) : null);
export const teamOf = (cup: SideCup, side: string | null | undefined): CupTeamView | null => (side ? (cup.teams.find((t) => t.id === side) ?? null) : null);

/** a side's people: the player (solo) or the team's two */
export function sideMembers(cup: SideCup, side: string | null | undefined): CupEntrant[] {
  const team = teamOf(cup, side);
  if (!team) {
    const e = entrantOf(cup, side);
    return e ? [e] : [];
  }
  return team.members.map((id) => entrantOf(cup, id)).filter((e): e is CupEntrant => e !== null);
}

/** a side's name: the player or the team; "?" until known */
export function sideLabel(cup: SideCup, side: string | null | undefined): string {
  if (!side) return '?';
  return teamOf(cup, side)?.name ?? entrantOf(cup, side)?.name ?? 'Someone';
}

/** my side is this one (solo: me; teams: I'm in it) */
export const isMySide = (cup: SideCup, side: string | null | undefined, meId: string | null | undefined): boolean =>
  !!side && !!meId && (side === meId || !!teamOf(cup, side)?.members.includes(meId));

// ---------- sides ----------

type AvSize = 'sm' | 'md' | 'lg' | 'xl';

/** a side's face: one avatar, two overlapping for a team (in its colour), a dashed spot until known */
export function SideAvatars({ cup, side, size = 'sm', className }: { cup: SideCup; side: string | null | undefined; size?: AvSize; className?: string }) {
  const team = teamOf(cup, side);
  const people = sideMembers(cup, side);
  if (people.length === 0)
    return (
      <span className={cx('cup-avs empty', `s-${size}`, className)} aria-hidden>
        <i>?</i>
      </span>
    );
  return (
    <span className={cx('cup-avs', team && 'team', `s-${size}`, className)} style={team ? ({ '--team': team.color } as CSSProperties) : undefined} aria-hidden>
      {people.map((p) => (
        <Avatar key={p.id} name={p.name} avatar={p.avatar} size={size} className={cx(p.left && 'gone')} />
      ))}
      {team && <b className="cup-team-emoji">{team.emoji}</b>}
    </span>
  );
}

/** a side in a line: face, name, and an optional score; mine is outlined, a winner gold, an out side grey */
export function SideChip({
  cup,
  side,
  meId,
  placeholder,
  score,
  win,
  out,
  size = 'sm',
  className,
}: {
  cup: SideCup;
  side: string | null | undefined;
  /** my account id: my side gets an outline and "You" */
  meId?: string | null;
  /** shown while the side isn't known ("Winner of Semi-final 1") */
  placeholder?: string;
  /** a series score or points at the right */
  score?: ReactNode;
  win?: boolean;
  out?: boolean;
  size?: AvSize;
  className?: string;
}) {
  const mine = isMySide(cup, side, meId);
  const team = teamOf(cup, side);
  const gone = !!side && sideMembers(cup, side).every((p) => p.left);
  return (
    <span className={cx('cup-side', `s-${size}`, mine && 'me', win && 'win', (out || gone) && 'out', !side && 'tbd', className)}>
      <SideAvatars cup={cup} side={side} size={size} />
      <span className="cup-side-name">
        {side ? (
          <b data-no-translate style={team ? ({ color: team.color } as CSSProperties) : undefined}>
            {sideLabel(cup, side)}
          </b>
        ) : (
          <i>{placeholder ?? 'To be decided'}</i>
        )}
        {mine && <em className="cup-you">You</em>}
      </span>
      {score !== undefined && score !== null && <span className="cup-side-score">{score}</span>}
    </span>
  );
}

// ---------- games ----------

/** a game's picture tile with its name; null: a surprise game, picked when the match is ready */
export function GameBadge({ game, size = 'md', label = true, className }: { game: GameKind | null | undefined; size?: 'xs' | 'sm' | 'md' | 'lg'; label?: boolean; className?: string }) {
  const info = game ? gameInfo(game) : null;
  return (
    <span className={cx('cup-game', `s-${size}`, !info && 'surprise', className)} title={info?.name ?? 'Surprise game'}>
      <span className="cup-game-art" aria-hidden>
        {info ? <GameArt kind={info.kind} /> : <GameArt kind="surprise" emoji="🎲" colors={['#8b5cff', '#ff4fa3']} />}
      </span>
      {label && <span className="cup-game-name">{info?.name ?? 'Surprise 🎲'}</span>}
    </span>
  );
}

// ---------- status ----------

export type CupPillKind = 'live' | 'ready' | 'done' | 'waiting' | 'out' | 'champion' | 'lobby' | 'bye';

const PILL_TEXT: Record<CupPillKind, string> = {
  live: 'LIVE',
  ready: 'READY',
  done: 'DONE ✓',
  waiting: 'WAITING',
  out: 'OUT',
  champion: 'CHAMPION',
  lobby: 'OPEN',
  bye: 'BYE',
};

/** LIVE with a pulsing dot, READY, DONE ✓, WAITING… */
export function StatusPill({ status, text, className }: { status: CupPillKind; text?: string; className?: string }) {
  return (
    <span className={cx('cup-pill', `is-${status}`, className)}>
      {status === 'live' && <i className="cup-live-dot" aria-hidden />}
      {status === 'champion' && <span aria-hidden>🏆</span>}
      {text ?? PILL_TEXT[status]}
    </span>
  );
}

/** "Entry 🪙 500" on a cup that costs coins to join (a free one: nothing) */
export function EntryChip({ entry, className }: { entry: number | undefined; className?: string }) {
  return entry ? <span className={cx('cjp-chip', className)}>{ENTRY_UI.chip(entry)}</span> : null;
}

/** m:ss (or h:mm:ss) left */
export const clockText = (ms: number): string => {
  const s = Math.max(0, Math.ceil(ms / 1000));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const ss = String(s % 60).padStart(2, '0');
  return h > 0 ? `${h}:${String(m).padStart(2, '0')}:${ss}` : `${m}:${ss}`;
};

/** time left until a server time: plain text, or a ring that empties from `from` to `to` */
export function Countdown({ to, from, ring, size = 56, label, urgentMs = 30_000, onDone, className }: {
  /** ends at this server time (ms) */
  to: number;
  /** the ring starts full at this server time (default: a minute before `to`) */
  from?: number | null;
  ring?: boolean;
  /** the ring's width and height in px */
  size?: number;
  /** a few words under the ring or after the time ("to turn up") */
  label?: string;
  /** turns red under this many ms */
  urgentMs?: number;
  onDone?: () => void;
  className?: string;
}) {
  const now = useServerNow(ring ? 250 : 1000);
  const left = Math.max(0, to - now);
  const done = left <= 0;
  const fired = useRef(false);
  const doneRef = useRef(onDone);
  doneRef.current = onDone;
  useEffect(() => {
    if (done && !fired.current) {
      fired.current = true;
      doneRef.current?.();
    }
    if (!done) fired.current = false;
  }, [done]);
  const urgent = !done && left <= urgentMs;
  if (!ring)
    return (
      <span className={cx('cup-count', urgent && 'urgent', className)}>
        ⏱ <b>{clockText(left)}</b>
        {label && <span className="cup-count-label"> {label}</span>}
      </span>
    );
  const span = Math.max(1000, to - (from ?? to - 60_000));
  const frac = Math.min(1, left / span);
  const r = 22;
  const len = 2 * Math.PI * r;
  return (
    <span className={cx('cup-ring', urgent && 'urgent', className)} style={{ width: size, height: size } as CSSProperties}>
      <svg viewBox="0 0 52 52" width={size} height={size} aria-hidden>
        <circle cx="26" cy="26" r={r} className="cup-ring-track" />
        <circle cx="26" cy="26" r={r} className="cup-ring-fill" strokeDasharray={len} strokeDashoffset={len * (1 - frac)} transform="rotate(-90 26 26)" />
      </svg>
      <b>{clockText(left)}</b>
      {label && <span className="cup-ring-label">{label}</span>}
    </span>
  );
}

// ---------- choices ----------

export interface SegOption<T> {
  value: T;
  label: ReactNode;
  /** an emoji or icon before the label */
  icon?: ReactNode;
  disabled?: boolean;
  /** a few words under the label */
  hint?: string;
}

/** one choice of a few, side by side (like Solo / Teams of 2) */
export function Seg<T extends string | number | boolean>({ value, options, onChange, label, size = 'md', className }: {
  value: T;
  options: SegOption<T>[];
  onChange: (v: T) => void;
  /** names the group for screen readers */
  label?: string;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}) {
  return (
    <div className={cx('cup-seg', `s-${size}`, className)} role="radiogroup" aria-label={label}>
      {options.map((o) => (
        <button
          key={String(o.value)}
          type="button"
          role="radio"
          aria-checked={o.value === value}
          className={cx('cup-seg-opt', o.value === value && 'on')}
          disabled={o.disabled}
          onClick={() => o.value !== value && onChange(o.value)}
        >
          {o.icon && <span className="cup-seg-icon" aria-hidden>{o.icon}</span>}
          <span className="cup-seg-text">
            <b>{o.label}</b>
            {o.hint && <small>{o.hint}</small>}
          </span>
        </button>
      ))}
    </div>
  );
}

/** − 8 + for a number in a range */
export function Stepper({ value, min, max, step = 1, onChange, format, label, disabled, className }: {
  value: number;
  min: number;
  max: number;
  step?: number;
  onChange: (v: number) => void;
  /** how the number shows ("8 players") */
  format?: (v: number) => ReactNode;
  /** names it for screen readers */
  label?: string;
  disabled?: boolean;
  className?: string;
}) {
  const set = (v: number) => onChange(Math.min(max, Math.max(min, v)));
  return (
    <div className={cx('cup-step', disabled && 'off', className)} role="group" aria-label={label}>
      <button type="button" className="cup-step-btn" aria-label="Fewer" disabled={disabled || value <= min} onClick={() => set(value - step)}>
        −
      </button>
      <output className="cup-step-value" aria-live="polite">
        {format ? format(value) : value}
      </output>
      <button type="button" className="cup-step-btn" aria-label="More" disabled={disabled || value >= max} onClick={() => set(value + step)}>
        +
      </button>
    </div>
  );
}

// ---------- layout ----------

/** a titled glass card; action sits at the right of the title */
export function Section({ title, icon, hint, action, children, className }: {
  title?: ReactNode;
  icon?: ReactNode;
  hint?: ReactNode;
  action?: ReactNode;
  children?: ReactNode;
  className?: string;
}) {
  return (
    <section className={cx('cup-sec', className)}>
      {(title || action) && (
        <header className="cup-sec-head">
          {icon && <span className="cup-sec-icon" aria-hidden>{icon}</span>}
          {title && <h3 className="cup-sec-title">{title}</h3>}
          {action && <span className="cup-sec-action">{action}</span>}
        </header>
      )}
      {hint && <p className="cup-sec-hint">{hint}</p>}
      {children}
    </section>
  );
}

/** a short wait: three bouncing dots and a few words */
export function Loading({ text = 'Loading…', className }: { text?: string; className?: string }) {
  return (
    <p className={cx('cup-loading', className)} role="status">
      <span className="cup-dots" aria-hidden>
        <i />
        <i />
        <i />
      </span>
      {text}
    </p>
  );
}

export type EmptyArtKind = 'cups' | 'trophies' | 'list';

/** a small picture for an empty spot: an outlined trophy on a plinth, an empty shelf, or blank rows */
function EmptyPicture({ art }: { art: EmptyArtKind }) {
  if (art === 'list')
    return (
      <svg viewBox="0 0 120 80" className="cup-empty-art" aria-hidden>
        {[12, 34, 56].map((y, i) => (
          <g key={y} opacity={1 - i * 0.25}>
            <rect x="14" y={y} width="92" height="16" rx="8" fill="rgba(255,255,255,0.08)" stroke="rgba(255,255,255,0.22)" strokeDasharray="4 4" />
            <circle cx="26" cy={y + 8} r="5" fill="rgba(255,197,49,0.5)" />
            <rect x="36" y={y + 5.5} width={44 - i * 8} height="5" rx="2.5" fill="rgba(255,255,255,0.25)" />
          </g>
        ))}
      </svg>
    );
  if (art === 'trophies')
    return (
      <svg viewBox="0 0 120 80" className="cup-empty-art" aria-hidden>
        <rect x="8" y="58" width="104" height="7" rx="3.5" fill="rgba(255,197,49,0.45)" />
        <rect x="14" y="65" width="92" height="5" rx="2" fill="rgba(0,0,0,0.25)" />
        {[30, 60, 90].map((x, i) => (
          <path
            key={x}
            d={`M${x - 10} ${22 + (i === 1 ? -6 : 0)}h20c0 12-4 18-10 19c-6-1-10-7-10-19zM${x - 3} ${42 + (i === 1 ? -6 : 0)}h6v10h5v6h-16v-6h5z`}
            fill="none"
            stroke="rgba(255,255,255,0.4)"
            strokeWidth="1.6"
            strokeDasharray="3 3"
          />
        ))}
      </svg>
    );
  return (
    <svg viewBox="0 0 120 80" className="cup-empty-art" aria-hidden>
      <ellipse cx="60" cy="72" rx="34" ry="5" fill="rgba(0,0,0,0.3)" />
      <rect x="40" y="58" width="40" height="12" rx="3" fill="rgba(255,197,49,0.35)" />
      <path d="M42 10h36c0 22-7 32-18 34c-11-2-18-12-18-34zM55 44h10l2 14h-14z" fill="rgba(255,255,255,0.06)" stroke="rgba(255,255,255,0.45)" strokeWidth="1.8" strokeDasharray="4 3.5" strokeLinejoin="round" />
      <path d="M42 16c-10 0-11 14 2 17M78 16c10 0 11 14-2 17" fill="none" stroke="rgba(255,255,255,0.4)" strokeWidth="1.8" strokeDasharray="4 3.5" />
      {[[22, 18], [98, 26], [92, 56], [28, 50]].map(([x, y], i) => (
        <path key={i} className="cup-empty-star" d={`M${x} ${y - 4}l1.2 2.8 2.8 1.2-2.8 1.2-1.2 2.8-1.2-2.8-2.8-1.2 2.8-1.2z`} fill="#ffd75e" style={{ animationDelay: `${i * 0.6}s` }} />
      ))}
    </svg>
  );
}

/** an empty state: a picture, a title and a line, then any buttons */
export function EmptyArt({ art = 'cups', title, line, children, className }: { art?: EmptyArtKind; title: ReactNode; line?: ReactNode; children?: ReactNode; className?: string }) {
  return (
    <div className={cx('cup-empty', className)}>
      <EmptyPicture art={art} />
      <b className="cup-empty-title">{title}</b>
      {line && <p className="cup-empty-line">{line}</p>}
      {children}
    </div>
  );
}

// ---------- states: loading, offline, errors ----------

/** grey shapes while something loads: a hero card, cards, rows or lines */
export function Skeleton({ kind = 'card', count = 1, className }: { kind?: 'hero' | 'card' | 'row' | 'line'; count?: number; className?: string }) {
  return (
    <div className={cx('cup-skel-list', `is-${kind}`, className)} role="status" aria-label="Loading…">
      {Array.from({ length: count }, (_, i) => (
        <span key={i} className={cx('cup-skel', `is-${kind}`)} style={{ '--i': i } as CSSProperties} aria-hidden>
          {kind !== 'line' && <i className="cup-skel-dot" />}
          <i className="cup-skel-bar" />
          <i className="cup-skel-bar short" />
        </span>
      ))}
    </div>
  );
}

/** a page's first load: the hero, then three cards */
export function SkeletonPage({ className }: { className?: string }) {
  return (
    <div className={cx('cup-skel-page', className)}>
      <Skeleton kind="hero" />
      <Skeleton kind="card" count={3} />
    </div>
  );
}

/** "Reconnecting…" over the cups screens while the server can't be reached; a short blip shows nothing */
export function OfflineBar({ online: given, className }: { online?: boolean; className?: string }) {
  const live = useCupOnline();
  const online = given ?? live;
  const [show, setShow] = useState(false);
  useEffect(() => {
    if (online) return setShow(false);
    const t = window.setTimeout(() => setShow(true), 1500);
    return () => window.clearTimeout(t);
  }, [online]);
  if (!show) return null;
  return (
    <div className={cx('cup-offline', className)} role="status" aria-live="polite">
      <span className="cup-dots" aria-hidden>
        <i />
        <i />
        <i />
      </span>
      Reconnecting…
    </div>
  );
}

/** a failure in plain words, with Try again */
export function ErrorNote({ text, onRetry, retry = 'Try again', className }: { text: string; onRetry?: () => void; retry?: string; className?: string }) {
  return (
    <div className={cx('cup-error', className)} role="alert">
      <span className="cup-error-icon" aria-hidden>
        ⚠️
      </span>
      <p>{text}</p>
      {onRetry && (
        <button type="button" className="btn small ghost" onClick={onRetry}>
          {retry}
        </button>
      )}
    </div>
  );
}
