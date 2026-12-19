// Grundy Split: rows of coin piles; tap a pile of 3 or more, slide the split point (equal halves are not allowed) with a live preview, Split; no split left loses
import { useEffect, useState } from 'react';
import type { GrundyView } from '../../types';
import { PileBoard, type PileSpec } from '../mindkit/Board';
import { CountDock } from '../mindkit/Dock';
import { MindShell } from '../mindkit/MindShell';
import { mindSfx } from '../mindkit/sounds';
import { useMind } from '../mindkit/useMind';
import type { PluggedTableProps as TableProps } from '../registry';

export const GRUNDY_RULE = 'Split one pile into two unequal piles · no split left, you lose';
const canSplit = (n: number) => n >= 3;

export function GrundyTable(props: TableProps) {
  const gv = props.view.plugged?.kind === 'grundy' ? props.view.plugged.grundy : null;
  if (!gv) {
    return (
      <main className="screen center-screen">
        <p className="muted">Stacking the coins…</p>
      </main>
    );
  }
  return <GrundyInner {...props} gv={gv} />;
}

function GrundyInner(props: TableProps & { gv: GrundyView }) {
  const { gv } = props;
  const m = useMind(props, gv, () => mindSfx.split());
  const [sel, setSel] = useState<number | null>(null);
  const [cut, setCut] = useState(1);
  const size = sel === null ? 0 : gv.piles[sel];
  const even = size > 0 && cut * 2 === size;

  useEffect(() => setSel(null), [gv.moves, m.myTurn]);

  const pickPile = (i: number) => {
    if (!m.live || i === sel) return;
    if (!canSplit(gv.piles[i])) {
      mindSfx.nope();
      props.actions.toast("Piles of 1 or 2 can't be split");
      return;
    }
    mindSfx.pick();
    setSel(i);
    setCut(1);
  };
  const go = async () => {
    if (sel === null || even || !m.live) return;
    if (await m.send({ kind: 'grundy', move: { type: 'split', pile: sel, take: cut } })) setSel(null);
  };

  // a knockout deal's fresh piles don't show the old round's last move
  const last = m.stale ? null : gv.last;
  const open = gv.piles.filter(canSplit).length;
  const piles: PileSpec[] = gv.piles.map((n, i) => {
    const part = last && (i === last.pile || i === last.pile + 1) ? (i === last.pile ? 'a' : 'b') : null;
    return {
      key: i,
      n,
      sel: sel === i,
      can: m.live,
      split: sel === i ? cut : undefined,
      className: [!canSplit(n) && 'mk-dead', part && 'mk-was', part && m.fresh && `mk-part-${part}`].filter(Boolean).join(' ') || undefined,
      mark: last && part ? { text: part === 'a' ? `✂ ${last.a + last.b}` : '', color: m.colorOf(last.playerId), seq: last.seq } : null,
      onTap: () => pickPile(i),
    };
  });
  const rows = gv.piles.length > 14 ? 3 : gv.piles.length > 7 ? 2 : 1;
  const lastLine = last ? `${m.name(last.playerId)} split ${last.a + last.b} into ${last.a} and ${last.b}` : null;
  const dock = m.myTurn ? (
    sel === null ? (
      <p className="mk-hint">Tap a pile of 3 or more coins</p>
    ) : (
      <CountDock
        count={cut}
        max={size - 1}
        onCount={(n) => {
          mindSfx.pick();
          setCut(n);
        }}
        sub={`and ${size - cut}`}
        skip={size % 2 === 0 ? size / 2 : undefined}
        noMax
        go={`Split ${cut} + ${size - cut}`}
        block={even ? "Can't split equally" : null}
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
      g={gv}
      kind="grundy"
      chip="✂️ Grundy Split"
      foot={`🪙 ${gv.piles.length} ${gv.piles.length === 1 ? 'pile' : 'piles'} · ${open} can still split`}
      rule={GRUNDY_RULE}
      board={<PileBoard piles={piles} rows={rows} most={56} />}
      dock={dock}
      lastLine={lastLine}
      prompt="Pick a pile of 3+, then where to split"
      winLine="Made the last split"
      loseLine="No split left"
    />
  );
}
