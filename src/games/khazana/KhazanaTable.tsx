import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { useTimeouts } from '../../lib/useTimeouts';
import { cx } from '../../lib/cards';
import { confettiAt, reducedMotion } from '../../lib/motion';
import { sfx, unlockAudio } from '../../lib/sounds';
import { useTapAgainToPlace } from '../../lib/tapPlace';
import { useOnChange } from '../../components/tableParts';
import { useTurnEndsAt } from '../../components/TurnTimer';
import { KHAZANA_DRIVE, KHAZANA_REACH, PARTY_COLORS_8, type KhazanaMoveInput, type KhazanaView } from '../../types';
import type { PluggedTableProps } from '../registry';
import { PartyChips, PartyEnd, PartyStrip, PartyTopbar, usePartyTable, type PartyToast } from '../dots/party';
import { CellCard, JeepIcon, Legend, MarkIcon, TipCard } from './bits';
import { digBlock, dist, driveCells, leakCells, makeAllows, mapKey, markOf, optionsOf, reachCells, spotsFor } from './hex';
import { KhazanaMap } from './KhazanaMap';
import { TipsSheet } from './Parts';
import { KhazanaPodium } from './Podium';
import '../../styles/ludo.css';
import '../../styles/pgames.css';
import '../../styles/khazana-map.css';
import '../../styles/khazana-tips.css';
import '../../styles/khazana-ui.css';
import '../../styles/khazana.css';

// Khazana Khoj table: chips on top, the hex map turned upright, my secret tip and my actions under it

export function KhazanaTable(props: PluggedTableProps) {
  const kv = props.view.plugged?.kind === 'khazana' ? props.view.plugged.khazana : null;
  if (!kv) return <main className="screen center-screen">Unrolling the map…</main>;
  return <KhazanaInner {...props} kv={kv} />;
}

function KhazanaInner({ view, actions, bubbles, auth, kv }: PluggedTableProps & { kv: KhazanaView }) {
  const later = useTimeouts();
  const t = usePartyTable(view);
  const order = kv.seats;
  const colorOf = (id: string | null | undefined) => PARTY_COLORS_8[Math.max(0, order.indexOf(id ?? '')) % PARTY_COLORS_8.length];
  const turnEndsAt = useTurnEndsAt(view);
  const meId = view.meId;
  const stuck = kv.stuck ?? [];
  const seated = !t.watching && order.includes(meId);
  const myJeep = kv.jeeps[meId] ?? -1;
  const hunting = seated && myJeep >= 0 && !kv.over;
  const playing = t.playing && !kv.over;
  const myTurn = playing && hunting && kv.turnId === meId;
  const live = myTurn && !t.busy;
  const acting = live && kv.step === 'act';
  const leaking = live && kv.step === 'leak';
  const allows = useMemo(() => makeAllows(kv), [mapKey(kv)]);

  const [plan, setPlan] = useState<number | null>(null);
  const [sel, setSel] = useState<number | null>(null);
  // the leak: a second tap on the picked cell places the cube only with "Tap again to place" on
  const [again] = useTapAgainToPlace();
  const [driving, setDriving] = useState(false);
  const [tipsOpen, setTipsOpen] = useState(false);
  const [dust, setDust] = useState<{ cell: number; key: number } | null>(null);
  const [burst, setBurst] = useState(false);
  const [toast, setToast] = useState<PartyToast | null>(null);
  const boardRef = useRef<HTMLDivElement>(null);
  const seq = useRef(0);
  const say = (text: string, tone: PartyToast['tone']) => setToast({ key: ++seq.current, text, tone });
  useEffect(() => {
    if (!toast) return;
    const id = window.setTimeout(() => setToast(null), 2200);
    return () => window.clearTimeout(id);
  }, [toast]);

  // a new turn or step starts clean
  useOnChange(`${myTurn}|${kv.step}|${kv.turnId}`, () => {
    setPlan(null);
    setDriving(false);
    if (myTurn || kv.turnId === null) setSel(null);
  });

  const from = plan ?? myJeep;
  const driveSet = useMemo(() => new Set(acting && myJeep >= 0 ? driveCells(myJeep) : []), [acting, myJeep]);
  const reachSet = useMemo(() => new Set(acting && from >= 0 ? reachCells(from) : []), [acting, from]);
  const leakSet = useMemo(() => new Set(leaking ? leakCells(kv, allows, meId) : []), [leaking, kv.marks, allows, meId]);
  const possible = useMemo(() => (kv.possible ? new Set(kv.possible) : null), [kv.possible]);
  const rivals = order.filter((id) => id !== meId && kv.jeeps[id] !== undefined);
  // 6 to 8 at the table: the ask chips and Dig take two rows
  const manyRivals = rivals.length >= 5;
  const far = acting && sel !== null && dist(from, sel) > KHAZANA_REACH;
  const spots = far && sel !== null && dist(myJeep, sel) <= KHAZANA_DRIVE + KHAZANA_REACH ? spotsFor(myJeep, sel) : [];
  const spotSet = driving ? driveSet : spots.length ? new Set(spots) : undefined;
  const askable = sel === null ? [] : rivals.filter((id) => !markOf(kv, id, sel));
  const reachWhy = sel === null || !far ? null : spots.length ? 'Drive closer first' : 'Out of reach this turn';
  const digWhy = sel === null ? null : (reachWhy ?? digBlock(kv, allows, sel));
  const leakWhy = sel === null || !leaking || leakSet.has(sel) ? null : kv.myTip && allows(kv.myTip.id, sel) ? 'Your tip allows this cell' : 'You have a mark here';
  const name = t.name;
  const plainName = t.plainName;
  const whose = (id: string | null) => (id === meId ? 'Your' : `${plainName(id)}'s`);

  // each move: its sound, a toast when it's about me, dust when a dig fails
  useOnChange(kv.last?.seq ?? 0, () => {
    const l = kv.last;
    if (!l) return;
    const mine = l.playerId === meId;
    if (l.type === 'ask') {
      sfx.gomokuStone();
      later(() => (l.answer === 'yes' ? sfx.truth() : sfx.pass()), 300);
      if (mine) say(l.answer === 'yes' ? `✅ ${plainName(l.of)} says yes` : `❌ ${plainName(l.of)} says no: give away a cube`, l.answer === 'yes' ? 'good' : 'bad');
      else if (l.of === meId) say(`❓ ${plainName(l.playerId)} asked you: ${l.answer}`, '');
    } else if (l.type === 'dig') {
      if (!l.found) {
        later(() => {
          setDust({ cell: l.cell, key: l.seq });
          sfx.spikeThud();
        }, 380);
        later(() => sfx.cwOut(), 1000);
        later(() => setDust(null), 1900);
        say(mine ? `🛞 Nothing here: ${whose(l.stoppedBy)} tip says no. Your jeep is stuck` : `⛏️ ${plainName(l.playerId)} found nothing: ${whose(l.stoppedBy)} tip says no`, mine ? 'bad' : '');
      }
    } else sfx.gomokuStone();
    if (l.auto && mine) say("⏰ Time's up: a move was made for you", 'bad');
  });
  useOnChange(myTurn && kv.step === 'act', (m) => {
    if (!m) return;
    sfx.turn();
    if (navigator.userActivation?.hasBeenActive) navigator.vibrate?.(60);
  });

  // the end: the chest bursts out where it was dug; confetti for the finder
  const hadTreasure = useRef(kv.treasure !== null);
  useEffect(() => {
    const before = hadTreasure.current;
    hadTreasure.current = kv.treasure !== null;
    if (!kv.over || view.stopped || before) return;
    const found = kv.last?.type === 'dig' && kv.last.found;
    if (found) {
      setBurst(true);
      later(() => sfx.ludoHome(), 350);
      if (!reducedMotion()) later(() => confettiAt(boardRef.current?.querySelector('.kz-treasure') ?? boardRef.current, { count: kv.winner === meId ? 70 : 36, spread: 1.1 }), 550);
      later(() => say(kv.winner === meId ? '💰 You found the khazana!' : `💰 ${plainName(kv.winner)} found the khazana!`, 'gold'), 600);
    } else if (!kv.winner) later(() => say('🗺️ Nobody found the khazana', ''), 500);
  }, [kv.over, kv.treasure]);

  const send = (move: KhazanaMoveInput) => {
    unlockAudio();
    navigator.vibrate?.(12);
    void t.act(async () => {
      const ok = await actions.gameMove({ kind: 'khazana', move });
      if (ok) {
        setSel(null);
        setPlan(null);
        setDriving(false);
      }
    });
  };
  const jeepArg = plan !== null && plan !== myJeep ? { jeep: plan } : {};
  const ask = (of: string) => {
    if (sel === null || reachWhy || t.busy || !askable.includes(of)) return;
    send({ type: 'ask', cell: sel, of, ...jeepArg });
  };
  const dig = () => {
    if (sel === null || digWhy || t.busy) return;
    send({ type: 'dig', cell: sel, ...jeepArg });
  };
  const leak = (cell: number) => {
    if (!leakSet.has(cell) || t.busy) return;
    send({ type: 'leak', cell });
  };
  const drive = (cell: number) => {
    setPlan(cell === myJeep ? null : cell);
    setDriving(false);
    sfx.ludoHop();
    later(() => sfx.ludoHop(1), 160);
  };
  const tap = (cell: number) => {
    unlockAudio();
    if (leaking) {
      if (sel === cell && leakSet.has(cell)) return again ? leak(cell) : undefined;
      if (!leakSet.has(cell)) sfx.ludoOops();
      return setSel(cell);
    }
    // the faded jeep where mine started: back there
    if (acting && plan !== null && cell === myJeep && !driving) return drive(cell);
    if (acting && spotSet?.has(cell) && (driving || far)) return drive(cell);
    if (driving) setDriving(false);
    setSel(sel === cell ? null : cell);
  };

  // a short note on the picked cell
  const noteOf = (cell: number): [string, 'good' | 'bad' | ''] => {
    if (kv.treasure === cell) return ['💰 The khazana is here', 'good'];
    if (kv.over) return ['', ''];
    if (kv.marks.some((k) => k.cell === cell && k.kind === 'no')) return ['A no cube rules it out', 'bad'];
    if (kv.myTip && !allows(kv.myTip.id, cell)) return ['Your tip rules it out', 'bad'];
    if (possible?.has(cell)) return ['Still possible for you', 'good'];
    if (possible) return ['The marks rule it out', 'bad'];
    return ['Your tip allows it', ''];
  };
  const cellCard = (cell: number) => {
    const [note, tone] = noteOf(cell);
    return <CellCard map={kv} cell={cell} marks={kv.marks} colorOf={colorOf} nameOf={plainName} note={note || undefined} tone={tone} />;
  };
  const last = kv.last;
  const lastLine = !last
    ? ''
    : last.type === 'ask'
      ? `${name(last.playerId)} asked ${name(last.of)}: ${last.answer}`
      : last.type === 'dig'
        ? last.found
          ? `${name(last.playerId)} dug up the khazana`
          : `${name(last.playerId)} dug: ${whose(last.stoppedBy)} tip says no`
        : `${name(last.playerId)} gave away a no cube`;
  const turnName = kv.turnId ? plainName(kv.turnId) : '';
  const status = !playing || !kv.turnId
    ? ''
    : myTurn
      ? t.busy
        ? 'Sending…'
        : kv.step === 'act'
          ? 'Your turn: drive, then ask or dig'
          : 'Place a no cube on a glowing cell'
      : kv.step === 'act'
        ? `${turnName} is hunting`
        : `${turnName} is placing a no cube`;

  let body;
  if (kv.over) {
    body = <p className="kz-hint">{kv.treasure !== null ? '💰 The chest shows where the khazana was' : 'Game over'}</p>;
  } else if (leaking) {
    body = (
      <>
        {/* 6 to 8 at the table: the status line above the map already says what to do */}
        {manyRivals ? null : sel !== null ? cellCard(sel) : <p className="kz-hint">Your tip rules out the glowing cells. Pick one for your no cube</p>}
        <button type="button" className="btn primary block kz-go" disabled={sel === null || !!leakWhy || t.busy} onClick={() => sel !== null && leak(sel)}>
          Place my no cube here
          {leakWhy && <small className="kz-why">{leakWhy}</small>}
        </button>
      </>
    );
  } else if (acting) {
    body = (
      <>
        {/* 5 or more rivals: their ask chips take two rows, so the picked cell's card gives way (Dig still says why not) */}
        {sel === null ? <p className="kz-hint">{driving ? 'Tap a dashed cell to drive there' : plan !== null ? 'Tap a cell near your jeep. Tap the faded jeep to stay put' : 'Tap a cell within 2 steps of your jeep'}</p> : manyRivals && !far ? null : cellCard(sel)}
        {sel === null && (
          <div className="kz-drive-row">
            <button type="button" className={cx('kz-mini', driving && 'on')} aria-pressed={driving} onClick={() => setDriving(!driving)}>
              {driving ? '✓ Done' : '🚙 Drive first'}
            </button>
            {plan !== null && (
              <button type="button" className="kz-mini" onClick={() => setPlan(null)}>
                ↩ Stay
              </button>
            )}
          </div>
        )}
        {sel !== null && far && (
          <button type="button" className="btn primary block kz-go" disabled={!spots.length} onClick={() => spots.length && drive(spots[0])}>
            🚙 Drive closer
            <small className="kz-why">{spots.length ? 'or tap a glowing jeep spot' : 'Too far to reach this turn'}</small>
          </button>
        )}
        {sel !== null && !far && (
          <div className={cx('kz-arow', manyRivals && 'kz-arow-many')} style={{ '--kz-cols': Math.min(4, Math.ceil((rivals.length + 1) / 2)) } as CSSProperties}>
            {rivals.map((id) => {
              const done = !!markOf(kv, id, sel);
              return (
                <button key={id} type="button" className="kz-chip" style={{ '--pc': colorOf(id) } as CSSProperties} disabled={done || t.busy} onClick={() => ask(id)}>
                  <small>{done ? 'Answered' : 'Ask'}</small>
                  <span>
                    <JeepIcon color={colorOf(id)} size={18} />
                    <b data-no-translate>{plainName(id)}</b>
                  </span>
                </button>
              );
            })}
            <button type="button" className="btn kz-go kz-dig" disabled={!!digWhy || t.busy} onClick={dig}>
              ⛏️ Dig
              {digWhy && <small className="kz-why">{digWhy}</small>}
            </button>
          </div>
        )}
      </>
    );
  } else {
    body = (
      <>
        {hunting && stuck.includes(meId) && <p className="kz-hint warn">🛞 Your jeep is stuck: you miss your next turn</p>}
        {sel !== null ? cellCard(sel) : lastLine ? <p className="kz-lastline">{lastLine}</p> : <p className="kz-hint">{seated ? 'Tap any cell to see its marks' : 'Tips stay secret till the end'}</p>}
      </>
    );
  }
  const big = (id: string) => {
    if (kv.over) return kv.places[id] === 1 ? '🏆' : `#${kv.places[id] ?? '–'}`;
    if (kv.jeeps[id] === undefined) return '👋';
    if (id === meId) return possible ? `🎯 ${possible.size}` : '🤫';
    return `📜 ${optionsOf(kv, allows, id).length}`;
  };

  return (
    <main className={cx('table ld-table pg-table kz-utable', myTurn && 'kz-my-turn', leaking && 'kz-leaking')} style={{ '--turn-col': kv.turnId ? colorOf(kv.turnId) : '#f6c453' } as CSSProperties}>
      <PartyTopbar t={t} view={view} actions={actions} chip={<>💰<span> Khazana Khoj</span></>} />
      <PartyChips
        t={t}
        view={view}
        bubbles={bubbles}
        order={order}
        colorOf={colorOf}
        turnId={playing ? kv.turnId : null}
        turnEndsAt={turnEndsAt}
        iconOf={(id) => <JeepIcon color={colorOf(id)} size={20} />}
        extra={(id) => cx(kv.jeeps[id] === undefined && !kv.over && 'kz-out', stuck.includes(id) && 'kz-stuck-chip')}
        tag={(id) => (
          <>
            <b key={big(id)} className="pg-num bump">{big(id)}</b>
            {stuck.includes(id) && !kv.over && <MarkIcon kind="no" color="#ff5252" size={12} />}
          </>
        )}
      />
      <PartyStrip toast={toast} status={status} mine={myTurn} live={live} />
      <div ref={boardRef} className="kz-ustage">
        <div className="kz-frame">
          <KhazanaMap
            tall
            map={kv}
            seats={order}
            colorOf={colorOf}
            me={seated ? meId : undefined}
            marks={kv.marks}
            jeeps={kv.jeeps}
            stuck={stuck}
            turnId={playing ? kv.turnId : null}
            reach={acting ? reachSet : undefined}
            drive={acting ? driveSet : undefined}
            spots={acting ? spotSet : undefined}
            possible={hunting ? possible : null}
            leak={leaking ? leakSet : undefined}
            sel={sel}
            planned={plan !== null ? { id: meId, at: plan } : null}
            last={last && !kv.over ? { cell: last.cell, color: colorOf(last.playerId), key: String(last.seq) } : null}
            dust={dust}
            treasure={kv.treasure}
            burst={burst}
            onTap={tap}
          />
        </div>
      </div>
      <section className="kz-panel">
        <TipCard tip={kv.myTip?.text ?? null} count={hunting && possible ? possible.size : null} watching={!seated}>
          <Legend color={seated ? colorOf(meId) : '#f6c453'} onTips={() => setTipsOpen(true)} />
        </TipCard>
        <div className="kz-act">{body}</div>
      </section>
      {tipsOpen && <TipsSheet v={kv} allows={allows} me={seated ? meId : null} colorOf={colorOf} nameOf={plainName} onClose={() => setTipsOpen(false)} />}
      <PartyEnd t={t} view={view} actions={actions} auth={auth} anim={1600} podium={<KhazanaPodium view={view} kv={kv} colorOf={colorOf} onDone={() => t.setPodiumDone(true)} />} />
    </main>
  );
}
