// Admin 🪙 Economy: 🎁 gift to everyone (form, confirm, recent gifts with Stop)
import { useCallback, useEffect, useState } from 'react';
import { api, errorText } from '../lib/api';
import { cx } from '../lib/cards';
import { formatCoins } from '../lib/coins';
import { dateTime } from '../lib/dates';
import { GIFT_CLAIM_DAYS, GIFT_MAX_COINS, GIFT_MESSAGE_MAX, type AdminGift, type AdminGiftsResponse, type GiftAudience } from '../types';
import type { Auth } from '../useAuth';
import { ConfirmBox } from './ConfirmBox';
import '../styles/admin-gifts.css';

type Pick = 'all' | 'active7' | 'active30';
const AUDIENCES: [Pick, string][] = [
  ['all', 'Everyone'],
  ['active7', 'Active in 7 days'],
  ['active30', 'Active in 30 days'],
];
const audienceOf = (p: Pick): GiftAudience => (p === 'all' ? { kind: 'all' } : { kind: 'active', days: p === 'active7' ? 7 : 30 });

/** who a gift is for, in words */
export const audienceText = (a: GiftAudience) => (a.kind === 'all' ? 'Every account' : a.days === 7 ? 'Accounts active in the last 7 days' : 'Accounts active in the last 30 days');

const STATUS: Record<AdminGift['status'], string> = { live: 'Live', stopped: 'Stopped', expired: 'Expired' };

export function AdminGifts({ auth }: { auth: Auth }) {
  const [gifts, setGifts] = useState<AdminGift[] | null>(null);
  const [coins, setCoins] = useState('');
  const [pick, setPick] = useState<Pick>('all');
  const [message, setMessage] = useState('');
  const [asking, setAsking] = useState(false);
  const [stopping, setStopping] = useState<AdminGift | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [done, setDone] = useState('');

  const load = useCallback(async () => {
    try {
      setGifts((await api<AdminGiftsResponse>('/admin/gifts', { token: auth.token })).gifts);
      setError('');
    } catch (err) {
      setError(errorText(err));
    }
  }, [auth.token]);
  useEffect(() => void load(), [load]);

  const amount = Number(coins);
  const text = message.trim();
  const ready = Number.isInteger(amount) && amount >= 1 && amount <= GIFT_MAX_COINS && text.length >= 1 && text.length <= GIFT_MESSAGE_MAX;

  const send = async () => {
    setAsking(false);
    setBusy(true);
    setDone('');
    try {
      const body = { coins: amount, audience: audienceOf(pick), message: text };
      setGifts((await api<AdminGiftsResponse>('/admin/gifts', { body, token: auth.token })).gifts);
      setCoins('');
      setMessage('');
      setError('');
      setDone('Gift sent');
    } catch (err) {
      setError(errorText(err));
    } finally {
      setBusy(false);
    }
  };

  const stop = async (g: AdminGift) => {
    setStopping(null);
    setBusy(true);
    try {
      setGifts((await api<AdminGiftsResponse>(`/admin/gifts/${g.id}/stop`, { body: {}, token: auth.token })).gifts);
      setError('');
    } catch (err) {
      setError(errorText(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="panel as-panel ag-box">
      <h3>🎁 Gift to everyone</h3>
      <p className="muted small ag-tip">{`Each account gets it the next time it opens the app, for ${GIFT_CLAIM_DAYS} days.`}</p>
      <div className="ag-form">
        <label className="ag-field">
          <span className="muted small">Coins each</span>
          <input className="input" type="number" inputMode="numeric" min={1} max={GIFT_MAX_COINS} step={1} placeholder={`1 to ${GIFT_MAX_COINS}`} value={coins} onChange={(e) => setCoins(e.target.value)} />
        </label>
        <div className="ag-field">
          <span className="muted small">Who gets it</span>
          <div className="mini-seg" role="group" aria-label="Who gets it">
            {AUDIENCES.map(([v, label]) => (
              <button key={v} type="button" className={cx(v === pick && 'on')} aria-pressed={v === pick} onClick={() => setPick(v)}>
                {label}
              </button>
            ))}
          </div>
        </div>
        <label className="ag-field ag-wide">
          <span className="muted small">
            <span>Message</span> <span data-no-translate>{`${text.length}/${GIFT_MESSAGE_MAX}`}</span>
          </span>
          <input className="input" maxLength={GIFT_MESSAGE_MAX} placeholder="e.g. Sorry for the downtime!" value={message} onChange={(e) => setMessage(e.target.value)} />
        </label>
        <button className="btn primary block" disabled={!ready || busy} onClick={() => setAsking(true)}>
          Send gift
        </button>
        {done && <span className="ag-ok">{done}</span>}
      </div>
      {error && <p className="form-error">{error}</p>}

      <h3>Recent gifts</h3>
      {!gifts ? (
        !error && <p className="muted small">Loading…</p>
      ) : gifts.length === 0 ? (
        <p className="muted small">No gifts yet</p>
      ) : (
        <ul className="ag-list">
          {gifts.map((g) => (
            <li key={g.id} className={cx('ag-row', g.status !== 'live' && 'ended')}>
              <div className="ag-row-top">
                <b className="gold-text" data-no-translate>{`🪙 ${formatCoins(g.coins)}`}</b>
                <span>{audienceText(g.audience)}</span>
                <span className={cx('tag', g.status === 'live' && 'ag-live')}>{STATUS[g.status]}</span>
                <span className="grow" />
                {g.status === 'live' && (
                  <button className="btn small ghost" disabled={busy} onClick={() => setStopping(g)}>
                    Stop
                  </button>
                )}
              </div>
              <p className="ag-msg" data-no-translate>{`“${g.message}”`}</p>
              <p className="muted small ag-meta">
                <span>Sent</span> <span data-no-translate>{dateTime(g.sentAt)}</span>
                {' · '}
                <span>Paid</span> <b data-no-translate>{`${formatCoins(g.claimed)} / ${formatCoins(g.eligible)}`}</b>
                {' · '}
                <span>{g.status === 'stopped' ? 'Stopped' : g.status === 'expired' ? 'Expired' : 'Expires'}</span>{' '}
                <span data-no-translate>{dateTime(g.stoppedAt ?? g.expiresAt)}</span>
              </p>
            </li>
          ))}
        </ul>
      )}

      {asking && (
        <ConfirmBox
          title="Send this gift?"
          danger={false}
          body={
            <>
              <span>{audienceText(audienceOf(pick))}</span>
              <br />
              <b className="gold-text" data-no-translate>{`🪙 ${formatCoins(amount)}`}</b> <span>each</span>
              <br />
              <span data-no-translate>{`“${text}”`}</span>
            </>
          }
          action="Send gift"
          onCancel={() => setAsking(false)}
          onConfirm={() => void send()}
        />
      )}
      {stopping && (
        <ConfirmBox
          title="Stop this gift?"
          body="Accounts that haven't claimed it yet won't get it. Coins already paid stay."
          action="Stop"
          onCancel={() => setStopping(null)}
          onConfirm={() => void stop(stopping)}
        />
      )}
    </section>
  );
}
