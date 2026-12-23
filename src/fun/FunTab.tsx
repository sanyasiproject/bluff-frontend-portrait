// The Fun side of the chat tray: a big message, the sound buttons, one emoji at everyone. The same file in both apps.
import { useEffect, useRef, useState, useSyncExternalStore, type RefObject } from 'react';
import { TalkCoins } from '../coins/PriceTag';
import { useMyCoins } from '../coins/wallet';
import { cx } from '../lib/cards';
import { loadPref, savePref } from '../lib/storage';
import { BIG_MAX, COIN_TEXT, SOUNDS, THROWS, extraPrice, gameInfo, type PublicSettings, type RoomView } from '../types';
import { funSelfId, talkOn, useFunRoom, useFunSettings, watcherMuted } from './kit';
import { ASK_MS, PayButton, SAME_TAP_MS } from './PayButton';
import { extraCost, type ExtraCost } from './prices';
import { playFunSound } from './sounds';
import { FUN_UI, PAY_UI, c } from './text';
import '../styles/fun.css';

export type TrayTab = 'chat' | 'fun';

/** what the Fun side has for me in this room now: on sale, its chat switch on, and I may talk */
function funParts(view: RoomView | undefined, s: PublicSettings | null): { big: boolean; sound: boolean; throwAll: boolean } {
  if (!view || watcherMuted(view)) return { big: false, sound: false, throwAll: false };
  const quick = talkOn(s, 'quick');
  // cup matches, stakes, ranked Bluff and rated chess, and a fast game while it runs: no words over the board
  const rated = view.phase === 'playing' && view.plugged?.kind === 'chess' && view.plugged.chess.rated;
  const counts = !!view.cupMatch || view.config.stake > 0 || (view.config.ranked && (view.config.game ?? 'bluff') === 'bluff') || rated;
  const fast = view.phase === 'playing' && !!gameInfo(view.config.game).realtime;
  return {
    big: talkOn(s, 'room') && !counts && !fast && extraPrice(s?.coins, 'big') > 0,
    sound: quick && extraPrice(s?.coins, 'sound') > 0,
    throwAll: quick && extraPrice(s?.coins, 'throwAll') > 0,
  };
}

/** there is something for me on the Fun side: on sale here, chat switched on, and I may talk */
export function useFunOn(view: RoomView | undefined): boolean {
  const online = useFunRoom() !== null;
  const parts = funParts(view, useFunSettings());
  return online && (parts.big || parts.sound || parts.throwAll);
}

/** everyone with a seat except me, bots and seat partners too: the server's count for throwing at everyone */
export function peopleToHit(view: RoomView): number {
  const mates = view.mates ?? [];
  const ids = new Set(mates.map((m) => m.id));
  for (const p of view.players) {
    const others = p.partners ?? [];
    others.forEach((id) => ids.add(id));
    // a shared seat whose owner left keeps their id, but has only the partners' names
    const ownerLeft = others.length > 0 && p.name === others.map((id) => mates.find((m) => m.id === id)?.name).join(' & ');
    if (!ownerLeft) ids.add(p.id);
  }
  ids.delete(funSelfId(view));
  return ids.size;
}

// this phone has opened the Fun side once: no NEW mark any more
const SEEN = 'funSeen';
let seen = loadPref(SEEN) === '1';
const subs = new Set<() => void>();
function markFunSeen(): void {
  if (seen) return;
  seen = true;
  savePref(SEEN, '1');
  subs.forEach((fn) => fn());
}
const subscribe = (fn: () => void) => {
  subs.add(fn);
  return () => void subs.delete(fn);
};
const snapshot = () => seen;

/** the Fun side was opened on this phone before; until then it and the chat button carry a mark */
export const useFunSeen = (): boolean => useSyncExternalStore(subscribe, snapshot, snapshot);

/** Chat | Fun, at the top of the tray */
export function TrayTabs({ tab, onTab }: { tab: TrayTab; onTab: (tab: TrayTab) => void }) {
  const old = useFunSeen();
  return (
    <div className="fun-tabs" role="tablist">
      {(['chat', 'fun'] as const).map((t) => (
        <button key={t} type="button" role="tab" aria-selected={t === tab} className={cx('fun-tab-btn', t === tab && 'on')} onClick={() => onTab(t)}>
          <span>{FUN_UI[t]}</span>
          {t === 'fun' && !old && <i className="fun-new">{FUN_UI.isNew}</i>}
        </button>
      ))}
    </div>
  );
}

/** one question at a time: the first tap on a button asks, the second tap on the same one answers true. price: a new one must be agreed to afresh */
function useAsk(price: number): { asked: number | null; tap: (i: number, when: number) => boolean; clear: () => void; box: RefObject<HTMLElement> } {
  const [asked, setAsked] = useState<number | null>(null);
  const at = useRef(0);
  const box = useRef<HTMLElement>(null);
  useEffect(() => {
    if (asked === null) return;
    // on a low screen the question may be below the edge
    box.current?.scrollIntoView({ block: 'nearest' });
    const t = window.setTimeout(() => setAsked(null), ASK_MS);
    return () => window.clearTimeout(t);
  }, [asked]);
  useEffect(() => setAsked(null), [price]);
  const tap = (i: number, when: number) => {
    if (asked === i) return when - at.current >= SAME_TAP_MS;
    at.current = when;
    setAsked(i);
    return false;
  };
  return { asked, tap, clear: () => setAsked(null), box };
}

/** a block's title, with why I can't buy it */
function Head({ line, cost, note }: { line: string; cost?: ExtraCost; note?: string }) {
  const why = cost?.login ? PAY_UI.login : cost?.short ? PAY_UI.short(cost.price) : null;
  return (
    <div className="fun-head">
      <b>{line}</b>
      {why ? <small className="warn">{why}</small> : note && <small>{note}</small>}
    </div>
  );
}

/** onDone closes the tray */
export function FunTab({ view, onDone }: { view: RoomView; onDone: () => void }) {
  const actions = useFunRoom()?.actions;
  const s = useFunSettings();
  const coins = useMyCoins();
  const parts = funParts(view, s);
  const people = peopleToHit(view);
  const bigCost = extraCost(s, 'big', coins);
  const soundCost = extraCost(s, 'sound', coins);
  const throwCost = extraCost(s, 'throwAll', coins, people);
  const [text, setText] = useState('');
  // one thing is paid at a time; the others wait
  const [busy, setBusy] = useState(false);
  const sound = useAsk(soundCost.price);
  const thrown = useAsk(throwCost.price);
  const gone = useRef(false);
  useEffect(() => {
    gone.current = false;
    markFunSeen();
    return () => void (gone.current = true);
  }, []);
  if (!actions) return null;

  const pay = async (go: () => Promise<unknown>) => {
    if (busy) return;
    setBusy(true);
    const done = await go();
    if (gone.current) return;
    setBusy(false);
    // refused: the reason is on screen and the tray stays
    if (done) onDone();
  };

  const tapSound = (i: number, when: number) => {
    thrown.clear();
    if (sound.asked !== i) playFunSound(SOUNDS[i].id, { quiet: true });
    if (!sound.tap(i, when)) return;
    sound.clear();
    void pay(() => actions.sound(i, soundCost.price));
  };
  const tapThrow = (i: number, when: number) => {
    sound.clear();
    if (!thrown.tap(i, when)) return;
    thrown.clear();
    void pay(() => actions.throwAll(i, throwCost.price));
  };

  const cant = (cost: ExtraCost) => cost.login || cost.short;
  const costs = [...(parts.big ? [bigCost] : []), ...(parts.sound ? [soundCost] : []), ...(parts.throwAll ? [throwCost] : [])];
  return (
    <>
      {coins === null ? <p className="cn-have warn">{FUN_UI.login}</p> : <TalkCoins coins={coins} costs={costs} />}
      <div className="fun-tab" role="tabpanel" aria-label={FUN_UI.fun}>
        {parts.big && (
          <section className="fun-block">
            <Head line={FUN_UI.bigHead} note={FUN_UI.bigNote} />
            <div className={cx('fun-type', cant(bigCost) && 'fun-off')}>
              <input
                className="input"
                value={text}
                placeholder={FUN_UI.bigHint}
                aria-label={FUN_UI.bigHint}
                enterKeyHint="done"
                disabled={busy || cant(bigCost)}
                onChange={(e) => setText([...e.target.value].slice(0, BIG_MAX).join(''))}
                // Enter only puts the keyboard away: paying takes the button's two taps
                onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()}
              />
              <small className="fun-count" aria-hidden>{`${[...text].length}/${BIG_MAX}`}</small>
            </div>
            <PayButton cost={bigCost} disabled={busy || !text.trim()} onPay={(price) => pay(() => actions.big(text.trim(), price))}>
              {FUN_UI.bigSend}
            </PayButton>
          </section>
        )}
        {parts.sound && (
          <section ref={sound.box} className="fun-block">
            <Head line={FUN_UI.soundHead(soundCost.price)} cost={soundCost} note={FUN_UI.soundNote} />
            <div className={cx('fun-sounds', cant(soundCost) && 'fun-off')}>
              {SOUNDS.map((x, i) => (
                <button key={x.id} type="button" className={cx('fun-sound', sound.asked === i && 'ask')} aria-live="polite" disabled={busy || cant(soundCost)} onClick={(e) => tapSound(i, e.timeStamp)}>
                  <span className="fun-sound-pic" aria-hidden>
                    {x.emoji}
                  </span>
                  {sound.asked === i ? <b>{FUN_UI.again}</b> : <span>{x.name}</span>}
                  {sound.asked === i && <b data-no-translate>{c(soundCost.price)}</b>}
                </button>
              ))}
            </div>
          </section>
        )}
        {parts.throwAll && people === 0 && (
          <section className="fun-block">
            <Head line={FUN_UI.throwNone} />
            <p className="fun-none">{COIN_TEXT.throwNobody}</p>
          </section>
        )}
        {parts.throwAll && people > 0 && (
          <section className="fun-block">
            <Head line={FUN_UI.throwHead(people, throwCost.price)} cost={throwCost} />
            <div className={cx('fun-throws', cant(throwCost) && 'fun-off')}>
              {THROWS.map((emoji, i) => (
                <button key={emoji} type="button" className={cx('fun-throw', thrown.asked === i && 'ask')} aria-label={`Throw ${emoji}`} aria-pressed={thrown.asked === i} disabled={busy || cant(throwCost)} onClick={(e) => tapThrow(i, e.timeStamp)}>
                  {emoji}
                </button>
              ))}
            </div>
            {!cant(throwCost) && (
              <p className={cx('fun-say', thrown.asked !== null && 'ask')} role="status">
                {thrown.asked === null ? FUN_UI.throwNote : FUN_UI.throwAgain(THROWS[thrown.asked], throwCost.price)}
              </p>
            )}
          </section>
        )}
      </div>
    </>
  );
}
