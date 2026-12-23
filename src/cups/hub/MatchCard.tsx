// One match as a card: game art, name, sides with scores, status as icon + word, and its one action (Play / Back / Watch) + host ⋯
import { useState, type ReactNode } from 'react';
import { GameArt } from '../../art/GameArt';
import { cx } from '../../lib/cards';
import { gameInfo, type CupMatchView, type CupView } from '../../types';
import { SideAvatars, SideChip, StatusPill, sideLabel } from '../bits';
import { liveSides, matchSides, ordinal, placeOrder, srcText } from '../engine';
import type { CupsSource } from '../source';
import { BoardChooser } from './MatchSheet';
import { HostTools } from './HostTools';
import { gameOf, isBoards, matchName, plain, seriesText, sidesText, tableOf, waitsFor, type MeInCup } from './util';

/** the sides that went on (or won), best first */
export function winnersOf(cup: CupView, m: CupMatchView): string[] {
  if (!m.result || m.result.how === 'void') return [];
  const absent = m.absent ?? [];
  const order = placeOrder(cup, m).filter((s) => !absent.includes(s));
  return order.slice(0, Math.max(1, m.advance || 1));
}

/** "won, Zoya didn't come", "Nobody came", "Coin decided it" */
export function resultNote(cup: CupView, m: CupMatchView): string | null {
  const r = m.result;
  if (!r) return null;
  // an open cup drops a game when someone didn't come
  if (r.how === 'void') return cup.settings.format !== 'open' ? 'Nobody came' : m.absent?.length ? `${sidesText(cup, m.absent)} didn't come` : 'Too short, no points';
  if (r.how === 'toss') return 'The coin decided it';
  const absent = m.absent ?? [];
  if (r.how === 'walkover' || absent.length) return absent.length ? `${sidesText(cup, absent)} didn't come` : 'Won, the others left';
  return null;
}

/** LIVE / ▶ READY / ⏸ PAUSED / ⏳ After SF2 / winner face + score */
export function MatchStatus({ cup, m }: { cup: CupView; m: CupMatchView }) {
  if (m.status === 'live') return <StatusPill status="live" />;
  if (m.status === 'ready') return m.hold ? <StatusPill status="out" text="⏸ PAUSED" /> : <StatusPill status="ready" text="▶ READY" />;
  if (m.status === 'waiting') {
    const after = waitsFor(cup, m, true);
    return <StatusPill status="waiting" text={after ? `⏳ After ${after}` : '⏳ Later'} />;
  }
  if (m.result?.how === 'void') return <StatusPill status="out" text="✕ VOID" />;
  const win = winnersOf(cup, m);
  // the winner's score first: "2–1"
  const sides = matchSides(m).sort((a, b) => Number(win.includes(b)) - Number(win.includes(a)));
  const score = seriesText(m, sides);
  return (
    <span className="cup-pill is-done cup-done-pill">
      {win.slice(0, 2).map((s) => (
        <SideAvatars key={s} cup={cup} side={s} size="sm" />
      ))}
      <b>{score ?? '✓'}</b>
    </span>
  );
}

/** the match's sides: A v B for two, else a wrap of faces with places once done */
export function MatchSides({ cup, m, meId, big }: { cup: CupView; m: CupMatchView; meId: string | null; big?: boolean }) {
  const done = m.status === 'done';
  const win = winnersOf(cup, m);
  const absent = m.absent ?? [];
  const order = done ? placeOrder(cup, m) : [];
  const scoreOf = (side: string | null): ReactNode => {
    if (!side) return undefined;
    if (m.bestOf > 1 && m.slots.length === 2) return m.score[side] ?? 0;
    if (isBoards(m) && m.score[side] !== undefined) return m.score[side];
    return undefined;
  };
  if (m.slots.length === 2) {
    const [a, b] = m.slots;
    return (
      <span className={cx('cup-mc-vs', big && 'big')}>
        <SideChip cup={cup} side={a.side} meId={meId} placeholder={a.src ? plain(srcText(cup, a.src)) : undefined} score={scoreOf(a.side)} win={done && !!a.side && win.includes(a.side)} out={!!a.side && absent.includes(a.side)} size={big ? 'md' : 'sm'} />
        <i className="cup-mc-v">v</i>
        <SideChip cup={cup} side={b.side} meId={meId} placeholder={b.src ? plain(srcText(cup, b.src)) : undefined} score={scoreOf(b.side)} win={done && !!b.side && win.includes(b.side)} out={!!b.side && absent.includes(b.side)} size={big ? 'md' : 'sm'} />
      </span>
    );
  }
  const list = done ? [...order, ...matchSides(m).filter((s) => !order.includes(s))] : m.slots.map((s) => s.side);
  return (
    <span className={cx('cup-mc-many', big && 'big')}>
      {list.map((side, i) => {
        const slot = m.slots[i];
        const place = done && side ? order.indexOf(side) + 1 : 0;
        return (
          <SideChip
            key={side ?? `slot${i}`}
            cup={cup}
            side={side}
            meId={meId}
            placeholder={!side && slot?.src ? plain(srcText(cup, slot.src)) : undefined}
            score={place > 0 && !absent.includes(side!) ? ordinal(place) : undefined}
            win={done && !!side && win.includes(side)}
            out={!!side && absent.includes(side)}
          />
        );
      })}
    </span>
  );
}

/** what I can do with this match: Play (my match is ready), Back (I'm in it), Watch (it's live); boards ask which board */
export function MatchAction({ cup, m, mine, source, className }: { cup: CupView; m: CupMatchView; mine: MeInCup; source: CupsSource; className?: string }) {
  const [busy, setBusy] = useState(false);
  const [boards, setBoards] = useState(false);
  const mineIn = !!mine.side && liveSides(cup, m).includes(mine.side);
  const myTable = tableOf(m, mine.id);
  const playing = mineIn && (!isBoards(m) || myTable?.status !== 'done');
  const kind = playing && m.status === 'ready' && !m.hold ? 'play' : playing && m.status === 'live' ? 'back' : m.status === 'live' ? 'watch' : null;
  if (!kind) return null;
  const go = async () => {
    if (kind === 'watch' && isBoards(m)) return setBoards(true);
    setBusy(true);
    const ok = kind === 'watch' ? await source.watch(cup.id, m.id) : await source.play(cup.id, m.id);
    if (!ok) setBusy(false);
  };
  return (
    <>
      <button type="button" className={cx('btn small', kind === 'play' ? 'primary shine' : 'ghost', 'cup-mc-go', className)} disabled={busy} onClick={() => void go()}>
        {busy ? '…' : kind === 'play' ? '▶ Play' : kind === 'back' ? '↩ Back' : '👀 Watch'}
      </button>
      {boards && <BoardChooser cup={cup} m={m} source={source} onClose={() => setBoards(false)} />}
    </>
  );
}

/** game art thumb, name and game, sides, status, action and host tools; a tap opens the match */
export function MatchCard({ cup, m, mine, source, onOpen, className }: { cup: CupView; m: CupMatchView; mine: MeInCup; source: CupsSource; onOpen?: (id: string) => void; className?: string }) {
  const game = gameOf(m);
  const info = game ? gameInfo(game) : null;
  const mineIn = !!mine.side && matchSides(m).includes(mine.side);
  const note = resultNote(cup, m) ?? (m.hold ? plain(m.hold) : null);
  return (
    <article className={cx('cup-mc', `is-${m.status}`, mineIn && 'mine', className)}>
      <button type="button" className="cup-mc-main" onClick={() => onOpen?.(m.id)} aria-label={`${matchName(m)}: details`}>
        <span className="cup-mc-art" aria-hidden>
          {info ? <GameArt kind={info.kind} /> : <GameArt kind="surprise" emoji="🎲" colors={['#8b5cff', '#ff4fa3']} />}
        </span>
        <span className="cup-mc-body">
          <span className="cup-mc-top">
            <b>{matchName(m)}</b>
            <small>{[info?.name ?? 'Surprise 🎲', m.bestOf > 1 && `Best of ${m.bestOf}`, isBoards(m) && '2 boards'].filter(Boolean).join(' · ')}</small>
          </span>
          <MatchSides cup={cup} m={m} meId={mine.id} />
          {note && (
            <small className="cup-mc-note">
              {m.result?.how === 'toss' && (
                <i className="cup-coin" aria-hidden>
                  🪙
                </i>
              )}
              {note}
            </small>
          )}
        </span>
      </button>
      <span className="cup-mc-end">
        <MatchStatus cup={cup} m={m} />
        <span className="cup-mc-acts">
          <MatchAction cup={cup} m={m} mine={mine} source={source} />
          {mine.host && cup.settings.format !== 'open' && (m.status === 'ready' || m.status === 'live') && <HostTools cup={cup} m={m} mine={mine} source={source} />}
        </span>
      </span>
    </article>
  );
}

/** one line for a match in tight places: "Semi-final 2 · Ravi v Kabir" */
export function matchLine(cup: CupView, m: CupMatchView): string {
  const sides = matchSides(m);
  return sides.length ? `${matchName(m)} · ${sides.map((s) => sideLabel(cup, s)).join(' v ')}` : matchName(m);
}
