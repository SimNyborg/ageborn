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
 * A long list (the Collection's 272 cards) asks for what is near the screen, not for every tile's full size at once
 * (IntersectionObserver margins on the list's scroller). Every tile asks for a small preview
 * ({@link PORTRAIT_PREVIEW_PX}, about thirty times cheaper to draw and to hold than a full size) as it mounts, the tiles
 * within {@link PORTRAIT_NEAR_MARGIN} of the view first, so within about a second of opening every tile has its preview
 * (272 x 48² px, about 2.5 MB) and a fling or a jump meets previews, never a bare tile (REVIEW's R3 check). Within
 * {@link PORTRAIT_SHOW_MARGIN} a tile asks for its full size, which replaces the preview as it lands, unless the list is
 * being flung ({@link PORTRAIT_FLING_PX_S}). Both go through a per-frame budget ({@link PORTRAIT_FRAME_BUDGET}).
 */
export const PORTRAIT_NEAR_MARGIN = '200%';
/** The margin within which a list's tile asks for its full-size portrait (half a view ahead on every side). */
export const PORTRAIT_SHOW_MARGIN = '50%';
/** The size of a list tile's preview portrait (px): enough to show the card's colours and shape for a moment. */
export const PORTRAIT_PREVIEW_PX = 48;

/**
 * A list's portrait starts are spread over frames: each frame starts at most {@link PORTRAIT_FRAME_BUDGET} full sizes
 * and {@link PORTRAIT_FRAME_PREVIEWS} previews, and only for tiles still in their zone when their turn comes, so a
 * fling never stalls on drawing and encoding portraits (a 3x phone's full-size portrait takes several milliseconds,
 * a preview about one). The Collection's 272 previews are in within about a second of opening.
 */
export const PORTRAIT_FRAME_BUDGET = 2;
/** Previews started per frame, besides the full sizes. */
export const PORTRAIT_FRAME_PREVIEWS = 12;
/**
 * While a list moves faster than this (CSS px a second, smoothed over its scroll events), no tile starts its full size:
 * a fling passes over previews, and the tiles where it comes to rest load at once.
 */
export const PORTRAIT_FLING_PX_S = 2000;

type JobResult = 'done' | 'skip' | 'defer';
interface Job {
  run: () => JobResult;
}
/** Full sizes (the tiles about to show), previews near the view, and every other preview, in that order each frame. */
const fullJobs: Job[] = [];
const nearPreviews: Job[] = [];
const previewJobs: Job[] = [];
let framePump = false;

function nextFrame(view: Window, cb: () => void): void {
  if (typeof view.requestAnimationFrame === 'function') view.requestAnimationFrame(() => cb());
  else setTimeout(cb, 16);
}

function pumpFrame(view: Window): void {
  framePump = false;
  // full sizes first; a flung list holds them all (the first one defers)
  let fulls = 0;
  while (fullJobs.length > 0 && fulls < PORTRAIT_FRAME_BUDGET) {
    const r = fullJobs[0]!.run();
    if (r === 'defer') break;
    fullJobs.shift();
    if (r === 'done') fulls += 1;
  }
  // previews near the view, then the rest of the list
  let previews = 0;
  for (const q of [nearPreviews, previewJobs]) {
    while (q.length > 0 && previews < PORTRAIT_FRAME_PREVIEWS) {
      if (q.shift()!.run() === 'done') previews += 1;
    }
  }
  if (fullJobs.length + nearPreviews.length + previewJobs.length > 0) schedule(view);
}

function schedule(view: Window): void {
  if (framePump) return;
  framePump = true;
  nextFrame(view, () => pumpFrame(view));
}

function queueJob(view: Window, q: Job[], job: Job): void {
  q.push(job);
  schedule(view);
}

/** A list scroller's speed, smoothed over its scroll events (CSS px a second); 0 once it has rested 120 ms. */
const speeds = new WeakMap<object, { top: number; t: number; v: number; n: number }>();
const tracked = new WeakSet<object>();

/** Notes a list's scroll position at time `t` (ms), for {@link listSpeed}. The list's scroll listener calls it. */
export function noteListScroll(target: object, top: number, t: number): void {
  const s = speeds.get(target);
  if (!s) {
    speeds.set(target, { top, t, v: 0, n: 0 });
    return;
  }
  const dt = t - s.t;
  if (dt > 0) {
    const v = (Math.abs(top - s.top) / dt) * 1000;
    s.v = s.n === 0 || t - s.t > 120 ? v : s.v * 0.4 + v * 0.6;
    s.n += 1;
    s.t = t;
  }
  s.top = top;
}

/** How fast a list moves at `now` (CSS px a second): 0 once it has not scrolled for 120 ms. */
export function listSpeed(target: object, now: number): number {
  const s = speeds.get(target);
  return !s || now - s.t > 120 ? 0 : s.v;
}

function nowOf(view: Window): number {
  const p = (view as Window & { performance?: { now(): number } }).performance;
  return p && typeof p.now === 'function' ? p.now() : Date.now();
}

/** Starts watching a list's scroller (once per scroller) and returns what its speed is kept under. */
function trackList(view: Window, root: HTMLElement | null): object {
  const target: object = root ?? view;
  if (!tracked.has(target)) {
    tracked.add(target);
    const read = (): void => noteListScroll(target, root ? root.scrollTop : view.scrollY, nowOf(view));
    read();
    (target as EventTarget).addEventListener?.('scroll', read, { passive: true });
  }
  return target;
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
 * long list's tile), it reports the preview size on its turn (near the view first), then from
 * {@link PORTRAIT_SHOW_MARGIN} on its measured size (once near, it stays so), each on its turn in the per-frame budget
 * ({@link PORTRAIT_FRAME_BUDGET}) and the full size never while the list is flung ({@link PORTRAIT_FLING_PX_S}). Where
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
    const list = trackList(view, root);
    let stop: (() => void) | null = null;
    let previewed = false;
    let inShow = false;
    let fullQueued = false;
    let dead = false;
    const preview: Job = {
      run: () => {
        if (dead || previewed || stop) return 'skip';
        previewed = true;
        set(PORTRAIT_PREVIEW_PX);
        return 'done';
      },
    };
    // about to show: the full size, measured from then on, if the tile is still about to show and the list is not
    // being flung when its turn comes
    const full: Job = {
      run: () => {
        if (dead || stop || !inShow) {
          fullQueued = false;
          return 'skip';
        }
        if (listSpeed(list, nowOf(view)) > PORTRAIT_FLING_PX_S) return 'defer';
        fullQueued = false;
        far.disconnect();
        show.disconnect();
        stop = watchPortraitBox(el, fallback, fit, set);
        return 'done';
      },
    };
    const last = (entries: readonly { isIntersecting: boolean }[]): boolean => entries[entries.length - 1]?.isIntersecting ?? false;
    // every tile's preview as it mounts, in list order; the tiles near the view jump the line
    queueJob(view, previewJobs, preview);
    const far = new view.IntersectionObserver(
      (entries) => {
        if (last(entries) && !previewed && !stop) queueJob(view, nearPreviews, preview);
      },
      { root, rootMargin: PORTRAIT_NEAR_MARGIN },
    );
    const show = new view.IntersectionObserver(
      (entries) => {
        inShow = last(entries);
        if (!inShow || stop || fullQueued) return;
        fullQueued = true;
        queueJob(view, fullJobs, full);
      },
      { root, rootMargin: PORTRAIT_SHOW_MARGIN },
    );
    far.observe(el);
    show.observe(el);
    return () => {
      dead = true;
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
