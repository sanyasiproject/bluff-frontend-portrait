// Draws public/og/<kind>.jpg (default.jpg, cup.jpg, cup-<coins>.jpg, cup-entry.jpg and cup-entry-<coins>.jpg too), the 1200×630 invite preview images, with headless Chrome: npm run og [name …]
// Run once after a new game or a new scene, then commit the pictures. CHROME=/path/to/chrome overrides the browser.
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { homedir, tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { createServer } from 'vite';

const root = resolve(import.meta.dirname, '..');
const out = join(root, 'public', 'og');
// Playwright's headless shell first: full Chrome's new headless mode cuts the bottom of the window off the screenshot
function headlessShell(): string | undefined {
  const cache = join(homedir(), 'Library', 'Caches', 'ms-playwright');
  if (!existsSync(cache)) return undefined;
  for (const dir of readdirSync(cache).filter((d) => d.startsWith('chromium_headless_shell-')).sort().reverse()) {
    for (const sub of readdirSync(join(cache, dir))) {
      const bin = join(cache, dir, sub, 'chrome-headless-shell');
      if (existsSync(bin)) return bin;
    }
  }
  return undefined;
}
const chrome =
  process.env.CHROME ??
  headlessShell() ??
  ['/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/usr/bin/google-chrome', '/usr/bin/chromium'].find((p) => existsSync(p));
if (!chrome) throw new Error('No Chrome found; set CHROME=/path/to/chrome');

const vite = await createServer({ root, configFile: false, logLevel: 'error', server: { middlewareMode: true }, appType: 'custom' });
try {
  const { ogPage, OG_KINDS } = (await vite.ssrLoadModule('/tools/og-card.tsx')) as typeof import('./og-card.tsx');
  const tmp = mkdtempSync(join(tmpdir(), 'og-'));
  mkdirSync(out, { recursive: true });
  const only = process.argv.slice(2);
  for (const kind of [...OG_KINDS, null]) {
    const name = kind ?? 'default';
    if (only.length && !only.includes(name)) continue;
    const html = join(tmp, `${name}.html`);
    writeFileSync(html, ogPage(kind));
    execFileSync(chrome, [...(chrome.includes('headless-shell') ? [] : ['--headless=new']), '--disable-gpu', '--hide-scrollbars', '--force-device-scale-factor=1', '--window-size=1200,630', `--screenshot=${join(out, `${name}.png`)}`, `file://${html}`], { stdio: 'ignore' });
    // WhatsApp drops big previews: keep a compressed JPEG (macOS sips) and drop the PNG
    const png = join(out, `${name}.png`);
    execFileSync('sips', ['-s', 'format', 'jpeg', '-s', 'formatOptions', '82', png, '--out', join(out, `${name}.jpg`)], { stdio: 'ignore' });
    rmSync(png, { force: true });
    console.log(`public/og/${name}.jpg`);
  }
  rmSync(tmp, { recursive: true, force: true });
} finally {
  await vite.close();
}
