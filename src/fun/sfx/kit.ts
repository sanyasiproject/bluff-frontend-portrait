// Building blocks of the sound buttons: drums, horns, crowds and bells made by code, no sound files. The same file in both apps.
import type { SoundId } from '../../types';

export type Ctx = BaseAudioContext;
/** [[seconds, value], ...], or rows of numbers as the comment beside them says */
export type Rows = readonly (readonly number[])[];
export interface Sfx {
  /** how long it is (seconds) */
  dur: number;
  /** puts the whole sound on the context's clock from t on */
  play(c: Ctx, out: AudioNode, t: number): void;
}

/** every sound, by its button; each sounds file adds its own */
export const SFX: Partial<Record<SoundId, Sfx>> = {};

// noise, waves and rooms are made once for each context
const mem = new WeakMap<Ctx, Map<string, unknown>>();
export function memo<T>(c: Ctx, key: string, make: () => T): T {
  let m = mem.get(c);
  if (!m) mem.set(c, (m = new Map()));
  if (!m.has(key)) m.set(key, make());
  return m.get(key) as T;
}

const add = (id: SoundId, sound: Sfx): void => void (SFX[id] = sound);
const rnd = (a: number, b: number): number => a + Math.random() * (b - a);

/** 3 s of stereo white or pink noise */
const noiseBuffer = (c: Ctx, pink = false): AudioBuffer =>
  memo(c, pink ? 'pink' : 'white', () => {
    const n = Math.floor(c.sampleRate * 3);
    const buf = c.createBuffer(2, n, c.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const d = buf.getChannelData(ch);
      let a = 0;
      let b = 0;
      let e = 0;
      for (let i = 0; i < n; i++) {
        const w = Math.random() * 2 - 1;
        if (pink) {
          a = 0.99765 * a + w * 0.099046;
          b = 0.963 * b + w * 0.2965164;
          e = 0.57 * e + w * 1.0526913;
          d[i] = (a + b + e + w * 0.1848) * 0.16;
        } else d[i] = w;
      }
    }
    return buf;
  });

/** a gain that follows points (seconds after t, level); exp: curved falls */
const env = (c: Ctx, t: number, points: Rows, exp = true): GainNode => {
  const g = c.createGain();
  g.gain.setValueAtTime(Math.max(points[0][1], 0.0001), t + points[0][0]);
  for (const [at, v] of points.slice(1)) {
    if (exp) g.gain.exponentialRampToValueAtTime(Math.max(v, 0.0001), t + at);
    else g.gain.linearRampToValueAtTime(v, t + at);
  }
  return g;
};

/** connects nodes one after the other and gives back the last one */
const chain = (...nodes: AudioNode[]): AudioNode => nodes.reduce((a, b) => a.connect(b));

const filter = (c: Ctx, type: BiquadFilterType, freq: number, q = 0.7, gain = 0): BiquadFilterNode => {
  const f = c.createBiquadFilter();
  f.type = type;
  f.frequency.value = freq;
  f.Q.value = q;
  f.gain.value = gain;
  return f;
};

/** left or right; older iPhones can't, and hear it in the middle */
const pan = (c: Ctx, x: number): AudioNode => {
  if (typeof c.createStereoPanner !== 'function') return c.createGain();
  const p = c.createStereoPanner();
  p.pan.value = Math.max(-1, Math.min(1, x));
  return p;
};

const gain = (c: Ctx, v: number): GainNode => {
  const g = c.createGain();
  g.gain.value = v;
  return g;
};

/** soft overdrive: adds overtones, so a small phone speaker "hears" the bass; amount 1 (little) to 20 */
const drive = (c: Ctx, amount = 3): WaveShaperNode => {
  const w = c.createWaveShaper();
  const n = 1024;
  const curve = new Float32Array(n);
  const k = Math.tanh(amount);
  for (let i = 0; i < n; i++) curve[i] = Math.tanh(((i / (n - 1)) * 2 - 1) * amount) / k;
  w.curve = curve;
  w.oversample = '4x';
  return w;
};

/** a room: early echoes and a tail of secs that gets darker */
const room = (c: Ctx, secs: number, bright: number): ConvolverNode => {
  const conv = c.createConvolver();
  conv.buffer = memo(c, `room${secs}/${bright}`, () => {
    const n = Math.floor(c.sampleRate * secs);
    const b = c.createBuffer(2, n, c.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const d = b.getChannelData(ch);
      let lp = 0;
      for (let i = 0; i < n; i++) {
        const x = i / n;
        const cut = Math.exp((-2 * Math.PI * bright * (1 - 0.75 * x)) / c.sampleRate);
        lp = (Math.random() * 2 - 1) * (1 - cut) + lp * cut;
        d[i] = lp * (1 - x) ** 2.6 * (i < c.sampleRate * 0.006 ? 0 : 1);
      }
      for (const [ms, v] of [[7 + ch * 2, 0.7], [13 - ch, 0.5], [21 + ch * 3, 0.38], [34 - ch * 2, 0.26]]) d[Math.floor((ms / 1000) * c.sampleRate)] += v;
    }
    return b;
  });
  return conv;
};

export interface Wet { secs?: number; bright?: number; wet?: number }
/** what goes in comes out dry plus a share of room; the node to connect to */
const wet = (c: Ctx, out: AudioNode, { secs = 0.8, bright = 6000, wet: share = 0.25 }: Wet = {}): GainNode => {
  const bus = c.createGain();
  bus.connect(out);
  bus.connect(room(c, secs, bright)).connect(gain(c, share)).connect(out);
  return bus;
};

export interface Hiss { points: Rows; type?: BiquadFilterType; freq?: number; q?: number; to?: number; slide?: number; pink?: boolean; pan?: number }
/** a noise burst through a filter; points as in env */
const noise = (c: Ctx, out: AudioNode, t: number, o: Hiss): void => {
  const { points, type = 'bandpass', freq = 2000, q = 0.8 } = o;
  const len = points[points.length - 1][0];
  const src = c.createBufferSource();
  src.buffer = noiseBuffer(c, o.pink);
  src.loop = true;
  const f = filter(c, type, freq, q);
  f.frequency.setValueAtTime(freq, t);
  if (o.to) f.frequency.exponentialRampToValueAtTime(o.to, t + (o.slide ?? len));
  chain(src, f, env(c, t, points), pan(c, o.pan ?? 0), out);
  src.start(t, Math.random() * 2);
  src.stop(t + len + 0.05);
};

export interface Struck { bend?: number; bendS?: number; vel?: number; pan?: number }
/** something struck (skin, bell, wood): modes are [hz, level, seconds of ring]; it starts bend times higher and falls within bendS */
const strike = (c: Ctx, out: AudioNode, t: number, modes: Rows, { bend = 1, bendS = 0.05, vel = 1, pan: side = 0 }: Struck = {}): void => {
  const p = pan(c, side);
  p.connect(out);
  for (const [hz, level, ring] of modes) {
    const o = c.createOscillator();
    o.frequency.setValueAtTime(hz * bend, t);
    if (bend !== 1) o.frequency.exponentialRampToValueAtTime(hz, t + bendS);
    chain(o, env(c, t, [[0, 0.0001], [0.0015, level * vel], [ring, 0.0001]]), p);
    o.start(t);
    o.stop(t + ring + 0.03);
  }
};

/** a tone made of its own overtones: levels = [1, 0.6, 0.4 ...] */
const wave = (c: Ctx, levels: readonly number[]): PeriodicWave =>
  memo(c, `w${levels.join()}`, () => c.createPeriodicWave(new Float32Array(levels.length + 1), Float32Array.from([0, ...levels])));

export const K = { add, rnd, noiseBuffer, env, chain, filter, pan, gain, drive, wet, noise, strike, wave };
