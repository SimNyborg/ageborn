/**
 * Entry point (DESIGN B11). `?dev=1` shows the dev page list (src/dev/router.tsx); every other URL
 * boots the game: services, save, settings, platform, Pixi and the Stone/Bronze bake, audio unlock
 * on the first gesture, then the title with the next onboarding match behind one Play button.
 *
 * URL flags:
 * - `?dev=1&autopilot=1`: boots the game with the dev autopilot playing the player's side and
 *   presses Play (B13 e2e step 2). `window.__agebornDev` exposes a fast-forward for e2e tests.
 * - `?dev=1&game=1`: boots the game without the autopilot, with `window.__agebornDev`.
 * - `?dev=1&sig=1`: boots the game on signatures drop 1, with a save of its own (`sigSwitch.ts`); with a dev page
 *   hash (`?dev=1&sig=1#sandbox`) the dev page opens instead.
 * - `?dev=1&merge=1` (with or without `sig=<drop>`): the same for item 15's Future and Cosmic merge.
 * - `?dev=1&stakes=1`: shows the stakes (queue item 58 change 2, `stakesSwitch.ts`) while its switch is off.
 * - `?quick=short|standard|full`: the Quick Battle dev route (C3 Checkpoint A).
 * - `?svc=fake`, `?sim=fake`, `?art=placeholder` ...: service overrides (services.ts, B5).
 */
// First: in the owner preview build this puts the preview's own storage in place before any module stores anything.
import './ownerPreviewStorage';
import { render } from 'preact';
import { effect } from '@preact/signals';
import type { FormatId, Sim } from '@/contracts';
import { DevRouter, isDevMode } from '@/dev/router';
import { AutoVerdict, BattleView, DEFAULT_VIEW_SETTINGS, detectMobile, type ViewSettings } from '@/render';
import { textureMemory } from '@/visuals/textureMemory';
import { boot, bootFlags, validateContentInDev } from './boot';
import { AppController, ART_WAIT_MS } from './controller';
import type { KeyValueStore } from './eventLog';
import { silenceable } from './live/silence';
import { createNarration } from './narration';
import { createPixiHost, releaseGpuOnPageHide } from './pixiHost';
import { coveredVisibility, documentVisibility, type SessionView } from './session';
import { UPRIGHT_QUERY } from '@/ui/components/upright';
import { keepCoverLine } from './coverLine';
import { mintFromUrl, mintStorage } from './mintSwitch';
import { pagePaths, pathsFromUrl, pathsStorage } from './pathsSwitch';
import { isPreview, previewFromUrl, previewStorage, type PreviewLike } from './sigSwitch';
import { stakesOn } from './stakesSwitch';
import { AppRoot } from './ui/AppRoot';
import type { AppUi } from './ui/context';

const QUICK_FORMATS: readonly FormatId[] = ['short', 'standard', 'full'];

/** localStorage, or null when the browser blocks it (private mode, sandboxed iframes). */
function safeStorage(): KeyValueStore | null {
  try {
    const s = window.localStorage;
    const probe = '__ageborn_probe__';
    s.setItem(probe, '1');
    s.removeItem(probe);
    return s;
  } catch {
    return null;
  }
}

function previewKv(s: KeyValueStore | null, drop: PreviewLike): KeyValueStore | null {
  // a Mint preview (`?dev=1&mint=1`, `mintSwitch.ts`) keeps its own records too, outside a signatures preview's,
  // and the upgrade paths preview (`?dev=1&paths=1`) keeps its records apart on top (`pathsSwitch.ts`)
  return s ? pathsStorage(previewStorage(mintStorage(s, mintFromUrl(window.location.search)), drop), pagePaths()) : null;
}

function idle(task: () => void): void {
  const ric = (window as Window & { requestIdleCallback?: (cb: () => void) => number }).requestIdleCallback;
  if (ric) ric(task);
  else setTimeout(task, 200);
}

async function start(root: HTMLElement): Promise<void> {
  const search = window.location.search;
  const q = new URLSearchParams(search);
  const canvasHost = document.createElement('div');
  canvasHost.style.cssText = 'position:absolute;inset:0';
  const uiHost = document.createElement('div');
  // The UI layer never takes pointer events itself: taps on the lane must reach the canvas (mount
  // taps, pinch zoom, double tap). Only its screens' panels and buttons opt back in (app.css).
  uiHost.style.cssText = 'position:absolute;inset:0;pointer-events:none';
  root.append(canvasHost, uiHost);

  const isMobile = detectMobile();
  const dpr = window.devicePixelRatio || 1;
  const booted = await boot({
    search,
    storage: safeStorage(),
    initPixi: () => createPixiHost(canvasHost, { webgpu: q.get('gpu') === 'webgpu' }),
    gestureTarget: document,
    idle,
    devicePixelRatio: dpr,
    isMobile,
    ...(import.meta.env.DEV ? { warn: (m: string) => console.warn(m) } : {}),
  });
  validateContentInDev();
  const { services, art, flags } = booted;
  let artLoaded = false;
  void booted.artReady.then(() => (artLoaded = true));
  const pixi = booted.pixi!;
  // The page's GPU memory and decoded images go with the page (a reload, a navigation), before the next
  // page loads in the same process (review 2: WebKit as an iPhone crashed reloading after a battle).
  releaseGpuOnPageHide(window, () => {
    pixi.app.ticker.stop();
    (art as { releaseAll?: () => void }).releaseAll?.();
  });
  const views = new Map<Sim, BattleView>();
  // The view reads the settings when a battle starts, so Settings changes apply to the next battle.
  const viewSettings = (): ViewSettings => {
    const saved = controller.save.peek()?.settings ?? booted.save?.settings;
    return saved
      ? {
          graphics: saved.graphics,
          reduceMotion: saved.reduceMotion,
          shake: saved.shake,
          hitstop: saved.hitstop,
          damageNumbers: saved.damageNumbers,
          teamPreset: saved.teamPreset,
          mutedEmotes: saved.mutedEmotes,
          autoCamera: saved.autoCamera ?? true,
          edgeScroll: saved.edgeScroll ?? true,
        }
      : DEFAULT_VIEW_SETTINGS;
  };
  // Graphics Auto's verdict on this page: once a battle has dropped to Lite, the next ones start there (RUNTIME job 4)
  const autoVerdict = new AutoVerdict();
  const arenas = (services.content as { arenas?: { list?: { id: string }[] } | null }).arenas;
  const arena = arenas?.list?.[booted.save?.arenaIndex ?? 0]?.id ?? 'tar_pits';

  // Queue item 42: content that carries a Mint (only behind LIVE_MINT or the dev preview) warms the Mint's sound
  // sheet, so the first payout plays the recording; the live game loads no Mint sheet.
  const hasMint = Object.values(services.content.forts).some((f) => f.mint !== undefined);

  const createView = (sim: Sim, mySide: 0 | 1 = 0, o: { spectator?: boolean } = {}): SessionView => {
    if (hasMint) (services.audio as { warmSheets?: (sheets: readonly string[]) => void }).warmSheets?.(['mint']);
    // a live match's catch-up runs silent (queue item 34)
    const sound = silenceable(services.audio);
    const view = new BattleView({
      sim,
      art,
      audio: sound.audio,
      mySide,
      spectator: o.spectator === true,
      // the session and the replay player scale their clock by `simTimeScale` (a Legendary's fall, never live)
      timeScaleHost: true,
      settings: viewSettings(),
      isMobile,
      arena: arenas?.list?.[controller.save.peek()?.arenaIndex ?? -1]?.id ?? arena,
      mountLabel: (cost) => services.i18n.t('app.newSlot', { cost }),
      autoStart: autoVerdict.start,
      stakes: stakesOn(window.location.search),
      onPresetChange: (preset, afterMs) => {
        autoVerdict.note(preset, afterMs);
        pixi.setResolution(view.resolution(dpr));
      },
    });
    pixi.setResolution(view.resolution(dpr));
    const detach = pixi.mount(view.root, (w, h) => view.resize(w, h));
    const detachInput = view.attachInput(pixi.app.canvas);
    views.set(sim, view);
    return {
      onEvents: (e) => view.onEvents(e),
      render: (a, f, c) => view.render(a, f, c),
      get simFrozen() {
        return view.simFrozen;
      },
      get simTimeScale() {
        return view.simTimeScale;
      },
      setSpeed: (s) => view.setSpeed(s),
      setPaused: (p) => view.setPaused(p),
      artReady: () => view.artReady(),
      shown: () => view.shown(),
      setSilent: (on) => sound.setSilent(on),
      destroy: () => {
        detachInput();
        detach();
        views.delete(sim);
        view.destroy();
      },
    };
  };

  const controller = new AppController(services, {
    save: booted.save,
    createView: (sim) => createView(sim, 0),
    scheduler: pixi.scheduler,
    // item 60: a battle against the AI also pauses under the "turn your screen" cover (the splash, below)
    visibility: coveredVisibility(documentVisibility(), UPRIGHT_QUERY),
    autopilot: flags.autopilot,
    countdown: true,
    homeScreen: true,
  });
  // The narrator (queue item 39): its code and voice files load only when a line is about to play.
  const narration = createNarration({ services, controller });
  const ui: AppUi = {
    controller,
    services,
    narration,
    art,
    viewOf: (sim) => views.get(sim),
    createView,
    scheduler: pixi.scheduler,
    pixi: pixi.app,
    // a signatures preview (`?dev=1&sig=1`) keeps its capsule show records apart (`sigSwitch.ts`)
    storage: previewKv(safeStorage(), previewFromUrl(search)),
    portrait: (card, foil, size, plate, skin) => {
      // The provider takes the optional `plate` flag (docs/requests/wp4-portrait-plate-contract.md) and, for the HUD's
      // training card, `skinStill`: a skin's rendered still where it has one, else the card's own portrait (queue item 46).
      const req: Parameters<typeof art.portrait>[0] & { plate?: boolean; skinStill?: boolean } = { card, foil, size, side: 0, ...(plate === false ? { plate: false } : {}), ...(skin ? { skin, skinStill: true } : {}) };
      return art.portrait(req);
    },
    t: (key, params) => services.i18n.t(key, params),
    artReady: () => (artLoaded ? null : booted.artReady),
    download: (file) => {
      const url = URL.createObjectURL(new Blob([file.text], { type: file.mime }));
      const a = document.createElement('a');
      a.href = url;
      a.download = file.name;
      a.rel = 'noopener';
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 10_000);
    },
  };

  const quick = q.get('quick');
  if (quick !== null) controller.quickBattle((QUICK_FORMATS as readonly string[]).includes(quick) ? (quick as FormatId) : 'short');
  else controller.showTitle();
  if (flags.autopilot && controller.route.peek().id === 'title') {
    // The first launch opens the War Path map (ui-plan 6.4): the autopilot starts the due onboarding
    // match itself, as the map's Play would.
    const r = controller.route.peek();
    if (r.id === 'title' && r.battle) controller.play();
    else controller.startOnboardingMatch();
  }
  if (q.get('dev') === '1') {
    (window as Window & { __agebornDev?: unknown }).__agebornDev = {
      controller,
      /** The narrator's event log (queue item 39): prompts, lines started, ended, cut or skipped, with times. */
      narration: { log: () => narration.log() },
      /**
       * Runs up to `ticks` sim ticks of the battle on screen at once (B13 e2e dev fast-forward). A battle
       * still loading its decks' unit sheets (G7) is waited for first, as its own start would (at most
       * `ART_WAIT_MS`), so the sheets are in before the first units appear; then the countdown is skipped.
       */
      async fastForward(ticks: number): Promise<number> {
        const r = controller.route.peek();
        if (r.id !== 'battle') return 0;
        const art = r.battle.session.artReady();
        if (art) await Promise.race([art, new Promise<void>((resolve) => setTimeout(resolve, ART_WAIT_MS))]);
        const now = controller.route.peek();
        if (now.id !== 'battle' || now.battle !== r.battle) return 0;
        controller.startNow();
        return r.battle.session.fastForward(ticks);
      },
      /** The battle view on screen (e2e camera checks: minimap snapshot, camera stats). */
      view(): BattleView | null {
        const r = controller.route.peek();
        const battle = r.id === 'battle' || r.id === 'title' ? r.battle : null;
        return battle ? (views.get(battle.session.sim) ?? null) : null;
      },
      /**
       * Decoded image memory now (G7, Safari memory): textures on the GPU, decoded copies on the CPU and
       * the unit sheets loaded (`visuals/textureMemory.ts`; the e2e memory budget reads it), the memory
       * governor's plan (`plan`: unit sheets planned HD and 1x, planned bytes, the budget; `sheetBudget.ts`),
       * the decoded bytes by kind (`kinds`: unit sheets HD and 1x, baked parts, world sheets, backdrops) and the
       * provider's portrait cache (`portraits`: its data URLs' bytes within its bound; `visuals/portraitCache.ts`).
       * `audio`: the decoded audio the audio service holds once a tap has unlocked it (effect sheets, music, the ZzFX
       * fallback; `audio/service.ts` `decodedStats`), outside `total`, which counts images only (MEM follow-up);
       * `withAudio`: the two together (POLISH-PERF D12), the decoded memory the game holds.
       */
      memory(o: { detail?: number } = {}): unknown {
        const sheets = (art as { atlas?: { sheetStats?: () => unknown } }).atlas?.sheetStats?.() ?? null;
        const fallbacks = (art as { fallbacks?: { units: number; last: string } }).fallbacks ?? null;
        const plan = (art as { sheetPlan?: () => unknown }).sheetPlan?.() ?? null;
        const portraits = (art as { portraitStats?: () => unknown }).portraitStats?.() ?? null;
        const audio = (services.audio as { decodedStats?: () => { bytes: number } }).decodedStats?.() ?? null;
        const images = textureMemory(pixi.app.renderer, { ...o, kinds: true });
        return { ...images, sheets, fallbacks, plan, portraits, audio, withAudio: images.total + (audio?.bytes ?? 0) };
      },
      /** Client (page) point of your turret mount `i` on the battle on screen, for e2e taps. */
      mountPoint(i: number): { x: number; y: number } | null {
        const r = controller.route.peek();
        const battle = r.id === 'battle' || r.id === 'title' ? r.battle : null;
        const view = battle ? views.get(battle.session.sim) : undefined;
        const p = view?.mountScreenPoint(i);
        if (!p) return null;
        const box = pixi.app.canvas.getBoundingClientRect();
        return { x: box.left + p.x, y: box.top + p.y };
      },
    };
    // The upgrade paths preview's own hooks (`?dev=1&paths=1`, queue item 12 prototype; dev and owner preview builds).
    if ((import.meta.env.DEV || __AGEBORN_OWNER_PREVIEW__) && pagePaths()) void import('./pathsPreview').then(async (m) => Object.assign((window as Window & { __agebornDev?: object }).__agebornDev ?? {}, { paths: await m.pathsDevHooks(() => { const r = controller.route.peek(); return r.id === 'battle' ? r.battle.session.sim : null; }) }));
  }
  await stylesReady();
  render(<AppRoot ui={ui} />, uiHost);
  hideSplash(true);
  // the cover's line, an alert written each time the screen turns upright and in the current language (R5 review R5)
  const coverLineEl = document.querySelector<HTMLElement>('#splash .sp-line');
  if (coverLineEl && typeof window.matchMedia === 'function') {
    keepCoverLine({ line: coverLineEl, query: window.matchMedia(UPRIGHT_QUERY), text: () => ui.t('app.rotate'), onLocale: (cb) => services.i18n.onChange(cb) });
  }
  // the cover follows Settings › Reduce motion as the game does (it is outside the app's root)
  effect(() => {
    const reduce = controller.save.value?.settings.reduceMotion ?? false;
    document.getElementById('splash')?.toggleAttribute('data-reduce-motion', reduce);
  });
}

/**
 * Resolves once the built stylesheets have applied (`vite.config.ts` loads them without blocking the
 * splash). In the dev server there are none to wait for. Gives up after 15 s rather than never drawing.
 */
function stylesReady(): Promise<void> {
  const links = Array.from(document.querySelectorAll<HTMLLinkElement>('link[data-style]'));
  if (links.length === 0) return Promise.resolve();
  return new Promise((resolve) => {
    const t0 = performance.now();
    const check = (): void => {
      if (links.every((l) => l.rel === 'stylesheet' && l.sheet !== null) || performance.now() - t0 > 15_000) resolve();
      else setTimeout(check, 16);
    };
    check();
  });
}

/**
 * Fades out the static splash of index.html once the first screen has painted (two frames later). The game keeps it
 * as its one "turn your screen" cover (item 60): with `cover` the splash stays in the page, hidden while the screen
 * is sideways, and index.html's upright rule shows it, with its line under the turning phone (`keepCoverLine`),
 * whenever the phone or tablet is held upright (`UPRIGHT_QUERY`). Dev pages remove it.
 */
function hideSplash(cover = false): void {
  const el = document.getElementById('splash');
  if (!el) return;
  if (cover) el.removeAttribute('aria-hidden');
  requestAnimationFrame(() =>
    requestAnimationFrame(() => {
      el.classList.add('is-out');
      setTimeout(() => (cover ? el.classList.add('is-gone') : el.remove()), 400);
    }),
  );
}

const root = document.getElementById('app');
if (!root) throw new Error('#app element missing');

// The owner preview's "Preview" tag, over every screen and dev page (preview build only: a build-time literal).
if (__AGEBORN_OWNER_PREVIEW__) void import('./ownerPreviewTag').then((m) => m.mountPreviewTag(document));

/**
 * `?dev=1` shows the dev page list, unless the game is asked for (`&autopilot=1`, `&game=1`, or `&sig=1` without a
 * dev page hash).
 */
const devGame =
  bootFlags(window.location.search).autopilot ||
  new URLSearchParams(window.location.search).get('game') === '1' ||
  ((isPreview(previewFromUrl(window.location.search)) || mintFromUrl(window.location.search) || pathsFromUrl(window.location.search)) && window.location.hash.replace(/^#/, '') === '');
if (isDevMode() && !devGame) {
  void stylesReady().then(() => {
    render(<DevRouter />, root);
    hideSplash();
  });
} else {
  void start(root).catch((e: unknown) => {
    hideSplash();
    throw e;
  });
}
