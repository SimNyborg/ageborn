/**
 * The Card Album's age-chip jump, made the same in every engine (fix-album).
 *
 * `scrollIntoView({ behavior: 'smooth' })` left WebKit far short of the tapped age: the sections render lazily
 * (`content-visibility`), the jump lays them out for real first (`is-measuring`), and a layout change while a
 * smooth scroll is in flight, a target read before the measuring pass applied, or a scroll handed to the wrong
 * ancestor all end in a stale spot. This module owns the jump instead:
 *
 * 1. Wait a frame when a measuring pass was just applied, then read the target from the laid-out section.
 * 2. Scroll the album's own scroller (never the window or another ancestor) to that target.
 * 3. Wait until the scroll settles: `scrollend` where the engine has it, else the scroll stays still for a few
 *    frames, with a timer cap for a hidden tab.
 * 4. Let the measuring pass go, then follow the target for a few frames and correct with an instant scroll
 *    whenever it is off by more than a few px, until it has stayed put (lazy sections may still draw in).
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
/** After the release, the check ends once the target has stayed put for this many frames... */
export const CHECK_STABLE_FRAMES = 3;
/** ...or after this long. */
export const CHECK_CAP_MS = 500;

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
  /** A measuring pass was just applied: wait a frame before reading the target. */
  readonly wait: boolean;
  /** The engine fires `scrollend` on the scroller. */
  readonly hasScrollEnd: boolean;
  readonly env: JumpEnv;
  /** Runs once when the scroll has settled (or the jump ends early), before the final check: lets the measuring pass go. */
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

/** Runs one jump; returns a function that cancels it (safe to call more than once). */
export function startJump(o: JumpOptions): () => void {
  const { scroller: s, env } = o;
  let live = true;
  let released = false;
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
    s.removeEventListener('scrollend', onSettled);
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

  // the scroll has settled: let the measuring pass go, then follow the target a few frames and correct whenever it
  // is off, until it has stayed put for CHECK_STABLE_FRAMES (lazy sections near the landing may still draw in, and
  // without scroll anchoring their growth moves the target; review FIX 1)
  function onSettled(): void {
    if (!live || released) return;
    stop();
    release();
    s.addEventListener('wheel', onHand, { passive: true });
    s.addEventListener('touchstart', onHand, { passive: true });
    cap = env.setTimeout(() => end({ corrected, cancelled: false }), CHECK_CAP_MS);
    let prev = Number.NaN;
    let stable = 0;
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
        if (stable >= CHECK_STABLE_FRAMES) end({ corrected, cancelled: false });
        else check();
      });
    };
    check();
  }
  // the fallback for engines without `scrollend`, and for a scroll that never moved (no event at all)
  function watch(): void {
    frame = env.raf(() => {
      frame = 0;
      if (!live || released) return;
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
    if (top !== already) s.scrollTo({ top, behavior: o.smooth ? 'smooth' : 'auto' });
    if (o.hasScrollEnd) s.addEventListener('scrollend', onSettled);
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
