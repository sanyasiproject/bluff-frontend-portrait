// The table logic both apps share: my turn, the picked thread and what would fall, the status line, the log, banners and sounds
import { useEffect, useMemo, useRef, useState } from 'react';
import type { JhoomarMoveInput, JhoomarView, RoomView } from '../../types';
import { myBeadColour, previewLine, snipPreview } from './logic';

export interface JhoomarHooks {
  view: RoomView;
  jv: JhoomarView;
  /** 'You' for me */
  name: (id: string | null | undefined) => string;
  /** a second tap on the picked thread snips it */
  again: boolean;
  send: (move: JhoomarMoveInput) => Promise<boolean>;
  banner: (text: string, sub: string | undefined, tone: 'good' | 'red' | 'gold' | 'info') => void;
  toast: (text: string) => void;
  sounds: { snip(): void; fall(count: number): void; gold(): void };
}

const snipsLine = (k: number) => `${k} snip${k === 1 ? '' : 's'} left: tap a glowing thread`;
const beadsWord = (k: number) => `${k} bead${k === 1 ? '' : 's'}`;

export function useJhoomar({ view, jv, name, again, send, banner, toast, sounds }: JhoomarHooks) {
  const meId = view.meId;
  const mySeat = jv.seats.indexOf(meId);
  const seated = mySeat >= 0 && view.players.some((p) => p.id === meId) && !jv.out.includes(meId);
  const lastcut = jv.duel === 'lastcut';
  // the bead colour I snip by and lose (2v2: my team's)
  const myColour = myBeadColour(jv, mySeat);
  const [busy, setBusy] = useState(false);
  const myTurn = view.phase === 'playing' && seated && !jv.over && jv.turnId === meId;
  const [sel, setSel] = useState<number | null>(null);
  const legalSet = useMemo(() => new Set(myTurn ? jv.legal : []), [myTurn, jv.legal.join(',')]);
  const pick = sel !== null && legalSet.has(sel) ? sel : null;
  const preview = useMemo(() => (pick === null ? null : snipPreview(jv.beads, jv.threads, myColour, pick, lastcut)), [pick, jv.moves, myColour]);
  const ghost = useMemo(() => new Set(preview?.fell ?? []), [preview]);
  const previewText = preview ? previewLine(preview, lastcut) : '';

  // a new turn starts with nothing picked
  useEffect(() => setSel(null), [jv.moves, jv.turnId]);

  // each snip: its sounds, a log line, a banner when it's about me
  const [log, setLog] = useState<{ key: number; text: string }[]>([]);
  const seen = useRef(jv.last?.seq ?? 0);
  useEffect(() => {
    const l = jv.last;
    if (!l || l.seq === seen.current) return;
    seen.current = l.seq;
    sounds.snip();
    if (l.fell.length) sounds.fall(l.fell.length);
    const who = name(l.playerId);
    const mine = l.playerId === meId;
    const fellGold = l.fell.some((i) => jv.beads[i]?.owner === -1);
    if (mine && fellGold && !lastcut) sounds.gold();
    let text = l.fell.length === 0 ? `${who} snipped: nothing fell` : `${who} snipped: ${beadsWord(l.fell.length)} fell`;
    if (!lastcut && l.gained > 0) text += `, +${l.gained}`;
    if (!lastcut && l.lost > 0) text += `, lost ${l.lost}`;
    setLog((old) => [{ key: l.seq, text }, ...old].slice(0, 3));
    const mineFell = l.fell.filter((i) => jv.beads[i]?.owner === myColour).length;
    // 2v2: my partner dropping our own beads is their loss, not a rival's raid
    const rival = !jv.teams || jv.seats.indexOf(l.playerId) % 2 !== mySeat % 2;
    if (mine && !lastcut && l.gained > 0) banner(`+${l.gained} to your basket`, l.lost > 0 ? `You lost ${beadsWord(l.lost)}` : undefined, 'gold');
    else if (!mine && rival && mySeat >= 0 && mineFell > 0 && !lastcut) banner(`${name(l.playerId)} dropped ${beadsWord(mineFell)} of yours`, `+${l.gained} to their basket`, 'red');
    if (l.auto && mine) toast("Time's up: a snip was made for you");
  }, [jv.last?.seq]);

  const snip = async (thread: number) => {
    if (busy || !legalSet.has(thread)) return;
    setBusy(true);
    const ok = await send({ type: 'snip', thread });
    setBusy(false);
    if (ok) setSel(null);
  };
  const tap = (thread: number) => {
    if (!myTurn) return;
    if (sel === thread) {
      if (again) void snip(thread);
      else setSel(null);
      return;
    }
    setSel(thread);
  };
  const snipSel = () => {
    if (pick !== null) void snip(pick);
  };

  let status = '';
  if (view.phase === 'playing' && !jv.over && jv.turnId) {
    if (myTurn) status = pick !== null ? previewText : lastcut ? 'Your cut: tap a glowing thread' : snipsLine(jv.snipsLeft?.[meId] ?? 0);
    else status = `${name(jv.turnId)} is choosing a thread`;
  }
  return { meId, mySeat, myColour, seated, myTurn, lastcut, busy, sel: pick, preview, previewText, ghost, legalSet, log, status, tap, snipSel };
}
