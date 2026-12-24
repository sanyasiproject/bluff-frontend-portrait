import { useKept } from '../../lib/useKept';
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { useTimeouts } from '../../lib/useTimeouts';
import { serverNow } from '../../lib/serverClock';
import { useBack } from '../../lib/back';
import { cx } from '../../lib/cards';
import { compactCoins } from '../../lib/coins';
import { confettiAt, reducedMotion } from '../../lib/motion';
import { sfx } from '../../lib/sounds';
import { isSoundOn, setSoundOn, unlockSpeech } from '../../lib/speech';
import { unlockAudio } from '../../lib/sounds';
import { LUDO_HOME, LUDO_QUICK_HOME, LUDO_TOKENS, type LudoLastMove, type LudoView } from '../../types';
import { Backdrop, GameOver } from '../../components/Overlays';
import { LevelUp } from '../../components/LevelUp';
import { QuickChat } from '../../components/QuickChat';
import { LiveVoiceButtons, LiveVoiceNotice } from '../../components/LiveVoice';
import { Seat, SeatSheet, useOnChange } from '../../components/tableParts';
import { useTurnEndsAt } from '../../components/TurnTimer';
import type { PluggedTableProps } from '../registry';
import { Board } from './Board';
import { DICE_MS } from './Dice';
import { DiceDock } from './DiceDock';
import { TwoDiceDock } from './TwoDiceDock';
import { canPickDie, dieFor, dieInUse, hasChoice, isDouble, useMoveWait, type Die } from './twoDice';
import { DICE_UI } from '../../fun/diceText';
import { Goti } from './Goti';
import { ColorTag, colorName, YouAreBanner } from '../../components/PlayerColor';
import { almostHome, cornerOf, spotOf, turnsFor } from './geometry';
import { LudoLookPicker } from './LookPicker';
import { LudoMenus, type Panel } from './Menus';
import { GotiLayer, moveMs } from './Pieces';
import { Podium } from './Podium';
import { lookOf, useLudoLook } from './looks';
import '../../styles/ludo.css';
import { BUBBLE_MS } from '../../lib/common';
import { useOverHold } from '../../lib/overHold';
import { payersOf, selfIdOf, selfLevelOf, selfResultOf } from '../../lib/seats';

const MODE_NAME = { classic: 'Classic', quick: 'Quick', timed: 'Timed', master: 'Master' } as const;

/** a short line over the board: bonus roll, kill, three sixes */
interface Flash {
  key: number;
  text: string;
  kind: 'bonus' | 'kill' | 'home' | 'oops';
}

/** a "Kill!" burst where a goti was knocked off */
interface Burst {
  key: number;
  x: number;
  y: number;
}

function GameClock({ endsAt }: { endsAt: number }) {
  // the server's clock, so a phone set a minute off still counts down right
  const [now, setNow] = useState(serverNow);
  useEffect(() => {
    const t = window.setInterval(() => setNow(serverNow()), 1000);
    return () => window.clearInterval(t);
  }, []);
  const left = Math.max(0, Math.ceil((endsAt - now) / 1000));
  const text = `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`;
  return (
    <span className={cx('rg-clock', left <= 30 && 'low')} role="timer" aria-label={`${text} of game time left`}>
      ⏱ {text}
    </span>
  );
}

export function LudoTable(props: PluggedTableProps) {
  const ld = props.view.plugged?.kind === 'ludo' ? props.view.plugged.ludo : null;
  if (!ld) return <main className="screen center-screen">Setting up the board…</main>;
  return <LudoInner {...props} ld={ld} />;
}

function LudoInner({ view, actions, bubbles, auth, ld }: PluggedTableProps & { ld: LudoView }) {
  const later = useTimeouts();
  const [busy, setBusy] = useState(false);
  const [sound, setSound] = useState(isSoundOn);
  const [panel, setPanel] = useState<Panel>(null);
  useBack(() => setPanel('menu'));
  const [target, setTarget] = useState<string | null>(null);
  const [flash, setFlash] = useState<Flash | null>(null);
  const [bursts, setBursts] = useState<Burst[]>([]);
  const [podiumDone, setPodiumDone] = useState(false);
  const [levelUp, setLevelUp] = useState<number | null>(null);
  const shake = useRef<HTMLDivElement>(null);
  const seatEls = useRef(new Map<string, HTMLElement>());
  const startLevel = useRef<number | null>(null);
  const flashSeq = useRef(0);
  // two dice: the die I tapped, for this roll only
  const [tapped, setTapped] = useState<{ seq: number; die: Die } | null>(null);
  const two = ld.two ?? null;
  const moveWait = useMoveWait(ld, moveMs);

  const me = view.players.find((p) => p.id === view.meId);
  const watching = !me;
  const playing = view.phase === 'playing';
  const isHost = view.hostId === selfIdOf(view);
  const look = useLudoLook(me?.level ?? 1);
  // each player's own look as the room shows it; mine from this phone until the server has it
  const lookFor = (id: string | null | undefined) => (id === view.meId && !me?.ludoLook ? look : lookOf(view, id));
  const mySeat = ld.seats.find((s) => s.playerId === view.meId);
  const k = turnsFor(useKept(mySeat?.color) ?? ld.seats[0]?.color);
  const myTurn = playing && ld.turnId === view.meId;
  const turnEndsAt = useTurnEndsAt(view);
  const name = (id: string | null | undefined) => (id === view.meId ? 'You' : ([...view.players, ...view.leftPlayers].find((p) => p.id === id)?.name ?? 'Someone'));
  // shared seats: every partner pays in too
  const pot = view.config.stake * payersOf(view);
  const fresh = bubbles.filter((b) => Date.now() - b.at < BUBBLE_MS);
  const bubbleOf = (id: string) => [...fresh].reverse().find((b) => b.from === id) ?? null;
  const moveFor = ld.movesFor ?? ld.turnId;
  const moveColor = myTurn && ld.rolled ? (ld.seats.find((s) => s.playerId === moveFor)?.color ?? null) : null;
  // two dice: the die my next goti moves by, and the gotis only the other one can move
  const die = two && moveColor ? dieInUse(two, tapped?.seq === ld.rollSeq ? tapped.die : null) : null;
  const lit = !moveColor ? [] : !two ? ld.movable : die === null ? [] : two.movable[die];
  const otherOnly = two && die !== null ? two.movable[die === 0 ? 1 : 0].filter((t) => !lit.includes(t)) : [];
  const turnSeat = ld.seats.find((s) => s.playerId === ld.turnId);
  // the table's board is the host's; each seat's gotis are that player's; the dice is the turn player's (the last one between turns)
  const board = lookFor(view.hostId).board;
  const gotiOf = (color: string) => lookFor(ld.seats.find((s) => s.color === color)?.playerId).goti;
  const diceBy = useRef<string | null>(null);
  if (ld.turnId) diceBy.current = ld.turnId;
  const diceSkin = lookFor(diceBy.current ?? view.meId).dice;
  const teamOf = (id: string): 'a' | 'b' | null => (ld.teams?.[0].includes(id) ? 'a' : ld.teams?.[1].includes(id) ? 'b' : null);
  const partnerId = ld.teams?.find((t) => t.includes(view.meId))?.find((id) => id !== view.meId) ?? null;

  const say = (text: string, kind: Flash['kind']) => setFlash({ key: ++flashSeq.current, text, kind });
  useEffect(() => {
    if (!flash) return;
    const t = window.setTimeout(() => setFlash(null), 1800);
    return () => window.clearTimeout(t);
  }, [flash]);

  // a new game
  useEffect(() => {
    if (!playing) return;
    startLevel.current = selfLevelOf(view);
    setPodiumDone(false);
  }, [view.phase]);

  // each roll: the rattle; three sixes lose the turn
  const prevSixes = useRef(ld.sixes);
  useOnChange(ld.rollSeq, () => {
    sfx.ludoRoll();
    if (two) return rolledTwo(two);
    if (ld.dice === 6 && prevSixes.current === 2) later(() => (say(`Three 6s! ${name(turnSeat?.playerId ?? null)} lose${turnSeat?.playerId === view.meId ? '' : 's'} the turn`, 'oops'), sfx.ludoOops()), DICE_MS);
  });
  /** two dice: these steps may bring the last goti home, so one more roll isn't sure */
  const mayFinish = (steps: number[]) => {
    const seat = ld.seats.find((s) => s.playerId === moveFor);
    const goal = ld.mode === 'quick' ? LUDO_QUICK_HOME : LUDO_TOKENS;
    return !seat || seat.tokens.filter((p) => steps.includes(LUDO_HOME - p)).length >= goal - seat.home;
  };
  // two dice: a double rolls again, the third in a row loses the turn
  const rolledTwo = (t: NonNullable<typeof two>) => {
    if (!isDouble(t)) return;
    const mine = turnSeat?.playerId === view.meId;
    const who = name(turnSeat?.playerId ?? null);
    if (ld.sixes >= 3 || prevSixes.current === 2) later(() => (say(`Three doubles! ${who} lose${mine ? '' : 's'} the turn`, 'oops'), sfx.ludoOops()), DICE_MS);
    else if (!mayFinish([t.dice![0], 2 * t.dice![0]])) later(() => (say(mine ? DICE_UI.double : `Double! ${who} rolls again`, 'bonus'), sfx.ludoBonus()), DICE_MS);
  };
  useEffect(() => {
    prevSixes.current = ld.sixes;
  });

  // each move lands: kill burst and shake, home chime, bonus roll
  useOnChange(ld.last?.seq ?? null, () => {
    const last = ld.last;
    // two dice: my other die had nothing to move and was skipped
    const skipped = !!two && !!last && playing && !ld.rolled && last.playerId === view.meId && prevTwo.current !== null && !prevTwo.current.used.includes(true);
    if (last) later(() => (landed(last), skipped && last.captured.length === 0 && !last.home && say("The other die can't move any goti", 'oops')), moveWait + moveMs(last));
  });
  const prevTwo = useRef(two);
  useEffect(() => {
    prevTwo.current = two;
  });
  const landed = (last: LudoLastMove) => {
    if (last.captured.length > 0) {
      sfx.ludoKill();
      const [x, y] = spotOf(last.color, last.to, last.token, k);
      setBursts((all) => [...all, { key: last.seq, x, y }]);
      later(() => setBursts((all) => all.filter((b) => b.key !== last.seq)), 1200);
      if (!reducedMotion())
        shake.current?.animate(
          [{ transform: 'translate(0,0)' }, { transform: 'translate(-6px,3px)' }, { transform: 'translate(5px,-4px)' }, { transform: 'translate(-3px,2px)' }, { transform: 'translate(0,0)' }],
          { duration: 360 },
        );
      say(`💥 Kill! ${name(last.playerId)} knocked off ${last.captured.map((c) => name(c.playerId)).join(' & ')}`, 'kill');
      navigator.vibrate?.(80);
    } else if (last.home) {
      sfx.ludoHome();
      // a bonus roll only if the mover still has the turn (not on the winning or finishing move); two dice: the other die may still finish them
      const ends = !!two && ld.rolled && mayFinish([two.dice![two.used[0] ? 1 : 0]]);
      say(playing && ld.turnId === last.playerId && !ends ? '🏠 Home! Bonus roll' : '🏠 Home!', 'home');
    } else if (two) {
      // a double was told when it was rolled
    } else if (last.bonus && playing && ld.turnId === last.playerId) {
      sfx.ludoBonus();
      say('🎲 Six! Bonus roll', 'bonus');
    }
  };

  // my turn to roll
  useOnChange(myTurn && !ld.rolled ? ld.rollSeq : null, (seq) => {
    if (seq === null) return;
    sfx.turn();
    if (navigator.userActivation?.hasBeenActive) navigator.vibrate?.(100);
  });

  useOnChange(view.phase, (phase) => {
    if (phase !== 'over' || view.stopped) return;
    (view.loserIds.includes(view.meId) ? sfx.lose : sfx.win)();
    view.winnerIds.forEach((w) => confettiAt(seatEls.current.get(w), w === view.meId ? { count: 60, spread: 1.3 } : { count: 30, spread: 0.8 }));
  });
  // the finished board stays a moment, past the last goti's hops, before the podium
  const results = useOverHold(view, ld.last ? moveWait + moveMs(ld.last) : 0);
  const myLevel = selfResultOf(view)?.level ?? null;
  useEffect(() => {
    if (view.phase !== 'over' || !podiumDone || myLevel === null || startLevel.current === null || myLevel <= startLevel.current) return;
    setLevelUp(myLevel);
    startLevel.current = myLevel;
  }, [view.phase, podiumDone, myLevel]);

  const act = async (fn: () => Promise<unknown>) => {
    if (busy) return;
    unlockAudio();
    unlockSpeech();
    setBusy(true);
    await fn();
    setBusy(false);
  };
  const roll = () => act(() => actions.gameMove({ kind: 'ludo', move: { type: 'roll' } }));
  const move = (token: number) =>
    act(() => actions.gameMove({ kind: 'ludo', move: two && die !== null ? { type: 'move', token, die: dieFor(two, die, token) } : { type: 'move', token } }));
  const toggleSound = () => {
    setSoundOn(!sound);
    setSound(!sound);
  };

  const canRoll = myTurn && !ld.rolled && !busy;
  const corners: (typeof ld.seats[number] | undefined)[] = [0, 1, 2, 3].map((c) => ld.seats.find((s) => cornerOf(s.color, k) === c));
  const seatChip = (corner: number) => {
    const s = corners[corner];
    const p = s ? view.players.find((x) => x.id === s.playerId) : undefined;
    if (!s || !p) return <div className="ld-seat-empty" />;
    const close = s.tokens.some(almostHome) || s.home >= LUDO_TOKENS - 1;
    return (
      <Seat
        player={p}
        turn={p.id === ld.turnId && playing}
        passed={false}
        team={teamOf(p.id)}
        partner={p.id === partnerId}
        bubble={bubbleOf(p.id)}
        onClick={p.id === view.meId ? undefined : () => setTarget(p.id)}
        label={`Throw an emoji at ${p.name}`}
        extra={cx('ld-seat', 'pc-seat', `ld-${s.color}`, close && playing && 'ld-almost')}
        style={{ '--pc': `var(--ld-${s.color})` } as CSSProperties}
        turnEndsAt={p.id === ld.turnId ? turnEndsAt : null}
        turnSec={view.config.turnSec}
        tag={
          <span className="ld-chip-stats">
            <span title="Kills">💥{s.kills}</span>
            <span title="Gotis home">🏠{s.home}/4</span>
            {ld.mode === 'timed' && <span className="ld-score">{s.score} pts</span>}
            {ld.mode === 'master' && <span aria-label={s.unlocked ? 'Home lane open' : 'Home lane locked until a kill'}>{s.unlocked ? '🔓' : '🔒'}</span>}
            <ColorTag color={`var(--ld-${s.color})`} name={colorName(s.color)} icon={<Goti color={s.color} style={gotiOf(s.color)} id={`chip-${s.color}`} />} mine={p.id === view.meId} showName />
          </span>
        }
        seatRef={(el) => {
          if (el) seatEls.current.set(p.id, el);
          else seatEls.current.delete(p.id);
        }}
      />
    );
  };

  // the dice keeps one spot under the board; its ring and name show whose turn it is
  const diceSeat = ld.seats.find((s) => s.playerId === diceBy.current) ?? null;

  // two dice: what my turn asks for now
  const choice = !!two && myTurn && ld.rolled && hasChoice(two, ld.seats.find((s) => s.playerId === moveFor));
  const canPick = choice && !busy && canPickDie(two);
  const twoLine = !two || !ld.rolled ? '' : ld.movable.length === 0 ? 'No goti can move' : !choice ? 'Moving…' : canPickDie(two) ? DICE_UI.pick : two.used[0] !== two.used[1] ? DICE_UI.other : 'Tap a glowing goti';

  const status = !playing
    ? ''
    : myTurn
      ? ld.rolled
        ? twoLine || (ld.movable.length > 1 ? 'Tap a glowing goti' : 'Moving…')
        : 'Tap the dice to roll'
      : `${name(ld.turnId)} ${ld.rolled ? 'is moving' : 'is rolling'}…`;
  const forPartner = playing && ld.movesFor && ld.movesFor !== ld.turnId ? `🤝 ${name(ld.turnId)} ${ld.turnId === view.meId ? 'move' : 'moves'} for ${name(ld.movesFor)}` : null;

  const banner = flash ? (
    <p key={flash.key} className={cx('ld-flash', flash.kind)} role="status">
      {flash.text}
    </p>
  ) : forPartner ? (
    <p className="ld-flash partner">{forPartner}</p>
  ) : (
    <p className="ld-turn-line">{status}</p>
  );

  return (
    <main className={cx('table ld-table', `board-${board}`)}>
      <header className="topbar">
        <span className={cx('code-chip', view.ranked && 'ranked-code')}>{view.code}</span>
        <span className="c7-chip ld-game-chip">
          🎲<span> Ludo · {MODE_NAME[ld.mode]}</span>
        </span>
        {view.config.stake > 0 && <span className="pot-chip">🪙 {compactCoins(pot)}</span>}
        {ld.endsAt && playing && <GameClock endsAt={ld.endsAt} />}
        <span className="grow" />
        <div className="topbar-actions">
          {isHost && view.watchRequests.length > 0 && (
            <button className="icon-btn req-btn" aria-label={`${view.watchRequests.length} people want to watch`} onClick={() => setPanel('requests')}>
              👀<span className="req-dot">{view.watchRequests.length}</span>
            </button>
          )}
          <LiveVoiceButtons view={view} onToast={actions.toast} />
          <QuickChat onSend={actions.chat} view={view} />
          <button className="icon-btn" aria-label="Board and goti looks" onClick={() => setPanel('looks')}>
            🎨
          </button>
          <button className="icon-btn" aria-label="Game menu" onClick={() => setPanel('menu')}>
            ⋯
          </button>
        </div>
      </header>
      <LiveVoiceNotice />

      <div className="ld-row ld-row-top">
        {seatChip(0)}
        <div className="ld-mid">{banner}</div>
        {seatChip(1)}
      </div>

      <div className="ld-stage">
        <div ref={shake} className="ld-board-wrap">
          <Board turns={k} colors={ld.seats.map((s) => s.color)} />
          <GotiLayer ld={ld} k={k} styleOf={gotiOf} myColor={mySeat?.color ?? null} moveColor={moveColor} legal={lit} also={otherOnly} roll={two && die !== null ? two.dice?.[die] : undefined} wait={moveWait} onPick={(t) => void move(t)} />
          {bursts.map((b) => (
            <span key={b.key} className="ld-burst" style={{ '--x': b.x, '--y': b.y } as CSSProperties} aria-hidden>
              <i>💥</i>
              <b>Kill!</b>
            </span>
          ))}
        </div>
      </div>

      <div className="ld-row ld-row-bottom">
        {seatChip(3)}
        <div className="ld-mid ld-dock-slot">
          {two ? (
            <TwoDiceDock
              two={two}
              seq={ld.rollSeq}
              skin={diceSkin}
              canRoll={canRoll}
              rolled={playing && ld.rolled}
              picked={die !== null && (canPickDie(two) || two.used[0] || two.used[1]) ? die : null}
              canPick={canPick}
              onPickDie={(d) => setTapped({ seq: ld.rollSeq, die: d })}
              color={diceSeat?.color ?? null}
              gotiStyle={diceSeat ? gotiOf(diceSeat.color) : 'classic'}
              who={playing && diceSeat ? name(diceSeat.playerId) : null}
              mine={playing && diceSeat?.playerId === view.meId}
              watching={watching}
              hint={!playing ? undefined : choice ? 'Pick a goti' : ld.rolled ? (ld.movable.length > 0 ? 'Moving…' : 'No move') : myTurn ? undefined : 'Rolling…'}
              onRoll={() => void roll()}
            />
          ) : (
            <DiceDock
              value={ld.dice}
              seq={ld.rollSeq}
              skin={diceSkin}
              canRoll={canRoll}
              color={diceSeat?.color ?? null}
              gotiStyle={diceSeat ? gotiOf(diceSeat.color) : 'classic'}
              who={playing && diceSeat ? name(diceSeat.playerId) : null}
              mine={playing && diceSeat?.playerId === view.meId}
              watching={watching}
              hint={!playing ? undefined : myTurn ? (ld.rolled ? 'Pick a goti' : undefined) : ld.rolled ? 'Moving…' : 'Rolling…'}
              onRoll={() => void roll()}
            />
          )}
        </div>
        {seatChip(2)}
      </div>

      {mySeat && <YouAreBanner color={`var(--ld-${mySeat.color})`} name={colorName(mySeat.color)} icon={<Goti color={mySeat.color} style={gotiOf(mySeat.color)} id="you-are" />} playing={playing} />}
      {playing && ld.sixes > 0 && ld.turnId && <p className="ld-sixes">{two ? `🎲 Doubles in a row: ${ld.sixes} · three lose the turn` : `🎲 ${'6 '.repeat(ld.sixes).trim()} · three 6s lose the turn`}</p>}

      {results && !podiumDone && !view.stopped && <Podium view={view} ld={ld} styleOf={gotiOf} onDone={() => setPodiumDone(true)} />}
      {view.phase === 'over' && (podiumDone || view.stopped) && (
        <GameOver view={view} onLobby={actions.toLobby} onRematch={isHost ? actions.rematch : undefined} startLevel={startLevel.current} />
      )}
      {levelUp !== null && <LevelUp level={levelUp} from={startLevel.current} onClose={() => setLevelUp(null)} />}
      {target && view.players.find((p) => p.id === target) && (
        <SeatSheet player={view.players.find((p) => p.id === target)!} auth={auth} onThrow={(i) => void actions.throwAt(target, i)} onClose={() => setTarget(null)} />
      )}
      {panel === 'looks' && (
        <Backdrop onClose={() => setPanel(null)}>
          <LudoLookPicker level={me?.level ?? 1} compact host={isHost} />
          <button className="btn ghost block" onClick={() => setPanel(null)}>
            Done
          </button>
        </Backdrop>
      )}
      <LudoMenus view={view} actions={actions} panel={panel} setPanel={setPanel} sound={sound} onToggleSound={toggleSound} />
    </main>
  );
}
