// Profile → Settings: change password with the admin's code (the same file in both apps). Shown only while an admin
// has a reset code on for this account; the code and a new password set it, other phones are logged out, this one stays in
import { useState } from 'react';
import { errorText } from '../lib/api';
import { RESET_CODE } from '../types';
import type { Auth } from '../useAuth';

export const PASSWORD_DONE_TEXT = 'Password changed. Any other phone logged in to this account is logged out';

export function PasswordCard({ auth }: { auth: Auth }) {
  const [code, setCode] = useState('');
  const [next, setNext] = useState('');
  const [again, setAgain] = useState('');
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState('');
  const [error, setError] = useState('');
  const user = auth.user;
  // the card stays for its success line after the code is used up
  if (!user || (!user.resetCodeOn && !note)) return null;

  const problem = next.length > 0 && next.length < 8 ? 'At least 8 characters' : again.length > 0 && again !== next ? "The two new passwords don't match" : '';
  const ready = code.length === RESET_CODE.digits && next.length >= 8 && again === next && !busy;

  const save = async () => {
    if (!ready) return;
    setBusy(true);
    setError('');
    try {
      // the forgot-password door: the code is used up, every device is logged out and this one logs in again
      await auth.resetPassword(user.username, code, next);
      setCode('');
      setNext('');
      setAgain('');
      setNote(PASSWORD_DONE_TEXT);
    } catch (err) {
      setError(errorText(err));
    } finally {
      setBusy(false);
    }
  };

  const type = show ? 'text' : 'password';
  return (
    <section className="panel stack-tight password-card">
      <h3 className="section-title">🔑 Change password</h3>
      {note ? (
        <p className="form-note">{note}</p>
      ) : (
        <form
          className="stack-tight"
          onSubmit={(e) => {
            e.preventDefault();
            void save();
          }}
        >
          <p className="muted small">The admin turned this on for you. Enter the 6-digit code they sent you and pick a new password.</p>
          <input
            className="input"
            inputMode="numeric"
            autoComplete="one-time-code"
            placeholder="6-digit code"
            aria-label="6-digit code"
            maxLength={RESET_CODE.digits}
            value={code}
            data-no-translate
            onChange={(e) => (setCode(e.target.value.replace(/\D/g, '')), setError(''))}
          />
          <input className="input" type={type} autoComplete="new-password" placeholder="New password (8+ characters)" aria-label="New password" maxLength={128} value={next} onChange={(e) => (setNext(e.target.value), setError(''))} />
          <input className="input" type={type} autoComplete="new-password" placeholder="New password again" aria-label="New password again" maxLength={128} value={again} onChange={(e) => (setAgain(e.target.value), setError(''))} />
          <label className="check-row" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <input type="checkbox" checked={show} onChange={(e) => setShow(e.target.checked)} /> Show passwords
          </label>
          {problem && <p className="form-error">{problem}</p>}
          <p className="muted small">Any other phone logged in to this account is logged out. This one stays logged in.</p>
          <button type="submit" className="btn primary block" disabled={!ready}>
            {busy ? 'Saving…' : 'Save password'}
          </button>
        </form>
      )}
      {error && <p className="form-error">{error}</p>}
    </section>
  );
}
