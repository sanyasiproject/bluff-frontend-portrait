import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { cx } from '../../lib/cards';
import { gameLookOf } from '../../lib/gameLooks';
import { useNow } from '../../lib/useNow';
import { sfx } from '../../lib/sounds';
import { useOnChange } from '../../components/tableParts';
import type { AnkStep, AnkView } from '../../types';
import type { PluggedTableProps } from '../registry';
import { PartyEnd, PartyStrip, PartyTopbar, usePartyTable, type PartyToast } from '../dots/party';
import { useOverHold } from '../../lib/overHold';
import { AnkChips, AnkPips, AnkSecs, AnkTimeBar } from './Parts';
import { AnkBuilder } from './Builder';
import { AnkRevealPanel } from './Reveal';
import { AnkPodium } from './Podium';
import '../../styles/ludo.css';
import '../../styles/pgames.css';
import '../../styles/ank.css';

// Ank Nishana table: chips on top, a slate with the target, the timer line and the number tiles; everyone plays at once

const COUNT_MS = 3000;

export function AnkTable(props: PluggedTableProps) {
  const av = props.view.plugged?.kind === 'ank' ? props.view.plugged.ank : null;
  if (!av) return <main className="screen center-screen">Wiping the slate…</main>;
  return <AnkInner {...props} av={av} />;
}

function AnkInner({ view, actions, bubbles, auth, av }: PluggedTableProps & { av: AnkView }) {
  const t = usePartyTable(view);
  const order = av.seats;
  const skew = useMemo(() => Date.now() - av.now, [av.now]);
  const now = useNow(200);
  const [sent, setSent] = useState(false);
  const [toast, setToast] = useState<PartyToast | null>(null);
  const seq = useRef(0);
  const say = (text: string, tone: PartyToast['tone']) => setToast({ key: ++seq.current, text, tone });
  useEffect(() => {
    if (!toast) return;
    const id = window.setTimeout(() => setToast(null), 1900);
    return () => window.clearTimeout(id);
  }, [toast]);
  // the last round's answers show before the podium
  const [finalSeen, setFinalSeen] = useState(false);
  // it stays at least through the end hold, even when skipped early
  const results = useOverHold(view);
  const finalReveal = av.phase === 'over' && !!av.reveal && (!finalSeen || !results) && !view.stopped;
  useEffect(() => {
    if (!finalReveal) return;
    const id = window.setTimeout(() => setFinalSeen(true), 12_000);
    return () => window.clearTimeout(id);
  }, [finalReveal]);

  const inPlay = t.playing && av.phase === 'play';
  const ends = (av.phase === 'countdown' ? av.startsAt : av.phase === 'reveal' ? (av.nextAt ?? av.endsAt) : av.endsAt) + skew;
  const left = Math.max(0, ends - now);
  const secs = Math.ceil(left / 1000);
  const total = av.phase === 'countdown' ? COUNT_MS : av.endsAt - av.startsAt;
  const live = inPlay && !t.watching && !av.mine && !sent && left > 0;
  // my tile design (only I see it)
  const tiles = gameLookOf(view.players, 'ank', view.meId).tiles;

  useOnChange(`${av.round}|${av.phase}`, () => setSent(false));
  useOnChange(av.phase, (p) => {
    if (p !== 'play') return;
    sfx.turn();
    if (navigator.userActivation?.hasBeenActive) navigator.vibrate?.(60);
  });
  useOnChange(inPlay && !av.mine && !t.watching ? secs : null, (s) => {
    if (s !== null && s <= 10 && s > 0) sfx.wordTick();
  });
  // someone else locked: a quiet line in the strip
  const lockedIds = order.filter((id) => av.locked[id]);
  const prevLocked = useRef<string[]>(lockedIds);
  useOnChange(lockedIds.join(','), (next) => {
    const fresh = next.split(',').filter((id) => id && id !== view.meId && !prevLocked.current.includes(id));
    prevLocked.current = next.split(',');
    if (!inPlay) return;
    if (fresh.length === 1) say(`🔒 ${t.name(fresh[0])} locked in`, '');
  });
  useOnChange(av.mine ? av.round : null, (r) => {
    if (r === null || !av.mine) return;
    sfx.gomokuStone();
    say(av.mine.diff === 0 ? '🎯 Locked: exact!' : '🔒 Locked', av.mine.diff === 0 ? 'gold' : 'good');
  });
  // a refused or lost lock frees the buttons again
  useEffect(() => {
    if (!sent) return;
    const id = window.setTimeout(() => setSent(false), 4000);
    return () => window.clearTimeout(id);
  }, [sent]);

  const lock = (steps: AnkStep[], answer: number) => {
    if (!live) return;
    setSent(true);
    navigator.vibrate?.(20);
    void t.act(async () => {
      const ok = await actions.gameMove({ kind: 'ank', move: { type: 'submit', round: av.round, steps, answer } });
      if (!ok) setSent(false);
    });
  };

  const inIds = order.filter((id) => view.players.some((p) => p.id === id));
  const waiting = inIds.filter((id) => !av.locked[id] && id !== view.meId);
  const status =
    av.phase === 'countdown'
      ? `Round ${av.round} of ${av.rounds} starts…`
      : av.phase === 'play'
        ? t.watching
          ? 'Everyone is working it out'
          : av.mine || sent
            ? waiting.length === 0
              ? 'Locked. Revealing…'
              : waiting.length === 1
                ? `Locked. Waiting for ${t.name(waiting[0])}`
                : `Locked. Waiting for ${waiting.length} players`
            : 'Get as close to the target as you can'
        : '';
  const lead = Math.max(0, ...Object.values(av.scores));
  const showReveal = (av.phase === 'reveal' || finalReveal) && !!av.reveal;

  return (
    <main className={cx('table ld-table pg-table an-table', live && 'an-live')}>
      <PartyTopbar t={t} view={view} actions={actions} chip={<>🧮<span>{` Ank Nishana · ${av.round}/${av.rounds}`}</span></>} />

      <AnkChips t={t} view={view} bubbles={bubbles} order={order} scores={av.scores} locked={av.phase === 'play' ? av.locked : {}} lead={lead} />

      <PartyStrip toast={toast} status={status} mine={live} live={live} />

      <section className={cx('an-slate', secs <= 10 && inPlay && !av.mine && !t.watching && 'hurry')} aria-label="Slate">
        {showReveal ? (
          <AnkRevealPanel
            r={av.reveal!}
            rounds={av.rounds}
            order={order}
            name={t.name}
            meId={view.meId}
            totals={av.scores}
            secsLeft={secs}
            onNext={finalReveal ? () => setFinalSeen(true) : undefined}
          />
        ) : av.phase === 'countdown' ? (
          <div className={cx('an-board an-count-board', tiles !== 'classic' && `tl-${tiles}`)}>
            <div className="an-count">
              <AnkPips round={av.round} rounds={av.rounds} />
              <p className="an-count-round">{`Round ${av.round} of ${av.rounds}`}</p>
              <b key={secs} className="an-count-num" data-no-translate>
                {Math.max(1, secs)}
              </b>
              <p className="an-count-hint">Same numbers for everyone. Get ready!</p>
            </div>
            <div className="an-tiles">
              {[0, 1, 2, 3, 4, 5].map((i) => (
                <span key={i} className="an-tile back" style={{ '--k': i } as CSSProperties} />
              ))}
            </div>
          </div>
        ) : av.phase === 'play' ? (
          <AnkBuilder
            key={av.round}
            nums={av.nums}
            target={av.target}
            live={live}
            busy={t.busy || sent}
            mine={av.mine}
            watching={t.watching}
            onLock={lock}
            onSay={say}
            look={tiles}
            head={
              <>
                <div className="an-head">
                  <span className="an-round">
                    <AnkPips round={av.round} rounds={av.rounds} />
                    <small>{`Round ${av.round}/${av.rounds}`}</small>
                  </span>
                  <div className="an-target">
                    <small>Target</small>
                    <b key={av.target} data-no-translate>
                      {av.target}
                    </b>
                  </div>
                  {av.mine || t.watching ? <span /> : <AnkSecs left={left} />}
                </div>
                <AnkTimeBar left={left} total={total} />
              </>
            }
          />
        ) : null}
      </section>

      <p className="ld-sixes pg-rules-line an-rules-line">🎯 Exact 10 · within 5: 7 · within 10: 5 · first exact +1</p>

      <PartyEnd t={t} view={view} actions={actions} auth={auth} podium={finalReveal ? null : <AnkPodium view={view} av={av} order={order} onDone={() => t.setPodiumDone(true)} />} />
    </main>
  );
}
