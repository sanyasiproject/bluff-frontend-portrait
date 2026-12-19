import { useRef, useState, type CSSProperties } from 'react';
import { useTimeouts } from '../../lib/useTimeouts';
import { cx } from '../../lib/cards';
import { sfx, unlockAudio } from '../../lib/sounds';
import { useOnChange } from '../../components/tableParts';
import { useTurnEndsAt } from '../../components/TurnTimer';
import { gameOpt, PARTY_COLORS, type CoinRowView } from '../../types';
import type { PluggedTableProps } from '../registry';
import { PartyChips, PartyEnd, PartyStrip, PartyTopbar, usePartyTable } from '../dots/party';
import { useLagged } from './coinArt';
import { CoinRail, type CoinPick } from './CoinRail';
import { MindPodium, ShareStrip, useSay } from './parts';
import '../../styles/ludo.css';
import '../../styles/pgames.css';
import '../../styles/coinrow-coin.css';
import '../../styles/coinrow.css';
import '../../styles/coinrow-ui.css';

// Coins in a Row table: chips with totals on top, the strip, the coin arch full width; tap an end coin, tap again or Take

export function CoinRowTable(props: PluggedTableProps) {
  const cv = props.view.plugged?.kind === 'coinrow' ? props.view.plugged.coinrow : null;
  if (!cv) return <main className="screen center-screen">Laying out the coins…</main>;
  return <CoinRowInner {...props} cv={cv} />;
}

function CoinRowInner({ view, actions, bubbles, auth, cv }: PluggedTableProps & { cv: CoinRowView }) {
  const later = useTimeouts();
  const t = usePartyTable(view);
  const order = cv.seats;
  const colorOf = (id: string | null | undefined) => PARTY_COLORS[Math.max(0, order.indexOf(id ?? '')) % PARTY_COLORS.length];
  const turnEndsAt = useTurnEndsAt(view);
  const max = gameOpt<string>(view.config, 'values') === 'big' ? 20 : 9;
  const playing = t.playing && !cv.over;
  const myTurn = playing && !t.watching && cv.turnId === view.meId;
  const live = myTurn && !t.busy;
  const [toast, say] = useSay();
  const [gain, setGain] = useState<{ key: number; id: string; n: number } | null>(null);
  const seq = cv.last?.seq ?? 0;
  const shown = useLagged(cv.totals, seq, 800);
  const onRail = cv.row.reduce((a, b) => a + b, 0);
  const grand = onRail + Object.values(cv.totals).reduce((a, b) => a + b, 0);
  const lead = Math.max(0, ...order.map((id) => cv.totals[id] ?? 0));
  const left = (id: string) => view.leftPlayers.some((p) => p.id === id);

  // each take: a clack, the coins fly to the taker's chip, "+n" there
  const seen = useRef(seq);
  useOnChange(seq, () => {
    const last = cv.last;
    if (!last || last.seq === seen.current) return;
    seen.current = last.seq;
    const n = last.values.reduce((a, b) => a + b, 0);
    sfx.carromClack(0.7);
    later(() => sfx.dotsBox(last.values.length), 760);
    later(() => setGain({ key: last.seq, id: last.playerId, n }), 760);
    later(() => setGain((g) => (g?.key === last.seq ? null : g)), 2300);
    if (last.auto && last.playerId === view.meId) say("⏰ Time's up: coins were taken for you", 'bad');
  });
  useOnChange(myTurn, (m) => {
    if (!m) return;
    sfx.turn();
    if (navigator.userActivation?.hasBeenActive) navigator.vibrate?.(60);
  });

  const take = (p: CoinPick) => {
    if (!live) return;
    unlockAudio();
    void t.act(() => actions.gameMove({ kind: 'coinrow', move: { type: 'take', end: p.end, count: p.count } }));
  };
  const nope = () => {
    sfx.ludoOops();
    say(cv.takeMax === 2 ? 'Take from the ends: the first or last 2 coins' : 'Take a coin from either end', 'bad');
  };

  const status = !playing || !cv.turnId ? '' : myTurn ? (cv.takeMax === 2 ? 'Your turn: take 1 or 2 end coins' : 'Your turn: take an end coin') : `${t.plainName(cv.turnId)} is choosing`;
  const plaque = (
    <div className="cnr-plaque">
      <b>{onRail}</b>
      <small>{`${cv.row.length} ${cv.row.length === 1 ? 'coin' : 'coins'} left on the rail`}</small>
      {cv.last && (
        <span className="cnr-lastline" style={{ '--tc': colorOf(cv.last.playerId) } as CSSProperties}>
          <i data-no-translate>{t.name(cv.last.playerId)}</i>
          {` · +${cv.last.values.reduce((a, b) => a + b, 0)}`}
        </span>
      )}
    </div>
  );
  const placeOf = (id: string) => cv.places[id] ?? order.length;

  return (
    <main className={cx('table ld-table pg-table rc-table cnr-table', myTurn && 'rc-my-turn')} style={{ '--turn-col': cv.turnId ? colorOf(cv.turnId) : '#fff' } as CSSProperties}>
      <PartyTopbar t={t} view={view} actions={actions} chip={<>↔️<span>{cv.takeMax === 2 ? ' Take 1 or 2' : ' Coins in a Row'}</span></>} />
      <PartyChips
        t={t}
        view={view}
        bubbles={bubbles}
        order={order}
        colorOf={colorOf}
        turnId={playing ? cv.turnId : null}
        turnEndsAt={turnEndsAt}
        extra={(id) => left(id) && 'rc-gone'}
        tag={(id) => {
          const total = shown[id] ?? 0;
          return (
            <>
              <b key={total} data-rc-seat={id} className={cx('pg-num bump', total > 0 && total === lead && 'lead')}>
                {`💰 ${total}`}
              </b>
              {gain?.id === id && <span key={gain.key} className="cnr-gain">{`+${gain.n}`}</span>}
            </>
          );
        }}
      />
      <PartyStrip toast={toast} status={status} mine={myTurn} live={live} />
      <div className="rc-stage">
        <CoinRail row={cv.row} max={max} takeMax={cv.takeMax} last={cv.last} live={live} myColor={colorOf(view.meId)} onTake={take} onNope={nope} onPick={() => sfx.gomokuGhost()} info={plaque} />
      </div>
      <p className="ld-sixes pg-rules-line">{t.watching ? `👀 Watching · 🪙 ${cv.row.length} coins left on the rail` : cv.takeMax === 2 ? '↔️ Take 1 or 2 coins from one end · aim for the biggest total' : '↔️ Take one end coin · aim for the biggest total'}</p>
      <PartyEnd
        t={t}
        view={view}
        actions={actions}
        auth={auth}
        anim={1200}
        podium={
          <MindPodium
            view={view}
            order={order}
            placeOf={placeOf}
            colorOf={colorOf}
            sub={(id) => (left(id) ? '🚪 Left the game' : `💰 ${cv.totals[id] ?? 0} coins`)}
            onDone={() => t.setPodiumDone(true)}
            recap={
              <div className="rc-recap">
                <ShareStrip parts={order.map((id) => ({ id, n: cv.totals[id] ?? 0, color: colorOf(id) }))} total={grand} />
                <p>{`💰 ${grand} coins in the row · ${cv.moves} takes`}</p>
              </div>
            }
          />
        }
      />
    </main>
  );
}
