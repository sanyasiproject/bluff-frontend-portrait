// Home's Filter button with what is switched on beside it, the sheet it opens, and the line when no game fits. The same file in both apps.
import { useEffect, useState } from 'react';
import { Backdrop } from '../components/Overlays';
import { cx } from '../lib/cards';
import { useLang } from '../lib/i18n/lang';
import { filterPills, NO_FILTER, type Group, type HubFacts, type HubFilter } from './filter';
import '../styles/hub-filter.css';

interface Props {
  groups: Group[];
  /** games shown now */
  count: number;
  onChange: (change: Partial<HubFilter>) => void;
}

type Hindi = HubFacts['hindi'];
/** the games' Hindi names, loaded only for people who read or type Hindi: the dictionary is big */
export function useHindiNames(text: string): Hindi {
  const [hindi, setHindi] = useState<Hindi>(null);
  const need = useLang() === 'hi' || /[\u0900-\u097f]/.test(text);
  useEffect(() => {
    if (!need || hindi) return;
    let off = false;
    import('../lib/i18n/translate').then((m) => !off && setHindi(() => m.tr), () => undefined);
    return () => void (off = true);
  }, [need, hindi]);
  return hindi;
}

/** finds a game by its name while I type; `lift` moves it to the top of the page, so the keyboard doesn't cover the games */
export function SearchBox({ text, onText, lift }: { text: string; onText: (text: string) => void; lift?: boolean }) {
  return (
    <div className="hf-search" role="search">
      <svg viewBox="0 0 20 20" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden>
        <path d="M13.2 13.2 17 17M14.5 8.8a5.7 5.7 0 1 1-11.4 0 5.7 5.7 0 0 1 11.4 0Z" />
      </svg>
      <input
        value={text}
        placeholder="Search games"
        aria-label="Search games"
        maxLength={30}
        enterKeyHint="search"
        autoComplete="off"
        autoCorrect="off"
        spellCheck={false}
        onFocus={(e) => lift && e.currentTarget.parentElement?.scrollIntoView({ block: 'start', behavior: 'smooth' })}
        onChange={(e) => onText(e.target.value)}
        onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()}
      />
      {text && (
        <button type="button" aria-label="Clear" onClick={() => onText('')}>
          ✕
        </button>
      )}
    </div>
  );
}

/** first in the row of category chips; stays in sight while the row scrolls */
export function FilterBar({ groups, count, onChange }: Props) {
  const [open, setOpen] = useState(false);
  const pills = filterPills(groups);
  return (
    <>
      <button type="button" className={cx('hf-btn', pills.length > 0 && 'on')} aria-haspopup="dialog" onClick={() => setOpen(true)}>
        <svg viewBox="0 0 20 20" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden>
          <path d="M3 5h14M6 10h8M8.5 15h3" />
        </svg>
        <span>Filter</span>
        {pills.length > 0 && <b data-no-translate>{pills.length}</b>}
      </button>
      {pills.map((p) => (
        <button key={p.id} type="button" className="hf-pill" onClick={() => onChange(p.undo)}>
          <span>{p.label}</span>
          <i role="img" aria-label="Remove">✕</i>
        </button>
      ))}
      {open && <FilterSheet groups={groups} count={count} onChange={onChange} onClose={() => setOpen(false)} />}
    </>
  );
}

function FilterSheet({ groups, count, onChange, onClose }: Props & { onClose: () => void }) {
  const used = filterPills(groups).length > 0;
  return (
    <Backdrop center onClose={onClose}>
      <div className="hf-box">
        <div className="hf-head">
          <h3>Filter and sort games</h3>
          <button type="button" className="hf-x" aria-label="Close" onClick={onClose}>
            ✕
          </button>
        </div>
        <div className="hf-body">
          {groups.map((g) => (
            <section key={g.id} className={`hf-group ${g.id}`} role="group" aria-label={g.title}>
              <h4>{g.title}</h4>
              <div className="hf-choices">
                {g.choices.map((c) => (
                  <button key={c.id} type="button" className={cx('hf-choice', c.on && 'on')} aria-pressed={c.on} onClick={() => onChange(c.tap)}>
                    {c.label}
                  </button>
                ))}
              </div>
            </section>
          ))}
        </div>
        <div className="hf-foot">
          <button type="button" className="hf-clear" disabled={!used} onClick={() => onChange(NO_FILTER)}>
            Clear all
          </button>
          <button type="button" className="hf-show" onClick={onClose}>
            {count === 0 ? 'No game fits' : count === 1 ? 'Show 1 game' : `Show ${count} games`}
          </button>
        </div>
      </div>
    </Backdrop>
  );
}

/** in place of the games when none fits */
export function NoGameFits({ onClear }: { onClear: () => void }) {
  return (
    <div className="hf-none" role="status">
      <b>No game fits all of this</b>
      <button type="button" className="hf-show" onClick={onClear}>
        Show all games
      </button>
    </div>
  );
}
