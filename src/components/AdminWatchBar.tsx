import { useLayoutEffect, useRef, useState } from 'react';
import { cx } from '../lib/cards';
import { ADMIN_WATCH_TEXT, type RoomView } from '../types';
import type { Actions } from '../useBluff';
import '../styles/admin-watch.css';

// 🕵️ An admin who opened a room from the Admin section is hidden from everyone (view.adminWatch).
// This slim bar stays on top of the lobby, every table and the result page; its button shows or hides them.

/** the bar; App draws it once, above the screen, only while view.adminWatch is there */
export function AdminWatchBar({ view, actions }: { view: RoomView; actions: Actions }) {
  const bar = useRef<HTMLDivElement>(null);
  const [busy, setBusy] = useState(false);
  const shown = view.adminWatch?.shown === true;

  // the bar's height goes to the style sheet, so screens, sheets and toasts start under it
  useLayoutEffect(() => {
    const el = bar.current;
    if (!el) return;
    const root = document.documentElement;
    const measure = () => root.style.setProperty('--aw-h', `${el.offsetHeight}px`);
    root.dataset.adminWatch = '1';
    measure();
    const watch = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(measure);
    watch?.observe(el);
    return () => {
      watch?.disconnect();
      delete root.dataset.adminWatch;
      root.style.removeProperty('--aw-h');
    };
  }, []);

  const flip = async () => {
    if (busy) return;
    setBusy(true);
    // a refusal shows as the usual error note
    await actions.adminShow(!shown);
    setBusy(false);
  };

  return (
    <div ref={bar} className={cx('admin-watch-bar', shown && 'shown')} role="status">
      <div className="admin-watch-in">
        <p className="admin-watch-text">{shown ? ADMIN_WATCH_TEXT.shown : ADMIN_WATCH_TEXT.hidden}</p>
        <button type="button" className="admin-watch-btn" disabled={busy} onClick={() => void flip()}>
          {shown ? ADMIN_WATCH_TEXT.hide : ADMIN_WATCH_TEXT.show}
        </button>
      </div>
    </div>
  );
}
