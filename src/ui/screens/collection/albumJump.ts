/**
 * The Card Album's age-chip jump, made the same in every engine (fix-album).
 *
 * `scrollIntoView({ behavior: 'smooth' })` left WebKit far short of the tapped age: the sections render lazily
 * (`content-visibility`), the jump lays them out for real first (`is-measuring`), and a layout change while a
 * smooth scroll is in flight, a target read before the measuring pass applied, or a scroll handed to the wrong
 * ancestor all end in a stale spot. This module owns the jump instead:
 *
 * 1. When a measuring pass was just applied, wait a frame and hand over to `measured` (the album records each
 *    section's real size and lets the pass go), so the scroll runs over lazy sections whose sizes are already right.
 * 2. Read the target from the laid-out section and scroll the album's own scroller (never the window or another
 *    ancestor) to it: a long way goes instantly to within {@link GLIDE_SCREENS} of it, then glides in.
 * 3. Wait until the scroll settles: `scrollend` at the target where the engine has it, else the scroll stays still for a few
 *    frames, with a timer cap for a hidden tab.
 * 4. Follow the target for a few frames and correct with an instant scroll whenever it is off by more than a few
 *    px, until it has stayed put (lazy sections may still draw in).
 *
 * The pass is never held while the scroll runs (round 3): with every section laid out, each layout the frame needs
 * (the tiles sharpening their portraits read their boxes) lays out the whole album, which made a jump cost two to four
 * times a plain scroll and starved CI's WebKit and slower iPads.
 *
 * A wheel or touch by the player cancels the pending correction, so the jump never fights a hand on the scroll.
 * DOM-free apart from the small `JumpScroller` shape, so the steps run in unit tests with a fake scroller.
 */

/** Off by more than this (px) after the scroll settles: correct with an instant scroll. */
export const LAND_TOLERANCE = 4;
/** The scroll counts as settled once its position stays the same for this many frames (no `scrollend`). */
export const QUIET_FRAMES = 6;
/** Whatever happens, the jump settles after this long (rAF pauses in a hidden tab). */
export const SETTLE_CAP_MS = 1600;
/**
 * A smooth jump glides at most this many screens (of the scroller's height): a longer one first goes instantly to
 * that distance before the target, then glides in (round 3). A glide over thousands of px drew every section and
 * sharpened every tile it passed on a slow engine (the portraits' fling guard reads a 120 ms gap between scroll
 * events as rest), which cost a jump two to three times a plain scroll and starved CI's WebKit.
 */
export const GLIDE_SCREENS = 0.75;
/** After the scroll settles, the check ends once the target has stayed put for this many frames... */
export const CHECK_STABLE_FRAMES = 4;
/**
 * ...or after this many frames. Counted in frames, not ms (round 3): on a slow engine a frame takes 200 ms or more, and
 * a 500 ms cap ended the check after two frames, before the sections near the landing had drawn in.
 */
export const CHECK_MAX_FRAMES = 40;
/**
 * A timer ends the check only where frames stop (a hidden tab); there, a jump that already looks done keeps its wheel
 * and touch listeners until this runs out. Harmless: they only end the jump.
 */
export const CHECK_CAP_MS = 4000;

/** The parts of the scroll container the jump uses. */
export interface JumpScroller {
  scrollTop: number;
  readonly scrollHeight: number;
  readonly clientHeight: number;
  scrollTo(o: { top: number; behavior: 'smooth' | 'auto' }): void;
  addEventListener(type: string, fn: (e: Event) => void, o?: { passive?: boolean }): void;
  removeEventListener(type: string, fn: (e: Event) => void): void;
}

/** Frame and timer hooks (the browser's in the app, a fake clock in tests). */
export interface JumpEnv {
  raf(cb: () => void): number;
  caf(id: number): void;
  setTimeout(cb: () => void, ms: number): number;
  clearTimeout(id: number): void;
}

export interface JumpResult {
  /** The settled position was off and one instant scroll fixed it. */
  readonly corrected: boolean;
  /** A new jump, a wheel or touch, or an unmount ended it early. */
  readonly cancelled: boolean;
}

export interface JumpOptions {
  readonly scroller: JumpScroller;
  /** The target `scrollTop`, read from the laid-out section each time it is called. */
  readonly target: () => number;
  /** Smooth scroll (false under Reduce motion and for the open-at-an-age jump). */
  readonly smooth: boolean;
  /** A measuring pass was just applied: wait a frame, run `measured`, then read the target. */
  readonly wait: boolean;
  /** Runs in the frame after a measuring pass was applied, before the target is read: record sizes, let the pass go. */
  readonly measured?: () => void;
  /** The engine fires `scrollend` on the scroller. */
  readonly hasScrollEnd: boolean;
  readonly env: JumpEnv;
  /** Runs once when the jump ends, however it ends (a pass still on, as when it is cancelled first, goes). */
  readonly release?: () => void;
  readonly onEnd?: (r: JumpResult) => void;
  /** A wheel or touch this returns true for does not cancel the jump (the chip strip's own sideways drag). */
  readonly ignoreHand?: (e: Event) => boolean;
}

/** The largest `scrollTop` the scroller allows. */
export function maxScroll(s: Pick<JumpScroller, 'scrollHeight' | 'clientHeight'>): number {
  return Math.max(0, s.scrollHeight - s.clientHeight);
}

/** `top` held inside what the scroller can reach. */
export function clampTop(s: Pick<JumpScroller, 'scrollHeight' | 'clientHeight'>, top: number): number {
  return Math.round(Math.min(Math.max(0, top), maxScroll(s)));
}

/** Whether a settled position needs the one correcting scroll. */
export function needsCorrection(current: number, target: number, tolerance = LAND_TOLERANCE): boolean {
  return Math.abs(current - target) > tolerance;
}

/** Where a smooth jump from `current` to `target` starts its glide: no farther than {@link GLIDE_SCREENS} away. */
export function glideFrom(current: number, target: number, screen: number): number {
  const most = Math.round(Math.max(0, screen) * GLIDE_SCREENS);
  if (Math.abs(target - current) <= most) return current;
  return target > current ? target - most : target + most;
}

/** Runs one jump; returns a function that cancels it (safe to call more than once). */
export function startJump(o: JumpOptions): () => void {
  const { scroller: s, env } = o;
  let live = true;
  let released = false;
  let settled = false;
  let frame = 0;
  let cap = 0;
  let last = Number.NaN;
  let quiet = 0;
  let corrected = false;

  const release = () => {
    if (released) return;
    released = true;
    o.release?.();
  };
  const unlisten = () => {
    s.removeEventListener('scrollend', onScrollEnd);
    s.removeEventListener('wheel', onHand);
    s.removeEventListener('touchstart', onHand);
  };
  const stop = () => {
    if (frame) env.caf(frame);
    if (cap) env.clearTimeout(cap);
    frame = 0;
    cap = 0;
    unlisten();
  };
  const end = (r: JumpResult) => {
    if (!live) return;
    live = false;
    stop();
    release();
    o.onEnd?.(r);
  };

  // the scroll has settled: follow the target a few frames and correct whenever it is off, until it has stayed put
  // for CHECK_STABLE_FRAMES (lazy sections near the landing may still draw in, and without scroll anchoring their
  // growth moves the target; review FIX 1)
  function onSettled(): void {
    if (!live || settled) return;
    settled = true;
    stop();
    s.addEventListener('wheel', onHand, { passive: true });
    s.addEventListener('touchstart', onHand, { passive: true });
    cap = env.setTimeout(() => end({ corrected, cancelled: false }), CHECK_CAP_MS);
    let prev = Number.NaN;
    let stable = 0;
    let checks = 0;
    const check = () => {
      frame = env.raf(() => {
        frame = 0;
        if (!live) return;
        const want = clampTop(s, o.target());
        if (needsCorrection(s.scrollTop, want)) {
          s.scrollTo({ top: want, behavior: 'auto' });
          corrected = true;
        }
        stable = Math.abs(want - prev) <= LAND_TOLERANCE ? stable + 1 : 0;
        prev = want;
        if (stable >= CHECK_STABLE_FRAMES || ++checks >= CHECK_MAX_FRAMES) end({ corrected, cancelled: false });
        else check();
      });
    };
    check();
  }
  // `scrollend` counts as settled only at the target. The instant pre-jump to the glide start fires its own `scrollend`
  // after the glide has begun, and taking that as settled made the check "correct" the glide into a teleport (review
  // round 3 FIX 1). Any other stop (a cut-short glide, a stale target) is left to the quiet frames, which catch it.
  function onScrollEnd(): void {
    if (!needsCorrection(s.scrollTop, clampTop(s, o.target()))) onSettled();
  }
  // the fallback for engines without `scrollend`, and for a scroll that never moved (no event at all)
  function watch(): void {
    frame = env.raf(() => {
      frame = 0;
      if (!live || settled) return;
      const now = s.scrollTop;
      quiet = now === last ? quiet + 1 : 0;
      last = now;
      if (quiet >= QUIET_FRAMES) onSettled();
      else watch();
    });
  }
  function onHand(e?: Event): void {
    if (e && o.ignoreHand?.(e)) return;
    end({ corrected, cancelled: true });
  }

  // `already`: an instant jump has just gone there; skip the same scroll again
  const begin = (already = Number.NaN) => {
    if (!live) return;
    const top = clampTop(s, o.target());
    if (top !== already) {
      if (o.smooth) {
        const from = glideFrom(s.scrollTop, top, s.clientHeight);
        if (from !== s.scrollTop) s.scrollTo({ top: from, behavior: 'auto' });
      }
      s.scrollTo({ top, behavior: o.smooth ? 'smooth' : 'auto' });
    }
    if (o.hasScrollEnd) s.addEventListener('scrollend', onScrollEnd);
    s.addEventListener('wheel', onHand, { passive: true });
    s.addEventListener('touchstart', onHand, { passive: true });
    cap = env.setTimeout(onSettled, SETTLE_CAP_MS);
    last = s.scrollTop;
    watch();
  };

  if (o.wait) {
    // an instant jump goes now to the best target known, so the album never flashes its top on open
    const first = o.smooth ? Number.NaN : clampTop(s, o.target());
    if (!o.smooth) s.scrollTo({ top: first, behavior: 'auto' });
    frame = env.raf(() => {
      frame = 0;
      o.measured?.();
      begin(first);
    });
  } else begin();

  return () => end({ corrected: false, cancelled: true });
}

/** The target `scrollTop` that puts `sec` at the top of `scroller`, honouring its `scroll-margin-top`. Layout
 *  offsets, not boxes on screen, so a screen still easing in (a transform) does not skew it. */
export function sectionTop(scroller: HTMLElement, sec: HTMLElement): number {
  const margin = parseFloat(getComputedStyle(sec).scrollMarginTop) || 0;
  let y = 0;
  let el: HTMLElement | null = sec;
  while (el && el !== scroller) {
    const parent = el.offsetParent as HTMLElement | null;
    y += el.offsetTop;
    if (parent === scroller) return y - margin;
    // the offset chain skips the scroller (it is not positioned): measure boxes instead
    if (!parent || !scroller.contains(parent)) break;
    y += parent.clientTop;
    el = parent;
  }
  const box = sec.getBoundingClientRect().top - scroller.getBoundingClientRect().top - scroller.clientTop;
  return scroller.scrollTop + box - margin;
}

/** The browser's frames and timers. */
export const browserEnv: JumpEnv = {
  raf: (cb) => requestAnimationFrame(cb),
  caf: (id) => cancelAnimationFrame(id),
  setTimeout: (cb, ms) => window.setTimeout(cb, ms),
  clearTimeout: (id) => window.clearTimeout(id),
};
