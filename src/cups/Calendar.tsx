// "Add to calendar" for a cup's start or meeting time: Google Calendar on Android and desktops, the phone's own Calendar on iPhones, iPads and Macs
import { cx } from '../lib/cards';
import type { CupView } from '../types';
import { inviteOf } from './invite';
import { cupLink, serverNow } from './kit';
import { googleCalendarUrl, icsPath, type CalendarEntry } from './when';

const MIN = 60_000;
/** iPhones, iPads and Macs open a calendar file by themselves */
const APPLE = typeof navigator !== 'undefined' && /iPhone|iPad|iPod|Macintosh/.test(navigator.userAgent);

/** the entry: the cup's name at its time; an open cup's runs until it closes, others an hour */
function entryOf(cup: CupView, at: number): CalendarEntry {
  const s = cup.settings;
  return { title: s.name, at, end: s.format === 'open' && s.closeAt && s.closeAt > at ? s.closeAt : at + 60 * MIN, link: cupLink(inviteOf(cup, serverNow())) };
}

export function CalendarButton({ cup, at, className }: { cup: CupView; at: number; className?: string }) {
  const e = entryOf(cup, at);
  return (
    <a className={cx('btn ghost small cop-cal', className)} href={APPLE ? icsPath(cup.code, e) : googleCalendarUrl(e)} target="_blank" rel="noopener noreferrer">
      📅 Add to calendar
    </a>
  );
}
