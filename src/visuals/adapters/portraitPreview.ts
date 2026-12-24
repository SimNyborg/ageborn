/**
 * A long list's 48 px previews from the preview sheets (POLISH's request, docs/requests/polish-portrait-still-decode.md,
 * option 2): every card's base and grey team stills packed at 48 px into two sheets
 * (`art/blender/pack_portrait_previews.py`, `portraitPreviews.gen.ts`). A preview drawn from the card's own 320 px
 * stills decoded both on the page's thread: about 320 decodes for the Collection, which held its last preview to about
 * 1.5 s after the list mounted at desktop speed and much longer on a slow phone. From the sheets, all the previews take
 * two decodes, done off the main thread where the browser can (`createImageBitmap`), and small draws.
 *
 * A turret card's preview comes from the cells of its drawn frames (the mount, the head at rest): drawn from its world
 * sheet, each preview decoded the whole sheet on the page's thread (`worldPortrait.ts`), 48 of them in the Collection.
 *
 * The sheets load at the first preview and are let go after {@link SHEET_IDLE_MS} without one (7.6 MB decoded). A card
 * without a cell (a power's vignette, a puppet) draws its portrait as before.
 */
import type { AgeId, Foil } from '@/contracts/ids';
import { portraitCanvas } from '../portraitCanvas';
import { drawPortraitPlate, foilFrame } from '../portraits';
import { imageLedger, type LedgerImage } from '../textureMemory';
import { PORTRAIT_PREVIEW_SHEET, type PortraitPreviewSheet } from '../portraitPreviews.gen';
import { composeStillPortrait, type StillLayer, type StillPortraitOptions } from './atlasPortrait';

/** The sheets are let go this long after the last preview drawn from them (ms): a list's previews come in a burst. */
export const SHEET_IDLE_MS = 20_000;

/** The two sheets, decoded. */
interface Sheets {
  base: LedgerImage;
  team: LedgerImage;
}

/** Loads one sheet decoded off the main thread where the browser can, else as an image element. */
async function loadSheet(url: string): Promise<LedgerImage> {
  const g = globalThis as { fetch?: typeof fetch; createImageBitmap?: typeof createImageBitmap };
  if (typeof g.fetch === 'function' && typeof g.createImageBitmap === 'function') {
    const res = await g.fetch(url);
    if (!res.ok) throw new Error(`preview sheet "${url}" failed: ${res.status}`);
    const blob = await res.blob();
    try {
      return await g.createImageBitmap(blob);
    } catch {
      // a browser that cannot decode it to a bitmap: the image element below (from the HTTP cache now)
    }
  }
  return new Promise((resolve, reject) => {
    const im = new Image();
    im.onload = () => resolve(im);
    im.onerror = () => reject(new Error(`preview sheet "${url}" failed`));
    im.src = url;
  });
}

/** The decoded sheets this page holds (the memory hook, `textureMemory.ts`). */
const ledger = imageLedger('previewSheets');

/** The page's preview sheets: loaded at the first preview, let go when idle. */
export class PreviewSheets {
  private loading: Promise<Sheets | null> | null = null;
  private idle: ReturnType<typeof setTimeout> | null = null;
  /** Previews drawing from the sheets now: the sheets stay while any does. */
  private users = 0;

  constructor(
    readonly sheet: PortraitPreviewSheet,
    private readonly urlOf: (path: string) => string,
    private readonly idleMs = SHEET_IDLE_MS,
  ) {}

  /** The cell of a still (its base path, `portraitStillBase`), or undefined when it has none. */
  cellOf(still: string): number | undefined {
    return this.sheet.cells[still]?.[0];
  }

  /**
   * The cells of a turret card's drawn frames back to front (its world sheet, the card's source) and where their union
   * ends in a cell (a fraction of its side), or undefined.
   */
  worldCellsOf(source: string): { cells: readonly number[]; bottom: number } | undefined {
    const e = this.sheet.world[source];
    return e ? { cells: e[0], bottom: e[2] } : undefined;
  }

  /** Draws `cell` of one sheet into the square at (x, y) of side w. */
  layer(image: LedgerImage, cell: number): StillLayer {
    const { cell: side, pad, cols } = this.sheet;
    const stride = side + 2 * pad;
    const sx = (cell % cols) * stride + pad;
    const sy = Math.floor(cell / cols) * stride + pad;
    return (ctx, x, y, w) => ctx.drawImage(image, sx, sy, side, side, x, y, w, w);
  }

  /** The sheets for a draw (`done` when drawn), loading them first if need be; null when they cannot load. */
  async use(): Promise<{ sheets: Sheets; done(): void } | null> {
    if (this.idle) clearTimeout(this.idle);
    this.idle = null;
    this.users++;
    this.loading ??= this.load();
    const sheets = await this.loading;
    if (!sheets) {
      this.release();
      return null;
    }
    let open = true;
    return {
      sheets,
      done: () => {
        if (!open) return;
        open = false;
        this.release();
      },
    };
  }

  /** Lets the sheets go now (the page is going away), or when the last draw finishes. */
  forget(): void {
    if (this.idle) clearTimeout(this.idle);
    this.idle = null;
    const was = this.loading;
    this.loading = null;
    void was?.then((s) => this.close(s));
  }

  private async load(): Promise<Sheets | null> {
    try {
      const [base, team] = await Promise.all([loadSheet(this.urlOf(this.sheet.base)), loadSheet(this.urlOf(this.sheet.team))]);
      ledger.set(this.sheet.base, base);
      ledger.set(this.sheet.team, team);
      return { base, team };
    } catch {
      // a sheet that does not load: the previews draw from the stills, as before; the next preview tries again
      this.loading = null;
      return null;
    }
  }

  private release(): void {
    this.users--;
    if (this.users > 0 || !this.loading) return;
    if (this.idle) clearTimeout(this.idle);
    this.idle = setTimeout(() => {
      this.idle = null;
      if (this.users === 0) this.forget();
    }, this.idleMs);
  }

  private close(s: Sheets | null): void {
    if (!s) return;
    ledger.delete(this.sheet.base);
    ledger.delete(this.sheet.team);
    for (const im of [s.base, s.team]) if (typeof ImageBitmap !== 'undefined' && im instanceof ImageBitmap) im.close();
  }
}

/**
 * A still portrait drawn from the preview sheets' cell of `still` (its base path, `portraitStillBase`): null when the
 * still has no cell or the sheets did not load (the caller draws it from the stills).
 */
export async function renderPreviewPortrait(sheets: PreviewSheets, still: string, o: StillPortraitOptions): Promise<string | null> {
  if (typeof document === 'undefined') return null;
  const cell = sheets.cellOf(still);
  if (cell === undefined) return null;
  const open = await sheets.use();
  if (!open) return null;
  try {
    const { base, team } = open.sheets;
    return composeStillPortrait(o, sheets.layer(base, cell), sheets.layer(team, cell));
  } finally {
    open.done();
  }
}

/** A turret card's portrait options (`worldPortrait.ts` `WorldPortraitOptions`, its card on the age plate). */
export interface WorldPreviewOptions {
  age: AgeId | null;
  size: number;
  foil: Foil;
  teamColor: number;
  plate: boolean;
}

const css = (c: number): string => `#${c.toString(16).padStart(6, '0')}`;

/**
 * A turret card's portrait drawn from the preview sheets' cells of its frames (its world sheet, the card's source), as
 * `renderWorldPortrait` draws the card from the sheet: the age plate, each frame over its grey team layer tinted in the
 * side's colour, back to front, the frames' union fitted to the plate and set a touch low, and the foil frame; without
 * the plate (an unowned card's silhouette), the frames alone standing on the square's bottom edge. Null without cells
 * or when the sheets did not load (the caller draws it from the world sheet).
 */
export async function renderPreviewWorldPortrait(sheets: PreviewSheets, source: string, o: WorldPreviewOptions): Promise<string | null> {
  if (typeof document === 'undefined') return null;
  const entry = sheets.worldCellsOf(source);
  if (!entry || entry.cells.length === 0) return null;
  const open = await sheets.use();
  if (!open) return null;
  try {
    const { size } = o;
    const drawn = portraitCanvas('main', size);
    if (!drawn) return null;
    const { canvas, ctx } = drawn;
    if (o.plate) drawPortraitPlate(ctx, o.age, size);
    // each cell holds the frames' union fitted to its side and centred: the card's square for it (`renderWorldPortrait`)
    const inner = size * (o.plate ? (o.foil === 'none' ? 0.8 : 0.7) : 0.96);
    const x = (size - inner) / 2;
    const y = o.plate ? x + size * 0.04 : size * 0.98 - inner * entry.bottom;
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    for (const cell of entry.cells) {
      // the grey team layer x team colour (multiply), clipped back to the layer's own alpha, under the frame
      const team = sheets.layer(open.sheets.team, cell);
      const tint = portraitCanvas('team', size);
      if (tint) {
        const tc = tint.ctx;
        tc.imageSmoothingQuality = 'high';
        team(tc, x, y, inner);
        tc.globalCompositeOperation = 'multiply';
        tc.fillStyle = css(o.teamColor);
        tc.fillRect(0, 0, size, size);
        tc.globalCompositeOperation = 'destination-in';
        team(tc, x, y, inner);
        ctx.drawImage(tint.canvas, 0, 0);
      }
      sheets.layer(open.sheets.base, cell)(ctx, x, y, inner);
    }
    if (o.plate) foilFrame(ctx, o.foil, size);
    return canvas.toDataURL('image/png');
  } finally {
    open.done();
  }
}

/** The page's preview sheets, by the app's base URL (one per page). */
let pageSheets: PreviewSheets | null = null;

/** The page's preview sheets (`urlOf` maps a path under the app's base URL to its URL). */
export function previewSheets(urlOf: (path: string) => string): PreviewSheets {
  pageSheets ??= new PreviewSheets(PORTRAIT_PREVIEW_SHEET, urlOf);
  return pageSheets;
}

/** Lets the page's preview sheets go (the page is going away: the provider's `releaseAll`). */
export function forgetPreviewSheets(): void {
  pageSheets?.forget();
}
