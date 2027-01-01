/**
 * The keyword glyphs of the signature families (DESIGN A18.17.9, queue items 51 and 52; `icon.kw.<family>`): one shape
 * per family for the keyword chip, in the class-icon style (`cardClass.ts` `CLASS_GLYPH`): a 24 × 24 view box, a cream
 * glyph with a dark ink outline and gold accents, each distinct in silhouette from the others and from the class glyphs
 * it sits next to on the chip.
 *
 * Pure data (SVG path strings, no DOM), in `core` because it is the one layer both the UI (the chip) and the visuals
 * may import. Coordinates given to the helpers below are whole tenths of a view-box unit (core bans float literals,
 * DESIGN B3); the paths they write carry at most two decimals.
 */
import type { SignatureFamily } from '@/contracts';

/**
 * One SVG element of a keyword glyph on a 24 × 24 view box. `fill`: `glyph` the light cream, `accent` the gold,
 * `ink` the dark outline colour. `stroke`: its width in tenths of a view-box unit, in ink unless `strokeFill` (then in
 * the element's own fill colour, for a light line drawn over a wider ink one).
 */
export interface KeywordGlyphPart {
  d: string;
  fill?: 'glyph' | 'accent' | 'ink' | 'none';
  stroke?: number;
  strokeFill?: 'glyph' | 'accent';
  transform?: string;
}

/** The glyph colours: the class glyphs' cream, the ink outline (UI `OUTLINE`) and a warm gold. */
export const KEYWORD_GLYPH_COLORS = { glyph: '#FFF8E8', ink: '#1B1330', accent: '#F2C14E' } as const;

/** A light line with an ink edge: the same path in ink, then in the light colour on top. */
function line(d: string, inkTenths: number, lightTenths: number, fill: 'glyph' | 'accent' = 'glyph'): KeywordGlyphPart[] {
  return [
    { d, fill: 'none', stroke: inkTenths },
    { d, fill: 'none', stroke: lightTenths, strokeFill: fill },
  ];
}

/** A path number from whole tenths, and from whole hundredths. */
const t = (tenths: number): string => `${tenths / 10}`;
const h = (hundredths: number): string => `${hundredths / 100}`;

/** A small four-point spark centred on (x, y) with radius r, all in tenths. */
function spark(x: number, y: number, r: number): string {
  const k = Math.round((r * 32) / 10);
  const m = r * 10 - k;
  return `M${t(x)} ${t(y - r)}l${h(k)} ${h(m)} ${h(m)} ${h(k)}-${h(m)} ${h(k)}-${h(k)} ${h(m)}-${h(k)}-${h(m)}-${h(m)}-${h(k)} ${h(m)}-${h(k)}z`;
}

/** A circle path centred on (x, y) with radius r, all in tenths. */
function circle(x: number, y: number, r: number): string {
  return `M${t(x - r)} ${t(y)}a${t(r)} ${t(r)} 0 1 0 ${t(2 * r)} 0a${t(r)} ${t(r)} 0 1 0 -${t(2 * r)} 0z`;
}

export const KEYWORD_GLYPHS: Readonly<Record<SignatureFamily, readonly KeywordGlyphPart[]>> = {
  // A dart charging right with speed lines behind it.
  momentum: [...line('M2 8.2h6.4M1.6 12h7.6M2 15.8h6.4', 34, 16, 'accent'), { d: 'M9.6 3.8 21.4 12 9.6 20.2l3-8.2z', fill: 'glyph', stroke: 14 }],
  // A tall shield with a boss, a shot sparking off its top corner.
  cover: [
    { d: 'M7.2 3.4h8a2.2 2.2 0 0 1 2.2 2.2v12a2.2 2.2 0 0 1-1.2 2l-4.4 2.4a1.6 1.6 0 0 1-1.4 0L6 19.6a2.2 2.2 0 0 1-1.2-2v-12a2.2 2.2 0 0 1 2.4-2.2z', fill: 'glyph', stroke: 14 },
    { d: 'M11.2 5.4v14', fill: 'none', stroke: 11 },
    { d: circle(112, 116, 24), fill: 'accent', stroke: 11 },
    { d: spark(196, 48, 34), fill: 'accent', stroke: 10 },
  ],
  // Three overlapping armour plates, the middle one gold.
  hardened: [
    { d: 'M3.6 6.8c2.6-2.2 5.4-3.4 8.4-3.4s5.8 1.2 8.4 3.4v3.6c-2.6-2-5.4-3-8.4-3s-5.8 1-8.4 3z', fill: 'glyph', stroke: 13 },
    { d: 'M3.6 12.2c2.6-2.2 5.4-3.4 8.4-3.4s5.8 1.2 8.4 3.4v3.6c-2.6-2-5.4-3-8.4-3s-5.8 1-8.4 3z', fill: 'accent', stroke: 13 },
    { d: 'M3.6 17.6c2.6-2.2 5.4-3.4 8.4-3.4s5.8 1.2 8.4 3.4v3.6c-2.6-2-5.4-3-8.4-3s-5.8 1-8.4 3z', fill: 'glyph', stroke: 13 },
  ],
  // A round shield split by a jagged crack, shards flying.
  shatter: [
    { d: 'M11 3.6A8.4 8.4 0 0 0 11 20.4l-.6-2.8 1.4-2.8-1.6-2.8 1.6-2.8-1.6-2.8z', fill: 'glyph', stroke: 13, transform: 'translate(-1.4 0)' },
    { d: 'M11 3.6A8.4 8.4 0 0 1 11 20.4l-.6-2.8 1.4-2.8-1.6-2.8 1.6-2.8-1.6-2.8z', fill: 'glyph', stroke: 13, transform: 'rotate(9 11 20.4) translate(1.2 0)' },
    { d: 'M19.4 2.6l3 1.2-2 2z', fill: 'accent', stroke: 9 },
    { d: 'M21 8.2l2 .6-1.2 1.6z', fill: 'accent', stroke: 9 },
  ],
  // A block arrow pushing a slab that tips away.
  shove: [
    { d: 'M2.4 9.4h7.2V5.6l6.2 6.4-6.2 6.4v-3.8H2.4z', fill: 'glyph', stroke: 14 },
    { d: 'M17.4 4.2l3-.8 1.6 16.8-3 .8z', fill: 'accent', stroke: 13 },
  ],
  // A sight ring with ticks and a gold centre.
  aimedShot: [
    ...line(circle(120, 120, 72), 42, 20),
    ...line('M12 1.8v4.6M12 17.6v4.6M1.8 12h4.6M17.6 12h4.6', 38, 16),
    { d: circle(120, 120, 22), fill: 'accent', stroke: 10 },
  ],
  // A swerving arrow running past, and a gold coin (Plunder).
  raider: [
    ...line('M2.6 19.4c4.4-.2 5.4-3.6 7-7.6s3.2-6.4 8.4-6.6', 42, 20),
    { d: 'M15.6 1.8l5.6 3.2-5 3.8z', fill: 'glyph', stroke: 13 },
    { d: circle(184, 172, 36), fill: 'accent', stroke: 13 },
    { d: 'M18.4 15.4v3.6', fill: 'none', stroke: 10 },
  ],
  // A curved horn with its call.
  warCry: [
    { d: 'M3 17.8Q10.4 14.2 12.8 4.4L18.8 10Q9.2 15.6 4.4 20.4z', fill: 'glyph', stroke: 14 },
    { d: 'M11.4 8.6l4.6 4', fill: 'none', stroke: 12 },
    ...line('M17.4 2.6A5 5 0 0 1 20.8 8.6', 30, 14, 'accent'),
    ...line('M19.8 .8A7.4 7.4 0 0 1 22.8 10.4', 30, 14, 'accent'),
  ],
  // A long arc over a wall.
  siegeRange: [
    { d: 'M13.2 21.4v-7.6h2v1.8h1.8v-1.8h2v1.8h1.8v-1.8h1.6v7.6z', fill: 'glyph', stroke: 13 },
    ...line('M2.4 20.6C3.6 9 12.4 3.4 18.8 8.6', 36, 16, 'accent'),
    { d: circle(188, 86, 22), fill: 'glyph', stroke: 12 },
  ],
  // Three levelled muskets with gold flashes.
  firingLine: [
    ...line('M2.4 20.6l8.4-8.4M6.8 20.6l8.4-8.4M11.2 20.6l8.4-8.4', 34, 16),
    { d: spark(124, 104, 24), fill: 'accent', stroke: 9 },
    { d: spark(168, 104, 24), fill: 'accent', stroke: 9 },
    { d: spark(212, 104, 24), fill: 'accent', stroke: 9 },
  ],
  // A shell of locked shields.
  testudo: [
    { d: 'M2.6 18.2C2.6 10.8 6.8 5.2 12 5.2s9.4 5.6 9.4 13z', fill: 'glyph', stroke: 14 },
    { d: 'M8.6 6.6v11.6M12 5.2v13M15.4 6.6v11.6M3.6 13.8c5.6-1.6 11.2-1.6 16.8 0M5.4 9.8c4.4-1.4 8.8-1.4 13.2 0', fill: 'none', stroke: 11 },
    { d: 'M1.8 18.2h20.4v2.6H1.8z', fill: 'accent', stroke: 12 },
  ],
  // A flame with a gold heart.
  burn: [
    { d: 'M12 2.4c1.2 3.6 6 6 6 11.4 0 4-2.6 7.4-6 7.4s-6-3.4-6-7.4c0-2.4 1-4.4 2.4-5.8.2 1.8 1 3 2.2 3.4-.4-3.2.2-6 1.4-9z', fill: 'glyph', stroke: 14 },
    { d: 'M12 12.4c.8 1.8 2.6 2.8 2.6 5 0 1.8-1.2 3-2.6 3s-2.6-1.2-2.6-3c0-1.6 1.2-2.6 2.6-5z', fill: 'accent', stroke: 10 },
  ],
  // The Steam Driller's bit boring into an armour plate, sparks flying where it bites (every hit in a row bites deeper).
  focus: [
    { d: 'M2.4 17.4h19.2v4.2H2.4z', fill: 'accent', stroke: 13 },
    { d: 'M9.2 1.6h5.6v4.2H9.2z', fill: 'glyph', stroke: 13 },
    { d: 'M7.2 5.8h9.6L12 19z', fill: 'glyph', stroke: 14 },
    { d: 'M8.3 8.2l7 1.2M9.5 11.4l4.7 1M10.5 14.4l2.7.8', fill: 'none', stroke: 12 },
    ...line('M4.2 14.6 2.6 12.4M19.8 14.6l1.6-2.2M3.8 10.6l-1.4-.6M20.2 10.6l1.4-.6', 26, 12, 'accent'),
  ],
  // A Voltigeur stepping back: it leans away with its musket still levelled and firing, the dash of its hop behind it.
  backstep: [
    ...line('M11.4 11.8 21.6 6.6', 30, 14, 'accent'),
    { d: spark(222, 60, 24), fill: 'accent', stroke: 9 },
    { d: circle(84, 58, 30), fill: 'glyph', stroke: 13, transform: 'rotate(-12 9 15)' },
    { d: 'M4 20.6c0-5 2.2-8.6 4.8-8.6s4.8 3.6 4.8 8.6z', fill: 'glyph', stroke: 13, transform: 'rotate(-12 9 15)' },
    ...line('M15.8 14.8h5M16.8 18.2h4.2', 30, 14),
  ],
  // A burrow mound with its hole, an arrow going down.
  tunnel: [
    { d: 'M2 21c1.6-5.6 5.4-8.6 10-8.6s8.4 3 10 8.6z', fill: 'glyph', stroke: 14 },
    { d: 'M8.4 21c.4-2.8 1.8-4.2 3.6-4.2s3.2 1.4 3.6 4.2z', fill: 'ink' },
    ...line('M12 1.8v5.6', 34, 16, 'accent'),
    { d: 'M8.6 6.4 12 10.2l3.4-3.8z', fill: 'accent', stroke: 12 },
  ],
  // A great hoof stamping, the ground cracking under it.
  overrun: [
    { d: 'M6.4 2.8h7.6c1.4 0 2.4 1 2.4 2.4v5.4l2.6 1.6c1.2.8 1.8 2 1.8 3.4v1.8H3.8V5.4c0-1.4 1.2-2.6 2.6-2.6z', fill: 'glyph', stroke: 14 },
    { d: 'M3.8 13h12.4', fill: 'none', stroke: 11 },
    ...line('M1.8 21h4l1.6-1.8 1.8 1.8h5.2l1.6-1.8 1.8 1.8h4.4', 30, 14, 'accent'),
  ],
  // A raging bull's head: gold horns, angry brows, a ring in its nose.
  rampage: [
    { d: 'M7.6 9.6C4.4 9.2 2.2 6.8 1.8 3c1.8 2 3.8 2.8 6.6 2.8zM16.4 9.6c3.2-.4 5.4-2.8 5.8-6.6-1.8 2-3.8 2.8-6.6 2.8z', fill: 'accent', stroke: 12 },
    { d: 'M6.6 6.8h10.8c.8 0 1.4.8 1.2 1.6l-1.8 7.6c-.6 2.8-2.4 4.6-4.8 4.6s-4.2-1.8-4.8-4.6L5.4 8.4c-.2-.8.4-1.6 1.2-1.6z', fill: 'glyph', stroke: 14 },
    { d: 'M8.2 10.2l2.6 1.4M15.8 10.2l-2.6 1.4', fill: 'none', stroke: 15 },
    { d: circle(120, 184, 18), fill: 'none', stroke: 28 },
    { d: circle(120, 184, 18), fill: 'none', stroke: 12, strokeFill: 'accent' },
  ],
  // The Flare Spotter's flare: a star shell bursting over the foe it marks (the brackets the battle snaps on it).
  spotting: [
    ...line('M5.4 15.8v-3.2h3.2M15.4 12.6h3.2v3.2M18.6 18.4v3.2h-3.2M8.6 21.6H5.4v-3.2', 34, 16),
    { d: circle(120, 171, 16), fill: 'glyph', stroke: 11 },
    { d: 'M12 .8l1.11 2.52 2.57-1-1 2.57 2.52 1.11-2.52 1.11 1 2.57-2.57-1-1.11 2.52-1.11-2.52-2.57 1 1-2.57-2.52-1.11 2.52-1.11-1-2.57 2.57 1z', fill: 'accent', stroke: 12 },
    { d: circle(120, 60, 14), fill: 'glyph' },
  ],
  // The Sticky Bomber's charge: a sticky lump slapped on a riveted hull plate, its fuse curling up to a sputtering
  // spark (the 1940s, never an electronic beeper, and never the Siege class's round bomb).
  fuse: [
    { d: 'M3.2 13.4h17.6a1.6 1.6 0 0 1 1.6 1.6v5.4a1.6 1.6 0 0 1-1.6 1.6H3.2a1.6 1.6 0 0 1-1.6-1.6V15a1.6 1.6 0 0 1 1.6-1.6z', fill: 'glyph', stroke: 14 },
    { d: `${circle(44, 174, 7)}${circle(196, 174, 7)}`, fill: 'ink' },
    { d: 'M5.6 16.6c0-2.6 2.8-4.4 6.4-4.4s6.4 1.8 6.4 4.4c0 1-.4 1.8-1.2 2.4l.4 1.6c.2.9-1 1.1-1.3.3l-.6-1.2c-1.1.4-2.4.6-3.7.6-1 0-2-.1-2.9-.4l-.5 1.4c-.3.8-1.5.6-1.3-.3l.4-1.7c-1.4-.6-2.2-1.6-2.2-2.7z', fill: 'accent', stroke: 13 },
    { d: 'M8.4 15c.9-.7 2-1.1 3.2-1.2', fill: 'none', stroke: 9, strokeFill: 'glyph' },
    ...line('M12.4 12.2c-.4-3.2 1.1-5.6 3.8-6.2 1.2-.2 2.2 0 3 .5', 34, 18),
    { d: spark(196, 52, 42), fill: 'accent', stroke: 11 },
  ],
  // The First Cut (the Samurai Age): a sheathed sword, its guard thumbed a finger's width out of the scabbard, so a
  // line of bright blade shows at the mouth (ready, about to draw; never the crossed blades of Frenzy).
  draw: [
    { d: 'M2.6 10.2h10.6v3.6H2.6a1.8 1.8 0 0 1 0-3.6z', fill: 'glyph', stroke: 14, transform: 'rotate(-45 12 12)' },
    { d: 'M11.4 10.2h1.8v3.6h-1.8z', fill: 'accent', stroke: 10, transform: 'rotate(-45 12 12)' },
    { d: 'M13.2 10.9h2v2.2h-2z', fill: 'glyph', stroke: 10, transform: 'rotate(-45 12 12)' },
    { d: 'M16 7.6a.9.9 0 0 1 .9.9v7a.9.9 0 0 1-1.8 0v-7a.9.9 0 0 1 .9-.9z', fill: 'accent', stroke: 12, transform: 'rotate(-45 12 12)' },
    { d: 'M16.9 10.3h5a.9.9 0 0 1 .9.9v1.6a.9.9 0 0 1-.9.9h-5z', fill: 'glyph', stroke: 14, transform: 'rotate(-45 12 12)' },
    { d: 'M18.4 10.6l1.2 2.8M19.6 10.6l-1.2 2.8M20.8 10.6l1.2 2.8M22 10.6l-1.2 2.8', fill: 'none', stroke: 7, transform: 'rotate(-45 12 12)' },
    { d: spark(116, 84, 26), fill: 'accent', stroke: 9 },
  ],
  // The Dive Bomber head-on as it dives at you: gull wings in one wide V, its tail fin, the gold spinner on its nose,
  // speed streaks trailing up behind it, over the wide gold shadow it marks on the ground (the strike lands on the
  // mark). No line crosses another, so it never reads as Frenzy's crossed blades or the close X.
  dive: [
    ...line('M5.4 1.8v3.4M18.6 1.8v3.4', 26, 12, 'accent'),
    { d: 'M11 4.4h2l.6 5.6h-3.2z', fill: 'glyph', stroke: 12 },
    { d: 'M1.2 6.8 12 11.6l10.8-4.8 1 3.4L12 16.6.2 10.2z', fill: 'glyph', stroke: 13 },
    { d: circle(120, 124, 38), fill: 'glyph', stroke: 13 },
    { d: circle(120, 124, 17), fill: 'accent', stroke: 9 },
    { d: 'M6 21c0-1.2 2.7-2.2 6-2.2s6 1 6 2.2-2.7 2.2-6 2.2-6-1-6-2.2z', fill: 'accent', stroke: 11 },
  ],
  // An arc leaping over a mark.
  leap: [
    ...line('M2.8 19.6C4.6 7.4 15 4.6 19.4 15', 40, 18),
    { d: 'M21.6 11.4l-.4 6.6-5.4-3.4z', fill: 'glyph', stroke: 12 },
    { d: 'M8.6 21h6.8', fill: 'none', stroke: 30 },
    { d: 'M8.6 21h6.8', fill: 'none', stroke: 14, strokeFill: 'accent' },
  ],
  // A shot bouncing off one target to the next.
  ricochet: [
    ...line('M2.4 6.4 10 17.4 14.6 8.8l6 11', 36, 16),
    { d: spark(100, 174, 30), fill: 'accent', stroke: 9 },
    { d: spark(146, 88, 30), fill: 'accent', stroke: 9 },
  ],
  // One shot skewering two in a row.
  pierce: [
    { d: circle(74, 120, 36), fill: 'glyph', stroke: 13 },
    { d: circle(144, 120, 36), fill: 'glyph', stroke: 13 },
    ...line('M1.4 12h17.6', 30, 12, 'accent'),
    { d: 'M17.8 8.4 22.6 12l-4.8 3.6z', fill: 'accent', stroke: 12 },
  ],
  // An axe with its sweep.
  cleave: [
    ...line('M19.4 20.4 9.4 10.4', 34, 16),
    { d: 'M9.8 2.6c-2.4 1.8-4 4.2-4.8 7.2l4.2 4.2c3-.8 5.4-2.4 7.2-4.8z', fill: 'glyph', stroke: 14 },
    ...line('M2.6 15.4c.6 3 2.4 5 5.4 6', 30, 14, 'accent'),
  ],
  // A fan of fire spreading from a nozzle.
  cone: [
    { d: 'M2.6 12 21.4 3.8v16.4z', fill: 'glyph', stroke: 14 },
    { d: 'M8.6 12 21.4 7.8v8.4z', fill: 'accent', stroke: 11 },
  ],
  // A high lob landing in a burst.
  lob: [
    ...line('M2.6 20.2C4 6.6 14 2.6 18.4 15.4', 36, 16),
    { d: circle(184, 162, 30), fill: 'glyph', stroke: 13 },
    { d: spark(184, 162, 64), fill: 'accent', stroke: 10, transform: 'translate(0 .2)' },
    { d: circle(184, 162, 26), fill: 'glyph', stroke: 12 },
  ],
  // A long arrow over a measured distance.
  longRange: [
    ...line('M2 9.4h16.6', 36, 16),
    { d: 'M17.2 5.2 22.4 9.4l-5.2 4.2z', fill: 'glyph', stroke: 12 },
    ...line('M2.6 18h18.8M2.6 15.6v4.8M12 16.4v3.2M21.4 15.6v4.8', 30, 14, 'accent'),
  ],
  // Three arrows in a flight.
  volley: [
    ...line('M2.4 9.4C7 4.6 13.6 4.2 19 8.6M2.4 14.6C7 9.8 13.6 9.4 19 13.8M2.4 19.8C7 15 13.6 14.6 19 19', 32, 14),
    { d: 'M17.4 5.6l4.4 3.8-5.4 1.2z', fill: 'accent', stroke: 10 },
    { d: 'M17.4 10.8l4.4 3.8-5.4 1.2z', fill: 'accent', stroke: 10 },
    { d: 'M17.4 16l4.4 3.8-5.4 1.2z', fill: 'accent', stroke: 10 },
  ],
  // A long spear with a leaf head.
  reach: [...line('M2.6 21.4 16 8', 34, 16), { d: 'M21.8 2.2c-.6 3.8-2.4 6.8-5.2 8.6L13.2 7.4c1.8-2.8 4.8-4.6 8.6-5.2z', fill: 'accent', stroke: 13 }],
  // A bolas: two weights on a cord.
  snag: [
    ...line('M6.4 16.6C9 10 14 7.6 17.4 7.4', 30, 12),
    { d: circle(62, 174, 38), fill: 'glyph', stroke: 13 },
    { d: circle(176, 72, 38), fill: 'glyph', stroke: 13 },
    ...line('M14.6 15.2c2.4 2 3.4 4 3.6 6.4', 30, 12, 'accent'),
  ],
  // A helmet split by a crack (armour sundered).
  sunder: [
    { d: 'M4.2 14.4C4.2 8 7.6 3.4 12 3.4s7.8 4.6 7.8 11v4.4l-3.4 1.6v-4.8h-2.6v6H10.2v-6H7.6v4.8l-3.4-1.6z', fill: 'glyph', stroke: 14 },
    { d: 'M4.6 12.2h14.8', fill: 'none', stroke: 11 },
    { d: 'M13.8 3.8l-2.4 3.6 2.4 2.4-2.2 2.4', fill: 'none', stroke: 20 },
    { d: 'M13.8 3.8l-2.4 3.6 2.4 2.4-2.2 2.4', fill: 'none', stroke: 9, strokeFill: 'accent' },
  ],
  // A grappling hook on a rope.
  hook: [
    ...line('M13 1.8v10.4', 32, 14, 'accent'),
    ...line('M13 12.2c0 4.2-2.6 7-6 7-2.4 0-4-1.4-4.4-3.4M13 12.2c0 4.2 2.6 7 6 7 2.4 0 4-1.4 4.4-3.4', 40, 20),
    { d: 'M1.6 13.6l3.2.6-1.8 2.6zM22.4 13.6l-3.2.6 1.8 2.6z', fill: 'glyph', stroke: 11 },
  ],
  // A palisade of sharpened stakes.
  barrier: [
    { d: 'M3.2 21.2V8.4l2-3.4 2 3.4v12.8zM9.6 21.2V6.4l2.4-4 2.4 4v14.8zM16.8 21.2V8.4l2-3.4 2 3.4v12.8z', fill: 'glyph', stroke: 13 },
    ...line('M2.2 13.4h19.6M2.2 17.4h19.6', 30, 14, 'accent'),
  ],
  // Two crossed blades with a gold flash.
  frenzy: [
    ...line('M4 20 18.2 5.8M20 20 5.8 5.8', 38, 18),
    { d: 'M17 3.4l3.6-1 -1 3.6zM7 3.4l-3.6-1 1 3.6z', fill: 'glyph', stroke: 11 },
    { d: spark(120, 122, 44), fill: 'accent', stroke: 11 },
  ],
  // A banner that lifts the allies around it.
  aura: [
    { d: circle(120, 120, 86), fill: 'none', stroke: 32 },
    { d: circle(120, 120, 86), fill: 'none', stroke: 14, strokeFill: 'accent' },
    { d: 'M9.6 6.4h6.6l-1.8 2.6 1.8 2.6H9.6z', fill: 'glyph', stroke: 12 },
    ...line('M9.6 6v12.4', 30, 14),
  ],
  // A skull.
  dread: [
    { d: 'M12 2.6c-4.8 0-8 3.2-8 7.6 0 2.4 1 4.2 2.6 5.4v3.2c0 1 .8 1.8 1.8 1.8h7.2c1 0 1.8-.8 1.8-1.8v-3.2c1.6-1.2 2.6-3 2.6-5.4 0-4.4-3.2-7.6-8-7.6z', fill: 'glyph', stroke: 14 },
    { d: circle(88, 106, 20), fill: 'ink' },
    { d: circle(152, 106, 20), fill: 'ink' },
    { d: 'M12 13.2l-1.2 2.2h2.4z', fill: 'ink' },
    { d: 'M9.8 20v-2.2M12 20v-2.2M14.2 20v-2.2', fill: 'none', stroke: 10 },
  ],
  // A heart with a gold cross.
  heal: [
    { d: 'M12 21C6.2 16.8 2.6 13.4 2.6 9 2.6 6 4.8 3.8 7.6 3.8c1.8 0 3.4 1 4.4 2.4 1-1.4 2.6-2.4 4.4-2.4 2.8 0 5 2.2 5 5.2 0 4.4-3.6 7.8-9.4 12z', fill: 'glyph', stroke: 14 },
    { d: 'M10.6 8h2.8v2.8h2.8v2.8h-2.8v2.8h-2.8v-2.8H7.8v-2.8h2.8z', fill: 'accent', stroke: 10 },
  ],
  // A ring of light with a figure rising from it.
  summon: [
    { d: 'M2.4 18.4c0-1.8 4.2-3.2 9.6-3.2s9.6 1.4 9.6 3.2-4.2 3.2-9.6 3.2-9.6-1.4-9.6-3.2z', fill: 'accent', stroke: 13 },
    { d: circle(120, 64, 30), fill: 'glyph', stroke: 13 },
    { d: 'M7.4 17.6c0-4.2 2-7 4.6-7s4.6 2.8 4.6 7c-1.4.6-3 .8-4.6.8s-3.2-.2-4.6-.8z', fill: 'glyph', stroke: 13 },
  ],
  // A signal flag calling a strike down.
  callIn: [
    ...line('M4.8 2.4v19.2', 32, 14),
    { d: 'M5.2 3.2h11.4l-2.6 3.4 2.6 3.4H5.2z', fill: 'glyph', stroke: 13 },
    ...line('M16 12.6v5', 32, 16, 'accent'),
    { d: 'M12.6 16.6l3.4 4.4 3.4-4.4z', fill: 'accent', stroke: 12 },
  ],
  // A dizzy spiral with a star.
  daze: [
    ...line('M12 12.4c0-1 .8-1.6 1.6-1.6 1.4 0 2.2 1.2 2.2 2.6 0 2-1.6 3.4-3.6 3.4-2.6 0-4.4-2-4.4-4.6 0-3.2 2.6-5.6 5.8-5.6 3.8 0 6.6 3 6.6 6.8', 34, 16),
    { d: spark(54, 54, 36), fill: 'accent', stroke: 10 },
    { d: spark(196, 194, 26), fill: 'accent', stroke: 9 },
  ],
  // A bolt breaking a ring.
  emp: [
    { d: 'M17.4 5.4A8.6 8.6 0 1 0 19.8 15', fill: 'none', stroke: 34 },
    { d: 'M17.4 5.4A8.6 8.6 0 1 0 19.8 15', fill: 'none', stroke: 16, strokeFill: 'glyph' },
    { d: 'M14.6 1.8 8.8 12.2h4.4L11.6 22l6.8-11.6H14z', fill: 'accent', stroke: 13 },
  ],
  // A horseshoe.
  riders: [
    { d: 'M5 20.8V11a7 7 0 0 1 14 0v9.8h-4V11a3 3 0 0 0-6 0v9.8z', fill: 'glyph', stroke: 14 },
    { d: 'M6.4 13.2v.1M6.4 17.4v.1M17.6 13.2v.1M17.6 17.4v.1M8.2 7.4v.1M15.8 7.4v.1', fill: 'none', stroke: 18 },
    { d: 'M4.4 20.8h5.2M14.4 20.8h5.2', fill: 'none', stroke: 26, strokeFill: 'accent' },
  ],
  // A burst with a skull at its heart.
  deathBlast: [
    { d: 'M12 1.4l2 4.4 4.6-1.8-1.4 4.8 4.8 1.4-4 3 2.8 4.2-4.8-.4-.4 5-3.6-3.4L8.4 22l-.4-5-4.8.4 2.8-4.2-4-3 4.8-1.4L5.4 4l4.6 1.8z', fill: 'accent', stroke: 13 },
    { d: 'M12 7.4c-2.6 0-4.2 1.6-4.2 3.8 0 1.2.6 2.2 1.4 2.8v1.6h5.6V14c.8-.6 1.4-1.6 1.4-2.8 0-2.2-1.6-3.8-4.2-3.8z', fill: 'glyph', stroke: 12 },
    { d: circle(104, 110, 10), fill: 'ink' },
    { d: circle(136, 110, 10), fill: 'ink' },
  ],
  // Three figures side by side, the middle one in front.
  squad: [
    { d: circle(56, 90, 26), fill: 'glyph', stroke: 12 },
    { d: circle(184, 90, 26), fill: 'glyph', stroke: 12 },
    { d: 'M1.6 18.6c0-3.4 1.8-5.6 4-5.6s4 2.2 4 5.6zM14.4 18.6c0-3.4 1.8-5.6 4-5.6s4 2.2 4 5.6z', fill: 'glyph', stroke: 12 },
    { d: circle(120, 82, 32), fill: 'accent', stroke: 13 },
    { d: 'M7 21c0-4.2 2.2-7 5-7s5 2.8 5 7z', fill: 'accent', stroke: 13 },
  ],
  // A battering ram's head driving into a gate.
  siege: [
    { d: 'M14.6 3.2h6.6v17.6h-6.6z', fill: 'glyph', stroke: 13 },
    { d: 'M15 8.6h5.8M15 15.4h5.8', fill: 'none', stroke: 11 },
    ...line('M2 12h8', 44, 24),
    { d: 'M9 7.6h2.8a1.6 1.6 0 0 1 1.6 1.6v5.6a1.6 1.6 0 0 1-1.6 1.6H9z', fill: 'accent', stroke: 13 },
  ],
  // A bird's wing, its flight feathers in gold.
  flying: [
    { d: 'M2 16.8C5.4 9.6 12.4 4.4 22 3.4c-1.4 3-3.6 5.4-6.4 7 1.6.2 3 0 4.4-.6-1.6 2.6-4 4.4-7 5.2 1.2.4 2.4.4 3.6.2-2.4 2.4-6.2 3.4-10.4 3.4-1.8 0-3.4-.6-4.2-1.8z', fill: 'glyph', stroke: 14 },
    { d: 'M7.4 14.4c3.4-3 7.4-5.4 12.2-7.4M9.6 16.4c2.8-1.2 5.2-2.8 7.4-4.8', fill: 'none', stroke: 12, strokeFill: 'accent' },
  ],
};

/**
 * The glyphs of the signature variants (A18.17.18: `kw.<family>.<variant>.name`), keyed `<family>.<variant>`: two
 * cards of one age that share a family show different chips. Flying's `carpet` keeps the Flying chip (the field only
 * feeds the count there), so it has no glyph of its own.
 */
/** The Repair glyph's tilt: its upright spanner turned so the jaw opens to the upper right and the handle runs down-left. */
const REPAIR_TILT = 'translate(-1.2 1.2) rotate(45 12 12)';

export const KEYWORD_VARIANT_GLYPHS: Readonly<Record<string, readonly KeywordGlyphPart[]>> = {
  // The Repair Drone's work: a thick open-end spanner, its jaw wide open (never closed into a ring, which read as a
  // magnifier), and the gold hex nut it turns beside it, not inside it (it treats only machines). No gear: the gear is
  // the game's Settings symbol and the Industrial Age's glyph. No spark either: Fuse's spark sits in the same corner.
  'heal.repair': [
    {
      d: 'M6.2 4.6C6.2 3 7.4 1.8 9 1.8h1.2v4.8h3.6V1.8H15c1.6 0 2.8 1.2 2.8 2.8V7.4c0 1.9-1.4 3.4-3.6 3.8v9a2.2 2.2 0 0 1-4.4 0v-9C7.6 10.8 6.2 9.3 6.2 7.4z',
      fill: 'glyph',
      stroke: 14,
      transform: REPAIR_TILT,
    },
    { d: 'M21.9 20.3l-3.3 1.9-3.3-1.9v-3.8l3.3-1.9 3.3 1.9z', fill: 'accent', stroke: 13 },
    { d: 'M16.8 16.6l1.8-1 1.8 1', fill: 'none', stroke: 9, strokeFill: 'glyph' },
  ],
  // The Tendril Nurse: the Heal heart with a gold vine growing inside it from the tip, a leaf on the way and one
  // at its end (it mends the living, never mechs). An open vine, no closed curl, so it never reads as a number.
  'heal.mend': [
    { d: 'M12 21C6.2 16.8 2.6 13.4 2.6 9 2.6 6 4.8 3.8 7.6 3.8c1.8 0 3.4 1 4.4 2.4 1-1.4 2.6-2.4 4.4-2.4 2.8 0 5 2.2 5 5.2 0 4.4-3.6 7.8-9.4 12z', fill: 'glyph', stroke: 14 },
    ...line('M12 17.6c2.8-2 5-4.4 5.8-7.2', 34, 16, 'accent'),
    { d: 'M17.8 10.6c-1.9-1.5-2.4-3.8-1.3-6 1.9 1.5 2.4 3.8 1.3 6z', fill: 'accent', stroke: 11 },
    { d: 'M14.8 15.4c-2.2-.3-3.6-1.9-3.6-4.1 2.2.3 3.6 1.9 3.6 4.1z', fill: 'accent', stroke: 11 },
  ],
  // The Projectionist: a hologram Stand-In, a hollow gold outline in the beam fanning up from its projector disc, a
  // solid soldier behind it (one soldier and one projection, never a squad of two).
  'summon.decoys': [
    { d: circle(68, 60, 24), fill: 'glyph', stroke: 12 },
    { d: 'M2.4 15.4c0-3.8 1.8-6.4 4.4-6.4s4.4 2.6 4.4 6.4z', fill: 'glyph', stroke: 12 },
    ...line('M11.6 19 9.8 5.6M18.8 19l1.8-13.4', 22, 9, 'accent'),
    ...line(`${circle(152, 66, 22)}M11.6 17.4c0-3.8 1.6-6.2 3.6-6.2s3.6 2.4 3.6 6.2z`, 30, 13, 'accent'),
    { d: 'M9.6 19.8c0-1.4 2.4-2.4 5.6-2.4s5.6 1 5.6 2.4-2.4 2.4-5.6 2.4-5.6-1-5.6-2.4z', fill: 'accent', stroke: 12 },
  ],
  // The Swarm Matron's brood: a big egg cracking open, gold light in its wide jagged crack, one small egg behind it.
  'summon.brood': [
    { d: 'M17.6 20.6c-2 0-3.2-1.4-3.2-3.6s1.4-5 3.2-5 3.2 2.8 3.2 5-1.2 3.6-3.2 3.6z', fill: 'glyph', stroke: 12 },
    { d: 'M10.4 22.4c-4 0-6.4-2.6-6.4-6.6S6.8 4.6 10.4 4.6s6.4 7.2 6.4 11.2-2.4 6.6-6.4 6.6z', fill: 'glyph', stroke: 13 },
    { d: 'M4.4 12.6l2 1.8 1.8-2.8 2.2 2.8 2-3 2.2 2.6 1.6-1.4.4 2.8-1.8 1.6-2.2-2.4-2 2.8-2.2-2.6-2 2.6-2.2-1.8z', fill: 'accent', stroke: 11 },
  ],
};

/** The glyph of a chip: its variant's where it has one, else its family's. */
export function keywordGlyph(family: SignatureFamily, variant?: string | null): readonly KeywordGlyphPart[] {
  return (variant ? KEYWORD_VARIANT_GLYPHS[`${family}.${variant}`] : undefined) ?? KEYWORD_GLYPHS[family];
}
