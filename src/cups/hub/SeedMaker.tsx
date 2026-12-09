// "Who plays whom" when the host arranges it (solo cups): the real bracket, or the groups / first games, tap two players to swap them
import { useMemo, useState } from 'react';
import { cx } from '../../lib/cards';
import type { CupView } from '../../types';
import { Section, SideAvatars, sideLabel } from '../bits';
import { planCup, stageMembers } from '../engine';
import { cupToast } from '../kit';
import type { CupsSource } from '../source';
import { Bracket } from './Bracket';
import { matchName, stageName } from './util';

/** the order the host has set (cup.sides), then anyone who joined since, in join order */
export function seedOrder(cup: CupView): string[] {
  const ids = cup.entrants.filter((e) => !e.left).map((e) => e.id);
  const set = cup.sides.filter((s) => ids.includes(s));
  return [...set, ...ids.filter((id) => !set.includes(id))];
}

/** the cup as it would be planned with this order (for the bracket and the boxes) */
export function previewCup(cup: CupView, order: string[]): CupView | null {
  if (order.length < 2) return null;
  try {
    const core = planCup(cup.settings, order, () => 0);
    return { ...cup, ...core, status: 'lobby', championId: null, podium: [], tables: {} };
  } catch {
    return null;
  }
}

interface Box {
  key: string;
  title: string;
  sides: string[];
}

/** groups, or the first round's games, as boxes of players */
function boxesOf(preview: CupView): Box[] {
  const groups = preview.stages.filter((st) => st.kind === 'group');
  if (groups.length) return groups.map((st) => ({ key: st.id, title: stageName(st), sides: stageMembers(preview, st.id) }));
  const first = preview.matches.filter((m) => m.stage === preview.stages[0]?.id && m.round === 0 && m.slots.length > 1);
  return first.map((m, i) => ({
    key: m.id,
    title: preview.settings.format === 'league' ? `Game ${i + 1}` : matchName(m),
    sides: m.slots.flatMap((s) => (s.side ? [s.side] : [])),
  }));
}

export function SeedMaker({ cup, meSide, host, source }: { cup: CupView; meSide: string | null; host: boolean; source: CupsSource }) {
  const [picked, setPicked] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const order = useMemo(() => seedOrder(cup), [cup]);
  const preview = useMemo(() => previewCup(cup, order), [cup, order]);
  const save = async (next: string[]) => {
    setBusy(true);
    try {
      await source.setSeeds(cup.id, next);
    } catch (err) {
      cupToast(err instanceof Error ? err.message : 'Could not change who plays whom');
    } finally {
      setBusy(false);
    }
  };
  const tap = (side: string) => {
    if (!host || busy) return;
    if (!picked) return setPicked(side);
    if (picked === side) return setPicked(null);
    const next = [...order];
    const a = next.indexOf(picked);
    const b = next.indexOf(side);
    setPicked(null);
    if (a < 0 || b < 0) return;
    [next[a], next[b]] = [next[b], next[a]];
    void save(next);
  };
  const shuffle = () => {
    const next = [...order];
    for (let i = next.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [next[i], next[j]] = [next[j], next[i]];
    }
    setPicked(null);
    void save(next);
  };
  const everyone = cup.settings.format === 'league' && cup.settings.leagueSize === 0;
  const bracket = cup.settings.format === 'knockout' && cup.settings.koSize <= 2;
  const hint = !host ? 'The host arranges who plays whom' : picked ? `Now tap who swaps with ${sideLabel(cup, picked)}` : 'Tap two players to swap them';
  return (
    <Section
      className="cup-seeds"
      icon="🎯"
      title="Who plays whom"
      hint={everyone ? 'Everyone plays in one game: nothing to arrange' : hint}
      action={
        host && !everyone && order.length > 2 ? (
          <button type="button" className="btn small ghost" disabled={busy} onClick={shuffle}>
            🎲 Shuffle
          </button>
        ) : undefined
      }
    >
      {!preview ? (
        <p className="cup-seeds-wait">Waiting for more players</p>
      ) : everyone ? null : bracket ? (
        <div className="cup-seeds-bracket">
          <Bracket cup={preview} meSide={meSide} onMatch={() => undefined} editable={host ? { picked, onTap: tap } : undefined} />
        </div>
      ) : (
        <ul className="cup-seeds-boxes">
          {boxesOf(preview).map((box) => (
            <li key={box.key} className="cup-seeds-box">
              <b>{box.title}</b>
              {box.sides.map((s) => (
                <button key={s} type="button" className={cx('cup-seeds-side', picked === s && 'picked', s === meSide && 'me')} disabled={!host} aria-pressed={picked === s} onClick={() => tap(s)}>
                  <SideAvatars cup={cup} side={s} size="sm" />
                  <span data-no-translate>{sideLabel(cup, s)}</span>
                </button>
              ))}
            </li>
          ))}
        </ul>
      )}
    </Section>
  );
}
