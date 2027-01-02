/**
 * Shared helpers for the Playwright specs (DESIGN B13 E2E).
 *
 * `FLOWS` lists the B13 end-to-end flows with the packages they need. A flow whose packages are still
 * being built is skipped with that reason; the integration pass that wires a flow flips `ready`
 * (Phase 2b: capsule, reload, Home, Skirmish). `E2E_ALL=1` runs every flow anyway, to see how far a
 * pending flow gets.
 */
import { execFileSync } from 'node:child_process';
import { test, type Page } from '@playwright/test';

export type FlowId = 'boot' | 'determinism' | 'autopilot' | 'quickBattle' | 'gallery' | 'capsule' | 'reload' | 'home' | 'skirmish';

export const FLOWS: Record<FlowId, { ready: boolean; needs: string }> = {
  boot: { ready: true, needs: 'the app shell (WP0, WP11)' },
  determinism: { ready: true, needs: 'the sim (WP2) and the golden replays on the fixture content (WP0, WP2)' },
  autopilot: { ready: true, needs: 'the tutorial autopilot and dev fast-forward (WP11) on the real sim (WP2)' },
  quickBattle: { ready: true, needs: 'the Quick Battle dev route `?quick=short` (WP11, C3 Checkpoint A)' },
  gallery: { ready: true, needs: 'the art gallery checks on `window.__galleryInfo` (WP4)' },
  capsule: { ready: true, needs: 'capsule grants and opening wired after match 1 (WP7 meta, WP8 save, WP10 show; Phase 2b)' },
  reload: { ready: true, needs: 'the localStorage save store (WP8) wired into boot (WP11; Phase 2b)' },
  home: { ready: true, needs: 'the Home screen (WP9) on the app router after onboarding (WP11; Phase 2b)' },
  skirmish: { ready: true, needs: 'the mode select and Skirmish setup (WP9) wired to a battle (WP11; Phase 2b)' },
};

/** Whether a flow runs: it is ready, or `E2E_ALL=1` asks for every flow. */
export function flowEnabled(id: FlowId): boolean {
  return FLOWS[id].ready || process.env['E2E_ALL'] === '1';
}

/** Skips the current test unless its flow is ready (or `E2E_ALL=1`). */
export function requireFlow(id: FlowId): void {
  test.skip(!flowEnabled(id), `pending until wired: ${FLOWS[id].needs}`);
}

export interface PageProblems {
  /** Console errors and uncaught exceptions. */
  errors: string[];
  /** Same-origin requests that failed or returned 4xx/5xx. */
  failed: string[];
}

/**
 * True for WebKit's report of a request a navigation aborted on this host: "Fetch API cannot load
 * http://localhost:4173/ageborn/art/… due to access control checks." (G2). Same-origin requests cannot
 * fail a real CORS check; WebKit words a cancelled fetch this way, and Playwright's WebKit backend also
 * turns it into a page error cut at its first ':' (so the text may start mid-URL).
 */
export function isAbortedRequestNoise(text: string, host: string): boolean {
  return host !== '' && /due to access control checks\.?$/.test(text.trim()) && text.includes(host);
}

/**
 * True for WebKit's answer to a promise call (a `fetch`, say) that the old page still makes while it is being left:
 * "Context is stopped". The document it comes from is gone, so no player can meet it; seen once in CI's WebKit probe
 * (2027-01-02, the test profile's reload, while Home's art loads). Only counted as noise inside the navigation window.
 */
export function isStoppedContextNoise(text: string): boolean {
  return /^(?:InvalidStateError: )?Context is stopped\.?$/.test(text.trim());
}

/**
 * True for Vite's preload helper failing a same-origin stylesheet that the browser dropped because the page navigated
 * away while a lazy chunk was still loading: "Unable to preload CSS for http://localhost:4173/ageborn/assets/pack-….css"
 * (WebKit reports it; founder.spec.ts, which opens two previews in one test, saw it in R6's CI). Only counted as noise
 * inside the navigation window, like `isAbortedRequestNoise`; a stylesheet that fails on a page that stays is still an error.
 */
export function isAbortedPreloadNoise(text: string, host: string): boolean {
  return host !== '' && /^(?:Error: )?Unable to preload CSS for /.test(text.trim()) && text.includes(host);
}

/**
 * True for WebKit's report of the 1 x 1 `data:` image Pixi's capability worker fetches to learn whether
 * workers can decode images (pixi.js `checkImageBitmap.worker`): "Fetch API cannot load
 * data:image/png;base64,… due to access control checks." (review 2: it made `hud.spec.ts` flaky in
 * WebKit). WebKit refuses a `data:` fetch from a blob-URL worker and words it as a CORS failure; Pixi then
 * decodes on the main thread. A `data:` image can never fail a real access control check, so only a base64
 * image `data:` URL with exactly this wording matches (also cut at its first ':', as Playwright's WebKit
 * turns it into a page error); any http(s) URL never does.
 */
export function isWorkerDataUrlNoise(text: string): boolean {
  const t = text.trim();
  return !/https?:/.test(t) && /^(?:Fetch API cannot load )?(?:data:)?image\/[a-z0-9.+-]+;base64,[A-Za-z0-9+/=]+ due to access control checks\.?$/.test(t);
}

/** How long after the main frame's DOMContentLoaded an aborted request's report still belongs to the navigation (ms). */
export const NAVIGATION_GRACE_MS = 1000;

/**
 * Collects console errors, page errors and failed same-origin requests from now on. It ignores only these
 * reports: a request on this page's host that a main-frame navigation aborted (a reload or `goto` while art
 * still loads; see {@link isAbortedRequestNoise}), a stylesheet ({@link isAbortedPreloadNoise}) or a promise
 * ({@link isStoppedContextNoise}) it cut off, only from the navigation's request until its
 * DOMContentLoaded plus {@link NAVIGATION_GRACE_MS}; and the `data:` image Pixi's capability worker fetches
 * ({@link isWorkerDataUrlNoise}), whenever Pixi first loads an asset. Any other console error, a
 * deliberate `console.error` included, still counts.
 */
export function watchPage(page: Page): PageProblems {
  const p: PageProblems = { errors: [], failed: [] };
  const origin = (): string => new URL(page.url() === 'about:blank' ? 'http://localhost/' : page.url()).origin;
  const host = (): string => (page.url().startsWith('http') ? new URL(page.url()).host : '');
  /** Until when (Date.now() ms) a main-frame navigation counts as under way; Infinity while its request runs. */
  let navigatingUntil = 0;
  page.on('request', (r) => {
    if (r.isNavigationRequest() && r.frame() === page.mainFrame()) navigatingUntil = Infinity;
  });
  page.on('domcontentloaded', () => {
    navigatingUntil = Date.now() + NAVIGATION_GRACE_MS;
  });
  const noise = (text: string): boolean => (Date.now() < navigatingUntil && (isAbortedRequestNoise(text, host()) || isAbortedPreloadNoise(text, host()) || isStoppedContextNoise(text))) || isWorkerDataUrlNoise(text);
  page.on('console', (m) => {
    if (m.type() === 'error' && !noise(m.text())) p.errors.push(`console: ${m.text()}`);
  });
  page.on('pageerror', (e) => {
    if (!noise(e.message)) p.errors.push(`pageerror: ${e.message}`);
  });
  page.on('requestfailed', (r) => {
    if (r.url().startsWith(origin())) p.failed.push(`${r.url()} (${r.failure()?.errorText ?? 'failed'})`);
  });
  page.on('response', (r) => {
    if (r.status() >= 400 && r.url().startsWith(origin())) p.failed.push(`${r.url()} (${r.status()})`);
  });
  return p;
}

/** The dev hooks main.tsx exposes with `?dev=1` (B13 dev fast-forward). */
export interface AgebornDev {
  /** Resolves with the ticks run (it first waits for the battle's unit sheets, G7). */
  fastForward(ticks: number): Promise<number>;
}

/**
 * Loads the game again, as a reload or a new visit does, and gives back the page that shows it. CI's WebKit build aborts
 * on the way out of a page that drew a battle in about 1 of 20 tries ("epoxy_get_proc_address: Couldn't find current GLX
 * or EGL context", WebKit bug 277696; 16 of 320 tries on two releases alike, 2027-01-02). That says nothing about the
 * game, so there the visit goes on in a new tab of the same browser: what was saved must still be there. Any other
 * failure, and every failure in another engine, stands.
 */
export async function loadAgain(page: Page): Promise<Page> {
  try {
    await page.goto('./', { timeout: 60_000 });
    return page;
  } catch (e) {
    const engine = page.context().browser()?.browserType().name();
    if (engine !== 'webkit' || !/Page crashed|Timeout \d+ms exceeded/.test(String(e))) throw e;
    console.log(`[reload] WebKit lost the page on the way out (${String(e).split('\n')[0]}): the visit goes on in a new tab`);
    const tab = await page.context().newPage();
    await tab.goto('./', { timeout: 60_000 });
    return tab;
  }
}

/** Runs the battle on screen forward by up to `ticks` sim ticks; returns the ticks actually run. */
export function fastForward(page: Page, ticks: number): Promise<number> {
  return page.evaluate((n) => {
    const dev = (window as unknown as { __agebornDev?: AgebornDev }).__agebornDev;
    return dev ? dev.fastForward(n) : -1;
  }, ticks);
}

/**
 * Opens the game with a profile that is past onboarding (step 4, 3 matches played), so the start
 * screen is Home (WP9) and War Plan and Skirmish are open. Uses the `?dev=1&game=1` controller hook.
 */
export async function pastOnboarding(page: Page): Promise<void> {
  await page.goto('./?dev=1&game=1');
  await page.waitForFunction(() => (window as unknown as { __agebornDev?: unknown }).__agebornDev !== undefined, null, { timeout: 30_000 });
  await page.evaluate(() => {
    type Save = { tutorial: { step: number }; matchesPlayed: number; flags: Record<string, boolean>; warPath: { stars: Record<string, number>; legacy: boolean } };
    const c = (window as unknown as { __agebornDev: { controller: { save: { peek(): Save }; setSave(s: Save, o?: object): void; showTitle(): void } } })
      .__agebornDev.controller;
    const s = c.save.peek();
    // The "Your army, your plan" prompt (A8, after match 3) has been seen, and so has the forced upgrade
    // (its skip would write the save itself after the next paint; G4).
    const wp = s.warPath;
    // A profile from before the War Path (save v5 migration): every Home feature open (ui-plan 2.6).
    const warPath = { ...wp, legacy: true, stars: { ...wp.stars, 'wp.stone.l01': 1, 'wp.stone.l02': 1 } };
    const flags = { ...s.flags, 'tutorial.warPlanPrompt': true, 'tutorial.firstUpgrade': true };
    c.setSave({ ...s, warPath, tutorial: { ...s.tutorial, step: 4 }, matchesPlayed: Math.max(3, s.matchesPlayed), flags }, { immediate: true });
    c.showTitle();
  });
}

/**
 * Records what a page does from now on (navigations, its load events, requests, console errors), for the message of a
 * wait that fails after a reload. `dump` also asks the page itself (is its main thread answering?) and lists the
 * engine's processes, so a hung page, a slow one and one that never started loading tell themselves apart. Only a
 * failing test pays for it.
 */
export function loadLog(page: Page): { dump: () => Promise<string> } {
  const t0 = Date.now();
  const lines: string[] = [];
  const open = new Set<string>();
  let done = 0;
  const note = (text: string): void => void lines.push(`${((Date.now() - t0) / 1000).toFixed(1)}s ${text}`);
  const path = (url: string): string => url.replace(/^https?:\/\/[^/]+/, '').slice(0, 120);
  page.on('framenavigated', (f) => f === page.mainFrame() && note(`navigated to ${path(f.url())}`));
  page.on('domcontentloaded', () => note(`DOM ready (${done} requests done)`));
  page.on('load', () => note(`loaded (${done} requests done)`));
  page.on('crash', () => note('the page crashed'));
  page.on('pageerror', (e) => note(`page error: ${e.message.slice(0, 200)}`));
  page.on('console', (m) => (m.type() === 'error' || m.type() === 'warning') && note(`console ${m.type()}: ${m.text().slice(0, 200)}`));
  page.on('request', (r) => {
    if (r.isNavigationRequest()) note(`asks for ${path(r.url())}`);
    open.add(path(r.url()));
  });
  const closed = (url: string): void => {
    open.delete(path(url));
    done++;
  };
  page.on('requestfinished', (r) => closed(r.url()));
  page.on('requestfailed', (r) => {
    closed(r.url());
    note(`failed: ${path(r.url())} (${r.failure()?.errorText ?? 'no reason'})`);
  });
  return {
    dump: async () => {
      const silent = new Promise<string>((resolve) => setTimeout(() => resolve('no answer in 10 s (main thread busy, or no document)'), 10_000));
      const asked = page
        .evaluate(() => `${document.readyState}, ${performance.getEntriesByType('resource').length} resources, text: ${(document.body?.innerText ?? '').replace(/\s+/g, ' ').slice(0, 200)}`)
        .catch((e: unknown) => `evaluate failed: ${String(e).slice(0, 200)}`);
      const answer = await Promise.race([asked, silent]);
      let procs = '';
      try {
        procs = execFileSync('ps', ['-eo', 'pid,stat,pcpu,rss,etimes,comm', '--sort=-pcpu'], { encoding: 'utf8' }).split('\n').slice(0, 9).join('\n');
      } catch {
        // no ps on this machine: the rest still tells the story
      }
      return [
        `After ${((Date.now() - t0) / 1000).toFixed(1)} s the page says: ${answer}`,
        `Requests: ${done} done, ${open.size} open${open.size > 0 ? ` (${[...open].slice(0, 8).join(', ')})` : ''}`,
        ...lines.slice(-40),
        procs,
      ].join('\n');
    },
  };
}
