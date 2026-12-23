/**
 * Age Power cards drawn from their in-battle effects (queue item 55, T-R4: one art family).
 *
 * The first-pass medallions (`icons.ts`: a symbol on a dark disc with a brass rim) sat in the Army row beside the
 * rendered troop portraits as a second, flatter style. A power's card now shows its own effect at the moment it
 * lands, built from the sprites the battle plays (`effects/powerSprites.ts`, `effects/sprites.ts`, the projectiles),
 * on the same age plate as a troop's portrait, and painted in the troops' look (`iconLook.ts`: outline v4, the
 * shadow band, a top rim). Each vignette is a frozen frame of its recipe (`effects/powerRecipes.ts`): the meteors
 * of a Meteor Shower falling, the aurochs of a Stampede mid-charge, the tar pool with its bubbles.
 *
 * Authored in a 100 x 100 box, ground line at y 78 (above the card's reload chip); parts keep their battle orientation (runners and projectiles
 * face +x). Light (flashes, glows, beams) is painted flat. The medallions stay as the fallback for a power without
 * a vignette. Data only, no rules: the art never changes a number.
 */
import type { AgeId } from '@/contracts/ids';
import { FX_ZONES } from '../effects/sprites';
import '../effects/powerSprites';
import { paintTroopPart } from '../iconLook';
import type { Palette } from '../palette';
import { blob, circle, ellipse, join, limb, matMul, poly, rect, rrect, type Mat } from '../svg';
import { getPart, part } from './registry';
import { ICON_ZONES } from './icons';

type Ctx2D = CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D;

/** One placed part: its origin at (x, y) in the box, `s` box units per part lu, turned `r` degrees. */
export interface VignetteItem {
  p: string;
  x: number;
  y: number;
  s?: number;
  r?: number;
  /** Mirrored left to right. */
  fx?: boolean;
  /** Squashed or stretched vertically (a ground decal seen from the side). */
  sy?: number;
  a?: number;
  /** Light: fills only, no line, band or rim. */
  flat?: boolean;
  /** Mix every colour toward this one (a shared sprite in one power's colours). */
  tint?: number;
  tintAmount?: number;
  /** `icon` for the medallion parts' palette (`ICON_ZONES`); the effect sprites use `FX_ZONES`. */
  pal?: 'fx' | 'icon';
  /** Gives a line to layers the battle draws without one (a bolt that must read on the plate). */
  outline?: boolean;
}

export interface Vignette {
  age: AgeId;
  items: readonly VignetteItem[];
}

/** The ground line of the box. */
const G = 78;

// Props a few powers need that the battle draws only as small glyphs (centred on the origin, lu).
/** Great Bell: a bronze bell on its yoke, the clapper swinging out. */
part('vig.bell', [
  { d: join(rrect(-15, -21, 30, 5, 2), rect(-2, -17, 4, 4)), zone: 'wood' },
  { d: 'M-11 -14C-11 -16 -6 -17 0 -17C6 -17 11 -16 11 -14L13 6C16 8 17 11 17 13L-17 13C-17 11 -16 8 -13 6Z', zone: 'bronze' },
  { d: rrect(-18, 10, 36, 5, 2.4), zone: 'bronze2', light: false },
  { d: join(limb(4, 12, 1.2, 9, 19, 1.2), circle(9.4, 20, 3)), zone: 'iron' },
]);
/** Boiling Oil: an iron cauldron tipped over the battlements, its rim toward the lane (+x). */
part('vig.cauldron', [
  { d: join(rect(-4, -20, 3, 9), rect(14, -20, 3, 9), rrect(-6, -23, 25, 4, 2)), zone: 'wood' },
  { d: 'M-14 -10C-14 4 -6 12 4 12C14 12 20 4 20 -10Z', zone: 'iron' },
  { d: rrect(-16, -13, 38, 5, 2.4), zone: 'metal' },
  { d: ellipse(3, -11, 16, 2.6), zone: 'coal', line: 0, shade: false, light: false },
]);
/** Royal Decree: an unrolled parchment between two rollers, ruled lines and a wax seal (no words: A11). */
part('vig.scroll', [
  { d: rect(-12, -14, 24, 30), zone: 'canopy' },
  { d: join(rect(-8, -8, 16, 1.6), rect(-8, -3.6, 16, 1.6), rect(-8, 0.8, 16, 1.6), rect(-8, 5.2, 10, 1.6)), zone: 'wood', line: 0, shade: false, light: false },
  { d: join(rrect(-15, -18, 30, 5, 2.5), rrect(-15, 14, 30, 5, 2.5)), zone: 'wood' },
  { d: blob([4, 8, 8, 6, 12, 9, 11, 14, 6, 15, 3, 12], 0.8), zone: 'wine' },
]);
/** Orbital Lance: the satellite at the top of its beam. */
part('vig.lance', [
  { d: join(rect(-20, -3, 11, 6), rect(9, -3, 11, 6)), zone: 'sky' },
  { d: rrect(-9, -6, 18, 12, 3), zone: 'metal' },
  { d: poly([-4, 6, 4, 6, 2, 11, -2, 11]), zone: 'iron' },
  { d: circle(0, 0, 2.4), zone: 'mint', line: 0 },
]);
/** Warp Strike: a drop pod coming through, fins out, its hatch window lit. */
part('vig.pod', [
  { d: join(poly([-9, 2, -15, 12, -8, 10]), poly([9, 2, 15, 12, 8, 10])), zone: 'iron' },
  { d: 'M0 -16C7 -16 10 -8 10 0L9 10C9 12 7 13 5 13H-5C-7 13 -9 12 -9 10L-10 0C-10 -8 -7 -16 0 -16Z', zone: 'silver' },
  { d: ellipse(0, -4, 4.4, 5.4), zone: 'mint' },
  { d: rrect(-6, 9, 12, 4, 1.6), zone: 'silver2', light: false },
]);

const it = (p: string, x: number, y: number, s = 1, r = 0, o: Partial<VignetteItem> = {}): VignetteItem => ({ p, x, y, s, r, ...o });
const light = (p: string, x: number, y: number, s = 1, r = 0, o: Partial<VignetteItem> = {}): VignetteItem => it(p, x, y, s, r, { flat: true, ...o });
/** A soft contact shadow on the ground. */
const shadow = (x: number, w: number, a = 0.32): VignetteItem => light('fx.p.shadow', x, G + 1.5, w / 100, 0, { a, sy: 0.9 });
/** Dust kicked up behind something on the ground. */
const dust = (x: number, s = 1.6, a = 0.95): VignetteItem[] => [it('fx.p.dust', x, G - 4 * s, s, 0, { a }), it('fx.p.dust', x - 7 * s, G - 2.4 * s, s * 0.72, 0, { a: a * 0.9 })];
/** A landing: a flash, chunks thrown up and dust. */
const impact = (x: number, s = 1, chunk = 'fx.p.chunk'): VignetteItem[] => [
  ...dust(x + 4 * s, 1.3 * s),
  light('fx.p.flash', x, G - 7 * s, 1.5 * s, 0, { a: 0.95 }),
  it(chunk, x - 9 * s, G - 17 * s, 0.9 * s, 25),
  it(chunk, x + 10 * s, G - 21 * s, 0.75 * s, -30),
  it(chunk, x + 2 * s, G - 27 * s, 0.6 * s, 70),
];
/** A falling projectile with a short smoke trail behind it (it faces +x, turned `r` degrees). */
const falling = (p: string, x: number, y: number, s: number, r: number, trail = 'fx.p.smoke', o: Partial<VignetteItem> = {}): VignetteItem[] => {
  const a = (r * Math.PI) / 180;
  const back = (k: number) => [x - Math.cos(a) * k * s, y - Math.sin(a) * k * s] as const;
  const [x1, y1] = back(11);
  const [x2, y2] = back(19);
  // a fire trail burns orange (the battle's meteors trail flame); smoke stays grey
  const fire = trail === 'fx.p.fireLobe' ? { tint: 0xf08a3a, tintAmount: 0.55 } : {};
  return [it(trail, x2, y2, s * 0.42, 0, { a: 0.55, ...fire }), it(trail, x1, y1, s * 0.55, 0, { a: 0.8, ...fire }), it(p, x, y, s, r, o)];
};

/** Every content power's card (64: eight per age). */
export const POWER_VIGNETTES: Readonly<Record<string, Vignette>> = {
  // ---- Stone ----
  rockslide: {
    age: 'stone',
    items: [shadow(58, 76), ...dust(14, 2.0), it('fx.p.slab', 32, G - 12, 1.5, -20), it('fx.p.slab', 70, G - 17, 2.1, 15), it('fx.p.slab', 50, G - 34, 1.3, 40), it('proj.rock', 88, G - 6, 1.3, 0), it('proj.rock', 20, G - 30, 1.1, 30)],
  },
  meteor_shower: {
    age: 'stone',
    items: [
      ...falling('fx.p.meteor', 30, 24, 2.2, 55, 'fx.p.fireLobe'),
      ...falling('fx.p.meteor', 76, 32, 1.8, 55, 'fx.p.fireLobe'),
      ...impact(56, 1.15),
      ...falling('fx.p.meteor', 48, 64, 2.5, 55, 'fx.p.fireLobe'),
    ],
  },
  sticky_tar: {
    age: 'stone',
    items: [it('fx.p.tarPool', 50, G - 6, 0.92, 0, { sy: 3.0 }), it('fx.p.tarBubble', 30, G - 14, 2.0), it('fx.p.tarBubble', 56, G - 20, 1.5), it('fx.p.tarBubble', 70, G - 9, 2.4), it('fx.p.tarBubble', 44, G - 4, 1.2), it('fx.p.oilDrop', 60, G - 38, 1.6, 0, { tint: 0x2b2622, tintAmount: 0.8 })],
  },
  tangle_vines: {
    age: 'stone',
    items: [it('fx.p.vineMat', 50, G - 1, 0.9, 0, { sy: 1.4 }), it('fx.p.vine', 30, G, 1.55, -10), it('fx.p.vine', 54, G + 1, 1.9, 6), it('fx.p.vine', 75, G, 1.35, 18, { fx: true }), it('fx.p.leaf', 42, G - 36, 1.1, 30), it('fx.p.leaf', 68, G - 30, 0.9, -20)],
  },
  hunt_cry: {
    age: 'stone',
    items: [
      light('fx.p.ring', 50, 46, 4.2, 0, { a: 0.45, tint: 0xc98a3d, tintAmount: 0.8 }),
      light('fx.p.ring', 50, 46, 3.0, 0, { a: 0.65, tint: 0xc98a3d, tintAmount: 0.8 }),
      it('fx.p.claw', 36, 50, 1.7, 32),
      it('fx.p.claw', 50, 44, 1.9, 32),
      it('fx.p.claw', 64, 38, 1.7, 32),
    ],
  },
  hunters_spear: {
    age: 'stone',
    items: [shadow(64, 34), ...impact(66, 0.95), it('fx.p.spear', 48, 54, 1.25, 38)],
  },
  pebble_hail: {
    age: 'stone',
    items: [
      it('proj.rock', 18, 18, 1.9, 0),
      it('proj.rock', 40, 14, 1.6, 40),
      it('proj.rock', 30, 40, 2.1, 80),
      it('proj.rock', 58, 30, 1.8, 120),
      it('proj.rock', 50, 56, 2.3, 20),
      it('proj.rock', 76, 48, 1.9, 60),
      ...dust(46, 1.1),
      ...dust(84, 1.2),
      it('proj.rock', 66, G - 4, 1.6, 0),
    ],
  },
  stampede: {
    age: 'stone',
    items: [shadow(56, 70, 0.36), ...dust(14, 2.2), it('fx.p.aurochs', 46, 66, 1.6, 0, { a: 1.35, tint: 0x5e4230, tintAmount: 0.78 })],
  },
  // ---- Bronze ----
  tidal_wave: {
    age: 'bronze',
    items: [it('fx.p.wave', 48, G + 2, 1.45, 0), it('fx.p.wave', 80, G + 1, 0.8, 0, { a: 0.9 }), it('fx.p.dust', 18, G - 4, 1.0, 0, { tint: 0xe8f4f2, tintAmount: 0.7 })],
  },
  zeus_bolts: {
    age: 'bronze',
    items: [it('fx.p.lightning', 52, G - 2, 0.95, 0, { sy: 0.24, a: 1.4, tint: 0xffd84a, tintAmount: 0.75, outline: true }), ...impact(54, 1.0), it('fx.p.stormCloud', 50, 22, 0.8)],
  },
  medusa_gaze: {
    age: 'bronze',
    items: [it('fx.p.petrify', 50, G - 1, 0.9, 0, { sy: 1.4 }), light('fx.p.wedge', 50, 44, 1.6, 90, { a: 0.35 }), it('fx.p.gorgonEye', 50, 36, 1.1)],
  },
  charybdis: {
    age: 'bronze',
    items: [
      light('fx.p.ring', 50, G - 6, 3.8, 0, { sy: 0.34, a: 0.55, tint: 0x7fb6c8, tintAmount: 0.8 }),
      light('fx.p.ring', 50, G - 6, 2.6, 0, { sy: 0.34, a: 0.7, tint: 0xe8f4f2, tintAmount: 0.8 }),
      it('fx.p.swirl', 50, G - 8, 3.6, 0, { sy: 0.42, tint: 0x2f6a7a, tintAmount: 0.85 }),
      it('fx.p.wave', 22, G + 1, 0.72, 0),
      it('fx.p.wave', 78, G + 1, 0.72, 0, { fx: true }),
    ],
  },
  chariot_rush: {
    age: 'bronze',
    items: [shadow(54, 64, 0.36), ...dust(14, 2.0), it('fx.p.chariot', 40, G, 1.12, 0)],
  },
  apollo_arrow: {
    age: 'bronze',
    items: [light('fx.p.sunburst', 66, G - 10, 2.2, 0, { a: 0.9 }), ...impact(66, 0.9), it('fx.p.goldArrow', 47, 52, 1.15, 34)],
  },
  aegis: {
    age: 'bronze',
    items: [light('fx.p.groundRing', 50, G - 1, 0.8, 0, { sy: 0.3, a: 0.6, tint: 0xb8863b, tintAmount: 0.7 }), it('fx.p.aegis', 50, 50, 2.6)],
  },
  sandstorm: {
    age: 'bronze',
    items: [
      light('fx.p.beam', 6, 30, 6.4, 0, { sy: 0.7, a: 0.55, tint: 0xd8c8a8, tintAmount: 0.8 }),
      light('fx.p.beam', 20, 52, 6.6, 0, { sy: 0.7, a: 0.55, tint: 0xd8c8a8, tintAmount: 0.8 }),
      light('fx.p.beam', 2, 70, 6.0, 0, { sy: 0.7, a: 0.5, tint: 0xd8c8a8, tintAmount: 0.8 }),
      it('fx.p.smokeLobe', 28, G - 10, 1.7, 0, { tint: 0xc9a46a, tintAmount: 0.7 }),
      it('fx.p.smokeLobe', 56, G - 16, 2.3, 0, { tint: 0xc9a46a, tintAmount: 0.7 }),
      it('fx.p.smokeLobe', 80, G - 30, 1.8, 0, { tint: 0xd8b880, tintAmount: 0.7, a: 0.92 }),
      it('fx.p.spark', 40, 36, 1.4, 0, { tint: 0xb8a07a, tintAmount: 0.6 }),
      it('fx.p.spark', 66, 52, 1.2, 0, { tint: 0xb8a07a, tintAmount: 0.6 }),
    ],
  },
  // ---- Medieval ----
  arrow_storm: {
    age: 'medieval',
    items: [
      it('fx.p.arrowFall', 24, 26, 1.5, 62),
      it('fx.p.arrowFall', 46, 18, 1.5, 62),
      it('fx.p.arrowFall', 70, 28, 1.5, 62),
      it('fx.p.arrowFall', 36, 52, 1.5, 62),
      it('fx.p.arrowFall', 60, 56, 1.5, 62),
      it('fx.p.arrowFall', 30, G - 7, 1.4, 70),
      it('fx.p.arrowFall', 78, G - 8, 1.4, 66),
      ...dust(52, 0.9),
    ],
  },
  boiling_oil: {
    age: 'medieval',
    items: [
      it('fx.p.tarPool', 60, G - 1, 0.7, 0, { sy: 1.8, tint: 0x5a4e42, tintAmount: 0.4 }),
      it('fx.p.oilWave', 60, G, 0.95, 0),
      it('fx.p.oilDrop', 47, 44, 2.6, 0),
      it('fx.p.oilDrop', 52, 58, 2.4, 0),
      it('fx.p.oilDrop', 44, 66, 2.0, 0),
      it('vig.cauldron', 32, 28, 1.25, 38, { pal: 'icon' }),
      it('fx.p.smoke', 76, 54, 1.6, 0, { a: 0.85, tint: 0xf4f1ea, tintAmount: 0.6 }),
      it('fx.p.smoke', 84, 40, 1.2, 0, { a: 0.75, tint: 0xf4f1ea, tintAmount: 0.6 }),
    ],
  },
  caltrops: {
    age: 'medieval',
    items: [it('fx.p.caltrop', 22, G - 1, 1.9, 0), it('fx.p.caltrop', 42, G + 1, 2.3, 15), it('fx.p.caltrop', 62, G - 2, 1.8, -10), it('fx.p.caltrop', 80, G, 2.1, 30), it('fx.p.caltrop', 34, G - 12, 1.4, -20), it('fx.p.caltrop', 70, G - 13, 1.5, 10)],
  },
  great_bell: {
    age: 'medieval',
    items: [
      light('fx.p.ring', 50, 46, 4.2, 0, { a: 0.45, tint: 0xd4a437, tintAmount: 0.8 }),
      light('fx.p.ring', 50, 46, 3.0, 0, { a: 0.7, tint: 0xd4a437, tintAmount: 0.8 }),
      it('vig.bell', 50, 46, 1.55, 0, { pal: 'icon' }),
      it('fx.p.note', 22, 30, 1.6, -12),
      it('fx.p.note', 79, 36, 1.4, 12),
    ],
  },
  knights_charge: {
    age: 'medieval',
    items: [shadow(56, 62, 0.36), ...dust(14, 2.0), it('fx.p.knight', 34, G, 0.92, 0)],
  },
  longbow_volley: {
    age: 'medieval',
    items: [it('proj.longarrow', 22, 34, 1.4, 22), it('proj.longarrow', 42, 26, 1.4, 22), it('proj.longarrow', 62, 18, 1.4, 22), it('proj.longarrow', 34, 54, 1.4, 34), it('proj.longarrow', 58, 48, 1.4, 34), it('proj.longarrow', 78, G - 8, 1.3, 56), ...dust(84, 0.8)],
  },
  royal_decree: {
    age: 'medieval',
    items: [light('fx.p.groundRing', 50, G - 1, 0.8, 0, { sy: 0.3, a: 0.6, tint: 0xd4a437, tintAmount: 0.7 }), it('vig.scroll', 50, 50, 1.8, -6, { pal: 'icon' })],
  },
  undermine: {
    age: 'medieval',
    items: [it('fx.p.smokeLobe', 30, G - 14, 1.6, 0, { a: 0.85 }), it('fx.p.smokeLobe', 64, G - 20, 2.0, 0, { a: 0.85 }), it('fx.p.timber', 40, G - 10, 1.6, -28), it('fx.p.timber', 62, G - 8, 1.5, 34), it('fx.p.rock', 50, G - 30, 1.3, 20, { tint: 0x8c7b68, tintAmount: 1 }), it('fx.p.clod', 26, G - 30, 1.6), it('fx.p.clod', 76, G - 34, 1.4), it('fx.p.clod', 50, G - 3, 1.8)],
  },
  // ---- Gunpowder ----
  broadside: {
    age: 'gunpowder',
    items: [
      light('fx.p.muzzleFlash', 6, 30, 1.6, 0),
      it('fx.p.smokeLobe', 8, 34, 1.3, 0, { a: 0.85 }),
      it('proj.cannonball', 36, 26, 1.5),
      it('proj.cannonball', 58, 40, 1.5),
      ...impact(72, 0.95),
      it('proj.cannonball', 74, 62, 1.6),
    ],
  },
  smoke_screen: {
    age: 'gunpowder',
    items: [it('fx.p.smokeLobe', 22, G - 10, 1.8), it('fx.p.smokeLobe', 46, G - 16, 2.4), it('fx.p.smokeLobe', 72, G - 11, 2.0), it('fx.p.smokeLobe', 34, G - 34, 1.9), it('fx.p.smokeLobe', 60, G - 38, 2.1)],
  },
  boarding_nets: {
    age: 'gunpowder',
    items: [it('fx.p.net', 50, G, 0.9, 0, { sy: 1.6 }), it('fx.p.grapnel', 34, 30, 1.6, -30), it('fx.p.grapnel', 70, 34, 1.5, 210)],
  },
  cannon_salute: {
    age: 'gunpowder',
    items: [
      light('fx.p.ring', 50, G - 6, 4.2, 0, { sy: 0.32, a: 0.65, tint: 0xefe6cf, tintAmount: 0.6 }),
      light('fx.p.ring', 50, G - 6, 2.8, 0, { sy: 0.32, a: 0.8, tint: 0xefe6cf, tintAmount: 0.6 }),
      it('fx.p.smokeLobe', 30, 40, 1.7),
      it('fx.p.smokeLobe', 54, 30, 2.1),
      it('fx.p.smokeLobe', 74, 42, 1.6),
      light('fx.p.muzzleFlash', 40, 46, 1.5, -90),
    ],
  },
  horse_artillery: {
    age: 'gunpowder',
    items: [...falling('proj.cannonball', 46, 40, 1.8, 40, 'fx.p.smoke'), ...impact(62, 1.1, 'fx.p.clod'), it('fx.p.smokeLobe', 22, G - 10, 1.2, 0, { a: 0.8 })],
  },
  rocket_volley: {
    age: 'gunpowder',
    items: [...falling('proj.rocket', 38, 28, 1.55, 30, 'fx.p.smoke'), ...falling('proj.rocket', 66, 44, 1.55, 30, 'fx.p.smoke'), ...falling('proj.rocket', 40, 62, 1.55, 30, 'fx.p.smoke'), ...impact(70, 0.8)],
  },
  sharpshooter: {
    age: 'gunpowder',
    items: [light('fx.p.beam', 10, 50, 7.2, 0, { sy: 0.5, a: 0.55 }), it('fx.p.reticle', 66, 50, 1.9), light('fx.p.glint', 66, 50, 1.6), it('proj.musket', 48, 50, 1.8)],
  },
  volley_fire: {
    age: 'gunpowder',
    items: [
      it('fx.p.smokeLobe', 18, 44, 1.5, 0, { a: 0.85 }),
      it('fx.p.smokeLobe', 18, 62, 1.5, 0, { a: 0.85 }),
      light('fx.p.muzzleFlash', 22, 40, 1.4),
      light('fx.p.muzzleFlash', 22, 58, 1.4),
      light('fx.p.muzzleFlash', 22, 76, 1.4),
      it('proj.musket', 50, 40, 1.6),
      it('proj.musket', 58, 58, 1.6),
      it('proj.musket', 66, 76, 1.6),
      ...dust(82, 0.9),
    ],
  },
  // ---- Industrial ----
  barbed_wire: {
    age: 'industrial',
    items: [it('fx.p.picket', 18, G, 1.7), it('fx.p.picket', 82, G, 1.7), it('fx.p.wireCoil', 34, G, 1.3), it('fx.p.wireCoil', 64, G + 1, 1.3, 0, { fx: true }), it('fx.p.picket', 50, G + 2, 2.0)],
  },
  field_hospital: {
    age: 'industrial',
    items: [light('fx.p.groundRing', 50, G - 1, 0.8, 0, { sy: 0.3, a: 0.5, tint: 0xdcd6c8, tintAmount: 0.7 }), it('fx.p.bandage', 50, 58, 2.4, -12), it('fx.p.plus', 28, 34, 1.5), it('fx.p.plus', 70, 28, 1.9), it('fx.p.plus', 76, 56, 1.2)],
  },
  great_magnet: {
    age: 'industrial',
    items: [shadow(50, 40), it('fx.p.magnet', 50, 44, 1.75), it('fx.p.chunk', 22, 66, 1.3, 30, { tint: 0x8d9398, tintAmount: 0.7 }), it('fx.p.chunk', 80, 70, 1.2, -20, { tint: 0x8d9398, tintAmount: 0.7 }), it('fx.p.chunk', 34, 80, 1.0, 60, { tint: 0x8d9398, tintAmount: 0.7 })],
  },
  gun_line: {
    age: 'industrial',
    items: [light('fx.p.flash', 14, 46, 1.2), light('fx.p.flash', 14, 66, 1.2), it('proj.bullet', 40, 46, 2.2), it('proj.bullet', 58, 56, 2.2), it('proj.bullet', 44, 66, 2.2), ...impact(78, 0.8, 'fx.p.clod')],
  },
  iron_horse: {
    age: 'industrial',
    items: [shadow(50, 50, 0.36), it('fx.p.smokeLobe', 32, 30, 1.4, 0, { a: 0.85 }), it('fx.p.smokeLobe', 20, 22, 1.1, 0, { a: 0.7 }), ...dust(16, 1.7), it('fx.p.engine', 50, G, 1.45)],
  },
  railway_gun: {
    age: 'industrial',
    items: [...falling('fx.p.bigShell', 44, 44, 1.55, 48, 'fx.p.smoke'), ...impact(62, 1.25, 'fx.p.clod')],
  },
  shrapnel_shells: {
    age: 'industrial',
    items: [it('fx.p.smokeLobe', 38, 34, 1.9), it('fx.p.smokeLobe', 70, 46, 1.5), light('fx.p.flash', 38, 34, 1.4), ...[0, 60, 120, 180, 240, 300].map((d) => it('fx.p.chunk', 38 + Math.cos((d * Math.PI) / 180) * 18, 34 + Math.sin((d * Math.PI) / 180) * 18, 0.7, d)), it('proj.shell', 64, 64, 1.8, 40)],
  },
  zeppelin_raid: {
    age: 'industrial',
    items: [it('fx.p.zeppelin', 50, 26, 1.1), it('proj.bomb', 40, 50, 1.2, 80), it('proj.bomb', 60, 62, 1.2, 80), ...impact(50, 0.85)],
  },
  // ---- Modern ----
  aa_screen: {
    age: 'modern',
    items: [it('fx.p.smokeLobe', 30, 30, 1.6, 0, { tint: 0x3a3f45, tintAmount: 0.5 }), it('fx.p.smokeLobe', 66, 22, 1.9, 0, { tint: 0x3a3f45, tintAmount: 0.5 }), it('fx.p.smokeLobe', 56, 50, 1.4, 0, { tint: 0x3a3f45, tintAmount: 0.5 }), light('fx.p.flash', 66, 22, 1.2), it('proj.flak', 24, 70, 1.8, -60), it('proj.flak', 40, 76, 1.8, -60)],
  },
  carpet_bomber: {
    age: 'modern',
    items: [it('fx.p.plane', 50, 22, 1.25), it('proj.bomb', 38, 44, 1.1, 80), it('proj.bomb', 52, 54, 1.1, 80), it('proj.bomb', 66, 64, 1.1, 80), ...impact(30, 0.75), ...impact(74, 0.7)],
  },
  concussion_shells: {
    age: 'modern',
    items: [
      light('fx.p.ring', 52, G - 8, 4.0, 0, { sy: 0.36, a: 0.6, tint: 0xb8a67a, tintAmount: 0.6 }),
      light('fx.p.ring', 52, G - 8, 2.6, 0, { sy: 0.36, a: 0.8, tint: 0xb8a67a, tintAmount: 0.6 }),
      it('fx.p.smokeLobe', 52, G - 16, 1.6),
      ...falling('proj.shell', 34, 38, 2.0, 50, 'fx.p.smoke'),
    ],
  },
  creeping_barrage: {
    age: 'modern',
    items: [...impact(22, 0.7, 'fx.p.clod'), ...impact(50, 0.9, 'fx.p.clod'), ...impact(80, 1.05, 'fx.p.clod'), it('proj.shell', 40, 28, 1.6, 60), it('proj.shell', 68, 36, 1.6, 60)],
  },
  paratroopers: {
    age: 'modern',
    items: [shadow(36, 22, 0.24), shadow(70, 18, 0.2), it('fx.p.parachute', 34, 22, 1.25), it('fx.p.parachute', 70, 36, 1.05)],
  },
  sniper_team: {
    age: 'modern',
    items: [light('fx.p.beam', 8, 46, 7.4, 4, { sy: 0.45, a: 0.5 }), it('fx.p.reticle', 66, 52, 2.0, 0, { tint: 0xb0306a, tintAmount: 0.3 }), light('fx.p.glint', 14, 42, 2.0), it('proj.bullet', 50, 50, 2.2, 4)],
  },
  strafing_run: {
    age: 'modern',
    items: [it('fx.p.fighter', 56, 28, 1.2, 14), it('proj.bullet', 30, 56, 1.9, 40), it('proj.bullet', 44, 66, 1.9, 40), ...dust(30, 0.9), ...dust(56, 1.0), ...dust(80, 0.9)],
  },
  tank_rush: {
    age: 'modern',
    items: [shadow(50, 66, 0.36), ...dust(14, 2.0), it('fx.p.tank', 40, G, 1.15)],
  },
  // ---- Future ----
  drone_swarm: {
    age: 'future',
    items: [it('fx.p.drone', 30, 26, 1.4, 8), it('fx.p.drone', 62, 20, 1.6, 4), it('fx.p.drone', 46, 44, 1.5, 16), it('fx.p.drone', 76, 46, 1.3, 10), ...impact(56, 0.8), light('fx.p.flash', 30, G - 6, 0.9, 0, { tint: 0x3af0b4, tintAmount: 0.6 })],
  },
  emp_blackout: {
    age: 'future',
    items: [
      light('fx.p.ring', 50, 50, 3.9, 0, { a: 0.5, tint: 0x29e3f5, tintAmount: 0.7 }),
      light('fx.p.ring', 50, 50, 2.5, 0, { a: 0.75, tint: 0x29e3f5, tintAmount: 0.7 }),
      it('fx.p.jam', 50, 50, 2.6),
      light('fx.p.bolt', 24, 30, 1.5, -40, { tint: 0x29e3f5, tintAmount: 0.6 }),
      light('fx.p.bolt', 78, 66, 1.5, -40, { tint: 0x29e3f5, tintAmount: 0.6 }),
    ],
  },
  nanite_surge: {
    age: 'future',
    items: [
      light('fx.p.groundRing', 50, G - 1, 0.8, 0, { sy: 0.3, a: 0.6, tint: 0x3af0b4, tintAmount: 0.8 }),
      ...[
        [30, 40, 2.0],
        [44, 28, 2.4],
        [60, 36, 2.2],
        [72, 54, 1.8],
        [52, 56, 2.6],
        [34, 62, 1.9],
        [64, 70, 1.6],
      ].map(([x, y, s]) => it('fx.p.nanite', x!, y!, s!, (x! * 7) % 60)),
      it('fx.p.plus', 50, 44, 1.4, 0, { tint: 0x3af0b4, tintAmount: 0.5 }),
    ],
  },
  nano_mesh: {
    age: 'future',
    items: [it('fx.p.hexDome', 50, G + 4, 0.86, 0, { sy: 0.42 }), it('fx.p.nanite', 26, G - 6, 2.0), it('fx.p.nanite', 50, G - 14, 2.2), it('fx.p.nanite', 74, G - 7, 2.0), light('fx.p.glint', 50, G - 32, 1.6)],
  },
  orbital_lance: {
    age: 'future',
    items: [light('fx.p.pillar', 52, G, 1.5, 0, { sy: 0.4, a: 0.55, tint: 0x3af0b4, tintAmount: 0.6 }), light('fx.p.pillar', 52, G, 0.75, 0, { sy: 0.4, a: 0.95 }), ...impact(52, 1.0), it('vig.lance', 52, 14, 1.25, 0, { pal: 'icon' })],
  },
  point_defense: {
    age: 'future',
    items: [it('fx.p.microMissile', 26, 30, 2.0, 40), it('fx.p.microMissile', 52, 20, 2.0, 50), it('fx.p.microMissile', 72, 34, 2.0, 60), it('fx.p.microMissile', 40, 54, 2.0, 50), ...impact(64, 0.8), light('fx.p.flash', 64, G - 8, 1.0, 0, { tint: 0x3af0b4, tintAmount: 0.6 })],
  },
  stasis_field: {
    age: 'future',
    items: [it('fx.p.hexDome', 50, G - 6, 0.78, 0, { a: 0.85 }), it('fx.p.clock', 50, 54, 1.7), it('fx.p.shard', 30, 40, 1.6, 20), it('fx.p.shard', 72, 36, 1.4, -24)],
  },
  target_painter: {
    age: 'future',
    items: [light('fx.p.groundRing', 54, G - 1, 0.6, 0, { sy: 0.3, a: 0.7, tint: 0xf03aa8, tintAmount: 0.7 }), it('fx.p.drone', 28, 22, 1.4, 6), light('fx.p.beam', 30, 26, 6.0, 55, { sy: 0.35, a: 0.6, tint: 0xf03aa8, tintAmount: 0.6 }), it('fx.p.reticle', 56, 64, 2.1)],
  },
  // ---- Cosmic ----
  comet_run: {
    age: 'cosmic',
    items: [shadow(50, 60, 0.3), it('fx.p.comet', 70, 62, 1.25, 12), ...dust(26, 1.4)],
  },
  ion_cannon: {
    age: 'cosmic',
    items: [light('fx.p.pillar', 50, G, 1.6, 0, { sy: 0.42, a: 0.5, tint: 0x3fe0b0, tintAmount: 0.7 }), light('fx.p.pillar', 50, G, 0.7, 0, { sy: 0.42, a: 0.95 }), ...impact(50, 1.05), it('fx.p.nanite', 34, 50, 1.6), it('fx.p.nanite', 66, 40, 1.4)],
  },
  meteor_drizzle: {
    age: 'cosmic',
    items: [...falling('fx.p.meteor', 22, 24, 1.4, 60, 'fx.p.fireLobe'), ...falling('fx.p.meteor', 50, 16, 1.2, 60, 'fx.p.fireLobe'), ...falling('fx.p.meteor', 76, 30, 1.45, 60, 'fx.p.fireLobe'), ...falling('fx.p.meteor', 40, 52, 1.3, 60, 'fx.p.fireLobe'), ...impact(62, 0.8)],
  },
  pulsar_pulse: {
    age: 'cosmic',
    items: [
      light('fx.p.ring', 50, 48, 4.2, 0, { a: 0.4, tint: 0x3fe0b0, tintAmount: 0.7 }),
      light('fx.p.ring', 50, 48, 3.0, 0, { a: 0.6, tint: 0x3fe0b0, tintAmount: 0.7 }),
      light('fx.p.beam', 50, 48, 4.6, 0, { sy: 0.8, a: 0.7 }),
      light('fx.p.beam', 50, 48, 4.6, 180, { sy: 0.8, a: 0.7 }),
      it('fx.p.voidCore', 50, 48, 1.25, 0, { tint: 0x3fe0b0, tintAmount: 0.35 }),
    ],
  },
  singularity: {
    age: 'cosmic',
    items: [it('fx.p.accretion', 50, 48, 1.3, 0, { sy: 0.55 }), it('fx.p.voidCore', 50, 48, 1.55), it('fx.p.chunk', 20, 66, 1.1, 30, { tint: 0x8c7b68, tintAmount: 0.6 }), it('fx.p.chunk', 82, 62, 1.0, -40, { tint: 0x8c7b68, tintAmount: 0.6 })],
  },
  solar_flare: {
    age: 'cosmic',
    items: [it('fx.p.scorch', 20, G, 2.2), it('fx.p.scorch', 80, G, 2.2), it('fx.p.flareArc', 50, G - 2, 1.28, 0, { tint: 0xe8743a, tintAmount: 0.7 }), it('fx.p.fireLobe', 22, G - 7, 1.2, 0, { tint: 0xf08a3a, tintAmount: 0.5 }), it('fx.p.fireLobe', 78, G - 7, 1.2, 0, { tint: 0xf08a3a, tintAmount: 0.5 }), it('fx.p.ember', 40, 42, 2.4), it('fx.p.ember', 62, 36, 2.0), it('fx.p.ember', 56, 56, 1.6)],
  },
  starfall: {
    age: 'cosmic',
    items: [...falling('proj.star_shard', 30, 26, 1.7, 58), ...falling('proj.star_shard', 70, 36, 1.5, 58), ...impact(50, 1.0), ...falling('proj.star_shard', 44, 62, 1.8, 58)],
  },
  warp_strike: {
    age: 'cosmic',
    items: [shadow(50, 34, 0.3), it('fx.p.portal', 50, 46, 1.35, 90, { sy: 0.9 }), it('vig.pod', 50, 62, 1.6, 0, { pal: 'icon' })],
  },
};

const PX: Readonly<Record<'fx' | 'icon', Palette>> = { fx: FX_ZONES, icon: ICON_ZONES };

/** A power's vignette (`power.<slug>` or the slug), or null when it has none (the medallion stays). */
export function powerVignette(id: string): Vignette | null {
  return POWER_VIGNETTES[id.startsWith('power.') ? id.slice(6) : id] ?? null;
}

/**
 * Draws a power's vignette on a `size` px canvas (the age plate is the caller's). Line and rim weights scale
 * with the card, never with a part's own scale.
 */
export function drawPowerVignette(ctx: Ctx2D, id: string, size: number, inset = 0): void {
  const v = powerVignette(id);
  if (!v) return;
  const k = (size - inset * 2) / 100;
  const linePx = Math.max(1.4, size * 0.021);
  const rimPx = Math.max(1.2, size * 0.026);
  for (const item of v.items) {
    const part = getPart(item.p);
    if (!part) continue;
    const s = item.s ?? 1;
    const a = ((item.r ?? 0) * Math.PI) / 180;
    const cos = Math.cos(a);
    const sin = Math.sin(a);
    const sx = (item.fx ? -1 : 1) * s;
    const sy = s * (item.sy ?? 1);
    // box → canvas, then place: translate, rotate, scale (mirror first)
    const box: Mat = [k, 0, 0, k, inset, inset];
    const place: Mat = [cos * sx, sin * sx, -sin * sy, cos * sy, item.x, item.y];
    paintTroopPart(ctx, part, {
      palette: PX[item.pal ?? 'fx'],
      m: matMul(box, place),
      linePx,
      rimPx,
      ...(item.a !== undefined ? { alpha: item.a } : {}),
      ...(item.flat ? { flat: true } : {}),
      ...(item.outline ? { forceLine: true } : {}),
      ...(item.tint !== undefined ? { tint: { color: item.tint, amount: item.tintAmount ?? 0.5 } } : {}),
    });
  }
}
