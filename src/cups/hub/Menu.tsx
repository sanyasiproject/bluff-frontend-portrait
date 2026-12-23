// The cup page's header pieces: the code chip (tap to share), the ⋯ menu (how it works, edit rules, end, leave) and its popups
import { useEffect, useRef, useState } from 'react';
import { ConfirmBox } from '../../components/ConfirmBox';
import { cx } from '../../lib/cards';
import type { CupView } from '../../types';
import { entryOf, entryOnLeave } from '../entry/amounts';
import { ENTRY_UI } from '../entry/text';
import { HowItWorks } from '../HowItWorks';
import { inviteOf } from '../invite';
import { cupToast, serverNow, shareCup } from '../kit';
import type { CupsSource } from '../source';
import { devOpen } from './dev';
import type { MeInCup } from './util';

/** the cup's code; a tap shares the link (or copies it) */
export function CodeChip({ cup }: { cup: CupView }) {
  return (
    <button type="button" className="cup-code-chip" aria-label={`Share the cup code ${cup.code}`} onClick={() => void shareCup(inviteOf(cup, serverNow()))}>
      <b data-no-translate>{cup.code}</b>
      <span className="cup-code-share" aria-hidden>
        <svg viewBox="0 0 20 20" width="15" height="15">
          <path d="M10 2.5v10M6 6.2l4-3.7 4 3.7M4 10.5v5a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2v-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </span>
    </button>
  );
}

/** what leaving does, in one or two plain lines, and where my entry goes */
export function leaveText(cup: CupView, mine: MeInCup): string {
  const entry = entryOnLeave(cup, mine.id);
  const coins = entry ? ` ${entry === 'back' ? ENTRY_UI.leaveBack(entryOf(cup.settings)) : ENTRY_UI.leaveStays(entryOf(cup.settings))}` : '';
  return `${leaveWhat(cup, mine)}${coins}`;
}

function leaveWhat(cup: CupView, mine: MeInCup): string {
  const others = cup.entrants.filter((e) => !e.left && e.id !== mine.id).sort((a, b) => a.joinedAt - b.joinedAt);
  if (cup.status === 'lobby') {
    if (mine.host) return others.length ? `${others[0].name} becomes the host. You can join again with the code.` : 'Nobody else is here, so the cup ends.';
    return 'You can join again with the code while it is open.';
  }
  if (cup.settings.format === 'open')
    return `Your points stay. You can come back until it closes.${mine.host && others.length ? ` ${others[0].name} becomes the host.` : ''}`;
  const team = cup.teams.find((t) => t.id === mine.side);
  const partner = team ? cup.entrants.find((e) => team.members.includes(e.id) && e.id !== mine.id) : null;
  const out = partner ? `You and ${partner.name} are out of the cup.` : "You're out of the cup.";
  return `${out} Your matches ahead go to the others.${mine.host && others.length ? ` ${others[0].name} becomes the host.` : ''}`;
}

/** a popup the ⋯ menu opens; the page shows it (popups inside the sticky header bar would be trapped by its blur) */
export type HubDialog = 'how' | 'leave' | 'end' | null;

/** dev previews: a popup open at once (&open=how|leave|end) */
export const firstDialog = (): HubDialog => (devOpen('how') ? 'how' : devOpen('leave') ? 'leave' : devOpen('end') ? 'end' : null);

/** ⋯: How it works; host: Edit rules (lobby) or End cup (running); members: Leave cup */
export function HubMenu({ cup, mine, onEdit, onDialog }: { cup: CupView; mine: MeInCup; onEdit: (cup: CupView) => void; onDialog: (d: HubDialog) => void }) {
  const [open, setOpen] = useState(() => devOpen('menu'));
  const box = useRef<HTMLDivElement>(null);
  const on = cup.status === 'lobby' || cup.status === 'running';
  useEffect(() => {
    if (!open) return;
    const away = (e: PointerEvent) => {
      if (!box.current?.contains(e.target as Node)) setOpen(false);
    };
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('pointerdown', away);
    document.addEventListener('keydown', esc);
    return () => {
      document.removeEventListener('pointerdown', away);
      document.removeEventListener('keydown', esc);
    };
  }, [open]);
  const pick = (fn: () => void) => () => {
    setOpen(false);
    fn();
  };
  return (
    <div className="cup-menu" ref={box}>
      <button type="button" className={cx('cup-menu-btn', open && 'on')} aria-label="More" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
        <svg viewBox="0 0 20 20" width="18" height="18" aria-hidden>
          <circle cx="4" cy="10" r="2" fill="currentColor" />
          <circle cx="10" cy="10" r="2" fill="currentColor" />
          <circle cx="16" cy="10" r="2" fill="currentColor" />
        </svg>
      </button>
      {open && (
        <ul className="cup-menu-list" role="menu">
          <li>
            <button type="button" role="menuitem" onClick={pick(() => onDialog('how'))}>
              <span aria-hidden>📖</span>How it works
            </button>
          </li>
          {mine.host && cup.status === 'lobby' && (
            <li>
              <button type="button" role="menuitem" onClick={pick(() => onEdit(cup))}>
                <span aria-hidden>✏️</span>Edit rules
              </button>
            </li>
          )}
          {mine.host && cup.status === 'running' && (
            <li>
              <button type="button" role="menuitem" className="danger" onClick={pick(() => onDialog('end'))}>
                <span aria-hidden>⏹️</span>End cup
              </button>
            </li>
          )}
          {mine.member && on && (
            <li>
              <button type="button" role="menuitem" className="danger" onClick={pick(() => onDialog('leave'))}>
                <span aria-hidden>🚪</span>Leave cup
              </button>
            </li>
          )}
        </ul>
      )}
    </div>
  );
}

/** the menu's popups: how it works, and the leave / end confirms that say what happens */
export function HubDialogs({ cup, mine, source, dialog, onClose, onLeft }: { cup: CupView; mine: MeInCup; source: CupsSource; dialog: HubDialog; onClose: () => void; onLeft: () => void }) {
  const run = async (what: () => Promise<void>, done: string, after?: () => void) => {
    onClose();
    try {
      await what();
      cupToast(done);
      after?.();
    } catch (err) {
      cupToast(err instanceof Error ? err.message : 'Something went wrong');
    }
  };
  if (dialog === 'how') return <HowItWorks settings={cup.settings} onClose={onClose} />;
  if (dialog === 'leave')
    return <ConfirmBox title="Leave the cup?" body={leaveText(cup, mine)} action="Leave" cancel="Stay" onCancel={onClose} onConfirm={() => void run(() => source.leave(cup.id), 'You left the cup', onLeft)} />;
  if (dialog === 'end')
    return (
      <ConfirmBox
        title="End the cup for everyone?"
        body={`Nobody wins it. Games now on won't count. Results so far stay.${entryOf(cup.settings) ? ` ${ENTRY_UI.endBack(entryOf(cup.settings))}` : ''}`}
        action="End cup"
        cancel="Keep playing"
        onCancel={onClose}
        onConfirm={() => void run(() => source.end(cup.id), 'The cup has ended')}
      />
    );
  return null;
}
