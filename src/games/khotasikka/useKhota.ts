// Khota Sikka's table logic (byte-identical in both apps): what I may tap now, the coin looks, the balance to show, my moves and the status line
import { useEffect, useRef, useState } from 'react';
import type { KhotaSikkaMoveInput, KhotaSikkaView } from '../../types';
import type { CoinLook } from './Tray';
import { cycleLoad, dirWord, freeCoins, loadPans, loadWhy, NEXT_MARK, ownerOf, PAN_NAMES, panText, plus, resultWord, useLockLeft, type Load, type NoteMark } from './logic';

export interface KhotaNews {
  text: string;
  tone: 'good' | 'bad' | 'gold' | 'info';
}

interface Args {
  kv: KhotaSikkaView;
  meId: string;
  /** I hold a seat still in the game */
  seated: boolean;
  /** the room is playing */
  playing: boolean;
  name: (id: string | null | undefined) => string;
  colorOf: (id: string) => string;
  send: (move: KhotaSikkaMoveInput) => Promise<boolean>;
  /** something about me just happened */
  onNews: (n: KhotaNews) => void;
}

export function useKhota({ kv, meId, seated, playing, name, colorOf, send, onNews }: Args) {
  const [sel, setSel] = useState<number | null>(null);
  const [dir, setDir] = useState<1 | -1>(1);
  const [load, setLoad] = useState<Load>({});
  const [three, setThree] = useState(false);
  const [ask, setAsk] = useState<'heaviest' | 'middle'>('heaviest');
  const [notes, setNotes] = useState<Record<number, NoteMark>>({});
  const [noting, setNoting] = useState(false);
  const [busy, setBusy] = useState(false);
  const secs = useLockLeft(kv.lock);

  const live = playing && !kv.over && seated && !kv.out.includes(meId);
  const locked = kv.lock.locked.includes(meId);
  const forging = live && kv.phase === 'forge' && !locked;
  const claiming = live && kv.phase === 'claim' && !locked;
  const loading = live && kv.phase === 'weigh' && kv.turnId === meId;
  const canThree = (kv.scalesLeft[meId] ?? 0) > 0;
  const nPans = loading && three && canThree ? 3 : 2;
  const pans = loadPans(load, nPans);
  const why = loadWhy(pans);
  const caught = new Set(kv.caught.map((c) => c.coin));
  const myCoin = kv.myForgery?.coin ?? null;
  // 2v2: my partner and their forgery (partners see both fakes)
  const mateId = kv.teams?.find((t) => t.includes(meId))?.find((x) => x !== meId) ?? null;
  const mateF = mateId ? (kv.partnerForgery ?? null) : null;

  // a new step starts clean
  const step = `${kv.phase}|${kv.history.length}|${kv.turnId}`;
  const prev = useRef(step);
  useEffect(() => {
    if (prev.current === step) return;
    prev.current = step;
    setSel(null);
    setLoad({});
    setThree(false);
  }, [step]);
  // a new game: a clean notebook
  const deal = kv.myDealt.join();
  useEffect(() => setNotes({}), [deal]);

  // claims settled: tell me what happened to me
  const seenClaims = useRef(kv.history.length);
  useEffect(() => {
    if (!kv.lastClaims || seenClaims.current === kv.history.length) return;
    seenClaims.current = kv.history.length;
    const mine = kv.lastClaims.find((c) => c.by === meId);
    const lostMine = myCoin !== null && kv.lastClaims.some((c) => c.right && c.coin === myCoin);
    const lostMate = mateF !== null && kv.lastClaims.some((c) => c.right && c.coin === mateF.coin);
    if (mine?.right) onNews({ text: `You caught coin ${mine.coin}! ${plus(mine.points)}`, tone: 'gold' });
    else if (mine) onNews({ text: `Wrong about coin ${mine.coin}: ${plus(mine.points)}`, tone: 'bad' });
    else if (lostMine) onNews({ text: 'Your fake was caught', tone: 'bad' });
    else if (lostMate) onNews({ text: "Your partner's fake was caught", tone: 'bad' });
  }, [kv.lastClaims, kv.history.length]);

  const tap = (coin: number) => {
    if (noting) return setNotes((n) => ({ ...n, [coin]: NEXT_MARK[n[coin] ?? ''] }));
    if (forging) return setSel(sel === coin ? null : coin);
    if (claiming) return setSel(sel === coin ? null : coin);
    if (loading) setLoad(cycleLoad(load, coin, nPans));
  };

  const run = async (m: KhotaSikkaMoveInput) => {
    if (busy) return false;
    setBusy(true);
    const ok = await send(m);
    setBusy(false);
    return ok;
  };
  const lockForge = () => sel !== null && forging && run({ type: 'forge', coin: sel, dir });
  const lockClaim = () => sel !== null && claiming && run({ type: 'claim', coin: sel, dir });
  const pass = () => claiming && run({ type: 'pass' });
  const weigh = async () => {
    if (!loading || why) return;
    const ok = await run(nPans === 3 ? { type: 'scales', pans, ask } : { type: 'weigh', left: pans[0], right: pans[1] });
    if (ok) setLoad({});
  };
  const jugaad = () => (kv.myJugaad === 'ready' || kv.myJugaad === 'armed') && run({ type: 'jugaad', armed: kv.myJugaad === 'ready' });
  const pickThree = (on: boolean) => {
    setThree(on && canThree);
    setLoad({});
  };

  const looks: CoinLook[] = Array.from({ length: kv.coins }, (_, i) => {
    const coin = i + 1;
    const known = ownerOf(kv, coin);
    const dealt = kv.myDealt.includes(coin);
    const mine = coin === myCoin;
    const mate = mateF !== null && coin === mateF.coin;
    const pan = loading ? load[coin] : undefined;
    const off = noting ? !seated : forging ? !dealt : claiming ? caught.has(coin) || mine || mate : loading ? caught.has(coin) : true;
    const tag = known ? (known.dir > 0 ? '▲' : '▼') : pan !== undefined ? (nPans === 3 ? PAN_NAMES[pan] : pan === 0 ? 'L' : 'R') : mine && kv.myForgery ? `★${kv.myForgery.dir > 0 ? '▲' : '▼'}` : mate ? `☆${mateF.dir > 0 ? '▲' : '▼'}` : undefined;
    const bits = [`Coin ${coin}`];
    if (known) bits.push(known.owner === meId ? `your fake, ${dirWord(known.dir)}` : `${name(known.owner)}'s fake, ${dirWord(known.dir)}`);
    else if (mine) bits.push('your fake');
    else if (mate) bits.push(`${name(mateId)}'s fake, ${dirWord(mateF.dir)}`);
    else if (dealt) bits.push('dealt to you');
    if (pan !== undefined) bits.push(nPans === 3 ? `on pan ${PAN_NAMES[pan]}` : pan === 0 ? 'on the left pan' : 'on the right pan');
    return {
      coin,
      pan,
      fake: known ? { color: colorOf(known.owner), dir: known.dir, caught: caught.has(coin) } : undefined,
      dealt,
      mine,
      mate: mate && !known && mateId ? colorOf(mateId) : undefined,
      sel: (forging || claiming) && sel === coin,
      note: notes[coin] || undefined,
      tag,
      off,
      aria: bits.join(', '),
    };
  });

  // the balance: my loading pans, else the latest weighing
  const lastW = kv.history[kv.history.length - 1] ?? null;
  const balance = loading
    ? { pans, ask: nPans === 3 ? ask : ('tilt' as const), reading: null, result: null, label: why ?? 'Ready to weigh', swing: `load${kv.history.length}` }
    : lastW
      ? { pans: lastW.pans, ask: lastW.ask, reading: lastW.ask === 'tilt' ? lastW.reading : null, result: lastW.ask === 'tilt' ? null : lastW.result, label: resultWord(lastW), swing: kv.history.length }
      : { pans: [[], []], ask: 'tilt' as const, reading: null, result: null, label: 'Pans empty', swing: 0 };

  let status = '';
  if (!kv.over) {
    if (kv.phase === 'forge') status = !live ? 'Everyone is forging a coin' : locked ? (kv.myLock?.forge ? `Forged coin ${kv.myLock.forge.coin} ${dirWord(kv.myLock.forge.dir)} · waiting for the others` : 'Forged · waiting for the others') : 'Forge one of your coins: pick it, then heavy or light';
    else if (kv.phase === 'weigh') status = loading ? (nPans === 3 ? 'Your weighing: load all three pans, then weigh' : 'Your weighing: equal coins on each pan, then Weigh') : `${name(kv.turnId)} is loading the pans`;
    else if (kv.phase === 'claim') status = !live ? 'Claim window: everyone may name a fake' : locked ? (kv.myLock?.claim ? `Claim locked: coin ${kv.myLock.claim.coin} ${dirWord(kv.myLock.claim.dir)}` : 'You passed this time') : 'Claim window: name a fake or pass';
  }
  // the control line under the tray
  let line = '';
  if (forging) line = sel !== null ? `Forge coin ${sel} ${dirWord(dir)}` : 'Tap one of your ringed coins';
  else if (claiming) line = sel !== null ? `Claim coin ${sel} ${dirWord(dir)}` : 'Tap a coin you think is fake';
  else if (loading) line = pans.map((p, i) => `${nPans === 3 ? PAN_NAMES[i] : i === 0 ? 'L' : 'R'} ${p.length}`).join(' · ') + ' (4 a pan at most)';
  else if (lastW && !kv.over) line = `${name(lastW.by)}: ${resultWord(lastW)}`;
  const mineLine = kv.myForgery ? `Your fake: coin ${kv.myForgery.coin}, ${dirWord(kv.myForgery.dir)}${caught.has(kv.myForgery.coin) ? ' (caught)' : ''}` : kv.myDealt.length ? `Your coins: ${panText(kv.myDealt)}` : '';
  // 2v2: my partner's fake as they forged it, and their Jugaad (an armed or used one reads their coin the other way once)
  const jug = kv.partnerJugaad === 'armed' ? ' · 🪄 armed' : kv.partnerJugaad === 'used' ? ' · 🪄 used' : '';
  const mateLine = mateF && mateId ? `🤝 ${name(mateId)}'s fake: coin ${mateF.coin}, ${dirWord(mateF.dir)}${caught.has(mateF.coin) ? ' (caught)' : ''}${jug}` : '';
  const counts = { weighs: kv.weighsLeft[meId] ?? 0, scales: kv.scalesLeft[meId] ?? 0, free: freeCoins(kv).length };

  return {
    sel, dir, setDir, load, three: nPans === 3, pickThree, canThree, ask, setAsk, noting, setNoting, busy, secs,
    live, locked, forging, claiming, loading, why, looks, balance, status, line, mineLine, mateLine, mateCoin: mateF?.coin ?? null, counts,
    tap, lockForge, lockClaim, pass, weigh, clear: () => setLoad({}), jugaad,
  };
}

export type KhotaState = ReturnType<typeof useKhota>;
