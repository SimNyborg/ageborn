/**
 * The age looks of the War Council III marks (queue item 12 P3; addendum A.6, final art): for every age the mount
 * plate that carries a turret's Council pips, the metal band a turret takes per path rank (`turret.path.band`), the
 * rank III part beside the turret's foot (`turret.path.heavy`, `turret.path.tar`) and the wall courses on the base's
 * foot (`base.walls.1`, `base.walls.2`).
 *
 * Drawn in code in the A11 cartoon style: flat fills, a two-tone cel shadow (the fill darkened about 18%), one
 * highlight per part and an outline in the fill darkened 45%, never black. Every material comes from the age's A11 or
 * A17.12 palette, and large areas keep the colour rule (no saturated hue in the team bands 350-81 and 182-254 degrees
 * above value 0.5): the polished bronze, brass and copper of those palettes stay small accents (rivets, rims), as A11
 * allows. A part is authored in lu around its foot at (x, y), the lane side to the right (the turret's root mirrors
 * side 1).
 */
import type { Graphics } from 'pixi.js';
import type { AgeId } from '@/contracts/ids';

/** `c` darkened by `k` (0-1). */
export function darken(c: number, k: number): number {
  const f = (v: number): number => Math.round(v * (1 - k));
  return (f((c >> 16) & 255) << 16) | (f((c >> 8) & 255) << 8) | f(c & 255);
}

/** `c` lightened toward white by `k` (0-1). */
export function lighten(c: number, k: number): number {
  const f = (v: number): number => Math.round(v + (255 - v) * k);
  return (f((c >> 16) & 255) << 16) | (f((c >> 8) & 255) << 8) | f(c & 255);
}

/** A11: the outline is the fill darkened 45%. */
const edge = (c: number): number => darken(c, 0.45);
/** A11: the cel shadow is the fill darkened 18%. */
const shade = (c: number): number => darken(c, 0.18);

/** One material: its fill, and an accent for rivets, rims and seams (an accent stays under 10% of the part). */
interface Mat {
  fill: number;
  accent: number;
}

/** What an age's marks are made of. */
export interface CouncilLook {
  /** The mount plate under a turret's pips. */
  plate: Mat & { shape: 'slab' | 'tablet' | 'plate' | 'plank' | 'panel' };
  /** A rank's band round the turret's foot. */
  band: Mat & { kind: 'lash' | 'cast' | 'strap' | 'hoop' | 'boiler' | 'clamp' | 'glow'; low?: boolean };
  /** The smoke colour of the Tar Shot part (none for the sealed canisters of the last ages). */
  smoke: number | null;
  /** The base's wall courses. */
  wall: Mat & { kind: 'drystone' | 'ashlar' | 'glacis' | 'brick' | 'sandbags' | 'panels'; runs: readonly (readonly [number, number])[] };
  heavy: (g: Graphics, x: number, y: number) => void;
  tar: (g: Graphics, x: number, y: number) => void;
}

// ------------------------------------------------------------------------------------------------ shared shapes

/** A ball with an outline, a lower cel crescent and one highlight. */
function ball(g: Graphics, x: number, y: number, r: number, c: number, line = 1.1): void {
  g.circle(x, y, r).fill({ color: c }).stroke({ color: edge(c), width: line });
  g.ellipse(x + r * 0.14, y + r * 0.36, r * 0.72, r * 0.46).fill({ color: shade(c) });
  g.circle(x - r * 0.36, y - r * 0.38, r * 0.27).fill({ color: lighten(c, 0.55), alpha: 0.9 });
}

/** A rounded box with an outline, a cel-shaded lower part and a highlight along its top. */
function box(g: Graphics, x: number, y: number, w: number, h: number, r: number, c: number, line = 1.1): void {
  g.roundRect(x, y, w, h, r).fill({ color: c }).stroke({ color: edge(c), width: line });
  g.roundRect(x + line * 0.5, y + h * 0.58, w - line, h * 0.42 - line * 0.5, Math.min(r, h * 0.2)).fill({ color: shade(c) });
  g.roundRect(x + w * 0.12, y + line * 0.9, w * 0.5, Math.max(0.8, h * 0.12), 0.6).fill({ color: lighten(c, 0.4), alpha: 0.8 });
}

/** A rivet: a dot of the accent with a dark lower edge. */
function rivet(g: Graphics, x: number, y: number, c: number, r = 0.85): void {
  g.circle(x, y + 0.25, r).fill({ color: edge(c) });
  g.circle(x, y, r * 0.8).fill({ color: c });
}

/** A short smoke wisp's resting shape over a pot's mouth (the live wisps rise from it). */
function steam(g: Graphics, x: number, y: number, c: number): void {
  g.circle(x - 1.6, y - 1.4, 2.1).fill({ color: c, alpha: 0.55 });
  g.circle(x + 1.4, y - 3.4, 1.6).fill({ color: c, alpha: 0.4 });
}

/** A low wooden cradle or plank the ammunition stands on. */
function plank(g: Graphics, x: number, y: number, w: number, c: number): void {
  box(g, x - w / 2, y - 3, w, 3.4, 1, c, 1);
}

// ------------------------------------------------------------------------------------------------ Heavy Shot parts

const IRON = 0x34373e;

function heavyStone(g: Graphics, x: number, y: number): void {
  // a dark river boulder, far bigger than the turret's own stones, on a bed of two smaller ones, one hide strap round it
  ball(g, x - 6.4, y - 2.6, 2.8, 0x8c7b68, 1);
  ball(g, x + 6.6, y - 2.8, 3, 0x7d7064, 1);
  ball(g, x, y - 7, 6.8, 0x5f5851, 1.2);
  g.ellipse(x, y - 6.6, 6.9, 1.6).stroke({ color: 0x9e8a6c, width: 1.3 });
  g.roundRect(x - 1.4, y - 8, 2.8, 2.6, 0.8).fill({ color: 0xede3c8 }).stroke({ color: edge(0xede3c8), width: 0.5 });
}

function heavyBronze(g: Graphics, x: number, y: number): void {
  // two dressed sandstone balls in a cradle with polished bronze corner fittings
  plank(g, x, y, 19, 0x5a4636);
  ball(g, x - 4.4, y - 7.6, 4.8, 0xcdbe9e);
  ball(g, x + 4.6, y - 7.2, 4.4, 0xbfae8c);
  rivet(g, x - 8.2, y - 1.4, 0xb8863b);
  rivet(g, x + 8.2, y - 1.4, 0xb8863b);
}

function heavyMedieval(g: Graphics, x: number, y: number): void {
  // a pyramid of three hewn trebuchet stones on a plank
  plank(g, x, y, 21, 0x5d4a3a);
  ball(g, x - 5, y - 6.6, 4.2, 0x8d9096);
  ball(g, x + 4, y - 6.6, 4.2, 0x7f838a);
  ball(g, x - 0.4, y - 13.2, 4.2, 0x9a9da3);
}

function heavyGunpowder(g: Graphics, x: number, y: number): void {
  // black iron round shot stacked in a dark wood frame with brass corner studs
  plank(g, x, y, 22, 0x4a3b2e);
  ball(g, x - 5.4, y - 6.2, 3.8, IRON);
  ball(g, x + 2.4, y - 6.2, 3.8, IRON);
  ball(g, x - 1.5, y - 12.4, 3.8, IRON);
  ball(g, x + 8.6, y - 5.4, 3, 0x2c2e33);
  rivet(g, x - 9.4, y - 1.4, 0xc9a227);
  rivet(g, x + 9.4, y - 1.4, 0xc9a227);
}

function shell(g: Graphics, x: number, y: number, h: number, body: number): void {
  // an upright shell: a body with a copper driving band and an ogive nose
  const w = 5.6;
  g.roundRect(x - w / 2, y - h, w, h, 1).fill({ color: body }).stroke({ color: edge(body), width: 1 });
  g.ellipse(x, y - h, w / 2, w * 0.82).fill({ color: lighten(body, 0.12) }).stroke({ color: edge(body), width: 1 });
  g.rect(x + w * 0.1, y - h + 1, w * 0.36, h - 1.6).fill({ color: shade(body) });
  g.rect(x - w / 2 + 0.4, y - 3.2, w - 0.8, 1.6).fill({ color: 0xb06a3b });
  g.ellipse(x - 1, y - h - 1.2, 0.9, 1.6).fill({ color: 0xffffff, alpha: 0.6 });
}

function heavyIndustrial(g: Graphics, x: number, y: number): void {
  // two big shells on an iron rack
  plank(g, x, y, 20, 0x5b6168);
  shell(g, x - 4, y - 3, 12.4, 0x6a7077);
  shell(g, x + 3.8, y - 3, 10.6, 0x5b6168);
}

function heavyModern(g: Graphics, x: number, y: number): void {
  // an olive ammunition crate, its lid off, two shell noses showing; a red-violet stencil stripe
  shell(g, x - 2.6, y - 8, 6.4, 0x7a7e66);
  shell(g, x + 3.4, y - 8, 5.6, 0x6e7259);
  box(g, x - 9.4, y - 10, 18.8, 10, 1.4, 0x62664a, 1.2);
  g.rect(x - 9.4 + 1, y - 6.2, 16.8, 1.5).fill({ color: 0xb8a67a });
  g.rect(x + 4.2, y - 6.2, 3, 1.5).fill({ color: 0xb0306a });
  rivet(g, x - 7.2, y - 2.2, 0x3a3f45, 0.9);
  rivet(g, x + 7.2, y - 2.2, 0x3a3f45, 0.9);
}

function heavyFuture(g: Graphics, x: number, y: number): void {
  // a dense slug cell: a charcoal capsule with mint charge rings and a cyan status light
  g.roundRect(x - 5.4, y - 15.6, 10.8, 15.6, 5).fill({ color: 0x2c3038 }).stroke({ color: edge(0x3a3f4a), width: 1.2 });
  g.roundRect(x + 0.6, y - 14.4, 3.6, 13.4, 2).fill({ color: 0x23262e });
  g.rect(x - 5.4, y - 11.4, 10.8, 1.3).fill({ color: 0x3af0b4 });
  g.rect(x - 5.4, y - 5.8, 10.8, 1.3).fill({ color: 0x3af0b4 });
  g.roundRect(x - 3.4, y - 14.4, 2, 4, 1).fill({ color: 0xffffff, alpha: 0.5 });
  g.circle(x + 7.6, y - 2.4, 2.4).fill({ color: 0x23262e }).stroke({ color: edge(0x3a3f4a), width: 1 });
  g.circle(x + 7.6, y - 2.4, 1).fill({ color: 0x29e3f5 });
}

function heavyCosmic(g: Graphics, x: number, y: number): void {
  // a dense void orb held in a three-prong cradle, a violet rim and a star-white glint
  g.roundRect(x - 8, y - 3, 16, 3.2, 1.2).fill({ color: 0x33264c }).stroke({ color: edge(0x33264c), width: 1 });
  g.moveTo(x - 6.6, y - 2.6).lineTo(x - 7.4, y - 9.4).stroke({ color: 0x4a3a6a, width: 1.6 });
  g.moveTo(x + 6.6, y - 2.6).lineTo(x + 7.4, y - 9.4).stroke({ color: 0x4a3a6a, width: 1.6 });
  g.circle(x, y - 9.2, 6.6).fill({ color: 0x1e1830 }).stroke({ color: 0x8e44c8, width: 1.3 });
  g.ellipse(x + 1, y - 7, 4.6, 3).fill({ color: 0x15111f });
  g.circle(x - 2.4, y - 11.8, 1.3).fill({ color: 0xf2f0ff, alpha: 0.9 });
}

// ------------------------------------------------------------------------------------------------ Tar Shot parts

const TAR = 0x14100d;

/** The black tar at a vessel's mouth, with one wet glint. */
function tarMouth(g: Graphics, x: number, y: number, rx: number): void {
  g.ellipse(x, y, rx, rx * 0.26).fill({ color: TAR });
  g.ellipse(x - rx * 0.4, y - rx * 0.05, rx * 0.22, rx * 0.08).fill({ color: 0xd8d2c8, alpha: 0.55 });
}

function tarStone(g: Graphics, x: number, y: number): void {
  // a squat fired-clay pot, a thick lip, tar to the brim and a drip down its side
  const clay = 0x6a4a34;
  g.ellipse(x, y - 5.4, 8.2, 6).fill({ color: clay }).stroke({ color: edge(clay), width: 1.2 });
  g.ellipse(x + 1.2, y - 3.2, 6.6, 3.6).fill({ color: shade(clay) });
  g.roundRect(x - 6.6, y - 12.6, 13.2, 3.2, 1.6).fill({ color: 0x7a5a42 }).stroke({ color: edge(0x7a5a42), width: 1 });
  tarMouth(g, x, y - 11.2, 5.2);
  g.roundRect(x + 3.6, y - 10, 1.6, 4.6, 0.8).fill({ color: TAR });
  g.ellipse(x - 4, y - 6.4, 1.4, 2).fill({ color: 0xffffff, alpha: 0.3 });
  steam(g, x, y - 13, 0x8a8680);
}

function tarBronze(g: Graphics, x: number, y: number): void {
  // a bronze-age cauldron on three legs, sandstone hearth stones, a verdigris bloom on its belly
  ball(g, x - 6.4, y - 1.6, 1.8, 0xcdbe9e, 0.9);
  ball(g, x + 6.6, y - 1.6, 1.8, 0xbfae8c, 0.9);
  const body = 0x5e4e3a;
  g.moveTo(x - 4.8, y - 2.4).lineTo(x - 6, y).stroke({ color: edge(body), width: 1.4 });
  g.moveTo(x + 4.8, y - 2.4).lineTo(x + 6, y).stroke({ color: edge(body), width: 1.4 });
  g.ellipse(x, y - 7, 7.6, 5.4).fill({ color: body }).stroke({ color: edge(body), width: 1.2 });
  g.ellipse(x + 1, y - 5, 6, 3).fill({ color: shade(body) });
  g.ellipse(x - 2.2, y - 6, 2.2, 1.3).fill({ color: 0x4f8f7f, alpha: 0.75 });
  g.roundRect(x - 7.4, y - 12.6, 14.8, 2.4, 1.2).fill({ color: 0xb8863b }).stroke({ color: edge(0xb8863b), width: 0.9 });
  tarMouth(g, x, y - 11.4, 5.6);
  steam(g, x + 1, y - 13.4, 0x8a8680);
}

function tarMedieval(g: Graphics, x: number, y: number): void {
  // an iron cauldron on a small fire of embers, its tar bubbling
  const iron = 0x3e434b;
  g.ellipse(x, y - 0.8, 8.6, 1.8).fill({ color: 0x2a2420 });
  g.circle(x - 3.2, y - 1.4, 1.4).fill({ color: 0xffb347 });
  g.circle(x + 1.4, y - 1.2, 1.1).fill({ color: 0xffd27a });
  g.circle(x + 4.6, y - 1.6, 1.2).fill({ color: 0xff9a3c });
  g.ellipse(x, y - 7.4, 7.8, 5.8).fill({ color: iron }).stroke({ color: edge(iron), width: 1.2 });
  g.ellipse(x + 1.2, y - 5.2, 6.2, 3.2).fill({ color: shade(iron) });
  g.ellipse(x - 3.4, y - 8.6, 1.6, 2.2).fill({ color: 0xffffff, alpha: 0.28 });
  g.roundRect(x - 8, y - 13, 16, 2.6, 1.3).fill({ color: 0x4d535c }).stroke({ color: edge(0x4d535c), width: 0.9 });
  tarMouth(g, x, y - 11.8, 6);
  g.circle(x + 2.2, y - 12.2, 0.9).fill({ color: 0x2c2420 });
  steam(g, x, y - 14, 0x7c7874);
}

function barrel(g: Graphics, x: number, y: number, w: number, h: number, wood: number, hoop: number): void {
  g.roundRect(x - w / 2, y - h, w, h, 2.4).fill({ color: wood }).stroke({ color: edge(wood), width: 1.2 });
  g.roundRect(x + w * 0.08, y - h + 1, w * 0.36, h - 2, 1.4).fill({ color: shade(wood) });
  for (const k of [0.22, 0.78]) g.rect(x - w / 2, y - h * k - 0.8, w, 1.7).fill({ color: hoop });
  g.roundRect(x - w * 0.34, y - h + 1.6, 1.4, h - 3.4, 0.7).fill({ color: 0xffffff, alpha: 0.22 });
}

function tarGunpowder(g: Graphics, x: number, y: number): void {
  // a tar barrel in dark wood and black iron hoops, its head stove in, tar running down the staves
  barrel(g, x, y, 13.4, 14, 0x4a3b2e, 0x2b2d31);
  tarMouth(g, x, y - 14, 6);
  g.roundRect(x - 4, y - 13.4, 1.6, 6.4, 0.8).fill({ color: TAR });
  g.roundRect(x + 2.6, y - 13.4, 1.4, 4, 0.7).fill({ color: TAR });
  steam(g, x + 0.6, y - 15.6, 0x8a8680);
}

function tarIndustrial(g: Graphics, x: number, y: number): void {
  // a riveted iron drum of pitch with a coal-black spill at its foot
  g.ellipse(x + 6.4, y - 0.6, 4.4, 1.2).fill({ color: TAR });
  barrel(g, x, y, 12.6, 14.6, 0x4a5056, 0x2b2a2e);
  for (const dx of [-4, 0, 4]) rivet(g, x + dx, y - 11.4, 0x8c9299, 0.6);
  tarMouth(g, x, y - 14.6, 5.6);
  g.roundRect(x + 3.4, y - 14, 1.6, 7, 0.8).fill({ color: TAR });
  steam(g, x - 0.6, y - 16, 0x9a958c);
}

function tarModern(g: Graphics, x: number, y: number): void {
  // a black fuel drum with a red-violet hazard band and a bung cap
  barrel(g, x, y, 12.6, 15, 0x2e3236, 0x1d2024);
  g.rect(x - 6.3, y - 9.6, 12.6, 2.4).fill({ color: 0xb0306a });
  g.ellipse(x, y - 15, 6.3, 1.6).fill({ color: 0x3a3f45 }).stroke({ color: edge(0x3a3f45), width: 0.9 });
  g.roundRect(x + 1.6, y - 16.4, 2.4, 1.8, 0.4).fill({ color: 0x62664a });
}

function tarFuture(g: Graphics, x: number, y: number): void {
  // a sealed gel canister: charcoal shell, a magenta window of the sticky charge inside
  g.roundRect(x - 6, y - 15.4, 12, 15.4, 3).fill({ color: 0x2c3038 }).stroke({ color: edge(0x3a3f4a), width: 1.2 });
  g.roundRect(x - 3.6, y - 12.2, 7.2, 8.6, 2).fill({ color: 0x5a1640 });
  g.roundRect(x - 3.6, y - 8.2, 7.2, 4.6, 2).fill({ color: 0xf03aa8 });
  g.circle(x - 1.4, y - 9.6, 0.9).fill({ color: 0xffffff, alpha: 0.7 });
  g.roundRect(x - 6.6, y - 16.4, 13.2, 2.4, 1).fill({ color: 0x23262e }).stroke({ color: edge(0x3a3f4a), width: 0.9 });
  g.rect(x - 6, y - 2.4, 12, 1).fill({ color: 0x3af0b4 });
}

function tarCosmic(g: Graphics, x: number, y: number): void {
  // a void-glass flask of dark goo in a violet collar, a nebula glow in its heart
  g.ellipse(x, y - 6.4, 7.2, 6.4).fill({ color: 0x1e1830 }).stroke({ color: 0x8e44c8, width: 1.3 });
  g.ellipse(x + 0.6, y - 4.6, 5, 3).fill({ color: 0x2e1f4a });
  g.circle(x - 0.4, y - 6.6, 2.2).fill({ color: 0x8e44c8, alpha: 0.85 });
  g.roundRect(x - 3.4, y - 15.2, 6.8, 3.4, 1.2).fill({ color: 0x33264c }).stroke({ color: edge(0x33264c), width: 1 });
  g.circle(x - 2.8, y - 9.4, 1.1).fill({ color: 0xf2f0ff, alpha: 0.85 });
}

// ------------------------------------------------------------------------------------------------ the ages

/** The default wall run: from the gate's outer edge out toward the lane (lu from the gate; review r1 finding 2). */
const RUN_FRONT = [[5, 46]] as const;

export const COUNCIL_LOOKS: Readonly<Record<AgeId, CouncilLook>> = {
  stone: {
    plate: { fill: 0x8c7b68, accent: 0xede3c8, shape: 'slab' },
    band: { fill: 0x8a7456, accent: 0xede3c8, kind: 'lash' },
    smoke: 0x8a8680,
    wall: { fill: 0x8c7b68, accent: 0x6e8b3d, kind: 'drystone', runs: RUN_FRONT },
    heavy: heavyStone,
    tar: tarStone,
  },
  bronze: {
    plate: { fill: 0x7a6c54, accent: 0xb8863b, shape: 'tablet' },
    band: { fill: 0x9a8762, accent: 0x4f8f7f, kind: 'cast' },
    smoke: 0x8a8680,
    wall: { fill: 0xcdbe9e, accent: 0x4f8f7f, kind: 'ashlar', runs: RUN_FRONT },
    heavy: heavyBronze,
    tar: tarBronze,
  },
  medieval: {
    plate: { fill: 0x5d6570, accent: 0x9aa2ad, shape: 'plate' },
    band: { fill: 0x6a727d, accent: 0xb4bbc4, kind: 'strap' },
    smoke: 0x7c7874,
    wall: { fill: 0x8a919a, accent: 0x6b7682, kind: 'ashlar', runs: RUN_FRONT },
    heavy: heavyMedieval,
    tar: tarMedieval,
  },
  gunpowder: {
    plate: { fill: 0x4a3b2e, accent: 0xc9a227, shape: 'plank' },
    band: { fill: 0x34363b, accent: 0xc9a227, kind: 'hoop', low: true },
    smoke: 0x8a8680,
    wall: { fill: 0x9a9486, accent: 0x55664a, kind: 'glacis', runs: RUN_FRONT },
    heavy: heavyGunpowder,
    tar: tarGunpowder,
  },
  industrial: {
    plate: { fill: 0x5b6168, accent: 0xa8adb2, shape: 'plate' },
    band: { fill: 0x5b6168, accent: 0xb0b5ba, kind: 'boiler', low: true },
    smoke: 0x9a958c,
    wall: { fill: 0x7a5a52, accent: 0xb4b0a6, kind: 'brick', runs: RUN_FRONT },
    heavy: heavyIndustrial,
    tar: tarIndustrial,
  },
  modern: {
    plate: { fill: 0x3a3f45, accent: 0x8a9096, shape: 'plate' },
    band: { fill: 0x474d54, accent: 0x9aa1a8, kind: 'clamp', low: true },
    smoke: null,
    wall: { fill: 0xb8a67a, accent: 0x8f805c, kind: 'sandbags', runs: RUN_FRONT },
    heavy: heavyModern,
    tar: tarModern,
  },
  future: {
    plate: { fill: 0x2c3038, accent: 0x3af0b4, shape: 'panel' },
    band: { fill: 0x2c3038, accent: 0x3af0b4, kind: 'glow' },
    smoke: null,
    wall: { fill: 0x3a3f4a, accent: 0x3af0b4, kind: 'panels', runs: RUN_FRONT },
    heavy: heavyFuture,
    tar: tarFuture,
  },
  cosmic: {
    plate: { fill: 0x33264c, accent: 0xc9b8f0, shape: 'panel' },
    band: { fill: 0x33264c, accent: 0xc9b8f0, kind: 'glow' },
    smoke: null,
    wall: { fill: 0x3a2d58, accent: 0x8e44c8, kind: 'panels', runs: [[10, 48]] },
    heavy: heavyCosmic,
    tar: tarCosmic,
  },
};

/** The look of an age; an age without one of its own (a pending age) takes the Medieval look. */
export function councilLook(age: string): CouncilLook {
  return (COUNCIL_LOOKS as Readonly<Record<string, CouncilLook>>)[age] ?? COUNCIL_LOOKS.medieval;
}

// ------------------------------------------------------------------------------------------------ plates, bands, walls

/** The mount plate the turret's pips sit in: `w` wide, centred on (x, y). */
export function drawPlate(g: Graphics, look: CouncilLook, x: number, y: number, w: number): void {
  const { fill, accent, shape } = look.plate;
  const h = 8.6;
  const top = y - h / 2;
  if (shape === 'slab') {
    // a flat field stone: an uneven outline, a chipped corner, a bone peg at each end
    g.poly([x - w / 2, top + 1.4, x - w / 2 + 2.4, top, x + w / 2 - 3, top + 0.4, x + w / 2, top + 2.2, x + w / 2 - 0.6, top + h, x - w / 2 + 1.6, top + h - 0.2]).fill({ color: fill }).stroke({ color: edge(fill), width: 1.1 });
    g.poly([x - w / 2 + 1, top + h * 0.62, x + w / 2 - 0.8, top + h * 0.58, x + w / 2 - 0.9, top + h - 0.8, x - w / 2 + 1.8, top + h - 0.9]).fill({ color: shade(fill) });
    rivet(g, x - w / 2 + 2.6, y, accent, 0.9);
    rivet(g, x + w / 2 - 2.6, y, accent, 0.9);
    return;
  }
  const r = shape === 'panel' ? 2.2 : shape === 'tablet' ? 1.6 : 1.2;
  box(g, x - w / 2, top, w, h, r, fill, 1.1);
  if (shape === 'plank') {
    g.moveTo(x - w / 2 + 2, y + 0.6).lineTo(x + w / 2 - 2, y + 0.4).stroke({ color: edge(fill), width: 0.5, alpha: 0.7 });
  }
  if (shape === 'panel') {
    g.rect(x - w / 2 + 2, top + h - 1.8, w - 4, 0.9).fill({ color: accent });
    return;
  }
  rivet(g, x - w / 2 + 2.2, y, accent, 0.75);
  rivet(g, x + w / 2 - 2.2, y, accent, 0.75);
}

/**
 * Band geometry in lu: height, step between stacked bands and the first band's centre above the foot. A `low` band
 * (Gunpowder, Industrial, Modern) is a collar of the plinth the turret stands on, under its foot and the team cloth
 * those turrets wear there (review r1 finding 3): each rank adds one collar, a step lower and wider, like the stepped
 * iron or concrete plinth of a gun emplacement.
 */
export const BAND = { h: 3.4, step: 5, footY: -3.4, lowH: 2.8, lowStep: 2.5, lowFootY: 1.9, lowWiden: 0.07, line: 1.4 } as const;

/** The front face of a ring round the turret's foot, seen from a little above: its top or bottom edge at `dy`. */
function ringEdge(w: number, yc: number, dy: number, depth: number, n = 10): number[] {
  const pts: number[] = [];
  for (let k = 0; k <= n; k++) {
    const u = -1 + (2 * k) / n;
    pts.push((u * w) / 2, yc + dy + depth * Math.sqrt(Math.max(0, 1 - u * u)));
  }
  return pts;
}

/** A point on the ring's front at `u` (-1 left end, 1 right end), `dy` from its centre line. */
function ringAt(w: number, yc: number, dy: number, depth: number, u: number): [number, number] {
  return [(u * w) / 2, yc + dy + depth * Math.sqrt(Math.max(0, 1 - u * u))];
}

/** The closed band between two ring edges. */
function ringBand(w: number, yc: number, top: number, bottom: number, depth: number): number[] {
  const t = ringEdge(w, yc, top, depth);
  const b = ringEdge(w, yc, bottom, depth);
  const back: number[] = [];
  for (let k = b.length - 2; k >= 0; k -= 2) back.push(b[k]!, b[k + 1]!);
  return [...t, ...back];
}

/**
 * Band `i` (0-2) round the turret's foot, `w` wide, centred on x 0. The curved bands follow the foot as the front of
 * a ring (an ellipse segment), with the A11 outline, one darker step on the lower third and a 1 px highlight along the
 * top edge on the key light's side (upper left, as the sheets are lit); each age's band names its material. The Stone
 * lashing and the light strips of the last two ages stay flat (review r1: they already belong).
 */
export function drawBand(g: Graphics, look: CouncilLook, i: number, w: number): void {
  const { fill, accent, kind, low } = look.band;
  if (kind === 'lash' || kind === 'glow') return flatBand(g, look, i, w);
  const h = low ? BAND.lowH : BAND.h;
  const y = low ? BAND.lowFootY + i * BAND.lowStep : BAND.footY - i * BAND.step;
  // a collar spans the whole foot (the caller's width is 78% of it) and shows past it at both ends
  if (low) w *= 1.18 + BAND.lowWiden * i;
  const d = Math.max(0.9, w * 0.05);
  const line = BAND.line;
  g.poly(ringBand(w, y, -h / 2, h / 2, d)).fill({ color: fill }).stroke({ color: edge(fill), width: line, join: 'round' });
  g.poly(ringBand(w - line, y, h / 6, h / 2 - line * 0.35, d)).fill({ color: shade(fill) });
  // the key light's highlight: the left two thirds of the top edge
  const hl = ringEdge(w * 0.62, y, -h / 2 + line * 0.55, d * 0.62, 6).map((v, k) => (k % 2 === 0 ? v - w * 0.12 : v));
  g.poly(hl, false).stroke({ color: lighten(fill, 0.55), width: 0.9, cap: 'round' });
  if (kind === 'cast') {
    // cast bronze: a raised bead along each edge and a verdigris bloom in the hollow
    g.poly(ringEdge(w - 2, y, h / 2 - 0.8, d, 8), false).stroke({ color: darken(fill, 0.3), width: 0.5 });
    const [vx, vy] = ringAt(w, y, 0.2, d, 0.35);
    g.ellipse(vx, vy, 2.2, 0.8).fill({ color: accent, alpha: 0.8 });
  } else if (kind === 'strap') {
    // a forged strap: square nail heads, hammered dents catching the light
    for (const u of [-0.7, 0, 0.7]) {
      const [nx, ny] = ringAt(w, y, 0, d, u);
      g.rect(nx - 0.8, ny - 0.8, 1.6, 1.6).fill({ color: accent }).stroke({ color: edge(fill), width: 0.4 });
    }
    for (const u of [-0.38, 0.36]) {
      const [nx, ny] = ringAt(w, y, -0.5, d, u);
      g.ellipse(nx, ny, 1.1, 0.45).fill({ color: lighten(fill, 0.3), alpha: 0.7 });
    }
  } else if (kind === 'hoop') {
    // a barrel-cooper's iron hoop with brass studs where the ends are riveted
    for (const u of [-0.45, 0.45]) {
      const [nx, ny] = ringAt(w, y, 0, d, u);
      g.circle(nx, ny, 0.75).fill({ color: accent });
    }
  } else if (kind === 'boiler') {
    // boiler plate: a lapped seam and a close row of rivets
    const [sx, sy] = ringAt(w, y, 0, d, 0.18);
    g.moveTo(sx, sy - h / 2 + 0.3).lineTo(sx, sy + h / 2 - 0.3).stroke({ color: edge(fill), width: 0.6 });
    for (let k = 0; k < 7; k++) {
      const [nx, ny] = ringAt(w, y, 0, d, -0.8 + (1.6 * k) / 6);
      g.circle(nx, ny, 0.5).fill({ color: accent });
    }
  } else {
    // a steel clamp ring: the bolt lug standing off the front
    const [cx, cy] = ringAt(w, y, 0, d, 0.25);
    g.roundRect(cx - 1.6, cy - h / 2 - 0.5, 3.2, h + 1, 0.6).fill({ color: darken(fill, 0.15) }).stroke({ color: edge(fill), width: 0.6 });
    g.circle(cx, cy, 0.7).fill({ color: accent });
  }
}

/** The flat bands that already belong (Stone lashing, the Future and Cosmic light strips). */
function flatBand(g: Graphics, look: CouncilLook, i: number, w: number): void {
  const { fill, accent, kind } = look.band;
  const y = BAND.footY - i * BAND.step;
  const h = BAND.h;
  const x0 = -w / 2;
  g.roundRect(x0 + 0.6, y + h / 2 - 0.2, w - 1.2, 1.2, 0.6).fill({ color: 0x000000, alpha: 0.22 });
  g.roundRect(x0, y - h / 2, w, h, h / 2).fill({ color: fill }).stroke({ color: edge(fill), width: 1 });
  g.roundRect(x0 + 0.5, y - h / 2 + 0.5, 3, h - 1, 1.2).fill({ color: shade(fill) });
  g.roundRect(x0 + w - 3.5, y - h / 2 + 0.5, 3, h - 1, 1.2).fill({ color: shade(fill) });
  g.roundRect(x0 + 3.4, y - h / 2 + 0.55, w * 0.45, 0.9, 0.45).fill({ color: lighten(fill, 0.45), alpha: 0.85 });
  if (kind === 'lash') {
    for (let x = x0 + 3.4; x < x0 + w - 3; x += 3.2) g.moveTo(x, y + h / 2 - 0.5).lineTo(x + 1.8, y - h / 2 + 0.5).stroke({ color: edge(fill), width: 0.6, alpha: 0.75 });
    g.roundRect(-1.8, y - 1.1, 3.6, 2.2, 1.1).fill({ color: accent }).stroke({ color: edge(accent), width: 0.6 });
  } else {
    g.roundRect(x0 + 3.6, y - 0.45, w - 7.2, 0.9, 0.45).fill({ color: accent });
  }
}

/**
 * The wall courses' heights: the first (Thick Walls) on the ground, the second (Keep Walls) on top of it, `inset`
 * shorter at each end. Where they run is the age's `wall.runs` (lu from the gate, positive x toward the lane; the
 * caller mirrors side 1), chosen per base so the door the troops come out of is never covered (review r1 finding 2).
 */
export const WALL = { h1: 15, h2: 11, inset: 3 } as const;

/** Slab widths of a dry or dressed course, repeated along it (no two neighbours alike, so it never reads as tiling). */
const SLABS = [12, 8.5, 14, 10, 11.5, 9, 13] as const;

/** Wall course `i` (0 Thick Walls, 1 Keep Walls) on every run of the age's base, on the ground at y 0. */
export function drawWall(g: Graphics, look: CouncilLook, i: number): void {
  for (const [from, to] of look.wall.runs) drawCourse(g, look, i, from, to);
}

function drawCourse(g: Graphics, look: CouncilLook, i: number, from: number, to: number): void {
  const { fill, accent, kind } = look.wall;
  const x0 = from + (i === 1 ? WALL.inset : 0);
  const x1 = to - (i === 1 ? WALL.inset : 0);
  const yb = i === 0 ? 0 : -WALL.h1 + 0.6;
  const h = i === 0 ? WALL.h1 : WALL.h2;
  const yt = yb - h;
  const line = 1.1;
  // a soft shadow where the course meets the ground or the course below
  g.roundRect(x0 + 1, yb - 1.2, x1 - x0 - 2, 2.2, 1).fill({ color: 0x000000, alpha: 0.2 });
  if (kind === 'drystone' || (kind === 'ashlar' && i === 0)) {
    // stacked slabs in two rows, joints staggered; dry stone is uneven, dressed stone is squared
    const dry = kind === 'drystone';
    const rows = 2;
    const rh = h / rows;
    for (let r = 0; r < rows; r++) {
      let x = x0;
      let k = (r * 3 + i * 5) % SLABS.length;
      const ry = yt + r * rh;
      while (x < x1 - 2) {
        const w = Math.min(SLABS[k % SLABS.length]! * (dry ? 1 : 1.25), x1 - x);
        const c = k % 3 === 1 ? darken(fill, 0.07) : k % 3 === 2 ? lighten(fill, 0.07) : fill;
        const lift = dry ? (k % 2) * 0.6 : 0;
        box(g, x + 0.2, ry - lift + 0.2, w - 0.4, rh - 0.4 + lift, dry ? 2.6 : 0.9, c, line);
        x += w;
        k++;
      }
    }
    if (dry) for (let x = x0 + 7; x < x1 - 5; x += 19) g.ellipse(x, yt + 0.4, 3.6, 1.3).fill({ color: accent });
  } else if (kind === 'sandbags') {
    const n = Math.max(2, Math.round((x1 - x0) / 13));
    const step = (x1 - x0) / n;
    for (let row = 0; row < 2; row++) {
      const rh = h / 2;
      const ry = yt + row * rh;
      for (let k = 0; k < n; k++) {
        const bx = x0 + step * k + (row === 1 ? 0 : step * 0.5) - step * 0.25;
        const lo = Math.max(x0, bx);
        const hi = Math.min(x1, bx + step);
        if (hi - lo < 4) continue;
        g.roundRect(lo + 0.3, ry, hi - lo - 0.6, rh, rh * 0.48).fill({ color: fill }).stroke({ color: edge(fill), width: line });
        g.roundRect(lo + 1, ry + rh * 0.55, hi - lo - 2, rh * 0.38, rh * 0.18).fill({ color: shade(fill) });
        g.roundRect(lo + 2, ry + 0.9, (hi - lo) * 0.34, 0.9, 0.45).fill({ color: lighten(fill, 0.4), alpha: 0.8 });
        g.moveTo((lo + hi) / 2, ry + 1.2).lineTo((lo + hi) / 2, ry + rh - 1.2).stroke({ color: accent, width: 0.7 });
      }
    }
  } else if (kind === 'glacis') {
    // the star fort's battered revetment: a sloped stone face under a dressed coping
    g.poly([x0, yb, x0 + 3.4, yt + 2.6, x1 - 3.4, yt + 2.6, x1, yb]).fill({ color: fill }).stroke({ color: edge(fill), width: line });
    g.poly([x0 + 1.6, yb - 0.6, x0 + 2.6, yb - h * 0.36, x1 - 2.6, yb - h * 0.36, x1 - 1.6, yb - 0.6]).fill({ color: shade(fill) });
    for (const k of [0.36, 0.66]) g.moveTo(x0 + 3, yb - h * k).lineTo(x1 - 3, yb - h * k).stroke({ color: edge(fill), width: 0.5, alpha: 0.75 });
    g.ellipse(x0 + 8, yb - 1.4, 3.6, 1).fill({ color: accent, alpha: 0.8 });
    box(g, x0 + 2.4, yt, x1 - x0 - 4.8, 3.6, 1, lighten(fill, 0.1), line);
  } else {
    // a solid course (dressed stone, brick, panels): its body with a cel-shaded lower half and a lit top, then joints
    box(g, x0, yt, x1 - x0, h, kind === 'panels' ? 2 : 1, fill, line);
    const joint = edge(fill);
    if (kind === 'ashlar' || kind === 'brick') {
      const rows = kind === 'brick' ? 3 : 2;
      const bw = kind === 'brick' ? 7.4 : 14;
      for (let r = 1; r < rows; r++) g.moveTo(x0 + 1, yt + (h * r) / rows).lineTo(x1 - 1, yt + (h * r) / rows).stroke({ color: joint, width: 0.55, alpha: 0.8 });
      for (let r = 0; r < rows; r++) {
        const off = (r + i) % 2 === 0 ? 0 : bw / 2;
        for (let x = x0 + bw - off; x < x1 - 1.5; x += bw) {
          g.moveTo(x, yt + (h * r) / rows + 0.5).lineTo(x, yt + (h * (r + 1)) / rows - 0.5).stroke({ color: joint, width: 0.55, alpha: 0.8 });
        }
      }
    } else {
      for (let x = x0 + 18; x < x1 - 4; x += 18) g.moveTo(x, yt + 1).lineTo(x, yb - 1).stroke({ color: joint, width: 0.6 });
      g.rect(x0 + 2, yt + h * 0.38, x1 - x0 - 4, 0.9).fill({ color: accent, alpha: 0.9 });
    }
  }
  if (i === 1) wallCrown(g, look, x0, x1, yt, line);
  // the first course's coping (brick under concrete)
  if (i === 0 && kind === 'brick') box(g, x0 - 0.6, yt - 2, x1 - x0 + 1.2, 2.8, 0.8, accent, 0.9);
}

/** Keep Walls' crown along the second course's top: what a keep's wall ends in, in each age. */
function wallCrown(g: Graphics, look: CouncilLook, x0: number, x1: number, yt: number, line: number): void {
  const { fill, accent, kind } = look.wall;
  if (kind === 'drystone') {
    // sharpened stakes lashed between standing stones
    for (let x = x0 + 4; x < x1 - 3; x += 7.6) {
      const stake = 0x5c4632;
      g.poly([x - 1.5, yt + 1, x - 1.5, yt - 5.4, x, yt - 7.6, x + 1.5, yt - 5.4, x + 1.5, yt + 1]).fill({ color: stake }).stroke({ color: edge(stake), width: 0.8 });
    }
    g.rect(x0 + 2, yt - 3.2, x1 - x0 - 4, 1).fill({ color: 0x9e8a6c });
    return;
  }
  if (kind === 'ashlar' || kind === 'brick') {
    // merlons
    const c = kind === 'brick' ? accent : fill;
    for (let x = x0 + 2; x < x1 - 5; x += 11) box(g, x, yt - 4.2, 6.4, 4.6, 0.8, c, line);
    return;
  }
  if (kind === 'glacis') {
    // a gabion parapet: wicker baskets of earth along the coping
    const wick = 0x6a5440;
    for (let x = x0 + 4; x < x1 - 7; x += 9) {
      box(g, x, yt - 6, 7, 6.4, 1.8, wick, line);
      g.moveTo(x + 1, yt - 3.6).lineTo(x + 6, yt - 3.6).stroke({ color: edge(wick), width: 0.5 });
    }
    return;
  }
  if (kind === 'sandbags') {
    // a top row of sandbags laid lengthwise every other gap, a firing step between
    for (let x = x0 + 3; x < x1 - 10; x += 16) {
      g.roundRect(x, yt - 4.4, 10, 4.6, 2.2).fill({ color: fill }).stroke({ color: edge(fill), width: line });
      g.roundRect(x + 2, yt - 3.6, 3.4, 0.9, 0.45).fill({ color: lighten(fill, 0.4), alpha: 0.8 });
    }
    return;
  }
  // panels: shield fins with a light tip
  for (let x = x0 + 6; x < x1 - 4; x += 14) {
    g.poly([x - 2.6, yt + 0.5, x - 1.4, yt - 6, x + 1.4, yt - 6, x + 2.6, yt + 0.5]).fill({ color: fill }).stroke({ color: edge(fill), width: 0.9 });
    g.rect(x - 1.1, yt - 5.6, 2.2, 1).fill({ color: accent });
  }
}
