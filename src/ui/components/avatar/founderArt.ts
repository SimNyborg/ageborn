/**
 * The founder looks (queue item 35, design item35 6.2-6.3): the Cave Wall banner's emblem and the Cornerstone Frame.
 *
 * The idea is the oldest "I was here" people made: a hand pressed to a cave wall with red ochre blown around it,
 * which leaves the bare stone of the palm inside a sprayed halo. Ageborn's every war starts in the Stone Age, so the
 * founder mark is that stencil.
 *
 * Both pieces are drawn in the same system as their neighbours, so they read as one family with them and swap the
 * same way (a lookup by id in `ProfileArt.tsx`):
 *
 * - **Cave Wall** joins the banners: the shared cloth, rod, hems and sway, in a buff hide with bone finials, painted
 *   with three ochre stencils (one large, two small and lower) and a few ochre dots above them, with hairline cracks.
 * - **Cornerstone** joins the frames: the shared 11-unit ring as dressed limestone blocks with mortar joints and
 *   corner quoins, lit from the upper left; a wider keystone on the top band carries one stencil; a flat stone seat on
 *   the bottom band holds the rank badge when the ranks are on. One slow glint (still under Reduce motion).
 *
 * Flat fills, one shadow band and one highlight per part, outlines in the fill's dark (A11); the sprayed halo is two flat
 * tones, not a gradient. No team blue or orange.
 */
import { corners, FRAME_RING, sides, type FrameArt } from './frameKit';
import { ell, mapPath, rr } from './path';
import type { Shape } from './types';

/** Red ochre, the stencils' two tones. */
const OCHRE = '#b4472b';
const OCHRE_LIGHT = '#cf6a3c';

/**
 * A hand stencil's palm and fingers (pointing up, the thumb to the left), as one path of rounded rectangles that all
 * wind the same way, so they fill as one shape. `s` is the palm's width; `tilt` turns it about its centre.
 */
export function handPath(cx: number, cy: number, s: number, tilt = 0): string {
  const capsule = (x: number, y: number, w: number, h: number, deg: number, ox: number, oy: number): string => {
    const a = (deg * Math.PI) / 180;
    const c = Math.cos(a);
    const n = Math.sin(a);
    return mapPath(rr(x, y, w, h, w / 2), (px, py) => [ox + (px - ox) * c - (py - oy) * n, oy + (px - ox) * n + (py - oy) * c]);
  };
  const parts = [
    // the palm and the wrist
    rr(-0.5, -0.32, 1, 0.86, 0.34),
    rr(-0.34, 0.4, 0.68, 0.42, 0.14),
    // four fingers, a little splayed, the middle one longest
    capsule(-0.47, -1.02, 0.23, 0.82, -13, -0.36, -0.2),
    capsule(-0.235, -1.16, 0.23, 0.94, -4, -0.12, -0.22),
    capsule(0.005, -1.12, 0.23, 0.9, 4, 0.12, -0.22),
    capsule(0.25, -0.86, 0.21, 0.68, 14, 0.36, -0.18),
    // the thumb, out to the side
    capsule(-0.66, -0.3, 0.24, 0.66, -48, -0.46, 0.18),
  ];
  const a = (tilt * Math.PI) / 180;
  const c = Math.cos(a);
  const n = Math.sin(a);
  return parts.map((d) => mapPath(d, (x, y) => [cx + (x * c - y * n) * s, cy + (x * n + y * c) * s])).join('');
}

/** An uneven blob around (cx, cy): the edge of a sprayed patch, in eight bumps (deterministic, no randomness). */
function blob(cx: number, cy: number, rx: number, ry: number, phase: number): string {
  const n = 16;
  const pts: [number, number][] = [];
  for (let i = 0; i < n; i += 1) {
    const a = (i / n) * Math.PI * 2;
    const k = 1 + 0.07 * Math.sin(a * 4 + phase) + 0.04 * Math.sin(a * 7 + phase * 2);
    pts.push([cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k]);
  }
  // a closed Catmull-Rom curve through the points, as cubic Béziers
  const r = (v: number): string => String(Math.round(v * 100) / 100);
  let d = `M${r(pts[0]![0])} ${r(pts[0]![1])}`;
  for (let i = 0; i < n; i += 1) {
    const p0 = pts[(i - 1 + n) % n]!;
    const p1 = pts[i]!;
    const p2 = pts[(i + 1) % n]!;
    const p3 = pts[(i + 2) % n]!;
    d += `C${r(p1[0] + (p2[0] - p0[0]) / 6)} ${r(p1[1] + (p2[1] - p0[1]) / 6)} ${r(p2[0] - (p3[0] - p1[0]) / 6)} ${r(p2[1] - (p3[1] - p1[1]) / 6)} ${r(p2[0])} ${r(p2[1])}`;
  }
  return `${d}Z`;
}

/**
 * One hand stencil in two flat cel tones: the thin outer overspray, the dense inner spray, a few flecks, and the palm
 * left as bare `stone` inside. `lo` flecks drop at small sizes, where the halo and the hand still read.
 */
export function stencil(cx: number, cy: number, s: number, tilt: number, stone: `#${string}`): Shape[] {
  const hy = cy - s * 0.26;
  const ph = (cx * 7 + cy * 3) % 6;
  return [
    { d: blob(cx, hy, s * 1.12, s * 1.3, ph), c: OCHRE, ln: 0, op: 0.5 },
    { d: blob(cx, hy, s * 0.9, s * 1.08, ph + 1.3), c: OCHRE, ln: 0, op: 0.88 },
    { d: blob(cx - s * 0.1, hy - s * 0.15, s * 0.62, s * 0.78, ph + 2.1), c: OCHRE_LIGHT, ln: 0, op: 0.75, lo: true },
    { d: ell(cx - s * 1.02, cy + s * 0.5, s * 0.07) + ell(cx + s * 1.08, cy - s * 0.95, s * 0.06) + ell(cx + s * 0.9, cy + s * 0.5, s * 0.05), c: OCHRE, ln: 0, op: 0.8, lo: true },
    { d: handPath(cx, cy, s, tilt), c: stone, ln: 0 },
  ];
}

// ---- the Cave Wall banner ---------------------------------------------------------------------

/** The hide's buff and the bone of the finials and hems. */
export const CAVE_WALL_CLOTH = '#c2a274';
export const CAVE_WALL_TRIM = '#e8dcc0';
/** The bare stone a palm leaves: a touch lighter than the hide, so the hand reads at a tile's 40 px. */
const CAVE_WALL_PALM = '#dcc497';

/** The emblem (the banner box's 40 × 54 units; the cloth runs from y 5.4 to the swallowtail at 38-46). */
export const CAVE_WALL_EMBLEM: Shape[] = [
  // hairline cracks in the wall
  { d: 'M7.6 14.6L10.4 17.2L9.8 20.6M31.6 19.8L29.4 23.4L30.6 26.8M16.2 36.6L18.6 34.8', c: '#8a7048', st: true, ln: 0.55, op: 0.8, lo: true },
  // the ochre dots above, as painted on real walls
  { d: ell(12.4, 13.2, 1.05) + ell(15.2, 11.6, 0.9) + ell(25.6, 11.8, 0.95) + ell(28.2, 13.6, 0.85), c: OCHRE, sh: 0, hl: 0, ln: 0 },
  // two small hands low at the sides, then the large one in the middle on top of them
  ...stencil(11.6, 31.6, 4.1, -20, CAVE_WALL_PALM),
  ...stencil(28.6, 30.8, 3.9, 16, CAVE_WALL_PALM),
  ...stencil(20, 24, 7, -5, CAVE_WALL_PALM),
];

// ---- the Cornerstone Frame ----------------------------------------------------------------------

const STONE = '#b8a98d';
const QUOIN = '#c9bb9e';
const KEY = '#d2c5a6';
const SEAT = '#9c8c72';
const JOINT = '#6f624e';

/** Mortar joints across the band at these places (the keystone takes the middle of the top band). */
const joints = (xs: readonly number[]): string => xs.map((x, i) => `M${x} 0.6L${x + (i % 2 ? 0.6 : -0.6)} 10.6`).join('');
const TOP_JOINTS = joints([31, 89]);
const SIDE_JOINTS = joints([36, 60, 84]);
const BOTTOM_JOINTS = joints([30, 90]);

/** A light lip on the near side of each joint (the dressed face catching the light). */
const lips = (xs: readonly number[]): string => xs.map((x) => `M${x + 1.1} 1.6V9.6`).join('');

/** The keystone, wider at the top, standing a little proud of the band into the opening. */
const KEYSTONE = 'M45 -1.2H75L70.4 20.6H49.6Z';

const cornerstone: FrameArt = {
  shapes: [
    { d: FRAME_RING, c: STONE, sh: 3, hl: 2, ln: 2.4 },
    // the joints between the blocks, and the lit lip of each
    { d: sides(TOP_JOINTS, [0]) + sides(SIDE_JOINTS, [1, 3]) + sides(BOTTOM_JOINTS, [2]), c: JOINT, st: true, ln: 1.2 },
    { d: sides(lips([31, 89]), [0]) + sides(lips([36, 60, 84]), [1, 3]) + sides(lips([30, 90]), [2]), c: '#e6dcc4', st: true, ln: 0.6, op: 0.75, lo: true },
    // chisel marks on the dressed faces
    { d: sides('M24 4.4l1.6 1.2M41 7.2l1.6-1M78 4.6l1.6 1.2M95 7.4l1.6-1'), c: '#8e7f66', st: true, ln: 0.7, op: 0.7, lo: true },
    // corner quoins: larger blocks set across each corner
    { d: corners('M0 0H23V11.4H11.4V23H0Z'), c: QUOIN, sh: 1.6, hl: 1.2, ln: 1.6 },
    { d: corners('M3.4 3.4L7.6 7.6'), c: '#8e7f66', st: true, ln: 0.7, op: 0.7, lo: true },
    // the keystone with its hand
    { d: KEYSTONE, c: KEY, sh: 2.4, hl: 1.4, ln: 2 },
    { d: 'M48.2 1.4L50.8 18.6M71.8 1.4L69.2 18.6', c: '#efe6d0', st: true, ln: 0.7, op: 0.8, lo: true },
    ...stencil(60, 11.6, 6.6, -4, KEY),
    // the seat: a flat dressed stone on the bottom band, wider than the badge
    { d: 'M37.8 101.6H82.2L86.4 104.8V112.6L82.6 115.8H37.4L33.6 112.6V104.8Z', c: SEAT, sh: 2.6, hl: 1.4, ln: 2 },
    { d: 'M40 104.4H80', c: '#c4b597', st: true, ln: 0.8, op: 0.85, lo: true },
    { d: ell(44, 110.4, 0.9) + ell(76.4, 111, 0.8), c: OCHRE, ln: 0, op: 0.85, lo: true },
  ],
  fx: 'glint',
};

/** The founder frames by id (one). */
export const FOUNDER_FRAMES: Record<string, FrameArt> = { cornerstone };

/** Each founder frame's stone (the ring colour behind the art, and the outline of the plate). */
export const FOUNDER_FRAME_COLORS: Record<string, string> = { cornerstone: STONE };
