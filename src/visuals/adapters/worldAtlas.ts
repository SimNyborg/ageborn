/**
 * Sprite-sheet tier for the world art: turrets and bases rendered by the 3D pipeline
 * (`art/blender/world`, DESIGN B5 "Later tiers"). The `AtlasAdapter` hands turret and base
 * requests here; units and effects stay with it.
 *
 * Sheets are loaded per age (`preload(ages)`: Stone and Medieval at boot, the rest in idle time,
 * B5/B16), and on demand when a view needs an age that is not loaded yet (a base morphing into
 * the next age keeps its old art until the new sheet arrives).
 *
 * Sheet contract (world/common.py):
 * - turrets: `mount` (static footing, 1 frame), `idle` and `fire` (the head only, drawn over the
 *   mount and rotated about `meta.ageborn.pivotLu` to aim), `build` and `destroyed` (the whole
 *   turret); `fire` carries a per-frame `anchorsLu.muzzle`.
 * - bases: `body` (one frame per crumble stage 0-3), one looping clip per flag (`flags`),
 *   `treasury` (frame n = Treasury level n + 1), plus `mountsLu`, `lightsLu`, `smokeLu`, `hornLu`.
 * Every clip has a `<clip>_team` twin: grey team surfaces drawn tinted UNDER the base frame.
 */
import { ImageSource, Spritesheet, Texture, type SpritesheetData, type TextureSource } from 'pixi.js';
import type { VisualDef } from '@/contracts/art';
import type { AgeId } from '@/contracts/ids';
import { trackSource } from '../textureMemory';
import { worldHdBytes, worldHdSource } from '../worldHd';
import { loadWorldSheet } from './worldPortrait';

export interface WorldClipMeta {
  durationsMs?: number[];
  durationMs?: number;
  loop?: boolean;
  impactAt?: number;
  anchorsLu?: Record<string, [number, number][]>;
}

export interface WorldMeta {
  visualId?: string;
  kind?: 'turret' | 'base' | 'decoration';
  age?: AgeId;
  heightLu: number;
  widthLu?: number;
  pxPerLu: number;
  pivotLu?: [number, number];
  aimLimits?: [number, number];
  mountsLu?: [number, number][];
  flags?: { clip: string; crumbleMax: number; z: 'front' | 'back' }[];
  lightsLu?: { x: number; y: number; crumbleMax: number; r: number }[];
  smokeLu?: { x: number; y: number; crumbleMin: number }[];
  hornLu?: [number, number];
  /** Base skin models (PLAN 2c): the skin id the sheet models (`base.<age>@<skin>`). */
  skin?: string;
  /**
   * Base skin models: their tall joints (tower, mast, chimney, statue) that topple as one piece in the
   * collapse, in screen lu from the gate (`collapse/profiles.ts` ToppleSpec); the age's profile otherwise.
   */
  topple?: { x0: number; x1: number; y0: number; dir: 1 | -1; delayMs: number; push: number; sinkLu: number }[];
  /** Base skin models: the collapse's material family when it differs from the age's (ice, coral, neon). */
  collapseMaterial?: 'stone' | 'iron' | 'concrete' | 'energy';
  /** Base skin models: the rubble and dust colours of its own materials (hex strings). */
  rubbleColors?: string[];
  dustColor?: string;
  /** Base skin models: where the dressing's ambient code particles start (screen lu, y up). */
  ambientLu?: { kind: string; x: number; y: number; r: number; rate: number }[];
  /** Legendary base skin models (PLAN 2c): the white aura the model stands in. */
  aura?: 'legendary';
  /**
   * Legendary base skin models whose aura shines round one spot instead of the body (Colossus Lighthouse's
   * raised torch): its centre (screen lu from the gate, y up) and radius (lu).
   */
  auraLu?: { x: number; y: number; r: number };
  /**
   * Base prop loops (round 3; art/blender/world/common.py `prop_loop`: Windmill Redoubt's sails, Arctic Radar's
   * dish, Crystal Spire's orbiting shards): each an N-frame loop clip over the body (and its `_team` twin), the
   * crumble stages it shows in, drawn in front of or behind the body, the step it holds under Reduce motion, its
   * anchor (screen lu from the gate, y up: where it rides in the collapse) and its opacity.
   */
  props?: { clip: string; crumbleMin: number; crumbleMax: number; z: 'front' | 'back'; holdFrame: number; anchorLu: [number, number]; alpha?: number }[];
  /** Decoration props (round 3): the decoration id. */
  id?: string;
  /** Decoration props: what the code adds over the sheet (plants sway, fire flickers, plasma pulses, crystals glint). */
  motion?: 'sway' | 'flicker' | 'pulse' | 'glint' | null;
  /** Decoration props: the light the code animates (screen lu from the foot, y up; a `#RRGGBB` colour). */
  glowLu?: { x: number; y: number; r: number; color: string };
  /** Decoration props: where glints flash (screen lu from the foot, y up). */
  glintsLu?: { x: number; y: number; r: number }[];
  /** Decoration props: the half width of the contact shadow under the prop (lu). */
  shadowLu?: number;
  /** Decoration props: false when the prop keeps its look on side 1 (banners fly with the lane's one wind). */
  mirror?: boolean;
  clips: Record<string, WorldClipMeta>;
}

export interface WorldSheet {
  animations: Readonly<Record<string, readonly Texture[]>>;
  /** Lu per texture unit (`meta.scale / meta.ageborn.pxPerLu`). */
  luPerUnit: number;
  meta: WorldMeta;
  /**
   * Lets go of the sheet's textures and decoded copy (a sheet this module loaded itself, `loadDirect`); without it a
   * released sheet is unloaded by its URL (`WorldAtlas`'s `unload`).
   */
  dispose?: () => void;
}

interface SheetJson {
  meta: { scale?: string | number; ageborn?: WorldMeta; image?: string };
}

/**
 * What a world sheet's loader tells while it loads (W4 review S2-1): `arrived` once all of the sheet's bytes are in
 * (its JSON read and its image's body downloaded), when only work on the device is left (the decode, the parse).
 */
export interface WorldLoadHooks {
  arrived?: () => void;
}

export type WorldLoader = (url: string, hooks?: WorldLoadHooks) => Promise<WorldSheet>;

/**
 * The world sheets' loader: a base skin model or a decoration's prop through the menus' shared loader
 * (`loadSharedSheet`, which tells nothing before it is done), every other world sheet (the age's bases, turrets and
 * forts) by `loadDirect`.
 */
async function loadWorldSheetFile(url: string, hooks?: WorldLoadHooks): Promise<WorldSheet> {
  if (isBaseSkinSource(url) || isDecorationSource(url)) return loadSharedSheet(url);
  return loadDirect(url, hooks);
}

/**
 * An age's world sheet (a base, a turret, a fort; W4 review S2-b): its JSON and its PNG are fetched here, on the main
 * thread, and the PNG is decoded with `createImageBitmap` as Pixi's loader decodes it in its image workers. Those
 * workers take the newest request first (`WorkerManager._next` pops its queue), so a battle's base sheet, asked for
 * before the decks' unit sheets, landed after all of them: 6-7 MB on a slow link, and an empty base slot for about
 * 17 s. Here a sheet's two requests go out as they are asked, outside that queue (and the opening bases' ahead of
 * everything else, `LoadGate`). The decoded copy counts in the memory hook as Pixi's cache counted it (`trackSource`)
 * and is closed when the sheet is let go of (`dispose`, or `releaseDecoded` when the page goes). `hooks.arrived` is told
 * once the JSON is read and the image's body is in (W4 review S2-1: from then on only this device's work is left).
 */
async function loadDirect(url: string, hooks: WorldLoadHooks = {}): Promise<WorldSheet> {
  // the image goes out with the JSON when its name can be told from the sheet's (`x.json` and `x.png`, as every world
  // sheet the pipeline writes): a battle's opening asks for its bases while its set-up still holds the main thread, and
  // a second request only after the JSON is read waited for that, then for the line (W4 review S2-b)
  const guess = /\.json$/.test(url) ? url.replace(/\.json$/, '.png') : null;
  // the images whose bytes are in, and the one the sheet names once its JSON is read
  const bytesIn = new Set<string>();
  let named: string | null = null;
  let told = false;
  const tell = (): void => {
    if (told || named === null || !bytesIn.has(named)) return;
    told = true;
    hooks.arrived?.();
  };
  const inFor = (image: string) => (): void => {
    bytesIn.add(image);
    tell();
  };
  const early = guess !== null ? startImage(guess, inFor(guess)) : null;
  let data: SpritesheetData & SheetJson;
  try {
    const res = await fetch(url);
    if (!res.ok) throw new Error(`World sheet "${url}": ${res.status} ${res.statusText}`);
    data = (await res.json()) as SpritesheetData & SheetJson;
  } catch (e) {
    early?.cancel();
    throw e;
  }
  const image = sheetImageUrl(url, String(data.meta.image ?? ''));
  let resource: ImageBitmap | HTMLImageElement;
  if (early && image === guess) {
    named = image;
    tell();
    resource = await early.image;
  } else {
    early?.cancel();
    named = image;
    resource = await decodeImage(image, undefined, inFor(image));
  }
  // the source as Pixi's texture loader makes it (premultiplied on upload, labelled with the image's URL)
  const source = new ImageSource({ resource, alphaMode: 'premultiply-alpha-on-upload', label: image });
  const sheet = new Spritesheet(new Texture({ source, label: image }), data);
  await sheet.parse();
  trackSource(source);
  let gone = false;
  return {
    ...worldSheetOf(sheet, url),
    dispose: () => {
      if (gone) return;
      gone = true;
      closeImage(resource);
      sheet.destroy(true);
    },
  };
}

/** A sheet's image URL: `meta.image` next to the sheet's JSON, as Pixi's spritesheet loader resolves it. */
export function sheetImageUrl(jsonUrl: string, image: string): string {
  if (/^(https?:|data:|blob:|\/)/.test(image)) return image;
  const q = jsonUrl.search(/[?#]/);
  const path = q >= 0 ? jsonUrl.slice(0, q) : jsonUrl;
  return `${path.slice(0, path.lastIndexOf('/') + 1)}${image}`;
}

/**
 * Starts fetching and decoding an image (`decodeImage`) that may turn out not to be wanted: `cancel` stops its download,
 * closes it if it was decoded all the same, and lets its failure pass unseen. `bytesIn`: its body is in.
 */
function startImage(url: string, bytesIn?: () => void): { image: Promise<ImageBitmap | HTMLImageElement>; cancel(): void } {
  const abort = typeof AbortController === 'function' ? new AbortController() : null;
  const image = decodeImage(url, abort?.signal, bytesIn);
  // (a cancelled or unwanted guess never reports its failure)
  image.catch(() => undefined);
  return {
    image,
    cancel: () => {
      abort?.abort();
      image.then(closeImage, () => undefined);
    },
  };
}

/** Closes a decoded image's bitmap (an image element has nothing to close). */
function closeImage(image: ImageBitmap | HTMLImageElement): void {
  if (typeof ImageBitmap !== 'undefined' && image instanceof ImageBitmap) image.close();
}

/**
 * Fetches and decodes an image as Pixi's texture loader does (`createImageBitmap` where there is one, else an image).
 * `bytesIn` is told once the image's body is in, before the decode.
 */
async function decodeImage(url: string, signal?: AbortSignal, bytesIn?: () => void): Promise<ImageBitmap | HTMLImageElement> {
  if (typeof createImageBitmap === 'function') {
    const res = await fetch(url, signal ? { signal } : undefined);
    if (!res.ok) throw new Error(`World sheet image "${url}": ${res.status} ${res.statusText}`);
    const blob = await res.blob();
    if (signal?.aborted) throw new Error(`World sheet image "${url}" was not wanted`);
    bytesIn?.();
    return createImageBitmap(blob);
  }
  return new Promise((resolve, reject) => {
    const im = new Image();
    im.crossOrigin = 'anonymous';
    im.onload = () => {
      bytesIn?.();
      resolve(im);
    };
    im.onerror = () => reject(new Error(`World sheet image "${url}" failed`));
    signal?.addEventListener('abort', () => {
      im.src = '';
      reject(new Error(`World sheet image "${url}" was not wanted`));
    });
    im.src = url;
  });
}

/**
 * The opening bases go first (W4 review S2-b). While a match's opening base sheets load (`hold`, the art provider's
 * `beginMatch`), every other art load asked for meanwhile waits (`after`): the decks' unit sheets and their extras, the
 * turret and fort sheets, the next age's base, the damage bundles. A base sheet is about 50 KB, the decks' sheets
 * 6-7 MB: on a slow link the bases otherwise shared the line with all of it and landed last. The wait is bounded
 * (`maxMs`), so a slow or lost base sheet holds nothing up for long; a fast one lets the rest go almost at once.
 * Loads already on the way are not touched.
 */
export class LoadGate {
  private gate: Promise<void> | null = null;
  /** What is held now (tests, the dev hook). */
  get holding(): boolean {
    return this.gate !== null;
  }

  /** Later loads wait until `first` has settled, or `maxMs` have passed (and any earlier hold still up has ended). */
  hold(first: Promise<unknown>, maxMs: number): void {
    let timer: ReturnType<typeof setTimeout> | null = null;
    const bound = new Promise<void>((resolve) => {
      timer = setTimeout(resolve, maxMs);
    });
    const settled = first.then(
      () => undefined,
      () => undefined,
    );
    const done = Promise.race([settled, bound]).then(() => {
      if (timer !== null) clearTimeout(timer);
    });
    const prev = this.gate;
    const gate: Promise<void> = (prev ? Promise.all([prev, done]) : done).then(() => {
      if (this.gate === gate) this.gate = null;
    });
    this.gate = gate;
  }

  /** Starts a load now, or once the gate has opened. */
  after<T>(start: () => Promise<T>): Promise<T> {
    const g = this.gate;
    return g ? g.then(start) : start();
  }
}

function worldSheetOf(sheet: Spritesheet, url: string): WorldSheet {
  const data = sheet.data as unknown as SheetJson;
  const m = data.meta.ageborn;
  if (!m) throw new Error(`World sheet "${url}" has no meta.ageborn block`);
  const scale = Number(data.meta.scale ?? 1) || 1;
  return { animations: sheet.animations, luPerUnit: scale / m.pxPerLu, meta: m };
}

/**
 * A base skin model's sheet (PLAN 2c) through the menus' loader (`loadWorldSheet`: one fetch of the JSON
 * and one decode of the PNG, shared with the portraits of VS, Home and Customize), parsed into a Pixi
 * spritesheet here. Review 1 saw every model's sheet download twice, once for the portraits and once
 * for the battle; now whichever asks first loads it and the other reuses it.
 */
async function loadSharedSheet(url: string): Promise<WorldSheet> {
  const shared = await loadWorldSheet(url);
  if (!shared) throw new Error(`World sheet "${url}" failed to load`);
  // the same source settings as Pixi's own image loader (premultiplied on upload)
  const source = new ImageSource({ resource: shared.image, alphaMode: 'premultiply-alpha-on-upload', label: url });
  const sheet = new Spritesheet(new Texture({ source, label: url }), shared.json as unknown as SpritesheetData);
  await sheet.parse();
  return worldSheetOf(sheet, url);
}

/** Age of a world sheet from its source path (`art/turrets/<age>/<slug>.json`, `art/bases/<age>.json`). */
export function worldSourceAge(source: string): AgeId | null {
  const m = /art\/(?:turrets\/([a-z]+)\/|bases\/([a-z]+)\.json)/.exec(source);
  return (m?.[1] ?? m?.[2] ?? null) as AgeId | null;
}

/**
 * A base skin model's sheet (PLAN 2c: `art/bases/skins/<skin>.json`). It belongs to one age's base but
 * loads lazily, only when that skin shows (equipped by a side and its age reached, or previewed), never
 * with its age's preload; `worldSourceAge` is null for it.
 */
export function isBaseSkinSource(source: string): boolean {
  return /art\/bases\/skins\/[a-z0-9_]+\.json$/.test(source);
}

/**
 * A base decoration's prop sheet (round 3: `art/cosmetics/decorations/<id>.json`, a few KB). It loads lazily,
 * only when a side shows that decoration (the lane's dressing, the Customize stage), through the same shared
 * loader as the skin models; it belongs to no age (`worldSourceAge` is null) and is never preloaded. The
 * atlas keeps a loaded prop for the session (a battle shows at most six; all 24 decode to under 2 MB).
 */
export function isDecorationSource(source: string): boolean {
  return /art\/cosmetics\/decorations\/[a-z0-9_]+\.json$/.test(source) && !source.endsWith('/thumbs.json');
}

export function isWorldSource(source: string): boolean {
  return worldSourceAge(source) !== null || isBaseSkinSource(source) || isDecorationSource(source);
}

/**
 * How long a sheet that failed to load counts as failed (ms): a dropped fetch (phones on mobile data drop them
 * often) is fetched again by the next ask after this, or at once after `forgetFailures` (a new match).
 */
export const WORLD_RETRY_MS = 5000;

/**
 * How long an HD sheet stays after a last hold that asked it to linger (ms; the world HD tier): a base whose battle
 * ends before its side left the opening age (`AtlasBaseView.destroy`), so a battle built again at once (a Restart)
 * takes its bases' HD sheets back without a second load and upload inside its countdown (REVIEW job 6 item 3, nit 4).
 * Every other last hold (a passed age's base, a turret, a drop to Lite) lets the texture go at once.
 */
export const WORLD_HD_LINGER_MS = 6000;

/**
 * A view's hold on the HD sheet of the world sheet it draws (the world HD tier, `../worldHd.ts`; `WorldAtlas.hdLink`).
 * The hold starts with the link: the HD sheet loads (after the screen's unit sheets) and is uploaded; `sheet()` hands it
 * over once it can be drawn. A view that leaves its sheet, goes Lite or goes lets go of it (`release`); the texture goes
 * with the last hold, so the view's 1x sheet is what stays (the drop-back), or {@link WORLD_HD_LINGER_MS} later when that
 * hold lingers. Views take a hold only outside Lite.
 */
export interface WorldHdLink {
  /** The HD source this link holds. */
  readonly source: string;
  /** The HD sheet once it can be drawn (loaded, and on the GPU where the app uploads it), else undefined. */
  sheet(): WorldSheet | undefined;
  /**
   * Lets go of it (the view is gone, goes Lite, or draws another sheet now). Idempotent. `linger`: when this is the
   * last hold, the sheet stays {@link WORLD_HD_LINGER_MS} for a hold taken again meanwhile (a Restart's new base).
   */
  release(linger?: boolean): void;
}

/**
 * The app's GPU uploader as the world HD sheets use it (the unit sheets' `SheetReleaser`, through the atlas tier): an HD
 * sheet is uploaded on a coming frame (big ones spaced out, none in an evolve's quiet window) and its decoded CPU copy is
 * closed then, as the unit sheets' are (G7). Until it is on the GPU its views keep the 1x sheet.
 */
export interface WorldUploader {
  add(source: TextureSource): void;
  isQueued(source: TextureSource): boolean;
  forget(source: TextureSource): void;
}

/** The texture source behind a loaded world sheet (one per sheet), or null. */
export function sheetSource(sheet: WorldSheet): TextureSource | null {
  for (const frames of Object.values(sheet.animations)) for (const t of frames) if (t.source) return t.source;
  return null;
}

export class WorldAtlas {
  private readonly sheets = new Map<string, WorldSheet>();
  private readonly pending = new Map<string, Promise<WorldSheet | null>>();
  /** The loads in flight and whether all of a sheet's bytes have arrived (the loader's `arrived`, W4 review S2-1). */
  private readonly arrivals = new Map<string, { in: boolean }>();
  /** Sheets that failed, with the time from which the next ask fetches them again (never: headless). */
  private readonly failed = new Map<string, number>();
  /** Live views drawing each sheet (turrets, forts): `release` never takes a sheet from under one. */
  private readonly views = new Map<string, number>();
  /**
   * Unloads in flight (`release`): a new load of the same sheet waits for them, since a loader by URL may hand back
   * the asset it is destroying (review N2; the unit sheets' `AtlasAdapter` does the same).
   */
  private readonly unloading = new Map<string, Promise<void>>();
  /**
   * The art provider's opening gate (W4 review S2-b, {@link LoadGate}): a sheet asked for while the opening bases
   * load starts once they are in (at most the gate's bound later); the opening bases themselves go first (`ensure`'s
   * `first`). Null: every sheet starts at once.
   */
  gate: LoadGate | null = null;

  /**
   * The world HD tier is on for this screen (`../worldHd.ts` `wantsWorldHd`; the provider sets it): `hdLink` hands
   * views a hold on their sheet's HD sheet. Off: `hdLink` is null and everything draws the 1x sheets.
   */
  hd = false;
  /**
   * When an HD sheet's load may start (the provider's: once the screen's unit sheets are in, so HD never slows the
   * opening or an evolve's hand-over); null: at once (behind the opening gate like every world sheet).
   */
  hdGate: (() => Promise<void>) | null = null;
  /** The app's uploader for the HD sheets (atlas tier); null: Pixi uploads an HD sheet on its first draw. */
  uploader: WorldUploader | null = null;
  /** Told when the HD sheets held change (the memory governor plans again). */
  onHdChange: (() => void) | null = null;
  /**
   * Holds per HD source (`hdLink`), the HD sources waiting for `hdGate` or loading, and the HD sources that have
   * landed (loaded and handed to the uploader: drawable once it has uploaded them).
   */
  private readonly hdHolds = new Map<string, number>();
  private readonly hdStarting = new Set<string>();
  private readonly hdLanded = new Set<string>();
  /** HD sheets whose last hold went lingering, on their way out after `hdLingerMs` (a new hold takes one back). */
  private readonly hdLinger = new Map<string, ReturnType<typeof setTimeout>>();
  /** How long an HD sheet stays after a lingering last hold ({@link WORLD_HD_LINGER_MS}; 0: it goes at once). */
  hdLingerMs = WORLD_HD_LINGER_MS;
  /**
   * Menu stages live now (the card showcase, the Customize diorama, the capsule show: the provider's `showcaseLease`,
   * `openStage`). They draw on WebGL contexts of their own (decisions "Safari and iPhone": world sheets keep their
   * decoded copies so a second context can upload them), and an HD sheet's decoded copy is closed once it is on the
   * app's GPU: views made while one is live take no HD link, so the menus draw the 1x sheets as before.
   */
  private stages = 0;

  /** True while a menu stage is live (`openStage`): views made now are the stage's, and draw the 1x sheets. */
  get stageLive(): boolean {
    return this.stages > 0;
  }

  /** A menu stage opens (see `stages`); the returned function closes it (idempotent). */
  openStage(): () => void {
    this.stages++;
    let open = true;
    return () => {
      if (!open) return;
      open = false;
      this.stages = Math.max(0, this.stages - 1);
    };
  }

  /**
   * `load` loads a sheet (tests pass a fake; default `loadWorldSheetFile`, whose sheets dispose of themselves),
   * `unload` lets go of a released sheet's URL when the sheet has no `dispose` (default nothing), `now` is the clock
   * of the retry window (tests pass a fake).
   */
  constructor(
    private readonly url: (source: string) => string,
    private readonly load: WorldLoader = loadWorldSheetFile,
    private readonly unload: ((url: string) => Promise<void> | void) | null = null,
    private readonly now: () => number = () => performance.now(),
  ) {}

  get(source: string): WorldSheet | undefined {
    return this.sheets.get(source);
  }

  /** Registers an already loaded sheet (tests). */
  register(source: string, sheet: WorldSheet): void {
    this.sheets.set(source, sheet);
  }

  /**
   * Loads one sheet (once); resolves null when it failed. A failed sheet resolves null at once for
   * {@link WORLD_RETRY_MS}; the first ask after that (or after `forgetFailures`) fetches it again. `first` (a match's
   * opening base, W4 review S2-b): its load starts now even while the opening gate holds the others back.
   */
  ensure(source: string, o: { first?: boolean } = {}): Promise<WorldSheet | null> {
    const hit = this.sheets.get(source);
    if (hit) return Promise.resolve(hit);
    const retryAt = this.failed.get(source);
    if (retryAt !== undefined) {
      if (this.now() < retryAt) return Promise.resolve(null);
      this.failed.delete(source);
    }
    if (this.load === loadWorldSheetFile && typeof document === 'undefined') {
      // headless (tests, tools): no fetch of app assets; the procedural tier draws instead
      this.failed.set(source, Infinity);
      return Promise.resolve(null);
    }
    let p = this.pending.get(source);
    if (!p) {
      // (a load `forgetSkins` dropped while it was on the way resolves for its callers but is not kept; a sheet
      // still being unloaded loads again only once that is done)
      const prior = this.unloading.get(source);
      const url = this.url(source);
      const arrival = { in: false };
      const hooks: WorldLoadHooks = {
        arrived: () => {
          arrival.in = true;
        },
      };
      const load = (): Promise<WorldSheet> => (prior ? prior.then(() => this.load(url, hooks)) : this.load(url, hooks));
      // the opening bases first: any other sheet asked for meanwhile waits for them (`LoadGate`, bounded)
      const gate = o.first === true ? null : this.gate;
      const mine: Promise<WorldSheet | null> = (gate ? gate.after(load) : load())
        .then((s) => {
          if (this.pending.get(source) === mine) this.sheets.set(source, s);
          return s;
        })
        .catch((e: unknown) => {
          if (this.pending.get(source) === mine) this.failed.set(source, this.now() + WORLD_RETRY_MS);
          console.warn(`[visuals] world sheet "${source}" failed to load; the stand-in is used until a later try`, e);
          return null;
        })
        .finally(() => {
          if (this.pending.get(source) === mine) {
            this.pending.delete(source);
            this.arrivals.delete(source);
          }
        });
      p = mine;
      this.pending.set(source, p);
      this.arrivals.set(source, arrival);
    }
    return p;
  }

  /**
   * Whether all of a sheet's bytes are in (W4 review S2-1): it is loaded, or its load has its JSON and its image's
   * body and only the decode and the parse are left; false while any of it is on the network, or when nothing loads
   * it.
   */
  bytesIn(source: string): boolean {
    return this.sheets.has(source) || this.arrivals.get(source)?.in === true;
  }


  /**
   * Forgets the sheets that failed to load (a new match: `prefetchMatch`, `beginMatch`), so the next ask
   * fetches them again at once instead of after the rest of {@link WORLD_RETRY_MS}. Headless failures stay.
   */
  forgetFailures(): void {
    for (const [source, retryAt] of [...this.failed]) if (retryAt !== Infinity) this.failed.delete(source);
  }

  /** Whether a sheet is held as failed right now (tests). */
  isFailed(source: string): boolean {
    const retryAt = this.failed.get(source);
    return retryAt !== undefined && this.now() < retryAt;
  }

  /**
   * Drops the base skin model sheets `keep` does not want (review 2, Safari memory): their decoded image
   * belongs to the menus' loader (`loadWorldSheet`), which lets go of it at the same time, and their GPU
   * copy is freed. A dropped model loads again when something asks for it; the age sheets (`preload`) stay.
   */
  forgetSkins(keep: (source: string) => boolean): number {
    let n = 0;
    for (const source of [...this.pending.keys()]) {
      if (!isBaseSkinSource(source) || keep(source)) continue;
      this.pending.delete(source);
      this.arrivals.delete(source);
    }
    for (const [source, sheet] of [...this.sheets]) {
      if (!isBaseSkinSource(source) || keep(source)) continue;
      this.sheets.delete(source);
      const sources = new Set<Texture['source']>();
      for (const frames of Object.values(sheet.animations)) for (const t of frames) sources.add(t.source);
      for (const s of sources) s.unload();
      n++;
    }
    return n;
  }

  /** Counts a view drawing a sheet until the returned release runs (idempotent). */
  retain(source: string): () => void {
    this.views.set(source, (this.views.get(source) ?? 0) + 1);
    let done = false;
    return () => {
      if (done) return;
      done = true;
      const n = (this.views.get(source) ?? 1) - 1;
      if (n > 0) this.views.set(source, n);
      else this.views.delete(source);
    };
  }

  /** Live views on a sheet (tests). */
  viewCount(source: string): number {
    return this.views.get(source) ?? 0;
  }

  /**
   * Lets go of the loaded sheets `drop` names that no live view draws (a battle's passed ages, 2026-10-18):
   * their textures and decoded copies go (the sheet's `dispose`, else the `unload` of its URL); a sheet asked for
   * again loads again. Base skin models are left to `forgetSkins`, loads in flight to finish. Returns how many
   * sheets went.
   */
  release(drop: (source: string) => boolean): number {
    let n = 0;
    for (const [source, sheet] of [...this.sheets]) {
      if (isBaseSkinSource(source) || (this.views.get(source) ?? 0) > 0 || (this.hdHolds.get(source) ?? 0) > 0 || this.hdLinger.has(source) || !drop(source)) continue;
      this.sheets.delete(source);
      this.failed.delete(source);
      n++;
      if (sheet.dispose) {
        sheet.dispose();
        continue;
      }
      const unload = this.unload;
      if (unload) {
        const url = this.url(source);
        const done: Promise<void> = Promise.resolve()
          .then(() => unload(url))
          .catch((e: unknown) => console.warn(`[visuals] unloading "${url}" failed`, e))
          .then(() => {
            if (this.unloading.get(source) === done) this.unloading.delete(source);
          });
        this.unloading.set(source, done);
      }
    }
    return n;
  }

  /**
   * The page is going away (the provider's `releaseAll`): closes the decoded bitmap behind every loaded sheet,
   * so none waits for the garbage collector while the next page loads. Nothing draws from them afterwards.
   */
  releaseDecoded(): void {
    for (const sheet of this.sheets.values()) {
      const seen = new Set<Texture['source']>();
      for (const frames of Object.values(sheet.animations)) for (const t of frames) seen.add(t.source);
      for (const s of seen) if (typeof ImageBitmap !== 'undefined' && s.resource instanceof ImageBitmap) s.resource.close();
    }
  }

  /**
   * A view's hold on the HD sheet of `source` (the world HD tier, {@link WorldHdLink}): null when the tier is off, the
   * sheet has no HD sheet, or a menu stage is live (`openStage`: the view is the stage's, on its own WebGL context). The
   * hold starts now: the HD sheet loads once `hdGate` lets it and is uploaded; the view draws its 1x sheet until
   * `sheet()` hands the HD one over.
   */
  hdLink(source: string): WorldHdLink | null {
    const hd = this.hd && this.stages === 0 ? worldHdSource(source) : null;
    if (!hd) return null;
    let held = true;
    this.holdHd(hd);
    return {
      source: hd,
      sheet: () => (held ? this.readyHd(hd) : undefined),
      release: (linger = false) => {
        if (!held) return;
        held = false;
        this.dropHd(hd, linger);
      },
    };
  }

  /**
   * A view's way to its HD hold (the world HD tier): a function that takes the hold on `source`'s HD sheet when called
   * (`hdLink`; null while a menu stage is live), or null when the tier is off, the sheet has no HD sheet, or a menu stage
   * is live now (the view is the stage's). The view calls it only outside Lite, so a battle that starts at Lite, or a
   * view made after Graphics Auto's drop, never loads an HD sheet.
   */
  hdFor(source: string): (() => WorldHdLink | null) | null {
    if (!this.hd || this.stages > 0 || !worldHdSource(source)) return null;
    return () => this.hdLink(source);
  }

  private holdHd(hd: string): void {
    const n = (this.hdHolds.get(hd) ?? 0) + 1;
    this.hdHolds.set(hd, n);
    if (n > 1) return;
    // taken back while it lingered: it stays, no second load
    const linger = this.hdLinger.get(hd);
    if (linger !== undefined) {
      clearTimeout(linger);
      this.hdLinger.delete(hd);
    }
    this.onHdChange?.();
    this.startHd(hd);
  }

  /**
   * Loads a held HD sheet once `hdGate` lets it (unless it is in or on its way): uploaded when it lands, or let go of
   * at once when no view holds it any more. A failed load is tried again by a later ask after {@link WORLD_RETRY_MS}.
   */
  private startHd(hd: string): void {
    if (this.hdLanded.has(hd) || this.hdStarting.has(hd) || this.isFailed(hd)) return;
    this.hdStarting.add(hd);
    const start = this.hdGate ? this.hdGate().catch(() => undefined) : Promise.resolve();
    void start
      .then(() => ((this.hdHolds.get(hd) ?? 0) > 0 ? this.ensure(hd) : null))
      .then((s) => {
        this.hdStarting.delete(hd);
        if (!s) return;
        // let go of while it loaded: it goes at once
        if ((this.hdHolds.get(hd) ?? 0) === 0) {
          this.disposeHd(hd);
          return;
        }
        // to the GPU on a coming frame; drawable once there (`drawableHd`)
        this.hdLanded.add(hd);
        const src = sheetSource(s);
        if (src) this.uploader?.add(src);
      });
  }

  private dropHd(hd: string, linger: boolean): void {
    const n = (this.hdHolds.get(hd) ?? 1) - 1;
    if (n > 0) {
      this.hdHolds.set(hd, n);
      return;
    }
    this.hdHolds.delete(hd);
    this.onHdChange?.();
    // a load in flight disposes of it when it lands (`startHd`); a loaded one goes now, or after the linger when its
    // last hold asked for one, unless held again by then
    if (!linger || !this.sheets.has(hd) || this.hdLingerMs <= 0) {
      this.disposeHd(hd);
      return;
    }
    if (this.hdLinger.has(hd)) return;
    this.hdLinger.set(
      hd,
      setTimeout(() => {
        this.hdLinger.delete(hd);
        if ((this.hdHolds.get(hd) ?? 0) > 0) return;
        this.disposeHd(hd);
        this.onHdChange?.();
      }, this.hdLingerMs),
    );
  }

  /** The HD sheet once it can be drawn: loaded, and uploaded where an uploader takes it (its CPU copy is gone then). */
  private readyHd(hd: string): WorldSheet | undefined {
    // a load that failed (a dropped fetch) is asked for again once its retry window has passed
    if (!this.hdLanded.has(hd) && (this.hdHolds.get(hd) ?? 0) > 0) this.startHd(hd);
    return this.drawableHd(hd);
  }

  private drawableHd(hd: string): WorldSheet | undefined {
    const s = this.hdLanded.has(hd) ? this.sheets.get(hd) : undefined;
    if (!s) return undefined;
    const src = this.uploader ? sheetSource(s) : null;
    return src && this.uploader?.isQueued(src) ? undefined : s;
  }

  /** Lets go of a loaded HD sheet: off the uploader's queue, its texture and decoded copy released. */
  private disposeHd(hd: string): void {
    this.hdLanded.delete(hd);
    const s = this.sheets.get(hd);
    if (!s) return;
    this.sheets.delete(hd);
    const src = sheetSource(s);
    if (src) this.uploader?.forget(src);
    if (s.dispose) s.dispose();
    else if (this.unload) void Promise.resolve(this.unload(this.url(hd))).catch(() => undefined);
  }

  /**
   * The world HD sheets held now (the memory governor counts them, `sheetBudget.ts`): how many, their decoded bytes
   * (from the generated table, so a load in flight counts already) and how many can be drawn.
   */
  hdStats(): { held: number; bytes: number; ready: number; sources: string[] } {
    let bytes = 0;
    let ready = 0;
    for (const hd of this.hdHolds.keys()) {
      bytes += worldHdBytes(hd.replace(/\.hd\.json$/, '.json'));
      if (this.drawableHd(hd)) ready++;
    }
    // a lingering sheet is still in memory: it counts until it goes
    for (const hd of this.hdLinger.keys()) bytes += worldHdBytes(hd.replace(/\.hd\.json$/, '.json'));
    return { held: this.hdHolds.size, bytes, ready, sources: [...this.hdHolds.keys()].sort() };
  }

  /** Views holding an HD source (tests). */
  hdHoldCount(hd: string): number {
    return this.hdHolds.get(hd) ?? 0;
  }

  /** Loads the world sheets of the given ages among `defs` (only those `want` accepts, when given). */
  async preload(ages: readonly AgeId[], defs: readonly VisualDef[], want?: (source: string) => boolean): Promise<void> {
    const set = new Set(ages);
    const todo = [...new Set(defs.filter((d) => d.kind === 'atlas' && isWorldSource(d.source)).map((d) => d.source))].filter((s) => {
      const a = worldSourceAge(s);
      return a !== null && set.has(a) && (want?.(s) ?? true);
    });
    await Promise.all(todo.map((s) => this.ensure(s)));
  }
}

/** Frame index at time t (ms) of a clip with per-frame durations. */
export function frameIndex(durations: readonly number[], t: number, loop: boolean): number {
  const total = durations.reduce((a, b) => a + b, 0);
  if (durations.length === 0 || total <= 0) return 0;
  let at = loop ? ((t % total) + total) % total : Math.min(t, total - 1e-6);
  for (let i = 0; i < durations.length; i++) {
    at -= durations[i] ?? 0;
    if (at < 0) return i;
  }
  return durations.length - 1;
}

/** Per-step durations of an animation (the sheet's `durationsMs`, or an even split). */
export function clipDurations(sheet: WorldSheet, clip: string, fallbackMs = 100): number[] {
  const frames = sheet.animations[clip]?.length ?? 0;
  const d = sheet.meta.clips[clip]?.durationsMs;
  if (d && d.length === frames) return [...d];
  return Array.from({ length: frames }, () => fallbackMs);
}

/** Swaps a sprite's texture and pins it at the frame's anchor (the feet, set by the sheet). */
export function setFrame(s: { texture: Texture; anchor: { set(x: number, y: number): void } }, tex: Texture | undefined): void {
  const t = tex ?? Texture.EMPTY;
  if (s.texture === t) return;
  s.texture = t;
  const a = t.defaultAnchor;
  if (a) s.anchor.set(a.x, a.y);
}
