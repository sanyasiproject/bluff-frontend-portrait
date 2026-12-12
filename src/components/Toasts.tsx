import { useLayoutEffect, useState } from 'react';
import { cx } from '../lib/cards';
import { useNow } from '../lib/useNow';
import type { Note } from '../useBluff';

const VISIBLE_MS = 3500;
const LONG_MS = 6000;
/** a table's status strip, just under its seat chips: toasts sit on it so chips and board stay clear */
const TABLE_STRIP = 'main.table .pg-strip';

export function Toasts({ notes }: { notes: Note[] }) {
  const now = useNow(500);
  // on a table (no popup open), the middle of its status strip; else null and the usual top spot
  const [at, setAt] = useState<number | null>(null);
  // forfeits and errors stay up longer so they're read
  const live = notes.filter((n) => now - n.at < (n.kind === 'forfeit' || n.kind === 'error' ? LONG_MS : VISIBLE_MS)).slice(at === null ? -2 : -1);
  useLayoutEffect(() => {
    const strip = live.length > 0 && !document.querySelector('.backdrop') ? document.querySelector(TABLE_STRIP) : null;
    const r = strip?.getBoundingClientRect();
    setAt(r && r.height > 0 ? Math.round(r.top + r.height / 2) : null);
  });
  return (
    <div className={cx('toasts', at !== null && 'on-table')} style={at !== null ? { top: at } : undefined} aria-live="polite">
      {live.map((n) => (
        <div key={n.key} className={cx('toast', n.kind)}>
          {n.text}
        </div>
      ))}
    </div>
  );
}
