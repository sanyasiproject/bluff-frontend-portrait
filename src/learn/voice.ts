// The voice that explains the pictures of a sample (learn/talk/<kind>.ts), with the phone's own speech: the next picture comes when it has finished
import { useCallback, useEffect, useRef, useState } from 'react';
import { useLang, type Lang } from '../lib/i18n/lang';
import { isSoundOn, onVoicesChanged, teachVoice } from '../lib/speech';
import { loadPref, savePref } from '../lib/storage';

const synth: SpeechSynthesis | null = 'speechSynthesis' in window ? window.speechSynthesis : null;
const PREF = 'learnVoice';

/** said over the two cards */
export const CARD_TALK: Record<'basics' | 'end', [en: string, hi: string]> = {
  basics: ['That’s it. You can start playing now! Or stay a little, and see how to get more points.', 'बस, अब आप खेल सकते हैं! या थोड़ा और रुकिए, और देखिए कि ज़्यादा पॉइंट कैसे मिलते हैं।'],
  end: ['Now you know the whole game. Go and play!', 'अब आप पूरा गेम जानते हैं। चलिए, खेलते हैं!'],
};

/** the phone lists its voices and none speaks this language; an empty list only means they are not loaded yet */
const missing = (lang: Lang) => !synth || (synth.getVoices().length > 0 && !teachVoice(lang));

/** the rate to ask for: Safari and every iPhone browser speak 4 times as fast at 2 (measured with Apple's voices), so they get less */
export const rateOf = (speed: number, vendor = navigator.vendor): number => (speed > 1 && /^Apple/.test(vendor) ? 1 + (speed - 1) / 3 : 0.95 * speed);

/** kept here: Chrome forgets an utterance nobody holds, and then never says that it ended */
let held: SpeechSynthesisUtterance[] = [];

/** says a text sentence by sentence (Chrome cuts long ones off); `end(false)`: this phone stayed silent. Returns the stop */
function say(text: string, lang: Lang, speed: number, end: (said: boolean) => void): () => void {
  if (!synth) return () => {};
  let live = true;
  let started = false;
  let guard = 0;
  const finish = (said: boolean) => {
    if (!live) return;
    live = false;
    window.clearTimeout(guard);
    end(said);
  };
  const v = teachVoice(lang);
  const parts = text.match(/[^.!?।]+[.!?।]+/g) ?? [text];
  held = parts.map((part, i) => {
    const u = new SpeechSynthesisUtterance(part.trim());
    if (v) u.voice = v;
    u.lang = v?.lang ?? (lang === 'hi' ? 'hi-IN' : 'en-IN');
    u.rate = rateOf(speed);
    u.onstart = () => {
      if (started || !live) return;
      started = true;
      // some phones never report the end
      window.clearTimeout(guard);
      guard = window.setTimeout(() => finish(true), 4000 + (text.length * 130) / speed);
    };
    u.onerror = () => finish(started);
    if (i === parts.length - 1) u.onend = () => finish(started);
    return u;
  });
  synth.resume();
  held.forEach((u) => synth.speak(u));
  guard = window.setTimeout(() => {
    synth.cancel();
    finish(false);
  }, 3500);
  return () => {
    if (!live) return;
    live = false;
    window.clearTimeout(guard);
    synth.cancel();
  };
}

export interface VoiceSwitch {
  lang: Lang;
  /** this phone can speak the app's language */
  can: boolean;
  on: boolean;
  toggle: () => void;
  /** the phone stayed silent: off until the next tap, not remembered */
  silent: () => void;
}

/** the voice button: remembered on this phone; first as the app's sound is */
export function useVoiceSwitch(): VoiceSwitch {
  const lang = useLang();
  const [on, setOn] = useState(() => (loadPref(PREF) ?? (isSoundOn() ? 'on' : 'off')) === 'on');
  const [, refresh] = useState(0);
  // voices load late on some phones
  useEffect(() => onVoicesChanged(() => refresh((n) => n + 1)), []);
  const toggle = useCallback(() => {
    if (!on && synth) {
      // iPhones speak only after a tap: an empty line inside this one
      const u = new SpeechSynthesisUtterance(' ');
      u.volume = 0;
      synth.speak(u);
    }
    savePref(PREF, on ? 'off' : 'on');
    setOn(!on);
  }, [on]);
  const silent = useCallback(() => setOn(false), []);
  return { lang, can: !missing(lang), on, toggle, silent };
}

/** says `text` while it is on; `next` comes when it is said and `least` ms (the picture's own moves, at normal speed) are over */
export function useSaying(voice: VoiceSwitch, text: string | null, id: string, least: number, speed: number, next: () => void): void {
  const { lang, silent } = voice;
  const go = useRef(next);
  go.current = next;
  const [shown, setShown] = useState(!document.hidden);
  useEffect(() => {
    const look = () => setShown(!document.hidden);
    document.addEventListener('visibilitychange', look);
    return () => document.removeEventListener('visibilitychange', look);
  }, []);
  useEffect(() => {
    if (!text || !shown) return;
    const from = Date.now();
    let stop = () => {};
    // a moment after the last stop, or some phones drop the new line
    let wait = window.setTimeout(() => {
      stop = say(text, lang, speed, (said) => {
        if (!said) return silent();
        wait = window.setTimeout(() => go.current(), Math.max(550 / speed, least / speed - (Date.now() - from)));
      });
    }, 150);
    return () => {
      window.clearTimeout(wait);
      stop();
    };
  }, [text, id, lang, least, speed, shown, silent]);
}
