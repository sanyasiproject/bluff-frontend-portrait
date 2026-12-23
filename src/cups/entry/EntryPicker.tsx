// "Entry per player" on the wizard's last step: free, a few ready amounts or the host's own, and what it means in one line
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { cx } from '../../lib/cards';
import { formatCoins } from '../../lib/coins';
import { CUPS } from '../../types';
import { Coin } from '../prize/Coin';
import { ENTRY_UI } from './text';
import '../../styles/cups-prize.css';

/** the ready amounts; those above the admin's limit are left out */
const AMOUNTS = [100, 500, 1_000, 5_000];

export interface EntryPickerProps {
  /** coins each player pays (0: free) */
  entry: number;
  /** the most a host can ask today */
  max: number;
  onPick: (entry: number) => void;
  /** what is wrong with it: outside the limits, or more than the host has */
  problem: string | null;
  /** the host is typing their own amount (a half typed one isn't a mistake yet) */
  onTyping: (on: boolean) => void;
}

export function EntryPicker({ entry, max, onPick, problem, onTyping }: EntryPickerProps) {
  const ready = AMOUNTS.filter((n) => n <= max);
  const [own, setOwn] = useState(entry > 0 && !ready.includes(entry));
  const tapped = useRef(false);
  // another step opened while the box had the keyboard
  useEffect(() => () => onTyping(false), [onTyping]);
  const count = ready.length + 2;
  const outside = !!problem && (entry < CUPS.entryMin || entry > max);
  const pick = (n: number) => {
    setOwn(false);
    onPick(n);
  };
  const chip = (on: boolean) => ({ type: 'button' as const, role: 'radio', 'aria-checked': on, className: cx('cen-chip', on && 'on') });
  return (
    <section className="cen" aria-label={ENTRY_UI.title}>
      <b className="cen-title">{ENTRY_UI.title}</b>
      <div className="cen-chips" role="radiogroup" aria-label={ENTRY_UI.title} style={{ '--n': count, '--cols': count > 4 ? 3 : count } as CSSProperties}>
        <button {...chip(!own && entry === 0)} onClick={() => pick(0)}>
          {ENTRY_UI.freeChip}
        </button>
        {ready.map((n) => (
          <button key={n} {...chip(!own && entry === n)} onClick={() => pick(n)}>
            <Coin size={14} />
            <span data-no-translate>{formatCoins(n)}</span>
          </button>
        ))}
        <button {...chip(own)} onClick={() => ((tapped.current = true), setOwn(true))}>
          {ENTRY_UI.other}
        </button>
      </div>
      {own && (
        <label className="cen-own">
          <Coin size={20} />
          <input
            className="input"
            type="text"
            inputMode="numeric"
            pattern="[0-9]*"
            autoComplete="off"
            aria-label={ENTRY_UI.own}
            value={entry || ''}
            maxLength={String(max).length + 1}
            // the keyboard opens for a tap on Other, not when an own amount is shown again
            autoFocus={tapped.current}
            onChange={(e) => onPick(Number(e.target.value.replace(/\D/g, '')))}
            onFocus={(e) => {
              onTyping(true);
              e.target.select();
            }}
            onBlur={() => {
              onTyping(false);
              // left empty: free
              if (!entry) setOwn(false);
            }}
            onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()}
          />
          <small>{ENTRY_UI.range(CUPS.entryMin, max)}</small>
        </label>
      )}
      {!outside && <small className="cen-line">{entry > 0 ? ENTRY_UI.everyonePays(entry) : ENTRY_UI.nobodyPays}</small>}
      {problem && <small className="cen-line is-bad">{problem}</small>}
    </section>
  );
}
