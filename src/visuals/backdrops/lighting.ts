/**
 * Backdrop lighting and depth (DESIGN A11 Split-age lane; the 3D art direction): the painted
 * silhouette layers get the same light as the pre-rendered units and bases (from above and in
 * front), and atmospheric perspective so the layers read as distance, not flat cut-outs.
 *
 * - `finishLayer` runs once per painted layer texture (far and mid): a lit rim along every top
 *   edge (the silhouette minus itself shifted down), a soft top-to-bottom shade, and a haze that
 *   rises from the layer's foot in the sky's horizon colour (farther layers get more of it).
 * - `extraAmbient` adds ambient life per age: flapping bird flocks and slow drifting mist banks.
 *
 * Pure canvas 2D work at bake time, so it costs nothing per frame (B16).
 */
import type { AgeId } from '@/contracts/ids';
import { BACKDROP_PALETTES, lighten, mix, toCss } from '../palette';
import { blob } from '../svg';
import { part } from '../parts/registry';
import type { AmbientSpec } from './silhouettes';
import type { Ctx2D, LayerFrame } from './sky';

export interface LayerLook {
  /** Rim light width (lu) and strength. */
  rimLu: number;
  rim: number;
  /** Haze at the layer's foot: 0..1, and how high it reaches (0..1 of the layer). */
  haze: number;
  hazeReach: number;
  /** Top light: how much lighter the top of a shape is than its foot. */
  shade: number;
}

export const LAYER_LOOK: Record<'far' | 'mid', LayerLook> = {
  // haze at the foot cut by about 30% (art review: it washed out the lower half of every age)
  far: { rimLu: 3.2, rim: 0.6, haze: 0.29, hazeReach: 0.4, shade: 0.12 },
  mid: { rimLu: 2.4, rim: 0.65, haze: 0.2, hazeReach: 0.3, shade: 0.16 },
};

function scratch(w: number, h: number): { c: HTMLCanvasElement; x: CanvasRenderingContext2D } | null {
  if (typeof document === 'undefined') return null;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const x = c.getContext('2d');
  return x ? { c, x } : null;
}

/**
 * Lights a painted layer in place. `canvas` holds the layer at `f.pxPerLu` px per lu (its whole
 * area); `groundLu` is the world y of the ground line (0) so the haze sits at the foot.
 */
export function finishLayer(canvas: HTMLCanvasElement, ctx: Ctx2D, kind: 'far' | 'mid', age: AgeId, f: LayerFrame): void {
  const look = LAYER_LOOK[kind];
  const pal = BACKDROP_PALETTES[age];
  const W = canvas.width;
  const H = canvas.height;
  const k = f.pxPerLu;
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  // 1. top light: a gentle vertical shade over every shape (lighter up, darker at the foot)
  ctx.globalCompositeOperation = 'source-atop';
  const sh = ctx.createLinearGradient(0, 0, 0, H);
  sh.addColorStop(0, toCss(lighten(pal.light, 0.1), look.shade));
  sh.addColorStop(0.55, toCss(pal.light, 0));
  sh.addColorStop(1, toCss(0x1c1a24, look.shade * 0.8));
  ctx.fillStyle = sh;
  ctx.fillRect(0, 0, W, H);
  // 2. rim light along every top edge: the layer minus itself shifted down
  const s = scratch(W, H);
  if (s) {
    const d = Math.max(1, Math.round(look.rimLu * k));
    s.x.drawImage(canvas, 0, 0);
    s.x.globalCompositeOperation = 'destination-out';
    s.x.drawImage(canvas, 0, d);
    s.x.globalCompositeOperation = 'source-in';
    s.x.fillStyle = toCss(lighten(pal.light, 0.15), 1);
    s.x.fillRect(0, 0, W, H);
    ctx.globalAlpha = look.rim;
    ctx.drawImage(s.c, 0, 0);
    ctx.globalAlpha = 1;
  }
  // 3. atmospheric haze rising from the foot of the layer (the ground line is at y = 0)
  const footPx = (0 - f.yTop) * k;
  const topPx = footPx - (f.height * look.hazeReach) * k;
  const horizon = mix(pal.skyBottom, pal.light, 0.35);
  const hz = ctx.createLinearGradient(0, topPx, 0, footPx);
  hz.addColorStop(0, toCss(horizon, 0));
  hz.addColorStop(0.7, toCss(horizon, look.haze * 0.55));
  hz.addColorStop(1, toCss(horizon, look.haze));
  ctx.fillStyle = hz;
  ctx.fillRect(0, Math.max(0, topPx), W, H);
  ctx.restore();
}

/** Ambient life added to every age's backdrop with air: bird flocks (flapping) and drifting mist banks. */
export function extraAmbient(age: AgeId): AmbientSpec[] {
  const pal = BACKDROP_PALETTES[age];
  const out: AmbientSpec[] = [];
  // UI art audit #5: real birds in 6 frames (flap and glide), per age: crows, gulls, pigeons, hover-drones,
  // star-mantas. Each flock flies a loose V with staggered flap phases; Lite keeps half the flocks.
  const kind = age === 'future' ? 'drone' : age === 'cosmic' ? 'manta' : 'bird';
  const frames = Array.from({ length: 6 }, (_, i) => `bd.${kind}.f${i}`);
  const light = age === 'bronze' || age === 'gunpowder';
  const birdTint = kind !== 'bird' ? mix(pal.far, 0xffffff, 0.35) : light ? mix(pal.skyBottom, 0xffffff, 0.75) : mix(pal.far, 0x2a2630, 0.45);
  // (art round, world wave A part 2 review nit 3: the band flies 100 lu lower than it did, 312-418 lu up, so a desktop
  // shows the flocks under the HUD's top panel; a phone's view ends about 317 lu up, so the band follows the view's top
  // down there, `skyBandScale` in backdropView.ts)
  // (owner item 56, REVIEW: a V of star-mantas reads as birds over an airless moon) no flocks in the Cosmic age: its
  // skies move with shuttles, asteroids and stations, which the scenes draw themselves
  const flocks: [number, number, number][] = age === 'cosmic' ? [] : [
    [120, -330, 16],
    [860, -400, -12],
  ];
  flocks.forEach(([x, y, speed], f) => {
    const n = kind === 'bird' ? 5 : 3;
    for (let i = 0; i < n; i++) {
      const row = Math.ceil(i / 2);
      const side = i % 2 ? 1 : -1;
      out.push({
        kind: 'drift',
        part: frames[0]!,
        frames,
        x: x - row * 20 * Math.sign(speed),
        y: y + row * side * 9,
        layer: 'sky',
        speed,
        scale: 0.85 + (i % 3) * 0.1,
        tint: birdTint,
        period: 90 + (i % 3) * 8,
        ...(f === 1 ? { liteSkip: true } : {}),
      });
    }
  });
  // (owner item 56, REVIEW: drifting mist in a vacuum is a logic tell) no mist banks in the Cosmic age: Basalt Moon and
  // Ringed Giant stand on airless moons, and Nebula Shipyard's nebula is its own back strip's glowing gas, not a grey
  // bank drifting along the deck
  if (age === 'cosmic') return out;
  const mist = mix(pal.skyBottom, 0xffffff, age === 'future' ? 0.1 : 0.35);
  for (const [x, y, sc, sp, a] of [
    [80, -70, 3.2, 5, 0.12],
    [700, -40, 4.2, -4, 0.1],
    [1180, -90, 2.8, 6, 0.1],
  ] as const) {
    out.push({ kind: 'drift', part: 'bd.mist', x, y, layer: 'mid', scale: sc, speed: sp, tint: mist, alpha: a });
  }
  return out;
}

part('bd.mist', [
  { d: blob([-60, 0, -40, -10, -6, -14, 30, -12, 60, -4, 52, 6, 10, 10, -34, 8], 0.9), zone: 'white', line: 0, shade: false, light: false, alpha: 0.9 },
]);
