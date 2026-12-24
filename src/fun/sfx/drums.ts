// Drums and bangs: dhol, drum roll, ba-dum-tss, firecrackers. The same file in both apps.
import { K, type Ctx } from './kit';

const R = K.rnd;
/** last step of each sound: tone shaping, then a soft ceiling so the peak can never clip */
const master = (c: Ctx, out: AudioNode, { gain = 1, top = 0.88, push = 1.6, low = 110 } = {}) => {
  const bus = K.gain(c, gain * 0.35);
  const cap = K.drive(c, push / 0.35); cap.oversample = 'none'; // oversampling would ring above the ceiling
  K.chain(bus, K.filter(c, 'highpass', low, 0.6), cap, K.gain(c, top), out);
  return bus;
};
/** a skin with its own overdrive: the bass makes overtones that a phone can play */
const skin = (c: Ctx, out: AudioNode, amount: number, level: number, { pan = 0, dark = 3200, low = 70, cut = 0 } = {}) => {
  const g = K.gain(c, 0.45);
  const tail: AudioNode[] = [K.drive(c, amount / 0.45), K.filter(c, 'highpass', low, 0.6), K.filter(c, 'lowpass', dark, 0.5)];
  if (cut) tail.push(K.filter(c, 'lowshelf', 190, 0.7, cut));
  K.chain(g, ...tail, K.gain(c, level), K.pan(c, pan), out);
  return g;
};
/** thin metal: pairs of close partials (they beat) and three bands of noise; the top dies first */
const cymbal = (c: Ctx, out: AudioNode, t: number, { vel = 1, secs = 1.2, n = 40, from = 300, to = 9000, pan = 0, noise = 1, metal = 1 } = {}) => {
  const spots = [-0.35, 0.05, 0.4].map((x) => { const p = K.pan(c, pan + x); p.connect(out); return p; });
  for (let i = 0; i < n; i++) {
    const hz = from * (to / from) ** ((i + R(0.05, 0.95)) / n), high = hz / to;
    const ring = secs * R(0.75, 1) * (hz < 1000 ? 0.7 : 1 - 0.4 * high), lvl = 0.052 * vel * metal * R(0.35, 1) * (hz < 900 ? 0.5 : 1);
    const rise = R(0.002, 0.03);
    for (const f of [hz, hz * R(1.002, 1.007)]) {
      const o = c.createOscillator(); o.frequency.value = f;
      K.chain(o, K.env(c, t, [[0, 0.0001], [rise, lvl], [ring * 0.3, lvl * 0.42], [ring, 0.0001]]), spots[i % 3]);
      o.start(t); o.stop(t + ring + 0.03);
    }
  }
  const v = vel * noise;
  K.noise(c, out, t, { points: [[0, 0.0001], [0.001, 0.5 * v], [0.05, 0.12 * v], [0.12, 0.0001]], type: 'highpass', freq: 2500, pan });
  K.noise(c, out, t, { points: [[0, 0.0001], [0.012, 0.3 * v], [secs * 0.25, 0.1 * v], [secs * 0.85, 0.0001]], freq: 5600, to: 4200, q: 0.6, pan: pan + 0.2 });
  K.noise(c, out, t, { points: [[0, 0.0001], [0.02, 0.26 * v], [secs * 0.35, 0.09 * v], [secs, 0.0001]], freq: 3200, to: 2300, q: 0.7, pan: pan - 0.2 });
};
const kick = (c: Ctx, out: AudioNode, t: number, v = 1) => {
  K.strike(c, out, t, [[62, 0.7 * v, 0.26], [118, 0.35 * v, 0.17], [171, 0.22 * v, 0.12], [236, 0.14 * v, 0.09]], { bend: 2.4, bendS: 0.05 });
  K.noise(c, out, t, { points: [[0, 0.0001], [0.0008, 0.5 * v], [0.014, 0.0001]], type: 'lowpass', freq: 3500 });
};

K.add('dhol', { dur: 2.7, play(c, out, t) {
  const end = master(c, out, { gain: 1.05, push: 1.7 });
  const yard = K.wet(c, end, { secs: 0.7, bright: 4500, wet: 0.2 });
  const lowBus = skin(c, yard, 7, 0.55, { pan: -0.3, dark: 3200, cut: -14 });
  const highBus = K.pan(c, 0.32); highBus.connect(yard);
  const dha = (at: number, v: number, long = 1) => {
    const s = R(0.985, 1.015), m = [[85, 0.34, 0.3], [135, 0.26, 0.24], [182, 0.2, 0.2], [196, 0.14, 0.17], [225, 0.13, 0.15], [248, 0.12, 0.14], [312, 0.08, 0.1], [371, 0.06, 0.08]];
    K.strike(c, lowBus, at, m.map(([f, l, r]) => [f * s * R(0.99, 1.01), l * R(0.8, 1.2), r * long]), { bend: 1.5, bendS: 0.06, vel: v });
    // the bent stick slaps the thick skin
    K.noise(c, yard, at, { points: [[0, 0.0001], [0.001, 1.0 * v], [0.012, 0.4 * v], [0.05, 0.0001]], type: 'lowpass', freq: 2000 * R(0.85, 1.15), pan: -0.25 });
  };
  const na = (at: number, v: number) => {
    const s = R(0.985, 1.02), m = [[420, 0.2, 0.09], [668, 0.24, 0.085], [902, 0.18, 0.07], [966, 0.13, 0.065], [1113, 0.13, 0.06], [1226, 0.12, 0.055], [1650, 0.1, 0.045], [2140, 0.09, 0.04], [2710, 0.07, 0.035], [3380, 0.05, 0.028]];
    K.strike(c, highBus, at, m.map(([f, l, r]) => [f * s * R(0.993, 1.007), l * 2.3 * R(0.65, 1.3), r * R(1.1, 1.5)]), { bend: 1.06, bendS: 0.015, vel: v });
    K.noise(c, highBus, at, { points: [[0, 0.0001], [0.0005, 1.7 * v], [0.007, 0.0001]], type: 'highpass', freq: 3000 });
    K.noise(c, highBus, at, { points: [[0, 0.0001], [0.001, 1.1 * v], [0.035, 0.0001]], freq: 2300 * R(0.85, 1.2), q: 0.7 });
  };
  // swing: the second half of each beat comes late; [beat, deep, high]
  const beat = 0.318;
  const bar = [[0, 1, 0.8], [0.66, 0, 0.55], [1, 0, 0.9], [1.34, 0, 0.22], [1.66, 0.8, 0.4], [2, 0.3, 0.6], [2.66, 0.75, 0.6], [3, 0, 0.95], [3.34, 0.18, 0], [3.66, 0, 0.5],
    [4, 1, 0.8], [4.66, 0, 0.6], [5, 0.65, 0.9], [5.34, 0, 0.35], [5.52, 0, 0.45], [5.68, 0.5, 0.6]];
  for (const [b, d, n] of bar) {
    const at = t + 0.004 + b * beat + R(0, 0.007);
    if (d) dha(at, d * R(0.88, 1.05));
    if (n) na(at + R(0, 0.005), n * R(0.8, 1.1));
  }
  dha(t + 6 * beat, 1.25, 1.7); na(t + 6 * beat + 0.003, 1.2); na(t + 6 * beat + 0.016, 0.5);
} });

/** one tap on the snare */
const snare = (c: Ctx, body: AudioNode, wires: AudioNode, t: number, v: number, { ring = 1, pan = 0 } = {}) => {
  const s = R(0.96, 1.04);
  K.strike(c, body, t, [[185, 0.3, 0.055], [278, 0.16, 0.045], [330, 0.3, 0.05], [421, 0.12, 0.05], [514, 0.09, 0.04], [688, 0.06, 0.03]].map(([f, l, r]) => [f * s, l * R(0.7, 1.3), r * ring]), { bend: 1.25, bendS: 0.02, vel: v, pan });
  K.noise(c, wires, t, { points: [[0, 0.0001], [0.0015, 1.0 * v], [0.016, 0.26 * v], [0.055 * ring, 0.0001]], freq: R(2400, 3300), q: 0.45, pan: pan + R(-0.12, 0.12) });
  K.noise(c, wires, t, { points: [[0, 0.0001], [0.0006, 0.5 * v], [0.008, 0.0001]], type: 'highpass', freq: 2200, pan });
};

K.add('drumroll', { dur: 3, play(c, out, t) {
  const end = master(c, out, { gain: 0.95, push: 1.7 });
  const hall = K.wet(c, end, { secs: 0.9, bright: 5500, wet: 0.2 });
  const body = skin(c, hall, 5, 0.4, { pan: -0.08, dark: 3400, cut: -9 });
  const wires = K.gain(c, 0.8); K.chain(wires, K.filter(c, 'highpass', 1200, 0.6), K.filter(c, 'lowpass', 8500, 0.6), hall);
  let at = 0.004, hand = 0;
  while (at < 1.4) {
    const x = at / 1.4, v = (0.16 + 0.72 * x ** 1.6) * R(0.72, 1.12) * (hand ? 0.88 : 1);
    snare(c, body, wires, t + at, v, { pan: hand ? 0.14 : -0.14 });
    // the stick bounces: a buzz roll, not single taps
    snare(c, body, wires, t + at + R(0.012, 0.016), v * 0.4, { pan: hand ? 0.14 : -0.14, ring: 0.6 });
    hand = 1 - hand; at += (1 / (24 + 4 * x)) * R(0.88, 1.12);
  }
  const hit = t + 1.45;
  kick(c, skin(c, hall, 8, 0.5, { cut: -13 }), hit, 1.1);
  snare(c, body, wires, hit, 0.8, { ring: 1.6 });
  cymbal(c, hall, hit + 0.002, { vel: 1.15, secs: 1.5, n: 56 });
} });

K.add('badumtss', { dur: 1.95, play(c, out, t) {
  const end = master(c, out, { gain: 1.0, push: 1.7 });
  const club = K.wet(c, end, { secs: 0.28, bright: 4200, wet: 0.16 });
  const tom = (at: number, f0: number, v: number, pan: number) => {
    const g = skin(c, club, 5, 0.62, { pan, dark: 3400, cut: -13 });
    K.strike(c, g, at, [[1, 0.4, 0.3], [1.59, 0.26, 0.21], [2.14, 0.2, 0.16], [2.3, 0.13, 0.14], [2.65, 0.12, 0.12], [2.92, 0.1, 0.1], [3.5, 0.08, 0.08], [4.06, 0.05, 0.06]].map(([m, l, r]) => [f0 * m * R(0.992, 1.008), l, r]), { bend: 1.35, bendS: 0.07, vel: v });
    K.noise(c, club, at, { points: [[0, 0.0001], [0.0008, 0.9 * v], [0.01, 0.25 * v], [0.045, 0.0001]], freq: 2300, q: 0.5, pan });
  };
  const lag = R(-0.006, 0.006);
  tom(t + 0.004, 172, 0.85, 0.28);
  tom(t + 0.2 + lag, 112, 1.05, -0.28);
  const hit = t + 0.56 + lag;
  kick(c, skin(c, club, 8, 0.45, { cut: -13 }), hit, 0.95);
  cymbal(c, club, hit, { vel: 1.2, secs: 1.25, n: 52, from: 420, to: 8500, pan: 0.12, noise: 1.1 });
} });

K.add('ladi', { dur: 2.95, play(c, out, t) {
  const end = master(c, out, { gain: 1.1, push: 2 });
  const lane = K.wet(c, end, { secs: 0.6, bright: 4200, wet: 0.2 });
  // house walls on both sides give the bang back, darker each time
  for (const [ms, v, pan, dark] of [[83, 0.32, -0.5, 2800], [137, 0.22, 0.5, 2000], [229, 0.12, -0.4, 1300]]) {
    const d = c.createDelay(0.5); d.delayTime.value = ms / 1000;
    K.chain(lane, d, K.filter(c, 'lowpass', dark, 0.5), K.gain(c, v), K.pan(c, pan), end);
  }
  const bang = (at: number, v: number, pan: number) => {
    const spot = K.gain(c, 1.35); spot.channelCount = 1; spot.channelCountMode = 'explicit'; K.chain(spot, K.pan(c, pan), lane);
    const col = R(900, 3400), len = R(0.018, 0.045);
    K.noise(c, spot, at, { points: [[0, 0.0001], [0.0004, 1.9 * v], [0.004, 0.9 * v], [len, 0.0001]], freq: col, to: col * 0.55, q: R(0.4, 0.9) });
    K.noise(c, spot, at, { points: [[0, 0.0001], [0.0003, 0.8 * v], [0.003, 0.0001]], type: 'highpass', freq: 3500 });
    K.noise(c, spot, at, { points: [[0, 0.0001], [0.001, 1.1 * v], [len * 1.6, 0.0001]], freq: R(420, 750), q: 0.7 });
  };
  let at = 0.004;
  for (let i = 0; i < 35 && at < 1.95; i++) {
    const v = R(0.3, 1) * (0.75 + 0.25 * (at / 2)), pan = R(-0.3, 0.3);
    bang(t + at, v, pan);
    if (Math.random() < 0.22) bang(t + at + R(0.008, 0.018), v * R(0.5, 0.9), pan + R(-0.15, 0.15));
    at += Math.random() < 0.12 ? R(0.1, 0.15) : R(0.025, 0.08);
  }
  // the big one
  const big = t + 2.08, g = skin(c, lane, 6, 0.7, { dark: 3600, cut: -10 });
  K.noise(c, g, big, { points: [[0, 0.0001], [0.0006, 1.3], [0.03, 0.5], [0.12, 0.12], [0.38, 0.0001]], type: 'lowpass', freq: 3800, to: 500, slide: 0.25 });
  K.strike(c, g, big, [[74, 0.5, 0.2], [121, 0.3, 0.15], [187, 0.2, 0.1]], { bend: 2.2, bendS: 0.06 });
  K.noise(c, lane, big, { points: [[0, 0.0001], [0.0004, 1.5], [0.012, 0.0001]], type: 'highpass', freq: 2500 });
} });
