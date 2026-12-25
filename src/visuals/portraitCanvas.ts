/**
 * The canvases a portrait draws on. A long list's hundreds of 48 px previews each made two canvases and contexts (about
 * a quarter of the page's JavaScript while a slow phone scrolled the Collection); a portrait draws and encodes in one
 * go, so portraits up to {@link SCRATCH_PORTRAIT_PX} share one pair of scratch canvases for the page (the drawn
 * picture and a team layer). A larger portrait gets fresh ones.
 */

/** Up to this size (px) a portrait draws on the page's scratch canvases. */
export const SCRATCH_PORTRAIT_PX = 64;

export interface PortraitCanvas {
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
}

interface Scratch extends PortraitCanvas {
  /** The document it was made in (a test's stub document gets its own). */
  doc: Document;
}

const scratches: Partial<Record<'main' | 'team', Scratch>> = {};

/**
 * A blank canvas of `size` px for one portrait, or null without a 2D context. Setting a scratch canvas's size, even to
 * the same value, clears its bitmap and resets the whole context (transform, clip, styles, compositing) as on a fresh
 * canvas, and both engines keep the buffer when the size is unchanged. The canvas is the caller's until it returns:
 * draw and encode without awaiting in between.
 */
export function portraitCanvas(role: 'main' | 'team', size: number): PortraitCanvas | null {
  const shared = size <= SCRATCH_PORTRAIT_PX;
  const s = shared ? scratches[role] : undefined;
  if (s && s.doc === document) {
    s.canvas.width = size;
    s.canvas.height = size;
    return s;
  }
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  if (shared) scratches[role] = { canvas, ctx, doc: document };
  return { canvas, ctx };
}

/** Lets the scratch canvases go (the page is going away: the provider's `releaseAll`). */
export function forgetPortraitCanvases(): void {
  for (const role of ['main', 'team'] as const) {
    const s = scratches[role];
    if (s) s.canvas.width = s.canvas.height = 0;
    delete scratches[role];
  }
}
