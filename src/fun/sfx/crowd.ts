// Crowd and night sounds: every event is computed sample by sample into one buffer (light for a phone), then played in a room. The same file in both apps.
import { K, type Ctx, type Rows, type Wet } from './kit';

/** both sides of a sound, written sample by sample */
interface Stage { sr: number; n: number; buf: AudioBuffer; L: Float32Array; R: Float32Array }
interface Voice { secs: number; f0: Rows; av: Rows; ah: Rows; F: Rows[]; rough: number; tilt: number; air: number }

const R = K.rnd, PI2 = Math.PI * 2;
/** value of [[time, value], ...] at x, straight lines between */
const at = (p: Rows, x: number) => { if (x <= p[0][0]) return p[0][1]; for (let i = 1; i < p.length; i++) if (x < p[i][0]) { const a = p[i - 1], b = p[i]; return a[1] + ((b[1] - a[1]) * (x - a[0])) / (b[0] - a[0]); } return p[p.length - 1][1]; };
/** the same with round corners */
const glide = (p: Rows, x: number) => { let v = 0; for (const [d, w] of [[-0.024, 1], [-0.012, 2], [0, 3], [0.012, 2], [0.024, 1]]) v += w * at(p, x + d); return v / 9; };
/** slow random walk between about -1 and 1, changing hz times a second */
const drift = (sr: number, hz: number) => { let a = R(-1, 1), b = R(-1, 1), x = 0; return () => { x += hz / sr; if (x >= 1) { x -= 1; a = b; b = R(-1, 1); } const s = x * x * (3 - 2 * x); return a + (b - a) * s; }; };
/** resonator (one formant) */
const reso = (sr: number) => { let a = 1, b = 0, c = 0, y1 = 0, y2 = 0; return { set(f: number, bw: number) { c = -Math.exp((-PI2 * bw) / sr); b = 2 * Math.exp((-Math.PI * bw) / sr) * Math.cos((PI2 * f) / sr); a = 1 - b - c; }, run(x: number) { const y = a * x + b * y1 + c * y2; y2 = y1; y1 = y; return y; } }; };
/** noise band: a resonator that lets no bass through, same height at every width */
const band = (sr: number) => { let g = 0, b = 0, c = 0, y1 = 0, y2 = 0, x1 = 0, x2 = 0; return { set(f: number, bw: number) { c = -Math.exp((-PI2 * bw) / sr); b = 2 * Math.exp((-Math.PI * bw) / sr) * Math.cos((PI2 * f) / sr); g = (1 + c) / 2; }, run(x: number) { const y = g * (x - x2) + b * y1 + c * y2; x2 = x1; x1 = x; y2 = y1; y1 = y; return y; } }; };
const stage = (c: Ctx, secs: number): Stage => { const sr = c.sampleRate, n = Math.ceil(sr * secs), buf = c.createBuffer(2, n, sr); return { sr, n, buf, L: buf.getChannelData(0), R: buf.getChannelData(1) }; };
/** puts a mono piece on the stage: place left/right by level and by a tiny delay, dark = one-pole lowpass for distance */
const mix = (s: Stage, mono: Float32Array, start: number, level: number, pan: number, dark = 0, late = 0.0005) => { const gl = level * Math.cos(((pan + 1) * Math.PI) / 4), gr = level * Math.sin(((pan + 1) * Math.PI) / 4), d = Math.round(pan * late * s.sr), i0 = Math.floor(start * s.sr), k = dark ? 1 - Math.exp((-PI2 * dark) / s.sr) : 1; let y = 0; for (let i = 0; i < mono.length; i++) { y += k * (mono[i] - y); const l = i0 + i + Math.max(0, d), r = i0 + i + Math.max(0, -d); if (l >= 0 && l < s.n) s.L[l] += y * gl; if (r >= 0 && r < s.n) s.R[r] += y * gr; } };
const normal = (m: Float32Array, rms: number) => { let e = 0, k = 0; for (const v of m) if (Math.abs(v) > 1e-5) { e += v * v; k++; } const g = rms / Math.sqrt(e / Math.max(1, k) + 1e-12); for (let i = 0; i < m.length; i++) m[i] *= g; return m; };
/** plays the stage in a room, evened out to level, with a soft ceiling */
const show = (c: Ctx, out: AudioNode, t: number, s: Stage, { peak, drive = 1.2, top = 0.9, room }: { peak: number; drive?: number; top?: number; room: Wet }) => { let p = 0; for (let i = 0; i < s.n; i++) p = Math.max(p, Math.abs(s.L[i]), Math.abs(s.R[i])); const src = c.createBufferSource(); src.buffer = s.buf; const lim = K.drive(c, drive); lim.connect(K.gain(c, top)).connect(out); K.chain(src, K.gain(c, peak / (p || 1)), K.wet(c, lim, room)); src.start(t); };
/** one human voice. o: secs, f0 [[t,hz]], av voice level, ah breath level, F formants [[ [t,hz].. ] x5], rough, tilt */
const voice = (sr: number, o: Voice) => {
  const n = Math.floor(o.secs * sr), m = new Float32Array(n), rs = o.F.map(() => reso(sr)), bw = [90, 110, 160, 230, 300], j = drift(sr, 38), v = drift(sr, 7); let ph = Math.random(), f0 = 200, av = 0, ah = 0, shim = 1, y = 0, hp = 0, q1 = 0, air = 0;
  const tilt = 1 - Math.exp((-PI2 * o.tilt) / sr);
  for (let i = 0; i < n; i++) {
    const x = i / sr;
    if (i % 48 === 0) { f0 = at(o.f0, x); av = at(o.av, x); ah = at(o.ah, x); o.F.forEach((f, k) => rs[k].set(Math.min(at(f, x), sr * 0.46), bw[k] * (1 + ah * 0.6))); }
    ph += (f0 * (1 + 0.012 * v() + o.rough * j())) / sr; if (ph >= 1) { ph -= 1; shim = 1 + R(-1, 1) * 0.12; }
    const g = ph < 0.42 ? 0.48 * Math.sin((Math.PI * ph) / 0.42) : ph < 0.62 ? -Math.sin((Math.PI / 2) * ((ph - 0.42) / 0.2)) : 0;
    const w = Math.random() * 2 - 1, breath = (w - 0.6 * hp) * (av > 0.05 ? (ph < 0.62 ? 1 : 0.35) : 0.8); hp = w;
    y += tilt * (g * shim * av - y); let q = y + breath * ah * 0.35; for (const r of rs) q = r.run(q); air += 0.35 * (breath - air); m[i] = q - 0.8 * q1 + (breath - air) * ah * o.air; q1 = q;
  }
  return m;
};

K.add('crickets', { dur: 2.8, play(c, out, t) {
  const s = stage(c, 2.6), sr = s.sr;
  const chirp = (hz: number, pulses: number, len: number, gap: number, soft: number) => { // wing strokes: each pulse swells, sags a little in pitch, with a rasp on it
    const m = new Float32Array(Math.ceil((pulses * (len + gap) + 0.02) * sr)); let ph = 0;
    for (let k = 0; k < pulses; k++) { const l = len * R(0.88, 1.12) * (k ? 1 : 0.8), n = Math.floor(l * sr), i0 = Math.floor((k * (len + gap) + R(0, 0.002)) * sr), lv = [0.55, 0.85, 1, 0.95, 0.85][k] * R(0.88, 1.08), f = hz * (1 + R(-0.006, 0.006)), rasp = drift(sr, 900), wob = drift(sr, 260), teeth = R(120, 190); let nz = 0;
      for (let i = 0; i < n; i++) { const x = i / n, e = Math.sin(Math.PI * Math.pow(x, 0.72)) ** 1.3; ph += (PI2 * f * (1.018 - 0.045 * x + 0.012 * wob())) / sr; nz += 0.5 * (Math.random() * 2 - 1 - nz); const am = 1 + 0.32 * rasp() + 0.14 * Math.sin((PI2 * teeth * i) / sr); m[i0 + i] += lv * e * am * (Math.sin(ph) + soft * 0.13 * Math.sin(2 * ph + 0.6) + soft * 0.05 * Math.sin(3 * ph) + 0.1 * nz * (1.6 - e)); } }
    return m;
  };
  const near = R(-0.35, 0.35), herd = [{ hz: R(4080, 4300), lv: 1, pan: near, every: R(0.5, 0.58), p: 4, first: 0.12, dark: 0 }];
  const n = 7; for (let i = 0; i < n; i++) { const far = R(0.2, 1); herd.push({ hz: 3800 + (1400 * (i + R(0.1, 0.9))) / n, lv: 0.4 - 0.26 * far, pan: ((i % 2 ? 1 : -1) * (0.15 + 0.6 * Math.random())), every: R(0.36, 0.85), p: 3 + Math.floor(R(0, 3)), first: R(0, 0.5), dark: 9000 - 5000 * far }); }
  for (const h of herd) { const len = R(0.017, 0.025), gap = R(0.013, 0.02); for (let x = h.first; x < 2.35; x += h.every * R(0.9, 1.12)) if (h.lv === 1 || Math.random() > 0.08) mix(s, chirp(h.hz, Math.max(3, Math.min(5, h.p + Math.round(R(-0.7, 0.7)))), len, gap, h.lv === 1 ? 1 : 0.4), x, h.lv * R(0.82, 1), h.pan, h.dark, 0); }
  show(c, out, t, s, { peak: 0.95, drive: 0.9, top: 0.87, room: { secs: 0.6, bright: 7000, wet: 0.2 } });
  const air = [[0, 0.0001], [0.15, 1], [2.3, 1], [2.72, 0.0001]];
  K.noise(c, out, t, { points: air.map(([a, v]) => [a, v * 0.05]), type: 'bandpass', freq: 520, q: 0.4, pink: true });
  K.noise(c, out, t, { points: air.map(([a, v]) => [a, v * 0.012]), type: 'bandpass', freq: 5200, q: 0.8 });
} });

K.add('clap', { dur: 2.8, play(c, out, t) {
  const s = stage(c, 2.45), sr = s.sr;
  const clap = (f: number, len: number, flesh: number) => { // two palms: a sharp edge, then the air between the hands ringing for a moment
    const n = Math.floor(len * 5 * sr), m = new Float32Array(n), a = band(sr), b = band(sr); a.set(f, f * 0.42); b.set(f * R(1.9, 2.5), f * 0.9); const d = len / 2.6; let e2 = 0;
    for (let i = 0; i < n; i++) { const x = i / sr, w = Math.random() * 2 - 1, e = Math.min(1, x / 0.0006) * (Math.exp(-x / d) + 0.05 * Math.exp(-x / (d * 5))); e2 = w * e; m[i] = a.run(e2) * 1.5 + b.run(e2) * 0.6 * flesh + e2 * 0.1 * Math.exp(-x / 0.0012); }
    return normal(m, 0.2); };
  const people = 56; for (let i = 0; i < people; i++) {
    const near = i < 6, f = 700 * Math.pow(4, Math.random()), tempo = R(2.5, 4.5), pan = near ? R(-0.4, 0.4) : R(-0.62, 0.62), lv = near ? R(0.6, 0.85) : R(0.16, 0.5), begin = near ? R(0, 0.22) : 0.05 + 0.6 * Math.random() ** 1.5, stop = near && i < 3 ? R(2.15, 2.4) : 1.6 + 0.8 * Math.random() ** 0.75, dark = near ? 9500 : R(3500, 7500), flesh = R(0.4, 1.2);
    for (let x = begin; x < stop; x += (1 / tempo) * R(0.93, 1.07)) mix(s, clap(f * R(0.92, 1.09), R(0.006, 0.012), flesh), x, lv * R(0.7, 1.1) * Math.min(1, 0.6 + (x - begin) * 1.6) * (x > 1.7 ? 1 - (x - 1.7) * 0.85 : 1), pan, dark);
  }
  for (let i = 0; i < 4; i++) { const g = i % 2 ? 1.16 : 1, b = [0.45, 0.72, 1.0, 1.25][i] + R(-0.07, 0.07), len = R(0.65, 0.95), base = (g > 1 ? 330 : 205) * R(0.9, 1.1), up = R(1.6, 2.0);
    const m = voice(sr, { secs: len, f0: [[0, base], [len * 0.55, base * up], [len * 0.8, base * up * 0.98], [len, base * up * 0.75]], av: [[0, 0], [0.06, 0.8], [len * 0.6, 1], [len, 0]], ah: [[0, 0.1], [0.1, 0.6], [len, 0.5]], F: [[[0, 330 * g], [len * 0.5, 430 * g], [len, 380 * g]], [[0, 640 * g], [len * 0.5, 880 * g], [len, 700 * g]], [[0, 2400 * g], [len, 2550 * g]], [[0, 3300 * g]], [[0, 4100 * g]]], rough: 0.045, tilt: 7000, air: 0.05 });
    mix(s, normal(m, 0.1), b, R(0.22, 0.36), R(-0.7, 0.7), 5500); }
  show(c, out, t, s, { peak: 1.6, drive: 1.6, top: 0.9, room: { secs: 0.9, bright: 5200, wet: 0.4 } });
} });

K.add('seeti', { dur: 2, play(c, out, t) {
  const s = stage(c, 1.5), sr = s.sr;
  const whistle = (secs: number, pitch: Rows, level: Rows, flut: number) => { // a hard jet of air: tone + turbulence riding on the same pitch
    const n = Math.floor(secs * sr), m = new Float32Array(n), r1 = band(sr), r2 = band(sr), slow = drift(sr, 24), fast = drift(sr, 170), amp = drift(sr, 60); let ph = 0, f = 2000, lv = 0;
    const fl = R(24, 31);
    for (let i = 0; i < n; i++) { const x = i / sr; if (i % 24 === 0) { f = glide(pitch, x) * (1 + 0.006 * slow()); lv = at(level, x); r1.set(f, 330); r2.set(f * 1.5, 1900); }
      const tr = Math.sin(PI2 * fl * x), w = Math.random() * 2 - 1; ph += (PI2 * f * (1 + 0.005 * fast() + flut * 0.018 * tr)) / sr;
      const a = lv * (1 + 0.16 * amp() + 0.07 * fast() + flut * 0.3 * tr), on = 0.5 + 0.9 * Math.exp(-x / 0.018);
      m[i] = a * (0.86 * Math.sin(ph) + 0.09 * Math.sin(2 * ph + 0.4) + 0.035 * Math.sin(3 * ph + 1)) + Math.sqrt(Math.max(0, lv)) * on * (r1.run(w) * 1.3 + r2.run(w) * 0.32); }
    return m; };
  const k = R(0.95, 1.05), k2 = R(0.92, 1.06);
  mix(s, whistle(0.52, [[0, 1750 * k], [0.07, 2900 * k], [0.2, 3060 * k], [0.29, 2050 * k], [0.34, 2120 * k], [0.43, 3150 * k], [0.52, 2700 * k]], [[0, 0], [0.012, 0.35], [0.055, 1], [0.1, 0.5], [0.2, 0.42], [0.29, 0.22], [0.36, 0.4], [0.42, 0.85], [0.47, 0.4], [0.52, 0]], 0.3), 0.01, 0.95, R(-0.4, -0.25), 0, 0);
  let x = 0.5 + R(0, 0.05); for (let i = 0; i < 2; i++) { const d = i ? 0.24 : 0.14; mix(s, whistle(d, [[0, 1900 * k2], [d * 0.45, 2500 * k2], [d * 0.8, 2620 * k2], [d, 2250 * k2]], [[0, 0], [0.01, 0.35], [d * 0.45, 0.8], [d * 0.8, 0.45], [d, 0]], 0.15), x, 0.62, R(0.35, 0.5), 5500, 0); x += d + 0.05; }
  mix(s, whistle(0.56, [[0, 2000], [0.06, 2760], [0.3, 2850], [0.42, 3180], [0.56, 1850]], [[0, 0], [0.015, 0.35], [0.06, 0.9], [0.12, 0.5], [0.34, 0.5], [0.42, 0.8], [0.5, 0.25], [0.56, 0]], 1), 0.88 + R(0, 0.05), 0.8, R(-0.05, 0.15), 8000, 0);
  show(c, out, t, s, { peak: 0.8, drive: 0.5, top: 0.9, room: { secs: 0.8, bright: 6500, wet: 0.4 } });
} });
