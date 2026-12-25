import react from '@vitejs/plugin-react';
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { defineConfig, loadEnv, type Plugin, type ViteDevServer } from 'vite';

// dev only: serves the /i/<kind>/<CODE> invite preview from api/i.ts, as the Vercel Function does in production
function invitePreview(): Plugin {
  return {
    name: 'invite-preview',
    apply: 'serve',
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        if (!req.url?.startsWith('/i/')) return next();
        const mod = (await server.ssrLoadModule('/api/i.ts')) as typeof import('./api/i');
        mod.default(req, res);
      });
    },
  };
}

// production builds: connect to the backend and request /health from <head>, so a sleeping server wakes while the JS loads
function wakeServer(url: string | undefined): Plugin {
  const server = url?.trim().replace(/\/$/, '');
  return {
    name: 'wake-server',
    apply: 'build',
    transformIndexHtml: () =>
      server
        ? [
            { tag: 'link', attrs: { rel: 'preconnect', href: server, crossorigin: '' }, injectTo: 'head' },
            { tag: 'link', attrs: { rel: 'preload', as: 'fetch', href: `${server}/health`, crossorigin: 'anonymous' }, injectTo: 'head' },
          ]
        : [],
  };
}

// the app stylesheet ahead of the JS chunks in <head>, so it downloads first and the first paint isn't held up
function cssFirst(): Plugin {
  return {
    name: 'css-first',
    apply: 'build',
    enforce: 'post',
    transformIndexHtml: {
      order: 'post',
      handler: (html) => {
        const links = html.match(/<link rel="stylesheet"[^>]*>\s*/g) ?? [];
        if (!links.length) return html;
        const rest = links.reduce((h, l) => h.replace(l, ''), html);
        // after the inline first-paint <style> (the app styles must win over it), before the JS
        return rest.replace(/(\s*)(<script type="module")/, `$1${links.join('')}$1$2`);
      },
    },
  };
}

// gives the built service worker this build's id, so phones replace the old worker and its cache on every deploy
function stampServiceWorker(): Plugin {
  let outDir = 'dist';
  return {
    name: 'stamp-sw',
    apply: 'build',
    configResolved: (c) => void (outDir = resolve(c.root, c.build.outDir)),
    closeBundle: () => {
      const file = resolve(outDir, 'sw.js');
      const id = (process.env.VERCEL_GIT_COMMIT_SHA ?? '').slice(0, 12) || Date.now().toString(36);
      writeFileSync(file, readFileSync(file, 'utf8').replace("const VERSION = 'dev';", `const VERSION = '${id}';`));
    },
  };
}

// the files 📴 Play offline needs with no internet at all: the app shell, the offline screens, the 9 games' tables
// (and their rules sheets), the local engine and the chess worker; written into the built sw.js for install-time precache
const OFFLINE_ROOTS = [
  /\/src\/offline\/OfflineApp\.tsx$/,
  /\/src\/games\/(ludo|snakes|chess|gomoku|uttt|dots|colorwar|carrom|darts)\/(\w+Table|Rules)\.tsx$/,
  // Hindi, loaded once it is picked
  /\/src\/lib\/i18n\/translate\.ts$/,
];
function precacheOffline(): Plugin {
  let outDir = 'dist';
  let files: string[] = [];
  return {
    name: 'precache-offline',
    apply: 'build',
    configResolved: (c) => void (outDir = resolve(c.root, c.build.outDir)),
    generateBundle(_, bundle) {
      const chunks = Object.values(bundle).filter((b) => b.type === 'chunk');
      const byName = new Map(chunks.map((c) => [c.fileName, c]));
      const want = new Set<string>();
      const add = (name: string, dynamic: boolean) => {
        const c = byName.get(name);
        if (!c || want.has(name)) return;
        want.add(name);
        for (const css of c.viteMetadata?.importedCss ?? []) want.add(css);
        for (const a of c.viteMetadata?.importedAssets ?? []) want.add(a);
        c.imports.forEach((i) => add(i, false));
        // a table's own lazy parts (chess analysis, end sheets) come too; the entry's lazy screens don't
        if (dynamic) c.dynamicImports.forEach((i) => add(i, false));
      };
      for (const c of chunks) {
        if (c.isEntry) add(c.fileName, false);
        else if (OFFLINE_ROOTS.some((re) => c.moduleIds.some((id) => re.test(id)))) add(c.fileName, true);
      }
      // the chess engine worker (built on its own, emitted as a file)
      for (const b of Object.values(bundle)) if (/worker/i.test(b.fileName) && b.fileName.endsWith('.js')) want.add(b.fileName);
      files = ['/', '/manifest.webmanifest', '/icon.svg', '/icons/icon-192.png', '/icons/apple-touch-icon.png', ...[...want].sort().map((f) => `/${f}`)];
    },
    closeBundle() {
      const file = resolve(outDir, 'sw.js');
      writeFileSync(file, readFileSync(file, 'utf8').replace('const PRECACHE = [];', `const PRECACHE = ${JSON.stringify(files)};`));
    },
  };
}

// dev and preview: /privacy and /terms show the static pages, as vercel.json's rewrites do in production
function legalPages(): Plugin {
  const use = ({ middlewares }: Pick<ViteDevServer, 'middlewares'>) =>
    void middlewares.use((req, _res, next) => {
      req.url = req.url?.replace(/^\/(privacy|terms)(?=$|\?)/, '/$1.html');
      next();
    });
  return { name: 'legal-pages', configureServer: use, configurePreviewServer: use };
}

export default defineConfig(({ mode }) => ({
  plugins: [react(), invitePreview(), cssFirst(), stampServiceWorker(), precacheOffline(), wakeServer(loadEnv(mode, process.cwd(), 'VITE_').VITE_SERVER_URL), legalPages()],
  server: { port: 5173 },
}));
