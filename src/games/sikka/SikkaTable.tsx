import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { useTimeouts } from '../../lib/useTimeouts';
import { cx } from '../../lib/cards';
import { confettiAt } from '../../lib/motion';
import { sfx, unlockAudio } from '../../lib/sounds';
import { useOnChange } from '../../components/tableParts';
import { useTurnEndsAt } from '../../components/TurnTimer';
import { PARTY_COLORS_8, sikkaDropRow, type SikkaView } from '../../types';
import type { PluggedTableProps } from '../registry';
import { PartyChips, PartyEnd, PartyStrip, PartyTopbar, usePartyTable, type PartyToast } from '../dots/party';
import { fallMs, sikkaRatio, SikkaBoard } from './Board';
import { coinLead, coinOwners, useCoinLooks } from './designs';
import { wasBlock, winningCols } from './lib';
import { SikkaPodium } from './Podium';
import '../../styles/ludo.css';
import '../../styles/pgames.css';
import '../../styles/sikka.css';
import '../../styles/sikka-board.css';

// Sikka Line table: chips on top, the coin stand full width, tap a column to drop a coin

export function SikkaTable(props: PluggedTableProps) {
  const sv = props.view.plugged?.kind === 'sikka' ? props.view.plugged.sikka : null;
  if (!sv) return <main className="screen center-screen">Setting up the coin stand…</main>;
  return <SikkaInner {...props} sv={sv} />;
}

function SikkaInner({ view, actions, bubbles, auth, sv }: PluggedTableProps & { sv: SikkaView }) {
  const later = useTimeouts();
  const t = usePartyTable(view);
  const order = sv.seats;
  const colorIdx = (id: string | null | undefined) => sv.colors[order.indexOf(id ?? '')] ?? 0;
  const colorOf = (id: string | null | undefined) => PARTY_COLORS_8[colorIdx(id) % PARTY_COLORS_8.length];
  const partnerOf = (id: string) => sv.teams?.find((team) => team.includes(id))?.find((x) => x !== id) ?? null;
  const best = (id: string) => sv.best[id] ?? 0;
  const together = (ids: string[]) => ids.map(t.name).join(' & ');
  // each player's own coin design (seen by everyone); the colour and its mark never change
  const pickOf = useCoinLooks(view.players);
  // in Jodi a team's coins all wear its first partner's design, so every phone shows the same
  const lookOf = (id: string | null | undefined) => pickOf(coinLead(sv, id));
  const cellLooks = coinOwners(sv).map((id) => (id ? lookOf(id) : undefined));
  const turnEndsAt = useTurnEndsAt(view);
  const playing = t.playing && sv.winners.length === 0 && !sv.draw;
  const myTurn = playing && !t.watching && sv.turnId === view.meId;
  const myPartner = t.watching ? null : partnerOf(view.meId);
  const [sent, setSent] = useState(false);
  const [toast, setToast] = useState<PartyToast | null>(null);
  const boardRef = useRef<HTMLDivElement>(null);
  const seq = useRef(0);
  const say = (text: string, tone: PartyToast['tone']) => setToast({ key: ++seq.current, text, tone });
  useEffect(() => {
    if (!toast) return;
    const id = window.setTimeout(() => setToast(null), 1900);
    return () => window.clearTimeout(id);
  }, [toast]);

  useOnChange(myTurn, (m) => {
    setSent(false);
    if (m) {
      sfx.turn();
      if (navigator.userActivation?.hasBeenActive) navigator.vibrate?.(60);
    }
  });
  // each coin: a clink as it lands; then the winning line, a full board, a block or a warning
  useOnChange(sv.last?.seq ?? null, () => {
    const last = sv.last;
    if (!last) return;
    setSent(false);
    const ms = fallMs(last.row);
    later(() => sfx.gomokuStone(), ms * 0.6);
    const mine = last.playerId === view.meId || (!!myPartner && last.playerId === myPartner);
    if (sv.win && sv.winners.length) {
      const iWon = sv.winners.includes(view.meId);
      later(() => sfx.gomokuFive(), ms);
      later(() => confettiAt(boardRef.current?.querySelector('.sk-coin.fresh') ?? boardRef.current, { count: 50, spread: 1 }), ms + 300);
      const them = `🏆 ${together(sv.winners)} ${sv.winners.length > 1 ? 'line' : 'lines'} up ${sv.win.length}!`;
      later(() => say(iWon ? `🏆 You line up ${sv.win!.length}!` : them, 'gold'), ms + 200);
      navigator.vibrate?.([30, 40, 30]);
      return;
    }
    if (sv.draw) return void later(() => say("🤝 The board is full. It's a draw", 'gold'), ms);
    if (sv.winners.length) {
      const iWon = sv.winners.includes(view.meId);
      return void later(() => say(iWon ? '🏆 You win with the longest line' : `🏆 ${together(sv.winners)} wins with the longest line`, 'gold'), ms);
    }
    if (view.phase !== 'playing') return;
    if (wasBlock(sv)) {
      later(() => sfx.knock(), ms);
      later(() => say(last.playerId === view.meId ? '🛡️ Nice block!' : `🛡️ ${t.name(last.playerId)} blocked a line`, mine ? 'good' : ''), ms);
      return;
    }
    // the coin left its colour one drop from a line: warn the others
    const col = colorIdx(last.playerId);
    if (!t.watching && col !== colorIdx(view.meId) && winningCols(sv.cells, sv.cols, sv.rows, sv.line, col).length) {
      later(() => sfx.spikeWarn(), ms);
      later(() => say(`⚠️ ${t.name(last.playerId)} can line up ${sv.line}! Block it!`, 'bad'), ms);
    }
  });
  // a refused or lost drop frees the board again
  useEffect(() => {
    if (!sent) return;
    const id = window.setTimeout(() => setSent(false), 4000);
    return () => window.clearTimeout(id);
  }, [sent]);

  const can = myTurn && !t.busy && !sent;
  const drop = (col: number) => {
    if (!can) return;
    unlockAudio();
    setSent(true);
    navigator.vibrate?.(12);
    void t.act(async () => {
      const ok = await actions.gameMove({ kind: 'sikka', move: { type: 'drop', col } });
      if (!ok) setSent(false);
    });
  };
  const onFull = () => {
    sfx.ludoOops();
    say('That column is full', 'bad');
  };

  // on my turn: the holes where a rival lines up next drop, ringed orange
  const threats = myTurn
    ? [...new Set([...new Set(sv.colors)]
        .filter((c) => c !== colorIdx(view.meId))
        .flatMap((c) => winningCols(sv.cells, sv.cols, sv.rows, sv.line, c))
        .map((c) => sikkaDropRow(sv.cells, sv.cols, sv.rows, c) * sv.cols + c))]
    : [];
  const status = !playing || !sv.turnId
    ? ''
    : myTurn
      ? sent
        ? 'Dropping…'
        : threats.length
          ? 'Your turn: block the orange ring'
          : 'Your turn: drop a coin'
      : sv.turnId === myPartner
        ? `${t.name(sv.turnId)}'s turn (your team)`
        : `${t.name(sv.turnId)}'s turn`;
  const coin = (id: string) => {
    const look = lookOf(id);
    return <i className={cx('sk-chip-coin', look !== 'plain' && look)} style={{ '--c': colorOf(id) } as CSSProperties} />;
  };
  const ratio = sikkaRatio(sv.cols, sv.rows);

  return (
    <main className={cx('table ld-table pg-table sk-table', myTurn && 'sk-my-turn')}>
      <PartyTopbar t={t} view={view} actions={actions} chip={<>🪙<span>{` Sikka Line ${sv.cols} × ${sv.rows}`}</span></>} />

      <PartyChips
        t={t}
        view={view}
        bubbles={bubbles}
        order={order}
        colorOf={colorOf}
        turnId={playing ? sv.turnId : null}
        turnEndsAt={turnEndsAt}
        iconOf={coin}
        tag={(id) => (
          <>
            {coin(id)}
            <b key={best(id)} className={cx('pg-num bump', best(id) >= sv.line - 1 && 'lead')}>
              {best(id)}
            </b>
            <span className={cx('sk-pips', best(id) >= sv.line - 1 && 'near')} role="img" aria-label={`Longest line ${best(id)} of ${sv.line}`}>
              {Array.from({ length: sv.line }, (_, k) => (
                <i key={k} className={k < best(id) ? 'on' : undefined} />
              ))}
            </span>
          </>
        )}
      />

      {sv.teams && (
        <div className="sk-teams">
          {sv.teams.map((team, i) => (
            <span key={i} className={cx('sk-team', team.includes(view.meId) && 'mine')} style={{ '--c': colorOf(team[0]) } as CSSProperties}>
              {coin(team[0])}
              <b data-no-translate>{together(team)}</b>
            </span>
          ))}
        </div>
      )}

      <PartyStrip toast={toast} status={status} mine={myTurn} live={can} />

      <div
        ref={boardRef}
        className="sk-stage"
        style={{ '--sk-ratio': ratio, '--turn-col': sv.turnId ? colorOf(sv.turnId) : '#fff' } as CSSProperties}
      >
        <SikkaBoard
          cols={sv.cols}
          rows={sv.rows}
          cells={sv.cells}
          palette={PARTY_COLORS_8}
          looks={cellLooks}
          myLook={lookOf(view.meId)}
          last={sv.last ? { seq: sv.last.seq, col: sv.last.col, row: sv.last.row } : null}
          win={sv.win}
          live={can}
          myColor={colorIdx(view.meId)}
          threats={threats}
          onDrop={drop}
          onFull={onFull}
          onPick={() => sfx.gomokuGhost()}
        />
      </div>

      <p className="ld-sixes pg-rules-line">
        {t.watching ? `👀 Watching · line up ${sv.line} to win` : `🎯 Line up ${sv.line} to win · 🪙 ${sv.moves} coins`}
      </p>

      <PartyEnd t={t} view={view} actions={actions} auth={auth} podium={<SikkaPodium view={view} sv={sv} colorOf={colorOf} looks={cellLooks} onDone={() => t.setPodiumDone(true)} />} />
    </main>
  );
}
