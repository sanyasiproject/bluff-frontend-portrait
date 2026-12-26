import { useState } from 'react';
import { ApiError, api, errorText } from '../lib/api';
import { askErrorText, CONTACT_SENT_TEXT, contactAgainAt, contactLeftOf, contactLeftText, tookContact } from '../lib/support';
import { CONTACT_LIMIT_TEXT, type ContactBody, type ContactResponse, type PasswordRequestResponse } from '../types';
import type { Auth } from '../useAuth';
import { ConfirmBox } from './ConfirmBox';

// Asking the admins for a password change: every admin gets a private message from the account (a support chat).
// Logged in: Profile → Settings (shown while no reset code is on; then PasswordCard takes over). Logged out: under the
// Forgot password form, by username (the answer never says whether the account exists)
// since Contact admin (ContactAdmin.tsx): Settings shows that card in place of PasswordRequestCard; the logged-out ask is unchanged
// since 2026-12-26: PasswordRequestCard is back in Settings, above the Contact admin card

const timeOf = (ms: number) => new Date(ms).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
const dayKey = (ms: number) => new Date(ms).toDateString();

/** "today at 4:10 PM", "tomorrow at 9:00 AM", else the date */
export function whenText(ms: number): string {
  const now = Date.now();
  if (dayKey(ms) === dayKey(now)) return `today at ${timeOf(ms)}`;
  if (dayKey(ms) === dayKey(now + 86_400_000)) return `tomorrow at ${timeOf(ms)}`;
  return `on ${new Date(ms).toLocaleDateString([], { day: 'numeric', month: 'short' })}`;
}

/** Profile → Settings: one tap (and a confirm) asks every admin; once a day at most */
// since 2026-12-26: its own card again; it goes as a Contact admin message of kind 'password' and counts in the day's CONTACT_PER_DAY
export function PasswordRequestCard({ auth }: { auth: Auth }) {
  const [confirm, setConfirm] = useState(false);
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');
  const user = auth.user;
  // an admin turned a reset code on: the Change password card shows instead
  // the admins are the ones who get these
  // since 2026-12-26 admins get this too: their message goes to the other admins and shows in Queries
  if (!user || user.resetCodeOn) return null;

  // null on an older server: one message a day
  const left = contactLeftOf(user);
  const askedAt = user.passwordRequestAt ? Date.parse(user.passwordRequestAt) : null;
  const againAt = contactAgainAt(user);
  const waiting = left === null && againAt > Date.now();
  const full = left === 0;

  const send = async () => {
    setConfirm(false);
    setBusy(true);
    setError('');
    try {
      const res = await api<ContactResponse>('/me/contact', { body: { kind: 'password' } satisfies ContactBody, token: auth.token });
      tookContact(auth, res);
      setSent(true);
    } catch (err) {
      setError(errorText(err));
      // today's messages went from another phone: the account knows
      if (err instanceof ApiError && err.status === 429) void auth.refresh();
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="panel stack-tight pw-ask">
      <h3 className="section-title">🔑 Request password change</h3>
      {sent ? <p className="form-note">{CONTACT_SENT_TEXT}</p> : <p className="muted small">Forgot it or want a new one? Ask the admins. They send you a reset code.</p>}
      {waiting && askedAt !== null && <p className="muted small">{`Asked at ${timeOf(askedAt)} · you can ask again ${whenText(againAt)}`}</p>}
      {full ? <p className="muted small contact-limit">{CONTACT_LIMIT_TEXT}</p> : left !== null && <p className="contact-left">{contactLeftText(left)}</p>}
      {error && <p className="form-error">{error}</p>}
      <button type="button" className="btn block" disabled={busy || waiting || full} onClick={() => setConfirm(true)}>
        {busy ? 'Please wait…' : 'Request password change'}
      </button>
      {confirm && (
        <ConfirmBox
          title="Ask the admins for a password change?"
          body="Every admin gets a message from you. They'll reply in 💬 Messages with a code."
          action="Send"
          danger={false}
          onCancel={() => setConfirm(false)}
          onConfirm={() => void send()}
        />
      )}
    </section>
  );
}

export const ASK_DONE_TEXT = 'If that account exists, the admins have been told. Ask them for the 6-digit code.';

/** under the Forgot password form: "No code yet? Ask the admins" → username → Send request */
export function AskAdminsLink({ username: start }: { username: string }) {
  const [open, setOpen] = useState(false);
  const [username, setUsername] = useState('');
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState('');

  if (!open)
    return (
      <button
        type="button"
        className="link-btn"
        onClick={() => {
          setUsername(start);
          setOpen(true);
        }}
      >
        No code yet? Ask the admins
      </button>
    );

  const send = async () => {
    const name = username.trim().toLowerCase();
    if (!name || busy) return;
    setBusy(true);
    setError('');
    try {
      await api<PasswordRequestResponse>('/auth/password-request', { body: { username: name } });
      setDone(true);
    } catch (err) {
      setError(askErrorText(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="panel stack-tight pw-ask-out">
      <p className="label">🔑 Ask the admins for a code</p>
      {done ? (
        <p className="form-note">{ASK_DONE_TEXT}</p>
      ) : (
        <>
          <input
            className="input"
            aria-label="Username"
            value={username}
            autoComplete="username"
            autoCapitalize="none"
            spellCheck={false}
            maxLength={20}
            placeholder="Your username"
            onChange={(e) => setUsername(e.target.value)}
            // inside the reset form: Enter sends this, not the form
            onKeyDown={(e) => {
              if (e.key !== 'Enter') return;
              e.preventDefault();
              void send();
            }}
          />
          {error && <p className="form-error">{error}</p>}
          <button type="button" className="btn block" disabled={busy || !username.trim()} onClick={() => void send()}>
            {busy ? 'Please wait…' : 'Send request'}
          </button>
        </>
      )}
    </div>
  );
}
