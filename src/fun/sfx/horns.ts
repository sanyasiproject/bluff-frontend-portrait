// Horns and brass: trombone, cycle horn, air horn, truck horn, suspense hit. The same file in both apps.
import { K, type Ctx, type Rows } from './kit';

const rnd = K.rnd;
interface Blow {
  /** hz, loudness and the filter's hz over time */
  pitch: Rows;
  amp: Rows;
  open: Rows;
  dets?: number[];
  levels?: number[];
  spread?: number;
  drive?: number;
  /** [hz, gain, q] */
  formants?: Rows;
  q?: number;
  breath?: number;
  breathHz?: number;
  jitter?: number;
  shake?: number;
  vib?: { hz: number; depth: Rows };
  growl?: { hz: number; depth: Rows };
  pan?: number;
  level?: number;
}
/** the last stage: soft clipping, so the peak never passes 0.9 */
const master = (c: Ctx, out: AudioNode, push: number, top = 0.86) => { const g = K.gain(c, push); K.chain(g, K.drive(c, 1.6), K.gain(c, top), out); return g; };
/** writes [[s, value], ...] onto a parameter with curved ramps */
const draw = (param: AudioParam, t: number, pts: Rows) => { param.setValueAtTime(pts[0][1], t + pts[0][0]); for (const [at, v] of pts.slice(1)) param.exponentialRampToValueAtTime(Math.max(v, 0.0001), t + at); };
/** a slow random wander (noise played very slowly), about hz changes a second */
const wander = (c: Ctx, t: number, end: number, hz: number, depth: number, param: AudioParam) => { const s = c.createBufferSource(); s.buffer = K.noiseBuffer(c); s.loop = true; s.playbackRate.value = hz / c.sampleRate; s.connect(K.gain(c, depth)).connect(param); s.start(t, rnd(0, 2)); s.stop(end); };
const lfo = (c: Ctx, t: number, end: number, type: OscillatorType, hz: number, pts: Rows, param: AudioParam) => { const o = c.createOscillator(); o.type = type; o.frequency.value = hz; const g = c.createGain(); draw(g.gain, t, pts); o.connect(g).connect(param); o.start(t); o.stop(end); return o; };
const rolloff = (n: number, p: number, odd = 1) => Array.from({ length: n }, (_, i) => +((i % 2 ? odd : 1) / (i + 1) ** p).toFixed(4));
/**
 * one blown thing (lips or reed): detuned rich waves → overdrive → formants → a filter that opens with the loudness,
 * and breath that pulses with the reed
 */
const blow = (c: Ctx, out: AudioNode, t: number, { pitch, amp, open, dets = [-6, 5], levels = rolloff(36, 0.75), spread = 0.35, drive = 2, formants = [], q = 0.9, breath = 0.12, breathHz = 2200, jitter = 9, shake = 0.12, vib, growl, pan = 0, level = 1 }: Blow) => {
  const end = t + amp[amp.length - 1][0] + 0.03;
  const mix = K.gain(c, 0.75 / Math.sqrt(dets.length)), puff = c.createGain(); puff.gain.value = 0.5;
  const cents = c.createConstantSource(); cents.offset.value = 0; cents.start(t); cents.stop(end);
  wander(c, t, end, 14, jitter, cents.offset); wander(c, t, end, 70, jitter * 0.5, cents.offset);
  if (vib) lfo(c, t, end, 'sine', vib.hz, vib.depth, cents.offset);
  dets.forEach((d, i) => {
    const o = c.createOscillator(); o.setPeriodicWave(K.wave(c, levels)); draw(o.frequency, t, pitch); o.detune.value = d + rnd(-1.5, 1.5); cents.connect(o.detune);
    K.chain(o, K.pan(c, dets.length > 1 ? spread * ((2 * i) / (dets.length - 1) - 1) : 0), mix); if (!i) o.connect(K.gain(c, 0.5)).connect(puff.gain); o.start(t); o.stop(end);
  });
  const vca = c.createGain(); draw(vca.gain, t, amp.map(([a, v]) => [a, Math.max(v, 0.0001)]));
  const body = c.createGain(); body.gain.value = 1; wander(c, t, end, 25, shake, body.gain);
  if (growl) { lfo(c, t, end, 'sawtooth', growl.hz, growl.depth, body.gain); }
  const lp = K.filter(c, 'lowpass', 1000, q); draw(lp.frequency, t, open);
  const peaks = formants.map(([hz, gain, fq]) => K.filter(c, 'peaking', hz, fq ?? 3, gain));
  const n = c.createBufferSource(); n.buffer = K.noiseBuffer(c, true); n.loop = true; n.start(t, rnd(0, 2)); n.stop(end);
  K.chain(n, K.filter(c, 'bandpass', breathHz, 0.6), puff, K.gain(c, breath * 4), body);
  K.chain(mix, K.drive(c, drive), body); K.chain(body, ...peaks, lp, vca, K.gain(c, level), K.pan(c, pan), out);
  return lp;
};

K.add('trombone', { dur: 2.65, play(c, out, t) {
  const bus = K.wet(c, master(c, out, 0.375, 0.96), { secs: 0.7, bright: 5000, wet: 0.22 });
  const at = [0, 0.4 + rnd(-0.01, 0.01), 0.8 + rnd(-0.01, 0.02), 1.22], f = [293.7, 277.2, 261.6, 246.9];
  const pitch = [[0, f[0] * 0.93], [0.06, f[0] * 1.01]], amp = [[0, 0.0001]], open = [[0, 380]];
  for (let i = 0; i < 4; i++) {
    const a = at[i], e = i < 3 ? at[i + 1] : 2.42;
    amp.push([a + 0.015, 0.25], [a + 0.06, 0.9], [a + 0.14, 0.75]); open.push([a + 0.02, 450], [a + 0.11, 2900], [a + 0.2, 2300]);
    if (i < 3) { pitch.push([a + 0.14, f[i]], [e - 0.1, f[i] * 0.98], [e + 0.045, f[i + 1] * 1.012]); amp.push([e - 0.09, 0.55], [e - 0.012, 0.2]); open.push([e - 0.07, 800], [e - 0.01, 480]); }
    else { pitch.push([a + 0.5, f[3]], [e - 0.35, f[3] * 0.94], [e, f[3] * 0.8]); amp.push([e - 0.55, 0.7], [e - 0.15, 0.25], [e, 0.0001]); for (const [s, v] of [[0.42, 1100], [0.6, 2300], [0.8, 950], [0.96, 1800], [1.12, 650], [1.2, 420]]) open.push([a + s, v]); }
  }
  blow(c, bus, t, { pitch, amp, open, dets: [-5, 4], spread: 0.5, levels: rolloff(40, 0.6), drive: 2.4, q: 3.2, formants: [[520, 5, 2], [1250, 7, 2.5], [2500, 5, 3]], breath: 0.3, breathHz: 1900, jitter: 11,
    vib: { hz: 4.6, depth: [[0, 3], [1.4, 5], [1.75, 55], [2.4, 80]] }, growl: { hz: 31, depth: [[0, 0.02], [1.3, 0.04], [1.7, 0.42], [2.4, 0.6]] } });
  for (let i = 0; i < 4; i++) { K.noise(c, bus, t + at[i], { points: [[0, 0.001], [0.008, 0.2], [0.07, 0.001]], freq: 1300, to: 2600, q: 0.7, pan: 0.1 }); }
  K.noise(c, bus, t + 2.2, { points: [[0, 0.001], [0.1, 0.05], [0.33, 0.001]], freq: 1500, q: 0.5, pink: true });
} });

K.add('horn', { dur: 1.6, play(c, out, t) {
  const bus = K.wet(c, master(c, out, 0.4, 0.97), { secs: 0.45, bright: 6500, wet: 0.2 });
  const squeeze = (at: number, len: number, f: number, pan: number) => {
    const s = t + at;
    blow(c, bus, s, { pitch: [[0, f * 0.72], [0.022, f * 1.16], [0.06, f], [len * 0.5, f * 0.97], [len * 0.82, f * 0.86], [len, f * 0.58]], amp: [[0, 0.0001], [0.008, 0.5], [0.03, 1], [len * 0.55, 0.8], [len * 0.84, 0.4], [len, 0.0001]], open: [[0, 1500], [0.03, 6500], [len * 0.6, 4600], [len, 1100]],
      dets: [-9, 8], spread: 0.6, levels: rolloff(30, 0.45, 0.7), drive: 3, formants: [[330, -6, 1], [900, 13, 4], [1700, 12, 5], [2600, 11, 5]], breath: 0.34, breathHz: 2800, jitter: 16, shake: 0.16, growl: { hz: 47, depth: [[0, 0.1], [len * 0.5, 0.05], [len, 0.35]] }, pan, level: 0.6 });
    K.noise(c, bus, s, { points: [[0, 0.001], [0.006, 0.35], [0.05, 0.03], [len, 0.001]], freq: 2600, to: 1500, q: 0.6, pan });
    // the rubber creaks, then the bulb sucks its air back in
    K.noise(c, bus, s + len + 0.01, { points: [[0, 0.001], [0.06, 0.3], [0.13, 0.18], [0.27, 0.001]], freq: 700, to: 2100, q: 1.6, pan: pan + 0.15 });
    K.strike(c, bus, s + len + 0.2, [[410, 0.05, 0.05], [690, 0.04, 0.04], [1130, 0.03, 0.03]], { bend: 1.3, pan });
  };
  const f = rnd(318, 334); squeeze(0, 0.25, f * 1.02, -0.08); squeeze(0.46, 0.85, f, 0.06);
} });

K.add('airhorn', { dur: 2.4, play(c, out, t) {
  const bus = K.wet(c, master(c, out, 0.6, 0.9), { secs: 0.9, bright: 5500, wet: 0.2 });
  const press = c.createGain(); press.gain.setValueAtTime(0.75, t); const crush = K.drive(c, 2.6); crush.connect(press).connect(K.filter(c, 'highpass', 260)).connect(K.filter(c, 'peaking', 1500, 1.2, 5)).connect(bus);
  for (const [at, len] of [[0, 0.52], [0.63, 0.13], [0.84, 0.13], [1.07, 0.78]]) {
    const s = t + at + (at ? rnd(-0.006, 0.006) : 0); press.gain.setValueAtTime(0.75, s); press.gain.setValueAtTime(0.75, s + 0.035); press.gain.exponentialRampToValueAtTime(0.14, s + 0.1); press.gain.linearRampToValueAtTime(0.12, s + len);
    [[438, -0.5], [521, 0.4], [554, -0.15], [662, 0.55]].forEach(([hz, pan], i) => { const lag = i * 0.004 + rnd(0, 0.004), f = hz * rnd(0.996, 1.004);
      blow(c, crush, s + lag, { pitch: [[0, f * 0.8], [0.025, f * 1.012], [0.07, f], [len, f * 0.99], [len + 0.09, f * 0.8]], amp: [[0, 0.0001], [0.012, 0.8], [0.03, 1], [len, 0.85], [len + 0.03, 0.25], [len + 0.1, 0.0001]], open: [[0, 1400], [0.03, 7500], [len, 6000], [len + 0.1, 900]],
        dets: [-7, 7], spread: 0.5, levels: rolloff(26, 0.5), drive: 4, formants: [[950, 5, 2], [2300, 6, 2]], breath: 0.12, breathHz: 3500, jitter: 6, shake: 0.1, pan: pan * 0.9, level: 0.3 }); });
    K.noise(c, bus, s - 0.004, { points: [[0, 0.001], [0.008, 0.3], [0.05, 0.05], [len, 0.03], [len + 0.16, 0.001]], freq: 4200, q: 0.5, pan: 0.1 });
  }
} });

K.add('truckhorn', { dur: 2.3, play(c, out, t) {
  const last = master(c, out, 0.34, 0.98), bus = K.wet(c, last, { secs: 0.8, bright: 5000, wet: 0.18 });
  // the road answers: two darker, later copies, one on each side
  for (const [s, v, x] of [[0.17, 0.2, -0.7], [0.29, 0.13, 0.75]]) { const d = c.createDelay(1); d.delayTime.value = s; K.chain(bus, d, K.filter(c, 'lowpass', 2300), K.pan(c, x), K.gain(c, v), last); }
  // [start, length, trumpets]
  const tune: [number, number, number[]][] = [[0, 0.11, [587]], [0.14, 0.11, [831]], [0.28, 0.17, [698]], [0.5, 0.08, [988]], [0.61, 0.08, [988]], [0.73, 0.15, [740]], [0.93, 0.13, [622]], [1.11, 0.68, [587, 880]]];
  for (const [at, len, fs] of tune) { const s = t + at + rnd(-0.005, 0.005);
    fs.forEach((hz, i) => { const f = hz * rnd(0.993, 1.007), pan = fs.length > 1 ? i * 0.5 - 0.25 : (hz - 780) / 700, long = len > 0.4;
      blow(c, bus, s + i * 0.007, { pitch: [[0, f * 0.86], [0.022, f * 1.015], [0.05, f], [len, f * 0.992], [len + 0.06, f * 0.86]], amp: [[0, 0.0001], [0.01, 0.8], [0.032, 1.35], [0.075, 0.7], [len, 0.6], [len + 0.025, 0.2], [len + 0.08, 0.0001]], open: [[0, 1200], [0.03, 6800], [len, 5000], [len + 0.08, 900]],
        dets: [-8, 6], spread: 0.55, levels: rolloff(24, 0.55), drive: 3.2, formants: [[780, 4, 1.5], [1650, 6, 2.5], [3100, 5, 3]], breath: 0.16, breathHz: 3000, jitter: 10, shake: 0.12, pan, level: fs.length > 1 ? 0.5 : 0.62, vib: long ? { hz: 7.5, depth: [[0, 2], [0.25, 6], [len, 32]] } : undefined }); });
    // air valve: a click as it opens, a puff as it shuts
    K.strike(c, bus, s - 0.004, [[1900, 0.12, 0.018], [2870, 0.1, 0.014], [4300, 0.07, 0.01]], { pan: 0.2 });
    K.noise(c, bus, s + len, { points: [[0, 0.001], [0.012, 0.13], [0.09, 0.001]], freq: 3800, to: 2200, q: 0.6, pan: -0.1 });
  }
  K.noise(c, bus, t + 1.82, { points: [[0, 0.001], [0.02, 0.14], [0.3, 0.001]], freq: 4500, to: 2000, q: 0.5 });
} });

K.add('dundun', { dur: 2.85, play(c, out, t) {
  const bus = K.wet(c, (() => { const g = K.filter(c, 'highpass', 150, 0.6); K.chain(g, K.filter(c, 'peaking', 900, 0.6, 5), master(c, out, 0.35, 0.95)); return g; })(), { secs: 1.3, bright: 5500, wet: 0.3 });
  const timp = K.gain(c, 0.55); timp.connect(K.drive(c, 6)).connect(K.filter(c, 'highpass', 190)).connect(K.filter(c, 'lowpass', 2600)).connect(K.gain(c, 0.7)).connect(bus);
  const hit = (at: number, len: number, brass: number[], strings: number[], drum: number, vel: number) => { const s = t + at, long = len > 0.5;
    brass.forEach((f, i) => blow(c, bus, s + rnd(0, 0.012), { pitch: [[0, f * 0.96], [0.04, f * 1.006], [0.1, f], [len, f * (long ? 0.985 : 1)]], amp: long ? [[0, 0.0001], [0.03, 1.2], [0.2, 0.36], [0.65, 0.54], [len * 0.7, 0.36], [len, 0.0001]] : [[0, 0.0001], [0.025, 1], [len * 0.5, 0.6], [len, 0.0001]], open: long ? [[0, 400], [0.05, 4200], [0.3, 1800], [0.65, 3000], [len, 500]] : [[0, 400], [0.04, 3400], [len, 700]],
      dets: [-8, 0, 7], spread: 0.7, levels: rolloff(44, 0.55), drive: 2.6, formants: [[450, 4, 1.5], [1100, 5, 2]], breath: 0.12, breathHz: 1500, jitter: 8, shake: 0.12, pan: (i / brass.length - 0.4) * 0.8, level: 0.4 * vel, growl: { hz: 24 + i * 3, depth: [[0, 0.04], [len, long ? 0.14 : 0.04]] } }));
    // the strings: every desk bows its own fast tremble
    strings.forEach((f) => { const e = s + len, g = K.env(c, s, long ? [[0, 0.0001], [0.05, 1.1], [0.3, 0.7], [0.75, 1], [len * 0.7, 0.75], [len, 0.0001]] : [[0, 0.0001], [0.02, 0.9], [len, 0.0001]]), trem = K.gain(c, 1);
      lfo(c, s, e, 'triangle', rnd(11, 14.5), [[0, 0.05], [0.12, long ? 0.4 : 0.1], [len, 0.55]], trem.gain); wander(c, s, e, 40, 0.3, trem.gain);
      for (const d of [-13, -4, 6, 14]) { const o = c.createOscillator(); o.type = 'sawtooth'; o.frequency.value = f; o.detune.value = d + rnd(-3, 3); wander(c, s, e, 12, 12, o.detune); K.chain(o, K.pan(c, rnd(-0.8, 0.8)), K.gain(c, 0.11 * vel), trem); o.start(s); o.stop(e); }
      K.chain(trem, K.filter(c, 'highpass', 300), K.filter(c, 'peaking', 2700, 1.5, 6), K.filter(c, 'lowpass', 6500), g, bus); });
    K.noise(c, bus, s, { points: [[0, 0.001], [0.03, 0.1 * vel], [len, 0.001]], freq: 3200, q: 0.5, pink: true });
    // timpani: skin modes and the felt stick
    K.strike(c, timp, s, [[1, 0.5, 1], [1.5, 0.38, 0.85], [1.99, 0.28, 0.7], [2.44, 0.2, 0.5], [2.9, 0.15, 0.4], [3.4, 0.1, 0.28], [4.15, 0.08, 0.2], [5.3, 0.06, 0.12]].map(([m, v, r]) => [drum * m, v * vel, r * (long ? 1.5 : 0.4)]), { bend: 1.09, bendS: 0.07 });
    K.noise(c, timp, s, { points: [[0, 0.001], [0.004, 0.5 * vel], [0.05, 0.001]], freq: 700, q: 0.6, pink: true });
    K.noise(c, bus, s, { points: [[0, 0.001], [0.003, 0.3 * vel], [0.03, 0.001]], freq: 1900, q: 0.7 });
  };
  hit(0, 0.24, [110, 164.8, 261.6], [440, 523.3, 659.3], 110, 0.92);
  hit(0.37, 0.24, [110, 164.8, 261.6], [440, 523.3, 659.3], 110, 0.97);
  hit(0.8, 1.6, [87.3, 174.6, 246.9, 311.1], [493.9, 622.3, 698.5, 987.8], 87.3, 1);
  // timpani roll under the long one
  for (let x = 1.05; x < 2.2; x += rnd(0.065, 0.08)) K.strike(c, timp, t + x, [[87.3, 0.13, 0.25], [131, 0.1, 0.2], [174, 0.08, 0.16], [213, 0.06, 0.12]], { vel: 1.1 - Math.abs(x - 1.5) * 0.9, bend: 1.03 });
} });
