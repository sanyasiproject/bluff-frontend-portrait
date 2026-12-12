// The Goti Kood table: chips on top, the wooden board turned so my colour is at the bottom, draw and resign under it
import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { cx } from '../../lib/cards';
import { sfx, unlockAudio } from '../../lib/sounds';
import { useOnChange } from '../../components/tableParts';
import type { GotiMoveInput, GotiSide, GotiView } from '../../types';
import { useTurnEndsAt } from '../../components/TurnTimer';
import type { PluggedTableProps } from '../registry';
import { PartyChips, PartyEnd, PartyStrip, PartyTopbar, usePartyTable, type PartyToast } from '../dots/party';
import { GotiBoard } from './Board';
import { GotiChip, GotiDefs, GotiTray } from './Coin';
import { gotiLooks } from './designs';
import { countOf, finished, isCapture, SIDE_COLORS, SIDE_NAMES, STYLE_NAMES } from './lib';
import { GotiPodium } from './Podium';
import { DrawAsk, GotiTools } from './Tools';
import { useHops } from './useHops';
import '../../styles/ludo.css';
import '../../styles/pgames.css';
import '../../styles/goti.css';

export function GotiTable(props: PluggedTableProps) {
  const gv = props.view.plugged?.kind === 'goti' ? props.view.plugged.goti : null;
  if (!gv) return <main className="screen center-screen">Setting out the gotis…</main>;
  return <GotiInner {...props} gv={gv} />;
}

function GotiInner({ view, actions, bubbles, auth, gv }: PluggedTableProps & { gv: GotiView }) {
  const t = usePartyTable(view);
  const order = [gv.white, gv.black];
  const sideOfId = (id: string | null | undefined): GotiSide => (id === gv.black ? 'b' : 'w');
  const colorOf = (id: string | null | undefined) => SIDE_COLORS[sideOfId(id)];
  const mySide: GotiSide | null = !t.watching && (view.meId === gv.white || view.meId === gv.black) ? sideOfId(view.meId) : null;
  const turnEndsAt = useTurnEndsAt(view);
  // each side's goti design, as its player picked it (everyone sees it)
  const looks = gotiLooks(view.players, gv);
  const over = !!gv.end;
  const myTurn = t.playing && !!mySide && !over && gv.turnId === view.meId;
  const [sel, setSel] = useState<number[]>([]);
  const [sent, setSent] = useState(false);
  // the move count when I last offered a draw: one offer per own move
  const [offeredAt, setOfferedAt] = useState<number | null>(null);
  const [toast, setToast] = useState<PartyToast | null>(null);
  const seq = useRef(0);
  const say = (text: string, tone: PartyToast['tone']) => setToast({ key: ++seq.current, text, tone });
  useEffect(() => {
    if (!toast) return;
    const id = window.setTimeout(() => setToast(null), 1700);
    return () => window.clearTimeout(id);
  }, [toast]);

  const can = myTurn && !t.busy && !sent;
  const legal = can ? gv.legal : [];
  const anyCapture = useMemo(() => gv.legal.some((p) => isCapture(gv.cells, gv.size, p)), [gv.legal, gv.cells, gv.size]);
  const must = useMemo(() => new Set(myTurn && gv.mustCapture && anyCapture ? gv.legal.map((p) => p[0]) : []), [myTurn, gv.mustCapture, anyCapture, gv.legal]);
  const longest = useMemo(() => Math.max(0, ...gv.legal.map((p) => p.length - 1)), [gv.legal]);
  const theirOffer = t.playing && !!mySide && !!gv.drawOffer && gv.drawOffer !== view.meId && !over;
  const myOffer = t.playing && gv.drawOffer === view.meId && !over;

  const { hops, crown } = useHops(gv, (crowned) => {
    const last = gv.last;
    if (!last || gv.end) return;
    const mine = last.playerId === view.meId;
    if (crowned) say(mine ? 'King! 👑' : `${t.name(last.playerId)} gets a king 👑`, mine ? 'gold' : '');
    else if (last.captured.length >= 3) say(mine ? `${last.captured.length} in one go! 🔥` : `${t.name(last.playerId)} takes ${last.captured.length} in one go! 🔥`, mine ? 'good' : 'bad');
  });

  useOnChange(myTurn, (m) => {
    setSent(false);
    if (m) {
      sfx.turn();
      if (navigator.userActivation?.hasBeenActive) navigator.vibrate?.(60);
    }
  });
  // a fresh move clears my half-picked path
  useEffect(() => {
    setSel([]);
    setSent(false);
  }, [gv.last?.seq, gv.turnId]);
  // a new game: no offer made yet
  useEffect(() => {
    if (!gv.last) setOfferedAt(null);
  }, [gv.last === null]);
  // a draw offer for me: a soft chime
  useOnChange(theirOffer, (on) => on && sfx.chessOffer());
  // the end: a line for a draw (the podium and confetti follow)
  useOnChange(gv.end, (end) => {
    if (end && gv.draw) say('It’s a draw 🤝', 'gold');
  });
  useEffect(() => {
    if (!sent) return;
    const id = window.setTimeout(() => setSent(false), 4000);
    return () => window.clearTimeout(id);
  }, [sent]);

  const send = (move: GotiMoveInput) => {
    unlockAudio();
    void t.act(async () => {
      // refused: my turn stays open
      if (!(await actions.gameMove({ kind: 'goti', move }))) setSent(false);
    });
  };
  const land = (at: number) => {
    const path = [...sel, at];
    const done = finished(gv.legal, path);
    if (!done) return setSel(path);
    setSel([]);
    setSent(true);
    navigator.vibrate?.(12);
    send({ type: 'move', path: done });
  };
  // greyed out only once the server took the offer
  const offerDraw = () => {
    unlockAudio();
    const at = gv.moves;
    void t.act(async () => {
      if (await actions.gameMove({ kind: 'goti', move: { type: 'drawOffer' } })) setOfferedAt(at);
    });
  };

  let status = '';
  if (t.playing && gv.turnId && !over) {
    if (!myTurn) status = `${t.name(gv.turnId)} ${gv.turnId === view.meId ? 'are' : 'is'} thinking…`;
    else if (sent) status = 'Moving…';
    else if (sel.length > 1) status = 'Keep jumping';
    else if (must.size) status = gv.style === 'international' && longest > 1 ? `You must capture: take ${longest}` : 'You must capture';
    else status = sel.length ? 'Tap where it goes' : 'Your turn: move a goti';
  }
  const flip = mySide === 'b';

  return (
    <main className={cx('table ld-table pg-table gt-table', gv.size >= 10 && 'big')}>
      <GotiDefs />
      <PartyTopbar t={t} view={view} actions={actions} chip={<>🏁<span> Goti Kood</span></>} />

      <PartyChips
        t={t}
        view={view}
        bubbles={bubbles}
        order={order}
        colorOf={colorOf}
        turnId={over ? null : gv.turnId}
        turnEndsAt={turnEndsAt}
        iconOf={(id) => <GotiChip side={sideOfId(id)} look={looks[sideOfId(id)]} />}
        nameOf={(id) => SIDE_NAMES[sideOfId(id)]}
        extra={(id) => gv.drawOffer === id && !over && 'gt-offering'}
        tag={(id) => {
          const side = sideOfId(id);
          const n = countOf(gv.cells, side);
          return (
            <span className="gt-tag">
              <span className="gt-left">
                <GotiChip side={side} look={looks[side]} />
                <b key={n} className="pg-num bump">
                  {n}
                </b>
              </span>
              <GotiTray side={side === 'w' ? 'b' : 'w'} n={gv.taken[side]} max={3} look={looks[side === 'w' ? 'b' : 'w']} />
            </span>
          );
        }}
      />

      <PartyStrip toast={toast} status={status} mine={myTurn} live={can} />

      <div className={cx('pg-stage gt-stage', can && 'my-turn', over && 'over')} style={{ '--me': mySide ? SIDE_COLORS[mySide] : '#fff' } as CSSProperties}>
        <GotiBoard
          size={gv.size}
          cells={gv.cells}
          flip={flip}
          legal={legal}
          sel={sel}
          must={must}
          last={gv.last}
          hops={hops}
          crown={crown}
          won={over && !hops ? (gv.winner ? sideOfId(gv.winner) : 'draw') : null}
          looks={looks}
          onPiece={(at) => setSel([at])}
          onLand={land}
          onClear={() => setSel([])}
        />
      </div>

      <div className="pg-foot gt-foot">
        {theirOffer && <DrawAsk who={t.name(gv.drawOffer)} onAnswer={(yes) => send({ type: 'drawAnswer', yes })} />}
        {t.playing && mySide && !over && !theirOffer && (
          <GotiTools myTurn={can} offered={myOffer || offeredAt === gv.moves} waiting={myOffer} onOffer={offerDraw} onResign={() => send({ type: 'resign' })} />
        )}
        {!mySide && t.playing && <p className="gt-watch muted small">👀 Watching · White is at the bottom</p>}
      </div>
      <p className="ld-sixes pg-rules-line">{`${STYLE_NAMES[gv.style]} · ${gv.mustCapture ? 'Must capture: Yes' : 'Must capture: No'} · ⏳ ${gv.quiet} of ${gv.quietLimit}`}</p>

      <PartyEnd t={t} view={view} actions={actions} auth={auth} anim={!!hops} podium={<GotiPodium view={view} gv={gv} looks={looks} onDone={() => t.setPodiumDone(true)} />} />
    </main>
  );
}
