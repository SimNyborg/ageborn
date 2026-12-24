/**
 * Card portraits at the size they are shown. The art provider draws a portrait at the pixel size it is asked for
 * (`ArtProvider.portrait`, DESIGN B5 Portraits), and each place used to ask for one fixed size: the battle tray 72 px,
 * shown on 130-145 device pixels of a 2x phone, so every card in the tray was upscaled about 2x and soft (FACES,
 * 2026-12-24), while a 1x screen got pictures two or three times larger than it could show.
 *
 * A portrait is now asked for at the size its box shows it (CSS px; the larger side for `object-fit: cover`, the
 * smaller for `contain`) times the device pixel ratio, rounded up to a step so boxes of near sizes share one picture
 * and one cache entry, and capped. Nothing here knows about the art: a still of any resolution or framing is drawn
 * at that size.
 */
import { useCallback, useEffect, useRef, useState } from 'preact/hooks';

/** Portraits are asked for in steps of this many pixels, so near sizes share one picture. */
export const PORTRAIT_PX_STEP = 16;

/**
 * The largest portrait asked for (px). The largest box is the card detail's figure, 197 CSS px on a phone and 320 on
 * a 1280 x 720 desktop: 512 covers it on a 2x phone and keeps one portrait at 1 MB decoded.
 */
export const PORTRAIT_PX_MAX = 512;

/** The highest device pixel ratio honoured (phones go up to 3; a few report 3.5 or 4). */
export const PORTRAIT_DPR_MAX = 3;

/** A box that grows waits this long for its size to settle before a larger portrait is asked for (ms). */
export const PORTRAIT_SETTLE_MS = 200;

/** How the square portrait fills its box: `cover` (the cards) or `contain` (the card detail's figure). */
export type PortraitFit = 'cover' | 'contain';

/**
 * A long list (the Collection's 272 cards) asks for what is near the screen, not for every tile at once, in two steps
 * (IntersectionObserver margins on the list's scroller). Within {@link PORTRAIT_NEAR_MARGIN} of the view a tile asks for
 * a small preview ({@link PORTRAIT_PREVIEW_PX}, about thirty times cheaper to draw and to hold) at once, and every
 * other tile in idle time, so a fling never meets a tile without its art; within {@link PORTRAIT_SHOW_MARGIN} a tile
 * asks for its full size, which replaces the preview as it lands.
 */
export const PORTRAIT_NEAR_MARGIN = '200%';
/** The margin within which a list's tile asks for its full-size portrait (half a view ahead on every side). */
export const PORTRAIT_SHOW_MARGIN = '50%';
/** The size of a list tile's preview portrait (px): enough to show the card's colours and shape for a moment. */
export const PORTRAIT_PREVIEW_PX = 48;

/**
 * List tiles far from the view wait here for their preview, which is drawn in idle time once the screen has settled
 * (two at a time, in the order the tiles mounted), so after a few seconds no tile of the list is without its art, however
 * far a player scrolls or jumps; only tiles near the view hold a full-size portrait.
 */
const idlePreviews = new Set<() => void>();
let idlePump: ReturnType<typeof setTimeout> | null = null;
/** Idle previews started per idle period. */
export const PORTRAIT_IDLE_BATCH = 2;

function pumpIdlePreviews(view: Window): void {
  if (idlePump !== null || idlePreviews.size === 0) return;
  const run = (): void => {
    idlePump = null;
    let n = 0;
    for (const start of idlePreviews) {
      idlePreviews.delete(start);
      start();
      if (++n >= PORTRAIT_IDLE_BATCH) break;
    }
    pumpIdlePreviews(view);
  };
  // Safari has no requestIdleCallback: a short timer stands in for it
  const idle = (view as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number }).requestIdleCallback;
  idlePump = setTimeout(() => (idle ? idle.call(view, run, { timeout: 1000 }) : run()), 60);
}

/** The nearest ancestor that scrolls (overflow auto, scroll or overlay on either axis), or null for the page itself. */
export function scrollParent(el: HTMLElement): HTMLElement | null {
  const view = el.ownerDocument?.defaultView;
  if (!view) return null;
  for (let p = el.parentElement; p && p !== el.ownerDocument.body && p !== el.ownerDocument.documentElement; p = p.parentElement) {
    const cs = view.getComputedStyle(p);
    if (/(auto|scroll|overlay)/.test(`${cs.overflowY} ${cs.overflowX}`)) return p;
  }
  return null;
}

/**
 * The pixel size to ask for: a `w` x `h` CSS px box showing a square portrait with `fit` on a `dpr` screen, rounded up
 * to {@link PORTRAIT_PX_STEP} and capped at {@link PORTRAIT_PX_MAX}; the ratio counts from 1 to
 * {@link PORTRAIT_DPR_MAX}. 0 for an empty box.
 */
export function portraitPx(w: number, h: number, dpr: number, fit: PortraitFit = 'cover'): number {
  const side = fit === 'cover' ? Math.max(w, h) : Math.min(w, h);
  if (!(side > 0)) return 0;
  const ratio = Math.min(PORTRAIT_DPR_MAX, Math.max(1, Number.isFinite(dpr) ? dpr : 1));
  return Math.min(PORTRAIT_PX_MAX, Math.ceil((side * ratio) / PORTRAIT_PX_STEP) * PORTRAIT_PX_STEP);
}

/**
 * Watches one box and reports the pixel size to ask for ({@link portraitPx}) through `set`: the box's layout size (a
 * transform such as a card's lift or pop does not count) on this screen. The first size counts at once (a box hidden
 * at first, when it shows); a box that grows later (a resize, a zoom, a move to a sharper screen) reports the larger
 * size once it has settled ({@link PORTRAIT_SETTLE_MS}); a box that shrinks keeps its sharper picture. With `near` (a
 * long list's tile), it reports nothing until the box comes within {@link PORTRAIT_NEAR_MARGIN} of its scroller's view,
 * then the preview size, then from {@link PORTRAIT_SHOW_MARGIN} on its measured size (once near, it stays so). Where
 * there is no layout to measure (the unit tests' DOM) it reports `fallback`. Returns the stop function.
 */
export function watchPortraitBox(el: HTMLElement, fallback: number, fit: PortraitFit, set: (px: number) => void, near = false): () => void {
  const view = el.ownerDocument?.defaultView;
  if (!view || typeof view.ResizeObserver === 'undefined') {
    set(fallback);
    return () => undefined;
  }
  if (near && typeof view.IntersectionObserver !== 'undefined') {
    const root = scrollParent(el);
    let stop: (() => void) | null = null;
    let previewed = false;
    const preview = (): void => {
      if (previewed || stop) return;
      previewed = true;
      idlePreviews.delete(preview);
      far.disconnect();
      set(PORTRAIT_PREVIEW_PX);
    };
    // near: the preview at once (unless the full size came first); far: in idle time
    const far = new view.IntersectionObserver((entries) => (entries.some((e) => e.isIntersecting) ? preview() : undefined), { root, rootMargin: PORTRAIT_NEAR_MARGIN });
    idlePreviews.add(preview);
    pumpIdlePreviews(view);
    // about to show: the full size, measured from then on
    const show = new view.IntersectionObserver(
      (entries) => {
        if (stop || !entries.some((e) => e.isIntersecting)) return;
        show.disconnect();
        far.disconnect();
        stop = watchPortraitBox(el, fallback, fit, set);
      },
      { root, rootMargin: PORTRAIT_SHOW_MARGIN },
    );
    far.observe(el);
    show.observe(el);
    return () => {
      idlePreviews.delete(preview);
      far.disconnect();
      show.disconnect();
      stop?.();
    };
  }
  let shown = 0;
  let timer: ReturnType<typeof setTimeout> | null = null;
  const apply = (): void => {
    const next = portraitPx(el.clientWidth, el.clientHeight, view.devicePixelRatio, fit);
    if (next <= shown) return;
    shown = next;
    set(next);
  };
  const later = (): void => {
    if (timer !== null) clearTimeout(timer);
    timer = setTimeout(() => {
      timer = null;
      apply();
    }, PORTRAIT_SETTLE_MS);
  };
  apply();
  const ro = new view.ResizeObserver(() => (shown === 0 ? apply() : later()));
  ro.observe(el);
  view.addEventListener('resize', later);
  return () => {
    ro.disconnect();
    view.removeEventListener('resize', later);
    if (timer !== null) clearTimeout(timer);
  };
}

/**
 * The pixel size to ask a portrait for, and the ref to put on the box that shows it ({@link watchPortraitBox}). 0
 * while no box is there or measured, so nothing is asked for yet; the portrait hooks show the same picture at another
 * size meanwhile, if one has loaded. A callback ref, so a box that appears later (a tray slot that gets its card)
 * is measured when it does. `near`: only once the box is near its scroller's view (the card tiles of long lists).
 */
export function usePortraitPx(fallback: number, fit: PortraitFit = 'cover', near = false): [number, (el: HTMLElement | null) => void] {
  const [px, setPx] = useState(0);
  const watched = useRef<{ el: HTMLElement; stop: () => void } | null>(null);
  const ref = useCallback(
    (el: HTMLElement | null) => {
      if (watched.current?.el === el) return;
      watched.current?.stop();
      watched.current = el ? { el, stop: watchPortraitBox(el, fallback, fit, setPx, near) } : null;
    },
    [fallback, fit, near],
  );
  useEffect(
    () => () => {
      watched.current?.stop();
      watched.current = null;
    },
    [],
  );
  return [px, ref];
}
