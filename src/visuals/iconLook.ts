/**
 * The troops' look for code-drawn card art on a canvas (queue item 55, T-R4: one art family).
 *
 * The troop portraits are rendered sheets (`art/blender/README.md`, the detail standard): an outline in the
 * fill's own dark (outline v4: fill × 0.46, HSV value at most 0.42, never black), a shadow band (fill × 0.74)
 * and a top rim, a band just inside the silhouette where it faces up, in the part's own lit colour. Code-drawn
 * parts otherwise paint A11's first rule (`draw.ts`: an 18% crescent, a soft white blob, fill × 0.55 lines),
 * which beside a rendered portrait reads as a second, flatter style. A power card's vignette
 * (`parts/powerVignettes.ts`) paints its parts with this module instead, so the Army row is one family.
 *
 * Widths are given in canvas pixels and turned into part units by the caller's scale, so a vignette's line and
 * rim weigh the same at every card size whatever each part's own scale. Canvas 2D only (portraits); the battle
 * keeps `draw.ts`.
 */
import { layerColor, type PaintOptions } from './draw';
import { hexToRgb, mix, rgbToHex, toCss, type Palette } from './palette';
import { pathBounds, type Mat } from './svg';
import type { LayerDef, PartDef } from './types';

type Ctx2D = CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D;

/** Outline v4 (L5): fill × 0.46 with the HSV value capped at 0.42, so pale parts still get a dark line. */
export function troopLine(c: number): number {
  const [r, g, b] = hexToRgb(c).map((v) => v * 0.46) as [number, number, number];
  const v = Math.max(r, g, b) / 255;
  const k = v > 0.42 ? 0.42 / v : 1;
  return rgbToHex(r * k, g * k, b * k);
}

/** The shadow band: fill × 0.74, warm fills nudged a little toward red (the sheets' 8° shift). */
export function troopShade(c: number): number {
  const [r, g, b] = hexToRgb(c);
  const warm = r > b + 16;
  return rgbToHex(r * (warm ? 0.78 : 0.74), g * 0.72, b * (warm ? 0.68 : 0.74));
}

/** The top rim (L3): the part's own colour with its value raised, hue kept (never a white overlay). */
export function troopLit(c: number): number {
  const [r, g, b] = hexToRgb(c);
  const max = Math.max(r, g, b, 1);
  // lift toward the brightest version of the same hue, then a little toward white for dark fills
  const k = Math.min(255 / max, 1.35);
  const lifted = rgbToHex(r * k, g * k, b * k);
  return mix(lifted, 0xffffff, max < 110 ? 0.22 : 0.14);
}

const pathCache = new Map<string, Path2D>();

function path2d(d: string): Path2D {
  let p = pathCache.get(d);
  if (!p) {
    p = new Path2D(d);
    pathCache.set(d, p);
  }
  return p;
}

export interface TroopPaint {
  palette: Palette;
  /** Part units → canvas pixels (a uniform scale with a rotation and a move). */
  m: Mat;
  /** The outline in canvas pixels (0 = none); a layer with a thin `line` gets 60% of it. */
  linePx: number;
  /** The top rim's depth in canvas pixels. */
  rimPx: number;
  /** Multiplies every layer's alpha. */
  alpha?: number;
  /** Paints fills only: glows, flashes and other light, which never take a line, a band or a rim. */
  flat?: boolean;
  /** Gives a line to layers drawn without one (`line: 0`). */
  forceLine?: boolean;
  /** Replaces every layer's colour by a mix toward this colour (a part tinted for one power). */
  tint?: { color: number; amount: number };
}

function scaleOf(m: Mat): number {
  return Math.hypot(m[0], m[1]) || 1;
}

/** A screen-space offset (canvas pixels) in the part's own units, so the light stays up and left when a part turns. */
function toLocal(m: Mat, sx: number, sy: number): [number, number] {
  const det = m[0] * m[3] - m[1] * m[2] || 1;
  return [(m[3] * sx - m[2] * sy) / det, (-m[1] * sx + m[0] * sy) / det];
}

function paintLayer(ctx: Ctx2D, l: LayerDef, o: TroopPaint, paint: PaintOptions): void {
  const k = scaleOf(o.m);
  const alpha = (l.alpha ?? 1) * (o.alpha ?? 1);
  if (alpha <= 0.001) return;
  let c = layerColor(l, paint);
  if (o.tint) c = mix(c, o.tint.color, o.tint.amount);
  const p = path2d(l.d);
  const b = pathBounds(l.d);
  const shortPx = Math.min(b.maxX - b.minX, b.maxY - b.minY) * k;
  ctx.save();
  ctx.setTransform(o.m[0], o.m[1], o.m[2], o.m[3], o.m[4], o.m[5]);
  ctx.globalAlpha = alpha;
  ctx.fillStyle = toCss(c);
  ctx.fill(p);
  const shaded = !o.flat && l.shade !== false && shortPx >= 5;
  if (shaded) {
    ctx.save();
    ctx.clip(p);
    if (typeof l.shade === 'string' && l.shade !== 'auto') {
      ctx.fillStyle = toCss(troopShade(c));
      ctx.fill(path2d(l.shade));
    } else {
      // The band: the whole shape in shadow, then the lit copy moved up and to the left.
      const off = Math.max(1.2, Math.min(7, shortPx * 0.17));
      const [dx, dy] = toLocal(o.m, -off * 0.55, -off);
      ctx.fillStyle = toCss(troopShade(c));
      ctx.fill(p);
      ctx.translate(dx, dy);
      ctx.fillStyle = toCss(c);
      ctx.fill(p);
    }
    ctx.restore();
  }
  const lit = !o.flat && l.light !== false && shortPx >= 6;
  if (lit) {
    // The rim: the shape minus itself moved down by the rim's depth (an even-odd clip), in the lifted colour.
    const [dx, dy] = toLocal(o.m, 0, Math.min(o.rimPx, shortPx * 0.2));
    const pad = (b.maxX - b.minX + b.maxY - b.minY) * 2;
    const band = new Path2D();
    band.rect(b.minX - pad, b.minY - pad, b.maxX - b.minX + pad * 2, b.maxY - b.minY + pad * 2);
    band.addPath(p, new DOMMatrix([1, 0, 0, 1, dx, dy]));
    ctx.save();
    ctx.clip(p);
    ctx.clip(band, 'evenodd');
    ctx.fillStyle = toCss(troopLit(c));
    ctx.fill(p);
    ctx.restore();
  }
  const line = o.flat ? 0 : l.line === 0 && !o.forceLine ? 0 : (l.line !== undefined && l.line > 0 && l.line < 1 ? 0.6 : 1) * o.linePx;
  if (line > 0) {
    ctx.lineWidth = line / k;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.strokeStyle = toCss(troopLine(c));
    ctx.stroke(p);
  }
  ctx.restore();
}

/** Paints a part in the troops' look (team zones in their grey; card art has no team). */
export function paintTroopPart(ctx: Ctx2D, part: PartDef, o: TroopPaint): void {
  const paint: PaintOptions = { palette: o.palette, teamColor: null, group: 'all' };
  for (const l of part.layers) paintLayer(ctx, l, o, paint);
}
