// Profile → Settings: change my own password with the current one (POST /api/me/password). This device gets a new login,
// like a reset; every other device is logged out. PasswordCard (the admin's code) is a different card and stays as it is
import { useState } from 'react';
import { errorText } from '../lib/api';
import { PASSWORD_CHANGE_TEXT } from '../types';
import type { Auth } from '../useAuth';

export const PASSWORD_CHANGED_TEXT = 'Password changed. Your other devices were logged out';

export function ChangePasswordCard({ auth }: { auth: Auth }) {
  const [current, setCurrent] = useState('');
  const [next, setNext] = useState('');
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState('');
  const [error, setError] = useState('');
  const user = auth.user;
  if (!user) return null;

  // the server's own rules, said before the tap
  const problem = next.length > 0 && next.length < 8 ? 'At least 8 characters' : next.length >= 8 && next === current ? PASSWORD_CHANGE_TEXT.same : '';
  const ready = current.length > 0 && next.length >= 8 && next !== current && !busy;

  const save = async () => {
    if (!ready) return;
    setBusy(true);
    setError('');
    try {
      // the answer is a new login for this device, saved like a reset's
      await auth.changePassword(current, next);
      setCurrent('');
      setNext('');
      setShow(false);
      setNote(PASSWORD_CHANGED_TEXT);
    } catch (err) {
      setError(errorText(err));
    } finally {
      setBusy(false);
    }
  };

  const type = show ? 'text' : 'password';
  return (
    <section className="panel stack-tight password-card">
      <h3 className="section-title">🔒 Change password</h3>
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
          <p className="muted small">Enter your current password, then pick a new one.</p>
          {/* for the phone's password manager: which account this is */}
          <input hidden readOnly autoComplete="username" value={user.username} />
          <input className="input" type={type} autoComplete="current-password" placeholder="Current password" aria-label="Current password" maxLength={128} value={current} onChange={(e) => (setCurrent(e.target.value), setError(''))} />
          <input className="input" type={type} autoComplete="new-password" placeholder="New password (8+ characters)" aria-label="New password" maxLength={128} value={next} onChange={(e) => (setNext(e.target.value), setError(''))} />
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
