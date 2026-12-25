import { useState, type FormEvent } from 'react';
import { InviterLine } from '../bring/BringStrip';
import { guestsFreeOnly } from '../coins/prices';
import { COIN_UI } from '../coins/text';
import { cupToast } from '../cups/kit';
import { errorText } from '../lib/api';
import { askPermission, autoPush } from '../lib/push';
import { cx } from '../lib/cards';
import { useAppSettings } from '../lib/appSettings';
import type { Auth } from '../useAuth';
import { LegalLine } from './LegalLinks';
import { Backdrop } from './Overlays';
import { RESET_DONE, ResetPasswordForm } from './ResetPasswordForm';

export type AccountMode = 'login' | 'register';

/** log in or create an account; guests can play without one while an admin allows it */
export function AccountSheet({ initial, auth, onClose, onToast }: { initial: AccountMode; auth: Auth; onClose: () => void; onToast?: (text: string) => void }) {
  const [mode, setMode] = useState<AccountMode>(initial);
  const freeOnly = guestsFreeOnly(useAppSettings());
  // Forgot password? opens the admin-code form in place of Log in
  const [forgot, setForgot] = useState(false);
  // logged in by a reset code with no toast to show it: the sheet says it once
  const [resetDone, setResetDone] = useState(false);
  const [username, setUsername] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    // invite notifications are on by default: the phone asks now, while this tap still counts
    const permission = auth.pushInvites === true ? askPermission() : null;
    setBusy(true);
    setError('');
    try {
      const res = mode === 'login' ? await auth.login(username, password) : await auth.register(username, password, displayName.trim());
      void autoPush(res.token, res.user.id, permission);
      if (res.invitedBy) cupToast(`Friend request sent to ${res.invitedBy}`);
      onClose();
    } catch (err) {
      setError(errorText(err));
    } finally {
      setBusy(false);
    }
  };

  if (resetDone) {
    return (
      <Backdrop onClose={onClose}>
        <p className="form-ok">{RESET_DONE}</p>
        <button className="btn primary block" onClick={onClose}>
          OK
        </button>
      </Backdrop>
    );
  }

  if (forgot) {
    return (
      <Backdrop onClose={onClose}>
        <ResetPasswordForm
          auth={auth}
          onBack={() => setForgot(false)}
          onDone={(res) => {
            void autoPush(res.token, res.user.id, null);
            if (!onToast) return setResetDone(true);
            onToast(RESET_DONE);
            onClose();
          }}
        />
      </Backdrop>
    );
  }

  return (
    <Backdrop onClose={onClose}>
      <div className="seg">
        {(['login', 'register'] as const).map((m) => (
          <button key={m} type="button" className={cx('option', mode === m && 'on')} onClick={() => setMode(m)}>
            <b>{m === 'login' ? 'Log in' : 'Sign up'}</b>
            <span>{m === 'login' ? 'I have an account' : 'New here, free'}</span>
          </button>
        ))}
      </div>
      {mode === 'register' && <InviterLine />}
      <form className="stack" onSubmit={submit}>
        <label className="label" htmlFor="acc-user">
          Username
        </label>
        <input
          id="acc-user"
          className="input"
          value={username}
          autoComplete="username"
          autoCapitalize="none"
          spellCheck={false}
          maxLength={20}
          placeholder="e.g. ravi_07"
          onChange={(e) => setUsername(e.target.value)}
        />
        {mode === 'register' && (
          <>
            <label className="label" htmlFor="acc-name">
              Name at the table
            </label>
            <input
              id="acc-name"
              className="input"
              value={displayName}
              maxLength={16}
              placeholder="e.g. Ravi"
              autoComplete="nickname"
              onChange={(e) => setDisplayName(e.target.value)}
            />
          </>
        )}
        <label className="label" htmlFor="acc-pass">
          Password
        </label>
        <input
          id="acc-pass"
          className="input"
          type="password"
          value={password}
          autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
          placeholder={mode === 'register' ? 'At least 8 characters' : ''}
          onChange={(e) => setPassword(e.target.value)}
        />
        {error && <p className="form-error">{error}</p>}
        <button className="btn primary block" disabled={busy || !username.trim() || !password}>
          {busy ? 'Please wait…' : mode === 'login' ? 'Log in' : 'Create account'}
        </button>
        {mode === 'login' && (
          <button type="button" className="link-btn forgot-link" onClick={() => setForgot(true)}>
            Forgot password?
          </button>
        )}
      </form>
      <p className="muted small center-text">
        {!auth.guestsAllowed ? 'Your wins, stats and coins are saved to your account.' : freeOnly ? COIN_UI.accountWhy : 'Your wins, stats and coins are saved to your account. Guests can still play without one.'}
      </p>
      {mode === 'register' && <LegalLine />}
    </Backdrop>
  );
}
