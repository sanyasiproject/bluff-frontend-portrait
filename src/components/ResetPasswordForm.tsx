// Forgot password: username, the admin's 6-digit code and a new password; success logs in like Log in
import { useState, type FormEvent } from 'react';
import { errorText } from '../lib/api';
import { RESET_CODE, type AuthResponse } from '../types';
import type { Auth } from '../useAuth';
import { AskAdminsLink } from './PasswordAsk';

export const RESET_DONE = "Password changed. You're logged in";

/** the forgot-password form inside the account sheet; onDone gets the login answer */
export function ResetPasswordForm({ auth, onDone, onBack }: { auth: Auth; onDone: (res: AuthResponse) => void; onBack: () => void }) {
  const [username, setUsername] = useState('');
  const [code, setCode] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const ready = username.trim().length > 0 && code.length === RESET_CODE.digits && password.length > 0;

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!ready || busy) return;
    setBusy(true);
    setError('');
    try {
      onDone(await auth.resetPassword(username.trim().toLowerCase(), code, password));
    } catch (err) {
      setError(errorText(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <form className="stack" onSubmit={submit}>
      <h3>🔑 Forgot password</h3>
      <p className="muted small">Ask the admin on WhatsApp for a 6-digit code. It works for 24 hours.</p>
      <label className="label" htmlFor="reset-user">
        Username
      </label>
      <input
        id="reset-user"
        className="input"
        value={username}
        autoComplete="username"
        autoCapitalize="none"
        spellCheck={false}
        maxLength={20}
        placeholder="e.g. ravi_07"
        onChange={(e) => setUsername(e.target.value)}
      />
      <label className="label" htmlFor="reset-code">
        6-digit code
      </label>
      <input
        id="reset-code"
        className="input"
        inputMode="numeric"
        autoComplete="one-time-code"
        maxLength={RESET_CODE.digits}
        placeholder="123456"
        value={code}
        onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, RESET_CODE.digits))}
      />
      <label className="label" htmlFor="reset-pass">
        New password
      </label>
      <input
        id="reset-pass"
        className="input"
        type="password"
        autoComplete="new-password"
        placeholder="At least 8 characters"
        maxLength={128}
        value={password}
        onChange={(e) => setPassword(e.target.value)}
      />
      {error && <p className="form-error">{error}</p>}
      <button className="btn primary block" disabled={busy || !ready}>
        {busy ? 'Please wait…' : 'Set new password'}
      </button>
      {/* no code yet: ask every admin by username */}
      <AskAdminsLink username={username} />
      <button type="button" className="link-btn" onClick={onBack}>
        ‹ Back to Log in
      </button>
    </form>
  );
}
