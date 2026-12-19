import { useRef, useState, type CSSProperties } from 'react';
import { useTimeouts } from '../../lib/useTimeouts';
import { cx } from '../../lib/cards';
import { sfx, unlockAudio } from '../../lib/sounds';
import { useOnChange } from '../../components/tableParts';
import { useTurnEndsAt } from '../../components/TurnTimer';
import { gameOpt, PARTY_COLORS, type StoneRowView } from '../../types';
import type { PluggedTableProps } from '../registry';
import { PartyChips, PartyEnd, PartyStrip, PartyTopbar, usePartyTable } from '../dots/party';
import { useLagged } from '../coinrow/coinArt';
import { MindPodium, ShareStrip, useSay } from '../coinrow/parts';
import { PileRow } from './PileRow';
import '../../styles/ludo.css';
import '../../styles/pgames.css';
import '../../styles/coinrow-coin.css';
import '../../styles/coinrow-ui.css';
import '../../styles/stonerow.css';

// Row of Piles table: chips with totals on top, the strip, the piles with the take bracket; pick how many, then Take

export function StoneRowTable(props: PluggedTableProps) {
  const sv = props.view.plugged?.kind === 'stonerow' ? props.view.plugged.stonerow : null;
  if (!sv) return <main className="screen center-screen">Stacking the piles…</main>;
  return <StoneRowInner {...props} sv={sv} />;
}

function StoneRowInner({ view, actions, bubbles, auth, sv }: PluggedTableProps & { sv: StoneRowView }) {
  const later = useTimeouts();
  const t = usePartyTable(view);
  const order = sv.seats;
  const colorOf = (id: string | null | undefined) => PARTY_COLORS[Math.max(0, order.indexOf(id ?? '')) % PARTY_COLORS.length];
  const turnEndsAt = useTurnEndsAt(view);
  const max = gameOpt<string>(view.config, 'values') === 'big' ? 20 : 9;
  const playing = t.playing && !sv.over;
  const myTurn = playing && !t.watching && sv.turnId === view.meId;
  const live = myTurn && !t.busy;
  const [toast, say] = useSay(2200);
  const [gain, setGain] = useState<{ key: number; id: string; n: number } | null>(null);
  const seq = sv.last?.seq ?? 0;
  const shown = useLagged(sv.totals, seq, 850);
  const onRow = sv.row.reduce((a, b) => a + b, 0);
  const grand = onRow + Object.values(sv.totals).reduce((a, b) => a + b, 0);
  const limit = Math.min(sv.maxTake, sv.row.length);
  const lead = Math.max(0, ...order.map((id) => sv.totals[id] ?? 0));
  const left = (id: string) => view.leftPlayers.some((p) => p.id === id);

  // each take: a clack, the piles fly to the taker's chip; a raised limit gets a word
  const seen = useRef(seq);
  const seenM = useRef(sv.m);
  useOnChange(seq, () => {
    const last = sv.last;
    if (!last || last.seq === seen.current) return;
    seen.current = last.seq;
    const n = last.values.reduce((a, b) => a + b, 0);
    sfx.carromClack(0.8);
    later(() => sfx.dotsBox(last.count), 800);
    later(() => setGain({ key: last.seq, id: last.playerId, n }), 800);
    later(() => setGain((g) => (g?.key === last.seq ? null : g)), 2400);
    if (last.auto && last.playerId === view.meId) say("⏰ Time's up: piles were taken for you", 'bad');
    else if (sv.m > seenM.current && !sv.over) say(`📈 Limit is now ${Math.min(2 * sv.m, sv.row.length)} piles`, 'gold');
    seenM.current = sv.m;
  });
  useOnChange(myTurn, (m) => {
    if (!m) return;
    sfx.turn();
    if (navigator.userActivation?.hasBeenActive) navigator.vibrate?.(60);
  });

  const take = (count: number) => {
    if (!live) return;
    unlockAudio();
    void t.act(() => actions.gameMove({ kind: 'stonerow', move: { type: 'take', count } }));
  };

  const status = !playing || !sv.turnId ? '' : myTurn ? (limit === 1 ? 'Your turn: take the first pile' : `Your turn: take 1 to ${limit} piles`) : `${t.plainName(sv.turnId)} is choosing`;
  const info = (
    <p className="stn-info">
      {`🪙 ${onRow} left in ${sv.row.length} ${sv.row.length === 1 ? 'pile' : 'piles'}`}
      {sv.last && (
        <>
          {' · '}
          <i data-no-translate style={{ '--lc': colorOf(sv.last.playerId) } as CSSProperties}>
            {t.name(sv.last.playerId)}
          </i>
          {` +${sv.last.values.reduce((a, b) => a + b, 0)}`}
        </>
      )}
    </p>
  );
  const placeOf = (id: string) => sv.places[id] ?? order.length;

  return (
    <main className={cx('table ld-table pg-table rc-table stn-table', myTurn && 'rc-my-turn')} style={{ '--turn-col': sv.turnId ? colorOf(sv.turnId) : '#fff' } as CSSProperties}>
      <PartyTopbar t={t} view={view} actions={actions} chip={<>🪨<span>{` Limit ${limit}`}</span></>} />
      <PartyChips
        t={t}
        view={view}
        bubbles={bubbles}
        order={order}
        colorOf={colorOf}
        turnId={playing ? sv.turnId : null}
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
        <PileRow row={sv.row} max={max} maxTake={sv.maxTake} m={sv.m} last={sv.last} live={live} turnColor={sv.turnId ? colorOf(sv.turnId) : '#ffd54f'} myColor={colorOf(view.meId)} onTake={take} onPick={() => sfx.gomokuGhost()} info={info} />
      </div>
      <p className="ld-sixes pg-rules-line">{t.watching ? `👀 Watching · 🪨 ${sv.row.length} piles to take` : `📈 Biggest take so far: ${sv.m} · the limit is twice that`}</p>
      <PartyEnd
        t={t}
        view={view}
        actions={actions}
        auth={auth}
        anim={1300}
        podium={
          <MindPodium
            view={view}
            order={order}
            placeOf={placeOf}
            colorOf={colorOf}
            sub={(id) => (left(id) ? '🚪 Left the game' : `💰 ${sv.totals[id] ?? 0} coins`)}
            onDone={() => t.setPodiumDone(true)}
            recap={
              <div className="rc-recap">
                <ShareStrip parts={order.map((id) => ({ id, n: sv.totals[id] ?? 0, color: colorOf(id) }))} total={grand} />
                <p>{`💰 ${grand} coins in the piles · ${sv.moves} takes · biggest take ${sv.m}`}</p>
              </div>
            }
          />
        }
      />
    </main>
  );
}
