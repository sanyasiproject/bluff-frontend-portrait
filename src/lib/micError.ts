// Why the phone wouldn't give us the mic, in words a player can act on. Used by room voice and cup voice; identical in both apps.

/** the quiet line when the phone takes the mic back (a call, another app, the page put away) */
export const MIC_STOPPED_TEXT = 'Your mic stopped. Tap 🎙️ to turn it on again';

const IN_APP_TEXT = 'Open the game in Chrome or Safari to use the mic';

/** the game opened inside another app (Instagram, Facebook, an Android web view), whose browser often can't use the mic */
function inAppBrowser(): boolean {
  return /FBAN|FBAV|FB_IAB|Instagram|Line\/|Snapchat|LinkedInApp|; wv\)/i.test(navigator.userAgent);
}

/** this browser has no mic support at all */
export function micUnsupportedText(): string {
  return inAppBrowser() ? IN_APP_TEXT : 'This browser can’t use the mic';
}

/** a failed mic request, by the error the browser gave */
export function micErrorText(err: unknown): string {
  const name = typeof err === 'object' && err !== null && 'name' in err ? String(err.name) : '';
  const message = err instanceof Error ? err.message : '';
  if (name === 'NotAllowedError' || name === 'PermissionDeniedError' || name === 'SecurityError') {
    if (inAppBrowser()) return IN_APP_TEXT;
    // Chrome on Android: the phone itself has the mic off for the browser
    if (/system/i.test(message)) return 'The phone blocks the mic for this browser. Allow it in phone settings, then try again';
    return 'The mic is blocked. Allow it in your browser’s site settings, then try again';
  }
  if (name === 'NotReadableError' || name === 'TrackStartError') return 'Another app is using the mic (a call?). Close it, then try again';
  if (name === 'NotFoundError' || name === 'DevicesNotFoundError' || name === 'OverconstrainedError') return 'No mic found on this device';
  return 'Could not turn the mic on';
}
