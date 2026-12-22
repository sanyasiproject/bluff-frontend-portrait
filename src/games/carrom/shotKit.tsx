// Carrom shot controls, the same file in both apps (Wide and Upright): place the striker, pull back anywhere to aim
// (any direction, backward too), see how hard the shot is (never where it goes), then shoot or cancel.
// Everything is on my screen: my baseline at the bottom, board units 0..1, x right, y down
import { useEffect, useRef, useState, type PointerEvent as RPointerEvent } from 'react';
import { CARROM, PHYS, nearestFit, strikerFits, type CarromCoin, type CarromSide } from './lib';
import '../../styles/carrom-shot.css';

export interface Pt {
  x: number;
  y: number;
}

/** a pull this long (board units) is the top of the meter */
export const PULL_FULL = 0.38;
/** a pull shorter than this shoots nothing: let go here to cancel */
export const PULL_DEAD = 0.03;
/** Soft range: the whole pull spans only this much power, for gentle, exact shots */
export const SOFT_TOP = 0.28;

export type PowerRange = 'soft' | 'full';
export type ShotPhase = 'idle' | 'slide' | 'pull' | 'set';

export interface ShotAim {
  phase: ShotPhase;
  /** striker along my baseline, 0..1 */
  x: number;
  /** shot direction on my screen (unit), null before aiming */
  dir: Pt | null;
  /** how far along the meter, 0..1 (power comes from it and the range) */
  t: number;
  /** pulling, but back inside the cancel ring */
  cancel: boolean;
  /** where the pull started (the cancel ring) */
  from: Pt | null;
}

export interface ShotPrefs {
  range: PowerRange;
  /** true: lifting the finger shoots; false: lifting sets the aim and the Shoot button fires */
  quick: boolean;
}

const PREFS_KEY = 'carrom.controls.v1';

export function loadPrefs(): ShotPrefs {
  try {
    const p = JSON.parse(localStorage.getItem(PREFS_KEY) ?? '{}') as Partial<ShotPrefs>;
    return { range: p.range === 'soft' ? 'soft' : 'full', quick: p.quick === true };
  } catch {
    return { range: 'full', quick: false };
  }
}

function savePrefs(p: ShotPrefs) {
  try {
    localStorage.setItem(PREFS_KEY, JSON.stringify(p));
  } catch {
    // private mode: the choice lasts this visit only
  }
}

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

/** meter position to shot power: Full starts slow so soft shots get most of the pull; Soft is even and gentle */
export function powerOf(t: number, range: PowerRange): number {
  const k = clamp01(t);
  return range === 'soft' ? k * SOFT_TOP : Math.pow(k, 2.2);
}

/** striker speed for a power, as the physics launches it */
export const speedOf = (power: number) => PHYS.vMin + clamp01(power) * (PHYS.vMax - PHYS.vMin);

/** how far (board units) the striker rolls on open board before it stops, from the physics' friction */
export function reachOf(power: number): number {
  const v = speedOf(power);
  const f = PHYS.friction;
  const k = PHYS.drag;
  return v / k - (f / (k * k)) * Math.log(1 + (k * v) / f);
}

/** a word for the shot strength, by how far it rolls */
export function strengthOf(power: number): { word: string; tone: 'calm' | 'mid' | 'hot' | 'max' } {
  const r = reachOf(power);
  if (r < 0.3) return { word: 'Gentle tap', tone: 'calm' };
  if (r < 0.8) return { word: 'Soft', tone: 'calm' };
  if (r < 2) return { word: 'Medium', tone: 'mid' };
  if (r < 6) return { word: 'Strong', tone: 'hot' };
  return { word: 'Smash', tone: 'max' };
}

/** the striker's centre on my baseline for x 0..1 */
export const strikerAt = (x: number): Pt => ({
  x: CARROM.baseFrom + clamp01(x) * (CARROM.baseTo - CARROM.baseFrom),
  y: 1 - CARROM.baseAt,
});

const xOfScreen = (px: number) => clamp01((px - CARROM.baseFrom) / (CARROM.baseTo - CARROM.baseFrom));

/** a direction turned by `deg` degrees (screen: positive turns clockwise) */
export function turn(d: Pt, deg: number): Pt {
  const a = (deg * Math.PI) / 180;
  const c = Math.cos(a);
  const s = Math.sin(a);
  return { x: d.x * c - d.y * s, y: d.x * s + d.y * c };
}

/** how far the power dots reach from the striker: longer for a harder pull, stopped at the wall (shows strength, never where coins go) */
export function powerLine(from: Pt, d: Pt, t: number): Pt {
  const want = 0.05 + clamp01(t) * 0.33;
  const lo = CARROM.strikerR;
  const hi = 1 - CARROM.strikerR;
  const tx = d.x > 0 ? (hi - from.x) / d.x : d.x < 0 ? (lo - from.x) / d.x : Infinity;
  const ty = d.y > 0 ? (hi - from.y) / d.y : d.y < 0 ? (lo - from.y) / d.y : Infinity;
  const len = Math.max(0, Math.min(want, tx, ty));
  return { x: from.x + d.x * len, y: from.y + d.y * len };
}

interface Options {
  /** my turn and nothing in flight */
  enabled: boolean;
  /** board coins (server frame) and my side, for where the striker may sit */
  coins: readonly CarromCoin[];
  side: CarromSide;
  /** a pointer's board point on my screen */
  toPoint: (e: { clientX: number; clientY: number }) => Pt | null;
  /** x along my baseline, du to my right, df into the board, power 0..1 */
  onShoot: (x: number, du: number, df: number, power: number) => void;
  onBlocked: () => void;
}

/** the shot controls' state and handlers; pointer handlers go on the board's wrapper */
export function useShotControls({ enabled, coins, side, toPoint, onShoot, onBlocked }: Options) {
  const [aim, setAim] = useState<ShotAim>({ phase: 'idle', x: 0.5, dir: null, t: 0, cancel: false, from: null });
  const [prefs, setPrefsState] = useState<ShotPrefs>(loadPrefs);
  const drag = useRef<{ id: number; start: Pt; mode: 'wait' | 'slide' | 'pull'; keep: ShotAim } | null>(null);
  const live = useRef(aim);
  live.current = aim;
  const prefsRef = useRef(prefs);
  prefsRef.current = prefs;
  const blocked = !strikerFits(coins, side, aim.x);
  const power = powerOf(aim.t, prefs.range);

  const setPrefs = (p: Partial<ShotPrefs>) => {
    const next = { ...prefsRef.current, ...p };
    savePrefs(next);
    setPrefsState(next);
  };
  const freeX = (want: number) => nearestFit(coins, side, want) ?? want;
  const reset = (x = live.current.x) => setAim({ phase: 'idle', x, dir: null, t: 0, cancel: false, from: null });
  /** puts the striker at x (or the nearest free spot) and clears the aim */
  const place = (x: number) => reset(freeX(x));
  /** slides the striker, keeping any aim */
  const moveTo = (x: number, snap = false) => setAim((a) => ({ ...a, x: snap ? freeX(clamp01(x)) : clamp01(x) }));

  const fire = (a: ShotAim) => {
    if (!a.dir || a.t <= 0) return false;
    if (!strikerFits(coins, side, a.x)) {
      onBlocked();
      return false;
    }
    onShoot(a.x, a.dir.x, -a.dir.y, powerOf(a.t, prefsRef.current.range));
    reset(a.x);
    return true;
  };

  // a turn that ends (or a shot sent) drops any half-made aim
  useEffect(() => {
    if (!enabled) {
      drag.current = null;
      setAim((a) => (a.phase === 'idle' ? a : { ...a, phase: 'idle', dir: null, t: 0, cancel: false, from: null }));
    }
  }, [enabled]);

  const pullTo = (start: Pt, p: Pt, keep: ShotAim) => {
    const vx = start.x - p.x;
    const vy = start.y - p.y;
    const len = Math.hypot(vx, vy);
    if (len < PULL_DEAD) return setAim({ ...keep, phase: 'pull', cancel: true, from: start, t: 0, dir: keep.phase === 'set' ? keep.dir : null });
    setAim({ ...keep, phase: 'pull', cancel: false, from: start, dir: { x: vx / len, y: vy / len }, t: clamp01((len - PULL_DEAD) / (PULL_FULL - PULL_DEAD)) });
  };

  const onPointerDown = (e: RPointerEvent<HTMLElement>) => {
    if (!enabled || drag.current) return;
    if (e.button !== undefined && e.button > 0) return;
    const p = toPoint(e);
    if (!p) return;
    const a = live.current;
    const s = strikerAt(a.x);
    const onStriker = Math.hypot(p.x - s.x, p.y - s.y) < CARROM.strikerR * 2.4;
    const onLine = !onStriker && Math.abs(p.y - s.y) < 0.045 && p.x > CARROM.baseFrom - 0.06 && p.x < CARROM.baseTo + 0.06;
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // a pointer that is already gone
    }
    e.preventDefault();
    if (onLine) {
      drag.current = { id: e.pointerId, start: p, mode: 'slide', keep: a };
      setAim({ ...a, phase: 'slide', x: xOfScreen(p.x) });
      return;
    }
    // on the striker: sideways slides it, any other way pulls; elsewhere a pull starts at once
    drag.current = { id: e.pointerId, start: p, mode: onStriker ? 'wait' : 'pull', keep: a };
    if (!onStriker) pullTo(p, p, a);
  };

  const onPointerMove = (e: RPointerEvent<HTMLElement>) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    const p = toPoint(e);
    if (!p) return;
    if (d.mode === 'wait') {
      const mx = p.x - d.start.x;
      const my = p.y - d.start.y;
      if (Math.hypot(mx, my) < 0.012) return;
      d.mode = Math.abs(mx) > Math.abs(my) * 1.3 ? 'slide' : 'pull';
    }
    if (d.mode === 'slide') return setAim({ ...live.current, phase: 'slide', x: xOfScreen(p.x) });
    pullTo(d.start, p, d.keep);
  };

  const onPointerUp = (e: RPointerEvent<HTMLElement>) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    drag.current = null;
    const a = live.current;
    if (d.mode === 'slide') {
      // let go on a coin: hop to the nearest free spot; an aim made before stays
      const x = freeX(a.x);
      const back = d.keep.phase === 'set' && d.keep.dir ? 'set' : 'idle';
      return setAim({ ...a, x, phase: back, dir: back === 'set' ? d.keep.dir : null, t: back === 'set' ? d.keep.t : 0, cancel: false, from: null });
    }
    if (d.mode === 'wait') {
      // a tap on the striker: nothing changes
      return setAim(d.keep);
    }
    if (a.cancel || !a.dir || a.t <= 0 || e.type === 'pointercancel') return reset(a.x);
    if (prefsRef.current.quick) {
      fire(a);
      return;
    }
    setAim({ ...a, phase: 'set', cancel: false, from: null });
  };

  // keys: arrows move the striker (aim set: ↑↓ power, ←→ fine turn with Shift), Enter/Space shoot, Esc cancels
  useEffect(() => {
    if (!enabled) return;
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement | null;
      if (el && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.isContentEditable)) return;
      const a = live.current;
      const set = a.phase === 'set' && a.dir;
      // Enter/Space on a focused button press that button, they don't shoot
      if ((e.key === 'Enter' || e.key === ' ') && el?.closest?.('button, a, summary, [role="button"]')) return;
      if (e.key === 'Escape' && a.phase !== 'idle') return reset(a.x);
      if ((e.key === 'Enter' || e.key === ' ') && set) {
        e.preventDefault();
        fire(a);
        return;
      }
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
        e.preventDefault();
        const sign = e.key === 'ArrowLeft' ? -1 : 1;
        if (set && e.shiftKey) return setAim({ ...a, dir: turn(a.dir!, sign * 0.5) });
        return moveTo(a.x + sign * (e.shiftKey ? 0.05 : 0.01), true);
      }
      if ((e.key === 'ArrowUp' || e.key === 'ArrowDown') && set) {
        e.preventDefault();
        setAim({ ...a, t: clamp01(a.t + (e.key === 'ArrowUp' ? 0.02 : -0.02)) });
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [enabled, coins, side]);

  return {
    aim,
    power,
    blocked,
    prefs,
    setPrefs,
    place,
    moveTo,
    /** fine turn of a set aim */
    turnBy: (deg: number) => setAim((a) => (a.dir ? { ...a, dir: turn(a.dir, deg) } : a)),
    /** nudge a set aim's meter */
    nudge: (dt: number) => setAim((a) => (a.dir ? { ...a, t: clamp01(a.t + dt) } : a)),
    shoot: () => fire(live.current),
    cancel: () => reset(),
    handlers: { onPointerDown, onPointerMove, onPointerUp, onPointerCancel: onPointerUp },
  };
}

export type ShotControls = ReturnType<typeof useShotControls>;

const TONE: Record<string, string> = { calm: '#69f0ae', mid: '#ffd54f', hot: '#ffa040', max: '#ff5252' };

/** the aim drawing, in board units times k (k = 1 when the SVG is in board units): only the way and the strength, no path prediction */
export function ShotOverlay({ c, k = 1 }: { c: ShotControls; k?: number }) {
  const { aim, power, blocked } = c;
  const s = strikerAt(aim.x);
  const S = (v: number) => v * k;
  const R = CARROM.strikerR;
  const showAim = !!aim.dir && !aim.cancel && (aim.phase === 'pull' || aim.phase === 'set' || (aim.phase === 'slide' && aim.t > 0));
  const tone = TONE[strengthOf(power).tone];
  const base0 = strikerAt(0);
  const base1 = strikerAt(1);
  const tip = showAim ? powerLine(s, aim.dir!, aim.t) : null;
  // the dots grow with the pull: more of them, bigger, warmer
  const gap = 0.022;
  const dots: Pt[] = [];
  if (tip) {
    const len = Math.hypot(tip.x - s.x, tip.y - s.y);
    for (let d = R + 0.012; d <= len + 1e-9; d += gap) dots.push({ x: s.x + aim.dir!.x * d, y: s.y + aim.dir!.y * d });
  }
  return (
    <g className="cs-overlay" aria-hidden pointerEvents="none">
      {/* the baseline the striker slides on */}
      <line x1={S(base0.x)} y1={S(s.y)} x2={S(base1.x)} y2={S(s.y)} stroke="#ffd54f" strokeWidth={S(0.006)} strokeOpacity={aim.phase === 'slide' ? 0.95 : 0.45} strokeLinecap="round" strokeDasharray={`${S(0.001)} ${S(0.016)}`} />
      {aim.phase === 'idle' && (
        <g className="cs-arrows" fill="#ffd54f">
          <path d={`M${S(s.x - R - 0.024)} ${S(s.y)}l${S(0.014)} ${S(-0.011)}v${S(0.022)}z`} />
          <path d={`M${S(s.x + R + 0.024)} ${S(s.y)}l${S(-0.014)} ${S(-0.011)}v${S(0.022)}z`} />
        </g>
      )}
      {tip && (
        <g>
          {dots.map((p, i) => (
            <circle key={i} cx={S(p.x)} cy={S(p.y)} r={S(0.004 + aim.t * 0.0035)} fill={tone} stroke="#2a1608" strokeOpacity={0.5} strokeWidth={S(0.0015)} />
          ))}
          {/* the power ring round the striker */}
          <circle cx={S(s.x)} cy={S(s.y)} r={S(R * (1.25 + aim.t * 1.4))} fill={tone} fillOpacity={0.1} stroke={tone} strokeWidth={S(0.004 + aim.t * 0.004)} />
        </g>
      )}
      {/* the pull: the cancel ring where it started */}
      {aim.phase === 'pull' && aim.from && (
        <g>
          <circle cx={S(aim.from.x)} cy={S(aim.from.y)} r={S(PULL_DEAD)} fill={aim.cancel ? '#ff5252' : '#fff'} fillOpacity={aim.cancel ? 0.3 : 0.08} stroke={aim.cancel ? '#ff8a80' : '#fff'} strokeOpacity={0.8} strokeWidth={S(0.003)} />
          {aim.cancel && (
            <path d={`M${S(aim.from.x - 0.012)} ${S(aim.from.y - 0.012)}l${S(0.024)} ${S(0.024)}m0 ${S(-0.024)}l${S(-0.024)} ${S(0.024)}`} stroke="#fff" strokeWidth={S(0.005)} strokeLinecap="round" />
          )}
        </g>
      )}
      {blocked && <circle cx={S(s.x)} cy={S(s.y)} r={S(R * 1.3)} fill="#ff1744" fillOpacity={0.3} stroke="#ff1744" strokeWidth={S(0.003)} />}
    </g>
  );
}

/** hold-to-repeat button for fine steps */
function Step({ label, title, onStep, disabled }: { label: string; title: string; onStep: () => void; disabled?: boolean }) {
  const timer = useRef<number | null>(null);
  const stop = () => {
    if (timer.current !== null) window.clearTimeout(timer.current);
    timer.current = null;
  };
  useEffect(() => stop, []);
  const start = (e: RPointerEvent<HTMLButtonElement>) => {
    if (disabled) return;
    e.preventDefault();
    onStep();
    let wait = 380;
    const again = () => {
      onStep();
      wait = Math.max(45, wait * 0.75);
      timer.current = window.setTimeout(again, wait);
    };
    timer.current = window.setTimeout(again, wait);
  };
  return (
    <button
      type="button"
      className="cs-step"
      aria-label={title}
      title={title}
      disabled={disabled}
      onPointerDown={start}
      onPointerUp={stop}
      onPointerLeave={stop}
      onPointerCancel={stop}
      onClick={(e) => {
        // keyboard press (no pointer): one step
        if (e.detail === 0) onStep();
      }}
    >
      {label}
    </button>
  );
}

/** the control dock: striker slider, power meter, Soft/Full, and (aim set) fine aim, Cancel and Shoot; 'bar' is one short row (landscape) */
export function ShotDock({ c, live, layout = 'row' }: { c: ShotControls; live: boolean; layout?: 'row' | 'bar' }) {
  const { aim, power, blocked, prefs } = c;
  const set = aim.phase === 'set' && !!aim.dir;
  const aiming = aim.phase === 'pull' && !aim.cancel && !!aim.dir;
  const st = strengthOf(power);
  const showPower = (set || aiming) && aim.t > 0;
  let hint = 'Drag anywhere on the board and pull back to aim';
  if (blocked) hint = 'The striker is on a coin: slide it off';
  else if (aim.phase === 'pull' && aim.cancel) hint = 'Let go here to cancel';
  else if (aiming) hint = prefs.quick ? 'Let go to shoot · back to the ring cancels' : 'Let go to set the aim';
  else if (set) hint = 'Fine-tune, then Shoot';
  else if (aim.phase === 'slide') hint = 'Let go to place the striker';
  const meter = (
    <div className="cs-meter" aria-label={showPower ? `Power ${st.word}, ${Math.round(aim.t * 100)}%` : 'Power'} data-tone={st.tone}>
      <i style={{ width: `${showPower ? Math.max(3, aim.t * 100) : 0}%` }} />
      <span>{showPower ? `${st.word} · ${Math.round(aim.t * 100)}%` : 'Power'}</span>
    </div>
  );
  const range = (
    <div className="cs-range" role="radiogroup" aria-label="Power range">
      <button type="button" role="radio" aria-checked={prefs.range === 'soft'} className={prefs.range === 'soft' ? 'on' : ''} onClick={() => c.setPrefs({ range: 'soft' })} title="Soft: the whole pull is a gentle shot">
        🐢 Soft
      </button>
      <button type="button" role="radio" aria-checked={prefs.range === 'full'} className={prefs.range === 'full' ? 'on' : ''} onClick={() => c.setPrefs({ range: 'full' })} title="Full: from a tap to a smash">
        💥 Full
      </button>
    </div>
  );
  const fine = (
    <>
      <Step label="⟲" title="Turn aim left" disabled={!live} onStep={() => c.turnBy(-0.4)} />
      <Step label="⟳" title="Turn aim right" disabled={!live} onStep={() => c.turnBy(0.4)} />
      <Step label="−" title="Less power" disabled={!live} onStep={() => c.nudge(-0.015)} />
      <Step label="+" title="More power" disabled={!live} onStep={() => c.nudge(0.015)} />
    </>
  );
  const fire = (
    <>
      <button type="button" className="cs-cancel" aria-label="Cancel the aim" disabled={!live} onClick={c.cancel}>
        ✕
      </button>
      <button type="button" className="cs-shoot" disabled={!live || blocked} onClick={() => c.shoot()}>
        🎯 Shoot
      </button>
    </>
  );
  const place = (
    <>
      <Step label="◀" title="Striker left" disabled={!live} onStep={() => c.moveTo(aim.x - 0.008, true)} />
      <input
        className="cs-slider"
        type="range"
        min={0}
        max={1000}
        step={1}
        value={Math.round(aim.x * 1000)}
        disabled={!live}
        aria-label="Striker position"
        onChange={(e) => c.moveTo(Number(e.target.value) / 1000)}
        onPointerUp={() => c.moveTo(aim.x, true)}
        onKeyUp={() => c.moveTo(aim.x, true)}
      />
      <Step label="▶" title="Striker right" disabled={!live} onStep={() => c.moveTo(aim.x + 0.008, true)} />
    </>
  );
  const quick = (
    <label className="cs-quick" title="On: lifting your finger shoots at once. Off: you get a Shoot button">
      <input type="checkbox" checked={prefs.quick} onChange={(e) => c.setPrefs({ quick: e.target.checked })} />
      <span>Lift to shoot</span>
    </label>
  );
  if (layout === 'bar') {
    return (
      <div className={`cs-dock cs-bar${live ? ' live' : ''}${set ? ' set' : ''}`} role="group" aria-label="Striker controls">
        <div className="cs-row">
          {set ? fine : place}
          {meter}
          {set ? fire : range}
          {!set && quick}
        </div>
      </div>
    );
  }
  return (
    <div className={`cs-dock cs-row-layout${live ? ' live' : ''}${set ? ' set' : ''}`} role="group" aria-label="Striker controls">
      <div className="cs-row cs-place">{place}</div>
      <div className="cs-row cs-meter-row">
        {meter}
        {range}
      </div>
      {set ? (
        <div className="cs-row cs-fine">
          {fine}
          {fire}
        </div>
      ) : (
        <div className="cs-row cs-help">
          <span className="cs-hint">{live ? hint : 'Wait for your turn'}</span>
          {quick}
        </div>
      )}
    </div>
  );
}
