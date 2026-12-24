/**
 * A long list's 48 px previews from the preview sheets (POLISH's request, docs/requests/polish-portrait-still-decode.md,
 * option 2): every card's base and grey team stills packed at 48 px into two sheets
 * (`art/blender/pack_portrait_previews.py`, `portraitPreviews.gen.ts`). A preview drawn from the card's own 320 px
 * stills decoded both on the page's thread: about 320 decodes for the Collection, which held its last preview to about
 * 1.5 s after the list mounted at desktop speed and much longer on a slow phone. From the sheets, all the previews take
 * two decodes, done off the main thread where the browser can (`createImageBitmap`), and small draws.
 *
 * The sheets load at the first preview and are let go after {@link SHEET_IDLE_MS} without one (5.5 MB decoded). A card
 * without a cell (a puppet, a turret, a power) draws its portrait as before.
 */
import { imageLedger, type LedgerImage } from '../textureMemory';
import { PORTRAIT_PREVIEW_SHEET, type PortraitPreviewSheet } from '../portraitPreviews.gen';
import { composeStillPortrait, type StillPortraitOptions } from './atlasPortrait';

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
    const { cell: side, pad, cols } = sheets.sheet;
    const stride = side + 2 * pad;
    const sx = (cell % cols) * stride + pad;
    const sy = Math.floor(cell / cols) * stride + pad;
    const { base, team } = open.sheets;
    return composeStillPortrait(
      o,
      (ctx, x, y, w) => ctx.drawImage(base, sx, sy, side, side, x, y, w, w),
      (ctx, x, y, w) => ctx.drawImage(team, sx, sy, side, side, x, y, w, w),
    );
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
