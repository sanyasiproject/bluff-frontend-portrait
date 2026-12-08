// A look row's label that folds the row to the one in use; the arrow opens every choice (the same file in both apps)
import { useState } from 'react';
import { cx } from '../lib/cards';

/** which rows are open, by key; every row starts folded */
export function useFolds() {
  const [open, setOpen] = useState<Record<string, boolean>>({});
  return {
    isOpen: (key: string) => open[key] === true,
    toggle: (key: string) => setOpen((o) => ({ ...o, [key]: !o[key] })),
  };
}

/** the label with an "All N ▾" / "Hide ▴" button; folded, the caller shows only the item in use */
export function FoldLabel({ label, open, count, onToggle }: { label: string; open: boolean; count: number; onToggle: () => void }) {
  return (
    <button type="button" className="fold-head fold-label" aria-expanded={open} onClick={onToggle}>
      <span className="label">{label}</span>
      <span className={cx('fold-btn', open && 'open')}>
        {open ? 'Hide' : `All ${count}`} <i aria-hidden>▾</i>
      </span>
    </button>
  );
}
