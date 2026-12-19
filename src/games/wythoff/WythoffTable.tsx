// Wythoff: two piles of gold coins with a Both button between them; pick pile A, pile B or Both, choose how many, Take; the last coin wins
import { useEffect, useState } from 'react';
import { cx } from '../../lib/cards';
import type { WythoffView } from '../../types';
import { PileBoard, type PileSpec } from '../mindkit/Board';
import { CountDock } from '../mindkit/Dock';
import { MindShell } from '../mindkit/MindShell';
import { mindSfx } from '../mindkit/sounds';
import { useMind } from '../mindkit/useMind';
import type { PluggedTableProps as TableProps } from '../registry';

type From = 'a' | 'b' | 'both';
export const WYTHOFF_RULE = 'Take any number from one pile, or the same number from both · last coin wins';
const FROM_TEXT: Record<From, string> = { a: 'pile A', b: 'pile B', both: 'both piles' };

export function WythoffTable(props: TableProps) {
  const wv = props.view.plugged?.kind === 'wythoff' ? props.view.plugged.wythoff : null;
  if (!wv) {
    return (
      <main className="screen center-screen">
        <p className="muted">Stacking the coins…</p>
      </main>
    );
  }
  return <WythoffInner {...props} wv={wv} />;
}

function WythoffInner(props: TableProps & { wv: WythoffView }) {
  const { wv } = props;
  const m = useMind(props, wv, () => wv.last && mindSfx.take(wv.last.from === 'both' ? wv.last.count * 2 : wv.last.count));
  const [from, setFrom] = useState<From | null>(null);
  const [count, setCount] = useState(1);
  const [a, b] = wv.piles;
  const maxOf = (f: From) => (f === 'a' ? a : f === 'b' ? b : Math.min(a, b));
  const max = from ? maxOf(from) : 0;

  useEffect(() => setFrom(null), [wv.moves, m.myTurn]);

  const choose = (f: From) => {
    if (!m.live || !maxOf(f) || f === from) return;
    mindSfx.pick();
    setFrom(f);
    setCount((c) => Math.max(1, Math.min(c, maxOf(f))));
  };
  const pickCoin = (pile: 0 | 1, index: number) => {
    if (!from) return;
    const n = wv.piles[pile] - index;
    if (n > max) mindSfx.nope();
    else mindSfx.pick();
    setCount(Math.max(1, Math.min(max, n)));
  };
  const go = async () => {
    if (!from || !m.live) return;
    if (await m.send({ kind: 'wythoff', move: { type: 'take', from, count } })) setFrom(null);
  };

  // a knockout deal's fresh piles don't show the old round's last move
  const last = m.stale ? null : wv.last;
  const hit = (k: 'a' | 'b') => !!last && (last.from === k || last.from === 'both');
  const pile = (k: 'a' | 'b', i: 0 | 1): PileSpec => {
    const on = from === k || from === 'both';
    return {
      key: k,
      n: wv.piles[i],
      name: k === 'a' ? 'Pile A' : 'Pile B',
      sel: on,
      can: m.live && wv.piles[i] > 0,
      pick: on ? count : 0,
      fly: m.fresh && last && hit(k) ? { key: last.seq, count: last.count, ...m.toward(last.playerId) } : null,
      mark: last && hit(k) ? { text: `−${last.count}`, color: m.colorOf(last.playerId), seq: last.seq } : null,
      onTap: () => choose(k),
      onCoin: (index) => pickCoin(i, index),
    };
  };
  const bothOff = !m.live || !a || !b;
  const mid = (
    <button type="button" className={cx('mk-both', from === 'both' && 'on', last?.from === 'both' && 'was')} disabled={bothOff} onClick={() => choose('both')} aria-pressed={from === 'both'}>
      <i aria-hidden>⇆</i>
      <span>Both</span>
    </button>
  );
  const lastLine = last ? `${m.name(last.playerId)} took ${last.count} from ${FROM_TEXT[last.from]}` : null;
  const dock = m.myTurn ? (
    !from ? (
      <p className="mk-hint">Tap pile A, pile B or Both</p>
    ) : (
      <CountDock
        count={count}
        max={max}
        onCount={setCount}
        sub={`of ${max}`}
        go={from === 'both' ? `Take ${count} + ${count}` : `Take ${count}`}
        onGo={go}
        onCancel={() => setFrom(null)}
        busy={m.busy}
      />
    )
  ) : null;

  return (
    <MindShell
      {...props}
      m={m}
      g={wv}
      kind="wythoff"
      chip="👑 Wythoff"
      foot={`🪙 Pile A ${a} · Pile B ${b} · 🔁 ${wv.moves} moves`}
      rule={WYTHOFF_RULE}
      board={<PileBoard piles={[pile('a', 0), pile('b', 1)]} mid={mid} reserve={80} />}
      dock={dock}
      lastLine={lastLine}
      prompt="Pick A, B or Both, then how many"
      winLine="Took the last coin"
      loseLine="No coin left to take"
    />
  );
}
