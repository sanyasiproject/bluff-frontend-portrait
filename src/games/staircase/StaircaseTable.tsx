// Staircase Nim: coins on wooden stairs; tap a step, choose how many go down one step (from step 1 they leave), Move; whoever moves last wins
import { useEffect, useState } from 'react';
import type { StaircaseView } from '../../types';
import { CountDock } from '../mindkit/Dock';
import { MindShell } from '../mindkit/MindShell';
import { mindSfx } from '../mindkit/sounds';
import { useMind } from '../mindkit/useMind';
import type { PluggedTableProps as TableProps } from '../registry';
import { Stairs } from './Stairs';

export const STAIRCASE_RULE = 'Move coins from one step down one step · from step 1 they leave · last move wins';
const coins = (k: number) => (k === 1 ? '1 coin' : `${k} coins`);

export function StaircaseTable(props: TableProps) {
  const sv = props.view.plugged?.kind === 'staircase' ? props.view.plugged.staircase : null;
  if (!sv) {
    return (
      <main className="screen center-screen">
        <p className="muted">Stacking the coins…</p>
      </main>
    );
  }
  return <StaircaseInner {...props} sv={sv} />;
}

function StaircaseInner(props: TableProps & { sv: StaircaseView }) {
  const { sv } = props;
  const m = useMind(props, sv, () => sv.last && mindSfx.step(sv.last.count));
  const [sel, setSel] = useState<number | null>(null);
  const [count, setCount] = useState(1);
  const max = sel === null ? 0 : sv.steps[sel];

  useEffect(() => setSel(null), [sv.moves, m.myTurn]);

  const pickStep = (i: number) => {
    if (!m.live || !sv.steps[i] || i === sel) return;
    mindSfx.pick();
    setSel(i);
    setCount(1);
  };
  const pickCoin = (i: number, index: number) => {
    mindSfx.pick();
    setCount(Math.max(1, Math.min(sv.steps[i], sv.steps[i] - index)));
  };
  const go = async () => {
    if (sel === null || !m.live) return;
    if (await m.send({ kind: 'staircase', move: { type: 'move', step: sel + 1, count } })) setSel(null);
  };

  // a knockout deal's fresh piles don't show the old round's last move
  const last = m.stale ? null : sv.last;
  const onStairs = sv.steps.reduce((a, b) => a + b, 0);
  const lastLine = last ? `${m.name(last.playerId)} moved ${coins(last.count)} ${last.step === 1 ? 'off the stairs' : `from step ${last.step} to ${last.step - 1}`}` : null;
  const dock = m.myTurn ? (
    sel === null ? (
      <p className="mk-hint">Tap a step with coins</p>
    ) : (
      <CountDock
        count={count}
        max={max}
        onCount={setCount}
        sub={`of ${max}`}
        go={sel === 0 ? `Move ${count} off` : `Move ${count} down`}
        onGo={go}
        onCancel={() => setSel(null)}
        busy={m.busy}
      />
    )
  ) : null;

  return (
    <MindShell
      {...props}
      m={m}
      g={sv}
      kind="staircase"
      chip="🪜 Staircase Nim"
      foot={`🪜 ${onStairs} coins on the stairs · ${sv.ground} on the ground`}
      rule={STAIRCASE_RULE}
      board={
        <Stairs
          steps={sv.steps}
          ground={sv.ground}
          sel={sel}
          pick={count}
          can={m.live}
          last={last ? { step: last.step, count: last.count, color: m.colorOf(last.playerId), seq: last.seq } : null}
          fresh={m.fresh}
          onStep={pickStep}
          onCoin={pickCoin}
        />
      }
      dock={dock}
      lastLine={lastLine}
      prompt="Pick a step, then how many go down"
      winLine="Made the last move"
      loseLine="No coin left to move"
    />
  );
}
