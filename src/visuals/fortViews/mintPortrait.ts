/**
 * A Mint's card portrait (queue item 42): the same building the lane draws (`mintArt.ts`), on the age plate with
 * its foil frame, a full purse heap in front. Placeholder code art like the battle view (`MINT_VISUALS`).
 */
import type { AgeId, Foil } from '@/contracts/ids';
import { portraitCanvas } from '../portraitCanvas';
import { drawPortraitPlate, foilFrame } from '../portraits';
import { coinHeap, INK, INK_W, MINT_ART, MINT_FOOT_LU, MINT_HEIGHT_LU, type Pen, type PenStyle } from './mintArt';

const css = (c: number, a = 1): string => `rgba(${(c >> 16) & 255},${(c >> 8) & 255},${c & 255},${a})`;

/** A `Pen` on a 2D canvas (the lane's `GraphicsPen` twin). */
export class CanvasPen implements Pen {
  constructor(readonly ctx: CanvasRenderingContext2D) {}

  private finish(s: PenStyle): void {
    const c = this.ctx;
    if (s.fill !== undefined) {
      c.fillStyle = css(s.fill, s.alpha ?? 1);
      c.fill();
    }
    if (s.ink !== false) {
      c.strokeStyle = css(INK, 0.95);
      c.lineWidth = s.width ?? INK_W;
      c.lineJoin = 'round';
      c.lineCap = 'round';
      c.stroke();
    }
  }

  poly(pts: readonly number[], s: PenStyle): void {
    const c = this.ctx;
    c.beginPath();
    c.moveTo(pts[0] ?? 0, pts[1] ?? 0);
    for (let i = 2; i < pts.length; i += 2) c.lineTo(pts[i] ?? 0, pts[i + 1] ?? 0);
    c.closePath();
    this.finish(s);
  }

  rect(x: number, y: number, w: number, h: number, s: PenStyle, r = 0): void {
    const c = this.ctx;
    c.beginPath();
    if (r > 0 && typeof c.roundRect === 'function') c.roundRect(x, y, w, h, r);
    else c.rect(x, y, w, h);
    this.finish(s);
  }

  circle(x: number, y: number, r: number, s: PenStyle): void {
    this.ellipse(x, y, r, r, s);
  }

  ellipse(x: number, y: number, rx: number, ry: number, s: PenStyle): void {
    const c = this.ctx;
    c.beginPath();
    c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    this.finish(s);
  }

  line(pts: readonly number[], color: number, width: number, alpha = 1): void {
    const c = this.ctx;
    c.beginPath();
    c.moveTo(pts[0] ?? 0, pts[1] ?? 0);
    for (let i = 2; i < pts.length; i += 2) c.lineTo(pts[i] ?? 0, pts[i + 1] ?? 0);
    c.strokeStyle = css(color, alpha);
    c.lineWidth = width;
    c.lineCap = 'round';
    c.lineJoin = 'round';
    c.stroke();
  }
}

/** Draws a Mint (building, tool at rest, full heap) into `ctx` with its feet at (0, 0) in lu. */
export function drawMint(ctx: CanvasRenderingContext2D, age: AgeId, teamColor: number): void {
  const a = MINT_ART[age];
  const pen = new CanvasPen(ctx);
  a.draw(pen, teamColor);
  ctx.save();
  ctx.translate(a.mover.x, a.mover.y);
  if (a.mover.kind === 'rotate') ctx.rotate(a.mover.rest);
  a.mover.draw(pen, teamColor);
  ctx.restore();
  coinHeap(pen, a.heapX, 4);
}

export interface MintPortraitOptions {
  age: AgeId;
  size: number;
  foil: Foil;
  teamColor: number;
  plate: boolean;
}

/** The card portrait as a PNG data URL ('' without a DOM). */
export function renderMintPortrait(o: MintPortraitOptions): string {
  if (typeof document === 'undefined') return '';
  // the page's scratch canvas (`portraitCanvas.ts`): drawn and encoded in one go
  const drawn = portraitCanvas('main', o.size);
  if (!drawn) return '';
  const { canvas: c, ctx } = drawn;
  if (o.plate) drawPortraitPlate(ctx, o.age, o.size);
  // the building's box in lu: the footing's width, from the tallest roof to the shadow
  const w = MINT_FOOT_LU * 2 + 14;
  const h = MINT_HEIGHT_LU + 8;
  const inner = o.size * (o.plate ? (o.foil === 'none' ? 0.8 : 0.7) : 0.96);
  const k = inner / Math.max(w, h);
  ctx.save();
  ctx.translate(o.size / 2 + 2 * k, o.size / 2 + (h / 2 - 4) * k + o.size * 0.02);
  ctx.scale(k, k);
  drawMint(ctx, o.age, o.teamColor);
  ctx.restore();
  if (o.plate) foilFrame(ctx, o.foil, o.size);
  return c.toDataURL('image/png');
}
