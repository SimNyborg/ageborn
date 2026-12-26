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
 * ({@link PORTRAIT_PREVIEW_PX}: about twenty times smaller to hold than a full size, though nearly as costly to draw,
 * as both decode the card's stills) as it mounts, the tiles within {@link PORTRAIT_NEAR_MARGIN} of the view first, so a
 * fling or a jump meets previews rather than bare tiles (REVIEW's R3 check). Every tile has its preview (272 x 48² px,
 * about 2.5 MB) about 2 s after the list mounts at desktop speed; the stills' decoding on the main thread bounds that.
 * Within {@link PORTRAIT_SHOW_MARGIN} a tile asks for its full size, which replaces the preview as it lands, unless the
 * list is being flung ({@link PORTRAIT_FLING_PX_S}). Both go through a per-frame budget ({@link PORTRAIT_FRAME_BUDGET}).
 * Beyond {@link PORTRAIT_NEAR_MARGIN} again, a tile goes back to its preview and lets go of its full size, so a scroll
 * through the whole list keeps only the full sizes near the view (the UI's caches and the provider's).
 */
export const PORTRAIT_NEAR_MARGIN = '200%';

/**
 * The one switch for a long list's lazy portraits (above, and the UI's byte-bounded caches in `kit.ts`). Off: every
 * card tile asks for its full size as it mounts and the UI keeps every portrait it has drawn, as in R2 (a4d632b).
 *
 * It was off after REVIEW's R3 (job 11): on a phone-speed CPU (4x slower) a scroll started as the Collection appeared
 * met bare tiles at about 1 fps while the previews were still drawing, where R2's eager drawing, which shows the list
 * only once every portrait is drawn, scrolled at 13 fps. It is on with the art provider's preview sheets: the tiles' 48
 * px previews come from them (`portrait({ ..., preview: true })`, two decodes for the whole list, `kit.ts`). REVIEW's
 * ship gate: at 4x CPU and 844 x 390 on 3x, a 300 px/s scroll started as the list appears shows no bare tile at about
 * 10 fps or more, the list appears no later than R2's, and the CPU x1 proofs hold
 * (`docs/art-round/reports/polish.md`, section 15).
 */
export const LIST_PORTRAITS_LAZY = true;
/** The margin within which a list's tile asks for its full-size portrait (half a view ahead on every side). */
export const PORTRAIT_SHOW_MARGIN = '50%';
/** The size of a list tile's preview portrait (px): enough to show the card's colours and shape for a moment. */
export const PORTRAIT_PREVIEW_PX = 48;

/**
 * A list's portrait starts are spread over frames: each frame starts at most {@link PORTRAIT_FRAME_BUDGET} worth (a
 * full size costs 1, a preview {@link PORTRAIT_PREVIEW_COST}), and only for tiles still in their zone when their turn
 * comes, so a fling never stalls on drawing portraits. In each frame: the previews of tiles about to show that have
 * none yet (a jump's target, those on screen first: REVIEW's R3 nit 1, where a jump in the first 0.3 s left the view
 * bare for 13-26 frames behind the full sizes), then the full sizes, then the previews near the view, then the rest.
 * (An allowance of 12 previews beside the full sizes finished the Collection's previews no sooner, about 2 s after its
 * list mounts at desktop speed either way, and drew the view later, with more long frames.)
 */
export const PORTRAIT_FRAME_BUDGET = 2;
/** What a preview start costs against {@link PORTRAIT_FRAME_BUDGET}. */
export const PORTRAIT_PREVIEW_COST = 0.25;
/**
 * While a list moves faster than this (CSS px a second, smoothed over its scroll events), no tile starts its full size:
 * a scroll passes over previews, and the tiles sharpen where it slows or comes to rest. 100 px/s holds the full sizes
 * through a steady reading scroll too: on a phone-speed CPU (4x slower) a 300 px/s scroll right after opening met bare
 * tiles at 3 fps with 2000 px/s here, and none at 13 fps with 100 (SIG-ART's measurement with the preview sheets).
 */
export const PORTRAIT_FLING_PX_S = 100;
/**
 * A list rests (its speed reads 0, {@link listSpeed}) only once it has gone {@link PORTRAIT_REST_FRAMES} animation
 * frames without a scroll event and {@link PORTRAIT_REST_MS} without one, however long those frames are. The time
 * alone misread a moving list on a slow engine (docs/requests/fix-album-portrait-fling.md): with frames of 150-500 ms
 * (CI's software-painted WebKit, a CPU throttled 6x) 120 ms is less than one frame, and at 6x the album's instant
 * pre-jump and the end of its glide (run off the main thread) reached the page about a second apart, so the full sizes
 * the fling guard holds started in between, where the list was about to leave. Counting frames as well holds them
 * through a frame the scroll skipped: over the album's chip sequence (CPU 4x and 6x) the full sizes started mid-glide
 * went from 6-14 a run to 0-2. (Two skipped frames still get through now and then; three would cost every real stop
 * one more frame.)
 */
export const PORTRAIT_REST_FRAMES = 2;
/** See {@link PORTRAIT_REST_FRAMES}: the time part of a list's rest (ms). */
export const PORTRAIT_REST_MS = 120;

type JobResult = 'done' | 'skip' | 'defer';
interface Job {
  run: () => JobResult;
  /** Whether the job's tile is on its scroller's screen now (the about-to-show previews' order); `boxes` caches the scrollers' boxes for one pass. */
  onScreen?: (boxes: Map<HTMLElement | null, [number, number]>) => boolean;
}
/**
 * The previews of tiles about to show (on screen first), full sizes (the tiles about to show), previews near the view,
 * and every other preview, in that order each frame.
 */
const showPreviews: Job[] = [];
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
  let spent = 0;
  // a jump's target first: the previews of tiles about to show that have none, the ones on screen before the rest
  if (showPreviews.length * PORTRAIT_PREVIEW_COST > PORTRAIT_FRAME_BUDGET) onScreenFirst(showPreviews);
  while (showPreviews.length > 0 && spent < PORTRAIT_FRAME_BUDGET) {
    if (showPreviews.shift()!.run() === 'done') spent += PORTRAIT_PREVIEW_COST;
  }
  // then full sizes; a flung list holds them all (the first one defers)
  while (fullJobs.length > 0 && spent < PORTRAIT_FRAME_BUDGET) {
    const r = fullJobs[0]!.run();
    if (r === 'defer') break;
    fullJobs.shift();
    if (r === 'done') spent += 1;
  }
  // then previews: near the view first, then the rest of the list
  for (const q of [nearPreviews, previewJobs]) {
    while (q.length > 0 && spent < PORTRAIT_FRAME_BUDGET) {
      if (q.shift()!.run() === 'done') spent += PORTRAIT_PREVIEW_COST;
    }
  }
  if (showPreviews.length + fullJobs.length + nearPreviews.length + previewJobs.length > 0) schedule(view);
}

/**
 * Moves the jobs whose tile is on its scroller's screen to the front, keeping each group's order (one layout read per
 * tile, only when more than a frame's worth waits).
 */
function onScreenFirst(q: Job[]): void {
  const on: Job[] = [];
  const off: Job[] = [];
  const boxes = new Map<HTMLElement | null, [number, number]>();
  for (const j of q) (j.onScreen?.(boxes) ? on : off).push(j);
  q.splice(0, q.length, ...on, ...off);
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

/**
 * A list scroller's motion: its speed smoothed over its scroll events (CSS px a second), when it last scrolled, and how
 * many animation frames have gone by since without a scroll event (`moved`: one came since the last frame).
 */
interface ListMotion {
  top: number;
  t: number;
  v: number;
  n: number;
  moved: boolean;
  still: number;
}
const motions = new WeakMap<object, ListMotion>();
const tracked = new WeakSet<object>();

/**
 * Notes a list's scroll position at time `t` (ms), for {@link listSpeed}. The list's scroll listener calls it; the first
 * call (when the list is first watched) only notes where it is. True when it counts as the list moving: its frames
 * want watching ({@link noteListFrame}) until it rests.
 */
export function noteListScroll(target: object, top: number, t: number): boolean {
  const s = motions.get(target);
  if (!s) {
    motions.set(target, { top, t, v: 0, n: 0, moved: false, still: PORTRAIT_REST_FRAMES });
    return false;
  }
  const dt = t - s.t;
  if (dt > 0) {
    // A list at rest moved within its last frame, not over its whole rest: an instant jump after seconds at rest (the
    // album's pre-jump, a filter's clamp; 500 px after 10 s read as 50 px/s) counts over at most the rest's time.
    const span = s.still >= PORTRAIT_REST_FRAMES ? Math.min(dt, PORTRAIT_REST_MS) : dt;
    const v = (Math.abs(top - s.top) / span) * 1000;
    s.v = s.n === 0 || dt > PORTRAIT_REST_MS ? v : s.v * 0.4 + v * 0.6;
    s.n += 1;
    s.t = t;
  }
  s.top = top;
  s.moved = true;
  s.still = 0;
  return true;
}

/**
 * One animation frame went by for a list (its frame watch calls it once a frame while it moves): a frame without a
 * scroll event counts towards its rest ({@link PORTRAIT_REST_FRAMES}). The frame a scroll event came in (they come
 * before the frame's callbacks) does not count. True while the list has not rested yet.
 */
export function noteListFrame(target: object): boolean {
  const s = motions.get(target);
  if (!s) return false;
  if (s.moved) s.moved = false;
  else if (s.still < PORTRAIT_REST_FRAMES) s.still += 1;
  return s.still < PORTRAIT_REST_FRAMES;
}

/**
 * How fast a list moves at `now` (CSS px a second): its last speed until it rests, that is until it has gone
 * {@link PORTRAIT_REST_FRAMES} frames and {@link PORTRAIT_REST_MS} without scrolling, then 0.
 */
export function listSpeed(target: object, now: number): number {
  const s = motions.get(target);
  return !s || (now - s.t > PORTRAIT_REST_MS && s.still >= PORTRAIT_REST_FRAMES) ? 0 : s.v;
}

function nowOf(view: Window): number {
  const p = (view as Window & { performance?: { now(): number } }).performance;
  return p && typeof p.now === 'function' ? p.now() : Date.now();
}

/**
 * Starts watching a list's scroller (once per scroller) and returns what its speed is kept under: its scroll events,
 * and while it moves its animation frames, until it rests ({@link PORTRAIT_REST_FRAMES}).
 */
function trackList(view: Window, root: HTMLElement | null): object {
  const target: object = root ?? view;
  if (!tracked.has(target)) {
    tracked.add(target);
    let watching = false;
    const frame = (): void => {
      if (noteListFrame(target)) nextFrame(view, frame);
      else watching = false;
    };
    const read = (): void => {
      if (noteListScroll(target, root ? root.scrollTop : view.scrollY, nowOf(view)) && !watching) {
        watching = true;
        nextFrame(view, frame);
      }
    };
    read();
    (target as EventTarget).addEventListener?.('scroll', read, { passive: true });
  }
  return target;
}

/**
 * One IntersectionObserver per scroller and margin, shared by its tiles: the Collection's 272 tiles used to make two
 * each, and every observer costs the browser work on every frame of a scroll. Reports to `cb` whether `el` is within
 * `margin` of the scroller's view; returns the stop function.
 */
const sharedWatch = new WeakMap<object, Map<string, { io: IntersectionObserver; subs: Map<Element, (hit: boolean) => void> }>>();
function watchWithin(view: Window & typeof globalThis, root: HTMLElement | null, margin: string, el: HTMLElement, cb: (hit: boolean) => void): () => void {
  const scope: object = root ?? view;
  let byMargin = sharedWatch.get(scope);
  if (!byMargin) {
    byMargin = new Map();
    sharedWatch.set(scope, byMargin);
  }
  let w = byMargin.get(margin);
  if (!w) {
    const subs = new Map<Element, (hit: boolean) => void>();
    // entries arrive in order, so a target's last entry in a batch is its state now
    const io = new view.IntersectionObserver((entries) => entries.forEach((e) => subs.get(e.target)?.(e.isIntersecting)), { root, rootMargin: margin });
    w = { io, subs };
    byMargin.set(margin, w);
  }
  const shared = w;
  shared.subs.set(el, cb);
  shared.io.observe(el);
  return () => {
    if (shared.subs.get(el) === cb) shared.subs.delete(el);
    shared.io.unobserve(el);
  };
}

/** Whether `el` overlaps its scroller's box (the window's, without one) now; `boxes` caches the scrollers' boxes. */
function onScreen(el: HTMLElement, root: HTMLElement | null, view: Window, boxes: Map<HTMLElement | null, [number, number]>): boolean {
  let box = boxes.get(root);
  if (!box) {
    const r = root?.getBoundingClientRect();
    box = r ? [r.top, r.bottom] : [0, view.innerHeight];
    boxes.set(root, box);
  }
  const b = el.getBoundingClientRect();
  return b.height > 0 && b.bottom > box[0] && b.top < box[1];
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
 * {@link PORTRAIT_SHOW_MARGIN} on its measured size, each on its turn in the per-frame budget
 * ({@link PORTRAIT_FRAME_BUDGET}) and the full size never while the list is flung ({@link PORTRAIT_FLING_PX_S}); once
 * it is beyond {@link PORTRAIT_NEAR_MARGIN} again, it goes back to the preview size, so its full size can be let go of.
 * Where there is no layout to measure (the unit tests' DOM) it reports `fallback`. Returns the stop function.
 */
export function watchPortraitBox(el: HTMLElement, fallback: number, fit: PortraitFit, set: (px: number) => void, near = false): () => void {
  const view = el.ownerDocument?.defaultView;
  if (!view || typeof view.ResizeObserver === 'undefined') {
    set(fallback);
    return () => undefined;
  }
  if (near && typeof view.IntersectionObserver !== 'undefined') {
    const win = view;
    const root = scrollParent(el);
    const list = trackList(view, root);
    let stop: (() => void) | null = null;
    let previewed = false;
    let isNear = false;
    let inShow = false;
    let fullQueued = false;
    let dead = false;
    // A tile is watched for what it waits for, one zone at a time where it can be (every watched tile costs the
    // browser work on every frame of a scroll): until its preview, whether it is near the view (its turn); on its
    // preview, whether it is about to show (its full size); on its full size, whether it is two screens away (back to
    // the preview).
    let unNear: (() => void) | null = null;
    let unShow: (() => void) | null = null;
    const watchNear = (on: boolean): void => {
      if (on && !unNear) unNear = watchWithin(view, root, PORTRAIT_NEAR_MARGIN, el, onNear);
      else if (!on && unNear) {
        unNear();
        unNear = null;
      }
    };
    const watchShow = (on: boolean): void => {
      if (on && !unShow) unShow = watchWithin(view, root, PORTRAIT_SHOW_MARGIN, el, onShow);
      else if (!on && unShow) {
        unShow();
        unShow = null;
        inShow = false;
      }
    };
    const preview: Job = {
      run: () => {
        if (dead || previewed || stop) return 'skip';
        previewed = true;
        set(PORTRAIT_PREVIEW_PX);
        watchNear(false);
        return 'done';
      },
    };
    // the same start from the near line, only while the tile is still near: a tile a fling has passed waits in list
    // order, and the frame's starts go to the tiles ahead
    const nearPreview: Job = { run: () => (isNear ? preview.run() : 'skip') };
    // and from the show line, ahead of every full size (a jump lands on previews, then they sharpen)
    const showPreview: Job = { run: () => (inShow ? preview.run() : 'skip'), onScreen: (boxes) => onScreen(el, root, win, boxes) };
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
        stop = watchPortraitBox(el, fallback, fit, set);
        watchShow(false);
        watchNear(true);
        return 'done';
      },
    };
    function onNear(hit: boolean): void {
      isNear = hit;
      if (isNear) {
        if (!previewed && !stop) queueJob(win, nearPreviews, nearPreview);
        return;
      }
      // two screens away, a tile on its full size goes back to its preview, so the full size can be let go of
      // (`usePortrait`'s `release`); it asks again once it is about to show
      if (stop) {
        stop();
        stop = null;
        previewed = true;
        set(PORTRAIT_PREVIEW_PX);
        watchNear(false);
        watchShow(true);
      }
    }
    function onShow(hit: boolean): void {
      inShow = hit;
      if (!inShow || stop || fullQueued) return;
      if (!previewed) queueJob(win, showPreviews, showPreview);
      fullQueued = true;
      queueJob(win, fullJobs, full);
    }
    // every tile's preview as it mounts, in list order; the tiles near the view jump the line
    queueJob(view, previewJobs, preview);
    watchNear(true);
    watchShow(true);
    return () => {
      dead = true;
      watchNear(false);
      watchShow(false);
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
