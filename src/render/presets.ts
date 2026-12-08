/**
 * Graphics presets and the Auto fallback (DESIGN B6 Graphics presets, B16).
 *
 * | Preset | DPR | Particle cap | Parallax layers | Shadows | Legendary auras | Draw call budget |
 * | Lite   | 1   | 300          | 2               | off     | off             | ≤ 40             |
 * | High   | 2   | 1,500        | 3               | on      | on              | ≤ 80             |
 * Auto = High everywhere (owner feedback 2026-10-03: phones looked simple in Lite), dropping to Lite
 * when the average frame time over 3 s exceeds 20 ms (or over 1 s exceeds 40 ms); once it has dropped on a
 * page, the battles after it start at Lite (`AutoVerdict`).
 *
 * The render applies DPR (as a recommendation to the host), the particle cap, shadows and Legendary
 * auras; parallax layers are passed on to whoever builds the art provider.
 */
export type GraphicsSetting = 'auto' | 'high' | 'lite';
export type GraphicsPreset = 'high' | 'lite';

export interface PresetSpec {
  id: GraphicsPreset;
  maxDpr: number;
  particleCap: number;
  parallaxLayers: 2 | 3;
  shadows: boolean;
  legendaryAuras: boolean;
  drawCallBudget: number;
}

export const PRESETS: Record<GraphicsPreset, PresetSpec> = {
  lite: { id: 'lite', maxDpr: 1, particleCap: 300, parallaxLayers: 2, shadows: false, legendaryAuras: false, drawCallBudget: 40 },
  high: { id: 'high', maxDpr: 2, particleCap: 1500, parallaxLayers: 3, shadows: true, legendaryAuras: true, drawCallBudget: 80 },
};

/** The preset a setting starts with. */
export function initialPreset(setting: GraphicsSetting, _isMobile: boolean): GraphicsPreset {
  // Owner feedback 2026-10-03: Auto starts High on phones too; the frame-time monitor drops to Lite.
  if (setting === 'auto') return 'high';
  return setting;
}

/**
 * Particle cap: the preset's cap, never above the device cap from `feel.config.json`
 * (600 mobile, 1,500 desktop; B16).
 */
export function particleCap(preset: GraphicsPreset, isMobile: boolean, caps: { mobile: number; desktop: number }): number {
  return Math.min(PRESETS[preset].particleCap, isMobile ? caps.mobile : caps.desktop);
}

/** Device pixel ratio to render at: capped at 2, and at 1 in Lite (B16). */
export function presetDpr(preset: GraphicsPreset, devicePixelRatio: number): number {
  return Math.max(1, Math.min(PRESETS[preset].maxDpr, devicePixelRatio || 1));
}

export interface AutoPresetOptions {
  /**
   * The preset Auto starts at (default High). The app passes Lite once Auto has dropped in an earlier battle on this
   * page (`AutoVerdict`), so each later battle does not spend its first seconds at High again (RUNTIME job 4).
   */
  start?: GraphicsPreset;
  windowMs?: number;
  limitMs?: number;
  warmupMs?: number;
  /** A severe overrun drops after this much of the window (ms) when the average is over `severe` x the limit. */
  severeAfterMs?: number;
  severe?: number;
}

/**
 * The Auto fallback: watches frame times and drops to Lite once the average over a 3 s window exceeds
 * 20 ms. It never climbs back during a match, so the picture does not flip back and forth. The first
 * `warmupMs` of frames are ignored: the first frames of a battle pay for texture uploads and lazy bakes,
 * which say nothing about the steady frame rate (decision WP5 "Auto warm-up"). A device far over the limit (twice
 * it over the window's first second: under 25 fps) drops then rather than after the full window (RUNTIME job 4: every
 * battle view spent its first 4.5 s at High before, on such a device 2-3 times slower than at Lite).
 */
export class AutoPresetMonitor {
  private samples: { t: number; ms: number }[] = [];
  private now = 0;
  private sum = 0;
  private warm = 0;
  readonly windowMs: number;
  readonly limitMs: number;
  readonly warmupMs: number;
  readonly severeAfterMs: number;
  readonly severe: number;
  preset: GraphicsPreset;

  /** Frame time fed so far (each frame capped at 250 ms), the warm-up included: when a drop came. */
  get elapsedMs(): number {
    return this.warm + this.now;
  }

  constructor(
    readonly setting: GraphicsSetting,
    isMobile: boolean,
    o: AutoPresetOptions = {},
  ) {
    this.windowMs = o.windowMs ?? 3000;
    this.limitMs = o.limitMs ?? 20;
    this.warmupMs = o.warmupMs ?? 1500;
    this.severeAfterMs = o.severeAfterMs ?? 1000;
    this.severe = o.severe ?? 2;
    this.preset = setting === 'auto' && o.start === 'lite' ? 'lite' : initialPreset(setting, isMobile);
  }

  /** Feeds one frame. Returns true when the preset just changed. */
  frame(frameMs: number): boolean {
    if (this.setting !== 'auto' || this.preset === 'lite' || !(frameMs > 0)) return false;
    // Ignore huge gaps (tab switches); they are not rendering cost.
    const ms = Math.min(frameMs, 250);
    if (this.warm < this.warmupMs) {
      this.warm += ms;
      return false;
    }
    this.now += ms;
    this.samples.push({ t: this.now, ms });
    this.sum += ms;
    while (this.samples.length > 0 && (this.samples[0]?.t ?? 0) <= this.now - this.windowMs) {
      this.sum -= this.samples.shift()?.ms ?? 0;
    }
    const avg = this.sum / this.samples.length;
    const full = this.now >= this.windowMs;
    const severe = this.now >= this.severeAfterMs && avg > this.limitMs * this.severe;
    if ((full && avg > this.limitMs) || severe) {
      this.preset = 'lite';
      return true;
    }
    return false;
  }
}

/**
 * A drop to Lite this early in a battle view's frames (frame time, the warm-up included) says the device cannot hold
 * High even in a battle's light opening; one later (a big fight, a hot phone) may be a passing load (`AutoVerdict`).
 */
export const AUTO_VERDICT_EARLY_MS = 20_000;

/**
 * Graphics Auto's verdict on this page (RUNTIME job 4): once a battle view's Auto has dropped to Lite early in its
 * frames (`AUTO_VERDICT_EARLY_MS`), the views made after it start at Lite (`AutoPresetOptions.start`). Before, every
 * battle (a Restart, the next match) started at High again and spent its first seconds there, at 2-3 times the frame
 * time, before it dropped once more. A later drop is not kept: that battle stays Lite as before, the next one tries High
 * again (the owner wants High on phones that can hold it). The page keeps the verdict (a reload measures again); an
 * explicit Graphics setting never reads it.
 */
export class AutoVerdict {
  private lite = false;

  /** The preset a new battle view's Auto starts at. */
  get start(): GraphicsPreset {
    return this.lite ? 'lite' : 'high';
  }

  /** A battle view's preset changed (only Auto changes it, and only down to Lite) after `afterMs` of its frames. */
  note(preset: GraphicsPreset, afterMs = 0): void {
    if (preset === 'lite' && afterMs <= AUTO_VERDICT_EARLY_MS) this.lite = true;
  }
}

/** A best-effort mobile check for the host (coarse pointer or a small touch screen). */
export function detectMobile(): boolean {
  if (typeof window === 'undefined') return false;
  const coarse = typeof window.matchMedia === 'function' && window.matchMedia('(pointer: coarse)').matches;
  const small = Math.min(window.screen?.width ?? 1920, window.screen?.height ?? 1080) < 820;
  return coarse && small;
}
