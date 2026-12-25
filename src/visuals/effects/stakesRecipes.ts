/**
 * Show the stakes (queue item 58, change 2): the lane decals that draw the rules deciding a match.
 *
 * - `fx.band_last_stand`: Last Stand's reach in front of a gate (A2.11, 450 lu). `armed` 0 = the warning (a dashed
 *   edge and a light hatch, the base is near the threshold), 1 = armed (a solid edge with stakes, a denser hatch and
 *   the horn at its edge), 2 = charging (the hatch sweeps outward, the last second before the blast).
 * - `fx.band_gate_fall`: the falling gate (A16.4, 300 lu): faint cracks in the ground that grow out from the gate.
 * - `fx.siege_line`: the Siege rope at mid-lane (A2.10.2), a twisted rope pegged across the ground, with the dead
 *   band (`deadBand` lu) as a light strip.
 * - `fx.siege_front`: a side's rope front, a small chevron in its team colour at the ground's front edge.
 *
 * Options (numbers): `side` (team tint), `dir` (+1 / −1: from the gate into the lane), `length` (lu), `armed`,
 * `deadBand`, `reduce` and `lite` (1: no motion, the decal is drawn finished; lite also draws fewer strokes). Ground
 * decals under the troops, drawn as hatch and cracks, never glow (ai-tells ART-8); team hue only on the side's own
 * band and front, the rest in bone and ink (A11 colour rule). They stay until the battle view takes them away
 * (it fades their root); `durationMs` only bounds them (default an hour).
 */
import { Graphics } from 'pixi.js';
import type { CosmeticRng } from '@/core/rng';
import type { CustomFx, CustomFxContext, FxRecipe } from './recipes';

/** The ground strip the decals cover (world y, lu): just outside the depth rows troops stand on (−34 … 28). */
export const STAKES_GROUND_TOP = -42;
export const STAKES_GROUND_BOTTOM = 36;
const INK = 0x1b1330;
const BONE = 0xe8dcc0;
const PARCHMENT = 0xf2e8d0;
const ROPE = 0xc9b48a;

const easeOut = (t: number): number => 1 - (1 - t) * (1 - t) * (1 - t);
const backOut = (t: number): number => {
  const s = 1.7;
  const u = t - 1;
  return 1 + (s + 1) * u * u * u + s * u * u;
};
const clamp01 = (t: number): number => (t < 0 ? 0 : t > 1 ? 1 : t);

function mixWhite(c: number, t: number): number {
  const m = (v: number): number => Math.round(v + (255 - v) * t);
  return (m((c >> 16) & 255) << 16) | (m((c >> 8) & 255) << 8) | m(c & 255);
}

function shade(c: number, t: number): number {
  const m = (v: number): number => Math.round(v * (1 - t));
  return (m((c >> 16) & 255) << 16) | (m((c >> 8) & 255) << 8) | m(c & 255);
}

/** A dashed segment from (x0, y0) to (x1, y1). */
function dashed(g: Graphics, x0: number, y0: number, x1: number, y1: number, dash: number, gap: number, phase = 0): void {
  const len = Math.hypot(x1 - x0, y1 - y0);
  if (len <= 0) return;
  const ux = (x1 - x0) / len;
  const uy = (y1 - y0) / len;
  for (let d = -phase; d < len; d += dash + gap) {
    const a = Math.max(0, d);
    const b = Math.min(len, d + dash);
    if (b <= a) continue;
    g.moveTo(x0 + ux * a, y0 + uy * a).lineTo(x0 + ux * b, y0 + uy * b);
  }
}

/**
 * Diagonal hatch inside the box [xa, xb] × [top, bottom]: parallel strokes leaning toward the gate, `step` lu
 * apart; each stroke is clipped to the box (no mask).
 */
function hatch(g: Graphics, xa: number, xb: number, top: number, bottom: number, step: number, lean: number): void {
  const lo = Math.min(xa, xb);
  const hi = Math.max(xa, xb);
  const h = bottom - top;
  // a stroke runs from (x, bottom) to (x + lean·h, top)
  const k = lean * h;
  for (let x = lo - Math.abs(k) - step; x <= hi + step; x += step) {
    let x0 = x;
    let y0 = bottom;
    let x1 = x + k;
    let y1 = top;
    const clip = (xe: number, keepStart: boolean): void => {
      const t = (xe - x0) / (x1 - x0);
      const y = y0 + (y1 - y0) * t;
      if (keepStart) {
        x1 = xe;
        y1 = y;
      } else {
        x0 = xe;
        y0 = y;
      }
    };
    if (x1 === x0) {
      if (x0 < lo || x0 > hi) continue;
    } else {
      if (Math.max(x0, x1) < lo || Math.min(x0, x1) > hi) continue;
      if (x0 < lo) clip(lo, false);
      if (x1 < lo) clip(lo, true);
      if (x0 > hi) clip(hi, false);
      if (x1 > hi) clip(hi, true);
    }
    g.moveTo(x0, y0).lineTo(x1, y1);
  }
}

/** The horn of Last Stand (A2.11), a small curved war horn with a band and a mouth, drawn at (x, y). */
function horn(g: Graphics, x: number, y: number, s: number, dir: number, color: number): void {
  const d = dir;
  const pts = [
    [-9, 4],
    [-4, 1],
    [2, -2],
    [7, -7],
    [10, -12],
  ];
  // body: a tapering curve, thick at the mouth
  g.moveTo(x + pts[0]![0]! * s * d, y + pts[0]![1]! * s);
  for (const [px, py] of pts.slice(1)) g.lineTo(x + px! * s * d, y + py! * s);
  g.stroke({ width: 7 * s, color: INK, alpha: 0.55, cap: 'round', join: 'round' });
  g.moveTo(x + pts[0]![0]! * s * d, y + pts[0]![1]! * s);
  for (const [px, py] of pts.slice(1)) g.lineTo(x + px! * s * d, y + py! * s);
  g.stroke({ width: 4.2 * s, color: PARCHMENT, alpha: 1, cap: 'round', join: 'round' });
  // the mouth
  g.ellipse(x + 10.5 * s * d, y - 13 * s, 4.2 * s, 3 * s).fill({ color: PARCHMENT }).stroke({ width: 1.6 * s, color: INK, alpha: 0.7 });
  // a band in the side's colour
  g.moveTo(x + 1 * s * d, y - 4.6 * s).lineTo(x + 3.6 * s * d, y + 0.4 * s).stroke({ width: 2.4 * s, color, alpha: 1 });
}

/**
 * A decal lasts until the view fades it away; `durationMs` (default an hour, longer than any war) only bounds it,
 * as the signature loops do (`signatureRecipes.ts` BandFx), so a stray one cannot live forever.
 */
const DEFAULT_LIFE_MS = 3_600_000;
const lifeOf = (o: Record<string, number>): number => Math.max(1, o['durationMs'] ?? DEFAULT_LIFE_MS);
/** How far the armed band's marker post rises above the back of the ground strip (lu): clear of troops' heads. */
const POST_LU = 58;

class LastStandBand implements CustomFx {
  private readonly g = new Graphics();
  private t = 0;
  private readonly life: number;
  private readonly len: number;
  private readonly dir: number;
  private readonly armed: number;
  private readonly color: number;
  private readonly still: boolean;
  private readonly lite: boolean;

  constructor(ctx: CustomFxContext) {
    this.life = lifeOf(ctx.o);
    this.len = Math.max(40, ctx.o['length'] ?? 450);
    this.dir = (ctx.o['dir'] ?? 1) < 0 ? -1 : 1;
    this.armed = ctx.o['armed'] ?? 0;
    this.color = ctx.teamColor(ctx.o['side'] ?? 1);
    this.still = (ctx.o['reduce'] ?? 0) > 0 || (ctx.o['lite'] ?? 0) > 0;
    this.lite = (ctx.o['lite'] ?? 0) > 0;
    ctx.layer.addChild(this.g);
    this.draw();
  }

  get done(): boolean {
    return this.t >= this.life;
  }

  update(dtMs: number): void {
    this.t += dtMs;
    // the intro runs once; afterwards only the charging sweep moves
    if (this.still) return;
    if (this.t < 700 || this.armed >= 2) this.draw();
  }

  destroy(): void {
    this.g.destroy();
  }

  private draw(): void {
    const g = this.g;
    g.clear();
    const d = this.dir;
    const top = STAKES_GROUND_TOP;
    const bottom = STAKES_GROUND_BOTTOM;
    const armed = this.armed >= 1;
    // intro: the band unrolls from the gate (420 ms), then the edge stamps down (280 ms)
    const grow = this.still ? 1 : easeOut(clamp01(this.t / 420));
    const stamp = this.still ? 1 : clamp01((this.t - 300) / 280);
    const L = this.len * grow;
    const light = mixWhite(this.color, 0.35);
    // wash: darker toward the edge, so the reach reads as "up to here"
    const slices = this.lite ? 3 : 6;
    for (let i = 0; i < slices; i++) {
      const a = (i / slices) * L;
      const b = ((i + 1) / slices) * L;
      const k = (i + 1) / slices;
      const alpha = armed ? 0.08 + 0.16 * k * k : 0.04 + 0.08 * k * k;
      g.rect(Math.min(a * d, b * d), top, Math.abs(b - a) + 0.5, bottom - top).fill({ color: this.color, alpha });
    }
    // hatch: denser and stronger when armed; while charging a bright stripe sweeps outward
    const step = armed ? 20 : 30;
    hatch(g, 0, L * d, top, bottom, step, -0.32 * d);
    g.stroke({ width: armed ? 3.4 : 2.4, color: light, alpha: armed ? 0.4 : 0.2 });
    if (this.armed >= 2 && !this.still) {
      const k = (this.t % 500) / 500;
      const x = k * L;
      g.rect(Math.min((x - 40) * d, x * d), top, 40, bottom - top).fill({ color: mixWhite(this.color, 0.6), alpha: 0.22 * (1 - k) });
    }
    // the long sides of the band: thin rules (dashed while only a warning)
    const side = (y: number): void => {
      if (armed) g.moveTo(0, y).lineTo(L * d, y);
      else dashed(g, 0, y, L * d, y, 14, 10);
    };
    side(top);
    side(bottom);
    g.stroke({ width: 1.6, color: light, alpha: armed ? 0.55 : 0.4 });
    if (stamp <= 0) return;
    // the edge: what the band says ("the blast reaches up to here"); ink under a team stroke
    const ex = L * d;
    const w = (armed ? 4 : 3) * (this.still ? 1 : 0.6 + 0.4 * backOut(stamp));
    const e = (): void => {
      if (armed) g.moveTo(ex, top - 4).lineTo(ex, bottom + 4);
      else dashed(g, ex, top - 4, ex, bottom + 4, 9, 7);
    };
    e();
    g.stroke({ width: w + 4, color: INK, alpha: 0.4 * stamp, cap: 'round' });
    e();
    g.stroke({ width: w, color: armed ? light : mixWhite(this.color, 0.15), alpha: 0.95 * stamp, cap: 'round' });
    if (!armed) return;
    // stakes along the edge, leaning toward the lane, and the horn above it
    for (const y of [top + 6, (top + bottom) / 2, bottom - 6]) {
      g.moveTo(ex, y).lineTo(ex + 7 * d, y - 9).stroke({ width: 4.5, color: INK, alpha: 0.45 * stamp, cap: 'round' });
      g.moveTo(ex, y).lineTo(ex + 7 * d, y - 9).stroke({ width: 2.4, color: shade(PARCHMENT, 0.08), alpha: stamp, cap: 'round' });
    }
    // a marker post at the edge that stands above the crowd (troops hide the ground band in a push), the horn on it
    const pop = this.still ? 1 : backOut(clamp01((this.t - 380) / 320));
    if (pop > 0) {
      const py = bottom - (bottom - (top - POST_LU)) * pop;
      g.moveTo(ex, bottom + 2).lineTo(ex, py).stroke({ width: 6, color: INK, alpha: 0.5, cap: 'round' });
      g.moveTo(ex, bottom + 2).lineTo(ex, py).stroke({ width: 3, color: shade(PARCHMENT, 0.12), alpha: 1, cap: 'round' });
      // a pennant in the side's colour, pointing into the lane (where the blast reaches from)
      const fy = py + 3;
      g.poly([ex, fy, ex + 22 * d * pop, fy + 6, ex, fy + 12]).fill({ color: this.color }).stroke({ width: 1.6, color: INK, alpha: 0.7, join: 'round' });
      horn(g, ex - 2 * d, py - 2, 1.2 * pop, d, this.color);
    }
  }
}

/** Seeded crack polylines from a gate: each starts near the gate's edge and wanders into the lane. */
interface Crack {
  pts: { x: number; y: number }[];
  /** How far along the band it starts to grow (0-1), so the cracks spread outward. */
  at: number;
}

function makeCracks(rng: CosmeticRng, len: number, n: number): Crack[] {
  const out: Crack[] = [];
  for (let i = 0; i < n; i++) {
    const x0 = rng.next() * len * 0.85;
    const y0 = STAKES_GROUND_TOP + 6 + rng.next() * (STAKES_GROUND_BOTTOM - STAKES_GROUND_TOP - 12);
    const pts = [{ x: x0, y: y0 }];
    let x = x0;
    let y = y0;
    const segs = 3 + Math.floor(rng.next() * 3);
    for (let s = 0; s < segs; s++) {
      x += 10 + rng.next() * 22;
      y += (rng.next() - 0.5) * 16;
      y = Math.max(STAKES_GROUND_TOP + 2, Math.min(STAKES_GROUND_BOTTOM - 2, y));
      if (x > len) break;
      pts.push({ x, y });
    }
    out.push({ pts, at: x0 / len });
  }
  return out;
}

class GateFallBand implements CustomFx {
  private readonly g = new Graphics();
  private t = 0;
  private readonly life: number;
  private readonly len: number;
  private readonly dir: number;
  private readonly still: boolean;
  private readonly cracks: Crack[];

  constructor(ctx: CustomFxContext) {
    this.life = lifeOf(ctx.o);
    this.len = Math.max(40, ctx.o['length'] ?? 300);
    this.dir = (ctx.o['dir'] ?? 1) < 0 ? -1 : 1;
    this.still = (ctx.o['reduce'] ?? 0) > 0 || (ctx.o['lite'] ?? 0) > 0;
    this.cracks = makeCracks(ctx.rng, this.len, (ctx.o['lite'] ?? 0) > 0 ? 6 : 11);
    ctx.layer.addChild(this.g);
    this.draw();
  }

  get done(): boolean {
    return this.t >= this.life;
  }

  update(dtMs: number): void {
    this.t += dtMs;
    if (!this.still && this.t < 1000) this.draw();
  }

  destroy(): void {
    this.g.destroy();
  }

  private draw(): void {
    const g = this.g;
    g.clear();
    const d = this.dir;
    const top = STAKES_GROUND_TOP;
    const bottom = STAKES_GROUND_BOTTOM;
    const grow = this.still ? 1 : easeOut(clamp01(this.t / 900));
    const L = this.len;
    // a shadowed wash, darkest at the gate (the walls are what pays); ink, since bone vanishes on light dirt
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * L * grow;
      const b = ((i + 1) / 4) * L * grow;
      g.rect(Math.min(a * d, b * d), top, Math.abs(b - a) + 0.5, bottom - top).fill({ color: INK, alpha: 0.12 - 0.022 * i });
    }
    // cracks: ink with a light lip on one side, as if the ground split
    for (const c of this.cracks) {
      const k = clamp01((grow - c.at * 0.8) / 0.35);
      if (k <= 0 || c.pts.length < 2) continue;
      const n = 1 + (c.pts.length - 1) * k;
      const draw = (dy: number): void => {
        const p0 = c.pts[0]!;
        g.moveTo(p0.x * d, p0.y + dy);
        for (let i = 1; i < n && i < c.pts.length; i++) {
          const p = c.pts[i]!;
          const q = c.pts[i - 1]!;
          const f = Math.min(1, n - i);
          g.lineTo((q.x + (p.x - q.x) * f) * d, q.y + (p.y - q.y) * f + dy);
        }
      };
      draw(1.6);
      g.stroke({ width: 2, color: PARCHMENT, alpha: 0.5 });
      draw(0);
      g.stroke({ width: 2.8, color: INK, alpha: 0.6, join: 'round', cap: 'round' });
    }
    // the band's end: a broken rule where the cost stops
    if (grow > 0.95) {
      const ex = L * d;
      dashed(g, ex, top, ex, bottom, 6, 5);
      g.stroke({ width: 3.6, color: INK, alpha: 0.45 });
      dashed(g, ex, top, ex, bottom, 6, 5);
      g.stroke({ width: 1.8, color: BONE, alpha: 0.6 });
    }
  }
}

class SiegeLine implements CustomFx {
  private readonly g = new Graphics();
  private t = 0;
  private readonly life: number;
  private readonly still: boolean;
  private readonly band: number;

  constructor(ctx: CustomFxContext) {
    this.life = lifeOf(ctx.o);
    this.still = (ctx.o['reduce'] ?? 0) > 0 || (ctx.o['lite'] ?? 0) > 0;
    this.band = Math.max(0, ctx.o['deadBand'] ?? 40);
    ctx.layer.addChild(this.g);
    this.draw();
  }

  get done(): boolean {
    return this.t >= this.life;
  }

  update(dtMs: number): void {
    this.t += dtMs;
    if (!this.still && this.t < 900) this.draw();
  }

  destroy(): void {
    this.g.destroy();
  }

  private draw(): void {
    const g = this.g;
    g.clear();
    const top = STAKES_GROUND_TOP - 4;
    const bottom = STAKES_GROUND_BOTTOM + 4;
    const k = this.still ? 1 : easeOut(clamp01(this.t / 600));
    const yEnd = top + (bottom - top) * k;
    const hb = this.band / 2;
    // the dead band: within it both sides crumble
    g.rect(-hb, top, this.band, (bottom - top) * k).fill({ color: BONE, alpha: 0.08 });
    hatch(g, -hb, hb, top, top + (bottom - top) * k, 10, 0.25);
    g.stroke({ width: 1.2, color: BONE, alpha: 0.18 });
    // the rope: two twisted strands, ink outline first
    const strand = (phase: number): void => {
      g.moveTo(Math.sin(phase) * 2.6, top);
      for (let y = top; y <= yEnd; y += 3) g.lineTo(Math.sin(phase + (y - top) * 0.42) * 2.6, y);
    };
    strand(0);
    g.stroke({ width: 8, color: INK, alpha: 0.5, cap: 'round', join: 'round' });
    strand(0);
    g.stroke({ width: 4.4, color: ROPE, alpha: 1, cap: 'round', join: 'round' });
    strand(Math.PI);
    g.stroke({ width: 2.4, color: PARCHMENT, alpha: 0.9, cap: 'round', join: 'round' });
    // pegs at both ends
    const peg = (y: number, a: number): void => {
      g.roundRect(-4, y - 12, 8, 16, 2.5).fill({ color: shade(ROPE, 0.25), alpha: a }).stroke({ width: 1.6, color: INK, alpha: 0.6 * a });
    };
    peg(top, 1);
    if (k >= 1) peg(bottom + 4, 1);
  }
}

/**
 * A rope front's chevron, on the troops' ground line (y 0 is their feet), a little behind it so its lower tip stays
 * above the tray on a phone (measured at 844x390: feet at y 284, the tray's top at 296, scale 0.9; review FIX 3), its
 * point this far ahead of the front troop's centre: at the leading foot, drawn over the troops by the view (round 2
 * N1), so it reads as that troop's marker and not as a mark inside the enemy.
 */
const FRONT_Y = -6;
const FRONT_AHEAD = 24;

class SiegeFront implements CustomFx {
  private readonly g = new Graphics();
  private t = 0;
  private readonly life: number;
  private readonly still: boolean;

  constructor(ctx: CustomFxContext) {
    this.life = lifeOf(ctx.o);
    this.still = (ctx.o['reduce'] ?? 0) > 0 || (ctx.o['lite'] ?? 0) > 0;
    const d = (ctx.o['dir'] ?? 1) < 0 ? -1 : 1;
    const c = ctx.teamColor(ctx.o['side'] ?? 0);
    const g = this.g;
    const y = FRONT_Y;
    const x0 = FRONT_AHEAD * d;
    // a chevron pointing into the lane: the side's front stands here
    const shape = (): void => {
      g.moveTo(x0 - 8 * d, y - 9).lineTo(x0 + 5 * d, y).lineTo(x0 - 8 * d, y + 9);
    };
    shape();
    g.stroke({ width: 8.5, color: INK, alpha: 0.5, cap: 'round', join: 'round' });
    shape();
    g.stroke({ width: 4.4, color: mixWhite(c, 0.1), alpha: 1, cap: 'round', join: 'round' });
    g.moveTo(x0 - 16 * d, y).lineTo(x0 - 8 * d, y).stroke({ width: 2, color: mixWhite(c, 0.3), alpha: 0.7, cap: 'round' });
    g.pivot.set(x0, y);
    g.position.set(x0, y);
    ctx.layer.addChild(g);
    this.update(0);
  }

  get done(): boolean {
    return this.t >= this.life;
  }

  update(dtMs: number): void {
    this.t += dtMs;
    const s = this.still ? 1 : backOut(clamp01(this.t / 320));
    this.g.scale.set(Math.max(0.01, s));
  }

  destroy(): void {
    this.g.destroy();
  }
}

export function stakesFxRecipes(): FxRecipe[] {
  return [
    { id: 'fx.band_last_stand', durationMs: 1000, custom: (ctx) => new LastStandBand(ctx) },
    { id: 'fx.band_gate_fall', durationMs: 1000, custom: (ctx) => new GateFallBand(ctx) },
    { id: 'fx.siege_line', durationMs: 1000, custom: (ctx) => new SiegeLine(ctx) },
    { id: 'fx.siege_front', durationMs: 1000, custom: (ctx) => new SiegeFront(ctx) },
  ];
}
