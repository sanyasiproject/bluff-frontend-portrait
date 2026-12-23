// Times in the cups screens: "9:00 PM", "tomorrow at 9:00 PM", "2 h 5 min", the quick picks of the create wizard, and a calendar entry.
// No imports, so tools/cups-when.test.ts runs it on its own
const MIN = 60_000;
const HOUR = 60 * MIN;
const DAY = 24 * HOUR;
const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** "9:00 PM" on this phone's clock */
export function timeText(at: number): string {
  const d = new Date(at);
  const h = d.getHours();
  return `${h % 12 || 12}:${String(d.getMinutes()).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`;
}

/** midnight at the start of the day `days` after this moment's day */
function dayStart(at: number, days = 0): number {
  const d = new Date(at);
  return new Date(d.getFullYear(), d.getMonth(), d.getDate() + days).getTime();
}

/** whole days from today to this moment's day (0: today) */
const daysTo = (at: number, now: number): number => Math.round((dayStart(at) - dayStart(now)) / DAY);

/** "Today", "Tomorrow", "Sat 27 Dec" */
export function dayText(at: number, now: number): string {
  const days = daysTo(at, now);
  if (days === 0) return 'Today';
  if (days === 1) return 'Tomorrow';
  const d = new Date(at);
  return `${DAYS[d.getDay()]} ${d.getDate()} ${MONTHS[d.getMonth()]}`;
}

/** later today, or in this night's small hours ("1:00 AM" said at 11 PM) */
const tonight = (at: number, now: number): boolean => daysTo(at, now) === 0 || (daysTo(at, now) === 1 && new Date(at).getHours() < 5 && new Date(now).getHours() >= 12);

/** "9:00 PM" today (and "1:00 AM" tonight), else "Tomorrow, 9:00 PM" or "Sat 27 Dec, 9:00 PM" */
export const whenText = (at: number, now: number): string => (tonight(at, now) ? timeText(at) : `${dayText(at, now)}, ${timeText(at)}`);

/** "45 min", "2 h 5 min", "1 day 3 h": a long wait in words */
export function longText(ms: number): string {
  const min = Math.max(1, Math.ceil(ms / MIN));
  if (min < 60) return `${min} min`;
  const h = Math.floor(min / 60);
  if (h < 24) return min % 60 ? `${h} h ${min % 60} min` : `${h} h`;
  const d = Math.floor(h / 24);
  const days = `${d} ${d === 1 ? 'day' : 'days'}`;
  return h % 24 ? `${days} ${h % 24} h` : days;
}

// ---------- quick picks ----------

export interface WhenPick {
  key: string;
  /** "In 1 hour", "Tonight", "Tomorrow" */
  label: string;
  at: number;
}

/** the next clean 5 minutes at or after this moment */
const clean = (at: number): number => Math.ceil(at / (5 * MIN)) * 5 * MIN;
/** this hour of the day `days` after today */
const hourOf = (now: number, hour: number, days = 0): number => {
  const d = new Date(dayStart(now, days));
  d.setHours(hour);
  return d.getTime();
};

/** a cup's start: in half an hour, in an hour, tonight (the next evening hour well after that), tomorrow at 9 */
export function startPicks(now: number): WhenPick[] {
  const picks: WhenPick[] = [
    { key: '30', label: 'In 30 min', at: clean(now + 30 * MIN) },
    { key: '60', label: 'In 1 hour', at: clean(now + HOUR) },
  ];
  const tonight = [21, 22, 23].map((h) => hourOf(now, h)).find((t) => t > now + 75 * MIN);
  if (tonight) picks.push({ key: 'tonight', label: 'Tonight', at: tonight });
  picks.push({ key: 'tomorrow', label: 'Tomorrow', at: hourOf(now, 21, 1) });
  return picks;
}

/** an open cup's closing time: in 1, 2 or 4 hours, and 11 at night while that's an hour away or more */
export function closePicks(now: number): WhenPick[] {
  const picks: WhenPick[] = [1, 2, 4].map((h) => ({ key: `${h}h`, label: h === 1 ? 'In 1 hour' : `In ${h} hours`, at: clean(now + h * HOUR) }));
  const night = hourOf(now, 23);
  if (night >= now + HOUR) picks.push({ key: 'night', label: 'Tonight', at: night });
  return picks;
}

/** where a new open cup closes: 11 at night, or in 2 hours when that's near */
export const defaultClose = (now: number): number => closePicks(now).find((p) => p.key === 'night')?.at ?? clean(now + 2 * HOUR);

/** meeting times inside an open cup: the clean hours at least 20 minutes from now and before it closes (at most 4: the evening ones) */
export function meetPicks(now: number, close: number): number[] {
  const out: number[] = [];
  for (let t = Math.ceil((now + 20 * MIN) / (30 * MIN)) * 30 * MIN; t <= close - 20 * MIN; t += 30 * MIN) out.push(t);
  const hours = out.filter((t) => new Date(t).getMinutes() === 0);
  const list = hours.length >= 2 ? hours : out;
  // the evening first: 9 PM and the hours around it
  const far = (t: number) => Math.abs(new Date(t).getHours() - 21);
  return [...list].sort((a, b) => far(a) - far(b) || a - b).slice(0, 4).sort((a, b) => a - b);
}

/** where everyone meets unless the host picks another time: 9 PM, or the hour nearest to it (null: no room for one) */
export function defaultMeet(now: number, close: number): number | null {
  const list = meetPicks(now, close);
  const far = (t: number) => Math.abs(t - hourOf(t, 21));
  return list.length ? list.reduce((best, t) => (far(t) < far(best) ? t : best)) : null;
}

// ---------- the phone's own time fields ----------

const two = (n: number) => String(n).padStart(2, '0');

/** a moment as <input type="datetime-local"> wants it */
export function toField(at: number): string {
  const d = new Date(at);
  return `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}T${two(d.getHours())}:${two(d.getMinutes())}`;
}

/** the moment a datetime-local field holds (null: empty or not a time) */
export function fromField(value: string): number | null {
  const at = new Date(value).getTime();
  return Number.isFinite(at) && at > 0 ? at : null;
}

// ---------- a calendar entry ----------

export interface CalendarEntry {
  title: string;
  at: number;
  end: number;
  /** the cup's link */
  link: string;
}

/** 20261222T153000Z */
const stamp = (at: number): string => new Date(at).toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '');

/** Google Calendar with the entry filled in (Android opens its app) */
export function googleCalendarUrl(e: CalendarEntry): string {
  const q = new URLSearchParams({ action: 'TEMPLATE', text: e.title, dates: `${stamp(e.at)}/${stamp(e.end)}`, details: e.link });
  return `https://calendar.google.com/calendar/render?${q.toString()}`;
}

/** the app's own .ics page for iPhones and Macs: Calendar opens it with an Add button (api/i.ts) */
export function icsPath(code: string, e: CalendarEntry): string {
  const q = new URLSearchParams({ n: e.title, at: String(e.at), end: String(e.end) });
  return `/i/cup/${code}.ics?${q.toString()}`;
}
