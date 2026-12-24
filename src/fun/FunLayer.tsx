// Over every screen of a room: sounds people play, big messages, and the chance to throw back. The same file in both apps.
import { useEffect, useRef, useState } from 'react';
import { BIG_MS, SOUNDS, gameInfo, type BigEvent, type RoomView, type SoundEvent } from '../types';
import { BigMessage } from './BigMessage';
import { centerOf, memberEl, mutedMember, onFunEvent, useFunRoom } from './kit';
import { playFunSound, warmFunSounds } from './sounds';
import { ThrowBack } from './ThrowBack';
import '../styles/fun-layer.css';

/** the sound's bubble stays this long */
const BUBBLE_MS = 2_000;

interface Bubble {
  key: number;
  emoji: string;
  sound: string;
  /** the middle of the sender's seat; null: no seat on this screen, so their name shows at the top */
  at: { x: number; y: number } | null;
  name: string;
}

/** a member's place on this screen: their own, or the seat they share; null when there's none in sight */
function spotOf(view: RoomView, id: string): Bubble['at'] {
  const seat = view.players.find((p) => p.partners?.includes(id))?.id;
  const at = centerOf(memberEl(id)) ?? (seat ? centerOf(memberEl(seat)) : null);
  return at && at.x > 0 && at.y > 0 && at.x < window.innerWidth && at.y < window.innerHeight ? at : null;
}

/** a small bubble at a seat (under it when the seat is at the very top), or a line at the top centre */
function SoundBubble({ b }: { b: Bubble }) {
  const spot = b.at && {
    left: Math.max(76, Math.min(window.innerWidth - 76, b.at.x)),
    top: b.at.y < 70 ? b.at.y + 34 : b.at.y - 34,
  };
  return (
    <div className={spot ? 'fun-snd' : 'fun-snd top'} style={spot ?? undefined} aria-hidden>
      <span className="fun-snd-emoji">{b.emoji}</span>
      {!spot && <b data-no-translate>{b.name}</b>}
      <span className="fun-snd-name">{b.sound}</span>
    </div>
  );
}

/** hears 'sound', 'big' and throws at me; App shows it once */
export function FunLayer() {
  const view = useFunRoom()?.view ?? null;
  const live = useRef(view);
  live.current = view;
  const inRoom = view !== null;
  // making sounds can hold the screen for a moment: never during a fast game
  const calm = view !== null && !(view.phase === 'playing' && gameInfo(view.config.game).realtime);
  const [bubble, setBubble] = useState<Bubble | null>(null);
  const [big, setBig] = useState<(BigEvent & { key: number }) | null>(null);

  useEffect(() => {
    if (!inRoom) return;
    let seq = 0;
    let bubbleOff = 0;
    let bigOff = 0;
    const offs = [
      onFunEvent<SoundEvent>('sound', (e) => {
        const v = live.current;
        const s = SOUNDS[e.index];
        if (!v || !s || mutedMember(v, e.from)) return;
        playFunSound(s.id);
        setBubble({ key: ++seq, emoji: s.emoji, sound: s.name, at: spotOf(v, e.from), name: e.name });
        window.clearTimeout(bubbleOff);
        bubbleOff = window.setTimeout(() => setBubble(null), BUBBLE_MS);
      }),
      onFunEvent<BigEvent>('big', (e) => {
        const v = live.current;
        if (!v || !e.text || mutedMember(v, e.from)) return;
        setBig({ ...e, key: ++seq });
        window.clearTimeout(bigOff);
        bigOff = window.setTimeout(() => setBig(null), BIG_MS);
      }),
    ];
    return () => {
      offs.forEach((off) => off());
      window.clearTimeout(bubbleOff);
      window.clearTimeout(bigOff);
      setBubble(null);
      setBig(null);
    };
  }, [inRoom]);

  useEffect(() => (calm ? warmFunSounds() : undefined), [calm]);

  return (
    <>
      {bubble && <SoundBubble key={bubble.key} b={bubble} />}
      <ThrowBack />
      {big && <BigMessage key={big.key} text={big.text} name={big.name} />}
    </>
  );
}
