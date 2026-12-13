import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { cx } from '../lib/cards';
import { useNow } from '../lib/useNow';
import type { Note } from '../useBluff';

const VISIBLE_MS = 3500;
const LONG_MS = 6000;
/** a table's status strip, just under its seat chips: toasts sit on it so chips and board stay clear */
const TABLE_STRIP = 'main.table .pg-strip';
/** what says the game's status on a table (party strips, Ludo and Saanp Seedhi's middle lines, any live status line) */
const STATUS = 'main.table .pg-strip, main.table .ld-mid > *, main.table [role="status"]';

const overlaps = (a: DOMRect, b: DOMRect) => a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;

export function Toasts({ notes }: { notes: Note[] }) {
  const now = useNow(500);
  // on a table (no popup open), the middle of its status strip; else null and the usual top spot
  const [at, setAt] = useState<number | null>(null);
  const box = useRef<HTMLDivElement>(null);
  // status lines a toast covers: they hide meanwhile, so a toast never sits on top of one (and nothing peeks out round it)
  const hidden = useRef<Element[]>([]);
  // forfeits and errors stay up longer so they're read
  const live = notes.filter((n) => now - n.at < (n.kind === 'forfeit' || n.kind === 'error' ? LONG_MS : VISIBLE_MS)).slice(at === null ? -2 : -1);
  useLayoutEffect(() => {
    const strip = live.length > 0 && !document.querySelector('.backdrop') ? document.querySelector(TABLE_STRIP) : null;
    const r = strip?.getBoundingClientRect();
    setAt(r && r.height > 0 ? Math.round(r.top + r.height / 2) : null);
    const under: Element[] = [];
    const t = live.length > 0 ? box.current?.getBoundingClientRect() : undefined;
    if (t && t.height > 0)
      document.querySelectorAll(STATUS).forEach((el) => {
        const e = el.getBoundingClientRect();
        if (e.height > 0 && overlaps(e, t)) under.push(el);
      });
    for (const el of hidden.current) if (!under.includes(el)) el.classList.remove('toast-over');
    for (const el of under) el.classList.add('toast-over');
    hidden.current = under;
  });
  useEffect(() => () => hidden.current.forEach((el) => el.classList.remove('toast-over')), []);
  return (
    <div ref={box} className={cx('toasts', at !== null && 'on-table')} style={at !== null ? { top: at } : undefined} aria-live="polite">
      {live.map((n) => (
        <div key={n.key} className={cx('toast', n.kind)}>
          {n.text}
        </div>
      ))}
    </div>
  );
}
