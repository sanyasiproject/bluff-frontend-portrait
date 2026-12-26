import { useEffect, useState, type MouseEvent } from 'react';
import { createPortal } from 'react-dom';
import { useLang, type Lang } from '../lib/i18n/lang';
import '../styles/legal.css';

// Rules and Privacy open INSIDE the app, as a page over the screen: no new tab and no leaving the app (an installed app has one
// window, so a link away from it blanks the game). The words come from the static pages in public/ (also served at /terms, /privacy)
type Which = 'terms' | 'privacy';
const TITLE: Record<Which, Record<Lang, string>> = { terms: { en: 'Rules', hi: 'नियम' }, privacy: { en: 'Privacy', hi: 'प्राइवेसी' } };
const WORDS: Record<Lang, { back: string; wait: string; failed: string; open: string }> = {
  en: { back: 'Back', wait: 'Loading…', failed: "This page couldn't be loaded. Check your internet and try again.", open: 'Open it in the browser' },
  hi: { back: 'वापस', wait: 'लोड हो रहा है…', failed: 'यह पेज लोड नहीं हो पाया। इंटरनेट देखकर फिर कोशिश करें।', open: 'ब्राउज़र में खोलें' },
};

/** the page's words in one language, as safe HTML: the static page holds English first, then Hindi in #hindi */
function wordsOf(html: string, lang: Lang): string {
  const main = new DOMParser().parseFromString(html, 'text/html').querySelector('main');
  if (!main) return '';
  const hindi = main.querySelector('#hindi');
  let part: Element = main;
  if (lang === 'hi' && hindi) part = hindi;
  else hindi?.remove();
  // the page's own links to the top, the other language and the game make no sense in here
  part.querySelectorAll('script, style, link, iframe, nav, .jump, hr, h1').forEach((el) => el.remove());
  part.querySelectorAll('*').forEach((el) => [...el.attributes].forEach((a) => a.name.startsWith('on') && el.removeAttribute(a.name)));
  // the page's class names get a name of their own: the app has a .card too (a playing card)
  part.querySelectorAll('[class]').forEach((el) => (el.className = el.className.split(/\s+/).filter(Boolean).map((c) => `legal-${c}`).join(' ')));
  return part.innerHTML;
}

function LegalPage({ which, onClose, onOpen }: { which: Which; onClose: () => void; onOpen: (w: Which) => void }) {
  const lang = useLang();
  const [html, setHtml] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let live = true;
    setHtml(null);
    setFailed(false);
    fetch(`/${which}.html`)
      .then((r) => (r.ok ? r.text() : Promise.reject(new Error(String(r.status)))))
      .then((text) => live && setHtml(text))
      .catch(() => live && setFailed(true));
    return () => {
      live = false;
    };
  }, [which]);
  // Escape closes it, like the app's other pages
  useEffect(() => {
    const key = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  }, [onClose]);
  const other: Which = which === 'terms' ? 'privacy' : 'terms';
  const w = WORDS[lang];
  // a link in the words to the other page opens it in here too
  const tapped = (e: MouseEvent<HTMLDivElement>) => {
    const href = (e.target as Element).closest('a')?.getAttribute('href') ?? '';
    const to = /^\/(terms|privacy)\b/.exec(href)?.[1] as Which | undefined;
    if (to) {
      e.preventDefault();
      onOpen(to);
    } else if (href === '/' || href.startsWith('#')) e.preventDefault();
  };
  return createPortal(
    <div className="legal-page" role="dialog" aria-modal="true" aria-label={TITLE[which][lang]} data-no-translate>
      <header className="legal-head">
        <button type="button" className="legal-back" onClick={onClose} aria-label={w.back}>
          ← {w.back}
        </button>
        <button type="button" className="legal-other" onClick={() => onOpen(other)}>
          {TITLE[other][lang]} →
        </button>
      </header>
      <div className="legal-body" lang={lang} onClick={tapped}>
        <h1>{TITLE[which][lang]}</h1>
        {html === null && !failed && <p className="legal-wait">{w.wait}</p>}
        {failed && (
          <p className="legal-wait">
            {w.failed}{' '}
            <a href={`/${which}`} target="_blank" rel="noopener">
              {w.open}
            </a>
          </p>
        )}
        {/* our own static page, read from this site: no words from players are in it */}
        {html !== null && <div dangerouslySetInnerHTML={{ __html: wordsOf(html, lang) }} />}
      </div>
    </div>,
    document.body,
  );
}

/** the two links and the page they open; href stays for a long press or a new tab */
function useLegal() {
  const [open, setOpen] = useState<Which | null>(null);
  const link = (which: Which) => ({
    href: `/${which}`,
    onClick: (e: MouseEvent) => {
      // a new tab on purpose (Ctrl or middle click) still works
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
      e.preventDefault();
      setOpen(which);
    },
  });
  const page = open && <LegalPage which={open} onClose={() => setOpen(null)} onOpen={setOpen} />;
  return { link, page };
}

/** sign-up form: what making an account agrees to */
export function LegalLine() {
  const { link, page } = useLegal();
  return (
    <p className="muted small center-text legal-line">
      By making an account you agree to the <a {...link('terms')}>Rules</a> and the <a {...link('privacy')}>Privacy page</a>
      {page}
    </p>
  );
}

/** Profile → Settings: one small row with both pages */
export function LegalRow() {
  const { link, page } = useLegal();
  return (
    <p className="muted small center-text legal-line legal-row">
      <a {...link('terms')}>Rules</a>
      {' · '}
      <a {...link('privacy')}>Privacy</a>
      {page}
    </p>
  );
}
