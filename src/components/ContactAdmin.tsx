import { useState } from 'react';
import { ApiError, api, errorText } from '../lib/api';
import { cx } from '../lib/cards';
import { CONTACT_SENT_TEXT, contactAgainAt, contactLeftOf, contactLeftText, tookContact } from '../lib/support';
import { useNow } from '../lib/useNow';
import { CONTACT_KINDS, CONTACT_LIMIT_TEXT, CONTACT_MIN_LENGTH, CONTACT_TEXT, DM_MAX_LENGTH, type ContactBody, type ContactKind, type ContactResponse } from '../types';
import type { Auth } from '../useAuth';
import { ConfirmBox } from './ConfirmBox';
import { whenText } from './PasswordAsk';
import '../styles/contact.css';

// Contact admin: a player's one message a day to the admins, whatever it is about (POST /api/me/contact). Profile → Settings
// has the card; the Support chat opens the same form in a sheet. The admins answer in the player's Support chat, never by name
// since 2026-12-26: CONTACT_PER_DAY messages a day (user.contactLeft), a password request has its own card (PasswordAsk.tsx), and the Support chat has its reply box back, so the sheet is gone

export const CONTACT_TITLE = '✉️ Contact admin';
/** the card's id: the Profile page's Contact admin link scrolls to it */
export const CONTACT_CARD_ID = 'contact-admin';
export const CONTACT_WROTE_TEXT = 'You wrote to the admins. They will answer in 💬 Messages';

/** the form's choices: a password request has its own card */
type FormKind = Exclude<ContactKind, 'password'>;
const FORM_KINDS = CONTACT_KINDS.filter((k): k is FormKind => k !== 'password');
/** each choice's button and what its text box asks for */
const KINDS: Record<FormKind, { label: string; hint: string }> = {
  report: { label: '🚩 Report a player', hint: 'Who is it, and what happened?' },
  other: { label: '💬 Something else', hint: 'Write your message' },
};

/** "You can write again tomorrow at 4:10 PM" */
export const contactWaitText = (againAt: number) => `You can write again ${whenText(againAt)}`;

/** when this account may write again and whether that is still ahead (looked at again every half minute) */
export function useContactWait(auth: Auth): { againAt: number; waiting: boolean } {
  const now = useNow(30_000);
  const againAt = contactAgainAt(auth.user);
  return { againAt, waiting: againAt > now };
}

/** the form: what it is about, the words with a count, Send with a confirm; onSent gets the server's answer */
export function ContactForm({ auth, onSent }: { auth: Auth; onSent?: (res: ContactResponse) => void }) {
  const [kind, setKind] = useState<FormKind | null>(null);
  const [text, setText] = useState('');
  const [confirm, setConfirm] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const body = text.trim();
  const count = [...body].length;
  // password help may go without words
  // since its own card: this form always needs words
  const short = count < CONTACT_MIN_LENGTH;
  // null on an older server: one message a day
  const left = contactLeftOf(auth.user);
  const ready = kind !== null && !short && count <= DM_MAX_LENGTH && !busy;

  const send = async () => {
    setConfirm(false);
    const user = auth.user;
    if (!kind || !user) return;
    setBusy(true);
    setError('');
    try {
      const res = await api<ContactResponse>('/me/contact', { body: { kind, ...(body && { text: body }) } satisfies ContactBody, token: auth.token });
      // the account says so at once: every screen shows when the next message may go
      tookContact(auth, res);
      // ready for the next message
      setText('');
      setKind(null);
      onSent?.(res);
    } catch (err) {
      setError(errorText(err));
      // today's message went from another phone: the account knows the time
      if (err instanceof ApiError && err.status === 429) void auth.refresh();
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      {left === null ? (
        <p className="muted small">Your message goes to the admins. You can write once a day.</p>
      ) : (
        <>
          <p className="muted small">Your message goes to the admins. They answer in 💬 Messages.</p>
          <p className="contact-left">{contactLeftText(left)}</p>
        </>
      )}
      <div className="contact-kinds" role="group" aria-label="What is it about?">
        {FORM_KINDS.map((k) => (
          <button key={k} type="button" className={cx('option', kind === k && 'on')} aria-pressed={kind === k} onClick={() => (setKind(k), setError(''))}>
            <b>{KINDS[k].label}</b>
          </button>
        ))}
      </div>
      <textarea
        className="input contact-text"
        rows={3}
        maxLength={DM_MAX_LENGTH}
        aria-label="Your message"
        placeholder={KINDS[kind ?? 'other'].hint}
        value={text}
        onChange={(e) => (setText(e.target.value), setError(''))}
      />
      <p className="muted small contact-foot">
        {/* why Send waits, in the server's own words */}
        <span>{!kind ? CONTACT_TEXT.kind : short && count > 0 ? CONTACT_TEXT.short : ''}</span>
        <span className="contact-count">{`${count}/${DM_MAX_LENGTH}`}</span>
      </p>
      {error && <p className="form-error">{error}</p>}
      <button type="button" className="btn primary block" disabled={!ready} onClick={() => setConfirm(true)}>
        {busy ? 'Please wait…' : 'Send'}
      </button>
      {confirm && (
        <ConfirmBox
          title="Send this to the admins?"
          body={left === null ? 'You can write only once a day.' : contactLeftText(left)}
          action="Send"
          danger={false}
          onCancel={() => setConfirm(false)}
          onConfirm={() => void send()}
        />
      )}
    </>
  );
}

/** Profile → Settings: the form, or when the next message may go while today's is used; never for admins */
export function ContactCard({ auth }: { auth: Auth }) {
  const [sent, setSent] = useState(false);
  const { againAt, waiting } = useContactWait(auth);
  const user = auth.user;
  // the admins are the ones who get these
  // since 2026-12-26 admins get this too: their message goes to the other admins and shows in Queries
  if (!user) return null;
  const left = contactLeftOf(user);
  return (
    <section id={CONTACT_CARD_ID} className="panel stack-tight contact-card">
      <h3 className="section-title">{CONTACT_TITLE}</h3>
      {left !== null ? (
        <>
          {sent && <p className="form-note">{CONTACT_SENT_TEXT}</p>}
          {/* today's messages are used up: the limit in the server's own words */}
          {left > 0 ? <ContactForm auth={auth} onSent={() => setSent(true)} /> : <p className="muted small contact-limit">{CONTACT_LIMIT_TEXT}</p>}
        </>
      ) : waiting ? (
        <>
          <p className={sent ? 'form-note' : 'muted small'}>{sent ? CONTACT_SENT_TEXT : CONTACT_WROTE_TEXT}</p>
          <p className="muted small">{contactWaitText(againAt)}</p>
        </>
      ) : (
        <ContactForm auth={auth} onSent={() => setSent(true)} />
      )}
    </section>
  );
}
