/**
 * The Mint's buildings, one per age (queue item 42, `docs/design-history/item42-gold-building.md` addendum A6),
 * drawn in code in the A11 cartoon style: a dark ink outline, two-tone cel shading lit from the top left, a thin
 * highlight, team colour on an awning or banner, and one moving part (the crew's tool) that strikes on every payout.
 *
 * The drawing is written against a small `Pen`, so the battle view (Pixi `Graphics`, `mintFortView.ts`) and the card
 * portrait (a 2D canvas) draw the same building. Placeholder art: the Blender rigs replace it in a later art round
 * (`MINT_VISUALS[].placeholder`, which blocks a release while it stands).
 *
 * Units are lu with the feet at (0, 0) and y up negative (the VisualDef convention); the building faces right.
 */
import type { AgeId, PendingAgeId } from '@/contracts/ids';

/** One drawing style: a fill, and the ink outline unless `ink` is false. */
export interface PenStyle {
  fill?: number;
  alpha?: number;
  ink?: boolean;
  /** Outline width, lu (default `INK_W`). */
  width?: number;
}

/** The drawing surface the art is written against. */
export interface Pen {
  poly(pts: readonly number[], s: PenStyle): void;
  rect(x: number, y: number, w: number, h: number, s: PenStyle, r?: number): void;
  circle(x: number, y: number, r: number, s: PenStyle): void;
  ellipse(x: number, y: number, rx: number, ry: number, s: PenStyle): void;
  /** An open stroke (no fill). */
  line(pts: readonly number[], color: number, width: number, alpha?: number): void;
}

export const INK = 0x261a12;
export const INK_W = 1.5;
/** The building's height (lu): a medium fort's, under the HP bar. */
export const MINT_HEIGHT_LU = 70;
export const MINT_FOOT_LU = 27;
export const GOLD = 0xf3c13a;
export const GOLD_DARK = 0xc48a1c;
export const GOLD_LIGHT = 0xfff0a8;

/** `c` darker (k < 1) or lighter toward white (k > 1). */
export function shade(c: number, k: number): number {
  const ch = (v: number): number => (k <= 1 ? Math.round(v * k) : Math.round(v + (255 - v) * (k - 1)));
  const r = Math.min(255, ch((c >> 16) & 255));
  const g = Math.min(255, ch((c >> 8) & 255));
  const b = Math.min(255, ch(c & 255));
  return (r << 16) | (g << 8) | b;
}

/** A cel-shaded box: base, the shadowed right part, a top highlight, then the ink outline. */
export function box(p: Pen, x: number, y: number, w: number, h: number, col: number, r = 0): void {
  p.rect(x, y, w, h, { fill: col, ink: false }, r);
  p.rect(x + w * 0.64, y, w * 0.36, h, { fill: shade(col, 0.8), ink: false }, r > 0 ? Math.min(r, w * 0.18) : 0);
  p.rect(x + 1.2, y + 1, w * 0.5, Math.min(1.8, h * 0.2), { fill: shade(col, 1.4), alpha: 0.7, ink: false });
  p.rect(x, y, w, h, { ink: true }, r);
}

/** A cel-shaded polygon: base, then a shadow copy of the points right of `splitX`, then the outline. */
export function slab(p: Pen, pts: readonly number[], col: number, splitX: number): void {
  p.poly(pts, { fill: col, ink: false });
  const right: number[] = [];
  for (let i = 0; i < pts.length; i += 2) right.push(Math.max(splitX, pts[i] as number), pts[i + 1] as number);
  p.poly(right, { fill: shade(col, 0.8), ink: false });
  p.poly(pts, { ink: true });
}

/** A small stack of coins (`n` coins) centred at x on the ground line y. */
export function coinStack(p: Pen, x: number, y: number, n: number): void {
  for (let i = 0; i < n; i++) {
    const cy = y - 1.6 - i * 2.2;
    p.ellipse(x, cy, 3.4, 1.4, { fill: i === n - 1 ? GOLD : GOLD_DARK, width: 1 });
  }
  if (n > 0) p.ellipse(x - 0.9, y - 1.9 - (n - 1) * 2.2, 1.3, 0.5, { fill: GOLD_LIGHT, ink: false, alpha: 0.9 });
}

/** The coin heap in front of the building: 0 (empty) to 4 (a full purse). */
export function coinHeap(p: Pen, x: number, stage: number): void {
  if (stage <= 0) return;
  if (stage >= 3) p.ellipse(x, -2.2, 9 + stage, 3.2, { fill: GOLD_DARK, width: 1.1 });
  const stacks: [number, number][] = [
    [x - 4, 2],
    [x + 3, 3],
    [x - 8, 2],
    [x + 8, 2],
    [x, 4],
    [x - 1, 5],
  ];
  const take = [0, 2, 3, 5, 6][Math.min(4, stage)] ?? 0;
  for (let i = 0; i < take; i++) {
    const [sx, n] = stacks[i] ?? [x, 1];
    coinStack(p, sx, -1, n + (stage >= 4 && i === take - 1 ? 1 : 0));
  }
}

/** How a building's moving part moves on a payout (the view drives it; presentation only). */
export interface MintMover {
  /** Pivot of the part, lu. */
  x: number;
  y: number;
  /** `rotate`: angle (rad) at rest, wound up and on the strike; `drop`: y offset (lu); `slide`: x offset (lu). */
  kind: 'rotate' | 'drop' | 'slide';
  rest: number;
  windup: number;
  strike: number;
  draw(p: Pen, team: number): void;
}

/** Idle life of a building (all optional): a spinning wheel, a pulsing glow, smoke, a flowing sluice. */
export interface MintIdle {
  wheel?: { x: number; y: number; r: number; col: number; spokes: number };
  glow?: { x: number; y: number; r: number; col: number };
  smoke?: { x: number; y: number };
  water?: { x0: number; y0: number; x1: number; y1: number };
  /** The front's shutter (the close): the opening the shutters cover. */
  door: { x: number; y: number; w: number; h: number };
}

export interface MintArt {
  /** The fixed building (`team`: the side's team colour). */
  draw(p: Pen, team: number): void;
  mover: MintMover;
  idle: MintIdle;
  /** Where the coin pops out and the heap sits, lu. */
  coinAt: { x: number; y: number };
  heapX: number;
  /** Debris colours of its materials. */
  debris: readonly number[];
}

/** The ground slab and shadow every Mint stands on. */
function footing(p: Pen, col: number): void {
  p.ellipse(0, 0.5, MINT_FOOT_LU + 3, 3.5, { fill: 0x000000, alpha: 0.18, ink: false });
  box(p, -MINT_FOOT_LU, -5, MINT_FOOT_LU * 2, 5, col, 1.2);
}

const STONE: MintArt = {
  draw(p, team) {
    footing(p, 0x8a7d6c);
    // two trestle A-frames
    for (const tx of [-17, 12]) {
      p.line([tx - 6, -4, tx, -30 + (tx < 0 ? -6 : 0), tx + 6, -4], INK, 3.4);
      p.line([tx - 6, -4, tx, -30 + (tx < 0 ? -6 : 0), tx + 6, -4], 0x8b5e34, 1.8);
    }
    // the hide awning on two poles over the upper end, team stripe at its hem
    p.line([-24, -4, -24, -56], INK, 3);
    p.line([-24, -4, -24, -56], 0x7a5230, 1.5);
    p.line([-4, -4, -4, -52], INK, 3);
    p.line([-4, -4, -4, -52], 0x7a5230, 1.5);
    slab(p, [-28, -55, -1, -51, 1, -46, -27, -49], 0xcda46c, -12);
    p.poly([-27.4, -49.4, 0.8, -46.4, 0.4, -44, -27, -47], { fill: team, width: 1.1 });
    // the log sluice, high on the left, its water and riffles
    slab(p, [-27, -38, 25, -24, 25, -18, -27, -32], 0x9b6b3f, 8);
    for (let i = 0; i < 5; i++) {
      const x = -20 + i * 10;
      const y = -35.5 + i * 2.7;
      p.line([x, y, x + 1.2, y + 4], 0x5e3c20, 1.3);
    }
    p.ellipse(-27, -35, 2.2, 3, { fill: 0x7a5230, width: 1.2 });
    // a gravel heap at the outlet
    p.poly([18, -5, 23, -12, 30, -12, 34, -5], { fill: 0x9f927e, width: 1.2 });
    p.circle(24, -10, 1.3, { fill: 0xb7ab96, ink: false });
    p.circle(28.5, -9, 1, { fill: GOLD, ink: false });
  },
  // the panner's pan, rocking on the payout
  mover: {
    x: 13,
    y: -13,
    kind: 'rotate',
    rest: 0,
    windup: -0.35,
    strike: 0.3,
    draw(p, team) {
      // the panner: a crouched figure in a hide tunic with the team band
      p.circle(-2, -14, 3.6, { fill: 0xd9a77a });
      p.poly([-6, -10, 2, -10, 3, 0, -7, 0], { fill: 0xa47a4e });
      p.rect(-6.4, -6, 9.2, 2.2, { fill: team, width: 1 });
      p.line([1, -8, 6, -4], INK, 2.6);
      p.line([1, -8, 6, -4], 0xd9a77a, 1.4);
      p.ellipse(8, -3.5, 5.2, 1.8, { fill: 0x5b4a3a, width: 1.1 });
      p.circle(8.6, -4.2, 0.9, { fill: GOLD, ink: false });
    },
  },
  idle: { water: { x0: -24, y0: -35.5, x1: 23, y1: -22.5 }, door: { x: -26, y: -32, w: 50, h: 14 } },
  coinAt: { x: 22, y: -16 },
  heapX: -14,
  debris: [0x9b6b3f, 0x7a5230, 0xcda46c, 0x9f927e],
};

const BRONZE: MintArt = {
  draw(p, team) {
    footing(p, 0xb9a283);
    // the workshop: sandstone walls, a low bronze gable with a team pediment
    box(p, -24, -42, 34, 37, 0xd6b98a, 1);
    for (let y = -36; y < -6; y += 7) p.line([-23, y, 9, y], shade(0xd6b98a, 0.72), 0.8, 0.8);
    slab(p, [-28, -41, -7, -55, 14, -41], 0xbd7a3e, -7);
    p.poly([-20, -42, -7, -51, 6, -42], { fill: team, width: 1.1 });
    p.circle(-7, -45.5, 1.8, { fill: GOLD, width: 0.9 });
    // the doorway and a coin shelf
    box(p, -16, -26, 11, 21, 0x5a3a24, 1.5);
    p.rect(-14, -20, 7, 1.3, { fill: 0x8a5a34, ink: false });
    coinStack(p, -11, -20, 2);
    // the press frame: two posts and a crossbeam, the bed below
    box(p, 11, -40, 4, 35, 0x8b5e34);
    box(p, 25, -40, 4, 35, 0x8b5e34);
    box(p, 9, -44, 22, 5, 0x7a5230, 1);
    box(p, 12, -12, 16, 4, 0x6b6b6b, 0.8);
    p.ellipse(20, -12.4, 4, 1.1, { fill: GOLD, width: 0.8 });
  },
  // the screw's plate, dropping onto the blank
  mover: {
    x: 20,
    y: -39,
    kind: 'drop',
    rest: 0,
    windup: -4,
    strike: 13,
    draw(p) {
      p.rect(-1.6, 0, 3.2, 12, { fill: 0xc08a4a, width: 1.1 });
      for (let y = 2; y < 12; y += 2.4) p.line([-1.6, y, 1.6, y + 1.2], 0x7a5230, 0.8);
      p.line([-11, 1.5, 11, 1.5], INK, 2.8);
      p.line([-11, 1.5, 11, 1.5], 0xc08a4a, 1.4);
      p.circle(-11, 1.5, 1.6, { fill: 0xc08a4a, width: 0.9 });
      p.circle(11, 1.5, 1.6, { fill: 0xc08a4a, width: 0.9 });
      box(p, -6, 12, 12, 4, 0xb07a3c, 0.8);
    },
  },
  idle: { door: { x: -16, y: -26, w: 11, h: 21 } },
  coinAt: { x: 20, y: -14 },
  heapX: 2,
  debris: [0xd6b98a, 0xbd7a3e, 0x8b5e34, 0xb9a283],
};

const MEDIEVAL: MintArt = {
  draw(p, team) {
    footing(p, 0x8f8a80);
    // the timber-framed hall: plaster panels between dark beams, a steep tiled roof
    box(p, -25, -40, 32, 35, 0xeadcc0, 0.8);
    const beam = 0x5a3b24;
    for (const x of [-25, -14, -3, 7]) p.line([x, -40, x, -5], beam, 2.2);
    p.line([-25, -22, 7, -22], beam, 2.2);
    p.line([-25, -40, -14, -22], beam, 1.6);
    p.line([-3, -40, 7, -22], beam, 1.6);
    box(p, -20, -59, 5, 12, 0x8a8478, 0.5);
    p.rect(-21, -61, 7, 2.4, { fill: 0x6e6a62, width: 1 });
    slab(p, [-29, -39, -9, -62, 11, -39], 0x9a4f34, -9);
    for (let i = 1; i < 4; i++) p.line([-29 + i * 4.8, -39 - i * 5.7, 11 - i * 4.8, -39 - i * 5.7], shade(0x9a4f34, 0.72), 0.9);
    // the moneyer's sign: a team board with a coin
    p.line([7, -34, 16, -34], INK, 1.6);
    p.line([10, -34, 10, -31], INK, 0.9);
    p.line([15, -34, 15, -31], INK, 0.9);
    box(p, 8.5, -31, 8, 7, team, 0.8);
    p.circle(12.5, -27.5, 2.1, { fill: GOLD, width: 0.9 });
    // the door
    box(p, -13, -21, 9, 16, 0x6b4428, 4);
    // the anvil on its stump
    box(p, 14, -11, 7, 6, 0x7a5230, 0.6);
    p.poly([11, -15, 24, -15, 22, -12, 13, -12], { fill: 0x4a4e55, width: 1.1 });
    p.poly([24, -15, 27, -14.4, 24, -13.4], { fill: 0x4a4e55, width: 0.9 });
    p.ellipse(18, -15.6, 2.2, 0.7, { fill: GOLD, ink: false });
  },
  // the moneyer's hammer, striking the die
  mover: {
    x: 11,
    y: -21,
    kind: 'rotate',
    rest: -0.25,
    windup: -1.3,
    strike: 0.45,
    draw(p, team) {
      // the moneyer stands beside the anvil; the arm and hammer rotate about the shoulder
      p.line([0, 0, 6, 3.5], INK, 3);
      p.line([0, 0, 6, 3.5], 0xe0b48c, 1.6);
      p.line([6, 3.5, 6, -4.5], INK, 2.4);
      p.line([6, 3.5, 6, -4.5], 0x8b5e34, 1.2);
      box(p, 3.2, -7.5, 6, 3.6, 0x55595f, 0.6);
      void team;
    },
  },
  idle: { smoke: { x: -17.5, y: -62 }, door: { x: -13, y: -21, w: 9, h: 16 } },
  coinAt: { x: 18, y: -18 },
  heapX: -18,
  debris: [0xeadcc0, 0x5a3b24, 0x9a4f34, 0x8f8a80],
};

/** The moneyer's body (drawn under the hammer arm, which is the mover). */
function moneyer(p: Pen, team: number): void {
  p.circle(9.5, -27, 3.4, { fill: 0xe0b48c });
  p.poly([6, -23, 13, -23, 13.6, -5, 5.4, -5], { fill: 0x6e5a48 });
  p.rect(5.8, -16, 7.8, 2.4, { fill: team, width: 1 });
}

const GUNPOWDER: MintArt = {
  draw(p, team) {
    footing(p, 0x8a8178);
    // the brick house: mortar courses, a slate roof, a chimney
    box(p, -24, -44, 36, 39, 0xa8563c, 0.8);
    for (let y = -40; y < -6; y += 4) p.line([-23.4, y, 11.4, y], shade(0xa8563c, 0.7), 0.6, 0.8);
    box(p, 2, -62, 6, 12, 0x924a34, 0.6);
    slab(p, [-28, -43, -20, -55, 8, -55, 16, -43], 0x4e5866, -2);
    p.line([-24, -49, 12, -49], shade(0x4e5866, 0.7), 0.8);
    // the team banner on the wall, the window and the door
    p.poly([-21, -40, -13, -40, -13, -24, -17, -27, -21, -24], { fill: team, width: 1.1 });
    p.circle(-17, -34, 1.8, { fill: GOLD, width: 0.8 });
    box(p, -7, -38, 9, 8, 0x2e3a48, 0.6);
    p.line([-2.5, -38, -2.5, -30], 0xd8cbb2, 1);
    p.line([-7, -34, 2, -34], 0xd8cbb2, 1);
    box(p, -9, -22, 10, 17, 0x5a3a24, 1.2);
    // the iron-banded chest at the door
    box(p, 14, -12, 13, 7, 0x7a4e2d, 1);
    p.line([17, -12, 17, -5], 0x3d3d3d, 1.4);
    p.line([24, -12, 24, -5], 0x3d3d3d, 1.4);
    p.rect(19.6, -10.5, 2, 2.4, { fill: GOLD, width: 0.7 });
    // the scale's bracket
    p.line([12, -36, 21, -36], INK, 1.8);
    p.line([20, -36, 20, -33], INK, 1);
  },
  // the assayer's balance on the sign bracket, tipping as the gold is weighed
  mover: {
    x: 20,
    y: -33,
    kind: 'rotate',
    rest: 0,
    windup: 0.22,
    strike: -0.3,
    draw(p) {
      p.line([-8, 0, 8, 0], INK, 2.4);
      p.line([-8, 0, 8, 0], 0xb8862f, 1.2);
      p.poly([-1.4, -1.5, 1.4, -1.5, 0, 1.8], { fill: 0xb8862f, width: 0.8 });
      for (const sx of [-8, 8]) {
        p.line([sx, 0, sx - 2.5, 5, sx + 2.5, 5, sx, 0], INK, 0.7);
        p.ellipse(sx, 5.4, 3.2, 1, { fill: 0xb8862f, width: 0.8 });
      }
      p.circle(-8, 4.2, 1, { fill: GOLD, ink: false });
    },
  },
  idle: { smoke: { x: 5, y: -63 }, door: { x: -9, y: -22, w: 10, h: 17 } },
  coinAt: { x: 20, y: -14 },
  heapX: 4,
  debris: [0xa8563c, 0x4e5866, 0x7a4e2d, 0x8a8178],
};

const INDUSTRIAL: MintArt = {
  draw(p, team) {
    footing(p, 0x6f6f6c);
    // the corrugated shed and its team stripe
    box(p, -26, -36, 30, 31, 0x8f979e, 0.6);
    for (let x = -24; x < 4; x += 3) p.line([x, -35, x, -6], shade(0x8f979e, 0.74), 0.7);
    slab(p, [-28, -35, -26, -42, 6, -42, 6, -35], 0x6c747b, -6);
    p.rect(-26, -30, 30, 3.4, { fill: team, width: 1 });
    box(p, -19, -20, 10, 15, 0x3e4449, 0.6);
    // the chimney
    box(p, -23, -58, 5, 16, 0x7a4636, 0.5);
    p.rect(-24, -60, 7, 2.6, { fill: 0x5e3428, width: 1 });
    // the headframe: two legs, a brace lattice, the battery's box
    p.line([6, -5, 14, -62, 22, -5], INK, 3.6);
    p.line([6, -5, 14, -62, 22, -5], 0x5d646b, 2);
    for (let i = 0; i < 4; i++) {
      const y = -15 - i * 11;
      const dx = (y + 62) / 57 * 8;
      p.line([14 - dx, y, 14 + dx, y - 8], 0x5d646b, 1);
    }
    box(p, 4, -24, 22, 6, 0x6b4f34, 0.6);
    box(p, 6, -11, 18, 6, 0x4a4e55, 0.6);
  },
  // the stamps, dropping on the beat
  mover: {
    x: 15,
    y: -30,
    kind: 'drop',
    rest: 0,
    windup: -5,
    strike: 12,
    draw(p) {
      for (const sx of [-5, 0, 5]) {
        p.rect(sx - 1.1, -14, 2.2, 14, { fill: 0xa9b0b6, width: 0.9 });
        box(p, sx - 2, 0, 4, 6.5, 0x5a5f66, 0.4);
      }
    },
  },
  idle: { wheel: { x: 14, y: -62, r: 6, col: 0x7d858c, spokes: 6 }, smoke: { x: -20.5, y: -61 }, door: { x: -19, y: -20, w: 10, h: 15 } },
  coinAt: { x: 15, y: -14 },
  heapX: -6,
  debris: [0x8f979e, 0x5d646b, 0x7a4636, 0x6f6f6c],
};

const MODERN: MintArt = {
  draw(p, team) {
    footing(p, 0x8c8c86);
    // the concrete block, its plinth and cornice, a team awning, a lamp
    box(p, -27, -46, 54, 41, 0xbdbcb2, 1.2);
    box(p, -29, -50, 58, 5, 0xa5a49a, 0.8);
    for (const x of [-18, 18]) p.line([x, -44, x, -6], shade(0xbdbcb2, 0.8), 0.8);
    p.poly([-24, -45, 24, -45, 27, -39, -27, -39], { fill: team, width: 1.1 });
    for (let x = -21; x < 25; x += 6) p.poly([x, -39, x + 3, -39, x + 1.5, -36.6], { fill: shade(team, 0.75), width: 0.7 });
    p.line([25, -34, 25, -28], INK, 1.2);
    p.circle(25, -27, 1.7, { fill: 0xfff1b8, width: 0.9 });
    // the round steel door in its frame
    p.circle(0, -21, 15, { fill: 0x6f767e, width: 1.6 });
    p.circle(0, -21, 12.6, { fill: 0x9aa3ad, width: 1.3 });
    p.ellipse(-4, -27, 5, 2.4, { fill: shade(0x9aa3ad, 1.35), ink: false, alpha: 0.7 });
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2;
      p.circle(Math.cos(a) * 11, -21 + Math.sin(a) * 11, 0.8, { fill: 0x5a6068, ink: false });
    }
    p.rect(12.4, -24, 3.6, 6, { fill: 0x5a6068, width: 0.9 });
  },
  // the door's spoked wheel, spun on a payout
  mover: {
    x: 0,
    y: -21,
    kind: 'rotate',
    rest: 0,
    windup: -0.6,
    strike: Math.PI,
    draw(p) {
      p.circle(0, 0, 2.6, { fill: 0xd0d6dc, width: 1 });
      for (let i = 0; i < 4; i++) {
        const a = (i / 4) * Math.PI * 2;
        const x = Math.cos(a) * 8;
        const y = Math.sin(a) * 8;
        p.line([0, 0, x, y], INK, 2.4);
        p.line([0, 0, x, y], 0xd0d6dc, 1.2);
        p.circle(x, y, 1.4, { fill: 0xd0d6dc, width: 0.8 });
      }
    },
  },
  idle: { glow: { x: 25, y: -27, r: 5, col: 0xfff1b8 }, door: { x: -15, y: -36, w: 30, h: 30 } },
  coinAt: { x: 0, y: -22 },
  heapX: 17,
  debris: [0xbdbcb2, 0x9aa3ad, 0x6f767e, 0x8c8c86],
};

const FUTURE: MintArt = {
  draw(p, team) {
    footing(p, 0xc7d0d6);
    // the white printer pod on a stand, a cyan light seam, a team ring
    box(p, -8, -12, 16, 7, 0x9aa7b0, 1);
    box(p, -24, -50, 48, 38, 0xf1f4f6, 10);
    p.rect(-24, -36, 48, 3, { fill: team, width: 1 }, 1);
    p.rect(-19, -46, 38, 2, { fill: 0x7af0ff, ink: false, alpha: 0.85 });
    p.rect(-11, -30, 22, 10, { fill: 0x2a3640, width: 1.2 }, 2);
    p.ellipse(-12, -45, 7, 2.6, { fill: 0xffffff, ink: false, alpha: 0.8 });
  },
  // the output tray, sliding out with a coin
  mover: {
    x: 0,
    y: -21,
    kind: 'slide',
    rest: 0,
    windup: -2,
    strike: 9,
    draw(p) {
      p.rect(-9, -1.5, 18, 3, { fill: 0xd6dde2, width: 1 }, 1);
      p.ellipse(4, -2.4, 3, 1.1, { fill: GOLD, width: 0.8 });
    },
  },
  idle: { glow: { x: 0, y: -45, r: 16, col: 0x7af0ff }, door: { x: -11, y: -30, w: 22, h: 10 } },
  coinAt: { x: 6, y: -26 },
  heapX: 17,
  debris: [0xf1f4f6, 0x9aa7b0, 0x7af0ff, 0xc7d0d6],
};

const COSMIC: MintArt = {
  draw(p, team) {
    footing(p, 0x575066);
    // the captured comet chunk, glittering ore, a crane rig over it
    p.poly([-26, -5, -24, -24, -13, -34, 2, -31, 14, -22, 18, -5], { fill: 0x6b5b7b, ink: false });
    p.poly([2, -31, 14, -22, 18, -5, 0, -5, -2, -20], { fill: shade(0x6b5b7b, 0.78), ink: false });
    p.poly([-26, -5, -24, -24, -13, -34, 2, -31, 14, -22, 18, -5], { ink: true });
    for (const [x, y, r] of [
      [-16, -20, 2.6],
      [-6, -26, 2],
      [6, -16, 2.4],
      [-12, -11, 1.8],
    ] as const) {
      p.poly([x, y - r * 1.5, x + r, y, x, y + r * 1.2, x - r, y], { fill: GOLD, width: 0.9 });
      p.poly([x, y - r * 1.5, x + r * 0.4, y - r * 0.2, x - r * 0.3, y], { fill: GOLD_LIGHT, ink: false });
    }
    // the rig: a mast, a jib reaching over the rock, a team counterweight
    box(p, 18, -64, 5, 59, 0x8a91a6, 0.8);
    p.line([20.5, -62, -6, -56], INK, 3.4);
    p.line([20.5, -62, -6, -56], 0xb3bacc, 1.8);
    p.line([20.5, -62, 30, -58], INK, 3.4);
    p.line([20.5, -62, 30, -58], 0xb3bacc, 1.8);
    box(p, 27, -60, 7, 7, team, 1);
    p.line([20.5, -50, -4, -55], 0xb3bacc, 0.8);
  },
  // the drill head on its cable, plunging into the rock
  mover: {
    x: -5,
    y: -55,
    kind: 'drop',
    rest: 0,
    windup: -3,
    strike: 10,
    draw(p) {
      p.line([0, 0, 0, 10], 0x2a2433, 0.8);
      box(p, -3.4, 10, 6.8, 6, 0x8a91a6, 1);
      p.poly([-2.4, 16, 2.4, 16, 0, 21], { fill: 0xe8d9ff, width: 0.9 });
    },
  },
  idle: { glow: { x: -5, y: -34, r: 9, col: 0xd8a8ff }, door: { x: -20, y: -28, w: 30, h: 22 } },
  coinAt: { x: -4, y: -32 },
  heapX: 10,
  debris: [0x6b5b7b, 0x8a91a6, GOLD, 0x575066],
};

/** Every age's Mint building. */
export const MINT_ART: Readonly<Record<AgeId | PendingAgeId, MintArt>> = {
  stone: STONE,
  bronze: BRONZE,
  medieval: { ...MEDIEVAL, draw: (p, team) => (MEDIEVAL.draw(p, team), moneyer(p, team)) },
  gunpowder: GUNPOWDER,
  industrial: INDUSTRIAL,
  modern: MODERN,
  future: FUTURE,
  cosmic: COSMIC,
  // Samurai: a stand-in (the Medieval moneyer's house) until the age's mint art; the Mint preview (item 42) does not
  // run with the Samurai preview, so nothing reads it yet
  shogun: MEDIEVAL,
};

/** The heap stage of a purse: 4 full, 0 empty (A5). */
export function heapStage(left: number, max: number): number {
  if (max <= 0 || left <= 0) return 0;
  return Math.max(1, Math.min(4, Math.ceil((left * 4) / max)));
}
