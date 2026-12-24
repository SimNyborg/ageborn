/**
 * Card portraits for units drawn with 3D sprite sheets (art director review fix 10): a still rendered
 * by the Blender pipeline as a base image plus a grey team layer, composited here on the same age plate
 * and foil frame as the procedural portraits, with the team layer tinted in the side's colour. A card's
 * still is a 320 px head-and-shoulders RGBA WebP since Q5 (audit T-R1, 2026-12:
 * `art/blender/render_portraits.py`); a fort's is a PNG. `null` when the still is missing (the caller then
 * draws the procedural portrait).
 */
import type { AgeId, Foil } from '@/contracts/ids';
import { drawPortraitPlate, foilFrame } from '../portraits';
import { drawCloth2d, PORTRAIT_DRESS } from '../fortViews/fortDress';
import { imageLedger } from '../textureMemory';
import { skinSheetOf, skinStillBase } from '../skinSheets';

/**
 * Units whose sheet is installed but whose card still is not rendered yet (`art/blender/render_portraits.py`).
 * They keep the procedural portrait, so the game never requests a missing file.
 * `src/visuals/test/unitSheets.test.ts` fails once a still appears, so this list shrinks with the art.
 */
export const UNITS_WITHOUT_STILLS: ReadonlySet<string> = new Set<string>();

/**
 * `art/units/<age>/<slug>.json` → `art/portraits/<slug>` (no extension), or null for other sources. A troop skin's
 * sheet (`<slug>@<skinId>.json`, queue item 46) → `art/portraits/<slug>@<skinId>` when both its stills are installed,
 * else null (the skin's card then keeps its puppet portrait).
 */
export function portraitStillBase(source: string): string | null {
  // forts (A16.14.8): `art/forts/<age>/<slug>.json` → `art/forts/<age>/<slug>.portrait`
  const f = /^(.*art\/forts\/[a-z]+\/[a-z0-9_]+)\.json$/.exec(source);
  if (f?.[1]) return `${f[1]}.portrait`;
  if (skinSheetOf(source)) return skinStillBase(source);
  const m = /art\/units\/[a-z]+\/([a-z0-9_]+)\.json$/.exec(source);
  const slug = m?.[1];
  return slug !== undefined && !UNITS_WITHOUT_STILLS.has(slug) ? `art/portraits/${slug}` : null;
}

/**
 * Decoded stills kept for the next portrait (least recently used first out). The finished portraits are
 * cached as data URLs by the provider, so a still is only needed while one is drawn; the cache used to keep
 * every still for the session (2026-10-18: 64 stills, 17 MB, through a war; every card's two, 87 MB, after
 * the collection). An evicted still loads again from the HTTP cache when another portrait needs it.
 */
export const PORTRAIT_STILLS_KEPT = 24;

/**
 * Loads by URL and keeps at most `max` results, the least recently used going first; `kept` and `dropped`
 * follow what it holds (the memory ledger). A load evicted before it finished still resolves for its callers
 * but is not kept; a failed load is forgotten, so a later call tries again.
 */
export class LruLoads<T> {
  private readonly items = new Map<string, Promise<T>>();
  constructor(
    private readonly max: number,
    private readonly load: (url: string) => Promise<T>,
    private readonly hooks: { kept?(url: string, value: T): void; dropped?(url: string): void } = {},
  ) {}

  get(url: string): Promise<T> {
    const hit = this.items.get(url);
    if (hit) {
      // most recently used last
      this.items.delete(url);
      this.items.set(url, hit);
      return hit;
    }
    const mine: Promise<T> = this.load(url).then((v) => {
      if (this.items.get(url) === mine) this.hooks.kept?.(url, v);
      return v;
    });
    mine.catch(() => {
      if (this.items.get(url) === mine) this.items.delete(url);
    });
    this.items.set(url, mine);
    while (this.items.size > this.max) {
      const oldest = this.items.keys().next().value as string;
      this.items.delete(oldest);
      this.hooks.dropped?.(oldest);
    }
    return mine;
  }

  has(url: string): boolean {
    return this.items.has(url);
  }

  /** Forgets everything it holds (loads in flight still resolve for their callers). */
  clear(): void {
    for (const url of [...this.items.keys()]) {
      this.items.delete(url);
      this.hooks.dropped?.(url);
    }
  }

  get size(): number {
    return this.items.size;
  }
}

/**
 * A still's two files from its base url (`portraitStillBase`): `<url>.webp` and `<url>_team.webp` for a card
 * (`art/portraits/`), `<url>.png` and `<url>_team.png` for a fort (`art/forts/<age>/<slug>.portrait`).
 */
export function stillFiles(url: string): readonly [base: string, team: string] {
  const ext = /(?:^|\/)art\/portraits\//.test(url) ? 'webp' : 'png';
  return [`${url}.${ext}`, `${url}_team.${ext}`];
}

/** The decoded portrait stills this cache holds (the memory hook, `textureMemory.ts`). */
const ledger = imageLedger('portraitStills');

const stills = new LruLoads<HTMLImageElement>(
  PORTRAIT_STILLS_KEPT,
  (url) =>
    new Promise((resolve, reject) => {
      const im = new Image();
      // a card's still is what the HUD and the menus show next: asked for as the fetches beside it are, not behind
      // them (an image goes out at low priority; on a slow link a battle's cards waited behind its decks' unit sheets)
      im.fetchPriority = 'high';
      im.onload = () => resolve(im);
      im.onerror = () => reject(new Error(`portrait still "${url}" failed`));
      im.src = url;
    }),
  { kept: (url, im) => ledger.set(url, im), dropped: (url) => ledger.delete(url) },
);

function loadImage(url: string): Promise<HTMLImageElement> {
  return stills.get(url);
}

/**
 * Loads a card's two stills ({@link stillFiles}, as `renderStillPortrait` asks for them) into the cache ahead of its
 * portrait (VS's warm-up of the battle's cards, W4 review job 3 nit 4); settles once both have loaded or failed.
 */
export function warmStillPortrait(url: string): Promise<void> {
  if (typeof Image === 'undefined') return Promise.resolve();
  const [base, team] = stillFiles(url);
  return Promise.allSettled([loadImage(base), loadImage(team)]).then(() => undefined);
}

/** Lets go of every cached still and the scratch canvases (the page is going away: the provider's `releaseAll`). */
export function forgetPortraitStills(): void {
  stills.clear();
  for (const role of ['main', 'team'] as const) {
    const sc = scratches[role];
    if (sc) sc.canvas.width = sc.canvas.height = 0;
    delete scratches[role];
  }
}

const css = (c: number): string => `#${c.toString(16).padStart(6, '0')}`;

export interface StillPortraitOptions {
  /** URL of the still without extension (its two files: {@link stillFiles}). */
  url: string;
  age: AgeId | null;
  size: number;
  foil: Foil;
  teamColor: number;
  plate: boolean;
}

/** The fort slug of a still url (`.../forts/stone/palisade.portrait` → `palisade`), or null. */
function stillSlug(url: string): string | null {
  return /\/([a-z0-9_]+)\.portrait$/.exec(url)?.[1] ?? null;
}

export async function renderStillPortrait(o: StillPortraitOptions): Promise<string | null> {
  if (typeof document === 'undefined') return null;
  let base: HTMLImageElement;
  let team: HTMLImageElement | null;
  try {
    // both stills are asked for at once: on a slow link the team layer used to wait for the base still's
    // whole download first (Track RUNTIME's opening runs: cards drawn at 10-11 s instead of about 7)
    const [baseUrl, teamUrl] = stillFiles(o.url);
    const teamLoad = loadImage(teamUrl).catch(() => null);
    base = await loadImage(baseUrl);
    team = await teamLoad;
  } catch {
    return null;
  }
  return composeStillPortrait(
    o,
    (ctx, x, y, w) => ctx.drawImage(base, x, y, w, w),
    team ? (ctx, x, y, w) => ctx.drawImage(team, x, y, w, w) : null,
  );
}

/** Draws one layer of a still (its base or its grey team layer) into the square at (x, y) of side w. */
export type StillLayer = (ctx: CanvasRenderingContext2D, x: number, y: number, w: number) => void;

/** Up to this size (px) a still portrait draws on the page's two scratch canvases (a long list's 48 px previews). */
export const SCRATCH_PORTRAIT_PX = 64;

interface Scratch {
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
}

const scratches: Partial<Record<'main' | 'team', Scratch>> = {};

/**
 * A blank canvas of `size` px for one portrait: a fresh one above {@link SCRATCH_PORTRAIT_PX}, else the page's scratch
 * canvas of that role. A list's hundreds of previews each made two canvases and contexts (a quarter of the page's
 * JavaScript while a slow phone scrolled the Collection); a portrait draws and encodes in one go, so one pair serves
 * them all. Setting the size, even to the same value, clears the bitmap and resets the whole context (transform, clip,
 * styles, compositing) as on a fresh canvas, and both engines keep the buffer when the size is unchanged.
 */
function portraitCanvas(role: 'main' | 'team', size: number): Scratch | null {
  let s = size > SCRATCH_PORTRAIT_PX ? undefined : scratches[role];
  if (!s) {
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;
    s = { canvas, ctx };
    if (size <= SCRATCH_PORTRAIT_PX) scratches[role] = s;
    return s;
  }
  s.canvas.width = size;
  s.canvas.height = size;
  return s;
}

/**
 * A still portrait from its two layers (the stills, or a preview sheet's cells: `portraitPreview.ts`): the age plate,
 * the grey team layer tinted with the side's colour, the base, a fort's cloth and the foil frame, as a PNG data URL.
 */
export function composeStillPortrait(o: StillPortraitOptions, base: StillLayer, team: StillLayer | null): string | null {
  const { size } = o;
  const dress = PORTRAIT_DRESS[stillSlug(o.url) ?? ''] ?? null;
  const main = portraitCanvas('main', size);
  if (!main) return null;
  const { canvas: c, ctx } = main;
  if (o.plate) drawPortraitPlate(ctx, o.age, size);
  const inner = size * (o.foil === 'none' ? 0.92 : 0.8);
  const off = (size - inner) / 2;
  if (team) {
    // grey team layer x team colour (multiply), clipped back to the layer's own alpha
    const layer = portraitCanvas('team', size);
    const t = layer?.canvas;
    const tc = layer?.ctx;
    if (t && tc) {
      tc.imageSmoothingQuality = 'high';
      team(tc, off, off, inner);
      tc.globalCompositeOperation = 'multiply';
      tc.fillStyle = css(dress ? dress.underlay : o.teamColor);
      tc.fillRect(0, 0, size, size);
      tc.globalCompositeOperation = 'destination-in';
      team(tc, off, off, inner);
      ctx.drawImage(t, 0, 0);
    }
  }
  ctx.imageSmoothingQuality = 'high';
  base(ctx, off, off, inner);
  // a fort whose team layer reads as a blob wears its team cloth on the card too (fortDress.ts)
  if (dress) drawCloth2d(ctx, off + dress.banner.x * inner, off + dress.banner.y * inner, dress.banner.w * inner, dress.banner.h * inner, o.teamColor);
  foilFrame(ctx, o.foil, size);
  return c.toDataURL('image/png');
}
