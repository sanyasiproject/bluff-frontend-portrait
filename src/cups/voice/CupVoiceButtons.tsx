// 🔊 Hear and 🎙️ Mic for a cup's voice (its page, match lobbies and game tables), and 🎧 who's in, with the host's tools
import { useState } from 'react';
import { Avatar } from '../../components/Avatar';
import { cx } from '../../lib/cards';
import { CUP_VOICE_MAX_MICS } from '../../types';
import { cupToast, CupModal, useCupMe, useCupVoiceOn } from '../kit';
import { setCupHear, setCupMic, setCupMuted, setCupWatchTalk, useCupVoice } from './engine';
import '../../styles/cup-voice.css';

const say = (err: string | null) => err && cupToast(`🎙️ ${err}`);

/** who is in the cup's voice; the host turns watchers' talk and single mics on or off */
function PeopleSheet({ onClose }: { onClose: () => void }) {
  const v = useCupVoice();
  const me = useCupMe();
  const [busy, setBusy] = useState(false);
  const s = v.state;
  if (!s) return null;
  const host = me?.id === s.hostId;
  const run = async (fn: () => Promise<unknown>) => {
    setBusy(true);
    try {
      await fn();
    } catch (err) {
      cupToast(err instanceof Error ? err.message : 'Something went wrong');
    }
    setBusy(false);
  };
  return (
    <CupModal onClose={onClose}>
      <div className="cvx">
        <h3>🎧 Cup voice</h3>
        <p className="muted small">Everyone in this cup can hear each other, in any match. Other cups can't hear you.</p>
        <p className="muted small">{`🎙️ ${s.people.filter((p) => p.mic).length} of ${CUP_VOICE_MAX_MICS} mics on`}</p>
        {v.notice && <p className="live-notice">🔇 {v.notice}</p>}
        {host && (
          <div className="cvx-row cvx-switch">
            <span className="grow">🗣️ Watchers can talk</span>
            <button type="button" className={cx('btn small', s.watchTalk ? 'primary' : 'ghost')} disabled={busy} onClick={() => void run(() => setCupWatchTalk(!s.watchTalk))}>
              {s.watchTalk ? 'On' : 'Off'}
            </button>
          </div>
        )}
        {s.people.length === 0 && <p className="muted small">Nobody is in the voice yet.</p>}
        <ul className="cvx-people">
          {s.people.map((p) => (
            <li key={p.id} className={cx('cvx-row', p.mic && 'talking')}>
              <Avatar name={p.name} avatar={p.avatar} size="sm" />
              <span className="grow cvx-name">
                <b data-no-translate>{p.name}</b>
                <small>{p.host ? 'Host' : p.player ? 'Player' : 'Watching'}</small>
              </span>
              <span className={cx('cvx-mic', p.mic ? 'on' : 'off')} aria-label={p.mic ? 'Mic on' : 'Mic off'}>
                {p.muted ? '🚫' : '🎙️'}
              </span>
              {host && !p.host && (
                <button type="button" className="btn ghost small" disabled={busy} onClick={() => void run(() => setCupMuted(p.id, !p.muted))}>
                  {p.muted ? 'Allow mic' : 'Turn mic off'}
                </button>
              )}
            </li>
          ))}
        </ul>
        <button type="button" className="btn primary cvx-ok" onClick={onClose}>
          Done
        </button>
      </div>
    </CupModal>
  );
}

/** the cup's voice buttons; nothing for guests, other cups or while the admin has voice off. wide: with words */
export function CupVoiceButtons({ cupId, wide = false }: { cupId: string; wide?: boolean }) {
  const v = useCupVoice();
  const me = useCupMe();
  const on = useCupVoiceOn();
  const [people, setPeople] = useState(false);
  if (!on || !me || v.cupId !== cupId) return null;
  const talking = v.state?.people.filter((p) => p.mic).length ?? 0;
  const count = v.state?.people.length ?? 0;
  const mutedHere = !!v.state?.people.find((p) => p.id === me.id)?.muted;
  return (
    <>
      <div className={cx('live-voice cup-voice', wide && 'wide')} role="group" aria-label="Cup voice">
        <button
          type="button"
          className={cx('live-btn', v.hear ? 'on' : 'off')}
          aria-pressed={v.hear}
          aria-label={v.hear ? 'Hearing the cup: on. Tap to turn off' : 'Hearing the cup: off. Tap to turn on'}
          disabled={v.busy}
          onClick={() => void setCupHear(!v.hear).then(say)}
        >
          <span className="live-icon">{v.hear ? '🔊' : '🔇'}</span>
          <small>{wide ? `Hear · ${v.hear ? 'On' : 'Off'}` : v.hear ? 'ON' : 'OFF'}</small>
        </button>
        <button
          type="button"
          className={cx('live-btn', v.mic ? 'on talking' : 'off')}
          aria-pressed={v.mic}
          aria-label={v.mic ? 'Your mic: on. Tap to turn off' : mutedHere ? 'The host turned your mic off' : 'Your mic: off. Tap to turn on'}
          disabled={v.busy}
          onClick={() => void setCupMic(!v.mic).then(say)}
        >
          <span className="live-icon">
            🎙️
            {!v.mic && <i className="live-slash" aria-hidden />}
          </span>
          <small>{wide ? `Mic · ${v.mic ? 'On' : 'Off'}` : v.mic ? 'ON' : 'OFF'}</small>
        </button>
        <button type="button" className="live-btn cup-voice-people" aria-label={`Cup voice: ${count} in, ${talking} of ${CUP_VOICE_MAX_MICS} mics on`} onClick={() => setPeople(true)}>
          <span className="live-icon">{v.notice ? '⚠️' : '🎧'}</span>
          <small>{wide ? `${count} in · ${talking}/${CUP_VOICE_MAX_MICS} 🎙️` : `${count}`}</small>
        </button>
      </div>
      {wide && v.notice && (
        <p className="live-notice" role="status">
          🔇 {v.notice}
        </p>
      )}
      {people && <PeopleSheet onClose={() => setPeople(false)} />}
    </>
  );
}
