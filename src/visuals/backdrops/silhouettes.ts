/**
 * Backdrop layer 2: far silhouettes per age (DESIGN A11 with A17.12: mountains → temples → castles →
 * windmills and masts → chimneys and viaducts → city → megastructures → planets and nebulae). Low
 * contrast and desaturated; drawn with seeded noise so every match of the same ages looks the same.
 */
import type { AgeId } from '@/contracts/ids';
import { BACKDROP_PALETTES, darken, lighten, mix, toCss } from '../palette';
import { blob, circle, ellipse, join, limb, poly, rect, rrect } from '../svg';
import { part } from '../parts/registry';
import { fbm, seedOf } from './noise';
import { applyFrame, BACKDROP_WIDTH, BACKDROP_X0, type Ctx2D, type LayerFrame } from './sky';

export const FAR_FRAME: LayerFrame = { x0: BACKDROP_X0, width: BACKDROP_WIDTH, yTop: -560, height: 580, pxPerLu: 0.7 };

/** Moving or blinking decorations placed by painters (world lu). */
export interface AmbientSpec {
  kind: 'rotate' | 'blink' | 'emit' | 'drift';
  part: string;
  x: number;
  y: number;
  layer: 'sky' | 'back' | 'far' | 'mid' | 'ground';
  scale?: number;
  /** Degrees per second (rotate) or lu per second (drift, emit rise). */
  speed?: number;
  /** Blink period (ms). */
  period?: number;
  /** Emissions per second. */
  rate?: number;
  tint?: number;
  alpha?: number;
  /** Emitters: horizontal spawn half-width (weather across the lane). */
  spreadX?: number;
  /** Emitters: particles fall (snow, rain, ash) instead of rising (smoke, embers). */
  fall?: boolean;
  /** Emitters: particle life (ms). */
  life?: number;
  /** Emitters: the wind, a horizontal drift of the rising motes (lu per second; 4 when absent). A volcano's plume trails off sideways instead of rising into the HUD's top band on phones. */
  drift?: number;
  /** Drift: animation frames (part ids): five flap frames then a glide pose (birds, UI art audit #5). */
  frames?: readonly string[];
  /** Dropped under the Lite preset (half the flocks). */
  liteSkip?: boolean;
}

function ridge(ctx: Ctx2D, f: LayerFrame, color: string, yAt: (x: number) => number, bottom = 20): void {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(f.x0, bottom);
  for (let x = f.x0; x <= f.x0 + f.width; x += 6) ctx.lineTo(x, yAt(x));
  ctx.lineTo(f.x0 + f.width, bottom);
  ctx.closePath();
  ctx.fill();
}

function pathFill(ctx: Ctx2D, d: string, color: string): void {
  ctx.fillStyle = color;
  ctx.fill(new Path2D(d));
}

export function paintFar(ctx: Ctx2D, age: AgeId, f: LayerFrame): AmbientSpec[] {
  const pal = BACKDROP_PALETTES[age];
  const seed = seedOf(`far.${age}`);
  applyFrame(ctx, f);
  const back = toCss(mix(pal.far, pal.skyBottom, 0.45));
  const front = toCss(pal.far);
  const ambient: AmbientSpec[] = [];
  switch (age) {
    case 'stone': {
      const n1 = fbm(seed, 240, 3);
      const n2 = fbm(seed + 7, 170, 4);
      ridge(ctx, f, back, (x) => -230 - 120 * Math.abs(n1(x)) - 30 * n1(x * 3));
      // volcano
      pathFill(ctx, poly([700, 20, 845, -318, 872, -334, 902, -330, 930, -312, 1080, 20]), toCss(mix(pal.far, pal.mid, 0.3)));
      pathFill(ctx, poly([845, -318, 872, -334, 902, -330, 930, -312, 910, -300, 866, -302]), toCss(lighten(pal.far, 0.25)));
      ridge(ctx, f, front, (x) => -110 - 70 * Math.abs(n2(x)) - 20 * n2(x * 4));
      ambient.push({ kind: 'emit', part: 'fx.p.smoke', x: 886, y: -334, layer: 'far', rate: 1.2, speed: 16, scale: 3.2, tint: lighten(pal.far, 0.35), alpha: 0.55 });
      break;
    }
    case 'medieval': {
      const n1 = fbm(seed, 320, 2);
      const n2 = fbm(seed + 3, 260, 3);
      ridge(ctx, f, back, (x) => -170 - 60 * n1(x));
      ridge(ctx, f, front, (x) => -95 - 45 * n2(x) - (x > 200 && x < 470 ? 70 * Math.sin(((x - 200) / 270) * Math.PI) : 0));
      // castle on the hill
      const cx = 335;
      const gy = -95 - 45 * n2(cx) - 70;
      const c = toCss(darken(pal.far, 0.06));
      pathFill(ctx, join(rect(cx - 70, gy - 70, 140, 74), rect(cx - 86, gy - 110, 30, 114), rect(cx + 56, gy - 110, 30, 114), rect(cx - 22, gy - 150, 44, 154)), c);
      pathFill(ctx, join(poly([cx - 92, gy - 108, cx - 71, gy - 150, cx - 50, gy - 108]), poly([cx + 50, gy - 108, cx + 71, gy - 150, cx + 92, gy - 108]), poly([cx - 28, gy - 148, cx, gy - 196, cx + 28, gy - 148])), c);
      for (let i = 0; i < 7; i++) pathFill(ctx, rect(cx - 70 + i * 21, gy - 82, 11, 13), c);
      pathFill(ctx, join(rect(cx - 8, gy - 30, 16, 34)), toCss(darken(pal.far, 0.2)));
      // distant tower
      pathFill(ctx, join(rect(1105, -210, 26, 130), poly([1098, -208, 1118, -250, 1138, -208])), toCss(mix(pal.far, pal.skyBottom, 0.2)));
      ambient.push({ kind: 'drift', part: 'bd.bird', x: 600, y: -380, layer: 'sky', speed: 22, scale: 1, tint: darken(pal.far, 0.2) });
      ambient.push({ kind: 'drift', part: 'bd.bird', x: 640, y: -400, layer: 'sky', speed: 22, scale: 0.8, tint: darken(pal.far, 0.2) });
      break;
    }
    case 'gunpowder': {
      const n1 = fbm(seed, 300, 2);
      ridge(ctx, f, back, (x) => -120 - 40 * n1(x) - (x < 860 ? 30 : 0));
      // sea on the right with ships
      ctx.fillStyle = toCss(mix(pal.skyBottom, pal.far, 0.35));
      ctx.fillRect(860, -70, f.x0 + f.width - 860, 90);
      for (const [sx, s] of [
        [1010, 1],
        [1200, 0.8],
        [1330, 0.65],
      ] as const) {
        const c = toCss(mix(pal.far, pal.skyBottom, 0.15));
        pathFill(ctx, poly([sx - 60 * s, -70, sx + 60 * s, -70, sx + 48 * s, -54 * s - 50, sx - 50 * s, -54 * s - 50]), c);
        pathFill(ctx, join(rect(sx - 20 * s, -70 - 150 * s, 4 * s, 150 * s), rect(sx + 18 * s, -70 - 120 * s, 4 * s, 120 * s)), c);
        pathFill(ctx, join(poly([sx - 18 * s, -70 - 140 * s, sx + 6 * s, -70 - 130 * s, sx - 18 * s, -70 - 80 * s]), poly([sx + 20 * s, -70 - 110 * s, sx + 44 * s, -70 - 100 * s, sx + 20 * s, -70 - 60 * s])), toCss(lighten(pal.far, 0.35)));
      }
      const n2 = fbm(seed + 5, 220, 3);
      ridge(ctx, f, front, (x) => (x > 880 ? 40 : -70 - 35 * n2(x) - (x > 780 ? (x - 780) * 0.4 : 0)));
      for (const wx of [120, 420, 690]) {
        const gy = -70 - 35 * n2(wx);
        pathFill(ctx, poly([wx - 16, gy + 4, wx - 10, gy - 90, wx + 10, gy - 90, wx + 16, gy + 4]), toCss(darken(pal.far, 0.08)));
        pathFill(ctx, poly([wx - 14, gy - 88, wx, gy - 108, wx + 14, gy - 88]), toCss(darken(pal.far, 0.15)));
        ambient.push({ kind: 'rotate', part: 'bd.windmill.sails', x: wx, y: gy - 94, layer: 'far', speed: 40, tint: lighten(pal.far, 0.2) });
      }
      break;
    }
    case 'modern': {
      const n1 = fbm(seed, 200, 2);
      ridge(ctx, f, back, (x) => -110 - 30 * n1(x));
      let x = f.x0;
      let i = 0;
      const rnd = fbm(seed + 9, 37, 1);
      const winC = toCss(lighten(pal.far, 0.22));
      while (x < f.x0 + f.width) {
        const w = 34 + 40 * Math.abs(rnd(i * 13.7));
        const h = 90 + 210 * Math.abs(rnd(i * 7.3 + 3));
        const c = toCss(i % 2 ? pal.far : darken(pal.far, 0.07));
        pathFill(ctx, rect(x, -h, w - 3, h + 20), c);
        for (let wy = -h + 10; wy < -12; wy += 16) for (let wx = x + 5; wx < x + w - 10; wx += 10) if ((wx * 7 + wy * 3) % 5 !== 0) pathFill(ctx, rect(wx, wy, 4, 6), winC);
        if (i % 5 === 2) {
          pathFill(ctx, rect(x + w / 2 - 5, -h - 50, 10, 50), c);
          ambient.push({ kind: 'emit', part: 'fx.p.smoke', x: x + w / 2, y: -h - 52, layer: 'far', rate: 0.9, speed: 12, scale: 2.2, tint: lighten(pal.far, 0.4), alpha: 0.5 });
        }
        if (i % 7 === 4) {
          pathFill(ctx, join(rect(x + 8, -h - 120, 5, 120), rect(x + 8, -h - 120, 80, 5)), toCss(darken(pal.far, 0.1)));
          ambient.push({ kind: 'blink', part: 'bd.light', x: x + 10, y: -h - 124, layer: 'far', period: 1400, tint: 0xf2d6d6 });
        }
        x += w;
        i++;
      }
      break;
    }
    case 'future': {
      // stars in the upper sky
      const rnd = fbm(seed, 11, 1);
      ctx.fillStyle = toCss(0xf4f2ff, 0.8);
      for (let i = 0; i < 90; i++) {
        const sx = f.x0 + ((i * 197) % f.width);
        const sy = -540 + ((i * 83) % 300);
        const r = 0.8 + Math.abs(rnd(i)) * 1.6;
        ctx.beginPath();
        ctx.arc(sx, sy, r, 0, Math.PI * 2);
        ctx.fill();
      }
      const n1 = fbm(seed + 1, 260, 2);
      ridge(ctx, f, back, (x) => -90 - 30 * n1(x));
      const c1 = toCss(pal.far);
      const c2 = toCss(lighten(pal.far, 0.15));
      // ring arch
      ctx.strokeStyle = c2;
      ctx.lineWidth = 16;
      ctx.beginPath();
      ctx.ellipse(700, -40, 190, 300, 0, Math.PI, 0);
      ctx.stroke();
      for (const [sx, h, w] of [
        [60, 400, 34],
        [180, 300, 26],
        [470, 440, 40],
        [960, 380, 36],
        [1130, 470, 44],
        [1300, 320, 30],
      ] as const) {
        pathFill(ctx, poly([sx - w, 20, sx - w * 0.4, -h, sx, -h - 40, sx + w * 0.4, -h, sx + w, 20]), c1);
        pathFill(ctx, rect(sx - 2, -h + 30, 4, h - 40), toCss(0x9ff5d8, 0.55));
        ambient.push({ kind: 'blink', part: 'bd.light', x: sx, y: -h - 44, layer: 'far', period: 900 + (sx % 7) * 120, tint: 0xf6c6e4 });
      }
      pathFill(ctx, join(blob([560, -260, 600, -280, 660, -276, 690, -260, 640, -246, 580, -248], 0.8), blob([820, -330, 850, -344, 900, -340, 918, -328, 880, -318, 836, -318], 0.8)), c2);
      ambient.push({ kind: 'drift', part: 'bd.skycar', x: 200, y: -300, layer: 'sky', speed: 60, tint: 0xd8f3ea });
      ambient.push({ kind: 'drift', part: 'bd.skycar', x: 900, y: -360, layer: 'sky', speed: -45, tint: 0xf6d8ec, scale: 0.7 });
      break;
    }
    case 'bronze': {
      // olive hills, a distant smoking volcano, a stepped temple and a colonnade on the ridge
      const n1 = fbm(seed, 280, 3);
      const n2 = fbm(seed + 5, 200, 3);
      ridge(ctx, f, back, (x) => -170 - 70 * Math.abs(n1(x)) - 18 * n1(x * 3));
      pathFill(ctx, poly([1060, 20, 1188, -262, 1210, -276, 1236, -272, 1258, -256, 1400, 20]), toCss(mix(pal.far, pal.skyBottom, 0.3)));
      pathFill(ctx, poly([1188, -262, 1210, -276, 1236, -272, 1258, -256, 1240, -248, 1204, -250]), toCss(lighten(pal.far, 0.2)));
      ambient.push({ kind: 'emit', part: 'fx.p.smoke', x: 1222, y: -278, layer: 'far', rate: 1, speed: 14, scale: 3, tint: lighten(pal.far, 0.35), alpha: 0.5 });
      const hill = (x: number): number => -90 - 50 * Math.abs(n2(x)) - (x > 180 && x < 560 ? 60 * Math.sin(((x - 180) / 380) * Math.PI) : 0);
      ridge(ctx, f, front, hill);
      // stepped temple (a small ziggurat) on the high ground
      const tx = 360;
      const ty = hill(tx) + 4;
      const c = toCss(darken(pal.far, 0.06));
      pathFill(ctx, join(rect(tx - 80, ty - 30, 160, 34), rect(tx - 60, ty - 58, 120, 30), rect(tx - 40, ty - 84, 80, 28), rect(tx - 18, ty - 106, 36, 24)), c);
      pathFill(ctx, rect(tx - 7, ty - 26, 14, 30), toCss(darken(pal.far, 0.22)));
      ambient.push({ kind: 'blink', part: 'bd.light', x: tx, y: ty - 110, layer: 'far', period: 1600, tint: 0xfff0cc });
      // a colonnaded temple further along
      const cx = 820;
      const cy = hill(cx) + 2;
      const col = toCss(mix(pal.far, pal.skyBottom, 0.15));
      pathFill(ctx, join(rect(cx - 70, cy - 8, 140, 10), rect(cx - 62, cy - 16, 124, 8)), col);
      for (let i = 0; i < 7; i++) pathFill(ctx, rect(cx - 56 + i * 18, cy - 70, 7, 56), col);
      pathFill(ctx, join(rect(cx - 64, cy - 80, 128, 10), poly([cx - 68, cy - 80, cx, cy - 108, cx + 68, cy - 80])), col);
      // cypress spires along the hills
      for (const x of [120, 170, 600, 640, 980, 1020]) {
        const gy = hill(x);
        pathFill(ctx, blob([x - 6, gy + 4, x - 5, gy - 30, x, gy - 58, x + 5, gy - 30, x + 6, gy + 4], 0.7), toCss(darken(pal.far, 0.12)));
      }
      ambient.push({ kind: 'drift', part: 'bd.bird', x: 520, y: -380, layer: 'sky', speed: 20, scale: 1, tint: darken(pal.far, 0.2) });
      break;
    }
    case 'industrial': {
      // low hills under smog, gas holders, a rail viaduct and a forest of smoking chimneys
      const n1 = fbm(seed, 260, 2);
      ridge(ctx, f, back, (x) => -130 - 40 * n1(x));
      const c1 = toCss(pal.far);
      const c2 = toCss(darken(pal.far, 0.08));
      const c3 = toCss(mix(pal.far, pal.skyBottom, 0.2));
      // gas holders: guide-frame cylinders
      for (const [gx, r, h] of [
        [140, 70, 120],
        [1180, 60, 100],
      ] as const) {
        pathFill(ctx, rect(gx - r, -h, r * 2, h + 20), c3);
        ctx.strokeStyle = toCss(darken(pal.far, 0.1));
        ctx.lineWidth = 3;
        ctx.beginPath();
        for (let k = 0; k <= 4; k++) {
          const x = gx - r - 6 + (k * (2 * r + 12)) / 4;
          ctx.moveTo(x, 20);
          ctx.lineTo(x, -h - 22);
        }
        ctx.moveTo(gx - r - 6, -h - 22);
        ctx.lineTo(gx + r + 6, -h - 22);
        ctx.moveTo(gx - r - 6, -h * 0.5);
        ctx.lineTo(gx + r + 6, -h * 0.5);
        ctx.stroke();
      }
      // factory sheds with sawtooth roofs
      let x = f.x0;
      let i = 0;
      const rnd = fbm(seed + 3, 29, 1);
      while (x < f.x0 + f.width) {
        const w = 90 + 60 * Math.abs(rnd(i * 5.3));
        const h = 60 + 50 * Math.abs(rnd(i * 3.1 + 1));
        const c = i % 2 ? c1 : c2;
        pathFill(ctx, rect(x, -h, w - 4, h + 20), c);
        for (let tx = x; tx < x + w - 24; tx += 22) pathFill(ctx, poly([tx, -h, tx + 22, -h - 16, tx + 22, -h]), c);
        if (i % 2 === 0) {
          const cx = x + w * 0.6;
          const ch = h + 110 + 60 * Math.abs(rnd(i * 9.7));
          pathFill(ctx, poly([cx - 9, -h + 2, cx - 6, -ch, cx + 6, -ch, cx + 9, -h + 2]), c2);
          pathFill(ctx, rect(cx - 8, -ch - 6, 16, 6), c1);
          ambient.push({ kind: 'emit', part: 'fx.p.smoke', x: cx, y: -ch - 8, layer: 'far', rate: 1.1, speed: 14, scale: 2.8, tint: lighten(pal.far, 0.3), alpha: 0.55 });
        }
        x += w;
        i++;
      }
      // a rail viaduct crossing the middle distance
      const vy = -150;
      const vc = toCss(mix(pal.far, pal.mid, 0.25));
      pathFill(ctx, rect(420, vy - 14, 520, 14), vc);
      for (let k = 0; k < 6; k++) {
        const ax = 420 + k * (520 / 6);
        pathFill(ctx, rect(ax, vy, 14, -vy + 20), vc);
      }
      ctx.fillStyle = toCss(mix(pal.skyBottom, pal.far, 0.35));
      for (let k = 0; k < 6; k++) {
        const ax = 420 + 14 + k * (520 / 6);
        const aw = 520 / 6 - 14;
        ctx.beginPath();
        ctx.ellipse(ax + aw / 2, vy + 14, aw / 2, 24, 0, Math.PI, 0);
        ctx.fill();
      }
      ambient.push({ kind: 'drift', part: 'bd.train', x: 430, y: vy - 14, layer: 'far', speed: 26, tint: darken(pal.far, 0.18) });
      ambient.push({ kind: 'emit', part: 'fx.p.smoke', x: 650, y: vy - 40, layer: 'far', rate: 0.6, speed: 10, scale: 2, tint: lighten(pal.far, 0.35), alpha: 0.4 });
      break;
    }
    case 'cosmic': {
      // a dense star field, alien crystal spires and drifting asteroids under the nebulae
      const rnd = fbm(seed, 13, 1);
      for (let i = 0; i < 140; i++) {
        const sx = f.x0 + ((i * 211) % f.width);
        const sy = -550 + ((i * 97) % 360);
        const r = 0.7 + Math.abs(rnd(i)) * 1.8;
        ctx.fillStyle = toCss(i % 5 === 0 ? 0xd8fff0 : i % 7 === 0 ? 0xe8d8ff : 0xf4f2ff, 0.55 + 0.35 * Math.abs(rnd(i + 0.5)));
        ctx.beginPath();
        ctx.arc(sx, sy, r, 0, Math.PI * 2);
        ctx.fill();
      }
      for (const [sx, sy] of [
        [250, -470],
        [700, -520],
        [1120, -430],
      ] as const) ambient.push({ kind: 'blink', part: 'bd.light', x: sx, y: sy, layer: 'sky', period: 1700 + (sx % 5) * 200, tint: 0xf4f2ff });
      const n1 = fbm(seed + 1, 220, 3);
      ridge(ctx, f, back, (x) => -100 - 50 * Math.abs(n1(x)));
      const c1 = toCss(pal.far);
      const c2 = toCss(lighten(pal.far, 0.12));
      for (const [sx, h, w] of [
        [40, 260, 30],
        [230, 360, 38],
        [300, 220, 24],
        [620, 300, 34],
        [900, 420, 44],
        [960, 250, 26],
        [1310, 330, 34],
      ] as const) {
        pathFill(ctx, poly([sx - w, 20, sx - w * 0.3, -h * 0.7, sx, -h, sx + w * 0.35, -h * 0.72, sx + w, 20]), c1);
        pathFill(ctx, poly([sx - w * 0.15, -h * 0.55, sx, -h, sx + w * 0.2, -h * 0.6]), c2);
        ambient.push({ kind: 'blink', part: 'bd.light', x: sx, y: -h - 6, layer: 'far', period: 1100 + (sx % 9) * 90, tint: 0xd8fff0 });
      }
      // a domed outpost on the ridge
      pathFill(ctx, join(ellipse(480, -120, 60, 40), rect(420, -120, 120, 140)), toCss(darken(pal.far, 0.06)));
      pathFill(ctx, join(rect(470, -178, 4, 60), rect(486, -168, 4, 50)), c2);
      ambient.push({ kind: 'drift', part: 'bd.asteroid', x: 160, y: -330, layer: 'sky', speed: 7, scale: 1.2, tint: lighten(pal.far, 0.2) });
      ambient.push({ kind: 'drift', part: 'bd.asteroid', x: 780, y: -380, layer: 'sky', speed: -5, scale: 0.8, tint: lighten(pal.far, 0.25) });
      ambient.push({ kind: 'drift', part: 'bd.asteroid', x: 1240, y: -300, layer: 'sky', speed: 6, scale: 0.6, tint: lighten(pal.far, 0.3) });
      ambient.push({ kind: 'drift', part: 'bd.skycar', x: 500, y: -330, layer: 'sky', speed: 50, tint: 0xd8fff0, scale: 0.8 });
      break;
    }
  }
  return ambient;
}

// Ambient decoration parts
part('bd.windmill.sails', [
  { d: join(poly([-2, 0, -4, -46, 4, -46, 2, 0]), poly([0, -2, 46, -4, 46, 4, 0, 2]), poly([2, 0, 4, 46, -4, 46, -2, 0]), poly([0, 2, -46, 4, -46, -4, 0, -2])), zone: 'white', line: 0, shade: false, light: false },
  { d: circle(0, 0, 4), zone: 'white', line: 0, shade: false, light: false },
]);
part('bd.bird', [{ d: join('M-0.77 -0.98 Q-2.33 -1.48 -3.97 -1.48 Q-6.02 -0.95 -8.00 -0.08 Q-5.97 -0.13 -3.97 -0.38 L-1.07 0.41 Z', 'M0.00 -0.92 C0.59 -0.92 1.06 -0.32 1.06 0.43 C1.06 1.17 0.59 1.77 0.00 1.77 C-0.59 1.77 -1.06 1.17 -1.06 0.43 C-1.06 -0.32 -0.59 -0.92 0.00 -0.92 Z', 'M0.00 -1.81 C0.39 -1.81 0.71 -1.49 0.71 -1.10 C0.71 -0.71 0.39 -0.39 0.00 -0.39 C-0.39 -0.39 -0.71 -0.71 -0.71 -1.10 C-0.71 -1.49 -0.39 -1.81 0.00 -1.81 Z', 'M0.77 -0.98 Q2.33 -1.48 3.97 -1.48 Q6.02 -0.95 8.00 -0.08 Q5.97 -0.13 3.97 -0.38 L1.07 0.41 Z'), zone: 'white', line: 0, shade: false, light: false }]);
/**
 * A pale smoke puff for the scenes' emitters (round 3): `fx.p.smoke`'s shape in white with its cel shade,
 * so the emitter's tint sets the grey exactly (`fx.p.smoke` is a dark grey; tinted, it reads as soot over
 * a painted plume). Volcano plumes, camp smoke and steam.
 */
part('bd.puff', [{ d: join(circle(0, 0, 6), circle(5, -2, 4.6), circle(-5, -1.4, 4.4), circle(0.8, -5, 4.8)), zone: 'white', line: 0, alpha: 0.9 }]);

/**
 * Bird frames (UI art audit #5; world wave A part 2: the side view's fan tail and fin-like wing read as a fish at
 * sky scale, so the birds are the gull-wing "M" seen head-on): a small oval body with its head, and each wing an arm
 * and a pointed hand; five flap frames (up, mid stroke, down, mid stroke, rising) and a glide pose, about 22 lu tip
 * to tip. The wings sit a touch lighter than the body (alpha 0.9) and the raised frames show a translucent trailing
 * edge (alpha 0.55), so a tinted silhouette still reads two-tone.
 */
part('bd.bird.f0', [{ d: join('M-2.47 -0.36 L-4.78 -3.95 L-6.67 -9.58 Q-7.12 -9.36 -5.62 -3.24 Z', 'M2.47 -0.36 L4.78 -3.95 L6.67 -9.58 Q7.12 -9.36 5.62 -3.24 Z'), zone: 'white', line: 0, alpha: 0.55, shade: false, light: false }, { d: join('M0.00 -1.90 C0.83 -1.90 1.50 -1.05 1.50 0.00 C1.50 1.05 0.83 1.90 0.00 1.90 C-0.83 1.90 -1.50 1.05 -1.50 0.00 C-1.50 -1.05 -0.83 -1.90 0.00 -1.90 Z', 'M0.00 -3.15 C0.55 -3.15 1.00 -2.70 1.00 -2.15 C1.00 -1.60 0.55 -1.15 0.00 -1.15 C-0.55 -1.15 -1.00 -1.60 -1.00 -2.15 C-1.00 -2.70 -0.55 -3.15 0.00 -3.15 Z'), zone: 'white', line: 0, shade: false, light: false }, { d: join('M-0.53 -1.64 Q-1.74 -3.44 -3.48 -4.79 Q-4.85 -7.30 -6.67 -9.58 Q-5.86 -6.70 -4.78 -3.95 L-2.07 -0.36 Z', 'M0.53 -1.64 Q1.74 -3.44 3.48 -4.79 Q4.85 -7.30 6.67 -9.58 Q5.86 -6.70 4.78 -3.95 L2.07 -0.36 Z'), zone: 'white', line: 0, alpha: 0.9, shade: false, light: false }]);
part('bd.bird.f1', [{ d: join('M-2.14 0.50 L-5.24 -1.55 L-10.38 0.39 Q-10.14 0.84 -5.72 -0.57 Z', 'M2.14 0.50 L5.24 -1.55 L10.38 0.39 Q10.14 0.84 5.72 -0.57 Z'), zone: 'white', line: 0, alpha: 0.55, shade: false, light: false }, { d: join('M0.00 -1.30 C0.83 -1.30 1.50 -0.45 1.50 0.60 C1.50 1.65 0.83 2.50 0.00 2.50 C-0.83 2.50 -1.50 1.65 -1.50 0.60 C-1.50 -0.45 -0.83 -1.30 0.00 -1.30 Z', 'M0.00 -2.55 C0.55 -2.55 1.00 -2.10 1.00 -1.55 C1.00 -1.00 0.55 -0.55 0.00 -0.55 C-0.55 -0.55 -1.00 -1.00 -1.00 -1.55 C-1.00 -2.10 -0.55 -2.55 0.00 -2.55 Z'), zone: 'white', line: 0, shade: false, light: false }, { d: join('M-0.86 -1.30 Q-2.91 -2.52 -5.27 -3.10 Q-7.94 -1.58 -10.38 0.39 Q-7.74 -0.45 -5.24 -1.55 L-1.74 0.50 Z', 'M0.86 -1.30 Q2.91 -2.52 5.27 -3.10 Q7.94 -1.58 10.38 0.39 Q7.74 -0.45 5.24 -1.55 L1.74 0.50 Z'), zone: 'white', line: 0, alpha: 0.9, shade: false, light: false }]);
part('bd.bird.f2', [{ d: join('M0.00 -0.60 C0.83 -0.60 1.50 0.25 1.50 1.30 C1.50 2.35 0.83 3.20 0.00 3.20 C-0.83 3.20 -1.50 2.35 -1.50 1.30 C-1.50 0.25 -0.83 -0.60 0.00 -0.60 Z', 'M0.00 -1.85 C0.55 -1.85 1.00 -1.40 1.00 -0.85 C1.00 -0.30 0.55 0.15 0.00 0.15 C-0.55 0.15 -1.00 -0.30 -1.00 -0.85 C-1.00 -1.40 -0.55 -1.85 0.00 -1.85 Z'), zone: 'white', line: 0, shade: false, light: false }, { d: join('M-1.71 -0.61 Q-3.86 0.09 -5.73 1.43 Q-7.91 3.43 -9.76 5.82 Q-7.24 4.40 -4.91 2.75 L-0.89 1.21 Z', 'M1.71 -0.61 Q3.86 0.09 5.73 1.43 Q7.91 3.43 9.76 5.82 Q7.24 4.40 4.91 2.75 L0.89 1.21 Z'), zone: 'white', line: 0, alpha: 0.9, shade: false, light: false }]);
part('bd.bird.f3', [{ d: join('M0.00 -1.10 C0.83 -1.10 1.50 -0.25 1.50 0.80 C1.50 1.85 0.83 2.70 0.00 2.70 C-0.83 2.70 -1.50 1.85 -1.50 0.80 C-1.50 -0.25 -0.83 -1.10 0.00 -1.10 Z', 'M0.00 -2.35 C0.55 -2.35 1.00 -1.90 1.00 -1.35 C1.00 -0.80 0.55 -0.35 0.00 -0.35 C-0.55 -0.35 -1.00 -0.80 -1.00 -1.35 C-1.00 -1.90 -0.55 -2.35 0.00 -2.35 Z'), zone: 'white', line: 0, shade: false, light: false }, { d: join('M-1.16 -1.19 Q-3.45 -1.72 -5.84 -1.56 Q-8.24 0.31 -10.35 2.60 Q-7.82 1.39 -5.47 -0.06 L-1.44 0.79 Z', 'M1.16 -1.19 Q3.45 -1.72 5.84 -1.56 Q8.24 0.31 10.35 2.60 Q7.82 1.39 5.47 -0.06 L1.44 0.79 Z'), zone: 'white', line: 0, alpha: 0.9, shade: false, light: false }]);
part('bd.bird.f4', [{ d: join('M-2.20 0.27 L-5.38 -2.07 L-10.82 -3.81 Q-10.91 -3.31 -5.93 -1.12 Z', 'M2.20 0.27 L5.38 -2.07 L10.82 -3.81 Q10.91 -3.31 5.93 -1.12 Z'), zone: 'white', line: 0, alpha: 0.55, shade: false, light: false }, { d: join('M0.00 -1.50 C0.83 -1.50 1.50 -0.65 1.50 0.40 C1.50 1.45 0.83 2.30 0.00 2.30 C-0.83 2.30 -1.50 1.45 -1.50 0.40 C-1.50 -0.65 -0.83 -1.50 0.00 -1.50 Z', 'M0.00 -2.75 C0.55 -2.75 1.00 -2.30 1.00 -1.75 C1.00 -1.20 0.55 -0.75 0.00 -0.75 C-0.55 -0.75 -1.00 -1.20 -1.00 -1.75 C-1.00 -2.30 -0.55 -2.75 0.00 -2.75 Z'), zone: 'white', line: 0, shade: false, light: false }, { d: join('M-0.80 -1.47 Q-2.65 -2.80 -4.85 -3.53 Q-7.79 -3.91 -10.82 -3.81 Q-8.13 -2.79 -5.38 -2.07 L-1.80 0.27 Z', 'M0.80 -1.47 Q2.65 -2.80 4.85 -3.53 Q7.79 -3.91 10.82 -3.81 Q8.13 -2.79 5.38 -2.07 L1.80 0.27 Z'), zone: 'white', line: 0, alpha: 0.9, shade: false, light: false }]);
part('bd.bird.f5', [{ d: join('M0.00 -1.30 C0.83 -1.30 1.50 -0.45 1.50 0.60 C1.50 1.65 0.83 2.50 0.00 2.50 C-0.83 2.50 -1.50 1.65 -1.50 0.60 C-1.50 -0.45 -0.83 -1.30 0.00 -1.30 Z', 'M0.00 -2.55 C0.55 -2.55 1.00 -2.10 1.00 -1.55 C1.00 -1.00 0.55 -0.55 0.00 -0.55 C-0.55 -0.55 -1.00 -1.00 -1.00 -1.55 C-1.00 -2.10 -0.55 -2.55 0.00 -2.55 Z'), zone: 'white', line: 0, shade: false, light: false }, { d: join('M-1.09 -1.38 Q-3.28 -2.08 -5.60 -2.09 Q-8.49 -1.34 -11.28 -0.11 Q-8.41 -0.18 -5.60 -0.54 L-1.51 0.58 Z', 'M1.09 -1.38 Q3.28 -2.08 5.60 -2.09 Q8.49 -1.34 11.28 -0.11 Q8.41 -0.18 5.60 -0.54 L1.51 0.58 Z'), zone: 'white', line: 0, alpha: 0.9, shade: false, light: false }]);
part('bd.drone.f0', [{ d: rrect(-7, -3, 14, 6, 3), zone: 'white', line: 0, shade: false, light: false }, { d: join(rect(-8.6, -6, 1.6, 3.2), rect(7, -6, 1.6, 3.2)), zone: 'white', line: 0, shade: false, light: false }, { d: join(rrect(-14, -7.6, 12, 1.6, 0.8), rrect(2, -7.6, 12, 1.6, 0.8)), zone: 'white', line: 0, alpha: 0.6, shade: false, light: false }, { d: circle(5, 0, 1.4), zone: 'white', line: 0, alpha: 0.45, shade: false, light: false }]);
part('bd.drone.f1', [{ d: rrect(-7, -3, 14, 6, 3), zone: 'white', line: 0, shade: false, light: false }, { d: join(rect(-8.6, -6, 1.6, 3.2), rect(7, -6, 1.6, 3.2)), zone: 'white', line: 0, shade: false, light: false }, { d: join(rrect(-13, -7.6, 10, 1.6, 0.8), rrect(3, -7.6, 10, 1.6, 0.8)), zone: 'white', line: 0, alpha: 0.6, shade: false, light: false }, { d: circle(5, 0, 1.4), zone: 'white', line: 0, alpha: 0.45, shade: false, light: false }]);
part('bd.drone.f2', [{ d: rrect(-7, -3, 14, 6, 3), zone: 'white', line: 0, shade: false, light: false }, { d: join(rect(-8.6, -6, 1.6, 3.2), rect(7, -6, 1.6, 3.2)), zone: 'white', line: 0, shade: false, light: false }, { d: join(rrect(-11, -7.6, 6, 1.6, 0.8), rrect(5, -7.6, 6, 1.6, 0.8)), zone: 'white', line: 0, alpha: 0.6, shade: false, light: false }, { d: circle(5, 0, 1.4), zone: 'white', line: 0, alpha: 0.45, shade: false, light: false }]);
part('bd.drone.f3', [{ d: rrect(-7, -3, 14, 6, 3), zone: 'white', line: 0, shade: false, light: false }, { d: join(rect(-8.6, -6, 1.6, 3.2), rect(7, -6, 1.6, 3.2)), zone: 'white', line: 0, shade: false, light: false }, { d: join(rrect(-10, -7.6, 4, 1.6, 0.8), rrect(6, -7.6, 4, 1.6, 0.8)), zone: 'white', line: 0, alpha: 0.6, shade: false, light: false }, { d: circle(5, 0, 1.4), zone: 'white', line: 0, alpha: 0.45, shade: false, light: false }]);
part('bd.drone.f4', [{ d: rrect(-7, -3, 14, 6, 3), zone: 'white', line: 0, shade: false, light: false }, { d: join(rect(-8.6, -6, 1.6, 3.2), rect(7, -6, 1.6, 3.2)), zone: 'white', line: 0, shade: false, light: false }, { d: join(rrect(-12, -7.6, 8, 1.6, 0.8), rrect(4, -7.6, 8, 1.6, 0.8)), zone: 'white', line: 0, alpha: 0.6, shade: false, light: false }, { d: circle(5, 0, 1.4), zone: 'white', line: 0, alpha: 0.45, shade: false, light: false }]);
part('bd.drone.f5', [{ d: rrect(-7, -3, 14, 6, 3), zone: 'white', line: 0, shade: false, light: false }, { d: join(rect(-8.6, -6, 1.6, 3.2), rect(7, -6, 1.6, 3.2)), zone: 'white', line: 0, shade: false, light: false }, { d: join(rrect(-13, -7.6, 10, 1.6, 0.8), rrect(3, -7.6, 10, 1.6, 0.8)), zone: 'white', line: 0, alpha: 0.6, shade: false, light: false }, { d: circle(5, 0, 1.4), zone: 'white', line: 0, alpha: 0.45, shade: false, light: false }]);
part('bd.manta.f0', [{ d: 'M-10 0 Q-4 -10 0 -3 Q4 -10 10 0 Q4 2 0 4 Q-4 2 -10 0 Z', zone: 'white', line: 0, shade: false, light: false }, { d: 'M-1 2.6 L-12 9 L-1.4 3.8 Z', zone: 'white', line: 0, alpha: 0.7, shade: false, light: false }]);
part('bd.manta.f1', [{ d: 'M-10 0 Q-4 -7 0 -3 Q4 -7 10 0 Q4 2 0 4 Q-4 2 -10 0 Z', zone: 'white', line: 0, shade: false, light: false }, { d: 'M-1 2.6 L-12 9 L-1.4 3.8 Z', zone: 'white', line: 0, alpha: 0.7, shade: false, light: false }]);
part('bd.manta.f2', [{ d: 'M-10 0 Q-4 -2 0 -3 Q4 -2 10 0 Q4 2 0 4 Q-4 2 -10 0 Z', zone: 'white', line: 0, shade: false, light: false }, { d: 'M-1 2.6 L-12 9 L-1.4 3.8 Z', zone: 'white', line: 0, alpha: 0.7, shade: false, light: false }]);
part('bd.manta.f3', [{ d: 'M-10 0 Q-4 1 0 -3 Q4 1 10 0 Q4 2 0 4 Q-4 2 -10 0 Z', zone: 'white', line: 0, shade: false, light: false }, { d: 'M-1 2.6 L-12 9 L-1.4 3.8 Z', zone: 'white', line: 0, alpha: 0.7, shade: false, light: false }]);
part('bd.manta.f4', [{ d: 'M-10 0 Q-4 -5 0 -3 Q4 -5 10 0 Q4 2 0 4 Q-4 2 -10 0 Z', zone: 'white', line: 0, shade: false, light: false }, { d: 'M-1 2.6 L-12 9 L-1.4 3.8 Z', zone: 'white', line: 0, alpha: 0.7, shade: false, light: false }]);
part('bd.manta.f5', [{ d: 'M-10 0 Q-4 -3 0 -3 Q4 -3 10 0 Q4 2 0 4 Q-4 2 -10 0 Z', zone: 'white', line: 0, shade: false, light: false }, { d: 'M-1 2.6 L-12 9 L-1.4 3.8 Z', zone: 'white', line: 0, alpha: 0.7, shade: false, light: false }]);
part('bd.light', [
  { d: circle(0, 0, 7), zone: 'white', line: 0, alpha: 0.25, shade: false, light: false },
  { d: circle(0, 0, 2.6), zone: 'white', line: 0, shade: false, light: false },
]);
/** A little steam train (industrial viaduct), running right. */
part('bd.train', [
  { d: join(rrect(0, -14, 22, 12, 2), rect(16, -22, 6, 9), rect(4, -20, 4, 7)), zone: 'white', line: 0, shade: 'auto', light: false },
  { d: join(rrect(-26, -12, 24, 10, 2), rrect(-52, -12, 24, 10, 2)), zone: 'white', line: 0, shade: 'auto', light: false },
]);
/** A drifting asteroid (cosmic sky). */
part('bd.asteroid', [
  { d: blob([-14, 2, -12, -8, -2, -13, 10, -10, 15, 0, 8, 9, -6, 10], 0.8), zone: 'white', line: 0, shade: 'auto', light: false },
  { d: join(circle(-4, -3, 2.4), circle(5, 3, 1.8)), zone: 'white', line: 0, alpha: 0.5, shade: false, light: false },
]);
part('bd.skycar', [
  { d: blob([-16, 0, -10, -6, 8, -6, 18, 0, 10, 4, -12, 4], 0.7), zone: 'white', line: 0, shade: 'auto', light: false },
  { d: limb(-22, 1, 1, -34, 1, 0.5), zone: 'white', line: 0, alpha: 0.5, shade: false, light: false },
]);
