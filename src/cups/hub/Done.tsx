// A finished cup: the champion ceremony (rays, shining trophy, ribbon, rising 2-1-3 podium, a toran for the kalash, confetti once),
// or the ended view (grey trophy, why); my result, cup numbers, brag / new cup / join the new cup; the tabs stay below
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { cx } from '../../lib/cards';
import { fireworks } from '../../lib/celebrate';
import { confettiAt, reducedMotion } from '../../lib/motion';
import { formatCoins } from '../../lib/coins';
import { APP_NAME, CUPS, type CupView } from '../../types';
import { SideAvatars, sideLabel, teamOf } from '../bits';
import { ordinal, sideStatus } from '../engine';
import { entryOf } from '../entry/amounts';
import { JoinPay } from '../entry/JoinPay';
import { ENTRY_UI } from '../entry/text';
import { inviteOf } from '../invite';
import { cupLink, cupToast, sfx, useCupEntryMax } from '../kit';
import { primeCup } from '../live';
import { openCup } from '../nav';
import { MyPrize, PodiumCoins } from '../prize/PrizePot';
import { Trophy } from '../Trophy';
import { cupArt, tierCupText } from '../trophyArt';
import { devOpen } from './dev';
import { WhatsAppGlyph } from './InviteFriends';
import { MatchSheet } from './MatchSheet';
import { HubTabs } from './Tabs';
import { markSeen, wasSeen, whatsappHref, type HubViewProps } from './util';

const MEDAL = ['🥇', '🥈', '🥉'];

/** a marigold garland with mango leaves across the top (kalash cups) */
function Toran() {
  const at = (t: number) => ({ x: 300 * t, y: 4 * (1 - t) ** 2 + 2 * (1 - t) * t * 34 + 4 * t * t });
  return (
    <svg className="cup-toran" viewBox="0 0 300 44" preserveAspectRatio="none" aria-hidden>
      <path d="M0 4Q150 34 300 4" fill="none" stroke="#c9302c" strokeWidth="1.6" />
      {Array.from({ length: 10 }, (_, i) => {
        const p = at((i + 0.5) / 10);
        return <path key={`l${i}`} d={`M${p.x} ${p.y}q-4 9 0 16q4-7 0-16z`} fill={i % 2 ? '#2f9e44' : '#51cf66'} />;
      })}
      {Array.from({ length: 11 }, (_, i) => {
        const p = at(i / 10);
        return (
          <g key={`f${i}`} transform={`translate(${p.x} ${p.y})`}>
            <circle r="6.2" fill={i % 2 ? '#ff8f1f' : '#ffb21a'} />
            <circle r="3.6" fill={i % 2 ? '#ffb21a' : '#ff8f1f'} />
            <circle r="1.4" fill="#c2410c" />
          </g>
        );
      })}
    </svg>
  );
}

/** "12 min", "3 hours", "2 days" */
function spanText(ms: number): string {
  const m = Math.max(1, Math.round(ms / 60_000));
  if (m < 60) return `${m} min`;
  const h = Math.round(m / 60);
  if (h < 24) return h === 1 ? '1 hour' : `${h} hours`;
  const d = Math.round(h / 24);
  return d === 1 ? '1 day' : `${d} days`;
}

/** 2-1-3 blocks rising, each with its faces and names (ties share a block) */
function Podium({ cup }: { cup: CupView }) {
  const order = [1, 0, 2].filter((i) => cup.podium[i]?.length);
  return (
    <ol className="cup-podium">
      {order.map((i) => (
        <li key={i} className={`cup-podium-step p${i + 1}`} style={{ '--d': `${[0.5, 0.2, 0.8][i]}s` } as CSSProperties}>
          <span className="cup-podium-who">
            {cup.podium[i].slice(0, 2).map((s) => (
              <span key={s} className="cup-podium-side">
                <SideAvatars cup={cup} side={s} size={i === 0 ? 'md' : 'sm'} />
                <b data-no-translate>{sideLabel(cup, s)}</b>
              </span>
            ))}
            <PodiumCoins cup={cup} place={cup.podium.slice(0, i).reduce((n, g) => n + g.length, 1)} />
          </span>
          <span className="cup-podium-block" aria-label={`${MEDAL[i]} ${i + 1}`}>
            {i + 1}
          </span>
        </li>
      ))}
    </ol>
  );
}

/** the champion moment; confetti and fireworks once per phone */
function Ceremony({ cup, mine }: Pick<HubViewProps, 'cup' | 'mine'>) {
  const trophy = useRef<HTMLDivElement>(null);
  const champ = cup.championId!;
  const team = teamOf(cup, champ);
  const won = mine.side === champ;
  useEffect(() => {
    const key = `cer:${cup.id}`;
    if (wasSeen(key)) return;
    markSeen(key);
    if (won) sfx.win();
    if (reducedMotion()) return;
    const t = window.setTimeout(() => {
      confettiAt(trophy.current, { count: 70, spread: 1.4 });
      fireworks(3);
    }, 650);
    return () => window.clearTimeout(t);
  }, [cup.id, won]);
  const art = cupArt(cup);
  return (
    <section className={cx('cup-cer', `look-${cup.settings.trophy}`, won && 'is-mine')}>
      <span className="cup-cer-rays" aria-hidden />
      {cup.settings.trophy === 'kalash' && <Toran />}
      <div className="cup-cer-top">
        <div className="cup-cer-trophy" ref={trophy}>
          <Trophy {...art} size={120} glow shine title={cup.settings.name} />
        </div>
        <span className={cx('cup-cer-named', `tier-${art.tier}`)}>{tierCupText(art, cup.settings.teams)}</span>
        <span className="cup-ribbon">
          <b>{won ? 'You won!' : 'Champion'}</b>
        </span>
        <div className="cup-cer-champ">
          <SideAvatars cup={cup} side={champ} size="md" />
          <b data-no-translate style={team ? { color: team.color } : undefined}>
            {team ? `${team.emoji} ${team.name}` : sideLabel(cup, champ)}
          </b>
        </div>
      </div>
      <Podium cup={cup} />
    </section>
  );
}

const ENDED_WHY: Record<string, string> = {
  host: 'The host ended it',
  idle: 'Nobody played for 5 days',
  lobby: 'It never started',
};

/** no champion: a grey trophy and why it ended */
function Ended({ cup }: { cup: CupView }) {
  return (
    <section className="cup-cer is-ended">
      <div className="cup-cer-trophy">
        <Trophy {...cupArt(cup)} size={110} className="is-grey" />
      </div>
      <span className="cup-ribbon is-grey">
        <b>Cup ended</b>
      </span>
      <p className="cup-cer-why">{cup.settings.format === 'open' && cup.status === 'done' ? `Nobody won: it takes 2 players with ${CUPS.openMin} games each` : (ENDED_WHY[cup.endedWhy ?? ''] ?? 'It ended early')}</p>
      <p className="cup-cer-sub">No champion this time. The results stay.</p>
    </section>
  );
}

/** my result, the cup's numbers, and the one button for me (new cup / join the new cup / brag) */
function DoneBar({ cup, mine, source, onCopy }: Pick<HubViewProps, 'cup' | 'mine' | 'source'> & { onCopy: () => void }) {
  const [busy, setBusy] = useState(false);
  const [asking, setAsking] = useState(() => devOpen('pay'));
  const open = cup.settings.format === 'open';
  const real = cup.matches.filter((m) => m.status === 'done' && m.slots.length > 1 && m.result?.how !== 'bye');
  // an open cup sends its latest games only: its last game's number says how many there were
  const games = open ? Math.max(0, ...cup.matches.map((m) => m.no)) : real.reduce((n, m) => n + m.games.length, 0);
  const span = (cup.endedAt ?? cup.now) - (cup.startedAt ?? cup.createdAt);
  const place = mine.side && cup.sides.includes(mine.side) ? sideStatus(cup, mine.side).place : null;
  const champ = cup.championId;
  const won = !!champ && mine.side === champ;
  const line = won ? 'You won the cup! 🏆' : place ? `You came ${ordinal(place)}${place <= 3 ? ` ${MEDAL[place - 1]}` : ''}` : mine.member ? 'Thanks for playing' : 'You watched this cup';
  const prize = cup.prizes?.find((p) => p.id === mine.id);
  const coins = (prize && (prize.state === 'paid' || prize.state === 'due') ? prize.coins : 0) + (prize?.pot ?? 0);
  const brag = won ? (coins ? `I won ${cup.settings.name} 🏆 and ${formatCoins(coins)} coins on ${APP_NAME}!` : `I won ${cup.settings.name} 🏆 on ${APP_NAME}!`) : champ ? `${sideLabel(cup, champ)} won ${cup.settings.name} 🏆 on ${APP_NAME}` : null;
  // the host pays the new cup's entry too: the same one, or the most the admin allows by now
  const price = Math.min(entryOf(cup.settings), useCupEntryMax());
  const again = async () => {
    // an open cup needs new times: the wizard asks for them
    if (open) return onCopy();
    setBusy(true);
    try {
      const next = await source.again(cup.id, price);
      primeCup(source, next);
      openCup(next.code);
    } catch (err) {
      cupToast(err instanceof Error ? err.message : 'Could not make the new cup');
      setBusy(false);
    }
  };
  const joinNext = async (code: string) => {
    // with an entry its page asks first
    if (entryOf(cup.settings)) return openCup(code, { join: true });
    setBusy(true);
    try {
      primeCup(source, await source.join(code));
    } catch {
      // full or started: its page says so
    }
    openCup(code);
  };
  return (
    <section className={cx('cup-donebar', won && 'is-mine')}>
      <div className="cup-donebar-top">
        <b className="cup-donebar-line">{line}</b>
        <ul className="cup-donebar-stats">
          {open ? (
            <li>
              <b>{cup.sides.length}</b> players
            </li>
          ) : (
            <li>
              <b>{real.length}</b> {real.length === 1 ? 'match' : 'matches'}
            </li>
          )}
          <li>
            <b>{games}</b> {games === 1 ? 'game' : 'games'}
          </li>
          <li>{spanText(span)}</li>
        </ul>
      </div>
      <div className="cup-donebar-acts">
        {mine.host ? (
          cup.nextCode ? (
            <button type="button" className="btn primary shine" onClick={() => openCup(cup.nextCode!)}>
              🏆 Open the new cup
            </button>
          ) : (
            <button type="button" className="btn primary shine" disabled={busy} onClick={() => (price && !open ? setAsking(true) : void again())}>
              {busy ? 'Making it…' : price && !open ? ENTRY_UI.again(price) : champ ? '🏆 New cup, same rules' : '🔁 Play again'}
            </button>
          )
        ) : (
          cup.nextCode &&
          mine.member && (
            <button type="button" className="btn primary shine" disabled={busy} onClick={() => void joinNext(cup.nextCode!)}>
              🏆 Join the new cup
            </button>
          )
        )}
        {brag && (
          <a className={cx('cup-act is-wa', won && 'is-big')} href={whatsappHref(brag, cupLink(inviteOf(cup, cup.now)))} target="_blank" rel="noopener noreferrer">
            <WhatsAppGlyph />
            {won ? 'Tell everyone' : 'Share'}
          </a>
        )}
      </div>
      {asking && mine.host && !cup.nextCode && price > 0 && <JoinPay name={cup.settings.name} price={price} again onPay={again} onClose={() => setAsking(false)} />}
    </section>
  );
}

export function Done(props: HubViewProps & { onCopy: () => void }) {
  const { cup, mine, source } = props;
  const [open, setOpen] = useState<string | null>(null);
  const sheet = open ? (cup.matches.find((m) => m.id === open) ?? null) : null;
  return (
    <>
      <div className="cups-pane cup-hub-left">{cup.championId ? <Ceremony cup={cup} mine={mine} /> : <Ended cup={cup} />}</div>
      <div className="cups-pane cup-hub-right">
        <MyPrize cup={cup} meId={mine.id} />
        <DoneBar cup={cup} mine={mine} source={source} onCopy={props.onCopy} />
        <HubTabs cup={cup} mine={mine} source={source} onOpen={setOpen} />
      </div>
      {sheet && <MatchSheet cup={cup} m={sheet} mine={mine} source={source} onClose={() => setOpen(null)} />}
    </>
  );
}
