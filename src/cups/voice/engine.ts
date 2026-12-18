// Cup voice on this phone: one voice for everyone in a cup (players and watchers), across its match rooms and its page.
// Phones talk directly (WebRTC); only pairs where someone's mic is on connect, so big cups of listeners stay light.
import { useSyncExternalStore } from 'react';
import type { CupRtcSignal, CupVoiceJoin, CupVoiceState } from '../../types';
import { MIC_STOPPED_TEXT, micErrorText, micUnsupportedText } from '../../lib/micError';
import { cupRequest, cupUserMuted, cupVoiceOnNow, onCupEvent, onCupMuteChange, onCupReconnect } from '../kit';

/** a peer still not connected after this long shows ⚠️ */
const STUCK_MS = 8_000;
const GATHER_MS = 2_500;
const RETRY_MIN_MS = 2_000;
const RETRY_MAX_MS = 30_000;
const DISCONNECT_GRACE_MS = 5_000;
/** with the mic on and nobody reached after this long, the one quiet line shows (once per cup) */
const NOTICE_MS = 10_000;
const NOTICE_TEXT = "Voice can't connect on this network";

interface Peer {
  pc: RTCPeerConnection;
  audio: HTMLAudioElement;
  state: 'connecting' | 'connected' | 'failed';
  since: number;
  retries: number;
  timer?: number;
}

export interface CupVoiceSnapshot {
  /** the cup this phone follows now (its page or one of its match rooms), or null */
  cupId: string | null;
  hear: boolean;
  mic: boolean;
  busy: boolean;
  /** who is in this cup's voice (the server's word) */
  state: CupVoiceState | null;
  /** people with their mic on this phone can't hear yet */
  stuck: string[];
  /** the one quiet line when this network can't connect, or null */
  notice: string | null;
}

let cupId: string | null = null;
let meId: string | null = null;
let hear = false;
let mic = false;
let busy = false;
let joining = false;
let lastRejoin = 0;
/** this cup: 🔊 came on by itself once, or the person turned it off (it stays off for this cup) */
let autoDone = false;
let iceServers: RTCIceServer[] = [];
let state: CupVoiceState | null = null;
let micStream: MediaStream | null = null;
const peers = new Map<string, Peer>();
let tick: number | undefined;
let notice: string | null = null;
let noticeUsed = false;
let noticeTimer: number | undefined;

const listeners = new Set<() => void>();
let snapshot: CupVoiceSnapshot = { cupId, hear, mic, busy, state, stuck: [], notice };
const isOn = () => hear || mic;

function emit(): void {
  const now = Date.now();
  const stuck = isOn()
    ? wanted().filter((id) => {
        const p = peers.get(id);
        const talks = state?.people.find((x) => x.id === id)?.mic;
        return talks && (!p || p.state === 'failed' || (p.state === 'connecting' && now - p.since > STUCK_MS));
      })
    : [];
  snapshot = { cupId, hear, mic, busy, state, stuck, notice };
  listeners.forEach((l) => l());
  if (isOn() && tick === undefined) tick = window.setInterval(emit, 2_000);
  if (!isOn() && tick !== undefined) {
    window.clearInterval(tick);
    tick = undefined;
  }
}

/** the others this phone should be connected to: anyone in voice when one of us has the mic on */
function wanted(): string[] {
  if (!state || !meId || !isOn()) return [];
  const mine = state.people.find((p) => p.id === meId);
  if (!mine) return [];
  return state.people.filter((p) => p.id !== meId && (p.mic || mine.mic || mic)).map((p) => p.id);
}

/** silent here: hearing is off, or I muted this person from their player card */
function silenced(id: string): boolean {
  const who = state?.people.find((p) => p.id === id);
  return !hear || (!!who?.username && cupUserMuted(who.username));
}

function audioHome(): HTMLElement {
  let el = document.getElementById('cup-voice-audio');
  if (!el) {
    el = document.createElement('div');
    el.id = 'cup-voice-audio';
    el.hidden = true;
    document.body.appendChild(el);
  }
  return el;
}

function closePeer(id: string): void {
  const p = peers.get(id);
  if (!p) return;
  window.clearTimeout(p.timer);
  p.pc.close();
  p.audio.srcObject = null;
  p.audio.remove();
  peers.delete(id);
}

const closeAll = () => [...peers.keys()].forEach(closePeer);
const iOffer = (id: string) => meId !== null && meId < id;

function stopMic(): void {
  micStream?.getTracks().forEach((t) => t.stop());
  micStream = null;
}

function gathered(pc: RTCPeerConnection): Promise<void> {
  if (pc.iceGatheringState === 'complete') return Promise.resolve();
  return new Promise((resolve) => {
    const done = () => {
      pc.removeEventListener('icegatheringstatechange', check);
      window.clearTimeout(t);
      resolve();
    };
    const check = () => pc.iceGatheringState === 'complete' && done();
    const t = window.setTimeout(done, GATHER_MS);
    pc.addEventListener('icegatheringstatechange', check);
  });
}

function newPeer(id: string): Peer {
  const retries = peers.get(id)?.retries ?? 0;
  closePeer(id);
  const pc = new RTCPeerConnection({ iceServers });
  const audio = document.createElement('audio');
  audio.autoplay = true;
  audio.setAttribute('playsinline', '');
  audio.muted = silenced(id);
  audioHome().appendChild(audio);
  const peer: Peer = { pc, audio, state: 'connecting', since: Date.now(), retries };
  peers.set(id, peer);
  pc.ontrack = (e) => {
    audio.srcObject = e.streams[0] ?? new MediaStream([e.track]);
    void audio.play().catch(() => undefined);
  };
  pc.onconnectionstatechange = () => {
    if (peers.get(id) !== peer) return;
    const s = pc.connectionState;
    if (s === 'connected') {
      peer.state = 'connected';
      peer.retries = 0;
      window.clearTimeout(peer.timer);
      // someone is reachable: the quiet line can go
      notice = null;
    } else if (s === 'failed') {
      peer.state = 'failed';
      retryLater(id, peer, 0);
    } else if (s === 'disconnected') retryLater(id, peer, DISCONNECT_GRACE_MS);
    emit();
  };
  return peer;
}

function retryLater(id: string, peer: Peer, extra: number): void {
  if (!iOffer(id)) return;
  window.clearTimeout(peer.timer);
  peer.timer = window.setTimeout(() => {
    if (peers.get(id) !== peer || !wanted().includes(id) || peer.pc.connectionState === 'connected') return;
    peer.retries++;
    void offerTo(id);
  }, extra + Math.min(RETRY_MAX_MS, RETRY_MIN_MS * 2 ** peer.retries));
}

async function sendMic(pc: RTCPeerConnection): Promise<void> {
  const track = micStream?.getAudioTracks()[0] ?? null;
  for (const t of pc.getTransceivers()) await t.sender.replaceTrack(track).catch(() => undefined);
}

async function offerTo(id: string): Promise<void> {
  const peer = newPeer(id);
  const pc = peer.pc;
  try {
    pc.addTransceiver('audio', { direction: 'sendrecv' });
    await sendMic(pc);
    await pc.setLocalDescription(await pc.createOffer());
    await gathered(pc);
    if (peers.get(id) !== peer || !pc.localDescription || !cupId) return;
    await cupRequest('cup:rtc', { id: cupId, to: id, sdp: { type: 'offer', sdp: pc.localDescription.sdp } });
  } catch {
    if (peers.get(id) === peer) {
      peer.state = 'failed';
      retryLater(id, peer, 0);
      emit();
    }
  }
}

async function onSignal(s: CupRtcSignal): Promise<void> {
  if (s.cupId !== cupId || !isOn() || !state?.people.some((p) => p.id === s.from)) return;
  if (s.sdp.type === 'offer') {
    const peer = newPeer(s.from);
    const pc = peer.pc;
    try {
      await pc.setRemoteDescription(s.sdp);
      for (const t of pc.getTransceivers()) t.direction = 'sendrecv';
      await sendMic(pc);
      await pc.setLocalDescription(await pc.createAnswer());
      await gathered(pc);
      if (peers.get(s.from) !== peer || !pc.localDescription) return;
      await cupRequest('cup:rtc', { id: s.cupId, to: s.from, sdp: { type: 'answer', sdp: pc.localDescription.sdp } });
    } catch {
      if (peers.get(s.from) === peer) peer.state = 'failed';
      emit();
    }
    return;
  }
  const pc = peers.get(s.from)?.pc;
  if (pc && pc.signalingState === 'have-local-offer') await pc.setRemoteDescription(s.sdp).catch(() => undefined);
}

/** connects to who it should, drops the rest */
function connect(): void {
  const want = wanted();
  for (const id of [...peers.keys()]) if (!want.includes(id)) closePeer(id);
  for (const id of want) {
    if (peers.has(id)) continue;
    if (iOffer(id)) void offerTo(id);
  }
  emit();
}

async function join(withMic: boolean): Promise<void> {
  if (!cupId) return;
  joining = true;
  try {
    const res = await cupRequest<CupVoiceJoin>('cup:voice', { id: cupId, on: true, mic: withMic });
    iceServers = res.iceServers;
    if (res.state?.cupId === cupId) state = res.state;
  } finally {
    joining = false;
  }
}

/** after the mic has been on a while with nobody reached, the one quiet line (once per cup) */
function watchForNotice(): void {
  window.clearTimeout(noticeTimer);
  if (noticeUsed) return;
  noticeTimer = window.setTimeout(() => {
    const anyone = [...peers.values()].some((p) => p.state === 'connected');
    if (mic && wanted().length > 0 && !anyone) {
      notice = NOTICE_TEXT;
      noticeUsed = true;
      emit();
    }
  }, NOTICE_MS);
}

/** the phone took the mic back (a call, another app, the page put away): mic off for the cup, and the quiet line says so */
function micEnded(stream: MediaStream): void {
  if (micStream !== stream || !mic) return;
  mic = false;
  stopMic();
  window.clearTimeout(noticeTimer);
  for (const p of peers.values()) void sendMic(p.pc);
  // still listening: everyone sees the mic is off; otherwise cup voice goes off
  if (hear) void join(false).then(connect).catch(() => undefined);
  else turnOff(true);
  notice = MIC_STOPPED_TEXT;
  emit();
}

function turnOff(tellServer: boolean, id = cupId): void {
  hear = false;
  mic = false;
  window.clearTimeout(noticeTimer);
  notice = null;
  stopMic();
  closeAll();
  state = null;
  if (tellServer && id) void cupRequest('cup:voice', { id, on: false }).catch(() => undefined);
}

/** the server's cup voice events, listened to from the first use (not while the app is still loading) */
let listening = false;
function listen(): void {
  if (listening) return;
  listening = true;
  onCupEvent<CupRtcSignal>('cup:rtc', (s) => void onSignal(s));
  // muting or unmuting someone on their player card takes effect on their cup voice at once
  onCupMuteChange(() => {
    for (const [id, p] of peers) p.audio.muted = silenced(id);
  });
  onCupEvent<CupVoiceState | null>('cup:voiceState', (s) => {
    if (!s || s.cupId !== cupId) {
      // emptied by the admin's switch
      if (s === null && isOn()) {
        turnOff(false);
        emit();
      }
      return;
    }
    state = s;
    for (const [id, p] of peers) p.audio.muted = silenced(id);
    const mine = meId ? s.people.find((p) => p.id === meId) : null;
    // the host turned my mic off (or players only): stop sending at once
    if (mic && mine && !mine.mic) {
      mic = false;
      stopMic();
      for (const p of peers.values()) void sendMic(p.pc);
    }
    // the server dropped me (a reconnect): back in, quietly, now and then
    if (isOn() && !mine && !joining && Date.now() - lastRejoin > 5_000) {
      lastRejoin = Date.now();
      void join(mic).then(connect).catch(() => undefined);
    }
    connect();
  });
  onCupReconnect(() => {
    if (!isOn() || !cupId) return;
    void join(mic)
      .then(connect)
      .catch(() => undefined);
  });
}

// a phone may hold sound back until a tap
if (typeof document !== 'undefined') {
  document.addEventListener(
    'pointerdown',
    () => {
      if (hear) for (const p of peers.values()) if (!p.audio.muted) void p.audio.play().catch(() => undefined);
    },
    { passive: true },
  );
}

/** follows the cup on screen (its page or one of its match rooms); null: none, voice goes off. 🔊 comes on by itself once per cup */
export function followCupVoice(next: string | null, me: string | null): void {
  listen();
  const allowed = !!next && !!me && cupVoiceOnNow();
  const target = allowed ? next : null;
  if (target === cupId && me === meId) return;
  if (cupId && isOn()) turnOff(true);
  cupId = target;
  meId = me;
  autoDone = false;
  noticeUsed = false;
  // the quiet line belongs to the old cup
  notice = null;
  state = null;
  emit();
  if (cupId && !autoDone) {
    autoDone = true;
    void setCupHear(true, true);
  }
}

/** 🔊 hearing the cup on or off; an error message to show, or null */
export async function setCupHear(on: boolean, auto = false): Promise<string | null> {
  if (busy || !cupId) return null;
  if (!auto) autoDone = true;
  try {
    busy = on && !isOn();
    emit();
    if (on && !isOn()) await join(false);
    hear = on;
    for (const [id, p] of peers) {
      p.audio.muted = silenced(id);
      if (hear) void p.audio.play().catch(() => undefined);
    }
    if (!isOn()) turnOff(true);
    connect();
    return null;
  } catch (err) {
    hear = false;
    return err instanceof Error ? err.message : 'Could not turn voice on';
  } finally {
    busy = false;
    emit();
  }
}

/** 🎙️ talking on or off in the cup; an error message to show, or null */
export async function setCupMic(on: boolean): Promise<string | null> {
  if (busy || !cupId) return null;
  try {
    if (on) {
      busy = true;
      emit();
      if (!navigator.mediaDevices?.getUserMedia) return micUnsupportedText();
      try {
        micStream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } });
      } catch (err) {
        return micErrorText(err);
      }
      const stream = micStream;
      for (const t of stream.getAudioTracks()) t.addEventListener('ended', () => micEnded(stream), { once: true });
      try {
        await join(true);
      } catch (err) {
        stopMic();
        throw err;
      }
      mic = true;
      // the "mic stopped" line goes once it's back on
      if (notice === MIC_STOPPED_TEXT) notice = null;
      watchForNotice();
    } else {
      mic = false;
      stopMic();
      window.clearTimeout(noticeTimer);
      notice = null;
      if (hear) await join(false).catch(() => undefined);
    }
    for (const p of peers.values()) await sendMic(p.pc);
    if (!isOn()) turnOff(true);
    connect();
    return null;
  } catch (err) {
    if (!mic) stopMic();
    return err instanceof Error ? err.message : 'Could not turn the mic on';
  } finally {
    busy = false;
    emit();
  }
}

/** the host: watchers may talk or not */
export const setCupWatchTalk = (on: boolean) => (cupId ? cupRequest('cup:voiceHost', { id: cupId, watchTalk: on }) : Promise.resolve({}));

/** the host: one person's mic off for the cup (or back on) */
export const setCupMuted = (account: string, muted: boolean) =>
  cupId ? cupRequest('cup:voiceHost', { id: cupId, [muted ? 'mute' : 'unmute']: account }) : Promise.resolve({});

const subscribe = (fn: () => void) => {
  listeners.add(fn);
  return () => void listeners.delete(fn);
};

export function useCupVoice(): CupVoiceSnapshot {
  return useSyncExternalStore(subscribe, () => snapshot);
}
