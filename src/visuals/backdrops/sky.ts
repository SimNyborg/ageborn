/**
 * Backdrop layer 1: the sky gradient (DESIGN A11 Split-age lane). Painted small and stretched (it is
 * smooth), with a soft sun or moon glow. Clouds are separate drifting sprites (ambient motion).
 */
import type { AgeId, PendingAgeId } from '@/contracts/ids';
import { BACKDROP_PALETTES, lighten, mix, toCss } from '../palette';
import { blob, join } from '../svg';
import { part } from '../parts/registry';
import { mulberry32 } from '@/core/rng';

export type Ctx2D = CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D;

/** Layer geometry in world lu (x = 0 is the left gate, y = 0 the ground line). */
export interface LayerFrame {
  x0: number;
  width: number;
  yTop: number;
  height: number;
  pxPerLu: number;
}

export const BACKDROP_X0 = -260;
export const BACKDROP_WIDTH = 1720;

export const SKY_FRAME: LayerFrame = { x0: BACKDROP_X0, width: BACKDROP_WIDTH, yTop: -780, height: 800, pxPerLu: 0.25 };

/** Sun or moon position per age (world lu) and its glow colour. */
const SUN: Record<AgeId | PendingAgeId, { x: number; y: number; r: number; color: number; glowOnly?: true }> = {
  stone: { x: 980, y: -520, r: 46, color: 0xfff1d6 },
  medieval: { x: 250, y: -560, r: 40, color: 0xfffbea },
  gunpowder: { x: 1060, y: -470, r: 44, color: 0xfff3dc },
  modern: { x: 420, y: -600, r: 38, color: 0xf2eee4 },
  future: { x: 860, y: -560, r: 30, color: 0xe8f7f2 },
  // A17.12
  bronze: { x: 1000, y: -500, r: 48, color: 0xfff0d0 },
  industrial: { x: 380, y: -520, r: 40, color: 0xf4e8d0 },
  cosmic: { x: 900, y: -600, r: 26, color: 0xf2f0ff },
  // Samurai: a pale late-summer haze with no disc: never red, no rays and no filled circle on a plain field
  // (item15-samurai-age.md 6.10; the orchestrator's ruling of round 2)
  shogun: { x: 1020, y: -540, r: 34, color: 0xfff8ea, glowOnly: true },
};

export function applyFrame(ctx: Ctx2D, f: LayerFrame): void {
  ctx.setTransform(f.pxPerLu, 0, 0, f.pxPerLu, -f.x0 * f.pxPerLu, -f.yTop * f.pxPerLu);
}

export function paintSky(ctx: Ctx2D, age: AgeId, f: LayerFrame): void {
  const pal = BACKDROP_PALETTES[age];
  applyFrame(ctx, f);
  // a deeper zenith, a soft mid band and a bright horizon glow (lit from the sun's side)
  const horizon = mix(pal.skyBottom, pal.light, 0.45);
  const g = ctx.createLinearGradient(0, f.yTop, 0, f.yTop + f.height);
  const night = age === 'future' || age === 'cosmic';
  g.addColorStop(0, toCss(mix(pal.skyTop, 0x1c2030, age === 'cosmic' ? 0.5 : night ? 0.35 : 0.12)));
  g.addColorStop(0.35, toCss(pal.skyTop));
  g.addColorStop(0.72, toCss(mix(pal.skyTop, pal.skyBottom, 0.75)));
  g.addColorStop(0.9, toCss(pal.skyBottom));
  g.addColorStop(1, toCss(horizon));
  ctx.fillStyle = g;
  ctx.fillRect(f.x0, f.yTop, f.width, f.height);
  const sun = SUN[age];
  // a warm side glow: the half of the sky around the sun is lighter
  const side = ctx.createRadialGradient(sun.x, sun.y + 200, 40, sun.x, sun.y + 200, 900);
  side.addColorStop(0, toCss(sun.color, 0.28));
  side.addColorStop(1, toCss(sun.color, 0));
  ctx.fillStyle = side;
  ctx.fillRect(f.x0, f.yTop, f.width, f.height);
  // (no light rays fanning from the sun: item 55's T-R5, decorative rays are a generated-art tell; the scene's light
  // comes from its own sources)
  if (sun.glowOnly) {
    // a soft glow with no edge: the brightest point fades out smoothly, so no circle can be read in it
    const haze = ctx.createRadialGradient(sun.x, sun.y, 0, sun.x, sun.y, sun.r * 7);
    haze.addColorStop(0, toCss(sun.color, 0.42));
    haze.addColorStop(0.3, toCss(sun.color, 0.2));
    haze.addColorStop(0.65, toCss(sun.color, 0.06));
    haze.addColorStop(1, toCss(sun.color, 0));
    ctx.fillStyle = haze;
    ctx.fillRect(f.x0, f.yTop, f.width, f.height);
  } else {
    const glow = ctx.createRadialGradient(sun.x, sun.y, sun.r * 0.4, sun.x, sun.y, sun.r * 6);
    glow.addColorStop(0, toCss(sun.color, 0.6));
    glow.addColorStop(0.25, toCss(sun.color, 0.22));
    glow.addColorStop(1, toCss(sun.color, 0));
    ctx.fillStyle = glow;
    ctx.fillRect(f.x0, f.yTop, f.width, f.height);
    ctx.fillStyle = toCss(lighten(sun.color, 0.4), 0.95);
    ctx.beginPath();
    ctx.arc(sun.x, sun.y, sun.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = toCss(0xffffff, 0.55);
    ctx.beginPath();
    ctx.arc(sun.x - sun.r * 0.2, sun.y - sun.r * 0.2, sun.r * 0.62, 0, Math.PI * 2);
    ctx.fill();
  }
  if (age === 'future') {
    // nebula wisps and a ringed planet in the dusk
    for (const [x, y, r, c] of [
      [520, -620, 260, 0xb070c0],
      [1150, -560, 220, 0x60b0b0],
    ] as const) {
      const n = ctx.createRadialGradient(x, y, 10, x, y, r);
      n.addColorStop(0, toCss(c, 0.22));
      n.addColorStop(1, toCss(c, 0));
      ctx.fillStyle = n;
      ctx.fillRect(x - r, y - r, r * 2, r * 2);
    }
    ctx.fillStyle = toCss(0xb8a8d8, 0.7);
    ctx.beginPath();
    ctx.arc(300, -600, 44, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = toCss(0x6a5a8a, 0.55);
    ctx.beginPath();
    ctx.arc(312, -592, 40, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = toCss(0xe0d4f4, 0.6);
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.ellipse(300, -600, 92, 18, -0.2, 0, Math.PI * 2);
    ctx.stroke();
  }
  if (age === 'cosmic') {
    // A17.12: nebula clouds in violet and mint, and a big ringed planet with a small moon
    for (const [x, y, r, c, a] of [
      [380, -600, 360, 0x8e44c8, 0.26],
      [1080, -520, 300, 0x3fe0b0, 0.14],
      [760, -680, 260, 0xc070c8, 0.18],
      [60, -420, 220, 0x6a5ac8, 0.16],
    ] as const) {
      const n = ctx.createRadialGradient(x, y, 10, x, y, r);
      n.addColorStop(0, toCss(c, a));
      n.addColorStop(0.55, toCss(c, a * 0.45));
      n.addColorStop(1, toCss(c, 0));
      ctx.fillStyle = n;
      ctx.fillRect(x - r, y - r, r * 2, r * 2);
    }
    const px = 560;
    const py = -560;
    ctx.strokeStyle = toCss(0xe8e0ff, 0.35);
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.ellipse(px, py, 150, 30, -0.18, Math.PI * 0.95, Math.PI * 2.05);
    ctx.stroke();
    const pg = ctx.createLinearGradient(px - 70, py - 70, px + 70, py + 70);
    pg.addColorStop(0, toCss(0xd8c8f4, 0.95));
    pg.addColorStop(0.6, toCss(0x8a74b8, 0.95));
    pg.addColorStop(1, toCss(0x4a3a72, 0.95));
    ctx.fillStyle = pg;
    ctx.beginPath();
    ctx.arc(px, py, 70, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = toCss(0xf2f0ff, 0.18);
    for (const [bx, by, bw] of [
      [-30, -30, 50],
      [-10, 0, 60],
      [10, 30, 40],
    ] as const) {
      ctx.beginPath();
      ctx.ellipse(px + bx, py + by, bw, 7, -0.18, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.strokeStyle = toCss(0xf2f0ff, 0.6);
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.ellipse(px, py, 150, 30, -0.18, -Math.PI * 0.05, Math.PI * 0.95);
    ctx.stroke();
    ctx.fillStyle = toCss(0xb8b0d8, 0.8);
    ctx.beginPath();
    ctx.arc(1280, -640, 20, 0, Math.PI * 2);
    ctx.fill();
  }
  if (age === 'industrial') {
    // A17.12: a low band of coal smog over the horizon
    const smog = ctx.createLinearGradient(0, -420, 0, 0);
    smog.addColorStop(0, toCss(0x8a847c, 0));
    smog.addColorStop(0.6, toCss(0x8a847c, 0.22));
    smog.addColorStop(1, toCss(0x9a948a, 0.32));
    ctx.fillStyle = smog;
    ctx.fillRect(f.x0, -420, f.width, 440);
  }
  // distant cloud banks along the horizon: cel-shaded (lit tops, shaded bellies), low contrast
  const rng = mulberry32(age.length * 7919 + 13);
  const lit = mix(horizon, 0xffffff, night ? 0.15 : 0.55);
  const shade = mix(horizon, pal.skyTop, 0.35);
  for (let i = 0; i < 9; i++) {
    const cx = f.x0 + (i + 0.3 * rng.next()) * (f.width / 9);
    const cy = -240 + rng.next() * 110;
    const w = 90 + rng.next() * 90;
    const puffs: [number, number, number][] = [];
    for (let k = 0; k < 7; k++) puffs.push([cx + (k - 3) * w * 0.2 + (rng.next() - 0.5) * 10, cy - Math.sin((k / 6) * Math.PI) * w * 0.14, w * (0.2 + 0.08 * rng.next())]);
    ctx.fillStyle = toCss(shade, 0.16);
    for (const [x, y, r] of puffs) {
      ctx.beginPath();
      ctx.arc(x, y + r * 0.25, r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = toCss(lit, 0.2);
    for (const [x, y, r] of puffs) {
      ctx.beginPath();
      ctx.arc(x - r * 0.1, y - r * 0.12, r * 0.86, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

/** A scene's daylight sky (`scenes.ts` SceneSky): the colours and features `paintSceneSky` needs. */
export interface SkyPaint {
  top: number;
  bottom: number;
  horizon: number;
  cloudTint: number;
  celestial: 'sun' | 'moon' | 'none';
  sunAt: { x: number; y: number; r: number } | null;
  stars: number;
  smog: number;
  nebula: boolean;
  clouds: number;
}

/**
 * A format 2 scene's own sky (PLAN 2b): the same construction as the classic skies (a deeper zenith, a
 * mid band, the horizon glow, a warm side glow round the sun, low cel cloud banks) from
 * the scene's colours, plus stars, nebula glows and a smog band where the scene asks for them. Scenes are
 * authored in neutral daylight; a sky theme re-grades this layer like any other (`themes.ts`).
 */
export function paintSceneSky(ctx: Ctx2D, sky: SkyPaint, f: LayerFrame, seed: number): void {
  applyFrame(ctx, f);
  const dark = sky.celestial === 'none' && sky.stars > 0;
  const g = ctx.createLinearGradient(0, f.yTop, 0, f.yTop + f.height);
  g.addColorStop(0, toCss(mix(sky.top, 0x1c2030, dark ? 0.3 : 0.12)));
  g.addColorStop(0.35, toCss(sky.top));
  g.addColorStop(0.72, toCss(mix(sky.top, sky.bottom, 0.75)));
  g.addColorStop(0.9, toCss(sky.bottom));
  g.addColorStop(1, toCss(sky.horizon));
  ctx.fillStyle = g;
  ctx.fillRect(f.x0, f.yTop, f.width, f.height);
  const rng = mulberry32(seed);
  if (sky.nebula) {
    for (const [x, y, r, c, a] of [
      [300, -600, 380, 0x8e44c8, 0.24],
      [1080, -540, 320, 0x3fe0b0, 0.1],
      [760, -690, 280, 0xc070c8, 0.16],
      [40, -430, 230, 0x7a5ac8, 0.14],
    ] as const) {
      const n = ctx.createRadialGradient(x, y, 10, x, y, r);
      n.addColorStop(0, toCss(c, a));
      n.addColorStop(0.55, toCss(c, a * 0.45));
      n.addColorStop(1, toCss(c, 0));
      ctx.fillStyle = n;
      ctx.fillRect(x - r, y - r, r * 2, r * 2);
    }
  }
  for (let i = 0; i < sky.stars; i++) {
    const x = f.x0 + rng.next() * f.width;
    const y = -770 + rng.next() * 640;
    const b = rng.next();
    ctx.fillStyle = toCss(0xf6f2ff, 0.3 + b * 0.6);
    ctx.beginPath();
    ctx.arc(x, y, b > 0.94 ? 2.2 : 1.2, 0, Math.PI * 2);
    ctx.fill();
  }
  const sun = sky.sunAt;
  if (sun && sky.celestial !== 'none') {
    const c = sky.celestial === 'moon' ? 0xf2f0e6 : 0xfff2d8;
    const side = ctx.createRadialGradient(sun.x, sun.y + 200, 40, sun.x, sun.y + 200, 900);
    side.addColorStop(0, toCss(c, sky.celestial === 'moon' ? 0.1 : 0.16));
    side.addColorStop(1, toCss(c, 0));
    ctx.fillStyle = side;
    ctx.fillRect(f.x0, f.yTop, f.width, f.height);
    // (no light rays from the sun: item 55's T-R5)
    const glow = ctx.createRadialGradient(sun.x, sun.y, sun.r * 0.4, sun.x, sun.y, sun.r * 5);
    glow.addColorStop(0, toCss(c, 0.55));
    glow.addColorStop(0.25, toCss(c, 0.18));
    glow.addColorStop(1, toCss(c, 0));
    ctx.fillStyle = glow;
    ctx.fillRect(f.x0, f.yTop, f.width, f.height);
    ctx.fillStyle = toCss(lighten(c, 0.4), 0.95);
    ctx.beginPath();
    ctx.arc(sun.x, sun.y, sun.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = toCss(0xffffff, 0.55);
    ctx.beginPath();
    ctx.arc(sun.x - sun.r * 0.2, sun.y - sun.r * 0.2, sun.r * 0.62, 0, Math.PI * 2);
    ctx.fill();
  }
  if (sky.smog > 0) {
    const smog = ctx.createLinearGradient(0, -420, 0, 0);
    smog.addColorStop(0, toCss(sky.horizon, 0));
    smog.addColorStop(0.6, toCss(mix(sky.horizon, 0x8a847c, 0.45), sky.smog * 0.7));
    smog.addColorStop(1, toCss(mix(sky.horizon, 0x9a948a, 0.3), sky.smog));
    ctx.fillStyle = smog;
    ctx.fillRect(f.x0, -420, f.width, 440);
  }
  if (sky.clouds > 0) {
    // low cloud banks along the horizon: lit tops, shaded bellies, low contrast
    const lit = mix(sky.horizon, 0xffffff, 0.55);
    const shade = mix(sky.horizon, sky.top, 0.35);
    for (let i = 0; i < 9; i++) {
      const cx = f.x0 + (i + 0.3 * rng.next()) * (f.width / 9);
      const cy = -240 + rng.next() * 110;
      const w = 90 + rng.next() * 90;
      const puffs: [number, number, number][] = [];
      for (let k = 0; k < 7; k++) puffs.push([cx + (k - 3) * w * 0.2 + (rng.next() - 0.5) * 10, cy - Math.sin((k / 6) * Math.PI) * w * 0.14, w * (0.2 + 0.08 * rng.next())]);
      ctx.fillStyle = toCss(shade, 0.16 * sky.clouds);
      for (const [x, y, r] of puffs) {
        ctx.beginPath();
        ctx.arc(x, y + r * 0.25, r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = toCss(lit, 0.2 * sky.clouds);
      for (const [x, y, r] of puffs) {
        ctx.beginPath();
        ctx.arc(x - r * 0.1, y - r * 0.12, r * 0.86, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }
}

/** The heap set (Stone and Bronze): soft flat-based heaps (tinted per age at runtime). */
part('bd.cloud.a', [
  { d: join(blob([-60, 8, -52, -10, -30, -20, -8, -30, 18, -26, 38, -16, 58, -4, 62, 8], 0.9)), zone: 'white', line: 0, shade: 'auto', light: false, alpha: 0.9 },
]);
part('bd.cloud.c', [
  { d: join(blob([-84, 10, -74, -12, -48, -26, -20, -40, 12, -44, 40, -30, 66, -18, 86, 0, 80, 12], 0.9)), zone: 'white', line: 0, shade: 'auto', light: false, alpha: 0.92 },
  { d: blob([-50, -16, -30, -36, 0, -40, 24, -26, 10, -16, -30, -12], 0.9), zone: 'white', line: 0, shade: false, light: false, alpha: 0.6 },
]);
part('bd.cloud.b', [{ d: blob([-40, 6, -34, -8, -14, -16, 6, -14, 24, -20, 40, -6, 44, 6], 0.9), zone: 'white', line: 0, shade: 'auto', light: false, alpha: 0.85 }]);

// (item 55 audit 2, art-9: one cloud set for every age) each age family its own three shapes, so a theme's clouds over
// the medieval half are not the ones over the future half:
// - tower (Medieval, Gunpowder): cumulus congestus, turrets rising off a flat base, a sailing sky;
// - bank (Industrial, Modern): long low stratocumulus banks, flat and wide, the hazed sky of a city;
// - lens (Future, Cosmic): smooth stacked lenticular lenses, clean edges.
part('bd.cloud.tower.a', [
  { d: blob([-50, 10, -46, -8, -36, -22, -30, -40, -16, -56, 0, -62, 14, -52, 22, -36, 34, -30, 46, -14, 54, 10], 0.9), zone: 'white', line: 0, shade: 'auto', light: false, alpha: 0.92 },
  { d: blob([-24, -36, -14, -52, 2, -56, 10, -44, -2, -34], 0.9), zone: 'white', line: 0, shade: false, light: false, alpha: 0.55 },
]);
part('bd.cloud.tower.b', [{ d: blob([-34, 8, -30, -10, -18, -30, -2, -38, 12, -28, 22, -14, 34, -6, 38, 8], 0.9), zone: 'white', line: 0, shade: 'auto', light: false, alpha: 0.88 }]);
part('bd.cloud.tower.c', [
  { d: blob([-90, 12, -84, -8, -66, -22, -56, -48, -38, -66, -16, -70, 0, -54, 10, -40, 28, -50, 46, -44, 58, -24, 76, -14, 90, 4, 86, 12], 0.9), zone: 'white', line: 0, shade: 'auto', light: false, alpha: 0.92 },
  { d: blob([-52, -44, -36, -62, -16, -64, -8, -50, -26, -40], 0.9), zone: 'white', line: 0, shade: false, light: false, alpha: 0.55 },
]);
part('bd.cloud.bank.a', [{ d: blob([-110, 6, -104, -4, -80, -10, -50, -12, -20, -16, 10, -14, 40, -18, 70, -12, 100, -8, 112, 4], 0.9), zone: 'white', line: 0, shade: 'auto', light: false, alpha: 0.86 }]);
part('bd.cloud.bank.b', [{ d: blob([-70, 4, -64, -4, -40, -8, -10, -10, 20, -8, 50, -10, 72, 2], 0.9), zone: 'white', line: 0, shade: 'auto', light: false, alpha: 0.82 }]);
part('bd.cloud.bank.c', [
  { d: blob([-130, 8, -120, -6, -90, -14, -50, -20, -10, -18, 30, -24, 70, -18, 110, -10, 132, 6], 0.9), zone: 'white', line: 0, shade: 'auto', light: false, alpha: 0.88 },
  { d: blob([-90, -30, -40, -34, 20, -36, 70, -30, 40, -26, -30, -26], 0.9), zone: 'white', line: 0, shade: false, light: false, alpha: 0.5 },
]);
part('bd.cloud.lens.a', [{ d: blob([-80, 0, -50, -8, -10, -12, 30, -10, 70, -4, 84, 0, 60, 5, 10, 7, -40, 5], 0.9), zone: 'white', line: 0, shade: 'auto', light: false, alpha: 0.86 }]);
part('bd.cloud.lens.b', [
  { d: blob([-60, 2, -30, -6, 10, -8, 50, -4, 64, 2, 30, 6, -30, 6], 0.9), zone: 'white', line: 0, shade: 'auto', light: false, alpha: 0.86 },
  { d: blob([-40, -12, -10, -18, 24, -17, 44, -12, 10, -10, -24, -10], 0.9), zone: 'white', line: 0, shade: false, light: false, alpha: 0.7 },
]);
part('bd.cloud.lens.c', [{ d: blob([-120, 0, -70, -10, -10, -14, 50, -12, 110, -4, 124, 0, 80, 6, 0, 8, -80, 6], 0.9), zone: 'white', line: 0, shade: 'auto', light: false, alpha: 0.88 }]);

/** Which cloud set an age's sky drifts. */
export type CloudSet = 'heap' | 'tower' | 'bank' | 'lens';
export const CLOUD_SET: Record<AgeId | PendingAgeId, CloudSet> = {
  stone: 'heap',
  bronze: 'heap',
  medieval: 'tower',
  gunpowder: 'tower',
  industrial: 'bank',
  modern: 'bank',
  future: 'lens',
  cosmic: 'lens',
  shogun: 'bank',
};

/** The part id of the `i`th drifting cloud in `set` (its three shapes, the big one every third). */
export function cloudPart(set: CloudSet, i: number): string {
  const k = i % 3 === 0 ? 'c' : i % 2 ? 'a' : 'b';
  return set === 'heap' ? `bd.cloud.${k}` : `bd.cloud.${set}.${k}`;
}

export const CLOUD_TINT: Record<AgeId | PendingAgeId, number> = {
  stone: 0xf6efe2,
  medieval: 0xf7f5ee,
  gunpowder: 0xf1eee6,
  modern: 0xd9d8d2,
  future: 0x8f86aa,
  bronze: 0xf6efe2,
  industrial: 0xc9c4ba,
  cosmic: 0x7a6aa0,
  shogun: 0xf2f0ea,
};
