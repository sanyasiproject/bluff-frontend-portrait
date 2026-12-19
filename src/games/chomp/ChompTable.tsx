import { useRef, useState, type CSSProperties } from 'react';
import { useTimeouts } from '../../lib/useTimeouts';
import { cx } from '../../lib/cards';
import { sfx, unlockAudio } from '../../lib/sounds';
import { useOnChange } from '../../components/tableParts';
import { useTurnEndsAt } from '../../components/TurnTimer';
import { PARTY_COLORS, type ChompView } from '../../types';
import type { PluggedTableProps } from '../registry';
import { PartyChips, PartyEnd, PartyStrip, PartyTopbar, usePartyTable } from '../dots/party';
import { MindPodium, useSay } from '../coinrow/parts';
import { ChompBar, poisonOnly, Skull } from './ChompBar';
import '../../styles/ludo.css';
import '../../styles/pgames.css';
import '../../styles/coinrow-ui.css';
import '../../styles/chomp.css';

// Chomp table: chips in turn order on top, the strip, the chocolate bar; tap a square to see the bite, tap again or Eat

export function ChompTable(props: PluggedTableProps) {
  const hv = props.view.plugged?.kind === 'chomp' ? props.view.plugged.chomp : null;
  if (!hv) return <main className="screen center-screen">Unwrapping the bar…</main>;
  return <ChompInner {...props} hv={hv} />;
}

function ChompInner({ view, actions, bubbles, auth, hv }: PluggedTableProps & { hv: ChompView }) {
  const later = useTimeouts();
  const t = usePartyTable(view);
  const order = hv.seats;
  const colorOf = (id: string | null | undefined) => PARTY_COLORS[Math.max(0, order.indexOf(id ?? '')) % PARTY_COLORS.length];
  const turnEndsAt = useTurnEndsAt(view);
  const lone = poisonOnly(hv.widths);
  const playing = t.playing && !hv.over;
  const myTurn = playing && !t.watching && hv.turnId === view.meId;
  const live = myTurn && !t.busy && !lone;
  const [toast, say] = useSay(2000);
  const [shake, setShake] = useState(false);
  const left = (id: string) => view.leftPlayers.some((p) => p.id === id);
  const poisoned = hv.over && !!hv.loser && hv.widths[0] === 0 && hv.last?.row === 0 && hv.last?.col === 0;
  const squares = hv.widths.reduce((a, b) => a + b, 0);
  const at = order.indexOf(hv.turnId ?? '');
  const queue = at < 0 ? [] : [...order.slice(at), ...order.slice(0, at)].filter((id) => !left(id));

  const seen = useRef(hv.last?.seq ?? 0);
  useOnChange(hv.last?.seq ?? 0, () => {
    const last = hv.last;
    if (!last || last.seq === seen.current) return;
    seen.current = last.seq;
    if (last.row === 0 && last.col === 0) return;
    sfx.chessCapture();
    if (last.auto && last.playerId === view.meId) say("⏰ Time's up: a bite was taken for you", 'bad');
  });
  // only the poison left: the one to move has to eat it
  useOnChange(lone && !hv.over ? hv.turnId : null, (id) => {
    if (!id) return;
    sfx.bombWrong();
    say(id === view.meId ? '☠️ Only the poison is left: you have to eat it' : `☠️ ${t.plainName(id)} has to eat the poison`, id === view.meId ? 'bad' : '');
  });
  useOnChange(myTurn && !lone, (m) => {
    if (!m) return;
    sfx.turn();
    if (navigator.userActivation?.hasBeenActive) navigator.vibrate?.(60);
  });
  // the poison moment: a boom and a shake
  useOnChange(poisoned, (p) => {
    if (!p || !hv.loser) return;
    sfx.bombBoom();
    if (hv.loser === view.meId) navigator.vibrate?.([60, 40, 90]);
    setShake(true);
    later(() => setShake(false), 700);
    say(hv.loser === view.meId ? '☠️ You ate the poison' : `☠️ ${t.plainName(hv.loser)} ate the poison`, hv.loser === view.meId ? 'bad' : 'gold');
  });

  const eat = (row: number, col: number) => {
    if (!live) return;
    unlockAudio();
    void t.act(() => actions.gameMove({ kind: 'chomp', move: { type: 'eat', row, col } }));
  };
  const nope = (poison: boolean) => {
    sfx.ludoOops();
    if (poison) say('The poison goes last', 'bad');
  };

  let status = '';
  if (playing && hv.turnId) {
    if (lone) status = hv.turnId === view.meId ? 'Only the poison is left…' : `${t.plainName(hv.turnId)} has to eat the poison`;
    else status = myTurn ? 'Your turn: tap a square to bite' : `${t.plainName(hv.turnId)} is taking a bite`;
  }
  const info = (
    <p className="chp-info">
      {`🍫 ${squares} ${squares === 1 ? 'square' : 'squares'} to go`}
      {hv.last && hv.last.eaten > 0 && !poisoned && (
        <>
          {' · '}
          <i data-no-translate style={{ '--lc': colorOf(hv.last.playerId) } as CSSProperties}>
            {t.name(hv.last.playerId)}
          </i>
          {hv.last.eaten === 1 ? ' ate 1' : ` ate ${hv.last.eaten}`}
        </>
      )}
    </p>
  );
  const placeOf = (id: string) => hv.places[id] ?? (id === hv.loser ? order.length : 1);

  return (
    <main className={cx('table ld-table pg-table rc-table chp-table', myTurn && 'rc-my-turn')} style={{ '--turn-col': hv.turnId ? colorOf(hv.turnId) : '#fff' } as CSSProperties}>
      <PartyTopbar t={t} view={view} actions={actions} chip={<>🍫<span>{` Chomp ${hv.rows} × ${hv.cols}`}</span></>} />
      <PartyChips
        t={t}
        view={view}
        bubbles={bubbles}
        order={order}
        colorOf={colorOf}
        turnId={playing ? hv.turnId : null}
        turnEndsAt={turnEndsAt}
        extra={(id) => left(id) && 'rc-gone'}
        tag={(id) => {
          const lost = hv.over && id === hv.loser && !left(id);
          const k = queue.indexOf(id);
          return lost ? (
            <b className="pg-num rc-low">
              <Skull className="chp-chip-skull" />
            </b>
          ) : hv.over ? (
            <b className="pg-num">🍫</b>
          ) : (
            <b className="pg-num">
              <i className="chp-chip-sq" aria-hidden />
              <small className="rc-next">{k === 0 ? ' now' : k === 1 ? ' next' : k > 1 ? ` #${k + 1}` : ''}</small>
            </b>
          );
        }}
      />
      <PartyStrip toast={toast} status={status} mine={myTurn} live={live} />
      <div className={cx('rc-stage', shake && 'chp-shake')}>
        <ChompBar
          rows={hv.rows}
          cols={hv.cols}
          widths={hv.widths}
          last={hv.last}
          lastColor={hv.last ? colorOf(hv.last.playerId) : undefined}
          live={live}
          myColor={colorOf(view.meId)}
          poisoned={poisoned}
          onEat={eat}
          onNope={nope}
          onPick={() => sfx.gomokuGhost()}
          info={info}
        />
      </div>
      <p className="ld-sixes pg-rules-line">{t.watching ? `👀 Watching · 🍫 ${squares} squares on the bar` : '☠️ The top left square is poison: whoever eats it loses'}</p>
      <PartyEnd
        t={t}
        view={view}
        actions={actions}
        auth={auth}
        anim={poisoned ? 1400 : undefined}
        podium={
          <MindPodium
            view={view}
            order={order}
            placeOf={placeOf}
            colorOf={colorOf}
            sub={(id) => (left(id) ? '🚪 Left the game' : id === hv.loser ? '☠️ Ate the poison' : '🍫 Kept clear of the poison')}
            onDone={() => t.setPodiumDone(true)}
            recap={<p className="rc-recap">{`🍫 ${hv.rows * hv.cols} squares · ${hv.moves} bites`}</p>}
          />
        }
      />
    </main>
  );
}
