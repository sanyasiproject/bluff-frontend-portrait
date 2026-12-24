import { api } from '../lib/api';
import type { UsageApp } from '../types';

const KEY = 'bluff.build';

/** once per version on this phone: tells the server the app was downloaded, so admins see how much Vercel is used; only counted */
export function countNewBuild(app: UsageApp): void {
  if (!import.meta.env.PROD) return;
  // the start file's name changes with every version
  const build = document.querySelector<HTMLScriptElement>('script[type="module"][src]')?.src.split('/').pop();
  if (!build) return;
  try {
    if (localStorage.getItem(KEY) === build) return;
    localStorage.setItem(KEY, build);
  } catch {
    // storage blocked: not counted, or it would count on every visit
    return;
  }
  // after the first screen, which needs the connection more
  window.setTimeout(() => void api('/usage/build', { body: { app } }).catch(() => undefined), 8000);
}
