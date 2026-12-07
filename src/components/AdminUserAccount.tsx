// Admin user page: forgot-password reset code (shown once) and Delete account with a typed confirm
import { useState } from 'react';
import { api } from '../lib/api';
import { cx } from '../lib/cards';
import { dateTime } from '../lib/dates';
import type { AdminDeleteBody, AdminResetCodeBody, AdminResetCodeResponse, AdminUser } from '../types';
import { Backdrop } from './Overlays';
import '../styles/admin-account.css';

/** runs a change on the page: reloads the account and shows the done line; false when refused */
type Run = (fn: () => Promise<unknown>, done: string) => Promise<boolean>;

/** 🔑 Reset code row: on until a time or off; Make / New code and Turn off. The code is shown once and never kept */
export function ResetCodeRow({ user, token, busy, run }: { user: AdminUser; token: string | null; busy: boolean; run: Run }) {
  const [shown, setShown] = useState<AdminResetCodeResponse | null>(null);
  const [copied, setCopied] = useState(false);
  // older servers don't send it: treat as off
  const until = user.resetCodeUntil && Date.parse(user.resetCodeUntil) > Date.now() ? user.resetCodeUntil : null;

  const send = (on: boolean) => {
    const body: AdminResetCodeBody = { on };
    const box: { got: AdminResetCodeResponse | null } = { got: null };
    void run(async () => {
      box.got = await api<AdminResetCodeResponse>(`/admin/users/${user.id}/reset-code`, { body, token });
    }, on ? 'Reset code made' : 'Reset code turned off').then(() => {
      setCopied(false);
      // the code is shown once: keep it even if the page reload after making it failed
      setShown(box.got?.code ? box.got : null);
    });
  };

  const copy = async () => {
    if (!shown?.code) return;
    try {
      await navigator.clipboard.writeText(shown.code);
      setCopied(true);
    } catch {
      // clipboard blocked: the code is on screen to copy by hand
    }
  };

  return (
    <div className="stack-tight">
      <div className="access-row">
        <span className="grow">
          🔑 Reset code <span className="muted small">{until ? `on until ${dateTime(until)}` : 'off'}</span>
        </span>
        <button className="btn small" disabled={busy} onClick={() => send(true)}>
          {until ? 'New code' : 'Make code'}
        </button>
        {until && (
          <button className="btn small ghost danger-text" disabled={busy} onClick={() => send(false)}>
            Turn off
          </button>
        )}
      </div>
      {shown?.code && (
        <div className="aa-code-box" role="status">
          <b className="aa-code" data-no-translate>
            {shown.code}
          </b>
          <p className="small">Send this code on WhatsApp. It's shown only once.</p>
          <div className="aa-code-actions">
            <button className="btn small primary" onClick={() => void copy()}>
              {copied ? '✓ Copied' : '📋 Copy'}
            </button>
            <button className="btn small ghost" onClick={() => setShown(null)}>
              Hide
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

/** 🗑️ Delete account: a red button, then a confirm that needs the username typed */
export function DeleteAccount({ user, token, busy, run }: { user: AdminUser; token: string | null; busy: boolean; run: Run }) {
  const [asking, setAsking] = useState(false);
  const [typed, setTyped] = useState('');
  const match = typed.trim().toLowerCase() === user.username;

  if (user.deleted) {
    return (
      <section className="panel stack-tight">
        <p className="aa-deleted">🗑️ Deleted account</p>
      </section>
    );
  }

  const close = () => {
    setAsking(false);
    setTyped('');
  };
  const go = () => {
    const body: AdminDeleteBody = { confirm: typed.trim().toLowerCase() };
    close();
    void run(() => api(`/admin/users/${user.id}/delete`, { body, token }), 'Deleted account');
  };

  return (
    <section className="panel stack-tight">
      <button className="btn block danger" disabled={busy} onClick={() => setAsking(true)}>
        🗑️ Delete account
      </button>
      {asking && (
        <Backdrop center onClose={close}>
          <div className="confirm-box">
            <h3>{`Delete ${user.displayName}?`}</h3>
            <p className="muted">
              {`This erases ${user.displayName}'s personal data for good: name, password, friends, messages and looks. Saved games stay without the name. Type the username to confirm.`}
            </p>
            <input
              className="input"
              aria-label="Username"
              autoCapitalize="none"
              autoComplete="off"
              spellCheck={false}
              placeholder={user.username}
              value={typed}
              onChange={(e) => setTyped(e.target.value)}
            />
            <div className="confirm-actions">
              <button className="btn ghost" onClick={close}>
                Cancel
              </button>
              <button className={cx('btn', 'danger')} disabled={!match} onClick={go}>
                Delete
              </button>
            </div>
          </div>
        </Backdrop>
      )}
    </section>
  );
}
