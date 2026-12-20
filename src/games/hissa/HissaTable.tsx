import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { useTimeouts } from '../../lib/useTimeouts';
import { cx } from '../../lib/cards';
import { sfx, unlockAudio } from '../../lib/sounds';
import { useOnChange } from '../../components/tableParts';
import { useTurnEndsAt } from '../../components/TurnTimer';
import { PARTY_COLORS, type HissaMoveInput, type HissaView } from '../../types';
import type { PluggedTableProps } from '../registry';
import { PartyEnd, PartySeat, PartyStrip, PartyTopbar, usePartyTable, type PartyToast } from '../dots/party';
import { PartyPodium } from '../dots/PartyPodium';
import { TEAM_COLOR_NAMES, TEAM_COLORS, TEAM_MARKS, TEAM_NAMES } from '../mindkit/sides';
import { forYou, knifePieces, logLines, PILE_COLORS, PILE_NAMES, pieceShort, scoreWith } from './logic';
import { HissaBoard, HissaTally, type BoardMode } from './Parts';
import '../../styles/ludo.css';
import '../../styles/pgames.css';
import '../../styles/hissa.css';

// Hissa table: seat chips on top, the strip on a walnut-framed felt, the baskets tally, then the log and the cut or take button

export function HissaTable(props: PluggedTableProps) {
  const hv = props.view.plugged?.kind === 'hissa' ? props.view.plugged.hissa : null;
  if (!hv) return <main className="screen center-screen">Laying out the market…</main>;
  return <HissaInner {...props} hv={hv} />;
}

const pts = (n: number) => (n === 1 || n === -1 ? `${n} point` : `${n} points`);

function HissaInner({ view, actions, bubbles, auth, hv }: PluggedTableProps & { hv: HissaView }) {
  const later = useTimeouts();
  const t = usePartyTable(view);
  const order = hv.seats;
  // a fifth seat gets purple, as in the other new games
  const colors = [...PARTY_COLORS, '#c58cff'];
  // 2v2 (hv.teams set): seats 0 & 2 against 1 & 3, coloured by team; only teams score
  const teams = !!hv.teams;
  const teamOf = (id: string | null | undefined) => (teams ? Math.max(0, order.indexOf(id ?? '')) % 2 : -1);
  const colorOf = (id: string | null | undefined) => (teams ? TEAM_COLORS[teamOf(id)] : colors[Math.max(0, order.indexOf(id ?? '')) % colors.length]);
  const turnEndsAt = useTurnEndsAt(view);
  const playing = t.playing && !hv.over;
  const isOut = (id: string) => hv.out.includes(id) || view.leftPlayers.some((p) => p.id === id);
  const myTurn = playing && !t.watching && hv.turnId === view.meId && !isOut(view.meId);
  const live = myTurn && !t.busy;
  const k = hv.seats.filter((id) => !hv.out.includes(id)).length;
  const cutting = live && hv.phase === 'cut';
  const choosing = live && hv.phase === 'choose';
  const mode: BoardMode = cutting ? (hv.split === 'free' ? 'cutFree' : 'cutStrip') : choosing ? 'choose' : 'watch';
  const [knives, setKnives] = useState<number[]>([]);
  const [piles, setPiles] = useState<number[]>([]);
  const [pile, setPile] = useState(0);
  const [pick, setPick] = useState<number | null>(null);
  const [log, setLog] = useState<string[]>([]);
  const [toast, setToast] = useState<PartyToast | null>(null);
  const seq = useRef(0);
  const say = (text: string, tone: PartyToast['tone'], ms = 0) => (ms ? later(() => setToast({ key: ++seq.current, text, tone }), ms) : setToast({ key: ++seq.current, text, tone }));
  useEffect(() => {
    if (!toast) return;
    const id = window.setTimeout(() => setToast(null), 1900);
    return () => window.clearTimeout(id);
  }, [toast]);
  const name = (id: string) => (id === view.meId ? 'You' : t.plainName(id));

  // a new step: my drafts start empty
  useEffect(() => {
    setKnives([]);
    setPiles(hv.tiles.map(() => -1));
    setPile(0);
    setPick(null);
  }, [hv.round, hv.phase, hv.turnId]);

  // the log and the sounds follow each change
  const prev = useRef<HissaView | null>(null);
  useEffect(() => {
    const was = prev.current;
    prev.current = hv;
    const lines = logLines(was, hv, name);
    if (lines.length) setLog((l) => [...lines.reverse(), ...l].slice(0, 4));
    if (!was) return;
    if (hv.round !== was.round && hv.phase === 'cut') sfx.chitDeal();
    if (hv.pieces && !was.pieces) sfx.fruitSlice();
    if (hv.taken.filter(Boolean).length > (was.round === hv.round ? was.taken.filter(Boolean).length : 0)) sfx.chitOpen();
    const mine = (hv.scores[view.meId] ?? 0) - (was.scores[view.meId] ?? 0);
    const whom = teams ? 'your team' : 'you';
    if (mine !== 0 && !t.watching && hv.round === was.round) say(mine > 0 ? `🧺 +${mine} for ${whom}` : `${mine} for ${whom}`, mine > 0 ? 'gold' : 'bad', 300);
    const last = hv.last;
    if (last && last.auto && last.playerId === view.meId && last.seq !== was.last?.seq) say(last.type === 'cut' ? "⏰ Time's up: a cut was made for you" : "⏰ Time's up: a piece was taken for you", 'bad');
  }, [hv.moves, hv.round, hv.phase]);

  useOnChange(myTurn, (m) => {
    if (!m) return;
    later(() => {
      sfx.turn();
      if (navigator.userActivation?.hasBeenActive) navigator.vibrate?.(60);
      say(hv.phase === 'cut' ? '🔪 Your cut!' : '🧺 Your pick!', 'good');
    }, 500);
  });
  // someone left: their baskets stay
  const outSeen = useRef(hv.out.length);
  useEffect(() => {
    const fresh = hv.out.slice(outSeen.current);
    outSeen.current = hv.out.length;
    if (!fresh.length || hv.over) return;
    sfx.cwOut();
    say(`🚪 ${t.plainName(fresh[fresh.length - 1])} left the market`, '');
  }, [hv.out.length]);

  const send = (move: HissaMoveInput) => {
    unlockAudio();
    navigator.vibrate?.(12);
    void t.act(async () => {
      const ok = await actions.gameMove({ kind: 'hissa', move });
      if (!ok) sfx.ludoOops();
    });
  };
  const onGap = (g: number) => {
    if (!cutting || hv.split !== 'strip') return;
    unlockAudio();
    if (knives.includes(g)) return setKnives(knives.filter((x) => x !== g));
    if (knives.length >= k - 1) {
      sfx.ludoOops();
      return say('All your knives are down: tap one to lift it', 'bad');
    }
    sfx.dotsLine();
    setKnives([...knives, g].sort((a, b) => a - b));
  };
  const onTile = (i: number) => {
    if (!cutting || hv.split !== 'free') return;
    unlockAudio();
    sfx.dotsLine();
    setPiles((ps) => ps.map((p, j) => (j === i ? (p === pile ? -1 : pile) : p)));
  };
  const onPiece = (p: number) => {
    if (!choosing || hv.taken[p] !== null) return;
    unlockAudio();
    sfx.dotsLine();
    setPick((x) => (x === p ? null : p));
  };
  const restTo = () => setPiles((ps) => ps.map((p) => (p < 0 ? pile : p)));
  const pileSets = Array.from({ length: k }, (_, j) => piles.flatMap((p, i) => (p === j ? [i] : [])));
  const unplaced = piles.filter((p) => p < 0).length;
  const emptyPile = pileSets.findIndex((s) => s.length === 0);
  const cutReady = hv.split === 'strip' ? knives.length === k - 1 : unplaced === 0 && emptyPile < 0;
  const onCut = () => {
    if (!cutting || !cutReady) return;
    send(hv.split === 'strip' ? { type: 'cut', knives } : { type: 'split', pieces: pileSets });
  };
  const onTake = () => {
    if (!choosing || pick === null) return;
    send({ type: 'take', piece: pick });
  };

  const pickTiles = pick !== null && hv.pieces ? hv.pieces[pick].map((x) => hv.tiles[x]) : [];
  const gain = pick !== null ? scoreWith(hv, view.meId, pickTiles) : null;
  const draft = cutting ? (hv.split === 'strip' ? knifePieces(hv.tiles.length, knives) : pileSets) : [];
  let status = '';
  if (playing && hv.turnId) {
    const who = hv.turnId === view.meId ? null : t.plainName(hv.turnId);
    if (hv.phase === 'cut') status = who ? `${who} is cutting the strip` : t.busy ? 'Cutting…' : hv.split === 'free' ? `Sort the tiles into ${k} piles, then Cut` : `Drop ${k - 1 === 1 ? '1 knife' : `${k - 1} knives`} in the gaps (${knives.length}/${k - 1})`;
    else status = who ? `${who} is choosing a piece` : t.busy ? 'Taking…' : pick !== null ? 'Tap Take to take this piece' : 'Your pick: tap a glowing piece';
  } else if (playing && hv.phase === 'choose') status = `Round ${hv.round} shared out`;
  const initial = (id: string) => (Array.from(t.plainName(id))[0] ?? '?').toUpperCase();
  const all = [...view.players, ...view.leftPlayers];
  const score = (id: string) => hv.scores[id] ?? 0;
  const place = (id: string) => hv.places[id] ?? (isOut(id) ? 99 : 1 + order.filter((x) => score(x) > score(id)).length);
  const ranking = [...order].sort((a, b) => place(a) - place(b) || score(b) - score(a) || order.indexOf(a) - order.indexOf(b));
  const sub = (id: string) => (isOut(id) ? `👋 Left · ${pts(score(id))}` : `${teams ? TEAM_MARKS[teamOf(id)] : '🧺'} ${pts(score(id))}`);
  // 2v2: the winning team, or 2 for a tie
  const winTeam = teams && view.winnerIds.length ? (hv.teams!.every((tm) => tm.some((id) => view.winnerIds.includes(id))) ? 2 : teamOf(view.winnerIds[0])) : -1;

  return (
    <main className={cx('table ld-table pg-table hs-table', myTurn && 'hs-my-turn')} style={{ '--turn-col': hv.turnId ? colorOf(hv.turnId) : '#fff' } as CSSProperties}>
      <PartyTopbar t={t} view={view} actions={actions} chip={<>🔪<span>{` Round ${hv.round} of ${hv.rounds}`}</span></>} />

      <div className="pg-chips hs-chips" data-n={order.length}>
        {order.map((id) => {
          const tag = (
            <>
              {teams && (
                <i className="hs-tmark" aria-hidden>
                  {TEAM_MARKS[teamOf(id)]}
                </i>
              )}
              <b key={score(id)} className="pg-num bump">{score(id)}</b>
              {id === hv.cutter && !hv.over && !isOut(id) && <i className="hs-cut-tag">🔪</i>}
            </>
          );
          return view.players.some((p) => p.id === id) ? (
            <PartySeat key={id} t={t} view={view} bubbles={bubbles} id={id} color={colorOf(id)} turn={id === hv.turnId && playing} turnEndsAt={turnEndsAt} extra={cx('pg-chip', id === view.meId && 'pg-me', isOut(id) && 'hs-out')} tag={tag} name={teams ? TEAM_COLOR_NAMES[teamOf(id)] : undefined} />
          ) : (
            <div key={id} className="seat pg-seat pg-chip hs-gone" style={{ '--pc': colorOf(id) } as CSSProperties}>
              <span className="avatar hs-gone-av" aria-hidden>
                👋
              </span>
              <span className="seat-name" data-no-translate>
                {all.find((p) => p.id === id)?.name ?? '?'}
              </span>
              <span className="ld-chip-stats pg-chip-stats">{tag}</span>
            </div>
          );
        })}
      </div>

      <PartyStrip toast={toast} status={status} mine={myTurn} live={live} />

      <div className="hs-stage">
        <HissaBoard v={hv} mode={mode} knives={knives} piles={piles} pick={pick} colorOf={colorOf} name={name} onGap={onGap} onTile={onTile} onPiece={onPiece} />
        <HissaTally v={hv} colorOf={colorOf} initial={initial} />
      </div>

      <div className="hs-foot pg-foot">
        {cutting && hv.split === 'free' && (
          <div className="hs-pilebar" role="group" aria-label="Pick a pile, then tap tiles">
            {pileSets.map((s, j) => (
              <button key={j} className={cx('hs-pilechip', pile === j && 'on')} style={{ '--pile': PILE_COLORS[j] } as CSSProperties} aria-pressed={pile === j} aria-label={`Pile ${PILE_NAMES[j]}, ${s.length} tiles`} onClick={() => setPile(j)}>
                <b>{PILE_NAMES[j]}</b>
                <small>{s.length}</small>
              </button>
            ))}
            {unplaced > 0 && <button className="hs-rest" onClick={restTo}>{`Rest to ${PILE_NAMES[pile]}`}</button>}
          </div>
        )}
        {cutting && draft.length > 0 && (
          <ul className="hs-draft" aria-label="Your pieces so far">
            {draft.map((p, j) => (
              <li key={j}>{p.length ? pieceShort(p.map((x) => hv.tiles[x])) : '–'}</li>
            ))}
          </ul>
        )}
        {choosing && <p className={cx('hs-gain', !gain && 'none')}>{gain ? `${pieceShort(pickTiles)} · ${forYou(gain.after - gain.now, teams)}` : 'Tap a glowing piece'}</p>}
        {!myTurn && (
          <ul className="hs-log" aria-label="What happened">
            {(t.watching && log.length === 0 ? ['👀 Watching · you play next game'] : log.slice(0, 2)).map((l, i) => (
              <li key={`${l}${i}`}>{l}</li>
            ))}
          </ul>
        )}
        {myTurn && (
          <button className="btn primary hs-act" disabled={t.busy || (hv.phase === 'cut' ? !cutReady : pick === null)} onClick={hv.phase === 'cut' ? onCut : onTake}>
            {hv.phase === 'cut' ? (hv.split === 'strip' ? `Cut ${knives.length}/${k - 1}` : unplaced > 0 ? `${unplaced} to place` : emptyPile >= 0 ? `Pile ${PILE_NAMES[emptyPile]} is empty` : 'Cut') : 'Take'}
          </button>
        )}
      </div>

      <PartyEnd
        t={t}
        view={view}
        actions={actions}
        auth={auth}
        podium={
          <PartyPodium
            view={view}
            ranking={ranking}
            colorOf={colorOf}
            sub={sub}
            recap={
              <>
                {!view.stopped && winTeam >= 0 && <p className="hs-over-team">{winTeam === 2 ? '🤝 Tie' : `🏆 ${TEAM_NAMES[winTeam]} wins`}</p>}
                <HissaTally v={hv} colorOf={colorOf} initial={initial} />
              </>
            }
            onDone={() => t.setPodiumDone(true)}
          />
        }
      />
    </main>
  );
}
