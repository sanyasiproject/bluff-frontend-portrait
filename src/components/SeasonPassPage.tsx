import { useEffect, useRef, useState } from 'react';
import { ApiError, errorText } from '../lib/api';
import { cx } from '../lib/cards';
import { formatCoins } from '../lib/coins';
import { confettiAt } from '../lib/motion';
import {
  MAX_SHIELDS,
  MIN_REWARD_GAME_LABEL,
  PASS_SHIELD_COINS,
  PASS_TIER_XP,
  PASS_TIERS,
  PASS_XP,
  type PassResponse,
  type PassReward,
  type PassTierView,
} from '../types';
import type { Auth } from '../useAuth';
import { FullPage } from './FullPage';
import { DAY_MS, plural } from '../lib/common';
import { Icon } from '../art/icons';
import { useNow } from '../lib/useNow';

/** a reward in a few words */
export function rewardText(r: PassReward): { emoji: string; text: string } {
  if (r.kind === 'shield') return { emoji: '🛡️', text: 'Rank Shield' };
  if (r.kind === 'xp') return { emoji: '⭐', text: `+${r.amount} XP` };
  return { emoji: '🪙', text: `${formatCoins(r.amount)} coins` };
}

/** what several tiers give together; a sign never parts from its number at a line end */
function sumText(sum: { coins: number; xp: number; shields: number }): string {
  return [sum.coins > 0 && `🪙\u00a0${formatCoins(sum.coins)}`, sum.xp > 0 && `⭐\u00a0+${formatCoins(sum.xp)}\u00a0XP`, sum.shields > 0 && `🛡️\u00a0${sum.shields}`].filter(Boolean).join(' · ');
}

/** takes every ready reward at once, with what they give together under the words */
function ClaimAllButton({ ready, busy, onClick }: { ready: PassTierView[]; busy: boolean; onClick: (el: HTMLElement) => void }) {
  const sum = (kind: PassReward['kind']) => ready.reduce((n, t) => n + (t.reward.kind === kind ? t.reward.amount : 0), 0);
  return (
    <button type="button" className="btn primary pass-all-btn" disabled={busy} onClick={(e) => onClick(e.currentTarget)}>
      <b>{`Claim all ${ready.length}`}</b>
      <small data-no-translate>{sumText({ coins: sum('coins'), xp: sum('xp'), shields: sum('shield') })}</small>
    </button>
  );
}

/** how long the season has left, or how long it has run when no next season is booked */
function seasonText(p: PassResponse, now: number): string {
  const ends = p.endsAt ? Date.parse(p.endsAt) : NaN;
  if (!Number.isNaN(ends)) {
    const days = Math.ceil((ends - now) / DAY_MS);
    return days <= 0 ? 'Season ends today' : days === 1 ? '1 day left in the season' : `${days} days left in the season`;
  }
  const start = p.startedAt ? Date.parse(p.startedAt) : NaN;
  if (Number.isNaN(start)) return 'Runs till the next season starts';
  return `Day ${Math.max(1, Math.floor((now - start) / DAY_MS) + 1)} · runs till the next season starts`;
}

interface RowProps {
  t: PassTierView;
  /** the tier being filled now */
  current: boolean;
  /** XP into the current tier */
  into: number;
  busy: boolean;
  onClaim: (tier: number, el: HTMLElement) => void;
}

function TierRow({ t, current, into, busy, onClaim }: RowProps) {
  const { emoji, text } = rewardText(t.reward);
  const big = t.reward.kind === 'coins' && t.tier % 10 === 0;
  const canClaim = t.reached && !t.claimed;
  return (
    <li
      className={cx('pass-tier', t.reached && 'reached', t.claimed && 'claimed', canClaim && 'ready', current && 'current', big && 'big', t.reward.kind)}
      data-tier={t.tier}
    >
      <span className="pass-tier-num" aria-label={`Tier ${t.tier}`}>
        {t.tier}
      </span>
      <div className="pass-tier-main">
        <b className="pass-tier-reward">
          <span aria-hidden>{emoji}</span> {text}
        </b>
        {t.reward.kind === 'shield' && !t.claimed && (
          <small className="pass-tier-note">
            🪙 {formatCoins(PASS_SHIELD_COINS)} instead if you hold {MAX_SHIELDS}
          </small>
        )}
        {current && !t.reached && (
          <div className="pass-tier-bar" aria-hidden>
            <i style={{ width: `${(into / PASS_TIER_XP) * 100}%` }} />
          </div>
        )}
      </div>
      {t.claimed ? (
        <span className="pass-tier-state done">✓ Claimed</span>
      ) : canClaim ? (
        <button type="button" className="btn small pass-claim" disabled={busy} onClick={(e) => onClaim(t.tier, e.currentTarget)}>
          Claim
        </button>
      ) : (
        <span className="pass-tier-state" aria-label="Locked">
          {current ? `${PASS_TIER_XP - into} XP` : '🔒'}
        </span>
      )}
    </li>
  );
}

interface Props {
  auth: Auth;
  onClose: () => void;
  /** the pass the caller already has, shown until a fresh one arrives */
  initial?: PassResponse | null;
  /** every fresh copy, so the caller's tier and dot stay right */
  onChange?: (p: PassResponse) => void;
}

/** the free season pass: progress, days left, and the 30-tier track with Claim buttons */
export function SeasonPassPage({ auth, onClose, initial = null, onChange }: Props) {
  const [data, setData] = useState<PassResponse | null>(initial);
  const [error, setError] = useState('');
  const [note, setNote] = useState('');
  /** what Claim all gave, or why it didn't work */
  const [allNote, setAllNote] = useState<{ ok: boolean; text: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const [now, setNow] = useState(Date.now);
  const changed = useRef(onChange);
  const listRef = useRef<HTMLOListElement>(null);
  const scrolled = useRef(false);
  changed.current = onChange;

  const got = (p: PassResponse) => {
    setData(p);
    changed.current?.(p);
  };

  const load = () => {
    auth
      .pass()
      .then((p) => {
        setError('');
        got(p);
      })
      .catch((err) => setError(err instanceof ApiError && err.status === 404 ? 'The season pass is coming soon. Try again later.' : errorText(err)));
  };

  useEffect(() => {
    load();
    const timer = setInterval(() => setNow(Date.now()), 60_000);
    return () => clearInterval(timer);
  }, []);

  const tier = data?.tier ?? 0;
  const last = PASS_TIERS.length;
  /** the tier being filled now (the last one once the track is done) */
  const currentTier = Math.min(last, tier + 1);

  // open at the tier being filled, once
  useEffect(() => {
    if (!data || scrolled.current) return;
    scrolled.current = true;
    const firstReady = data.tiers.find((t) => t.reached && !t.claimed)?.tier ?? currentTier;
    listRef.current?.querySelector(`[data-tier="${firstReady}"]`)?.scrollIntoView({ block: 'center' });
  }, [data]);

  const claim = async (n: number, el: HTMLElement) => {
    setError('');
    setNote('');
    setAllNote(null);
    setBusy(true);
    try {
      const res = await auth.claimPass(n);
      got(res.pass);
      confettiAt(el, { count: n % 10 === 0 ? 60 : 30 });
      const { emoji, text } = rewardText(res.got);
      setNote(
        res.shieldSwapped
          ? `You already hold ${MAX_SHIELDS} Rank Shields, so tier ${n} gave you 🪙 ${formatCoins(res.got.amount)} instead.`
          : `Tier ${n}: ${emoji} ${text} added.`,
      );
    } catch (err) {
      setError(errorText(err));
      // claimed on another phone, or a new season: show what's true now
      load();
    } finally {
      setBusy(false);
    }
  };

  /** reached tiers not claimed yet */
  const ready = data?.tiers.filter((t) => t.reached && !t.claimed) ?? [];

  const claimAll = async (el: HTMLElement) => {
    setError('');
    setNote('');
    setAllNote(null);
    setBusy(true);
    try {
      const res = await auth.claimPassAll();
      got(res.pass);
      confettiAt(el, { count: 80 });
      const added = `${plural(res.tiers.length, 'reward')} added: ${sumText(res)}`;
      setAllNote({ ok: true, text: res.shieldsSwapped > 0 ? `${added}. You already hold ${MAX_SHIELDS} Rank Shields, so ${res.shieldsSwapped} gave coins instead.` : added });
    } catch (err) {
      setAllNote({ ok: false, text: errorText(err) });
      // claimed on another phone, an answer lost on the way, or a new season: show what's true now; if this fails too, the reason is on screen already
      auth
        .pass()
        .then((p) => {
          got(p);
          if (ready.every((t) => p.tiers[t.tier - 1]?.claimed)) setAllNote((n) => (n && !n.ok ? { ok: true, text: 'Already claimed, the rewards are in your account' } : n));
        })
        .catch(() => undefined);
    } finally {
      setBusy(false);
    }
  };

  const into = data ? (tier >= last ? PASS_TIER_XP : data.xp - tier * PASS_TIER_XP) : 0;
  const total = (data?.xp ?? 0) / (last * PASS_TIER_XP);

  return (
    <FullPage title="Season pass" icon="xp" onBack={onClose}>
      {!data && !error && <p className="muted small">Loading…</p>}
      {error && <p className="form-error">{error}</p>}
      {!data && error && (
        <button className="btn ghost block" onClick={load}>
          Try again
        </button>
      )}
      {data && (
        <>
          <section className="panel pass-head">
            <div className="pass-head-top">
              <div>
                <span className="label">Season {data.season}</span>
                <b className="pass-head-tier">
                  Tier {tier}
                  <small>/{last}</small>
                </b>
              </div>
              {data.claimable > 0 && <span className="pass-ready-pill">{data.claimable} to claim</span>}
            </div>
            <div className="pass-bar" role="progressbar" aria-valuemin={0} aria-valuemax={last * PASS_TIER_XP} aria-valuenow={data.xp}>
              <i style={{ width: `${Math.min(1, total) * 100}%` }} />
            </div>
            <p className="pass-head-meta">
              <span>{tier >= last ? 'Track complete 🎉' : `${into}/${PASS_TIER_XP} XP to tier ${currentTier}`}</span>
              <span>{seasonText(data, now)}</span>
            </p>
            <p className="muted small pass-how">
              {`Games of ${MIN_REWARD_GAME_LABEL} or more: +${PASS_XP.game} a game, +${PASS_XP.win} a win, +${PASS_XP.mission} a mission done. The pass starts again each new season.`}
            </p>
          </section>
          {note && (
            <p className="pass-note" role="status">
              {note}
            </p>
          )}
          <ol className="pass-track" ref={listRef}>
            {data.tiers.map((t) => (
              <TierRow key={t.tier} t={t} current={t.tier === currentTier} into={into} busy={busy} onClaim={(n, el) => void claim(n, el)} />
            ))}
          </ol>
          {(ready.length > 1 || allNote) && (
            <div className="pass-all">
              {allNote && (
                <p className={allNote.ok ? 'pass-note' : 'form-error'} role="status">
                  {allNote.text}
                </p>
              )}
              {ready.length > 1 && <ClaimAllButton ready={ready} busy={busy} onClick={(el) => void claimAll(el)} />}
            </div>
          )}
        </>
      )}
    </FullPage>
  );
}

/** the 🎟️ Season pass button with the tier and a dot when something can be claimed; hidden for guests and older servers */
export function SeasonPassButton({ auth, online = true }: { auth: Auth; online?: boolean }) {
  const userId = auth.user?.id ?? null;
  /** null until loaded; 'off' when the server has no pass yet */
  const [pass, setPass] = useState<PassResponse | 'off' | null>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => setPass(null), [userId]);
  useEffect(() => {
    if (!userId || !online) return;
    let live = true;
    auth
      .pass()
      .then((p) => live && setPass(p))
      .catch((err) => {
        if (live && err instanceof ApiError && err.status === 404) setPass('off');
      });
    return () => {
      live = false;
    };
  }, [userId, online]);

  if (!userId || (pass === 'off' && !open)) return null;
  const p = pass && pass !== 'off' ? pass : null;
  return (
    <>
      <button className="panel missions-entry pass-entry" onClick={() => setOpen(true)}>
        <span className="missions-entry-emoji" aria-hidden>
          🎟️
        </span>
        <span className="grow">Season pass</span>
        {p && (
          <span className={cx('missions-pill', p.tier >= PASS_TIERS.length && 'done')}>
            Tier {p.tier}/{PASS_TIERS.length}
          </span>
        )}
        {p && p.claimable > 0 && <span className="pass-dot" role="img" aria-label={`${p.claimable} rewards to claim`} />}
        <span className="missions-chevron" aria-hidden>
          ›
        </span>
      </button>
      {open && <SeasonPassPage auth={auth} initial={p} onChange={setPass} onClose={() => setOpen(false)} />}
    </>
  );
}

/** '12 days left' for the Home entry; null when the server sends no end date */
export function passDaysLeft(p: PassResponse, now: number): string | null {
  const ends = p.endsAt ? Date.parse(p.endsAt) : NaN;
  if (Number.isNaN(ends)) return null;
  const days = Math.ceil((ends - now) / DAY_MS);
  return days <= 0 ? 'Ends today' : days === 1 ? '1 day left' : `${days} days left`;
}

/** the Home dock's Season pass tile: days left and a dot when a reward waits; hidden for guests and older servers */
export function SeasonPassHomeButton({ auth, online = true }: { auth: Auth; online?: boolean }) {
  const userId = auth.user?.id ?? null;
  /** null until loaded; 'off' when the server has no pass yet */
  const [pass, setPass] = useState<PassResponse | 'off' | null>(null);
  const [open, setOpen] = useState(false);
  // a fresh look each minute; the days left use the clock at render, as a new pass can arrive mid-minute
  useNow(60_000);
  // a season booked, called off or started reads the account again, and moves the pass's end
  const season = auth.user?.rank?.season;
  const nextSeasonAt = auth.user?.rank?.nextAt;

  // another account: forget the old pass
  useEffect(() => setPass(null), [userId]);
  // load the pass, again once a waking server answers
  useEffect(() => {
    if (!userId || !online) return;
    let live = true;
    auth
      .pass()
      .then((p) => live && setPass(p))
      .catch((err) => {
        if (live && err instanceof ApiError && err.status === 404) setPass('off');
      });
    return () => {
      live = false;
    };
  }, [userId, online, season, nextSeasonAt]);
  const p = pass && pass !== 'off' ? pass : null;
  // the pass ends: fetch the next one so the days left and the dot stay right
  const endsAt = p?.endsAt ? Date.parse(p.endsAt) : NaN;
  useEffect(() => {
    if (Number.isNaN(endsAt) || !userId) return;
    let live = true;
    // timers can't wait longer than about 24 days; a few seconds late gives the server time to roll over
    const timer = setTimeout(
      () => {
        auth
          .pass()
          .then((next) => live && setPass(next))
          .catch(() => undefined);
      },
      Math.min(Math.max(0, endsAt - Date.now()) + 5_000, 2 ** 31 - 1),
    );
    return () => {
      live = false;
      clearTimeout(timer);
    };
  }, [endsAt, userId]);

  if (!userId || (pass === 'off' && !open)) return null;
  const left = p ? passDaysLeft(p, Date.now()) : null;
  return (
    <>
      <button className="panel missions-entry pass-entry" onClick={() => setOpen(true)}>
        <span className="missions-entry-emoji" aria-hidden>
          <Icon name="xp" size={26} />
        </span>
        <span className="grow">Season pass</span>
        {left && <span className="missions-pill">{left}</span>}
        {p && p.claimable > 0 && <span className="pass-dot" role="img" aria-label={`${p.claimable} rewards to claim`} />}
        <span className="missions-chevron" aria-hidden>
          ›
        </span>
      </button>
      {open && <SeasonPassPage auth={auth} initial={p} onChange={setPass} onClose={() => setOpen(false)} />}
    </>
  );
}
