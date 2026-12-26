// An app left open across a deploy still runs the old build and asks for files that are gone (every screen downloads its
// own files the first time it opens). That used to flash "Something went wrong" and bounce to Home. Now:
//  1. a screen whose files are gone shows "Getting the new version…" and the app loads fresh;
//  2. the app notices a new build by itself and loads it while nobody is looking and no table is open.

/** at most one reload a minute, so files that are really missing reach the error screen instead of a reload loop */
const GAP_MS = 60_000;
/** how often an app that comes back on screen asks whether there is a new build */
const CHECK_MS = 5 * 60_000;
const RELOADED_KEY = 'bluff.chunkReload';
const SEAT_KEY = 'bluff.session';

function mayReload(): boolean {
  try {
    const last = Number(sessionStorage.getItem(RELOADED_KEY)) || 0;
    if (Date.now() - last < GAP_MS) return false;
    sessionStorage.setItem(RELOADED_KEY, String(Date.now()));
    return true;
  } catch {
    return false;
  }
}

/** a seat in a room (lobby or game) is kept in this tab: nothing reloads under it */
function atTable(): boolean {
  try {
    return !!sessionStorage.getItem(SEAT_KEY);
  } catch {
    return true;
  }
}

/** over everything, so the error screen under it is never seen in the moment before the reload */
function cover(): void {
  if (document.getElementById('fresh-build')) return;
  let hindi = false;
  try {
    hindi = localStorage.getItem('bluff.lang') === 'hi';
  } catch {
    // storage blocked: English
  }
  const el = document.createElement('div');
  el.id = 'fresh-build';
  el.setAttribute('role', 'status');
  el.textContent = hindi ? 'नया वर्ज़न आ रहा है…' : 'Getting the new version…';
  el.style.cssText =
    'position:fixed;inset:0;z-index:2147483647;display:flex;align-items:center;justify-content:center;padding:24px;background:#120b2e;color:#ffe9a3;font:700 18px/1.4 system-ui,sans-serif;text-align:center';
  document.body.appendChild(el);
}

/** blocked: a moment when a reload would lose something that isn't saved (a one-phone game) */
export function watchBuild(blocked: () => boolean = () => false): void {
  // 1: a file of the old build is gone
  window.addEventListener('vite:preloadError', (e) => {
    // no internet: a reload can't fetch anything new and would only drop what is on screen
    if (!navigator.onLine || blocked() || !mayReload()) return;
    e.preventDefault();
    cover();
    location.reload();
  });

  // 2: a new build is out (its service worker took over): load it when the app is put away, never under a table
  if (!import.meta.env.PROD || !('serviceWorker' in navigator)) return;
  let controlled = !!navigator.serviceWorker.controller;
  let stale = false;
  let checkedAt = Date.now();
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    // the very first worker taking over is not a new build
    if (controlled) stale = true;
    controlled = true;
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      if (stale && navigator.onLine && !atTable() && !blocked() && mayReload()) location.reload();
      return;
    }
    if (Date.now() - checkedAt < CHECK_MS) return;
    checkedAt = Date.now();
    void navigator.serviceWorker
      .getRegistration()
      .then((r) => r?.update())
      .catch(() => {});
  });
}
