// The five sound buttons, made with Web Audio (no sound files). The same file in both apps.
import { isSoundOn } from '../lib/speech';
import type { SoundId } from '../types';

type AudioCtor = typeof AudioContext;
const Ctor: AudioCtor | undefined =
  window.AudioContext ?? (window as unknown as { webkitAudioContext?: AudioCtor }).webkitAudioContext;

let ctx: AudioContext | null = null;
let out: AudioNode | null = null;
let hiss: AudioBuffer | null = null;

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

/** one sound while it plays: its own volume, so it can fade out, and everything it started */
interface Voice {
  c: AudioContext;
  /** when it starts (context time) */
  t0: number;
  gain: GainNode;
  sources: AudioScheduledSourceNode[];
}
let now: Voice | null = null;

/** fades a sound out and stops it */
function hush(v: Voice, at: number, fade: number): void {
  const level = v.gain.gain.value;
  v.gain.gain.cancelScheduledValues(0);
  v.gain.gain.setValueAtTime(level, at);
  v.gain.gain.linearRampToValueAtTime(0, at + fade);
  for (const s of v.sources) {
    try {
      s.stop(at + fade + 0.02);
    } catch {
      // it has ended already
    }
  }
}

function start(v: Voice, s: AudioScheduledSourceNode, t: number, dur: number): void {
  s.start(t);
  s.stop(t + dur + 0.03);
  v.sources.push(s);
}

/** sharp start, smooth fade */
function fall(v: Voice, t: number, dur: number, gain: number, attack = 0.004): GainNode {
  const g = v.c.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(gain, t + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  return g;
}

interface Tone {
  type?: OscillatorType;
  /** slide to this pitch */
  to?: number;
  /** the slide takes this long; the whole tone by default */
  slide?: number;
  attack?: number;
}

function tone(v: Voice, freq: number, at: number, dur: number, gain: number, o: Tone = {}): void {
  const t = v.t0 + at;
  const osc = v.c.createOscillator();
  osc.type = o.type ?? 'sine';
  osc.frequency.setValueAtTime(freq, t);
  if (o.to) osc.frequency.exponentialRampToValueAtTime(o.to, t + (o.slide ?? dur));
  osc.connect(fall(v, t, dur, gain, o.attack)).connect(v.gain);
  start(v, osc, t, dur);
}

/** two seconds of white noise, made once and reused */
function noiseBuffer(c: AudioContext): AudioBuffer {
  if (!hiss) {
    hiss = c.createBuffer(1, c.sampleRate * 2, c.sampleRate);
    const data = hiss.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  }
  return hiss;
}

function noise(v: Voice, at: number, dur: number, gain: number, filter: BiquadFilterType, freq: number, q = 0.8): void {
  const t = v.t0 + at;
  const src = v.c.createBufferSource();
  src.buffer = noiseBuffer(v.c);
  src.loop = true;
  src.loopStart = Math.random();
  const f = v.c.createBiquadFilter();
  f.type = filter;
  f.frequency.value = freq;
  f.Q.value = q;
  src.connect(f).connect(fall(v, t, dur, gain, 0.002)).connect(v.gain);
  start(v, src, t, dur);
}

/** the deep side: the skin bends down under the hand, with enough body for a small speaker */
function dhunk(v: Voice, at: number, w: number): void {
  tone(v, 190, at, 0.34, 0.4 * w, { to: 82, slide: 0.13 });
  tone(v, 380, at, 0.16, 0.2 * w, { type: 'triangle', to: 170, slide: 0.1 });
  noise(v, at, 0.03, 0.22 * w, 'lowpass', 1400);
}

/** the slap side: a thin stick on a tight skin */
function tak(v: Voice, at: number, w: number): void {
  tone(v, 860, at, 0.09, 0.13 * w, { type: 'triangle', to: 700 });
  tone(v, 1390, at, 0.05, 0.08 * w);
  noise(v, at, 0.045, 0.2 * w, 'bandpass', 2500, 1.1);
}

/** two bars of a swinging bhangra beat */
function dhol(v: Voice): void {
  const beat = 0.27;
  const swing = beat * 0.66;
  for (let b = 0; b < 8; b++) {
    tak(v, b * beat, b % 2 ? 1 : 0.75);
    if (b < 7) tak(v, b * beat + swing, 0.6);
  }
  for (const at of [0, beat + swing, 3 * beat, 4 * beat, 5 * beat + swing, 6 * beat + swing, 7 * beat]) dhunk(v, at, at === 0 || at === 7 * beat ? 1 : 0.85);
}

/** soft and close strokes that swell, then the crash */
function drumroll(v: Voice, quiet: boolean): void {
  const roll = quiet ? 0.36 : 1.4;
  const n = Math.round(roll / 0.042);
  for (let i = 0; i < n; i++) {
    const w = 0.35 + 0.65 * (i / n) ** 1.6;
    noise(v, i * 0.042 + (i % 2) * 0.006, 0.075, 0.36 * w, 'bandpass', 1900, 0.6);
    if (i % 2 === 0) tone(v, 215, i * 0.042, 0.07, 0.13 * w, { type: 'triangle', to: 180 });
  }
  const ring = quiet ? 0.35 : 1;
  noise(v, roll, ring, 0.22, 'highpass', 4200, 0.5);
  noise(v, roll, ring * 0.7, 0.18, 'bandpass', 6800, 1.4);
  noise(v, roll, 0.12, 0.18, 'bandpass', 1600, 0.6);
  dhunk(v, roll, 0.5);
}

/** one brass note: the mute opens and closes on it ("wah"); a long one wobbles and sinks */
function wah(v: Voice, freq: number, at: number, dur: number, long: boolean): void {
  const t = v.t0 + at;
  const osc = v.c.createOscillator();
  osc.type = 'sawtooth';
  osc.frequency.setValueAtTime(freq * 0.97, t);
  osc.frequency.linearRampToValueAtTime(freq, t + 0.05);
  const f = v.c.createBiquadFilter();
  f.type = 'lowpass';
  f.Q.value = 4;
  f.frequency.setValueAtTime(420, t);
  f.frequency.linearRampToValueAtTime(1700, t + 0.09);
  f.frequency.linearRampToValueAtTime(long ? 700 : 600, t + dur);
  const g = v.c.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(0.19, t + 0.04);
  g.gain.setValueAtTime(0.19, t + dur * 0.6);
  g.gain.linearRampToValueAtTime(0.0001, t + dur);
  osc.connect(f).connect(g).connect(v.gain);
  if (long) {
    osc.frequency.setValueAtTime(freq, t + dur * 0.45);
    osc.frequency.linearRampToValueAtTime(freq * 0.92, t + dur);
    const lfo = v.c.createOscillator();
    lfo.frequency.value = 5.5;
    const depth = v.c.createGain();
    depth.gain.setValueAtTime(0, t);
    depth.gain.linearRampToValueAtTime(freq * 0.035, t + 0.35);
    lfo.connect(depth).connect(osc.frequency);
    start(v, lfo, t, dur);
  }
  start(v, osc, t, dur);
}

const trombone = (v: Voice): void => [311, 294, 277, 262].forEach((f, i) => wah(v, f, i * 0.33, i === 3 ? 1.35 : 0.3, i === 3));

/** one squeeze of the rubber bulb: the reed speaks, sags as the air runs out, and the bulb breathes back in */
function honk(v: Voice, at: number, dur: number): void {
  const t = v.t0 + at;
  const g = v.c.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(0.3, t + 0.02);
  g.gain.setValueAtTime(0.3, t + dur * 0.55);
  g.gain.linearRampToValueAtTime(0.0001, t + dur);
  const f = v.c.createBiquadFilter();
  f.type = 'bandpass';
  f.frequency.value = 1050;
  f.Q.value = 1;
  f.connect(g).connect(v.gain);
  for (const pitch of [349, 352.5]) {
    const osc = v.c.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(pitch * 0.86, t);
    osc.frequency.linearRampToValueAtTime(pitch, t + 0.045);
    osc.frequency.setValueAtTime(pitch, t + dur * 0.6);
    osc.frequency.linearRampToValueAtTime(pitch * 0.8, t + dur);
    osc.connect(f);
    start(v, osc, t, dur);
  }
  noise(v, at + dur, 0.16, 0.035, 'bandpass', 1500, 0.7);
}

function horn(v: Voice): void {
  honk(v, 0, 0.3);
  honk(v, 0.48, 0.68);
}

/** two of them answer each other in the dark */
function crickets(v: Voice): void {
  const chirp = (at: number, freq: number, gain: number, pulses: number) => {
    for (let i = 0; i < pulses; i++) tone(v, freq * (1 + i * 0.004), at + i * 0.042, 0.036, gain, { attack: 0.012 });
  };
  for (const at of [0, 0.55, 1.1, 1.65, 2.2]) chirp(at, 4100, 0.2, 5);
  for (const at of [0.32, 0.9, 1.42, 1.97]) chirp(at, 3500, 0.1, 4);
}

const PLAY: Record<SoundId, (v: Voice, quiet: boolean) => void> = { dhol, drumroll, trombone, horn, crickets };

/** plays one sound on this phone; nothing when sound is off. quiet: only a taste for the one about to buy it */
export function playFunSound(id: SoundId, { quiet = false }: { quiet?: boolean } = {}): void {
  const c = audio();
  if (!c || !out) return;
  // never two at once: the new one fades the old one out
  if (now) hush(now, c.currentTime, 0.08);
  const gain = c.createGain();
  gain.gain.value = quiet ? 0.25 : 0.55;
  gain.connect(out);
  const v: Voice = { c, t0: c.currentTime + 0.03, gain, sources: [] };
  now = v;
  PLAY[id](v, quiet);
  if (quiet) hush(v, v.t0 + 0.6, 0.2);
}
