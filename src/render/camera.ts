/**
 * Battle camera (DESIGN A17.4; A12 camera moments).
 *
 * The camera shows a window of the world at the device class's world scale s (A17.7) times a zoom
 * z ∈ [0.8, 1.25] (pinch or Ctrl + wheel). Visible width V = screen width / (s × z).
 *
 * - **Clamps.** The centre stays in [left + V/2, right - V/2]; when the whole world fits (V ≥ 2,360)
 *   it is fixed on the lane's middle. A drag past an end rubber-bands up to 40 px and springs back in
 *   200 ms.
 * - **Manual input** pans the view: drag 1:1, swipe momentum (≤ 3,000 lu/s, decaying e^(-4t), stops
 *   below 20 lu/s), wheel, ← / → (1,000 lu/s, Shift 2,000, full speed after 150 ms), edge scroll, the
 *   base and front jumps (350 ms eases) and minimap taps (300 ms). Any of it switches to Manual.
 * - **Auto-follow** (default On) steers toward a target centre the view computes from the fronts
 *   (A17.4 "Focus x" and "Framing"): a ±8% of V dead zone, then a critically damped spring with a
 *   350 ms half-life, capped at 900 lu/s × game speed. Manual yields at once and follow resumes after
 *   5 s without camera input (never while a pointer is down, a popover is open or a power is dragged),
 *   easing back over 600 ms. With the "Auto camera" setting off it never resumes by itself.
 * - **Pushes** (A12 moments): push in on a world point, hold, ease out. A destroyed base locks the
 *   camera: a 500 ms pan to it, then the push. Pushes never show past the world's ends.
 * - **Moments** (MR-80, ui-plan 5.1 "never block"): your evolve frames your base from anywhere: a
 *   500 ms pan and the push, at most 3 s of focus, then the camera returns (follow picks the fight
 *   up again, or a Manual camera eases back to where it was). It is skipped while the player works
 *   the camera (a drag, or Manual input in the last 2 s). Any camera input ends it at once.
 * - **Lean-in** (queue item 38 A6): on wide screens a big clash leans the camera in a little (about 1.08x for 3 s),
 *   only while it follows on its own and nothing else frames; any camera input eases it out at once.
 * - **Reduce motion:** no momentum, no rubber band, no lean-in, 150 ms eases and a 200 ms spring half-life.
 *
 * - **Room over the bases** (item 38, off: `frameSwitch.ts`): where a base stands in view the scale eases down to the
 *   layout's `baseScale` (lower for a base taller than `BASE_TOP_LU`), so its top shows under the HUD; `BASE_EASE_LU` along the lane (more for a tall base on a low screen) it is back at full size. It
 *   depends on the centre alone, so every pan, jump and follow passes through it smoothly and the clamps hold still.
 *
 * Zoom keeps the ground line where it is (an evolve's push-in on a desktop lowers it, `CameraPush.keepTop`), so units grow upward and stay in the lane band.
 */
import type { Pt } from '@/contracts';
import { frameV2DesktopEnabled, frameV2Enabled } from './frameSwitch';
import { BASE_FLAG_TOP_LU, BASE_TOP_LU, CORNER_PX, GROUND_ABOVE_TRAY_PX, WORLD_LEFT_LU, WORLD_RIGHT_LU, WORLD_WIDTH_LU, baseScaleFor, screenLayout, type HudInsets, type ScreenLayout } from './layout';

/** Camera numbers (A17.4). Times in ms, speeds in lu/s, distances in CSS px unless named lu. */
export const CAMERA = {
  zoomMin: 0.8,
  zoomMax: 1.25,
  /** A press becomes a drag after this much travel (below it and 350 ms it stays a tap). */
  dragStartPx: 10,
  /** Swipe velocity is the average over the last 100 ms. */
  flingWindowMs: 100,
  flingMaxLuPerSec: 3000,
  flingDecayPerSec: 4,
  flingStopLuPerSec: 20,
  keyLuPerSec: 1000,
  keyFastLuPerSec: 2000,
  keyAccelMs: 150,
  /** Desktop edge scroll: within 32 px of the window edge, 300 → 1,200 lu/s at the edge. */
  edgePx: 32,
  edgeMinLuPerSec: 300,
  edgeMaxLuPerSec: 1200,
  /** Power drag edge scroll: within 48 px of the band's edge, up to 1,200 lu/s (touch too). */
  dragEdgePx: 48,
  jumpMs: 350,
  minimapMs: 300,
  resumeAfterMs: 5000,
  resumeMs: 600,
  deadZone: 0.08,
  springHalfLifeMs: 350,
  followMaxLuPerSec: 900,
  rubberPx: 40,
  rubberBackMs: 200,
  /** A destroyed base: the pan to it before the push. */
  momentPanMs: 500,
  /** A moment is skipped when the player moved the camera this recently (MR-80). */
  momentQuietMs: 2000,
  /** A moment holds the camera at most this long (MR-80: "≤ 3 s of camera focus"). */
  momentMaxMs: 3000,
  reduceMotionEaseMs: 150,
  reduceMotionHalfLifeMs: 200,
} as const;

/** A lean-in that camera input ends eases out this fast (ms, queue item 38 A6). */
export const LEAN_RELEASE_MS = 300;

/** The new framing (item 38): the centre's way (lu) from an end of the lane until the view is back at full size. */
export const BASE_EASE_LU = 300;
/**
 * A drag over the ease moves the view at most about this many times as fast as the finger, wherever on the screen it
 * grabbed (R12 review: a swipe out from a tall base on an 844 x 340 phone lurched 12 times as fast). Where the plain
 * way is too short for that, the ease gets a longer one.
 */
export const BASE_DRAG_MOST = 4;
/**
 * But one side's ease takes at most this share of the lane the view can travel, so it never reaches the other end (a wide,
 * low window showed past the world there); a screen too low for both gives up some of a tall base's top.
 */
export const BASE_EASE_LANE = 0.5;
/** Zoomed out by the player, a base's own scale follows by this share of the zoom: a pinch over a base is always answered. */
export const BASE_ZOOM_SHARE = 0.5;
/** A base that changes height (an evolve, a skin's sheet that lands) takes this long (ms) to change the view. */
export const BASE_TOP_MS = 700;

/** The follow camera zooms at most this share per 60 fps frame on its way out of or into a base (item 38, review 3). */
export const FOLLOW_ZOOM_PER_FRAME = 0.035;

/** The lane's middle: where the camera sits when the whole world fits. */
export const WORLD_MID_LU = WORLD_LEFT_LU + WORLD_WIDTH_LU / 2;

export interface CameraTransform {
  /** px per lu (includes zoom). */
  scale: number;
  /** Screen position of world (0, 0). */
  x: number;
  y: number;
}

/** A camera "moment" (A12): push in on a world point, hold, ease back out. */
export interface CameraPush {
  /** World point to focus. */
  x: number;
  y: number;
  /** Extra zoom at full push (1.3 = 30% closer). */
  zoom: number;
  inMs: number;
  holdMs: number;
  /** 0 = stay pushed until `release()` (the end of a match). */
  outMs: number;
  /** The ground slides down toward the tray as the view grows, so the push hides no base top the resting view shows. */
  keepTop?: boolean;
}

export type CameraMode = 'follow' | 'manual';

/** Why follow may not resume right now (A17.4): a pointer is down, a popover is open, a power is dragged. */
export type CameraHold = 'pointer' | 'popover' | 'powerDrag' | 'minimap' | 'tutorial';

const FRAME_MS_60 = 1000 / 60;

/** Frame-rate independent form of "lerp k per 60 fps frame": the fraction to move in `dtMs`. */
export function followFraction(k: number, dtMs: number): number {
  if (dtMs <= 0) return 0;
  return 1 - Math.pow(1 - k, dtMs / FRAME_MS_60);
}

/** Smoothstep easing for camera pushes. */
export function easeInOut(t: number): number {
  const c = Math.max(0, Math.min(1, t));
  return c * c * (3 - 2 * c);
}

/** Ease-out cubic for pans: quick start, soft landing. */
export function easeOutCubic(t: number): number {
  const c = Math.max(0, Math.min(1, t));
  return 1 - (1 - c) * (1 - c) * (1 - c);
}

/** 0..1 push amount `ms` into a push (in, hold, out). */
export function pushAmount(p: CameraPush, ms: number): number {
  if (ms <= 0) return 0;
  if (ms < p.inMs) return easeInOut(ms / Math.max(1, p.inMs));
  if (ms < p.inMs + p.holdMs || p.outMs <= 0) return 1;
  const out = (ms - p.inMs - p.holdMs) / Math.max(1, p.outMs);
  return out >= 1 ? 0 : 1 - easeInOut(out);
}

/** Where (0..1) in a push's ease-out it shows the amount `a`: the inverse of `1 - easeInOut` (bisection). */
export function outPhaseFor(a: number): number {
  if (a >= 1) return 0;
  if (a <= 0) return 1;
  let lo = 0;
  let hi = 1;
  for (let i = 0; i < 24; i++) {
    const mid = (lo + hi) / 2;
    if (1 - easeInOut(mid) > a) lo = mid;
    else hi = mid;
  }
  return (lo + hi) / 2;
}

/** ω of a critically damped spring whose error halves in `halfLifeMs` (e^(-ωh)(1 + ωh) = 1/2). */
export function springOmega(halfLifeMs: number): number {
  return 1.6783469900166612 / Math.max(0.001, halfLifeMs / 1000);
}

/**
 * One exact step of a critically damped spring toward a fixed `target` (stable for any dt).
 * Returns the new position and velocity.
 */
export function springStep(x: number, v: number, target: number, omega: number, dtSec: number): { x: number; v: number } {
  const d = x - target;
  const e = Math.exp(-omega * dtSec);
  const k = v + omega * d;
  return { x: target + (d + k * dtSec) * e, v: (v - omega * k * dtSec) * e };
}

interface Ease {
  from: number;
  to: number;
  t: number;
  ms: number;
  /** The mode once the ease ends. */
  then: CameraMode;
  kind: 'jump' | 'rubber' | 'resume';
}

export class Camera {
  layout: ScreenLayout = screenLayout(1280, 720);
  /** Pinch / Ctrl + wheel zoom, [0.8, 1.25]; 1 = the device class's scale. */
  zoom = 1;
  /** World x at the screen centre. */
  centerX = WORLD_MID_LU;
  mode: CameraMode = 'follow';
  /** The "Auto camera" setting: with Off, follow never resumes by itself (A17.4). */
  autoCamera = true;
  reduceMotion = false;
  /** Which side's base is "home" (the opening view shows it at the screen edge). */
  private homeSide: 0 | 1 = 0;
  private push: CameraPush | null = null;
  private pushMs = 0;
  /** A short zoom kick on top of everything (the base's break, A12 camera punch). */
  private punchZoom = 0;
  private punchMs = 0;
  private punchT = 0;
  /** The follow target centre (world x), or null for the opening view. */
  private target: number | null = null;
  private engaged = false;
  private vel = 0;
  private fling = 0;
  private idleMs = 0;
  private ease: Ease | null = null;
  private readonly holds = new Set<CameraHold>();
  private keyDir: -1 | 0 | 1 = 0;
  private keyFast = false;
  private keySpeed = 0;
  private edgeSpeed = 0;
  private dragging = false;
  /** Unclamped drag position (the rubber band shows a soft version of it). */
  private rawX = 0;
  /** The new framing's drag: the world x the pointer took hold of, and where the pointer is, from the middle (CSS px). */
  private grabX = 0;
  private grabPx = 0;
  /** A destroyed base holds the camera (no input, no follow) until the view is rebuilt. */
  private locked = false;
  /** Bumped on every manual input (the HUD's minimap and badges read it). */
  manualSeq = 0;

  constructor(
    private maxZoom: number = CAMERA.zoomMax,
    /** The new framing (item 38): the layout's room over the bases and its desktop width. */
    private readonly frame2: boolean = frameV2Enabled(),
    private readonly desktop2: boolean = frameV2DesktopEnabled(),
  ) {}

  /** Live tuning (dev feel page): the zoom cap. */
  setTuning(maxZoom: number): void {
    this.maxZoom = Math.max(1, Math.min(CAMERA.zoomMax, maxZoom));
    this.setZoom(this.zoom);
  }

  /** The HUD's insets (ui-plan 3.1 world framing), or null before the HUD has measured itself. */
  private insets: HudInsets | null = null;

  resize(width: number, height: number): void {
    this.layout = screenLayout(width, height, this.insets, this.frame2, this.desktop2);
    this.setZoom(this.zoom);
  }

  /** The HUD chrome's insets: the lane band becomes the space between them (see `screenLayout`). */
  setInsets(insets: HudInsets | null): void {
    const a = this.insets;
    if (a === insets || (a && insets && a.top === insets.top && a.bottom === insets.bottom && a.bar === insets.bar)) return;
    this.insets = insets;
    const x = this.centerX;
    this.resize(this.layout.width, this.layout.height);
    this.centerX = this.clampX(x);
  }

  /** Every device can pinch or Ctrl + wheel zoom within [0.8, 1.25] (A17.4). */
  get canZoom(): boolean {
    return true;
  }

  get scale(): number {
    // Reduce motion: a jump is a cut, so its zoom changes once, to where it lands, and not along the way.
    const e = this.ease;
    return this.scaleAt(e && this.reduceMotion && e.kind !== 'rubber' ? e.to : this.centerX);
  }

  /** Each side's base height (lu, without flags): eased from `from` to `to` over `BASE_TOP_MS`. */
  private readonly tops = [0, 1].map(() => ({ from: BASE_TOP_LU, to: BASE_TOP_LU, t: BASE_TOP_MS }));
  private topsSet = false;

  /**
   * How tall each side's base stands (lu above the ground, flags aside; null = unknown). The height comes with the art
   * (the base view's `topLu`): a base taller than `BASE_TOP_LU` eases the view over its own end out a little more.
   */
  setBaseTops(left: number | null, right: number | null): void {
    [left, right].forEach((lu, side) => {
      const s = this.tops[side]!;
      const to = Math.max(BASE_TOP_LU, lu ?? 0);
      if (s.to === to) return;
      s.from = this.topOf(side);
      s.to = to;
      s.t = 0;
      if (!this.topsSet || this.reduceMotion) this.moveTops(BASE_TOP_MS);
    });
    this.topsSet = true;
  }

  private topOf(side: number): number {
    const s = this.tops[side]!;
    return s.from + (s.to - s.from) * easeInOut(s.t / BASE_TOP_MS);
  }

  /** Steps the heights; a view that stood at an end of the lane stays at that end as the end moves. */
  private moveTops(dtMs: number): void {
    if (this.tops.every((s) => s.t >= BASE_TOP_MS)) return;
    const keep = this.keepingEnds(() => {
      for (const s of this.tops) s.t = Math.min(BASE_TOP_MS, s.t + dtMs);
    });
    // a drag keeps the spot it grabbed under the finger, also while that finger rests
    if (this.dragging) {
      if (this.zoomsAtBases) this.rawX = this.centreHolding(this.grabPx);
      this.centerX = this.rubber(this.rawX);
    } else if (this.ease?.kind !== 'rubber') this.centerX = keep(this.centerX);
    if (this.ease) this.ease.to = keep(this.ease.to);
    if (this.moment) this.moment.x = keep(this.moment.x);
  }

  /** Makes a change that moves the lane's ends and gives back where a centre belongs after it: at an end it stays there. */
  private keepingEnds(change: () => void): (x: number) => number {
    const was = this.bounds();
    change();
    const now = this.bounds();
    return (x) => (x <= was.lo + 0.5 ? now.lo : x >= was.hi - 0.5 ? now.hi : Math.min(now.hi, Math.max(now.lo, x)));
  }

  /** The ease at each end of the lane, kept until the layout, the zoom or the base's height changes. */
  private readonly eases = [0, 1].map(() => ({ L: null as ScreenLayout | null, zoom: 0, top: 0, less: 0, way: BASE_EASE_LU }));

  /**
   * A side's ease: how much scale the view gives up over its base (`less`), and the way (lu) over which it comes back.
   * A base needs the scale that shows its top and little less, so a view the player zoomed out gives up what is missing and
   * a share of the zoom (all of it shrank a base twice; none of it left a pinch at the home base without an answer).
   */
  private easeAt(side: 0 | 1): { readonly less: number; readonly way: number } {
    const L = this.layout;
    const e = this.eases[side]!;
    const top = this.topOf(side);
    if (e.L === L && e.zoom === this.zoom && e.top === top) return e;
    const on = L.device === 'desktop' ? this.desktop2 : this.frame2;
    const full = L.scale * this.zoom;
    const own = baseScaleFor(L, top) * (this.zoom < 1 ? 1 - BASE_ZOOM_SHARE * (1 - this.zoom) : this.zoom);
    const need = on ? Math.max(0, full - own) : 0;
    // At the steepest part of the ease the scale is about `full - MID × less`, and a pointer at the screen's edge moves the
    // view 1 / (1 - 0.75 × width × less / (way × scale²)) times as fast as itself: the way that keeps that at the most.
    const MID = 0.6;
    const k = (0.75 * L.width) / (1 - 1 / BASE_DRAG_MOST);
    const wayFor = (d: number): number => (k * d) / (full - MID * d) ** 2;
    const most = Math.max(1, (WORLD_WIDTH_LU - L.width / full) * BASE_EASE_LANE);
    // the largest `less` whose way is not over `most`: wayFor(d) = most, solved for d
    const b = MID * full + k / (2 * most);
    const less = Math.min(need, (b - Math.sqrt(b * b - (MID * full) ** 2)) / MID ** 2);
    Object.assign(e, { L, zoom: this.zoom, top, less, way: Math.min(most, Math.max(BASE_EASE_LU, wayFor(less))) });
    return e;
  }

  /** The smaller of the scales over the two bases; below the full scale the view zooms along the lane. */
  private get leastScale(): number {
    return this.layout.scale * this.zoom - Math.max(this.easeAt(0).less, this.easeAt(1).less);
  }

  private get zoomsAtBases(): boolean {
    return this.easeAt(0).less > 0 || this.easeAt(1).less > 0;
  }

  /** The scale with the centre at `x`: the layout's with the player's zoom, easing to a base's own toward its end of the lane. */
  private scaleAt(x: number): number {
    const full = this.layout.scale * this.zoom;
    if (!this.zoomsAtBases) return full;
    const { lo, hi } = this.ends();
    const less = (side: 0 | 1, way: number): number => {
      const e = this.easeAt(side);
      return e.less * (1 - easeInOut(way / e.way));
    };
    return full - Math.max(less(0, x - lo), less(1, hi - x));
  }

  /** The centres that show the world's ends, at the scale used there (past each other when the whole world fits). */
  private ends(): { lo: number; hi: number } {
    const full = this.layout.scale * this.zoom;
    const half = (side: 0 | 1): number => this.layout.width / (full - this.easeAt(side).less) / 2;
    return { lo: WORLD_LEFT_LU + half(0), hi: WORLD_RIGHT_LU - half(1) };
  }

  /** Visible world width V (lu). */
  get viewLu(): number {
    return this.layout.width / this.scale;
  }

  /** The lowest and highest allowed centre (equal when the whole world fits). */
  bounds(): { lo: number; hi: number } {
    const { lo, hi } = this.ends();
    if (lo >= hi) return { lo: WORLD_MID_LU, hi: WORLD_MID_LU };
    return { lo, hi };
  }

  /** Clamps a centre x to the allowed range. */
  clampX(x: number): number {
    const b = this.bounds();
    return Math.min(b.hi, Math.max(b.lo, x));
  }

  /** The visible world range [left, right] (lu), without any push. */
  viewRange(): { left: number; right: number } {
    const half = this.viewLu / 2;
    return { left: this.centerX - half, right: this.centerX + half };
  }

  /** True when world x lies inside the view (plus `marginLu` on each side). */
  inView(x: number, marginLu = 0): boolean {
    const r = this.viewRange();
    return x >= r.left - marginLu && x <= r.right + marginLu;
  }

  /** The opening view: the home base at its screen edge (A17.4). */
  homeX(): number {
    const b = this.bounds();
    return this.homeSide === 0 ? b.lo : b.hi;
  }

  /** Sets the player's side and jumps to the opening view with follow on. */
  setHome(side: 0 | 1): void {
    this.homeSide = side;
    this.centerX = this.homeX();
    this.mode = 'follow';
    this.ease = null;
    this.engaged = false;
    this.vel = 0;
  }

  setZoom(z: number): void {
    const max = Math.max(1, Math.min(CAMERA.zoomMax, this.maxZoom));
    // A view that stood at an end stays there: zoomed out and in again, the home base slid 60 px off the screen.
    const keep = this.keepingEnds(() => {
      this.zoom = Math.min(max, Math.max(CAMERA.zoomMin, z));
    });
    this.centerX = keep(this.centerX);
  }

  /** Double tap: zoom back to 1 and follow at once (A17.4). */
  reset(): void {
    this.setZoom(1);
    this.resumeFollow(true);
  }

  /** Sets the follow target: a centre x, or null for the opening view. */
  follow(x: number | null): void {
    this.target = x;
  }

  /** The follow target centre, clamped (where follow is heading). */
  followTarget(): number {
    return this.clampX(this.target ?? this.homeX());
  }

  get following(): boolean {
    return this.mode === 'follow' && !this.locked;
  }

  hold(key: CameraHold, on: boolean): void {
    // A power drag, a minimap press or a lane press ends a moment (and a lean-in) at once (MR-80).
    if (on && key !== 'popover' && key !== 'tutorial') {
      this.endMoment();
      this.endLean();
    }
    if (on) this.holds.add(key);
    else this.holds.delete(key);
  }

  isHeld(key: CameraHold): boolean {
    return this.holds.has(key);
  }

  // ------------------------------------------------------------------------------------------
  // Manual input
  // ------------------------------------------------------------------------------------------

  private manual(): void {
    this.endMoment();
    this.endLean();
    this.mode = 'manual';
    this.idleMs = 0;
    this.engaged = false;
    this.vel = 0;
    this.manualSeq++;
    if (this.ease && this.ease.kind !== 'jump') this.ease = null;
  }

  // ------------------------------------------------------------------------------------------
  // Moments (MR-80)
  // ------------------------------------------------------------------------------------------

  /** A moment in progress: the framed centre, its time, and where a Manual camera returns to. */
  private moment: { x: number; t: number; ms: number; back: number | null } | null = null;

  /** True while a moment frames something (tests, the view). */
  get inMoment(): boolean {
    return this.moment !== null;
  }

  /**
   * Frames world x for a moment (your evolve, MR-80): pans there (500 ms) and pushes in, for at most
   * 3 s, then returns. Returns false (nothing happens) when the player is working the camera: a drag,
   * or Manual input in the last 2 s; the caller shows the minimap flash instead.
   */
  frameMoment(x: number, push: CameraPush): boolean {
    if (this.locked || this.dragging) return false;
    if (this.mode === 'manual' && this.idleMs < CAMERA.momentQuietMs) return false;
    const cx = this.clampX(x);
    const ms = Math.min(CAMERA.momentMaxMs, push.inMs + push.holdMs);
    this.moment = { x: cx, t: 0, ms, back: this.mode === 'manual' ? this.centerX : null };
    this.fling = 0;
    this.vel = 0;
    if (Math.abs(cx - this.centerX) > 1) this.startEase(cx, CAMERA.momentPanMs, this.mode, 'jump');
    this.pushTo({ ...push, holdMs: Math.max(0, ms - push.inMs), keepTop: this.desktop2 && this.layout.device === 'desktop' });
    return true;
  }

  /** Ends a moment now (any camera input): the push is dropped and the camera is the player's. */
  private endMoment(): void {
    if (!this.moment) return;
    this.moment = null;
    this.push = null;
    if (this.ease?.kind === 'jump' && !this.locked) this.ease = null;
  }

  /** A drag starts (after the 10 px threshold) with the press at `atPx` (view-local CSS px; the middle when not given). */
  dragStart(atPx: number = this.layout.width / 2): void {
    if (this.locked) return;
    this.manual();
    this.ease = null;
    this.fling = 0;
    this.dragging = true;
    this.rawX = this.centerX;
    this.grabPx = atPx - this.layout.width / 2;
    this.grabX = this.centerX + this.grabPx / this.scale;
    this.hold('pointer', true);
  }

  /** The pointer moved `dxPx` CSS px while dragging: the world follows the pointer 1:1. */
  dragBy(dxPx: number): void {
    if (this.locked || !this.dragging) return;
    this.manual();
    this.grabPx += dxPx;
    if (this.zoomsAtBases) this.rawX = this.centreHolding(this.grabPx);
    else this.rawX -= dxPx / this.scale;
    this.centerX = this.rubber(this.rawX);
  }

  /**
   * The centre that puts the grabbed spot `px` from the middle while the scale eases (new framing): it solves
   * `x + px / scaleAt(x) = grabX`. The left side grows with x for every pointer on the screen (`BASE_DRAG_MOST` keeps the
   * ease that gentle), so there is one answer and it depends on the pointer's place alone: no drift, no jump.
   */
  private centreHolding(px: number): number {
    const a = this.grabX - px / this.leastScale;
    const b = this.grabX - px / (this.layout.scale * this.zoom);
    let lo = Math.min(a, b);
    let hi = Math.max(a, b);
    for (let i = 0; i < 30; i++) {
      const mid = (lo + hi) / 2;
      if (mid + px / this.scaleAt(mid) < this.grabX) lo = mid;
      else hi = mid;
    }
    return (lo + hi) / 2;
  }

  /** The drag ended; `vPxPerSec` is the pointer's release velocity (0 for no swipe). */
  dragEnd(vPxPerSec: number): void {
    if (!this.dragging) return;
    this.dragging = false;
    this.hold('pointer', false);
    this.idleMs = 0;
    // the swipe goes on at the speed the view had under the finger
    const luPerPx = this.zoomsAtBases ? this.centreHolding(this.grabPx + 0.5) - this.centreHolding(this.grabPx - 0.5) : -1 / this.scale;
    const v = vPxPerSec * luPerPx;
    this.fling = this.reduceMotion ? 0 : Math.max(-CAMERA.flingMaxLuPerSec, Math.min(CAMERA.flingMaxLuPerSec, v));
    if (Math.abs(this.fling) < CAMERA.flingStopLuPerSec) this.fling = 0;
    this.springBack();
  }

  /** Mouse wheel or trackpad: pans by `dxPx` CSS px of screen distance. */
  wheel(dxPx: number): void {
    if (this.locked || dxPx === 0) return;
    this.manual();
    this.ease = null;
    this.fling = 0;
    this.centerX = this.clampX(this.centerX + dxPx / this.scale);
  }

  /** ← / → held (dir) or released (0); Shift pans twice as fast. */
  setKeys(dir: -1 | 0 | 1, fast: boolean): void {
    if (this.locked) return;
    this.keyFast = fast;
    if (dir !== 0 && this.keyDir !== dir) this.keySpeed = 0;
    this.keyDir = dir;
    if (dir !== 0) {
      this.manual();
      this.ease = null;
      this.fling = 0;
    }
  }

  /** Edge scroll speed (lu/s, signed), 0 when the pointer is not at an edge. */
  setEdge(luPerSec: number): void {
    if (this.locked) return;
    this.edgeSpeed = luPerSec;
    if (luPerSec !== 0) {
      if (this.mode !== 'manual') this.manual();
      this.ease = null;
      this.fling = 0;
    }
  }

  /** Eases to centre x (clamped) and stays Manual (base button, minimap tap, badge tap). */
  jumpTo(x: number, ms: number = CAMERA.jumpMs): void {
    if (this.locked) return;
    this.manual();
    this.fling = 0;
    this.startEase(this.clampX(x), ms, 'manual', 'jump');
  }

  /** Moves the centre to x at once (minimap scrub). */
  scrubTo(x: number): void {
    if (this.locked) return;
    this.manual();
    this.ease = null;
    this.fling = 0;
    this.centerX = this.clampX(x);
  }

  /** Base button, H or Home: the opening view, Manual (A17.4). */
  jumpHome(): void {
    this.jumpTo(this.homeX());
  }

  /**
   * Front button, J or End (A17.4): eases to the follow target and turns follow on; with the Auto
   * camera setting off it jumps once and stays Manual.
   */
  jumpFront(): void {
    if (this.locked) return;
    this.fling = 0;
    this.keyDir = 0;
    this.edgeSpeed = 0;
    if (this.autoCamera) {
      this.resumeFollow(true);
      return;
    }
    this.manual();
    this.startEase(this.followTarget(), CAMERA.jumpMs, 'manual', 'jump');
  }

  /** Turns follow back on, easing into it (A17.4: 600 ms, or the 350 ms jump for a button). */
  resumeFollow(fromButton = false): void {
    if (this.locked) return;
    if (fromButton) this.endMoment();
    this.fling = 0;
    this.engaged = false;
    this.vel = 0;
    this.idleMs = 0;
    const ms = fromButton ? CAMERA.jumpMs : CAMERA.resumeMs;
    this.mode = 'follow';
    this.ease = { from: this.centerX, to: this.followTarget(), t: 0, ms: this.easeMs(ms), then: 'follow', kind: 'resume' };
  }

  /** A destroyed base (A12): pan to x over 500 ms and hold there; no input or follow afterwards. */
  lockOn(x: number): void {
    this.fling = 0;
    this.keyDir = 0;
    this.edgeSpeed = 0;
    this.dragging = false;
    this.startEase(this.clampX(x), CAMERA.momentPanMs, 'manual', 'jump');
    this.locked = true;
  }

  get isLocked(): boolean {
    return this.locked;
  }

  private easeMs(ms: number): number {
    return this.reduceMotion ? Math.min(ms, CAMERA.reduceMotionEaseMs) : ms;
  }

  private startEase(to: number, ms: number, then: CameraMode, kind: Ease['kind']): void {
    this.ease = { from: this.centerX, to, t: 0, ms: this.easeMs(ms), then, kind };
  }

  /** The rubber band: past an end, the view moves at most 40 px further, with resistance. */
  private rubber(x: number): number {
    const b = this.bounds();
    if (this.reduceMotion) return Math.min(b.hi, Math.max(b.lo, x));
    const r = CAMERA.rubberPx / this.scale;
    if (x < b.lo) return b.lo - r * (1 - Math.exp(-(b.lo - x) / r));
    if (x > b.hi) return b.hi + r * (1 - Math.exp(-(x - b.hi) / r));
    return x;
  }

  private springBack(): void {
    const c = this.clampX(this.centerX);
    if (Math.abs(c - this.centerX) > 0.01) {
      this.fling = 0;
      this.startEase(c, CAMERA.rubberBackMs, this.mode, 'rubber');
    }
  }

  // ------------------------------------------------------------------------------------------
  // Pushes (A12 moments)
  // ------------------------------------------------------------------------------------------

  /** Starts a camera moment (evolve push-in, base destroyed). A new push replaces the current one (a lean-in too). */
  pushTo(p: CameraPush): void {
    this.push = p;
    this.pushMs = 0;
    this.leaning = false;
  }

  /** A lean-in is running (queue item 38 A6). */
  private leaning = false;

  /**
   * A gentle lean-in toward a big fight (queue item 38 A6, wide screens): a small push (about 1.08x) for a few
   * seconds, by MR-80's rules: only while the camera follows on its own (never while the player works it: a drag, a
   * held pointer or power, Manual input, an ease under way; never during a moment or another push, never locked),
   * never with Reduce motion. Any camera input eases it out at once (`LEAN_RELEASE_MS`). Returns true when it starts.
   */
  lean(p: CameraPush): boolean {
    if (this.reduceMotion || this.locked || this.dragging || this.mode !== 'follow' || this.ease || this.holds.size > 0 || this.moment || this.push) return false;
    this.pushTo(p);
    this.leaning = true;
    return true;
  }

  /** True while a lean-in shows (tests, the view). */
  get isLeaning(): boolean {
    return this.leaning && this.push !== null;
  }

  /** Camera input ends a lean-in: it eases out from where it is. */
  private endLean(): void {
    if (!this.leaning) return;
    this.leaning = false;
    this.release(LEAN_RELEASE_MS);
  }

  /** Ends a held push (eases out over `outMs`, or 500 ms). */
  release(outMs = 500): void {
    if (!this.push) return;
    const a = pushAmount(this.push, this.pushMs);
    // Restart as an out-only push from the current amount (at the point of its ease-out that shows `a`; never at 0 ms,
    // which reads as a push not started yet).
    this.push = { ...this.push, inMs: 0, holdMs: 0, outMs };
    this.pushMs = Math.max(0.001, outPhaseFor(a) * outMs);
    if (a <= 0) this.push = null;
  }

  /**
   * A camera punch (A12 base destroyed): the view kicks in by `zoom` (0.07 = 7%) in about 70 ms and
   * springs back over `ms`, with a small undershoot, around the push focus (else the screen centre).
   */
  punch(zoom: number, ms: number): void {
    if (this.reduceMotion || !(zoom > 0) || !(ms > 0)) return;
    this.punchZoom = zoom;
    this.punchMs = ms;
    this.punchT = 0;
  }

  /** The punch's zoom multiplier right now (1 = none). */
  get punchScale(): number {
    if (this.punchMs <= 0) return 1;
    const t = this.punchT;
    const rise = 70;
    let env: number;
    if (t < rise) {
      const u = t / rise;
      env = 1 - (1 - u) * (1 - u);
    } else {
      const u = Math.min(1, (t - rise) / Math.max(1, this.punchMs - rise));
      env = Math.exp(-4.2 * u) * Math.cos(Math.PI * 1.35 * u);
    }
    return 1 + this.punchZoom * env;
  }

  /** The current push amount, 0..1 (tests, dev pages). */
  get pushed(): number {
    return this.push ? pushAmount(this.push, this.pushMs) : 0;
  }

  // ------------------------------------------------------------------------------------------
  // Frame update
  // ------------------------------------------------------------------------------------------

  /** `dtMs` is real time (the camera moves while paused); `gameSpeed` scales the follow cap. */
  update(dtMs: number, gameSpeed = 1): void {
    const dtRaw = Math.max(0, dtMs);
    const dt = dtRaw / 1000;
    if (this.punchMs > 0) {
      this.punchT += dtRaw;
      if (this.punchT >= this.punchMs) this.punchMs = 0;
    }
    if (this.push) {
      this.pushMs += dtRaw;
      const p = this.push;
      if (p.outMs > 0 && this.pushMs >= p.inMs + p.holdMs + p.outMs) this.push = null;
    }
    if (!this.push) this.leaning = false;
    this.moveTops(dtRaw);
    if (this.moment) {
      const mo = this.moment;
      mo.t += dtRaw;
      if (mo.t >= mo.ms) {
        // The moment is over: follow picks the fight up again (its spring), a Manual camera eases back.
        this.moment = null;
        if (mo.back !== null && !this.locked) this.startEase(this.clampX(mo.back), CAMERA.momentPanMs, 'manual', 'jump');
      }
    }
    if (this.ease) {
      const e = this.ease;
      e.t += dtRaw;
      // A resume eases toward the live target, so it lands exactly where follow continues.
      if (e.kind === 'resume') e.to = this.followTarget();
      const k = e.t / Math.max(1, e.ms);
      // Where a base zooms the view out (phones), a fast start would pass the whole zoom in 4-5 frames (review round 3).
      const soft = e.kind === 'resume' || (e.kind !== 'rubber' && this.zoomsAtBases);
      this.centerX = e.from + (e.to - e.from) * (soft ? easeInOut(k) : easeOutCubic(k));
      if (k >= 1) {
        this.centerX = e.to;
        this.ease = null;
        this.mode = e.then;
        this.idleMs = 0;
      }
      if (e.kind !== 'rubber') return;
    }
    if (this.locked) return;
    if (this.mode === 'manual') this.updateManual(dtRaw, dt);
    else this.updateFollow(dt, gameSpeed);
  }

  private updateManual(dtMs: number, dt: number): void {
    let active = this.dragging;
    if (this.keyDir !== 0) {
      const top = this.keyFast ? CAMERA.keyFastLuPerSec : CAMERA.keyLuPerSec;
      this.keySpeed = Math.min(top, this.keySpeed + (top * dtMs) / CAMERA.keyAccelMs);
      this.centerX = this.clampX(this.centerX + this.keyDir * this.keySpeed * dt);
      active = true;
    } else {
      this.keySpeed = 0;
    }
    if (this.edgeSpeed !== 0) {
      this.centerX = this.clampX(this.centerX + this.edgeSpeed * dt);
      active = true;
    }
    if (this.fling !== 0 && !this.dragging) {
      const next = this.centerX + this.fling * dt;
      const c = this.clampX(next);
      this.centerX = c;
      this.fling = c !== next ? 0 : this.fling * Math.exp(-CAMERA.flingDecayPerSec * dt);
      if (Math.abs(this.fling) < CAMERA.flingStopLuPerSec) this.fling = 0;
      active = true;
    }
    if (!this.dragging && !this.ease) this.centerX = this.clampX(this.centerX);
    if (active || this.holds.size > 0 || this.ease) {
      this.idleMs = 0;
      return;
    }
    this.idleMs += dtMs;
    if (this.autoCamera && this.idleMs >= CAMERA.resumeAfterMs) this.resumeFollow(false);
  }

  /**
   * The follow step held to `FOLLOW_ZOOM_PER_FRAME` where a base zooms the view: a front that forms mid-lane pulls the
   * camera out of the base at once, and a small phone would zoom by 9% in one frame. Slow frames get no larger step.
   */
  private calmStep(step: number, dt: number): number {
    const from = this.scale;
    const most = 1 + FOLLOW_ZOOM_PER_FRAME * Math.min(1, dt * 60);
    const fits = (d: number): boolean => {
      const to = this.scaleAt(this.centerX + d);
      return Math.max(to / from, from / to) <= most;
    };
    if (!this.zoomsAtBases || fits(step)) return step;
    let lo = 0;
    let hi = 1;
    for (let i = 0; i < 12; i++) {
      const mid = (lo + hi) / 2;
      if (fits(step * mid)) lo = mid;
      else hi = mid;
    }
    return step * lo;
  }

  private updateFollow(dt: number, gameSpeed: number): void {
    // A moment holds the framing on its point; follow resumes when it ends.
    const target = this.moment ? this.moment.x : this.followTarget();
    const V = this.viewLu;
    const err = target - this.centerX;
    if (!this.engaged && Math.abs(err) > CAMERA.deadZone * V) this.engaged = true;
    if (!this.engaged) {
      this.centerX = this.clampX(this.centerX);
      return;
    }
    const omega = springOmega(this.reduceMotion ? CAMERA.reduceMotionHalfLifeMs : CAMERA.springHalfLifeMs);
    const s = springStep(this.centerX, this.vel, target, omega, dt);
    const cap = CAMERA.followMaxLuPerSec * Math.max(1, gameSpeed);
    const step = Math.max(-cap * dt, Math.min(cap * dt, s.x - this.centerX));
    const slow = this.calmStep(step, dt);
    this.centerX = this.clampX(this.centerX + slow);
    this.vel = slow === step ? Math.max(-cap, Math.min(cap, s.v)) : slow / Math.max(dt, 1e-3);
    // Settled: stop until the target leaves the dead zone again.
    if (Math.abs(target - this.centerX) < 0.5 && Math.abs(this.vel) < 5) {
      this.centerX = this.clampX(target);
      this.engaged = false;
      this.vel = 0;
    }
  }

  // ------------------------------------------------------------------------------------------
  // Transforms
  // ------------------------------------------------------------------------------------------

  /** The transform for the world container (with any camera push applied). */
  transform(): CameraTransform {
    const t = this.pushedTransform();
    const k = this.punchScale;
    if (k === 1) return t;
    // the punch scales about the push focus (the falling base), else the screen centre
    const L = this.layout;
    const fx = this.push ? this.push.x : (L.width / 2 - t.x) / t.scale;
    const fy = this.push ? this.push.y : (L.bandY + L.bandH * 0.5 - t.y) / t.scale;
    const sx = t.x + fx * t.scale;
    const sy = t.y + fy * t.scale;
    const scale = t.scale * k;
    let x = sx - fx * scale;
    const lo = L.width - WORLD_RIGHT_LU * scale;
    const hi = -WORLD_LEFT_LU * scale;
    if (lo <= hi) x = Math.min(hi, Math.max(lo, x));
    return { scale, x, y: Math.min(sy - fy * scale, Math.max(L.groundY, t.y)) };
  }

  private pushedTransform(): CameraTransform {
    const base = this.baseTransform();
    const a = this.push ? pushAmount(this.push, this.pushMs) : 0;
    if (!this.push || a <= 0) return base;
    const p = this.push;
    const L = this.layout;
    if (p.zoom < 1) {
      // A framing pull-back (a destroyed base taller than a phone's band): the ground line stays put,
      // as with the player's own zoom, and the focus slides toward the middle.
      const sx0 = base.x + p.x * base.scale;
      const scale0 = base.scale * (1 + (p.zoom - 1) * a);
      let x0 = sx0 + (L.width / 2 - sx0) * a * 0.6 - p.x * scale0;
      const lo0 = L.width - WORLD_RIGHT_LU * scale0;
      const hi0 = -WORLD_LEFT_LU * scale0;
      if (lo0 <= hi0) x0 = Math.min(hi0, Math.max(lo0, x0));
      return { scale: scale0, x: x0, y: L.groundY };
    }
    // The focus point moves toward the middle of the lane band while the world scales around it.
    const sx = base.x + p.x * base.scale;
    const sy = base.y + p.y * base.scale;
    const qx = sx + (L.width / 2 - sx) * a * 0.6;
    const qy = sy + (L.bandY + L.bandH * 0.52 - sy) * a * 0.5;
    const scale = base.scale * (1 + (p.zoom - 1) * a);
    // Never show past the world's ends (the push must not reveal the canvas background).
    let x = qx - p.x * scale;
    const lo = L.width - WORLD_RIGHT_LU * scale;
    const hi = -WORLD_LEFT_LU * scale;
    if (lo <= hi) x = Math.min(hi, Math.max(lo, x));
    // The push never lowers the ground line under the tray (unit feet stay above HUD chrome, 3.1).
    const y = Math.min(qy - p.y * scale, L.groundY);
    if (!p.keepTop) return { scale, x, y };
    // An evolve on a desktop has free ground over the tray: it takes the room, and the base's top stays under the panels.
    const keep = Math.min(BASE_FLAG_TOP_LU, (base.y - CORNER_PX) / base.scale);
    const floor = Math.max(L.groundY, L.trayY - GROUND_ABOVE_TRAY_PX);
    return { scale, x, y: Math.min(floor, Math.max(y, CORNER_PX + keep * scale)) };
  }

  private baseTransform(): CameraTransform {
    const s = this.scale;
    const L = this.layout;
    return { scale: s, x: L.width / 2 - this.centerX * s, y: L.groundY };
  }

  worldToScreen(x: number, y: number): Pt {
    const t = this.transform();
    return { x: t.x + x * t.scale, y: t.y + y * t.scale };
  }

  screenToWorld(sx: number, sy: number): Pt {
    const t = this.transform();
    return { x: (sx - t.x) / t.scale, y: (sy - t.y) / t.scale };
  }

  /** True when a screen point is inside the lane band. */
  inLaneBand(sy: number): boolean {
    return sy >= this.layout.bandY && sy <= this.layout.bandY + this.layout.bandH;
  }
}
