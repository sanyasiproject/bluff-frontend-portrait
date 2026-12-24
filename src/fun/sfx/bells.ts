// Bells, steam, cash register, buzzer, anklets. The same file in both apps.
import { K, memo, type Ctx, type Rows } from './kit';

const R = K.rnd;
/** struck metal, computed once per context: modes = [[hz, level, seconds until -60 dB], ...]; two takes differ only a little in phase, so left and right never cancel on a mono phone; cheap to play often, so phones cope */
const metal = (c: Ctx, key: string, secs: number, make: () => Rows): AudioBuffer =>
  memo(c, key, () => {
    const sr = c.sampleRate, n = Math.floor(sr * secs), b = c.createBuffer(1, n, sr), d = b.getChannelData(0);
    for (const [j, [hz, level, ring]] of make().entries()) {
      if (hz > sr * 0.45) continue;
      const w = (2 * Math.PI * hz) / sr, ph = j * 2.4 + R(-.75, .75), k = 6.9 / (ring * sr), up = sr * 0.0006, end = Math.min(n, ring * 1.3 * sr);
      for (let i = 0; i < end; i++) d[i] += Math.sin(w * i + ph) * level * Math.exp(-k * i) * Math.min(1, i / up);
    }
    for (let i = 0; i < sr * 0.004; i++) d[n - 1 - i] *= i / (sr * 0.004);
    return b;
  });
const hit = (c: Ctx, out: AudioNode, t: number, buffer: AudioBuffer, { vel = 1, rate = 1, pan = 0, tone = 16000 } = {}) => {
  const s = c.createBufferSource(); s.buffer = buffer; s.playbackRate.value = rate;
  K.chain(s, K.filter(c, 'lowpass', tone, 0.5), K.gain(c, vel), K.pan(c, pan), out); s.start(t);
};
/** last stage: soft limit, never above top */
const master = (c: Ctx, out: AudioNode, level: number, top = 0.9, push = 1.3) => { const g = K.gain(c, level); K.chain(g, K.filter(c, 'highpass', 90), K.drive(c, push), K.gain(c, top), out); return g; };
/** slow random movement on a parameter */
const wobble = (c: Ctx, param: AudioParam, t: number, secs: number, hz: number, depth: number) => { const s = c.createBufferSource(); s.buffer = K.noiseBuffer(c); s.loop = true; K.chain(s, K.filter(c, 'lowpass', hz), K.gain(c, depth / (0.72 * Math.sqrt(hz / c.sampleRate * 2)))).connect(param); s.start(t, R(0, 2)); s.stop(t + secs); };

K.add('ghanti', { dur: 2.6, play(c, out, t) {
  const m = master(c, out, 0.68), end = c.createGain(); end.gain.setValueAtTime(1, t); end.gain.setValueAtTime(1, t + 2.25); end.gain.linearRampToValueAtTime(0, t + 2.58); end.connect(m);
  const bus = K.wet(c, end, { secs: 0.9, bright: 4500, wet: 0.3 });
  // echo from the school wall
  K.chain(bus, (() => { const d = c.createDelay(0.5); d.delayTime.value = 0.135; return d; })(), K.filter(c, 'lowpass', 2600), K.gain(c, 0.16), K.pan(c, 0.6), end);
  // two sides of the plate: same partials, heard with other phases left and right
  const modes = [[438, .24, 2.2], [612, .3, 2], [871, .36, 2.1], [1137, .42, 1.8], [1468, .72, 1.7], [1893, .6, 1.4], [2317, .7, 1.25], [2874, .62, 1], [3391, .55, .85], [4058, .5, .65], [4790, .42, .5], [5633, .36, .38], [6720, .28, .28], [7480, .2, .2]].flatMap(([f, l, r]) => [[f, l * .3, r], [f + 2.5 + ((f * 7) % 5), l * .22, r * .85]]);
  const plates = [0, 1].map((n) => metal(c, 'plate' + n, 2.4, () => modes));
  const click = metal(c, 'hammer', .06, () => Array.from({ length: 16 }, () => [R(1800, 8500), .12, R(.012, .045)]));
  const times = [0, .56, 1.12, 1.4, 1.62, 1.8, 1.96];
  times.forEach((at, i) => {
    const w = t + at + (i ? R(-.012, .012) : 0), v = (i < 3 ? 1 : .72 + i * .035) * R(.92, 1.05), pan = R(-.22, .22);
    const rate = R(.998, 1.002), tone = R(7000, 11000); plates.forEach((b, n) => hit(c, bus, w, b, { vel: v * .66, rate, pan: n ? .75 : -.75, tone }));
    hit(c, bus, w, click, { vel: v * 1.7, rate: R(.9, 1.1), pan });
    K.noise(c, bus, w, { points: [[0, .0001], [.001, .95 * v], [.022, .0001]], freq: 3600, q: .6, pan });
    K.noise(c, bus, w, { points: [[0, .0001], [.002, .16 * v], [.07, .0001]], type: 'highpass', freq: 4500, pan: -pan });
    K.strike(c, bus, w, [[290, .25, .06], [520, .2, .05]], { bend: 1.3, bendS: .02, vel: v });
  });
} });

K.add('cooker', { dur: 2.6, play(c, out, t) {
  const m = master(c, out, 1.12), bus = K.wet(c, m, { secs: 0.5, bright: 6500, wet: .16 });
  const weight = metal(c, 'weight', .12, () => [[1630, .2, .07], [2410, .3, .1], [3560, .3, .09], [4870, .2, .06], [6900, .12, .04]]);
  // the weight lifts and drops: tss, tss, tss
  for (const [at, len, v] of [[0, .13, .5], [.19, .12, .62], [.35, .11, .75], [.48, .12, .85]]) {
    const w = t + at + R(-.008, .008), pan = R(-.25, .25);
    K.noise(c, bus, w, { points: [[0, .0001], [.012, .5 * v], [len * .5, .3 * v], [len, .0001]], freq: 4300, to: 5600, q: .7, pan });
    for (let i = 0; i < 4; i++) hit(c, bus, w + i * R(.018, .032), weight, { vel: v * R(.25, .55), rate: R(.94, 1.06), pan });
  }
  const a = t + .6, L = 1.95;
  // steam: wide noise, shaken by the weight
  const shake = c.createGain(); shake.gain.value = 1; shake.connect(bus); wobble(c, shake.gain, a, L, 34, .22);
  K.noise(c, shake, a, { points: [[0, .0001], [.05, .1], [.22, .3], [1.15, .27], [1.4, .12], [1.8, .025], [1.92, .0001]], freq: 3600, q: .5, to: 4200, pan: -.1 });
  K.noise(c, shake, a, { points: [[0, .0001], [.2, .085], [1.2, .075], [1.75, .02], [1.92, .0001]], type: 'highpass', freq: 5200, pan: .15 });
  K.noise(c, shake, a, { points: [[0, .0001], [.2, .16], [1.15, .14], [1.5, .03], [1.8, .0001]], freq: 1500, q: .7 });
  // whistle: air forced through the vent, tone and noise around the same pitch
  const pitch = [[0, 1500], [.07, 2050], [.22, 2430], [.7, 2520], [1.12, 2470], [1.32, 2050], [1.5, 1500]];
  const slide = (p: AudioParam, k = 1) => { p.setValueAtTime(pitch[0][1] * k, a); for (const [s, f] of pitch.slice(1)) p.exponentialRampToValueAtTime(f * k * R(.995, 1.005), a + s); };
  const tone = K.env(c, a, [[0, .0001], [.05, .1], [.2, .75], [.7, .85], [1.12, .75], [1.32, .16], [1.52, .0001]]), flutter = K.gain(c, .72);
  K.chain(flutter, tone, bus); wobble(c, flutter.gain, a, 1.6, 60, .17);
  const lfo = c.createOscillator(), depth = K.gain(c, .24); lfo.frequency.setValueAtTime(23, a); lfo.frequency.linearRampToValueAtTime(R(33, 38), a + .5); lfo.frequency.linearRampToValueAtTime(25, a + 1.4); lfo.connect(depth).connect(flutter.gain); lfo.start(a); lfo.stop(a + 1.6);
  for (const [k, v, pan] of [[1, .3, -.2], [1.011, .2, .25], [1.19, .08, 0]]) {
    const o = c.createOscillator(); o.setPeriodicWave(K.wave(c, [1, .36, .17, .07])); slide(o.frequency, k); wobble(c, o.frequency, a, 1.6, 45, 38);
    const fm = K.gain(c, 45); lfo.connect(fm).connect(o.frequency); K.chain(o, K.gain(c, v), K.pan(c, pan), flutter); o.start(a); o.stop(a + 1.6);
  }
  for (const [k, q, v] of [[1, 14, 1.5], [2.02, 9, .55]]) { const s = c.createBufferSource(); s.buffer = K.noiseBuffer(c); s.loop = true; const f = K.filter(c, 'bandpass', 2400, q); slide(f.frequency, k); K.chain(s, f, K.gain(c, v), flutter); s.start(a, R(0, 2)); s.stop(a + 1.6); }
} });

K.add('chaching', { dur: 1.5, play(c, out, t) {
  const m = master(c, out, 0.92), bus = K.wet(c, m, { secs: .45, bright: 6000, wet: .2 }), body = K.gain(c, 1);
  const d = K.drive(c, 2.5); body.connect(d); K.chain(d, K.gain(c, .6), bus);
  const thunk = (w: number, v: number, pan: number) => { K.strike(c, body, w, [[165, .2, .08], [312, .45, .075], [498, .4, .06], [745, .32, .05], [1130, .22, .035], [1720, .14, .025]], { bend: 1.25, bendS: .02, vel: v, pan }); K.noise(c, bus, w, { points: [[0, .0001], [.001, .6 * v], [.03, .0001]], freq: 1700, q: .6, pan }); };
  // key goes down, lever answers
  thunk(t, 1.1, -.2); thunk(t + .055, .75, -.1);
  const bells = [0, 1].map((n) => metal(c, 'desk' + n, 1.2, () => [[1046, .06, .5], [2093, .55, 1.1], [2099, .16, 1], [3170, .16, .7], [4385, .4, .75], [4397, .22, .7], [5610, .16, .4], [6980, .2, .35], [8450, .12, .22], [9900, .08, .15]].map(([f, l, r]) => [f, l * .5, r])));
  for (const [at, v, r] of [[.1, .85, 1], [.225, 1.2, 1.006]]) { bells.forEach((b, n) => hit(c, bus, t + at, b, { vel: v * .9, rate: r, pan: n ? .6 : -.4 })); K.noise(c, bus, t + at, { points: [[0, .0001], [.001, .4], [.01, .0001]], type: 'highpass', freq: 4000 }); }
  // drawer on its rollers, then the wooden stop
  K.noise(c, bus, t + .3, { points: [[0, .0001], [.05, .6], [.25, .95], [.29, .0001]], freq: 520, to: 1000, q: .8, pink: true });
  for (let x = .31; x < .58; x += R(.013, .021)) K.noise(c, bus, t + x, { points: [[0, .0001], [.001, R(.12, .3)], [.009, .0001]], freq: R(900, 2600), q: 1.5, pan: R(-.2, .2) });
  thunk(t + .6, 1.15, .1);
  // coins jump in their trays
  const coin = (i: number) => metal(c, 'coin' + i, .22, () => { const f = R(2900, 4300); return [[f, .3, R(.1, .2)], [f * 1.47 + R(-60, 60), .26, R(.08, .16)], [f * 2.09, .2, R(.06, .12)], [f * 2.56, .14, R(.04, .09)], [f * .52, .06, .05]]; });
  for (let i = 0; i < 34; i++) { const x = Math.random() ** 1.7; hit(c, bus, t + .61 + x * .62, coin(i % 7), { vel: R(.18, .75) * (1 - .7 * x), rate: R(.93, 1.08), pan: R(-.6, .6) }); }
} });

K.add('buzzer', { dur: 1.3, play(c, out, t) {
  const m = master(c, out, .5, .87, 1.5), bus = K.wet(c, m, { secs: .3, bright: 4000, wet: .22 });
  const horn = K.filter(c, 'highpass', 380, .8), end = K.chain(horn, K.filter(c, 'peaking', 720, 1.2, 7), K.filter(c, 'peaking', 1750, 1.6, 8), K.filter(c, 'peaking', 3100, 2, 5), K.filter(c, 'lowpass', 5200, .6), K.gain(c, .42)); end.connect(bus);
  for (const [at, len] of [[0, .24], [.36, .72]]) {
    const w = t + at, g = K.env(c, w, [[0, .0001], [.006, 1], [.03, .82], [len - .025, .78], [len, .0001]], true); g.connect(horn); const dr = [-.85, .85].map((x) => { const d = K.drive(c, 7); K.chain(d, K.pan(c, x), g); return d; });
    for (const [hz, v, pan] of [[110, .42, -.5], [117, .42, .5], [55.3, .16, 0]]) {
      const o = c.createOscillator(); o.type = 'sawtooth'; o.frequency.setValueAtTime(hz * .86, w); o.frequency.exponentialRampToValueAtTime(hz * R(.997, 1.003), w + .025); o.frequency.setValueAtTime(hz, w + len - .05); o.frequency.exponentialRampToValueAtTime(hz * .93, w + len);
      wobble(c, o.frequency, w, len, 25, .7); dr.forEach((d, n) => K.chain(o, K.gain(c, v * (pan * (n - .5) >= 0 ? 1 : .3)), d)); o.start(w); o.stop(w + len + .02);
    }
    // rattle of the membrane, relay click
    K.noise(c, horn, w, { points: [[0, .0001], [.01, .16], [len - .02, .12], [len, .0001]], freq: 2400, q: .7 });
    K.noise(c, bus, w, { points: [[0, .0001], [.001, .5], [.012, .0001]], freq: 2800 });
    K.noise(c, bus, w + len, { points: [[0, .0001], [.001, .2], [.01, .0001]], freq: 2000 });
  }
} });

K.add('chhan', { dur: 2.2, play(c, out, t) {
  const m = master(c, out, 1.1), bus = K.wet(c, m, { secs: .6, bright: 6500, wet: .2 }), body = K.gain(c, 1); K.chain(body, K.drive(c, 3), K.gain(c, .5), bus);
  const bell = (i: number) => metal(c, 'ghungroo' + i, .2, () => { const f = 2500 + ((i * 7) % 12) * 165 + R(-50, 50), r = R(.06, .16); return [[f, .3, r], [f * 1.013, .16, r * .8], [f * R(1.42, 1.56), .22, r * .75], [f * R(1.95, 2.2), .14, r * .55], [f * R(2.5, 2.8), .08, r * .4]]; });
  const ring = (w: number, v: number, side: number) => hit(c, bus, w, bell(Math.floor(R(0, 12))), { vel: v * R(.35, 1), rate: R(.95, 1.06), pan: Math.max(-1, Math.min(1, side + R(-.6, .6))) });
  // left and right foot: [time, strength]
  [[0, 1], [.3, .6], [.45, .72], [.75, 1], [1.05, .55], [1.2, .62], [1.35, .74], [1.5, .82], [1.72, 1.15]].forEach(([at, v], i) => {
    const w = t + at + (i ? R(-.009, .009) : 0), side = i % 2 ? .35 : -.35, n = Math.round(6 + 7 * v);
    K.strike(c, body, w, [[138, .14, .09], [224, .26, .085], [357, .42, .075], [531, .36, .06], [798, .24, .045], [1210, .13, .03]], { bend: 1.35, bendS: .025, vel: v, pan: side * .5 });
    K.noise(c, bus, w, { points: [[0, .0001], [.002, .3 * v], [.03, .0001]], freq: 900, q: .6, pan: side * .5 });
    for (let k = 0; k < n; k++) ring(w + .004 + Math.random() ** 2 * .1, 1.05 * v, side);
    for (let k = 0; k < 3; k++) ring(w + R(.1, .24), .32 * v, side);
  });
} });
