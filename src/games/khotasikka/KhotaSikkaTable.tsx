import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { cx } from '../../lib/cards';
import { sfx, unlockAudio } from '../../lib/sounds';
import { useTurnEndsAt } from '../../components/TurnTimer';
import { YouAreBanner } from '../../components/PlayerColor';
import type { KhotaSikkaMoveInput, KhotaSikkaView } from '../../types';
import type { PluggedTableProps } from '../registry';
import { PartyEnd, PartySeat, PartyStrip, PartyTopbar, usePartyTable, type PartyToast } from '../dots/party';
import { PartyPodium } from '../dots/PartyPodium';
import { Balance } from './Balance';
import { DirRow, JugaadButton, LockClock, MainButtons, PanChoice } from './Controls';
import { dirWord, duoOf, plus, pts, seatColor, seatColorName } from './logic';
import { Notebook } from './Notebook';
import { Tray } from './Tray';
import { useKhota } from './useKhota';
import '../../styles/ludo.css';
import '../../styles/pgames.css';
import '../../styles/khotasikka-parts.css';
import '../../styles/khotasikka.css';

// Khota Sikka table: chips on top, the brass balance, the coin tray on felt, buttons, the weighing book

export function KhotaSikkaTable(props: PluggedTableProps) {
  const kv = props.view.plugged?.kind === 'khotasikka' ? props.view.plugged.khotasikka : null;
  if (!kv) return <main className="screen center-screen">Polishing the balance…</main>;
  return <KhotaInner {...props} kv={kv} />;
}

function KhotaInner({ view, actions, bubbles, auth, kv }: PluggedTableProps & { kv: KhotaSikkaView }) {
  const t = usePartyTable(view);
  const order = kv.seats;
  // 2v2: everything in a seat colour takes its team's colour
  const duo = duoOf(kv, view.meId);
  const colorOf = (id: string | null | undefined) => duo.paint(id, seatColor(order.indexOf(id ?? '')));
  const turnEndsAt = useTurnEndsAt(view);
  const meId = view.meId;
  const seated = !t.watching && order.includes(meId);
  const isOut = (id: string) => kv.out.includes(id);
  const [toast, setToast] = useState<PartyToast | null>(null);
  const seq = useRef(0);
  const say = (text: string, tone: PartyToast['tone']) => {
    seq.current++;
    setToast({ key: seq.current, text, tone });
  };
  useEffect(() => {
    if (!toast) return;
    const id = window.setTimeout(() => setToast(null), 2200);
    return () => window.clearTimeout(id);
  }, [toast]);

  const send = async (move: KhotaSikkaMoveInput) => {
    unlockAudio();
    return actions.gameMove({ kind: 'khotasikka', move });
  };
  const s = useKhota({
    kv,
    meId,
    seated,
    playing: t.playing,
    name: t.name,
    colorOf,
    send,
    onNews: (n) => {
      say(n.text, n.tone === 'info' ? '' : n.tone);
      if (n.tone === 'gold') sfx.truth();
      else if (n.tone === 'bad') sfx.caught();
    },
  });

  const myTurn = s.loading;
  useEffect(() => {
    if (myTurn) sfx.turn();
  }, [myTurn]);
  const seen = useRef(kv.history.length);
  useEffect(() => {
    if (kv.history.length === seen.current) return;
    seen.current = kv.history.length;
    sfx.play(1);
  }, [kv.history.length]);

  const ids = order.filter((id) => view.players.some((p) => p.id === id));
  const mySeat = order.indexOf(meId);
  const lockStep = (kv.phase === 'forge' || kv.phase === 'claim') && t.playing;
  const score = (id: string) => kv.scores[id] ?? 0;
  const place = (id: string) => kv.places[id] ?? 1 + order.filter((x) => score(x) > score(id)).length;
  const ranking = [...order].sort((a, b) => place(a) - place(b) || order.indexOf(a) - order.indexOf(b));
  const fakeOf = (id: string) => {
    const f = kv.forgeries?.[id];
    return f ? `coin ${f.coin} ${dirWord(f.dir)}${kv.caught.some((c) => c.owner === id) ? ' · caught' : ' · never caught'}` : '';
  };
  // 2v2: each player's own points (the team's are in the end line)
  const ownPts = (id: string) => (duo.on ? `${duo.mark(id)} own ${pts(duo.own(id) ?? 0)}` : pts(score(id)));
  const sub = (id: string) => (isOut(id) ? `👋 Left the game · ${ownPts(id)}` : duo.on ? ownPts(id) : `🪙 ${ownPts(id)}`);
  const status = t.watching && s.status ? `👀 Watching · ${s.status}` : s.status;
  const turnCol = kv.phase === 'weigh' && kv.turnId ? colorOf(kv.turnId) : mySeat >= 0 ? colorOf(meId) : '#f6c453';
  const cols = kv.coins === 12 ? 4 : 5;
  const nameOf = (id: string) => (id === meId ? 'You' : t.plainName(id));

  return (
    <main className={cx('table ld-table pg-table ks-utable', (myTurn || s.claiming || s.forging) && 'ks-my-turn')} style={{ '--turn-col': turnCol } as CSSProperties}>
      <PartyTopbar t={t} view={view} actions={actions} chip={<>⚖️<span> Khota Sikka</span></>} />
      <div className={cx('pg-chips ks-chips', duo.on && 'duo')} data-n={ids.length}>
        {mySeat >= 0 && seated && <YouAreBanner color={colorOf(meId)} name={duo.chip(meId) ?? seatColorName(mySeat)} icon={<i className="ks-cdot" style={{ '--pc': colorOf(meId) } as CSSProperties} />} playing={t.playing} />}
        {ids.map((id) => {
          const lockedNow = kv.lock.locked.includes(id);
          return (
            <PartySeat
              key={id}
              t={t}
              view={view}
              bubbles={bubbles}
              id={id}
              color={colorOf(id)}
              turn={t.playing && kv.phase === 'weigh' && kv.turnId === id}
              turnEndsAt={turnEndsAt}
              extra={cx('pg-chip', id === meId && 'pg-me', isOut(id) && 'ks-out')}
              name={duo.chip(id) ?? seatColorName(order.indexOf(id))}
              icon={<i className="ks-cdot" style={{ '--pc': colorOf(id) } as CSSProperties} />}
              tag={
                <>
                  <b key={score(id)} className="pg-num bump">{plus(score(id))}</b>
                  {duo.on && <small className="ks-own">{`${duo.mark(id)} own ${duo.own(id) ?? 0}`}</small>}
                  {lockStep && !isOut(id) && <i className={cx('ks-tick', lockedNow && 'on')} aria-label={lockedNow ? 'Locked' : 'Choosing'}>{lockedNow ? '✓' : '…'}</i>}
                  {kv.caught.some((c) => c.owner === id) && <i className="ks-tick caught" aria-label="Fake caught">🚨</i>}
                </>
              }
            />
          );
        })}
      </div>
      <PartyStrip toast={toast} status={status} mine={myTurn || s.claiming || s.forging} live={myTurn || s.claiming || s.forging} />
      <div className="ks-ustage">
        <div className="ks-utop">
          {duo.banner && <span className="ks-teams">{duo.banner}</span>}
          <LockClock s={s} kv={kv} />
          <JugaadButton s={s} kv={kv} />
        </div>
        <Balance {...s.balance} mine={kv.myForgery?.coin ?? null} mate={s.mateCoin} />
        <Tray looks={s.looks} cols={cols} onTap={s.tap} label={s.noting ? 'Coins: tap to mark your notes' : 'Coins'} />
        <DirRow s={s} mine={s.mineLine} />
        <PanChoice s={s} />
        <MainButtons s={s} />
        <Notebook history={kv.history} lastClaims={kv.lastClaims} nameOf={nameOf} colorOf={colorOf} max={3} />
      </div>
      <PartyEnd
        t={t}
        view={view}
        actions={actions}
        auth={auth}
        anim={1400}
        podium={
          <PartyPodium
            view={view}
            ranking={ranking}
            colorOf={(id) => colorOf(id)}
            sub={sub}
            onDone={() => t.setPodiumDone(true)}
            recap={
              <div className="ks-recap">
                {duo.endLine && <p className="label ks-endteam">{`${duo.endLine} · ${duo.banner}`}</p>}
                <p className="label">{`⚖️ ${kv.history.length} weighings · 🚨 ${kv.caught.length} of ${kv.seats.length} fakes caught`}</p>
                {order.map((id) => (
                  <p key={id} className="ks-endfake" style={{ '--pc': colorOf(id) } as CSSProperties}>
                    <i className="ks-cdot" aria-hidden />
                    <b data-no-translate={id === meId ? undefined : true}>{nameOf(id)}</b>
                    <small>{fakeOf(id)}</small>
                  </p>
                ))}
              </div>
            }
          />
        }
      />
    </main>
  );
}
