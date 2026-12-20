import type { CSSProperties } from 'react';
import { cx } from '../../lib/cards';
import { unlockAudio } from '../../lib/sounds';
import { YouAreBanner } from '../../components/PlayerColor';
import type { MirchiMoveInput, MirchiView } from '../../types';
import type { PluggedTableProps } from '../registry';
import { PartyEnd, PartySeat, PartyStrip, PartyTopbar, usePartyTable } from '../dots/party';
import { PartyPodium } from '../dots/PartyPodium';
import { MirchiControls, MirchiMine } from './Controls';
import { ChilliIcon, DiggerToken, Field } from './Field';
import { duoOf, plantable, seatColor, seatColorName } from './logic';
import { useMirchi } from './useMirchi';
import '../../styles/ludo.css';
import '../../styles/pgames.css';
import '../../styles/mirchi.css';

// Mirchi Maidan table (Upright): chips on top, the chilli field on a walnut frame, my diggers' orders and the lock under it

export function MirchiTable(props: PluggedTableProps) {
  const mv = props.view.plugged?.kind === 'mirchi' ? props.view.plugged.mirchi : null;
  if (!mv) return <main className="screen center-screen">Ploughing the field…</main>;
  return <MirchiInner {...props} mv={mv} />;
}

function MirchiInner({ view, actions, bubbles, auth, mv }: PluggedTableProps & { mv: MirchiView }) {
  const t = usePartyTable(view);
  const order = mv.seats;
  const meId = view.meId;
  const send = (move: MirchiMoveInput) => {
    unlockAudio();
    return actions.gameMove({ kind: 'mirchi', move });
  };
  const s = useMirchi(view, mv, send, (id) => t.name(id));
  // 2v2: diggers, burnt pods and chips take their team's colour
  const duo = duoOf(mv, meId);
  const colorOf = (seat: number) => duo.paint(order[seat], seatColor(seat));
  const colorById = (id: string) => colorOf(order.indexOf(id));
  const myColor = s.seat >= 0 ? colorOf(s.seat) : '#f6c453';
  const choosing = s.live && !s.locked;
  const allowed = choosing && mv.phase === 'plant' ? new Set(mv.open.flatMap((_, i) => (plantable(mv, i) ? [i] : []))) : null;
  const roundText = mv.phase === 'plant' ? 'Planting' : `Round ${mv.round} of ${mv.rounds}`;
  const ids = order.filter((id) => view.players.some((p) => p.id === id));
  const place = (id: string) => mv.places[id] ?? order.length;
  const ranking = [...order].sort((a, b) => place(a) - place(b) || order.indexOf(a) - order.indexOf(b));
  const sub = (id: string) => (mv.out.includes(id) ? '🚪 Left the game' : duo.on ? `${duo.mark(id)} own ${duo.own(id) ?? 0} points` : `🧺 ${mv.scores[id] ?? 0} points`);

  return (
    <main className={cx('table ld-table pg-table mz-utable', choosing && 'mz-my-turn')} style={{ '--turn-col': myColor } as CSSProperties}>
      <PartyTopbar t={t} view={view} actions={actions} chip={<>🌶️<span> Mirchi Maidan</span></>} />
      <div className={cx('pg-chips', duo.on && 'mz-duo')} data-n={ids.length}>
        {s.seat >= 0 && <YouAreBanner color={myColor} name={duo.chip(meId) ?? seatColorName(s.seat)} icon={<DiggerToken color={myColor} k={0} carry={0} size={18} />} playing={t.playing} />}
        {ids.map((id) => {
          const seat = order.indexOf(id);
          const out = mv.out.includes(id);
          const locked = mv.lock.locked.includes(id);
          return (
            <PartySeat
              key={id}
              t={t}
              view={view}
              bubbles={bubbles}
              id={id}
              color={colorOf(seat)}
              turn={false}
              extra={cx('pg-chip', id === meId && 'pg-me', out && 'mz-out')}
              name={duo.chip(id) ?? seatColorName(seat)}
              icon={<DiggerToken color={colorOf(seat)} k={0} carry={0} size={16} />}
              tag={
                <>
                  <b key={mv.scores[id]} className="pg-num bump">{mv.scores[id] ?? 0}</b>
                  {!mv.over && !out && <em className={cx('mz-tick', !locked && 'wait')}>{locked ? '✓' : '…'}</em>}
                  {duo.on && <small className="mz-own">{`${duo.mark(id)} own ${duo.own(id) ?? 0}`}</small>}
                </>
              }
            />
          );
        })}
      </div>
      <PartyStrip toast={s.toast} status={s.status} mine={choosing} live={choosing} />
      <div className="mz-ustage">
        <Field
          v={mv}
          colorOf={colorOf}
          mySeat={s.seated ? s.seat : -1}
          picks={s.picks}
          sel={s.live && mv.phase === 'play' ? s.sel : null}
          hot={s.hot}
          plantMode={s.plantMode}
          orders={s.seated && mv.phase === 'play' ? s.orders : undefined}
          fresh={s.fresh}
          allowed={allowed}
          onCell={s.live ? s.tapCell : undefined}
          label="Chilli field: home row at the bottom"
        />
      </div>
      <section className="mz-panel">
        <p className="mz-round">
          <ChilliIcon size={15} />
          <b>{roundText}</b>
          {s.seated && !mv.over && <MirchiMine v={mv} meId={meId} />}
        </p>
        {duo.banner && <p className="mz-teams">{duo.banner}</p>}
        <MirchiControls v={mv} s={s} color={myColor} />
        {s.log.length > 0 && (
          <ul className="mz-log">
            {s.log.slice(0, 2).map((l, i) => (
              <li key={`${i}-${l}`}>{l}</li>
            ))}
          </ul>
        )}
      </section>
      <PartyEnd
        t={t}
        view={view}
        actions={actions}
        auth={auth}
        anim={1200}
        podium={
          <PartyPodium
            view={view}
            ranking={ranking}
            colorOf={colorById}
            sub={sub}
            onDone={() => t.setPodiumDone(true)}
            recap={
              <>
                {duo.endLine && <p className="label mz-over-line mz-endteam">{`${duo.endLine} · ${duo.banner}`}</p>}
                <p className="label mz-over-line">{`🔥 ${mv.burnt.length} chillies burnt in ${mv.rounds} rounds`}</p>
              </>
            }
          />
        }
      />
    </main>
  );
}
