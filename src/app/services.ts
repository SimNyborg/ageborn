/**
 * Service wiring (DESIGN B11 Boot, C2/WP11 "services.ts builds real or fake implementations and
 * injects ArtProvider and AudioService").
 *
 * Every service the app uses is built here, from a `ServiceChoice` that picks the real
 * implementation or a stand-in per service. Loaders are dynamic imports, so a stand-in that is not
 * chosen is never downloaded, and the contracts' fakes stay out of the main chunk.
 *
 * Status (Phase 2b):
 * - content (WP1), sim (WP2), bots (WP3 `createBot`), art (WP4) and audio (WP6) have real
 *   implementations. The bot stand-in `fallbackBot.ts` (honest, same API) stays available as
 *   `?bots=fallback`.
 * - save (WP8, localStorage) and meta (WP7) are real too. `?save=memory` and `?meta=none` keep the
 *   stand-ins for tests; everything downstream only sees the contracts.
 *
 * URL overrides for dev and tests: `?svc=fake` (every fake), or per service, for example
 * `?sim=fake&art=fake`. A fake sim forces fake content (its canned events use the fake cards).
 */
import type { ArtProvider, AudioService, Clock, CompiledContent, CreateBot, CreateSim, Meta, PlatformAdapter, SaveStore, TeamPreset } from '@/contracts';
import { i18n as appI18n, type I18nService } from '@/i18n';
import type { GpuHooks } from '@/visuals/gpuUpload';
import { createPlatform } from '@/platform';
import { EventLog, type KeyValueStore } from './eventLog';
import { createFallbackBot } from './fallbackBot';
import { mintStorage } from './mintSwitch';
import { pathsStorage } from './pathsSwitch';
import { isPreview, previewStorage, SHOGUN_PREVIEW_MIN_DROP, type Preview } from './sigSwitch';

export interface ServiceChoice {
  content: 'real' | 'fake';
  sim: 'real' | 'fake';
  bots: 'real' | 'fallback';
  art: 'real' | 'fake';
  audio: 'real' | 'fake';
  save: 'real' | 'memory';
  meta: 'real' | 'none';
}

export type ServiceName = keyof ServiceChoice;

/** What the app builds by default (Phase 2b: the real save store and meta rules). */
export const DEFAULT_CHOICE: ServiceChoice = {
  content: 'real',
  sim: 'real',
  bots: 'real',
  art: 'real',
  audio: 'real',
  save: 'real',
  meta: 'real',
};

/** Every stand-in (unit tests, `?svc=fake`). */
export const FAKE_CHOICE: ServiceChoice = {
  content: 'fake',
  sim: 'fake',
  bots: 'fallback',
  art: 'fake',
  audio: 'fake',
  save: 'memory',
  meta: 'none',
};

/** Options for building an art provider (from the player's settings, B6 presets). */
export interface ArtOptions {
  quality?: 'high' | 'lite';
  dpr?: number;
  teamPreset?: TeamPreset;
  /** `?art=placeholder|procedural|atlas|spine` (B5). */
  search?: string;
  /** The app's renderer (G7, Safari memory): loaded unit sheets go to the GPU and their CPU copies are released. */
  gpu?: GpuHooks;
  /**
   * The signature drop the content carries (ART-2): the unit sheets' drop-only pose sheets of this drop and earlier
   * ones load with the units, the rest never in a battle. `buildServices` sets it from the content it built.
   */
  signatureDrop?: number;
}

export interface SimService {
  createSim: CreateSim;
  /** Recorded in replays (B3). */
  simVersion: string;
}

export interface Services {
  /** What was actually built (a missing real implementation falls back to its stand-in). */
  readonly choice: ServiceChoice;
  readonly content: CompiledContent;
  readonly sim: SimService;
  readonly createBot: CreateBot;
  /** Builds the art provider; the app injects it into render and capsule (B2). */
  readonly createArt: (o?: ArtOptions) => ArtProvider;
  readonly audio: AudioService;
  readonly saveStore: SaveStore;
  /** Null until WP7's meta rules are wired (Phase 2): matches then end without rewards. */
  readonly meta: Meta | null;
  readonly clock: Clock;
  readonly platform: PlatformAdapter;
  readonly i18n: I18nService;
  readonly eventLog: EventLog;
}

type Loader<T> = () => Promise<T>;

export interface Loaders {
  content: Partial<Record<ServiceChoice['content'], Loader<CompiledContent>>>;
  sim: Partial<Record<ServiceChoice['sim'], Loader<SimService>>>;
  bots: Partial<Record<ServiceChoice['bots'], Loader<CreateBot>>>;
  art: Partial<Record<ServiceChoice['art'], Loader<(o?: ArtOptions) => ArtProvider>>>;
  audio: Partial<Record<ServiceChoice['audio'], Loader<AudioService>>>;
  save: Partial<Record<ServiceChoice['save'], Loader<SaveStore>>>;
  meta: Partial<Record<ServiceChoice['meta'], Loader<Meta | null>>>;
}

/** The implementations this build can load, per service and choice. */
export const LOADERS: Loaders = {
  content: {
    real: async () => (await import('@/content')).content,
    fake: async () => (await import('@/contracts/fakes/content')).fakeContent,
  },
  sim: {
    real: async () => {
      const m = await import('@/sim');
      return { createSim: m.createSim, simVersion: m.SIM_VERSION };
    },
    fake: async () => {
      const m = await import('@/contracts/fakes/sim');
      return { createSim: (cfg) => m.createFakeSim({ config: cfg }), simVersion: 'fake-sim' };
    },
  },
  bots: {
    real: async () => (await import('@/ai')).createBot,
    fallback: async () => createFallbackBot,
  },
  art: {
    real: async () => {
      const m = await import('@/visuals');
      return (o: ArtOptions = {}) =>
        m.createArtProvider({
          force: m.artOverrideFromUrl(o.search ?? ''),
          quality: o.quality ?? 'high',
          dpr: o.dpr ?? 1,
          teamPreset: o.teamPreset ?? 'default',
          // G7 (Safari memory): unit sheets load per match, held by the battle, never all at boot
          unitSheets: 'match',
          ...(o.gpu ? { gpu: o.gpu } : {}),
          // ART-2: a live battle loads no drop-only pose sheet
          signatureDrop: o.signatureDrop ?? 0,
        });
    },
    fake: async () => {
      const m = await import('@/contracts/fakes/art');
      return () => new m.FakeArtProvider();
    },
  },
  audio: {
    // WP6: renders the boot sounds now and the rest in idle time; `unlock()` runs on the first gesture.
    real: async () => (await import('@/audio')).createWebAudioService({ locale: () => appI18n.locale }).service,
    fake: async () => new (await import('@/contracts/fakes/audio')).FakeAudio(),
  },
  save: {
    // WP8: localStorage (a memory stand-in when the browser blocks it), flushed on hide and pagehide.
    real: async () => (await import('@/save')).createBrowserSaveStore(),
    memory: async () => new (await import('@/contracts/fakes/saveStore')).InMemorySaveStore(),
  },
  meta: {
    // WP7: the meta rules bound to the game content (docs/requests/wp7-app-wiring.md).
    real: async () => (await import('@/meta')).meta,
    none: async () => null,
  },
};

/** The stand-in used when a chosen implementation is not in this build. */
const FALLBACK: ServiceChoice = { content: 'fake', sim: 'fake', bots: 'fallback', art: 'fake', audio: 'fake', save: 'memory', meta: 'none' };

/** Reads `?svc=fake` and per-service overrides from a URL query. */
export function choiceFromUrl(search: string, base: ServiceChoice = DEFAULT_CHOICE): ServiceChoice {
  const q = new URLSearchParams(search);
  const out: ServiceChoice = q.get('svc') === 'fake' ? { ...FAKE_CHOICE } : { ...base };
  const set = <K extends ServiceName>(k: K, allowed: readonly ServiceChoice[K][]): void => {
    const v = q.get(k);
    if (v !== null && (allowed as readonly string[]).includes(v)) out[k] = v as ServiceChoice[K];
  };
  set('content', ['real', 'fake']);
  set('sim', ['real', 'fake']);
  set('bots', ['real', 'fallback']);
  set('art', ['real', 'fake']);
  set('audio', ['real', 'fake']);
  set('save', ['real', 'memory']);
  set('meta', ['real', 'none']);
  return normalizeChoice(out);
}

/** A fake sim only runs on the fake content (its canned events name fake cards and positions). */
export function normalizeChoice(c: ServiceChoice): ServiceChoice {
  return c.sim === 'fake' ? { ...c, content: 'fake' } : { ...c };
}

async function load<K extends ServiceName, T>(
  name: K,
  table: Partial<Record<ServiceChoice[K], Loader<T>>>,
  want: ServiceChoice[K],
  built: ServiceChoice,
  warn: (msg: string) => void,
): Promise<T> {
  const direct = table[want];
  if (direct) {
    built[name] = want;
    return direct();
  }
  const fb = FALLBACK[name] as ServiceChoice[K];
  const loader = table[fb];
  if (!loader) throw new Error(`services: no implementation for ${name}`);
  warn(`[services] ${name}: "${want}" is not in this build yet, using "${fb}"`);
  built[name] = fb;
  return loader();
}

export interface BuildServicesOptions {
  choice?: ServiceChoice;
  clock?: Clock;
  platformName?: string;
  i18n?: I18nService;
  /** Storage for the event log (localStorage in the browser). */
  storage?: KeyValueStore | null;
  warn?: (msg: string) => void;
  /**
   * The signature drop to preview (`?dev=1&sig=<drop>`, `sigSwitch.ts`); 0 or omitted is the live game. Applies to
   * the real content, meta and save; a fake content (`?sim=fake`) stays fake.
   */
  signatures?: number;
  /** Item 15's merge preview (`?dev=1&merge=1`, `sigSwitch.ts`): the Future and Cosmic merged, with a save of its own. */
  merge15?: boolean;
  /** The Samurai Age (`?dev=1&shogun=1`, item 15 phase 3): with the merge, on drop 2 or later. */
  shogun?: boolean;
  /** The Mint preview (`?dev=1&mint=1`, `mintSwitch.ts`; queue item 42): the real content, meta and save with the Mint. */
  mint?: boolean;
  /** The upgrade paths preview (`?dev=1&paths=1`, `pathsSwitch.ts`, queue item 12 prototype); dev and owner preview builds only. */
  paths?: boolean;
  /**
   * The ranks preview (`?dev=1&ranks=1&game=1`, `ranksSwitch.ts`, queue item 9): the real game with the service ranks
   * on and a save of its own; dev and owner preview builds only. Omitted, the page's URL decides (false outside a
   * browser).
   */
  ranks?: boolean;
}

/**
 * A wall clock for meta and the event log (DESIGN B2: meta gets time only through a Clock). It also
 * tells meta the local time zone, so daily timers reset at local 04:00 (A6.3, WP7 `LocalClock`).
 */
export const systemClock: Clock & { offsetMs(t: number): number } = {
  now: () => Date.now(),
  offsetMs: (t) => -new Date(t).getTimezoneOffset() * 60_000,
};

/** Builds every service for the chosen implementations (B11 Boot). */
export async function buildServices(o: BuildServicesOptions = {}): Promise<Services> {
  const want = normalizeChoice(o.choice ?? DEFAULT_CHOICE);
  const built: ServiceChoice = { ...want };
  const warn = o.warn ?? (() => undefined);
  // The preview is dev only (PLAN section 6), and the owner preview build's (`devSwitches.ts`): the live production
  // build leaves `sigPreview.ts` out, so the live game never loads `contentFor` or the drops' data (their overlay and
  // counter matrix). The live build still emits those as an inert `drops` chunk, which only dev pages reached with
  // `?dev=1` import (the signature effects page, and the sandbox, capture and feel pages through the sandbox's
  // `viewBattle`, `viewSources` and `@/content/mint`). The test is written out at
  // each use, two build-time literals (not `DEV_SWITCHES` from `devSwitches.ts`): the bundler drops a dynamic import
  // only behind a condition it sees as constant in this module.
  const drop = (import.meta.env.DEV || __AGEBORN_OWNER_PREVIEW__) && want.content === 'real' ? (o.signatures ?? 0) : 0;
  const shogun = (import.meta.env.DEV || __AGEBORN_OWNER_PREVIEW__) && want.content === 'real' && o.shogun === true;
  const preview: Preview = shogun ? { drop: Math.max(drop, SHOGUN_PREVIEW_MIN_DROP), merge15: true, shogun } : { drop, merge15: (import.meta.env.DEV || __AGEBORN_OWNER_PREVIEW__) && want.content === 'real' && o.merge15 === true };
  const sigLoaders = (import.meta.env.DEV || __AGEBORN_OWNER_PREVIEW__) && isPreview(preview) ? (await import('./sigPreview')).previewLoaders(preview, warn, LOADERS) : LOADERS;
  // the Mint preview (queue item 42, `mintSwitch.ts`): dev only as well, over the drop's loaders (not with item 15's merge)
  const mint = (import.meta.env.DEV || __AGEBORN_OWNER_PREVIEW__) && want.content === 'real' && o.mint === true && !preview.merge15;
  const mintL = mint ? (await import('./mintPreview')).mintLoaders(true, drop, warn, sigLoaders) : sigLoaders;
  // the upgrade paths preview (queue item 12 prototype) on top of the Mint, as the tools compose them (not with item
  // 15's merge, whose ages the overlay's tables do not describe)
  const paths = (import.meta.env.DEV || __AGEBORN_OWNER_PREVIEW__) && want.content === 'real' && o.paths === true && !preview.merge15;
  const pathsL = paths ? (await import('./pathsPreview')).pathsLoaders(mintL, preview) : mintL;
  // the ranks preview (queue item 9, `ranksSwitch.ts`): real Ranked with the ranks on, over the live content only (its
  // save is seeded from the plain preview's, which the drop, Mint and paths previews keep apart). The switch module
  // too loads only behind the literals, so the live build carries none of it.
  const ranksSw = (import.meta.env.DEV || __AGEBORN_OWNER_PREVIEW__) && want.content === 'real' ? await import('./ranksSwitch') : null;
  const ranksAsked = ranksSw !== null && (o.ranks ?? ranksSw.pageRanks());
  const ranks = ranksAsked && !isPreview(preview) && !mint && !paths;
  if (ranksAsked && !ranks) warn('[services] the ranks preview runs on its own (not with sig, merge, shogun, mint or paths): ranks stay off');
  const loaders = (import.meta.env.DEV || __AGEBORN_OWNER_PREVIEW__) && ranks ? (await import('./ranksPreview')).ranksLoaders(pathsL) : pathsL;
  const [content, sim, createBot, createArt, audio, saveStore, meta] = await Promise.all([
    load('content', loaders.content, want.content, built, warn),
    load('sim', loaders.sim, want.sim, built, warn),
    load('bots', loaders.bots, want.bots, built, warn),
    load('art', loaders.art, want.art, built, warn),
    load('audio', loaders.audio, want.audio, built, warn),
    load('save', loaders.save, want.save, built, warn),
    load('meta', loaders.meta, want.meta, built, warn),
  ]);
  const clock = o.clock ?? systemClock;
  // ART-2: the art learns the content's signature drop (the live game's, or a preview's), so its units' drop-only pose
  // sheets load only on content that plays them; fake content carries none, and a preview of a drop this build lacks
  // runs on the live content
  const live = built.content === 'real' ? await import('@/content') : null;
  const signatureDrop = live === null ? 0 : content === live.content ? live.LIVE_SIGNATURE_DROP : preview.drop;
  return {
    choice: built,
    content,
    sim,
    createBot,
    createArt: (a?: ArtOptions) => createArt({ ...a, signatureDrop: a?.signatureDrop ?? signatureDrop }),
    audio,
    saveStore,
    meta,
    clock,
    platform: createPlatform(o.platformName ?? 'none'),
    i18n: o.i18n ?? appI18n,
    eventLog: new EventLog({ clock, store: o.storage ? (ranksSw && ranks ? ranksSw.ranksStorage(pathsStorage(previewStorage(mintStorage(o.storage, mint), preview), paths), true) : pathsStorage(previewStorage(mintStorage(o.storage, mint), preview), paths)) : null }),
  };
}
