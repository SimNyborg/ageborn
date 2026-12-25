/**
 * The shared geometry of the profile frames (the 120-unit avatar box; the ring is its outer 11 units):
 * the ring path, the side and corner repeats and the small ornament shapes. The Codex frames
 * (`ProfileArt.tsx`) and the service frames of the ranks (`serviceFrames.ts`, queue item 9) both draw
 * from it, so the two sets share one ring, one outline rule and one cel system.
 */
import { mapPath } from './path';
import type { Shape } from './types';

export type Pt = (x: number, y: number) => [number, number];

export const r2 = (n: number): string => String(Math.round(n * 100) / 100);

/** A closed circle drawn clockwise (a hole inside a counter-clockwise `ell`). */
export const cw = (cx: number, cy: number, r: number): string => `M${r2(cx - r)} ${r2(cy)}A${r2(r)} ${r2(r)} 0 1 1 ${r2(cx + r)} ${r2(cy)}A${r2(r)} ${r2(r)} 0 1 1 ${r2(cx - r)} ${r2(cy)}Z`;

/** A path rotated by `deg` about (ox, oy). */
export const rot = (d: string, deg: number, ox: number, oy: number): string => {
  const a = (deg * Math.PI) / 180;
  const c = Math.cos(a);
  const s = Math.sin(a);
  return mapPath(d, (x, y) => [ox + (x - ox) * c - (y - oy) * s, oy + (x - ox) * s + (y - oy) * c]);
};

/** A four-point sparkle with concave sides. */
export const sparkle = (cx: number, cy: number, r: number): string =>
  `M${r2(cx)} ${r2(cy - r)}Q${r2(cx)} ${r2(cy)} ${r2(cx + r * 0.7)} ${r2(cy)}Q${r2(cx)} ${r2(cy)} ${r2(cx)} ${r2(cy + r)}Q${r2(cx)} ${r2(cy)} ${r2(cx - r * 0.7)} ${r2(cy)}Q${r2(cx)} ${r2(cy)} ${r2(cx)} ${r2(cy - r)}Z`;

/** A gear with `n` flat-topped teeth. */
export const gear = (cx: number, cy: number, ro: number, ri: number, n: number): string => {
  const at = (r: number, deg: number) => `${r2(cx + Math.cos(((deg - 90) * Math.PI) / 180) * r)} ${r2(cy + Math.sin(((deg - 90) * Math.PI) / 180) * r)}`;
  const p = 360 / n;
  let d = '';
  for (let i = 0; i < n; i += 1) {
    const a = i * p;
    d += `${i ? 'L' : 'M'}${at(ri, a - p * 0.3)}L${at(ro, a - p * 0.17)}L${at(ro, a + p * 0.17)}L${at(ri, a + p * 0.3)}A${r2(ri)} ${r2(ri)} 0 0 1 ${at(ri, a + p * 0.7)}`;
  }
  return `${d}Z`;
};

/** A regular hexagon (a bolt head; `turn` 0 has a flat top). */
export const hex = (cx: number, cy: number, r: number, turn = 30): string => {
  let d = '';
  for (let i = 0; i < 6; i += 1) d += `${i ? 'L' : 'M'}${r2(cx + Math.cos(((i * 60 + turn) * Math.PI) / 180) * r)} ${r2(cy + Math.sin(((i * 60 + turn) * Math.PI) / 180) * r)}`;
  return `${d}Z`;
};

/** An ellipse tilted by `deg` (the arc's own rotation, so it stays an exact ellipse); `hole` winds it the other way. */
export const tiltedEll = (cx: number, cy: number, rx: number, ry: number, deg: number, hole = false): string => {
  const a = (deg * Math.PI) / 180;
  const dx = Math.cos(a) * rx;
  const dy = Math.sin(a) * rx;
  const sw = hole ? 1 : 0;
  return `M${r2(cx - dx)} ${r2(cy - dy)}A${r2(rx)} ${r2(ry)} ${r2(deg)} 1 ${sw} ${r2(cx + dx)} ${r2(cy + dy)}A${r2(rx)} ${r2(ry)} ${r2(deg)} 1 ${sw} ${r2(cx - dx)} ${r2(cy - dy)}Z`;
};

/**
 * The near half of a planet's ring (a band `w` wide on an ellipse tilted by `deg`), sampled as a
 * polygon: the part that crosses in front of the planet.
 */
export const ringFront = (cx: number, cy: number, rx: number, ry: number, w: number, deg: number): string => {
  const a = (deg * Math.PI) / 180;
  const c = Math.cos(a);
  const s = Math.sin(a);
  const pt = (rxx: number, ryy: number, t: number) => {
    const x = Math.cos(t) * rxx;
    const y = Math.sin(t) * ryy;
    return `${r2(cx + x * c - y * s)} ${r2(cy + x * s + y * c)}`;
  };
  const n = 18;
  const iry = ry - (w * ry) / rx;
  let d = '';
  for (let i = 0; i <= n; i += 1) d += `${i ? 'L' : 'M'}${pt(rx, ry, (Math.PI * i) / n)}`;
  for (let i = n; i >= 0; i -= 1) d += `L${pt(rx - w, iry, (Math.PI * i) / n)}`;
  return `${d}Z`;
};

const OUTER = 'M0 0H120V120H0Z';
/** The opening, drawn the other way round, so the ring path has a hole. */
const INNER = 'M20 11Q11 11 11 20V100Q11 109 20 109H100Q109 109 109 100V20Q109 11 100 11Z';
export const FRAME_RING = OUTER + INNER;

/** The four sides of a path drawn along the top (quarter turns about the centre). */
const SIDE_TURNS: Pt[] = [(x, y) => [x, y], (x, y) => [120 - y, x], (x, y) => [120 - x, 120 - y], (x, y) => [y, 120 - x]];
export const sides = (d: string, which: readonly number[] = [0, 1, 2, 3]): string => which.map((i) => mapPath(d, SIDE_TURNS[i]!)).join('');
/** The four corners of a path drawn in the top-left corner (mirror flips). */
const CORNER_FLIPS: Pt[] = [(x, y) => [x, y], (x, y) => [120 - x, y], (x, y) => [x, 120 - y], (x, y) => [120 - x, 120 - y]];
export const corners = (d: string, which: readonly number[] = [0, 1, 2, 3]): string => which.map((i) => mapPath(d, CORNER_FLIPS[i]!, i === 1 || i === 2)).join('');
/** A path drawn on the left half and its mirror about x 60 (sweep flags flipped for the mirror). */
export const pair = (d: string, cx = 60): string => mapPath(d, (x, y) => [x, y]) + mapPath(d, (x, y) => [2 * cx - x, y], true);

export interface FrameArt {
  shapes: Shape[];
  /** Raw markup clipped to the ring (reflection bands). */
  bands?: string;
  /**
   * The live motion, all still under Reduce motion: a glint sweep (Chrome), a shimmer (Aeon, Admiralty),
   * light strips that pulse (Pennant) or star rivets that twinkle (Planet).
   */
  fx?: 'glint' | 'shimmer' | 'pulse' | 'twinkle';
  /** Raw markup drawn on top of the shapes in the live picture only (the pulse and twinkle layers). */
  live?: string;
}
