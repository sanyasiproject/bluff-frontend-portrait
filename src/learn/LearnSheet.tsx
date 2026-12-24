// "See how to play": the game's real board plays short cases by itself, like a status: tap for the next picture. The list beside it opens any case
import '../styles/learn.css';
import { Suspense, useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { createPortal } from 'react-dom';
import { useBack } from '../lib/back';
import { cx } from '../lib/cards';
import { gameInfo } from '../types';
import { hasLearn, loadLearn } from './index';
import { boardStyles, hasPractice, OldHelp, Practice, RulesText } from './kit';
import type { LearnProps } from './LearnButton';
import { calmMotion, Overlay } from './Overlay';
import { usePlayer, type Spot } from './player';
import type { LearnGame, LearnSeat } from './types';

/** what the ⓘ opens; the practice round of Bluff, Crazy 7 and Ludo takes its place and comes back to it */
export function LearnScreen(props: LearnProps) {
  const { kind } = props;
  const [practice, setPractice] = useState(false);
  if (!hasLearn(kind)) return <OldHelp kind={kind} onClose={props.onClose} />;
  if (practice) return <Practice kind={kind} onClose={() => setPractice(false)} />;
  return <LearnSheet {...props} onPractice={hasPractice(kind) ? () => setPractice(true) : undefined} />;
}

/** keys of a computer; what lies under this page doesn't get them */
function useKeys(keys: Record<string, () => void>) {
  const now = useRef(keys);
  now.current = keys;
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const run = now.current[e.key];
      if (!run) return;
      e.preventDefault();
      e.stopImmediatePropagation();
      run();
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, []);
}

interface Props extends LearnProps {
  /** the game has a 1-minute practice round too */
  onPractice?: () => void;
  /** previews: open here, standing still */
  start?: Spot;
  still?: boolean;
}

export function LearnSheet({ kind, config, onClose, onPlay, onPractice, start, still }: Props) {
  const [game, setGame] = useState<LearnGame | null>(null);
  const [failed, setFailed] = useState(false);
  const [text, setText] = useState(false);
  const info = gameInfo(kind);
  const box = useRef<HTMLDivElement>(null);
  const leave = text ? () => setText(false) : onClose;
  useBack(leave);
  useKeys({ Escape: leave });

  // keyboards and screen readers land here, and go back to the ⓘ after
  useEffect(() => {
    const was = document.activeElement;
    box.current?.focus({ preventScroll: true });
    return () => {
      if (was instanceof HTMLElement) was.focus({ preventScroll: true });
    };
  }, []);

  useEffect(() => {
    let on = true;
    setFailed(false);
    Promise.all([loadLearn(kind), boardStyles[kind]?.()]).then(
      ([m]) => on && setGame(m.default),
      () => on && setFailed(true),
    );
    return () => {
      on = false;
    };
  }, [kind]);

  return createPortal(
    <div ref={box} className="lx" role="dialog" aria-modal aria-label={`How to play ${info.name}`} tabIndex={-1}>
      <header className="lx-head">
        <button type="button" className="lx-x" onClick={leave} aria-label={text ? 'Back' : 'Close'}>
          {text ? '‹' : '✕'}
        </button>
        <h2>
          <span aria-hidden>{info.emoji}</span> <span>{info.name}</span>
        </h2>
        {game && !text && (
          <p className="lx-goal">
            <b>🎯 Goal</b> <span>{game.goal}</span>
          </p>
        )}
      </header>
      {text ? (
        <div className="lx-text">
          <Suspense fallback={<p>Loading…</p>}>
            <RulesText kind={kind} config={config} />
          </Suspense>
        </div>
      ) : game ? (
        <Player game={game} name={info.name} start={start ?? { c: Math.max(0, game.cases.findIndex((c) => c.id === (config && game.first?.(config)))), s: 0 }} still={still} onClose={onClose} onPlay={onPlay} onPractice={onPractice} onText={() => setText(true)} />
      ) : (
        <p className="lx-wait">{failed ? 'Could not load this. Check your internet and open it again.' : 'Loading…'}</p>
      )}
    </div>,
    document.body,
  );
}

function Player({ game, name, start, still, onClose, onPlay, onPractice, onText }: { game: LearnGame; name: string; start?: Spot; still?: boolean; onClose: () => void; onPlay?: () => void; onPractice?: () => void; onText: () => void }) {
  const { cases, Board, seats } = game;
  const { spot, now, step, card, playing, seen, next, back, open, setPlaying } = usePlayer(cases, start, !still);
  const root = useRef<HTMLDivElement>(null);
  const board = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const done = card === 'end';
  const id = `${now.id}.${spot.s}`;
  const from = spot.s > 0 ? now.steps[spot.s - 1] : undefined;
  const most = Math.max(...now.steps.map((s) => s.score?.length ?? 0)); // players with points in this case
  // the finger taps on the picture before, then the move happens
  const [tapped, setTapped] = useState('');
  const early = !!step.tap && !!from && !still && !calmMotion() && tapped !== id;
  useEffect(() => {
    if (!early) return;
    const t = window.setTimeout(() => setTapped(id), 1000);
    return () => window.clearTimeout(t);
  }, [early, id]);
  const groups = useMemo(() => [...new Set(cases.map((c) => c.group))], [cases]);

  useKeys({ ArrowRight: next, ArrowLeft: back });

  // the case that plays stays in sight in the list (only the list scrolls)
  useEffect(() => {
    const box = list.current;
    const row = box?.querySelector<HTMLElement>('.lx-row.on');
    if (!box || !row) return;
    const top = row.offsetTop - box.offsetTop;
    const above = Math.min(44, Math.max(6, box.clientHeight - row.offsetHeight - 8)); // of the row before it
    if (top < box.scrollTop + above || top + row.offsetHeight > box.scrollTop + box.clientHeight) box.scrollTo({ top: Math.max(0, top - above), behavior: 'smooth' });
  }, [spot.c]);

  return (
    <div className="lx-body">
      <div ref={root} className="lx-play">
        <div className="lx-bars" aria-hidden>
          {now.steps.map((_, i) => (
            <i key={`${now.id}-${i}`} className={cx(i < spot.s && 'full', i === spot.s && 'now', !playing && 'held')} />
          ))}
        </div>
        <h3 className="lx-title">
          <span aria-hidden>{now.icon}</span> <span>{now.title}</span>
        </h3>
        <div className={cx('lx-seats', most > 0 && 'has', most > 3 && 'more', now.fewer && 'fewer')}>
          {step.score && <small>{now.count ?? 'Points'}</small>}
          {step.score?.map((n, i) => (
            <Seat key={i} i={i} seat={seats[i]} id={id} now={n} before={from?.score?.[i]} wait={still ? 0 : (step.tap && from ? 1000 : 0) + (step.pops?.some((p) => p.seat === i) ? 1350 : 350)} />
          ))}
        </div>
        <div className="lx-stage">
          <div ref={board} className="lx-board">
            <Board scene={early ? from.scene : step.scene} />
          </div>
          <button type="button" className="lx-zone prev" onClick={back} aria-label="Back" />
          <button type="button" className="lx-zone next" onClick={next} aria-label="Next" />
          {card && (
            <div className="lx-end">
              <b>{done ? '🎉 Now you know the game!' : '✅ You can start now!'}</b>
              <button type="button" className="lx-go" onClick={onPlay ?? onClose}>
                {onPlay ? `▶ Play ${name}` : 'Got it'}
              </button>
              <button type="button" className="lx-again" onClick={done ? () => open(0) : next}>
                {done ? '↻ Watch again' : 'See points and special cases'}
              </button>
            </div>
          )}
        </div>
        <div className="lx-words" aria-live="polite">
          <p key={id} className={cx('lx-say', step.tone)}>
            {step.say}
          </p>
          {step.sum && <p className="lx-sum">{step.sum}</p>}
        </div>
        <Overlay root={root} board={board} step={step} id={id} early={early} moved={tapped === id} />
      </div>
      <nav className="lx-keys" aria-label="Sample">
        <button type="button" onClick={back} disabled={spot.c === 0 && spot.s === 0} aria-label="Back">
          ‹
        </button>
        <button type="button" className="lx-hold" onClick={() => (done ? open(0) : card ? next() : setPlaying(!playing))} aria-label={playing ? 'Pause' : 'Play'}>
          {playing ? '❚❚' : '▶'}
        </button>
        <button type="button" onClick={next} disabled={done} aria-label="Next">
          ›
        </button>
      </nav>
      <div ref={list} className="lx-list">
        {groups.map((g) => (
          <section key={g}>
            <h4>{g}</h4>
            {cases.map(
              (c, i) =>
                c.group === g && (
                  <button key={c.id} type="button" className={cx('lx-row', i === spot.c && 'on', seen.has(c.id) && 'seen')} aria-current={i === spot.c || undefined} onClick={() => open(i)}>
                    <span aria-hidden>{c.icon}</span>
                    <b>{c.title}</b>
                    <i aria-hidden>{i === spot.c ? '▶' : seen.has(c.id) ? '✓' : ''}</i>
                  </button>
                ),
            )}
          </section>
        ))}
        {onPractice && (
          <button type="button" className="lx-row lx-all" onClick={onPractice}>
            <span aria-hidden>🎮</span>
            <b>1-minute practice round</b>
          </button>
        )}
        <button type="button" className="lx-row lx-all" onClick={onText}>
          <span aria-hidden>📄</span>
          <b>All rules as text</b>
        </button>
      </div>
    </div>
  );
}

const fmt = (n: number) => String(Math.round(n * 10) / 10).replace('-', '−');

/** a player's points; they change when the flying points land */
function Seat({ i, seat, id, now, before, wait }: { i: number; seat: LearnSeat; id: string; now: number; before?: number; wait: number }) {
  const from = before ?? now;
  const [shown, setShown] = useState(from);
  useEffect(() => {
    setShown(wait ? from : now);
    if (!wait) return;
    const t = window.setTimeout(() => setShown(now), wait);
    return () => window.clearTimeout(t);
  }, [id, from, now, wait]);
  const change = Math.round((now - from) * 10) / 10;
  const moved = shown === now && change !== 0;
  return (
    <span data-lx-seat={i} className={cx('lx-seat', moved && (change > 0 ? 'up' : 'down'))} style={{ '--sc': seat.color } as CSSProperties}>
      <i aria-hidden />
      <span className="lx-who">{seat.name}</span>
      <b>{fmt(shown)}</b>
      {moved && <em>{change > 0 ? `+${fmt(change)}` : `−${fmt(-change)}`}</em>}
    </span>
  );
}
