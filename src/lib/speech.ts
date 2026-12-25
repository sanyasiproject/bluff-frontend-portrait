import { loadPref, savePref } from './storage';
import type { VoiceMood } from '../types';

/** cute: a soft girl's voice pitched up, for Ludo's quick lines and everything else */
export type VoiceGender = 'female' | 'male' | 'cute';

// Uses the browser's built-in text-to-speech, so no audio files or paid service
const synth: SpeechSynthesis | null = 'speechSynthesis' in window ? window.speechSynthesis : null;

// Browsers don't expose a voice's gender, so match well-known voice names (iPhone, Android, Mac, Windows, Chrome)
const FEMALE =
  /female|woman|samantha|veena|lekha|heera|neerja|swara|kalpana|aditi|raveena|zira|karen|moira|tessa|fiona|serena|victoria|allison|\bava\b|susan|kate|hazel|catherine|libby|sonia|jenny|aria|google us english|google हिन्दी/i;
const MALE =
  /\bmale\b|rishi|\bravi\b|prabhat|hemant|madhur|daniel|\balex\b|fred|david|\bmark\b|james|george|ryan|\bguy\b|\btom\b|aaron|arthur|gordon|oliver|ralph/i;
// Apple's novelty voices sound silly for announcements
const NOVELTY =
  /bad news|good news|bells|boing|bubbles|cellos|wobble|zarvox|trinoids|whisper|jester|organ|superstar|albert|bahh|grandma|grandpa|junior|eddy|\bflo\b|reed|rocko|sandy|shelley/i;
const LANGS = ['en-IN', 'en-GB', 'en-US', 'en', 'hi-IN'];
// natural-sounding voices (neural, enhanced, premium) sound far less robotic than the basic ones
const NATURAL = /natural|neural|enhanced|premium|siri|google|online/i;
// emoji are read out as their names ("pleading face"), so they're dropped before speaking
const EMOJI = /[\p{Extended_Pictographic}\u{1F3FB}-\u{1F3FF}\uFE0F\u200D]/gu;

const saved = loadPref('voice');
// nobody picked yet: the cute voice
let gender: VoiceGender = saved === 'male' ? 'male' : saved === 'female' ? 'female' : 'cute';
/** the voice family to match: cute uses a girl's voice */
const family = (): 'female' | 'male' => (gender === 'male' ? 'male' : 'female');
let voice: SpeechSynthesisVoice | null = null;
/** a Hindi voice for lines written in Devanagari; null when the phone has none */
let hiVoice: SpeechSynthesisVoice | null = null;
let enabled = loadPref('sound') !== 'off';
let unlocked = false;
let queued = 0;
const listeners = new Set<() => void>();

function genderOf(v: SpeechSynthesisVoice): 'female' | 'male' | null {
  if (FEMALE.test(v.name)) return 'female';
  if (MALE.test(v.name)) return 'male';
  return null;
}

function langRank(v: SpeechSynthesisVoice): number {
  const lang = v.lang.replace('_', '-');
  const i = LANGS.findIndex((l) => (l.length === 2 ? lang.startsWith(l) : lang === l));
  return i === -1 ? 99 : i;
}

/** wanted gender first, then unknown, then the other; Indian English before other English */
function pickVoice(): void {
  const genderRank = (v: SpeechSynthesisVoice) => {
    const g = genderOf(v);
    return g === family() ? 0 : g === null ? 1 : 2;
  };
  const natural = (v: SpeechSynthesisVoice) => (NATURAL.test(v.name) ? 0 : 1);
  const voices = (synth?.getVoices() ?? []).filter((v) => langRank(v) < 99 && !NOVELTY.test(v.name));
  voices.sort((a, b) => genderRank(a) - genderRank(b) || natural(a) - natural(b) || langRank(a) - langRank(b));
  voice = voices[0] ?? null;
  // Hindi lines: a real Hindi voice reads Devanagari naturally (an English voice would spell it out)
  const hindi = (synth?.getVoices() ?? []).filter((v) => v.lang.replace('_', '-').toLowerCase().startsWith('hi') && !NOVELTY.test(v.name));
  hindi.sort((a, b) => genderRank(a) - genderRank(b) || natural(a) - natural(b));
  hiVoice = hindi[0] ?? null;
}

/** many Android phones have one voice per language, so without a matching voice the pitch alone makes Boy and Girl clearly different */
function pitch(): number {
  const g = voice ? genderOf(voice) : null;
  // cute: a girl's voice lifted well up, kept below the chipmunk range
  if (gender === 'cute') return g === 'female' ? 1.5 : g === null ? 1.6 : 1.85;
  if (g === gender) return 1;
  if (g === null) return gender === 'female' ? 1.15 : 0.6;
  return gender === 'female' ? 1.35 : 0.55;
}

if (synth) {
  pickVoice();
  synth.onvoiceschanged = () => {
    pickVoice();
    listeners.forEach((fn) => fn());
  };
}

/** the voice that explains a game: Hindi, or English with Indian English first */
export function teachVoice(lang: 'en' | 'hi'): SpeechSynthesisVoice | null {
  if (lang === 'hi') return hiVoice;
  const rank = (v: SpeechSynthesisVoice) => langRank(v) * 10 + (NATURAL.test(v.name) ? 0 : 5) + (genderOf(v) === family() ? 0 : 1);
  const english = (synth?.getVoices() ?? []).filter((v) => /^en/i.test(v.lang) && !NOVELTY.test(v.name));
  return english.sort((a, b) => rank(a) - rank(b))[0] ?? null;
}

export const isSoundOn = () => enabled;

export function setSoundOn(on: boolean): void {
  enabled = on;
  savePref('sound', on ? 'on' : 'off');
  if (!on) synth?.cancel();
}

export const getVoiceGender = () => gender;

export function setVoiceGender(next: VoiceGender): void {
  gender = next;
  savePref('voice', next);
  pickVoice();
}

/** returns an unsubscribe function; voices load late on some browsers */
export function onVoicesChanged(fn: () => void): () => void {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

/** iPhones only allow speech after a tap, so speak a silent line on the first tap */
export function unlockSpeech(): void {
  if (!synth || unlocked) return;
  unlocked = true;
  const u = new SpeechSynthesisUtterance(' ');
  u.volume = 0;
  synth.speak(u);
}

/** a small pitch step per speaker id, so each player at the table sounds a little different */
export function voiceShiftOf(id: string): number {
  let h = 0;
  for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) >>> 0;
  return [0.9, 0.95, 1, 1.05, 1.1][h % 5];
}

/** force plays even when muted (used by the voice test button); shift scales the pitch (one speaker's own step) */
export function speak(text: string, force = false, shift = 1): void {
  text = text.replace(EMOJI, '').replace(/\s+/g, ' ').trim();
  if (!synth || (!enabled && !force) || !text) return;
  // drop a backlog so the voice never lags far behind the table
  if (queued >= 3) {
    synth.cancel();
    queued = 0;
  }
  const u = new SpeechSynthesisUtterance(text);
  if (voice) u.voice = voice;
  u.lang = voice?.lang ?? 'en-IN';
  u.pitch = Math.min(2, pitch() * shift);
  u.rate = gender === 'male' ? 0.98 : gender === 'cute' ? 1.08 : 1.05;
  u.onend = u.onerror = () => {
    queued = Math.max(0, queued - 1);
  };
  queued++;
  synth.speak(u);
}

/** how each mood bends the voice: [pitch, speed] */
const MOODS: Record<VoiceMood, [number, number]> = {
  plead: [1.12, 0.9],
  sad: [0.9, 0.82],
  happy: [1.08, 1.06],
  excited: [1.16, 1.16],
  cheeky: [1.06, 1.02],
  calm: [1, 0.96],
};

/** a quick line said with feeling: Hindi lines with a Hindi voice when the phone has one, pitch and speed from its mood, one speaker's own step */
export function speakLine(line: { say: string; lang: 'hi' | 'en'; mood: VoiceMood }, fallback: string, shift = 1): void {
  if (!synth || !enabled) return;
  // no Hindi voice on this phone: the Roman-letter line reads better with the English voice
  const hindi = line.lang === 'hi' && hiVoice !== null;
  const text = (hindi || line.lang === 'en' ? line.say : fallback).replace(EMOJI, '').replace(/\s+/g, ' ').trim();
  if (!text) return;
  if (queued >= 3) {
    synth.cancel();
    queued = 0;
  }
  const u = new SpeechSynthesisUtterance(text);
  const v = hindi ? hiVoice : voice;
  if (v) u.voice = v;
  u.lang = v?.lang ?? (hindi ? 'hi-IN' : 'en-IN');
  const [mp, mr] = MOODS[line.mood];
  // a Hindi voice is matched by gender only loosely, so lift it a little less for Cute
  const base = hindi ? (gender === 'cute' ? 1.35 : gender === 'male' ? 0.85 : 1.05) : pitch();
  u.pitch = Math.min(2, base * mp * shift);
  u.rate = Math.min(1.6, (gender === 'male' ? 0.98 : 1.04) * mr);
  u.onend = u.onerror = () => {
    queued = Math.max(0, queued - 1);
  };
  queued++;
  synth.speak(u);
}

/** the voices this phone has for the settings note: English and Hindi */
export const voiceNames = () => ({ en: voice?.name ?? null, hi: hiVoice?.name ?? null });
