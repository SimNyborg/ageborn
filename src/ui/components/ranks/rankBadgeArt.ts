/**
 * The rank badge (queue item 9, design 6.3 and 6.10): the army gives the shape, the grade gives 1-5
 * marks, so a rank reads without colour. Drawn as vector parts in the avatar's cel system (flat fill,
 * one shadow band, one highlight sliver, the outline in the fill's own dark), in a 48-unit box.
 *
 * The marks always sit in the same count pattern, whatever the army: the faces of a die (one in the
 * middle, two and three on the diagonal, four as a square, five as a square with a centre). A
 * pattern is read at a glance up to five without counting, and it survives the 16 px badge of the found
 * card, where stacked bars and chevrons merge into one stripe. The army keeps its own mark shape
 * (ochre dabs, bronze studs, gold lozenges, braid knots, chevrons, sleeve stripes, light strips, stars),
 * so the pattern is shared and the look is not. The Medieval shield puts three in the heraldic "two and
 * one". The top rank (40) is the fouled anchor under an arc of five stars.
 */
import type { AgeId, PendingAgeId } from '@/contracts';
import { cw, ringFront, sparkle, tiltedEll } from '../avatar/frameKit';
import { ell, rr, star } from '../avatar/path';
import { shapesMarkup } from '../avatar/render';
import type { Shape } from '../avatar/types';

export type RankGrade = 1 | 2 | 3 | 4 | 5;

export interface BadgeSpec {
  army: AgeId;
  grade: RankGrade;
  /** The top rank (Lord High Admiral): the fouled anchor and five stars. */
  top?: boolean;
}

/** The armies in their order (the ages of today; design 6.2). The art's own copy: no content import. */
export const ARMY_ORDER: readonly AgeId[] = ['stone', 'bronze', 'medieval', 'gunpowder', 'industrial', 'modern', 'future', 'cosmic'];

/** The badge of rank `index` (1-40): its army, its grade, and whether it is the top rank. */
export function badgeForRank(index: number): BadgeSpec {
  const i = Math.max(1, Math.min(40, Math.round(index)));
  const army = ARMY_ORDER[Math.floor((i - 1) / 5)]!;
  return { army, grade: (((i - 1) % 5) + 1) as RankGrade, ...(i === 40 ? { top: true } : {}) };
}

// ---------------------------------------------------------------------------------------------
// The count pattern
// ---------------------------------------------------------------------------------------------

type Offs = readonly (readonly [number, number])[];

/**
 * Mark offsets for 1-5 in units of the army's spacing: a die's faces, two and three on the diagonal as a
 * die has them (two side by side on a round badge read as a pair of eyes).
 */
const PIPS: Record<RankGrade, Offs> = {
  1: [[0, 0]],
  2: [[-0.8, -0.8], [0.8, 0.8]],
  3: [[-0.95, -0.95], [0, 0], [0.95, 0.95]],
  4: [[-0.85, -0.85], [0.85, -0.85], [-0.85, 0.85], [0.85, 0.85]],
  5: [[-0.95, -0.95], [0.95, -0.95], [0, 0], [-0.95, 0.95], [0.95, 0.95]],
};
/** Heraldry's "two and one" for three charges on a shield. */
const TWO_AND_ONE: Offs = [[-1, -0.75], [1, -0.75], [0, 0.9]];

interface Marks {
  cx: number;
  cy: number;
  /** Spacing between neighbouring marks. */
  s: number;
  /** One mark centred at (x, y). */
  glyph: (x: number, y: number) => string;
  part: Omit<Shape, 'd'>;
  /** An extra part drawn over each mark (a stud's shine, a light strip's core). */
  over?: { glyph: (x: number, y: number) => string; part: Omit<Shape, 'd'> };
  three?: Offs;
  /** Stack the marks in one column (sleeve stripes), lowest first at the bottom. */
  stack?: boolean;
}

/** Each mark is its own part with the class `rk-mark rk-mark--<n>`, so the promotion can tick them in one by one. */
function markShapes(m: Marks, grade: RankGrade): Shape[] {
  const offs: Offs = m.stack ? Array.from({ length: grade }, (_, i) => [0, (grade - 1) / 2 - i] as const) : grade === 3 && m.three ? m.three : PIPS[grade];
  const out: Shape[] = [];
  offs.forEach(([dx, dy], i) => {
    const x = m.cx + dx * m.s;
    const y = m.cy + dy * m.s;
    const fx = `rk-mark rk-mark--${i + 1}`;
    out.push({ ...m.part, d: m.glyph(x, y), fx });
    if (m.over) out.push({ ...m.over.part, d: m.over.glyph(x, y), fx });
  });
  return out;
}

// ---------------------------------------------------------------------------------------------
// The eight army badges (48-unit box)
// ---------------------------------------------------------------------------------------------

const lozenge = (x: number, y: number, rx: number, ry: number): string => `M${x} ${y - ry}L${x + rx} ${y}L${x} ${y + ry}L${x - rx} ${y}Z`;
/** Four arcs bulging out from the corners of a square of half-side `a`: one solid four-lobed knot. */
const quatrefoil = (x: number, y: number, a: number, r: number): string =>
  `M${x - a} ${y - a}A${r} ${r} 0 1 1 ${x + a} ${y - a}A${r} ${r} 0 1 1 ${x + a} ${y + a}A${r} ${r} 0 1 1 ${x - a} ${y + a}A${r} ${r} 0 1 1 ${x - a} ${y - a}Z`;
const chevron = (x: number, y: number, w: number, h: number, t: number): string =>
  `M${x - w} ${y - h * 0.35}L${x} ${y + h * 0.65}L${x + w} ${y - h * 0.35}L${x + w} ${y - h * 0.35 + t}L${x} ${y + h * 0.65 + t}L${x - w} ${y - h * 0.35 + t}Z`;

interface BadgeArt {
  body: Shape[];
  marks: Marks;
  /** Parts drawn above the marks (a ring's front half). */
  front?: Shape[];
}

const BADGES: Record<AgeId, BadgeArt> = {
  // Stone army: a hide stretched to dry, its hair side dark, the flesh side pale, laced at the neck and the
  // four legs; the marks are dabs of red ochre put on with a finger.
  stone: {
    body: [
      {
        d: 'M24 3.2C26 6 28.6 7.6 31.8 8C35.6 8.4 39.4 7.4 43.6 5.6C42.4 9.6 41.6 12.8 40.8 16C39.8 20.4 40.2 24.6 40.8 28.6C41.4 32.8 42.6 37.6 44.2 42.4C39.8 41.6 35.8 42 32.4 43C29.6 43.8 26.8 45 24 46.6C21.2 45 18.4 43.8 15.6 43C12.2 42 8.2 41.6 3.8 42.4C5.4 37.6 6.6 32.8 7.2 28.6C7.8 24.6 8.2 20.4 7.2 16C6.4 12.8 5.6 9.6 4.4 5.6C8.6 7.4 12.4 8.4 16.2 8C19.4 7.6 22 6 24 3.2Z',
        c: '#8a5a32',
        m: 'cloth',
        sh: 2.6,
        hl: 1.4,
        ln: 2.6,
      },
      // the flesh side, scraped pale
      {
        d: 'M24 9.6C29 11.4 34.6 11 37 12.8C35.6 18 35.6 24 36.6 29.8C37.4 34 37.8 36.8 38.4 39C33.4 38.8 28.4 40.2 24 42.6C19.6 40.2 14.6 38.8 9.6 39C10.2 36.8 10.6 34 11.4 29.8C12.4 24 12.4 18 11 12.8C13.4 11 19 11.4 24 9.6Z',
        c: '#e2c393',
        m: 'cloth',
        sh: 2,
        hl: 0,
        ln: 1.4,
        lc: '#6e4626',
      },
      // the lacing holes at the neck and the four legs, with their thongs
      { d: ell(24, 6.4, 1) + ell(40.4, 8.6, 1) + ell(7.6, 8.6, 1) + ell(40.8, 39.8, 1) + ell(7.2, 39.8, 1), c: '#3a2414', sh: 0, hl: 0, ln: 0, lo: true },
      { d: 'M24 6.4V1.6M40.4 8.6L44.6 4.4M7.6 8.6L3.4 4.4M40.8 39.8L45.4 44M7.2 39.8L2.6 44', c: '#c9a06a', st: true, ln: 1.3, lo: true },
    ],
    marks: {
      cx: 24,
      cy: 25.4,
      s: 6.6,
      // a dab of ochre: a round head where the finger pressed, dragged into a tail
      glyph: (x, y) =>
        `M${x - 1.1} ${y - 2.6}C${x - 1} ${y - 4.6} ${x + 2.6} ${y - 4.8} ${x + 2.7} ${y - 2.4}C${x + 2.8} ${y - 0.8} ${x + 1.2} ${y + 1.6} ${x - 1.2} ${y + 4.2}C${x - 1.8} ${y + 4.8} ${x - 2.4} ${y + 4.2} ${x - 2} ${y + 3.4}C${x - 1.6} ${y + 1.6} ${x - 1.2} ${y - 0.8} ${x - 1.1} ${y - 2.6}Z`,
      part: { c: '#b4532c', sh: 1, hl: 0, ln: 1.2 },
    },
  },
  // Hellas army: a round bronze boss (an aspis seen small) with a patina field and bright studs.
  bronze: {
    body: [
      { d: ell(24, 24.6, 20), c: '#b8863b', m: 'gold', sh: 3.2, hl: 2, ln: 2.8 },
      { d: ell(24, 24.6, 16), c: '#3f7a6c', m: 'metal', sh: 2.2, hl: 0, ln: 1.8 },
      { d: ell(24, 24.6, 18.2), c: '#7a5520', st: true, ln: 0.8, op: 0.7, lo: true },
    ],
    marks: {
      cx: 24,
      cy: 24.6,
      s: 7.4,
      glyph: (x, y) => ell(x, y, 4.3),
      part: { c: '#e7ae5c', m: 'gold', sh: 1.3, hl: 0, ln: 1.4 },
      over: { glyph: (x, y) => ell(x - 1.2, y - 1.3, 1.25), part: { c: '#fff1cf', ln: 0 } },
    },
  },
  // Medieval army: a heater shield, azure with a gold border (the Great War tab keeps the red), charged with gold lozenges.
  medieval: {
    body: [
      { d: 'M6.4 6.2H41.6V21.6C41.6 32.8 34.4 40.4 24 45C13.6 40.4 6.4 32.8 6.4 21.6Z', c: '#d4a437', m: 'gold', sh: 2.6, hl: 1.6, ln: 2.8 },
      { d: 'M10.4 10H37.6V21.6C37.6 30.4 32 36.8 24 40.6C16 36.8 10.4 30.4 10.4 21.6Z', c: '#28508f', m: 'cloth', sh: 2.6, hl: 0, ln: 1.6 },
    ],
    marks: {
      cx: 24,
      cy: 21.6,
      s: 7.4,
      glyph: (x, y) => lozenge(x, y, 4.1, 5.3),
      part: { c: '#f0c24e', m: 'gold', sh: 1.2, hl: 0, ln: 1.4 },
      three: TWO_AND_ONE,
    },
  },
  // Musket army: a brass gorget on green ribbon rosettes, its cartouche set with gold braid knots.
  gunpowder: {
    body: [
      { d: ell(6.6, 11.6, 4.2) + ell(41.4, 11.6, 4.2), c: '#2e5e4e', m: 'cloth', sh: 1.4, hl: 0, ln: 1.8 },
      { d: 'M5.2 10.4C14 17.2 34 17.2 42.8 10.4C43.4 26.4 35.6 38.2 24 42C12.4 38.2 4.6 26.4 5.2 10.4Z', c: '#c9a227', m: 'gold', sh: 3, hl: 1.8, ln: 2.8 },
      // the engraved cartouche in the middle, enamelled bottle green
      { d: ell(24, 27.2, 12.2, 10.4), c: '#2e5e4e', m: 'gloss', sh: 2, hl: 0, ln: 1.8, lc: '#6a4e0c' },
    ],
    marks: {
      cx: 24,
      cy: 27.2,
      s: 5.6,
      // a braid knot: one solid four-lobed knot of gold lace with the cord's eye in the middle
      glyph: (x, y) => quatrefoil(x, y, 1.2, 1.3),
      part: { c: '#f0cf5a', m: 'gold', sh: 0.9, hl: 0, ln: 1.1 },
      over: { glyph: (x, y) => ell(x, y, 0.75), part: { c: '#2e5e4e', m: 'matte', sh: 0, hl: 0, ln: 0 } },
    },
  },
  // Great War army: a collar tab in dark wine with its gimp line and a brass button, with chevrons.
  industrial: {
    body: [
      { d: 'M10.6 4.6H37.4Q39 4.6 39 6.2V32.4L24 45.2L9 32.4V6.2Q9 4.6 10.6 4.6Z', c: '#6a2232', m: 'cloth', sh: 3, hl: 1.6, ln: 2.8 },
      { d: 'M13 9.4V31L24 40.6L35 31V9.4', c: '#c9707e', st: true, ln: 1, op: 0.8, lo: true },
      { d: ell(24, 9.8, 3), c: '#c9a227', m: 'gold', sh: 1, hl: 0.8, ln: 1.3 },
    ],
    marks: {
      cx: 24,
      cy: 23.4,
      s: 7.2,
      glyph: (x, y) => chevron(x, y - 1.4, 5.4, 4.8, 3),
      part: { c: '#f2cd62', m: 'gold', sh: 0.9, hl: 0, ln: 1.2 },
    },
  },
  // Air force: a pair of wings over a gunmetal plate with sleeve stripes, stacked as on a sleeve (in a
  // die's pattern, light dashes on a dark plate under wings read as a face).
  modern: {
    body: [
      {
        d: 'M22 13.6C16 9 8.4 7.6 1.6 9.4C4.6 11.6 7 13.4 9.4 14.4C7 15 5.2 15.8 3.8 17C7.8 18.4 12.4 18.6 16.4 18.2C14.6 19.4 13.6 20.4 12.8 21.6C16.8 22 20.4 21 23 19.4ZM26 13.6C32 9 39.6 7.6 46.4 9.4C43.4 11.6 41 13.4 38.6 14.4C41 15 42.8 15.8 44.2 17C40.2 18.4 35.6 18.6 31.6 18.2C33.4 19.4 34.4 20.4 35.2 21.6C31.2 22 27.6 21 25 19.4Z',
        c: '#d7dbd2',
        m: 'metal',
        sh: 1.6,
        hl: 0.9,
        ln: 2.2,
      },
      { d: 'M10.6 12.4H37.4V30C37.4 37.8 31.6 43.2 24 45.6C16.4 43.2 10.6 37.8 10.6 30Z', c: '#4a5048', m: 'metal', sh: 2.6, hl: 1.4, ln: 2.6 },
    ],
    marks: {
      cx: 24,
      cy: 28.2,
      s: 5.2,
      glyph: (x, y) => rr(x - 8.4, y - 1.6, 16.8, 3.2, 1.2),
      part: { c: '#d8ebf2', sh: 0.9, hl: 0, ln: 1.2 },
      stack: true,
    },
  },
  // Sky navy: a white ceramic hex plate with light strips that glow mint.
  future: {
    body: [
      { d: 'M24 3.2L42.4 13.8V35.4L24 46L5.6 35.4V13.8Z', c: '#e6ecee', m: 'gloss', sh: 3, hl: 1.8, ln: 2.8 },
      { d: 'M24 9L37.4 16.8V32.4L24 40.2L10.6 32.4V16.8Z', c: '#262a33', m: 'gloss', sh: 1.6, hl: 0, ln: 1.6 },
    ],
    marks: {
      cx: 24,
      cy: 24.6,
      s: 6.6,
      glyph: (x, y) => rr(x - 2.1, y - 4.2, 4.2, 8.4, 2.1),
      part: { c: '#3af0b4', ln: 1.1, lc: '#0d5a44' },
      over: { glyph: (x, y) => rr(x - 0.7, y - 2.8, 1.4, 5.6, 0.7), part: { c: '#e6fff6', ln: 0 } },
    },
  },
  // Star fleet: a violet ringed planet, its ring in front, with gold stars.
  cosmic: {
    body: [
      { d: tiltedEll(24, 25.4, 22.4, 6.4, -16) + tiltedEll(24, 25.4, 18.6, 4.4, -16, true), c: '#b8913e', m: 'gold', sh: 0, hl: 0, ln: 1.6 },
      { d: ell(24, 24.4, 15.8), c: '#7344b8', m: 'gloss', sh: 3.2, hl: 1.8, ln: 2.8 },
      { d: 'M12.4 18.6C17 17.2 21.6 19.8 26.4 18.4C30 17.4 33.6 18.2 36.6 19.6M11 27.4C15.6 26.4 19 28.8 24.6 27.6', c: '#5a3196', st: true, ln: 1.1, op: 0.8, lo: true },
    ],
    marks: {
      cx: 24,
      cy: 22,
      s: 6.6,
      glyph: (x, y) => star(x, y, 5, 4.7, 2.1),
      part: { c: '#ffd86a', m: 'gold', sh: 0.8, hl: 0, ln: 1.1 },
    },
    // the front half of the ring crosses the planet below the stars
    front: [{ d: ringFront(24, 25.4, 22.4, 6.4, 3.8, -16), c: '#e3bd5c', m: 'gold', sh: 0.9, hl: 0.6, ln: 1.6 }],
  },
};

/** Rank 40: the fouled anchor on a violet-black medallion under an arc of five stars. */
const TOP: Shape[] = [
  { d: ell(24, 25, 21), c: '#e0ae3e', m: 'gold', sh: 2.6, hl: 1.6, ln: 2.8 },
  { d: ell(24, 25, 17), c: '#2b2140', m: 'gloss', sh: 2, hl: 0, ln: 1.6 },
  ...[-48, -24, 0, 24, 48].map((a, i): Shape => {
    const r = (a - 90) * (Math.PI / 180);
    return { d: star(24 + Math.cos(r) * 12.2, 25 + Math.sin(r) * 12.2, 5, 3.1, 1.35), c: '#ffe39a', m: 'gold', sh: 0.6, hl: 0, ln: 1, fx: `rk-mark rk-mark--${i + 1}` };
  }),
  // the anchor: ring, stock, shank and the arms in a wide crescent; its cable drapes from the ring to both
  // ends of the stock (dropped on the smallest badges, where a cable round a shank reads as a letter)
  { d: 'M24 19.4C20.4 19.6 17.8 21.4 17 23.6M24 19.4C27.6 19.6 30.2 21.4 31 23.6', c: '#8e6016', st: true, ln: 2.2, lo: true },
  { d: 'M24 19.4C20.4 19.6 17.8 21.4 17 23.6M24 19.4C27.6 19.6 30.2 21.4 31 23.6', c: '#fff0c8', st: true, ln: 1, lo: true },
  { d: rr(15.4, 22.6, 17.2, 2.8, 1.3), c: '#e8b23a', m: 'gold', sh: 0.8, hl: 0.5, ln: 1.3 },
  { d: 'M22.8 21.4H25.2V37.2Q30 36.8 32 33.2L30.2 32.8L34.2 30.2L35.2 34.6L33.6 34.2Q31 39.8 24 40.6Q17 39.8 14.4 34.2L12.8 34.6L13.8 30.2L17.8 32.8L16 33.2Q18 36.8 22.8 37.2Z', c: '#e8b23a', m: 'gold', sh: 1.2, hl: 0.6, ln: 1.4 },
  { d: ell(24, 19.2, 2.5) + cw(24, 19.2, 1.1), c: '#e8b23a', m: 'gold', ln: 1.2 },
];

// ---------------------------------------------------------------------------------------------
// Markup
// ---------------------------------------------------------------------------------------------

/** The badge's parts, back to front (the tone test and the contact sheet read them). */
export function badgeShapes(b: BadgeSpec): Shape[] {
  if (b.top) return TOP;
  const art = BADGES[b.army];
  return [...art.body, ...markShapes(art.marks, b.grade), ...(art.front ?? [])];
}

/**
 * The badge as SVG markup without the wrapper; ids carry `§` plus `prefix`. `detail` low (badges under 24
 * px) drops the interior lines and thickens the outlines, as the avatar parts do below 48 px.
 */
export function badgeMarkup(b: BadgeSpec, prefix = 'k', detail: 'low' | 'full' = 'full'): { defs: string; body: string } {
  return shapesMarkup(badgeShapes(b), prefix, undefined, detail);
}

/** The badge as a standalone SVG (tests). */
export function badgeSvg(b: BadgeSpec, detail: 'low' | 'full' = 'full'): string {
  const m = badgeMarkup(b, 'k', detail);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48"><defs>${m.defs}</defs>${m.body}</svg>`.replace(/§/g, 'p');
}

/** The badge's material puff of the promotion stamp (design 6.10: "a puff of the army's material"). */
export const BADGE_PUFF: Record<AgeId | PendingAgeId | 'top', string> = {
  stone: '#c98a3d',
  bronze: '#e7ae5c',
  medieval: '#f0c24e',
  gunpowder: '#efe6cf',
  industrial: '#b8a67a',
  modern: '#d7dbd2',
  future: '#3af0b4',
  cosmic: '#ffd86a',
  shogun: '#c9a54a',
  top: '#ffe39a',
};

/** The sparkle left on a stamped badge (design 6.10: "a glint remains"). */
export const BADGE_GLINT = sparkle(37, 11, 5);
