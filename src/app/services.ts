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
import { previewStorage, seedPreviewSave } from './sigSwitch';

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
        });
    },
    fake: async () => {
      const m = await import('@/contracts/fakes/art');
      return () => new m.FakeArtProvider();
    },
  },
  audio: {
    // WP6: renders the boot sounds now and the rest in idle time; `unlock()` runs on the first gesture.
    real: async () => (await import('@/audio')).createWebAudioService().service,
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

/**
 * The loaders of a signatures preview (`?dev=1&sig=<drop>`, `sigSwitch.ts`): the drop's content, the meta rules
 * bound to it, and a save of the preview's own, started as a copy of the player's. A drop this build does not
 * define falls back to the live content with a warning.
 */
export function previewLoaders(drop: number, warn: (msg: string) => void, base: Loaders = LOADERS): Loaders {
  if (drop <= 0) return base;
  const dropContent = async (): Promise<CompiledContent> => {
    const m = await import('@/content');
    if (m.SIGNATURE_DROP_IDS.includes(drop)) return m.contentFor({ signatures: drop });
    warn(`[services] signatures drop ${drop} is not in this build, using the live content`);
    return m.content;
  };
  return {
    ...base,
    content: { ...base.content, real: dropContent },
    meta: { ...base.meta, real: async () => (await import('@/meta')).createMeta(await dropContent()) },
    save: {
      ...base.save,
      real: async () => {
        const m = await import('@/save');
        const { storage, available } = m.browserStorage();
        if (!available) return m.createBrowserSaveStore({ storage, storageUnavailable: true });
        seedPreviewSave(storage, drop, [m.SAVE_KEYS.slotA, m.SAVE_KEYS.slotB]);
        return m.createBrowserSaveStore({ storage: previewStorage(storage, drop) });
      },
    },
  };
}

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
  const drop = want.content === 'real' ? (o.signatures ?? 0) : 0;
  const loaders = previewLoaders(drop, warn);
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
  return {
    choice: built,
    content,
    sim,
    createBot,
    createArt,
    audio,
    saveStore,
    meta,
    clock,
    platform: createPlatform(o.platformName ?? 'none'),
    i18n: o.i18n ?? appI18n,
    eventLog: new EventLog({ clock, store: o.storage ? previewStorage(o.storage, drop) : null }),
  };
}
