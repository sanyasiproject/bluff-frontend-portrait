// Step 3's times: when a cup starts by itself, an open cup's closing and meeting times, and whether friends find it on their Home
import { useState } from 'react';
import { cx } from '../../lib/cards';
import { CUPS, type CupSettings } from '../../types';
import { serverNow, useServerNow } from '../kit';
import { closePicks, defaultMeet, fromField, meetPicks, startPicks, timeText, toField, whenText, type WhenPick } from '../when';
import '../../styles/cups-open.css';

interface TimesProps {
  s: CupSettings;
  set: (next: CupSettings) => void;
}

const MIN = 60_000;

/** time chips, one picked: the choice without a time, quick picks, and "Pick a time" with the phone's own time field */
function TimeChips({ label, value, picks, none, min, max, onPick }: {
  label: string;
  value: number | null;
  picks: WhenPick[];
  none?: { label: string; line: string };
  min: number;
  max: number;
  onPick: (at: number | null) => void;
}) {
  const now = useServerNow(30_000);
  const known = picks.some((p) => p.at === value);
  const [own, setOwn] = useState(value !== null && !known);
  const pick = (at: number | null) => {
    setOwn(false);
    onPick(at);
  };
  return (
    <>
      <div className="cwh-chips" role="radiogroup" aria-label={label}>
        {none && (
          <button type="button" role="radio" aria-checked={!own && value === null} className={cx('cwh-chip', !own && value === null && 'on')} onClick={() => pick(null)}>
            <b>{none.label}</b>
            <small>{none.line}</small>
          </button>
        )}
        {picks.map((p) => (
          <button key={p.key} type="button" role="radio" aria-checked={!own && value === p.at} className={cx('cwh-chip', !own && value === p.at && 'on')} onClick={() => pick(p.at)}>
            <b>{p.label}</b>
            {p.label !== timeText(p.at) && <small>{timeText(p.at)}</small>}
          </button>
        ))}
        <button type="button" role="radio" aria-checked={own} className={cx('cwh-chip is-own', own && 'on')} onClick={() => (setOwn(true), value === null && onPick(picks[0]?.at ?? min))}>
          <b>Pick a time</b>
          <small>{own && value ? whenText(value, now) : 'Any time'}</small>
        </button>
      </div>
      {own && (
        <input
          className="input cwh-field"
          type="datetime-local"
          aria-label={label}
          value={value ? toField(value) : ''}
          min={toField(min)}
          max={toField(max)}
          onChange={(e) => {
            const at = fromField(e.target.value);
            if (at) onPick(at);
          }}
        />
      )}
    </>
  );
}

/** "When does it start?": the host taps Start, or it starts by itself at a time everyone sees */
export function StartTime({ s, set }: TimesProps) {
  const [now] = useState(serverNow);
  const [picks] = useState(() => startPicks(now));
  return (
    <section className="cwh" aria-label="When does it start?">
      <b className="cwh-title">When does it start?</b>
      <TimeChips
        label="When does it start?"
        value={s.startAt ?? null}
        picks={picks}
        none={{ label: 'When I tap Start', line: 'Any time' }}
        min={now}
        max={now + CUPS.startAheadDays * 1_440 * MIN}
        onPick={(at) => set({ ...s, startAt: at ?? undefined })}
      />
      <small className="cwh-line">{s.startAt ? `It starts by itself. Everyone gets a reminder ${CUPS.remindMin} minutes before` : 'Pick a time and everyone sees a countdown'}</small>
    </section>
  );
}

/** an open cup: when it closes, and the one time inside it when everyone meets */
export function OpenTimes({ s, set }: TimesProps) {
  const [now] = useState(serverNow);
  const [closes] = useState(() => closePicks(now));
  const end = s.closeAt ?? closes[0].at;
  const meets: WhenPick[] = meetPicks(now, end).map((at) => ({ key: String(at), label: timeText(at), at }));
  const close = (at: number | null) => {
    if (!at) return;
    // a meeting time after the new closing time moves inside it
    const keep = s.startAt && s.startAt < at - 10 * MIN;
    set({ ...s, closeAt: at, startAt: keep ? s.startAt : s.startAt ? (defaultMeet(now, at) ?? undefined) : undefined });
  };
  return (
    <section className="cwh is-open" aria-label="How long is it open?">
      <b className="cwh-title">How long is it open?</b>
      <TimeChips label="How long is it open?" value={end} picks={closes} min={now + CUPS.openShortest * MIN} max={now + CUPS.openLongest * 60 * MIN} onPick={close} />
      <b className="cwh-title">Everyone meets at</b>
      <TimeChips
        key={`${end}`}
        label="Everyone meets at"
        value={s.startAt ?? null}
        picks={meets}
        none={{ label: 'No set time', line: 'Come any time' }}
        min={now}
        max={end}
        onPick={(at) => set({ ...s, startAt: at ?? undefined })}
      />
      <small className="cwh-line">{s.startAt ? `Friends play when they like. Everyone gets a reminder ${CUPS.remindMin} minutes before` : 'A meeting time helps: people find each other then'}</small>
    </section>
  );
}

/** the cup shows on my friends' Home with a Join button (the code and the link work either way) */
export function Findable({ s, set }: TimesProps) {
  const on = s.findable !== false;
  return (
    <button type="button" role="switch" aria-checked={on} className={cx('cwh-find', on && 'on')} onClick={() => set({ ...s, findable: !on })}>
      <span className="cwh-find-icon" aria-hidden>
        👥
      </span>
      <span className="cwh-find-text">
        <b>Show it to my friends</b>
        <small>{on ? 'It shows on their Home with a Join button' : 'Only people with the code or link can join'}</small>
      </span>
      <i className="cwh-switch" aria-hidden />
    </button>
  );
}
