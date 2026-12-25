// "See how to play": the game's real board plays short cases by itself, like a status: tap for the next picture. The list beside it opens any case
import '../styles/learn.css';
import { Suspense, useContext, useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { createPortal } from 'react-dom';
import { useBack } from '../lib/back';
import { cx } from '../lib/cards';
import { gameInfo } from '../types';
import { hasLearn, loadLearn, loadTalk } from './index';
import { boardStyles, hasPractice, OldHelp, Practice, RulesText } from './kit';
import type { LearnProps } from './LearnButton';
import { calmMotion, Overlay } from './Overlay';
import { Pace, SPEEDS, usePace, usePlayer, useSpeed, type Spot } from './player';
import type { LearnGame, LearnSeat, Talk } from './types';
import { CARD_TALK, useSaying, useVoiceSwitch, type VoiceSwitch } from './voice';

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
  const [talk, setTalk] = useState<Talk | null>(null);
  const voice = useVoiceSwitch();
  const [speed, chooseSpeed] = useSpeed();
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
    Promise.all([loadLearn(kind), loadTalk(kind), boardStyles[kind]?.()]).then(
      ([m, words]) => {
        if (!on) return;
        setTalk(words);
        setGame(m.default);
      },
      () => on && setFailed(true),
    );
    return () => {
      on = false;
    };
  }, [kind]);

  return createPortal(
    <div ref={box} className="lx" role="dialog" aria-modal aria-label={`How to play ${info.name}`} tabIndex={-1}>
      <header className="lx-head">
        <div className="lx-bar">
          <button type="button" className="lx-x" onClick={leave} aria-label={text ? 'Back' : 'Close'}>
            {text ? '‹' : '✕'}
          </button>
          <h2>
            <span aria-hidden>{info.emoji}</span> <span>{info.name}</span>
          </h2>
          {game && talk && !text && voice.can && <VoiceButton voice={voice} />}
        </div>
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
        <Pace.Provider value={speed}>
          <Player game={game} talk={voice.can && voice.on ? talk : null} voice={voice} chooseSpeed={chooseSpeed} name={info.name} start={start ?? { c: Math.max(0, game.cases.findIndex((c) => c.id === (config && game.first?.(config)))), s: 0 }} still={still} onClose={onClose} onPlay={onPlay} onPractice={onPractice} onText={() => setText(true)} />
        </Pace.Provider>
      ) : (
        <p className="lx-wait">{failed ? 'Could not load this. Check your internet and open it again.' : 'Loading…'}</p>
      )}
    </div>,
    document.body,
  );
}

/** the voice, on or off */
function VoiceButton({ voice }: { voice: VoiceSwitch }) {
  return (
    <button type="button" className={cx('lx-voice', voice.on && 'on')} aria-pressed={voice.on} onClick={voice.toggle}>
      <svg viewBox="0 0 24 24" aria-hidden>
        <path className="cone" d="M3 9.6c0-.6.4-1 1-1h3l4.6-3.9c.7-.6 1.7-.1 1.7.8v13c0 .9-1 1.4-1.7.8L7 15.4H4c-.6 0-1-.4-1-1z" />
        {voice.on ? (
          <>
            <path className="wave" d="M16.2 9.2a4 4 0 0 1 0 5.6" />
            <path className="wave far" d="M18.7 6.7a7.5 7.5 0 0 1 0 10.6" />
          </>
        ) : (
          <path className="wave" d="m16.4 9.4 5 5.2m0-5.2-5 5.2" />
        )}
      </svg>
      <span>Voice</span>
    </button>
  );
}

/** how fast it goes: the button shows the speed, a tap shows all of them */
function SpeedButton({ speed, choose }: { speed: number; choose: (x: number) => void }) {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);
  useBack(open ? close : undefined);
  return (
    <div className="lx-speed">
      <button type="button" className={cx('lx-rate', speed !== 1 && 'on')} aria-expanded={open} onClick={() => setOpen(!open)}>
        <small>Speed</small> <b>{speed}x</b>
      </button>
      {open && (
        // a tap beside the choices only closes them
        <div className="lx-shade" onClick={close}>
          <div className="lx-rates">
            {SPEEDS.map((x) => (
              <button key={x} type="button" className={cx(x === speed && 'on')} aria-pressed={x === speed} onClick={() => choose(x)}>
                {x}x
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function Player({ game, talk, voice, chooseSpeed, name, start, still, onClose, onPlay, onPractice, onText }: { game: LearnGame; talk: Talk | null; voice: VoiceSwitch; chooseSpeed: (x: number) => void; name: string; start?: Spot; still?: boolean; onClose: () => void; onPlay?: () => void; onPractice?: () => void; onText: () => void }) {
  const { cases, Board, seats } = game;
  const speed = useContext(Pace);
  const { spot, now, step, card, playing, seen, next, back, open, setPlaying } = usePlayer(cases, start, !still, !!talk, speed);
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
    const t = window.setTimeout(() => setTapped(id), 1000 / speed);
    return () => window.clearTimeout(t);
    // a new speed counts from the next picture
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [early, id]);
  usePace(root, speed, `${id}${early}`);
  // the finger, the flying points and a moment to look
  const least = (step.tap && from ? 1000 : 0) + (step.pops ? 2100 : 1500);
  const lines = card ? CARD_TALK[card] : talk?.[now.id]?.[spot.s];
  useSaying(voice, talk && lines && !still && (playing || card) ? lines[voice.lang === 'hi' ? 1 : 0] : null, card ?? id, least, speed, card ? () => {} : next);
  const groups = useMemo(() => [...new Set(cases.map((c) => c.group))], [cases]);

  useKeys({ ArrowRight: next, ArrowLeft: back });

  // upright the whole page scrolls: down to the examples, and up to the board for the one that was tapped
  const smooth = (): ScrollBehavior => (calmMotion() ? 'auto' : 'smooth');
  const pick = (i: number) => {
    open(i);
    root.current?.closest('.lx')?.scrollTo({ top: 0, behavior: smooth() });
  };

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
        <div className="lx-words" aria-live={talk ? 'off' : 'polite'}>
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
        <SpeedButton speed={speed} choose={chooseSpeed} />
      </nav>
      <button type="button" className="lx-more" onClick={() => list.current?.scrollIntoView({ block: 'start', behavior: smooth() })}>
        <span>All examples</span> <small>{cases.length}</small> <i aria-hidden>▼</i>
      </button>
      <div ref={list} className="lx-list">
        {groups.map((g) => (
          <section key={g}>
            <h4>{g}</h4>
            {cases.map(
              (c, i) =>
                c.group === g && (
                  <button key={c.id} type="button" className={cx('lx-row', i === spot.c && 'on', seen.has(c.id) && 'seen')} aria-current={i === spot.c || undefined} onClick={() => pick(i)}>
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
  const speed = useContext(Pace);
  useEffect(() => {
    setShown(wait ? from : now);
    if (!wait) return;
    const t = window.setTimeout(() => setShown(now), wait / speed);
    return () => window.clearTimeout(t);
    // a new speed doesn't count them again
    // eslint-disable-next-line react-hooks/exhaustive-deps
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
