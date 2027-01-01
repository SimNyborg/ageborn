import { fileURLToPath, URL } from 'node:url';
import preact from '@preact/preset-vite';
import { defineConfig, type Plugin } from 'vite';

/**
 * The service packages `src/app/services.ts` imports dynamically at boot (B5 service swap). The browser
 * finds those chunks only once the entry has run, which put them late on the critical chain (perf audit
 * 2026-10-01: provider at 3.1 s, audio at 2.3 s on 4G with a 4x slower CPU). Boot always needs them, so
 * the built index.html preloads them with the entry.
 */
const BOOT_SERVICES = ['src/content/index.ts', 'src/sim/index.ts', 'src/ai/index.ts', 'src/visuals/index.ts', 'src/audio/index.ts', 'src/save/index.ts', 'src/meta/index.ts'];

function preloadBootServices(): Plugin {
  let base = '/';
  return {
    name: 'ageborn-preload-boot-services',
    apply: 'build',
    configResolved(c) {
      base = c.base;
    },
    transformIndexHtml: {
      order: 'post',
      handler(_html, ctx) {
        const bundle = ctx.bundle;
        const entry = ctx.chunk;
        if (!bundle || !entry || entry.type !== 'chunk') return [];
        const chunks = new Map<string, (typeof entry)>();
        for (const c of Object.values(bundle)) if (c.type === 'chunk') chunks.set(c.fileName, c);
        // Everything the entry already loads statically needs no extra tag.
        const loaded = new Set<string>();
        const walk = (f: string): void => {
          if (loaded.has(f)) return;
          loaded.add(f);
          for (const i of chunks.get(f)?.imports ?? []) walk(i);
        };
        walk(entry.fileName);
        const want: string[] = [];
        const add = (f: string): void => {
          if (loaded.has(f)) return;
          loaded.add(f);
          want.push(f);
          for (const i of chunks.get(f)?.imports ?? []) add(i);
        };
        for (const c of chunks.values()) {
          const id = c.facadeModuleId?.replace(/\\/g, '/') ?? '';
          if (c.isDynamicEntry && BOOT_SERVICES.some((s) => id.endsWith(`/${s}`))) add(c.fileName);
        }
        return want.map((f) => ({ tag: 'link', attrs: { rel: 'modulepreload', crossorigin: '', href: `${base}${f}` }, injectTo: 'head' as const }));
      },
    },
  };
}

/**
 * The built stylesheets (about 90 KB gzipped) blocked the first paint until all of them had loaded,
 * so the inline splash of index.html showed late (perf audit 2026-10-01: first paint 4.7 s on 4G with
 * a 4x slower CPU). They load as preloads that turn into stylesheets once fetched; `main.tsx` waits
 * for them (`stylesReady`) before it draws the first screen, so nothing ever shows unstyled.
 */
function nonBlockingStyles(): Plugin {
  return {
    name: 'ageborn-non-blocking-styles',
    apply: 'build',
    transformIndexHtml: {
      order: 'post',
      handler(html) {
        return html.replace(/<link rel="stylesheet"( crossorigin)? href="([^"]+)">/g, (_m, co: string | undefined, href: string) => `<link rel="preload" as="style"${co ?? ''} href="${href}" data-style onload="this.onload=null;this.rel='stylesheet'">`);
      },
    },
  };
}

/**
 * The owner preview (`npx vite build --mode preview`, docs/decisions.md "Owner preview"): the same game with the dev URL
 * switches on (`src/app/devSwitches.ts`), served from /ageborn/preview/ next to the live game. It builds into
 * `dist-preview/` (the Pages workflow copies it to `dist/preview/`), without source maps (they would double the
 * site's size for nothing the owner uses), and its page tells search engines to stay away.
 */
const PREVIEW_MODE = 'preview';

function previewNoIndex(): Plugin {
  return {
    name: 'ageborn-preview-noindex',
    apply: 'build',
    transformIndexHtml: () => [{ tag: 'meta', attrs: { name: 'robots', content: 'noindex, nofollow' }, injectTo: 'head-prepend' as const }],
  };
}

/**
 * The preview's run-order guard (tools/preview/installFirst.ts), loaded only when the preview builds. The specifier is
 * computed on purpose: the config bundler follows a literal `import()` and would compile the file into every build's
 * config, so a broken guard would fail the live build too. This way Node loads it natively (type stripping, Node 22),
 * and the live build never reads it.
 */
async function loadInstallFirstGuard(): Promise<Plugin> {
  const file = new URL('./tools/preview/installFirst.ts', import.meta.url).href;
  const guard = (await import(file)) as typeof import('./tools/preview/installFirst');
  return guard.installFirstGuard();
}

/** GitHub Pages serves the game from /ageborn/ (DESIGN B1). The dev server uses /. */
export default defineConfig(async ({ command, isPreview, mode }) => {
  const ownerPreview = mode === PREVIEW_MODE && command === 'build';
  const previewPlugins: Plugin[] = ownerPreview ? [previewNoIndex(), await loadInstallFirstGuard()] : [];
  return {
    base: ownerPreview ? '/ageborn/preview/' : command === 'build' || isPreview === true ? '/ageborn/' : '/',
    plugins: [preact(), preloadBootServices(), nonBlockingStyles(), ...previewPlugins],
    // a build-time constant (src/app/devSwitches.ts): false everywhere but the owner preview, so the branches behind it
    // fold away in the live build. A bare name, not an `import.meta.env` key: those also land in the env object the
    // bundle inlines where code reads `import.meta.env` whole, which would change the live build's bytes.
    define: { __AGEBORN_OWNER_PREVIEW__: JSON.stringify(ownerPreview) },
    resolve: {
      alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
    },
    server: { port: 5173 },
    preview: { port: 4173 },
    build: {
      target: 'es2022',
      sourcemap: !ownerPreview,
      // The preview's storage install gets a chunk of its own, which the entry imports first, so it runs before every
      // other module of the game; `installFirstGuard` fails the preview build if it does not (tools/preview/installFirst.ts).
      ...(ownerPreview
        ? {
            outDir: 'dist-preview',
            rolldownOptions: {
              output: {
                codeSplitting: {
                  groups: [{ name: 'ownerPreviewStorage', test: /[\\/]src[\\/]app[\\/]ownerPreviewStorage\.ts$|[\\/]src[\\/]i18n[\\/]preview\.en\.json$/ }],
                },
              },
            },
          }
        : {}),
    },
  };
});
