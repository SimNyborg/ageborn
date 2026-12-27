/**
 * The canvases a portrait draws on. A portrait draws and encodes in one go (`toDataURL`), so it never needs a canvas of
 * its own: every portrait draws on the page's scratch canvases, a pair (the drawn picture and a team layer) per size,
 * the {@link SCRATCH_SIZES_KEPT} sizes used last kept.
 *
 * - **No canvas per portrait** (album-crash, 2026-12-27). A full size used to get a fresh pair, left to the garbage
 *   collector: one pass over the Card Album's age chips made about 420 canvases at 1280 x 720. Reusing a pair per size
 *   draws the same pixels (every album portrait's data URL is byte-identical before and after, in both engines) with
 *   eight live canvases instead. It did not change CI WebKit's album memory, and it is not the album crash's cause:
 *   that hunt found only faults of CI's WPE WebKit build (`docs/reports/cloud-album-crash.md`). It stays as hygiene.
 * - **A CPU-backed context** (`willReadFrequently`, as the menus' sprite strips, `spriteStripDraw.ts` `CPU_2D`): a
 *   portrait is a few blits and one PNG encode, which reads every pixel back; on a GPU canvas that is a readback per
 *   portrait and GPU resources that live until the canvas is collected.
 *
 * The scratch pair of a size is the caller's until it returns: draw and encode without awaiting in between.
 */

/** How many portrait sizes keep their scratch pair (a list uses two: its previews and its full size). */
export const SCRATCH_SIZES_KEPT = 4;

/** The 2D context a portrait draws with: CPU-backed, since each portrait ends in a full readback (its PNG encode). */
export const PORTRAIT_2D: CanvasRenderingContext2DSettings = { willReadFrequently: true };

export interface PortraitCanvas {
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
}

interface Scratch extends PortraitCanvas {
  /** The document it was made in (a test's stub document gets its own). */
  doc: Document;
}

/** The scratch canvases by size and role, the most recently used size last. */
const scratches = new Map<number, Partial<Record<'main' | 'team', Scratch>>>();

/** Lets a scratch canvas's pixels go now rather than when it is collected. */
function release(s: Scratch | undefined): void {
  if (s) s.canvas.width = s.canvas.height = 0;
}

/**
 * A blank canvas of `size` px for one portrait, or null without a 2D context. Setting a scratch canvas's size, even to
 * the same value, clears its bitmap and resets the whole context (transform, clip, styles, compositing) as on a fresh
 * canvas, and both engines keep the buffer when the size is unchanged. The canvas is the caller's until it returns:
 * draw and encode without awaiting in between.
 */
export function portraitCanvas(role: 'main' | 'team', size: number): PortraitCanvas | null {
  let pair = scratches.get(size);
  if (pair) {
    // most recently used last
    scratches.delete(size);
    scratches.set(size, pair);
  } else {
    pair = {};
    scratches.set(size, pair);
    while (scratches.size > SCRATCH_SIZES_KEPT) {
      const [oldest, gone] = scratches.entries().next().value as [number, Partial<Record<'main' | 'team', Scratch>>];
      scratches.delete(oldest);
      release(gone.main);
      release(gone.team);
    }
  }
  const s = pair[role];
  if (s && s.doc === document) {
    s.canvas.width = size;
    s.canvas.height = size;
    return s;
  }
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d', PORTRAIT_2D);
  if (!ctx) return null;
  pair[role] = { canvas, ctx, doc: document };
  return { canvas, ctx };
}

/** Lets the scratch canvases go (the page is going away: the provider's `releaseAll`). */
export function forgetPortraitCanvases(): void {
  for (const pair of scratches.values()) {
    release(pair.main);
    release(pair.team);
  }
  scratches.clear();
}
