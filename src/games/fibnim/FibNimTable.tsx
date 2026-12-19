// Fibonacci Nim: one big pile in towers of twenty; the last take and today's limit (twice it) on the felt; choose how many, Take; the last coin wins
import { useEffect, useState, type CSSProperties } from 'react';
import type { FibNimView } from '../../types';
import { PileBoard } from '../mindkit/Board';
import { CountDock } from '../mindkit/Dock';
import { MindShell } from '../mindkit/MindShell';
import { mindSfx } from '../mindkit/sounds';
import { useMind } from '../mindkit/useMind';
import type { PluggedTableProps as TableProps } from '../registry';

export const FIBNIM_RULE = 'Take up to twice the last take · the first take leaves at least one · last coin wins';

export function FibNimTable(props: TableProps) {
  const fv = props.view.plugged?.kind === 'fibnim' ? props.view.plugged.fibnim : null;
  if (!fv) {
    return (
      <main className="screen center-screen">
        <p className="muted">Stacking the coins…</p>
      </main>
    );
  }
  return <FibNimInner {...props} fv={fv} />;
}

function FibNimInner(props: TableProps & { fv: FibNimView }) {
  const { fv } = props;
  const m = useMind(props, fv, () => fv.last && mindSfx.take(fv.last.count));
  const [count, setCount] = useState(1);
  const max = Math.max(1, fv.maxTake);

  useEffect(() => setCount(1), [fv.moves, m.myTurn]);

  const pickCoin = (index: number) => {
    const n = fv.coins - index;
    if (n > max) mindSfx.nope();
    else mindSfx.pick();
    setCount(Math.max(1, Math.min(max, n)));
  };
  const go = () => m.live && void m.send({ kind: 'fibnim', move: { type: 'take', count } });

  // a knockout deal's fresh piles don't show the old round's last move
  const last = m.stale ? null : fv.last;
  // no "…, 30 left" tail: the pile shows what's left, and a line ending in "left" meets a broad Hindi pattern
  const lastLine = last ? `${m.name(last.playerId)} took ${last.count === 1 ? '1 coin' : `${last.count} coins`}` : null;
  const limit = (
    <div className="mk-fib" style={{ '--mc': last ? m.colorOf(last.playerId) : 'transparent' } as CSSProperties}>
      <span className="mk-fib-box">
        <small>Last take</small>
        <b key={fv.lastTake ?? 0}>{fv.lastTake ?? '–'}</b>
      </span>
      <i className="mk-fib-arrow" aria-hidden>
        {fv.lastTake === null ? '↓' : '× 2 ↓'}
      </i>
      <span className="mk-fib-box now">
        <small>{fv.lastTake === null ? 'First take' : 'Take up to'}</small>
        <b key={`${fv.moves}.${fv.maxTake}`}>{m.sides.done || !fv.coins ? '–' : fv.maxTake}</b>
      </span>
    </div>
  );
  const dock = m.myTurn ? <CountDock count={Math.min(count, max)} max={max} onCount={setCount} sub={`of ${max}`} go={`Take ${Math.min(count, max)}`} onGo={go} busy={m.busy} /> : null;

  return (
    <MindShell
      {...props}
      m={m}
      g={fv}
      kind="fibnim"
      chip="🌀 Fibonacci Nim"
      foot={`🪙 ${fv.coins} coins in the pile · 🔁 ${fv.moves} moves`}
      rule={FIBNIM_RULE}
      board={
        <PileBoard
          piles={[
            {
              key: 'pile',
              n: fv.coins,
              name: fv.coins === 1 ? 'coin left' : 'coins left',
              aria: fv.coins === 1 ? '1 coin in the pile' : `${fv.coins} coins in the pile`,
              sel: m.myTurn,
              can: false,
              pick: m.myTurn ? Math.min(count, max) : 0,
              fly: m.fresh && last ? { key: last.seq, count: last.count, ...m.toward(last.playerId) } : null,
              mark: last ? { text: `−${last.count}`, color: m.colorOf(last.playerId), seq: last.seq } : null,
              onCoin: m.live ? pickCoin : undefined,
            },
          ]}
          cap={20}
          most={58}
          reserve={190}
        >
          {limit}
        </PileBoard>
      }
      dock={dock}
      lastLine={lastLine}
      prompt={max === 1 ? 'Take 1 coin' : `Take 1 to ${max} coins`}
      winLine="Took the last coin"
      loseLine="No coin left to take"
    />
  );
}
