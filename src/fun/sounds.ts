// Plays the sound buttons' sounds. sfx/ makes them in code; each is made once, then kept, so a tap plays it at once. The same file in both apps.
import { isSoundOn } from '../lib/speech';
import { SOUNDS, type SoundId } from '../types';
import type { Sfx } from './sfx/kit';

type AudioCtor = typeof AudioContext;
const Ctor: AudioCtor | undefined =
  window.AudioContext ?? (window as unknown as { webkitAudioContext?: AudioCtor }).webkitAudioContext;

let ctx: AudioContext | null = null;
let out: AudioNode | null = null;

/** phones only allow sound after a tap; this context starts (or resumes) on any tap, like throwSounds.ts */
function unlock(): void {
  if (!Ctor) return;
  ctx ??= new Ctor();
  if (ctx.state !== 'running') void ctx.resume().catch(() => undefined);
}
window.addEventListener('pointerdown', unlock, { capture: true, passive: true });

function audio(): AudioContext | null {
  if (!isSoundOn() || ctx?.state !== 'running') return null;
  if (!out) {
    // the same gentle limiter as the throws, so no sound is louder than the rest of the game
    const limit = ctx.createDynamicsCompressor();
    limit.threshold.value = -12;
    limit.knee.value = 8;
    limit.ratio.value = 8;
    limit.attack.value = 0.002;
    limit.release.value = 0.2;
    limit.connect(ctx.destination);
    out = limit;
  }
  return ctx;
}

const RATE = 44_100;
/** the echo after the last note (seconds) */
const TAIL = 0.25;
/** a sound that is ready only this long after its tap is not played any more (ms) */
const LATE_MS = 3_000;
/** the one about to buy a sound hears this much of it (seconds) */
const TASTE = 1.3;

type All = Partial<Record<SoundId, Sfx>>;
let loading: Promise<All> | null = null;
/** the sounds' code; asked for again after a lost connection */
function load(): Promise<All> {
  loading ??= import('./sfx').then(
    (m) => m.SFX,
    (e) => {
      loading = null;
      throw e;
    },
  );
  return loading;
}

const made = new Map<SoundId, Promise<AudioBuffer>>();
/** the finished sound, made quicker than it plays */
function make(id: SoundId): Promise<AudioBuffer> {
  let p = made.get(id);
  if (!p) {
    p = load().then((all) => {
      const s = all[id];
      if (!s) throw new Error(`no sound ${id}`);
      const c = new OfflineAudioContext(2, Math.ceil(RATE * (s.dur + TAIL)), RATE);
      s.play(c, c.destination, 0.02);
      return c.startRendering();
    });
    made.set(id, p);
    p.catch(() => made.delete(id));
  }
  return p;
}

/** makes the sounds one by one while the phone has nothing else to do; stopped by the function it returns */
export function warmFunSounds(): () => void {
  let off = false;
  const rest = (ms: number) => new Promise<void>((go) => window.setTimeout(go, ms));
  void (async () => {
    try {
      await rest(1_500);
      for (const { id } of SOUNDS) {
        if (off || !isSoundOn()) break;
        if (made.has(id)) continue;
        await make(id);
        await rest(300);
      }
    } catch {
      // it is made at its tap then
    }
  })();
  return () => void (off = true);
}

let now: { src: AudioBufferSourceNode; gain: GainNode } | null = null;
let turn = 0;

/** fades out what is playing: never two at once */
function hush(c: AudioContext, at: number, fade: number): void {
  if (!now) return;
  const { src, gain } = now;
  const level = gain.gain.value;
  gain.gain.cancelScheduledValues(0);
  gain.gain.setValueAtTime(level, at);
  gain.gain.linearRampToValueAtTime(0, at + fade);
  src.stop(at + fade + 0.02);
  if (at <= c.currentTime) now = null;
}

/** plays one sound on this phone; nothing when sound is off. quiet: only a taste for the one about to buy it */
export function playFunSound(id: SoundId, { quiet = false }: { quiet?: boolean } = {}): void {
  if (!audio()) return;
  const mine = ++turn;
  const asked = performance.now();
  void make(id).then(
    (buffer) => {
      const c = audio();
      // a newer one was asked for meanwhile, or this one took too long
      if (!c || !out || mine !== turn || performance.now() - asked > LATE_MS) return;
      hush(c, c.currentTime, 0.08);
      const src = c.createBufferSource();
      src.buffer = buffer;
      const gain = c.createGain();
      gain.gain.value = quiet ? 0.35 : 0.9;
      src.connect(gain).connect(out);
      src.start();
      now = { src, gain };
      if (quiet) hush(c, c.currentTime + TASTE, 0.25);
    },
    () => undefined,
  );
}
