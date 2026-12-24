// Nim: piles of gold coins on the felt; tap a pile, choose how many (stepper or tap the coin height), Take; the last coin wins (or loses)
import { useEffect, useState } from 'react';
import type { NimView } from '../../types';
import { PileBoard, type PileSpec } from '../mindkit/Board';
import { CountDock } from '../mindkit/Dock';
import { MindShell } from '../mindkit/MindShell';
import { mindSfx } from '../mindkit/sounds';
import { useMind } from '../mindkit/useMind';
import type { PluggedTableProps as TableProps } from '../registry';

/** the one-line rule from the game's options */
export const nimRule = (nv: Pick<NimView, 'maxTake' | 'lastWins'>) =>
  `${nv.maxTake ? `Take 1 to ${nv.maxTake} from one pile` : 'Take any number from one pile'} · ${nv.lastWins ? 'last coin wins' : 'last coin loses'}`;

export function NimTable(props: TableProps) {
  const nv = props.view.plugged?.kind === 'nim' ? props.view.plugged.nim : null;
  if (!nv) {
    return (
      <main className="screen center-screen">
        <p className="muted">Stacking the coins…</p>
      </main>
    );
  }
  return <NimInner {...props} nv={nv} />;
}

function NimInner(props: TableProps & { nv: NimView }) {
  const { nv } = props;
  const m = useMind(props, nv, () => nv.last && mindSfx.take(nv.last.count));
  const [sel, setSel] = useState<number | null>(null);
  const [count, setCount] = useState(1);
  const maxOf = (i: number) => Math.min(nv.piles[i] ?? 0, nv.maxTake ?? Infinity);
  // a single pile is always the one picked
  const one = nv.piles.length === 1;
  const at = one ? (m.myTurn ? 0 : null) : sel;
  const max = at === null ? 0 : maxOf(at);

  // a new turn starts clean
  useEffect(() => {
    setSel(null);
    setCount(1);
  }, [nv.moves, m.myTurn]);

  const pickPile = (i: number) => {
    if (one || !m.live || !nv.piles[i] || i === sel) return;
    mindSfx.pick();
    setSel(i);
    setCount(1);
  };
  const pickCoin = (i: number, index: number) => {
    const n = nv.piles[i] - index;
    if (n > maxOf(i)) mindSfx.nope();
    else mindSfx.pick();
    setCount(Math.max(1, Math.min(maxOf(i), n)));
  };
  const go = async () => {
    if (at === null || !m.live) return;
    if (await m.send({ kind: 'nim', move: { type: 'take', pile: at, count } })) setSel(null);
  };

  // a knockout deal's fresh piles don't show the old round's last move
  const last = m.stale ? null : nv.last;
  const total = nv.piles.reduce((a, b) => a + b, 0);
  const piles: PileSpec[] = nv.piles.map((n, i) => ({
    key: i,
    n,
    name: one ? (n === 1 ? 'coin left' : 'coins left') : `Pile ${i + 1}`,
    aria: one ? (n === 1 ? '1 coin in the pile' : `${n} coins in the pile`) : undefined,
    sel: at === i,
    can: !one && m.live && n > 0,
    pick: at === i ? count : 0,
    fly: m.fresh && last?.pile === i ? { key: last.seq, count: last.count, ...m.toward(last.playerId) } : null,
    mark: last && last.pile === i ? { text: `−${last.count}`, color: m.colorOf(last.playerId), seq: last.seq } : null,
    onTap: () => pickPile(i),
    onCoin: one && !m.live ? undefined : (index) => pickCoin(i, index),
  }));
  const took = last && (one ? (last.count === 1 ? '1 coin' : `${last.count} coins`) : `${last.count} from pile ${last.pile + 1}`);
  const lastLine = last ? `${m.name(last.playerId)} took ${took}` : null;
  const dock = m.myTurn ? (
    at === null ? (
      <p className="mk-hint">Tap a pile to take from</p>
    ) : (
      <CountDock count={count} max={max} onCount={setCount} sub={`of ${max}`} go={`Take ${count}`} onGo={go} onCancel={one ? undefined : () => setSel(null)} busy={m.busy} />
    )
  ) : null;

  return (
    <MindShell
      {...props}
      m={m}
      g={nv}
      kind="nim"
      chip="🪙 Nim"
      foot={`🪙 ${total} coins left on the table · 🔁 ${nv.moves} moves`}
      rule={nimRule(nv)}
      board={one ? <PileBoard piles={piles} cap={20} most={58} /> : <PileBoard piles={piles} />}
      dock={dock}
      lastLine={lastLine}
      prompt={!one ? 'Pick a pile, then how many to take' : maxOf(0) <= 1 ? 'Take 1 coin' : `Take 1 to ${maxOf(0)} coins`}
      winLine={nv.lastWins ? 'Took the last coin' : 'Made them take the last coin'}
      loseLine={nv.lastWins ? 'No coin left to take' : 'Had to take the last coin'}
    />
  );
}
