import { useEffect, useRef, useState } from 'react';
import { cx } from '../../lib/cards';
import { sfx, unlockAudio } from '../../lib/sounds';
import { BINGO_MAX, bingoFull } from '../../types';
import { Ball, BingoGrid } from './Grid';

// Bingo setup: tap an empty cell to place the next number, tap a placed one to take it back, Auto-fill, Ready

const EMPTY: readonly number[] = Array<number>(BINGO_MAX).fill(0);
const SEND_MS = 300;

/** the lowest number not placed yet, or null when the grid is full */
export function nextNumber(grid: readonly number[]): number | null {
  const used = new Set(grid);
  for (let n = 1; n <= BINGO_MAX; n++) if (!used.has(n)) return n;
  return null;
}

export function BingoSetup({
  mine,
  ready,
  secsLeft,
  busy,
  onGrid,
  onAuto,
  onReady,
}: {
  mine: readonly number[] | null;
  ready: boolean;
  secsLeft: number;
  busy: boolean;
  onGrid: (grid: number[]) => Promise<boolean>;
  onAuto: () => Promise<boolean>;
  onReady: () => Promise<boolean>;
}) {
  const server = mine && mine.length === BINGO_MAX ? mine : EMPTY;
  const [draft, setDraft] = useState<number[]>(() => [...server]);
  const draftRef = useRef(draft);
  draftRef.current = draft;
  const serverRef = useRef(server);
  serverRef.current = server;
  const timer = useRef<number | null>(null);
  const inflight = useRef(0);
  const sent = useRef(server.join(','));
  /** the last save's answer, so Ready waits for one still on its way */
  const saving = useRef<Promise<boolean>>(Promise.resolve(true));
  const serverKey = server.join(',');

  // the server's grid wins whenever nothing of mine is waiting to go
  useEffect(() => {
    if (timer.current === null && inflight.current === 0) setDraft([...server]);
  }, [serverKey]);
  useEffect(() => () => {
    if (timer.current !== null) window.clearTimeout(timer.current);
  }, []);

  const flush = async () => {
    if (timer.current !== null) window.clearTimeout(timer.current);
    timer.current = null;
    const grid = draftRef.current;
    const key = grid.join(',');
    if (key === sent.current) return saving.current;
    sent.current = key;
    inflight.current++;
    saving.current = onGrid([...grid]);
    const ok = await saving.current;
    inflight.current--;
    if (!ok && timer.current === null && inflight.current === 0) {
      sent.current = serverRef.current.join(',');
      setDraft([...serverRef.current]);
    }
    return ok;
  };
  const queue = () => {
    if (timer.current !== null) window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => void flush(), SEND_MS);
  };

  const locked = ready || secsLeft <= 0;
  const cells = locked ? server : draft;
  const next = nextNumber(cells);
  const full = bingoFull(cells);
  const placed = cells.filter((n) => n > 0).length;

  const onCell = (i: number) => {
    if (locked) return;
    unlockAudio();
    const g = [...draftRef.current];
    if (g[i] > 0) {
      g[i] = 0;
      sfx.gomokuGhost();
    } else {
      const n = nextNumber(g);
      if (n === null) return;
      g[i] = n;
      sfx.gomokuStone();
    }
    navigator.vibrate?.(8);
    setDraft(g);
    draftRef.current = g;
    queue();
  };
  const auto = async () => {
    if (locked || busy) return;
    unlockAudio();
    await flush();
    if (await onAuto()) sfx.utttMark();
  };
  const lock = async () => {
    if (locked || busy) return;
    unlockAudio();
    // Ready locks what the server has: not before my grid is saved
    if (!(await flush())) return;
    if (await onReady()) sfx.utttBoard();
  };

  return (
    <div className="bg-setup">
      <div className={cx('bg-setup-head', !locked && 'mine')}>
        {locked ? (
          <span className="bg-next done">{ready ? '✅ Your grid is locked' : '⏰ Time is up'}</span>
        ) : next !== null ? (
          <span className="bg-next">
            <Ball key={next} n={next} size="lg" className="pop" />
            <span>Next number</span>
          </span>
        ) : (
          <span className="bg-next done">✅ All 25 placed</span>
        )}
        <span className="bg-placed">
          <b data-no-translate>{`${placed}/25`}</b>
          <i className="bg-tally-bar" aria-hidden>
            <i style={{ transform: `scaleX(${placed / BINGO_MAX})` }} />
          </i>
        </span>
      </div>
      <BingoGrid cells={cells} live={!locked} onCell={locked ? undefined : onCell} label="Your grid" className="arranging" />
      <div className="bg-setup-btns">
        <button type="button" className="btn ghost bg-btn" disabled={locked || full || busy} onClick={() => void auto()}>
          🎲 Auto-fill
        </button>
        <button type="button" className={cx('btn primary bg-btn', full && !locked && 'glow')} disabled={locked || busy} onClick={() => void lock()}>
          {ready ? '✅ Ready' : '👍 Ready'}
        </button>
      </div>
      <p className="bg-setup-tip">{locked ? 'Waiting for the others to get ready…' : full ? 'Happy with it? Tap Ready' : placed === 0 ? 'Tap a cell to place the next number' : 'Tap a number to take it back'}</p>
    </div>
  );
}
