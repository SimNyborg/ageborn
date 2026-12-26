/**
 * Signature tells (DESIGN A18.17, queue items 51 and 52, drop 1; track SIG-VIEW, `docs/signatures/view-1.md`): what a
 * troop's signature looks like on the lane, and the glyphs of the formations, the unit states and the keyword chips.
 * The event mapper (`src/render/eventMapper.ts`, the `sig.*` rules of `feel.config.json`) and the battle view's
 * signature overlay (`src/render/signatureFeel.ts`) trigger them from the sim's events and read-only state; nothing
 * here decides when or where anything happens (B5: the sim owns all timing).
 *
 * Effects (ids fixed by `docs/signatures/PLAN.md` section 6 and A18.17.10):
 * - `fx.momentum_trail` `{ dir, size, durationMs }` at a charging troop's feet: dust kicked up behind it (it stays where
 *   it was kicked) and speed lines streaming off its back. The view re-emits it while the troop charges.
 * - `fx.charge_hit` `{ dir, size }` at the charge hit's contact point: an impact star, burst lines, rings, dust and
 *   pebbles thrown along the blow.
 * - `fx.cover_glance` `{ dir, mat, shot }` on the shield that stopped a shot: a bright tick, a flash on the shield face
 *   and the shot flipping off back toward the shooter (a stone bounces). `dir` is the shot's world direction.
 * - `fx.cover_arc` `{ dir, length, side }` over the troops a shield covers, only when it stops a shot: a faint team
 *   arc sweeping from the shield top back over `length` lu. `dir` is the covering troop's facing.
 * - `fx.hardened_clink` `{ dir, mat, tier }` at the contact point: a dull grey star and ring as big as the impact
 *   they replace, a few slow sparks or a tuft of hide: a small hit Hardened cut (the contact spark of light and medium
 *   hits; F1: as big as an impact, so it reads in a melee).
 * - `fx.shatter` `{ dir, mat, pop, size }` at the contact point: a crack star, shield shards along the blow, two or three
 *   big dark chunks of the shield's own material (plank or plate) thrown up over the pile, and with `pop: 1` a shield
 *   bubble bursting into pale shards.
 * - `fx.aim_line` `{ side, durationMs }` on an aimed shot's target: brackets closing in over the aim. The line from the
 *   weapon to the target is drawn by the battle view (A18.17.10).
 * - `fx.shove_dust` `{ dir, size, distance }` at the shoved troop's feet: dust skating along the push and two furrows
 *   growing along the slide.
 * - `fx.war_cry_ring` `{ variant, radius, heightLu, side }` at the crier's feet: a shout at its head, a ground ring out
 *   to the radius, and motes by variant (shield pips, speed chevrons, damage sparks).
 * - `fx.raider_trail` `{ dir, durationMs }` on a raider ducking past a shooter: speed streaks and a few dust kicks.
 * - `fx.plunder_coins` at the enemy base where a plundering hit lands: coins leaping out with a glint.
 * - `fx.formation_band` `{ side, durationMs, out }` under a formation: a faint team band 100 lu long that the view
 *   stretches over the members (`root.scale.x`).
 * - `fx.cover_zone` `{ side, out }` (F1) on the ground behind a shield while a friendly shooter stands in its reach: a
 *   faint team zone 100 lu long from the shield back, which the view stretches over the reach (`root.scale.x`).
 * - `fx.swing_fizzle` `{ dir }` (F1) at the head of a troop whose swing a shove spoiled: the swing's arc in front of its
 *   face cracking into shards that fall away, with a puff.
 * - `fx.stagger_daze` (F1) at a staggered troop's head: three daze stars bursting up over its HP bar and fading.
 * - `fx.shield_glance` `{ dir, shot, stick }`: the Legion's glance, bronze, louder in shape than a lone shield's.
 * - `fx.tortoise_lock` `{ dir, delayMs }` at a legionary's feet: the slam's dust and the clack along the shield tops.
 * - `fx.formation_glyph` `{ kind, side, out }` and `fx.state_icon` `{ kind, side, out }`: the formation's glyph over its
 *   front member and a unit's state pip (charging, aiming, raid), white on a team disc like the role glyphs, popping in;
 *   `out: 1` plays the exit. The view keeps them at a constant screen size.
 *
 * Icons (manifest ids, `SIGNATURE_ICON_PUPPETS`): `icon.formation.<glyph>`, `icon.state.charging`,
 * `icon.state.aiming`, `icon.raid` (white on a team disc, as `icon.role.*`) and the keyword glyphs `icon.kw.<family>`
 * for the UI's chips (cream with gold accents, in the class-icon style; SVG data in `core/keywordGlyphs.ts`).
 *
 * Every effect reads `lite: 1` (Graphics Lite: the tell as sprites, about half the pieces, no loose particles where the
 * sprites already tell it) and `reduce: 1` (Reduce motion: no trails, no spin, less travel; poses, glyphs and icons
 * stay), which the battle view passes. Options are numbers; the codes below are mirrored in
 * `src/render/signatureFeel.ts` (render may not import visuals). Randomness is the view's seeded RNG, never
 * `Math.random`. Colours follow A11: pale warm whites and dusts, the ages' muted materials, the team colour only on
 * team-tinted pieces; nothing glows unless it is the event itself (ai-tells ART-8).
 */
import { Graphics, type Sprite } from 'pixi.js';
import { arcBand, blob, circle, ellipse, join, limb, poly, rect, reversePath, rrect, star, transformPath, matCompose } from '../svg';
import { part } from '../parts/registry';
import type { PuppetDef } from '../types';
import type { FxKit } from './powerRecipes';
import { SPARK_TIER_SCALE } from './combat';
import type { CustomFx, CustomFxContext, FxRecipe, ParticleSpec, SpriteSpec } from './recipes';
import { FX_ZONES } from './sprites';

// ---------------------------------------------------------------------------------------------
// Option codes (numbers; the index is the code). Mirrored in src/render/signatureFeel.ts.

/** `size`: the troop's body class (small, medium, large). */
export const SIG_SIZES = ['s', 'm', 'l'] as const;
/** `mat`: what the shield or hide is made of (a glance's tick, a clink's tuft, a shatter's shards). */
export const SIG_MATS = ['hide', 'wood', 'bronze', 'metal', 'stone'] as const;
/** `shot`: what flips off a shield that stops it. */
export const SIG_SHOTS = ['arrow', 'javelin', 'stone', 'other'] as const;
/** `variant` of `fx.war_cry_ring`: the boon it gives (A18.17.3). */
export const SIG_WAR_CRIES = ['shield', 'speed', 'damage'] as const;
/** `kind` of `fx.formation_glyph` (A18.17.5: shield, spears, musket, arrowhead, paw; the Square and the shell). */
export const SIG_FORMATION_GLYPHS = ['shield', 'spears', 'musket', 'arrowhead', 'paw', 'square', 'shell'] as const;
/**
 * `kind` of `fx.state_icon` (A18.17.1: one state icon per unit; the raid glyph on a raider's HP pip). Drop 2 adds the
 * burning, burrowed (Tunnel) and raging (Rampage) states.
 */
export const SIG_STATE_ICONS = ['charging', 'aiming', 'raid', 'burning', 'burrowed', 'raging'] as const;

export type SigFormationGlyph = (typeof SIG_FORMATION_GLYPHS)[number];
export type SigStateIcon = (typeof SIG_STATE_ICONS)[number];

type Opts = Readonly<Record<string, number>>;

/** An option read as a code in [0, n). */
function code(o: Opts, key: string, n: number): number {
  const v = Math.round(o[key] ?? 0);
  return Number.isFinite(v) ? Math.max(0, Math.min(n - 1, v)) : 0;
}

const flag = (o: Opts, key: string): boolean => (o[key] ?? 0) > 0;
const dirOf = (o: Opts): 1 | -1 => ((o['dir'] ?? 1) < 0 ? -1 : 1);

/** A custom player that has nothing left to draw itself (its nested recipe plays as the view's sub-effect). */
const NOTHING: CustomFx = { update: () => {}, done: true, destroy: () => {} };

/** Body scale by `size` (the effects are authored for infantry, about 68 lu tall). */
const SIZE_K: readonly number[] = [0.85, 1.12, 1.45];
/** Body height (lu) by `size`, where speed lines and streaks sit. */
const SIZE_H: readonly number[] = [62, 96, 150];

// Tints (A11 colour rule: pale, or desaturated under 40% where they sit in the team bands).
const CREAM = 0xfff6e6;
const WHITE = 0xffffff;
const DUST = 0xe6dac2;
const EARTH = 0x8a7e70;
const STEEL = 0xe4e9ec;
const MINT_PALE = 0xd6f4e6;
const GOLD_PALE = 0xf6eacc;
/** Shield and hide shards by `mat` (hide, wood, bronze, metal, stone). */
const MAT_TINT: readonly number[] = [0xcabba0, 0xb39c7e, 0xb8a27c, 0xbcc0c4, 0x9a9288];
/**
 * ART S3-4: the big shatter chunks by `mat`, darker than the shards and the white impact so the break reads as the
 * shield's material: hide, wood, bronze, metal, stone (each under the colour rule's saturation cap).
 */
const CHUNK_TINT: readonly number[] = [0x8c7c66, 0x7d6650, 0x8f7d5e, 0x868d94, 0x7f786e];
/** The chunk's shape by `mat`: a plank for hide and wood, a bent plate for bronze, metal and stone. */
const CHUNK_PART: readonly string[] = ['fx.sig.p.chunkPlank', 'fx.sig.p.chunkPlank', 'fx.sig.p.chunkPlate', 'fx.sig.p.chunkPlate', 'fx.sig.p.chunkPlate'];
/**
 * The chunks' throws (deg; 0 along the blow, -90 up): one back over the striker, one straight up, one on along the
 * blow. The contact point sits low on the bodies, so they leave it fast and high (about 100 lu up, against the sky at
 * phone size) to clear the heads of a three-body pile instead of drowning in it, then drop back. Lite keeps the first
 * two.
 */
const CHUNK_THROWS: readonly (readonly [number, number])[] = [
  [-114, -104],
  [-95, -85],
  [-76, -66],
];

// ---------------------------------------------------------------------------------------------
// Parts (effect pieces; white unless noted, tinted per use)

/** Impact burst lines: eight tapered spikes around a clear centre (a comic "impact" at the charge hit). */
part('fx.sig.p.burst', [
  {
    d: join(
      ...Array.from({ length: 8 }, (_, i) => {
        const a = ((i * 45 + 22.5) * Math.PI) / 180;
        const w = ((i % 2 === 0 ? 1.5 : 1.1) * Math.PI) / 180;
        const r0 = 5.2;
        const r1 = i % 2 === 0 ? 11.5 : 9.4;
        const p = (r: number, aa: number): [number, number] => [Math.cos(aa) * r, Math.sin(aa) * r];
        const [x0, y0] = p(r0, a - w * 6);
        const [x1, y1] = p(r1, a);
        const [x2, y2] = p(r0, a + w * 6);
        return poly([x0, y0, x1, y1, x2, y2]);
      }),
    ),
    zone: 'white',
    line: 0,
    shade: false,
    light: false,
  },
]);

/** A jagged crack star (a shield giving way). */
part('fx.sig.p.crack', [
  {
    d: join(
      poly([0, -0.9, 3.4, -2.4, 4.6, -5.6, 5.3, -5.4, 4.4, -1.6, 9.4, -2.2, 9.6, -1.4, 3.6, 0.6]),
      poly([0.4, 0.4, 2.2, 4.4, 1.0, 8.6, 1.8, 8.8, 3.4, 4.2, 1.6, 0.2]),
      poly([-0.4, 0.6, -4.0, 2.6, -8.8, 2.0, -8.8, 2.9, -3.6, 3.6, -0.2, 1.6]),
      poly([-0.6, -0.6, -2.6, -4.6, -1.8, -8.6, -2.7, -8.8, -3.8, -4.4, -1.4, -0.2]),
    ),
    zone: 'white',
    line: 0,
    shade: false,
    light: false,
  },
]);

/** A shield or hide shard: a bent plate with a lit edge (tinted by material). */
part('fx.sig.p.shard', [
  { d: poly([-3.4, -2.2, 3.2, -1.6, 2.0, 2.6, -2.6, 1.8]), zone: 'white', line: 0.9 },
  { d: poly([-3.0, -1.8, 2.8, -1.3, 2.5, -0.5, -2.8, -0.9]), zone: 'white', line: 0, shade: false, light: false, alpha: 0.55 },
]);

/**
 * ART S3-4 (R3 round 2): a big chunk of a broken shield, about 17 lu long (drawn at 1.4x), so the break reads at phone
 * size in a pile of bodies, apart from the white impact star in size and colour. A splintered plank (hide and wood
 * shields) with two grain lines; a bent plate (bronze, metal, stone) with its rim and a rivet. White and greys, tinted
 * by material (`CHUNK_TINT`), with an ink outline.
 */
part('fx.sig.p.chunkPlank', [
  { d: poly([-8.2, -2.4, -3.0, -3.1, 1.5, -2.7, 5.2, -3.3, 8.6, -1.5, 6.7, -0.4, 8.8, 0.9, 5.9, 1.6, 7.1, 2.9, 2.0, 2.9, -2.6, 3.3, -8.0, 2.5, -6.6, 0.6, -8.8, -0.6]), zone: 'white', line: 1.5 },
  { d: join(rrect(-6.2, -1.5, 10.2, 0.6, 0.3), rrect(-4.6, 0.9, 9.0, 0.55, 0.27)), zone: '#8a8a8a', line: 0, shade: false, light: false },
]);
part('fx.sig.p.chunkPlate', [
  { d: poly([-6.6, -4.3, -1.0, -5.8, 4.9, -5.1, 6.8, -1.6, 4.1, 0.6, 5.6, 3.5, 1.0, 5.6, -2.3, 3.1, -5.1, 4.7, -7.0, 0.8]), zone: 'white', line: 1.5 },
  { d: poly([-6.6, -4.3, -1.0, -5.8, 4.9, -5.1, 5.6, -3.4, -0.8, -3.9, -6.0, -2.6]), zone: '#9a9a9a', line: 0, shade: false, light: false },
  { d: circle(2.6, -4.5, 0.75), zone: '#6a6a6a', line: 0, shade: false, light: false },
]);

/** The lit crescent of a shield face taking a hit (faces +x). */
part('fx.sig.p.shieldFace', [{ d: arcBand(0, 0, 6.2, 8.6, -72, 72), zone: 'white', line: 0, shade: false, light: false }]);

/** Two furrows a sliding troop's feet leave (10 lu long from the origin along +x). */
part('fx.sig.p.skid', [{ d: join(rrect(0, -1.7, 10, 1.1, 0.55), rrect(0, 0.7, 10, 1.1, 0.55)), zone: 'white', line: 0, shade: false, light: false }]);

/** A soft flat band on the ground, 100 lu long (the formation band; tinted with the team colour). */
part('fx.sig.p.band', [
  { d: ellipse(0, 0, 50, 7.4), zone: 'white', line: 0, alpha: 0.3, shade: false, light: false },
  { d: ellipse(0, 0, 47, 5.6), zone: 'white', line: 0, alpha: 0.28, shade: false, light: false },
  { d: ellipse(0, 0, 43, 3.6), zone: 'white', line: 0, alpha: 0.22, shade: false, light: false },
]);
/** The band's rim: a thin ellipse ring. */
part('fx.sig.p.bandRim', [{ d: join(ellipse(0, 0, 50, 7.4), reversePath(ellipse(0, 0, 49, 6.5))), zone: 'white', line: 0, shade: false, light: false }]);

/**
 * F1: a Cover zone on the ground (tinted with the team colour), from the shield at x 0 back to x -100, 20 lu deep (the
 * depth rows the covered troops stand in): six stacked slices, so it is strongest at the shield (about 55%) and fades
 * toward the back of its reach.
 */
part(
  'fx.sig.p.zone',
  [100, 83, 67, 50, 33, 17].map((len) => ({ d: rrect(-len, -10, len, 20, 10), zone: 'white', line: 0, alpha: 0.125, shade: false as const, light: false as const })),
);
/** The zone's rim (a thin outline of its whole reach) and its front edge (the shield's line on the ground). */
part('fx.sig.p.zoneRim', [{ d: join(rrect(-100, -10, 100, 20, 10), reversePath(rrect(-98.8, -8.8, 97.6, 17.6, 8.8))), zone: 'white', line: 0, shade: false, light: false }]);
part('fx.sig.p.zoneEdge', [{ d: rrect(-2, -10.6, 4, 21.2, 2), zone: 'white', line: 0, shade: false, light: false }]);

/**
 * F1: one shard of a spoiled swing's arc, a 30 degree slice of a ring of radius 16 (3.6 lu thick, its middle on the origin
 * and the ring's centre 16 lu behind it on -x, so a shard tumbles about itself), cream on an ink rim like the glyphs: it
 * reads over a hit flash and against a pale sky (three of them make about 25 px of arc at phone scale).
 */
const ARC_SHARD_R = 16;
const ARC_SHARD = arcBand(-ARC_SHARD_R, 0, 14.2, 17.8, -15, 15);
part('fx.sig.p.arcSeg', [
  { d: ARC_SHARD, zone: 'pitch', line: 2, shade: false, light: false },
  { d: ARC_SHARD, zone: '#F4EFE6', line: 0, shade: false, light: false },
]);

/**
 * F1: a daze star, the stun's pale five-point star (`fx.p.star`) a little bigger, on an ink rim with a glint, so three of
 * them read over the HP bar against a pale sky at phone scale (about 12 px each).
 */
const DAZE_STAR = star(0, 0, 5, 2.9, 6.4);
part('fx.sig.p.dazeStar', [
  { d: DAZE_STAR, zone: 'pitch', line: 2.2, shade: false, light: false },
  { d: DAZE_STAR, zone: '#FFEBA8', line: 0, shade: false, light: false },
  { d: circle(-1.2, -1.5, 1), zone: 'white', line: 0, shade: false, light: false },
]);

/** One corner bracket of an aim reticle (its corner at the origin, arms along +x and +y). */
part('fx.sig.p.bracket', [{ d: poly([0, 0, 4.6, 0, 4.6, 1.3, 1.3, 1.3, 1.3, 4.6, 0, 4.6]), zone: 'white', line: 0.7, shade: false, light: false }]);

/** A shout: one sound-wave arc (faces +x). */
part('fx.sig.p.shout', [{ d: arcBand(0, 0, 8, 9.6, -52, 52), zone: 'white', line: 0, shade: false, light: false }]);

/** A small heater shield (the War Cry's shield motes). */
part('fx.sig.p.shieldPip', [
  { d: blob([-3.6, -3.4, 0, -4.3, 3.6, -3.4, 3.2, 1.0, 0, 4.2, -3.2, 1.0], 0.7), zone: 'white', line: 0.9 },
  { d: rect(-0.45, -3.2, 0.9, 6.6), zone: '#B8B0A0', line: 0, shade: false, light: false },
]);

/**
 * A Hardened clink's star (F1): the impact star's own shape and size (`fx.p.flash`: seven points, radius 10), in a cool
 * steel grey on an ink rim: it reads over the hide's grey flash and against the sky, and as dull next to the warm white
 * star of a blow that gets through.
 */
const CLINK_STAR = star(0, 0, 7, 4, 10, 0);
part('fx.sig.p.clinkStar', [
  { d: CLINK_STAR, zone: 'pitch', line: 2.4, shade: false, light: false },
  { d: CLINK_STAR, zone: '#C9CED4', line: 0, shade: false, light: false },
  { d: circle(0, 0, 4.2), zone: '#EEF0F2', line: 0, shade: false, light: false },
]);

/** The disc under a glyph or state icon (white, tinted with the team colour; its outline darkens with the tint). */
part('fx.sig.p.plate', [{ d: circle(0, 0, 8.6), zone: 'white', line: 1.6, shade: false, light: false }]);

// ---------------------------------------------------------------------------------------------
// Glyphs: one shape set for the lane (white on the plate) and the manifest icons (white on a team disc)

interface GlyphLayer {
  d: string;
  /** White by default; a dark detail where a white shape needs an inner line. */
  zone?: 'white' | 'dark';
  /** An outline separating overlapping white shapes (grey: white darkened, A11). */
  line?: number;
}

/** Points of a heater shield, scaled by k around (cx, cy). */
function heater(cx: number, cy: number, k: number): string {
  const pts = [-5, -5, 0, -6.2, 5, -5, 4.6, 1.4, 0, 6, -4.6, 1.4];
  return blob(
    pts.map((v, i) => (i % 2 === 0 ? cx + v * k : cy + v * k)),
    0.7,
  );
}

/** A thick chevron pointing +x with its tip at (x, 0). */
function chevron(x: number, h = 5.6, arm = 2.8): string {
  return poly([x - 4.6, -h, x, 0, x - 4.6, h, x - 4.6 - arm, h, x - arm, 0, x - 4.6 - arm, -h]);
}

/** A leaf spearhead at (x, y) pointing along `deg` (y down). */
function spearhead(x: number, y: number, deg: number, k = 1): string {
  return transformPath(poly([0, -1.25 * k, 3.4 * k, 0, 0, 1.25 * k, -0.8 * k, 0]), matCompose(x, y, deg));
}

/** The formation glyphs (A18.17.5: "the glyph (shield, spears, musket, arrowhead, paw) over the front member"). */
export const FORMATION_GLYPH_LAYERS: Readonly<Record<SigFormationGlyph, readonly GlyphLayer[]>> = {
  // Shield Wall: two overlapping heater shields, the front one outlined so the overlap reads
  shield: [{ d: heater(-2.3, -0.9, 0.74) }, { d: heater(2.3, 0.9, 0.74), line: 0.9 }, { d: rrect(1.85, -2.9, 0.9, 6.6, 0.4), zone: 'dark' }],
  // Phalanx: two spears set over a round shield
  spears: [
    { d: circle(-1.9, 2.1, 4.1), line: 0.9 },
    { d: circle(-1.9, 2.1, 1.1), zone: 'dark' },
    { d: join(limb(-6.6, 4.2, 0.6, 4.4, -4.8, 0.6), spearhead(4.4, -4.8, -42)), line: 0.6 },
    { d: join(limb(-3.6, 6.6, 0.6, 6.8, -1.9, 0.6), spearhead(6.8, -1.9, -42)), line: 0.6 },
  ],
  // Firing Line: a musket aimed forward with a powder flash, a second one behind it
  musket: [
    { d: join(limb(-6.4, 2.6, 0.75, 5.0, -3.4, 0.6), poly([-7.4, 1.4, -3.6, 1.0, -4.6, 4.8, -7.8, 4.4])), line: 0.6 },
    { d: join(limb(-5.4, 6.2, 0.75, 6.0, 0.2, 0.6), poly([-6.4, 5.0, -2.6, 4.6, -3.6, 8.2, -6.8, 7.8])), line: 0.6 },
    { d: star(7.0, -4.2, 4, 0.9, 2.6, 0) },
  ],
  // Wedge: an arrowhead pointing at the enemy, notched
  arrowhead: [{ d: poly([-6.2, -6.4, 6.6, 0, -6.2, 6.4, -2.4, 0]) }, { d: poly([-4.6, -3.8, 1.8, 0, -4.6, 3.8, -2.9, 0]), zone: 'dark' }],
  // Pack: a paw print
  paw: [
    { d: blob([-3.6, 1.4, 0, -0.4, 3.6, 1.4, 2.8, 4.8, 0, 5.6, -2.8, 4.8], 0.9) },
    { d: join(ellipse(-4.9, -2.0, 1.55, 2.1), ellipse(-1.7, -4.7, 1.55, 2.1), ellipse(1.7, -4.7, 1.55, 2.1), ellipse(4.9, -2.0, 1.55, 2.1)) },
  ],
  // Square: a square of four bayonets levelled outward
  square: [
    { d: join(rect(-4.4, -4.4, 8.8, 1.7), rect(-4.4, 2.7, 8.8, 1.7), rect(-4.4, -4.4, 1.7, 8.8), rect(2.7, -4.4, 1.7, 8.8)) },
    { d: join(poly([-0.9, -4.4, 0, -7.6, 0.9, -4.4]), poly([-0.9, 4.4, 0, 7.6, 0.9, 4.4]), poly([-4.4, -0.9, -7.6, 0, -4.4, 0.9]), poly([4.4, -0.9, 7.6, 0, 4.4, 0.9])) },
  ],
  // Testudo: a shell of tiled shields, two rows arched like a roof
  shell: [
    { d: rrect(-6.8, 0.4, 4.3, 5.0, 0.8), line: 0.7 },
    { d: rrect(-2.15, 0.9, 4.3, 5.0, 0.8), line: 0.7 },
    { d: rrect(2.5, 0.4, 4.3, 5.0, 0.8), line: 0.7 },
    { d: rrect(-4.6, -4.4, 4.4, 4.6, 0.9), line: 0.7 },
    { d: rrect(0.2, -4.4, 4.4, 4.6, 0.9), line: 0.7 },
  ],
};

/** The state icons (A18.17.1: the charging and aiming icons; the raid glyph on a raider's HP pip). */
export const STATE_ICON_LAYERS: Readonly<Record<SigStateIcon, readonly GlyphLayer[]>> = {
  // Charging: a double chevron running at the enemy
  charging: [{ d: join(chevron(0.6), chevron(5.8)) }],
  // Aiming: a crosshair
  aiming: [
    { d: arcBand(0, 0, 3.7, 5.3, 0, 360) },
    { d: join(rect(-0.75, -7.4, 1.5, 3.2), rect(-0.75, 4.2, 1.5, 3.2), rect(-7.4, -0.75, 3.2, 1.5), rect(4.2, -0.75, 3.2, 1.5), circle(0, 0, 1.15)) },
  ],
  // Raid: a dash arrow hopping over a shooter's post
  raid: [
    { d: join(rrect(-1.1, 1.8, 2.2, 5.2, 0.9), circle(0, 0.6, 1.6)), line: 0.6 },
    { d: join(arcBand(0, 2.6, 5.0, 6.7, 196, 330), poly([4.0, -0.4, 8.4, -1.4, 6.6, 3.2])) },
  ],
  // Burning (drop 2): a flame with its inner tongue cut out
  burning: [
    { d: blob([0.8, -7.8, 2.5, -4.8, 3.3, -3, 4.9, -5, 5.5, -1.2, 4.7, 2.7, 2.4, 5.5, -2.2, 5.5, -4.7, 2.9, -5.3, -0.6, -4.3, -3.8, -3.1, -1.6, -1.5, -4.6], 0.9) },
    { d: blob([0.4, -1.9, 1.7, 0.5, 2.1, 2.9, 0.7, 4.3, -1.2, 4.3, -2.1, 2.7, -1.5, 0.5], 0.9), zone: 'dark' },
  ],
  // Burrowed (drop 2, Tunnel): an arrow going down into a mound
  burrowed: [
    { d: blob([-7.2, 6, -4.6, 2.4, -1.4, 1.2, 1.4, 1.2, 4.6, 2.4, 7.2, 6], 0.8) },
    { d: poly([-1.15, -7.6, 1.15, -7.6, 1.15, -3.8, 3.4, -3.8, 0, -0.2, -3.4, -3.8, -1.15, -3.8]) },
  ],
  // Raging (drop 2, Rampage): three claw slashes
  raging: [{ d: join(limb(-5.6, -5.4, 0.45, -1.6, 5.6, 1.25), limb(-1.4, -6.2, 0.45, 2.4, 5.2, 1.25), limb(2.8, -6.6, 0.45, 6.0, 3.8, 1.1)) }],
};

function glyphLayer(l: GlyphLayer): { d: string; zone: string; line: number; shade: false; light: false } {
  return { d: l.d, zone: l.zone === 'dark' ? 'dark' : 'white', line: l.line ?? 0, shade: false, light: false };
}

/**
 * F1 (review 9b, colour vision): the white shape gets an ink rim, so it reads at 3:1 or better on any team disc (the
 * enemy's pale orange or yellow disc gave the bare white shape 1.6 to 2.9:1). The rim is the shape's own outline drawn
 * under it in the warm near-black `pitch`, `rimLu` wide (half outside the shape): about 1 px at the size it is drawn.
 */
function inkedGlyph(layers: readonly GlyphLayer[], rimLu: number): { d: string; zone: string; line: number; shade: false; light: false }[] {
  return [...layers.map((l) => ({ d: l.d, zone: 'pitch', line: rimLu, shade: false as const, light: false as const })), ...layers.map(glyphLayer)];
}
/** The ink rim's width (lu) on a formation glyph (drawn at `glyphPx`, 20 px) and on a state pip (`iconPx`, 13 px). */
export const GLYPH_RIM_LU = 2;
export const PIP_RIM_LU = 2.8;

/** The lane parts of a glyph: the white shape on its ink rim (the plate is its own sprite). */
const formationGlyphPart = (g: SigFormationGlyph): string => `fx.sig.p.glyph.${g}`;
const stateIconPart = (s: SigStateIcon): string => `fx.sig.p.state.${s}`;
for (const g of SIG_FORMATION_GLYPHS) part(formationGlyphPart(g), inkedGlyph(FORMATION_GLYPH_LAYERS[g], GLYPH_RIM_LU));
for (const s of SIG_STATE_ICONS) part(stateIconPart(s), inkedGlyph(STATE_ICON_LAYERS[s], PIP_RIM_LU));

// The manifest icons: white on a team disc, like `icon.role.<group>` (parts/shared.ts), with the lane glyph's ink rim
const teamDisc = { d: circle(0, 0, 8.6), zone: 'team', line: 1.6, shade: false as const, light: false as const };
for (const g of SIG_FORMATION_GLYPHS) part(`icon.formation.${g}`, [teamDisc, ...inkedGlyph(FORMATION_GLYPH_LAYERS[g], GLYPH_RIM_LU)]);
part('icon.state.charging', [teamDisc, ...inkedGlyph(STATE_ICON_LAYERS.charging, GLYPH_RIM_LU)]);
part('icon.state.aiming', [teamDisc, ...inkedGlyph(STATE_ICON_LAYERS.aiming, GLYPH_RIM_LU)]);
part('icon.raid', [teamDisc, ...inkedGlyph(STATE_ICON_LAYERS.raid, GLYPH_RIM_LU)]);
part('icon.state.burning', [teamDisc, ...inkedGlyph(STATE_ICON_LAYERS.burning, GLYPH_RIM_LU)]);
part('icon.state.burrowed', [teamDisc, ...inkedGlyph(STATE_ICON_LAYERS.burrowed, GLYPH_RIM_LU)]);
part('icon.state.raging', [teamDisc, ...inkedGlyph(STATE_ICON_LAYERS.raging, GLYPH_RIM_LU)]);

/** The palette the icon puppets bake with (A11 effect zones plus the UI cream and gold). */
const ICON_PALETTE: Record<string, number> = { ...FX_ZONES, bone: 0xede3c8, gold: 0xe6c45c, plate: 0x3a3656, ink: 0x4a3f36 };

function iconPuppet(id: string, heightLu: number): PuppetDef {
  return {
    id,
    kind: 'sprite',
    rig: 'sprite',
    age: null,
    bones: [{ id: 'root', parent: null, x: 0, y: 0 }],
    slots: [{ part: id, bone: 'root', z: 0 }],
    palette: ICON_PALETTE,
    heightLu,
    anchors: { feet: { x: 0, y: 0 }, head: { x: 0, y: -heightLu / 2 }, muzzle: { x: 0, y: 0 }, hitCenter: { x: 0, y: 0 } },
    motion: { family: 'sprite', attack: '', ability: '' },
    impactAt: 0,
  };
}

/** Every signature icon as a one-part sprite visual (the manifest's `icon.*` entries; the gallery and the UI's chips). */
export const SIGNATURE_ICON_PUPPETS: readonly PuppetDef[] = [
  ...SIG_FORMATION_GLYPHS.map((g) => iconPuppet(`icon.formation.${g}`, 18)),
  iconPuppet('icon.state.charging', 18),
  iconPuppet('icon.state.aiming', 18),
  iconPuppet('icon.raid', 18),
  iconPuppet('icon.state.burning', 18),
  iconPuppet('icon.state.burrowed', 18),
  iconPuppet('icon.state.raging', 18),
];

/** The parts the custom players draw themselves (the colour-rule test rasterises them). */
export const SIGNATURE_PARTS: readonly string[] = [
  'fx.sig.p.burst',
  'fx.sig.p.zone',
  'fx.sig.p.zoneRim',
  'fx.sig.p.zoneEdge',
  'fx.sig.p.crack',
  'fx.sig.p.shard',
  'fx.sig.p.chunkPlank',
  'fx.sig.p.chunkPlate',
  'fx.sig.p.shieldFace',
  'fx.sig.p.skid',
  'fx.sig.p.bracket',
  'fx.sig.p.shout',
  'fx.sig.p.shieldPip',
  'fx.sig.p.flame',
  'fx.sig.p.mound',
  'fx.sig.p.cracks',
  'fx.sig.p.flare',
  'fx.sig.p.stamp',
  'fx.sig.p.claws',
  ...SIG_FORMATION_GLYPHS.map(formationGlyphPart),
  ...SIG_STATE_ICONS.map(stateIconPart),
];

// ---------------------------------------------------------------------------------------------
// Motes: sprites a custom player moves itself; `world` ones stay where they were spawned while the effect's root
// follows its unit (dust kicked up behind a runner stays on the ground it was kicked from)

interface Mote {
  s: Sprite;
  x: number;
  y: number;
  vx: number;
  vy: number;
  g: number;
  drag: number;
  age: number;
  life: number;
  s0: number;
  s1: number;
  /** Vertical squash of the scale (flat streaks, ground dust). */
  sy: number;
  a0: number;
  a1: number;
  spin: number;
  rot: number;
  world: boolean;
  /** Fade in over this share of the life (0: start at a0). */
  inShare: number;
}

class Motes {
  private readonly list: Mote[] = [];
  private rootX: number;
  private rootY: number;

  constructor(private readonly ctx: CustomFxContext) {
    const r = ctx.layer.parent;
    this.rootX = r?.x ?? 0;
    this.rootY = r?.y ?? 0;
  }

  get empty(): boolean {
    return this.list.length === 0;
  }

  add(sprite: string, m: Partial<Omit<Mote, 's' | 'age'>> & { life: number }, tint: number = WHITE, add = false): void {
    const s = this.ctx.sprite(sprite);
    s.tint = tint;
    if (add) s.blendMode = 'add';
    this.ctx.layer.addChild(s);
    const mote: Mote = { s, x: 0, y: 0, vx: 0, vy: 0, g: 0, drag: 0, age: 0, s0: 1, s1: 1, sy: 1, a0: 1, a1: 0, spin: 0, rot: 0, world: false, inShare: 0, ...m };
    this.list.push(mote);
    this.place(mote);
  }

  update(dtMs: number): void {
    // world motes stay put while the root follows its unit: undo the root's move (in the layer's scale)
    const r = this.ctx.layer.parent;
    const k = this.ctx.layer.scale.x || 1;
    const rx = r?.x ?? 0;
    const ry = r?.y ?? 0;
    const dx = (rx - this.rootX) / k;
    const dy = (ry - this.rootY) / k;
    this.rootX = rx;
    this.rootY = ry;
    const dt = dtMs / 1000;
    for (let i = this.list.length - 1; i >= 0; i--) {
      const m = this.list[i] as Mote;
      m.age += dtMs;
      if (m.age >= m.life) {
        m.s.destroy();
        this.list.splice(i, 1);
        continue;
      }
      if (m.world) {
        m.x -= dx;
        m.y -= dy;
      }
      if (m.drag) {
        const f = Math.max(0, 1 - m.drag * dt);
        m.vx *= f;
        m.vy *= f;
      }
      m.vy += m.g * dt;
      m.x += m.vx * dt;
      m.y += m.vy * dt;
      m.rot += m.spin * dt;
      this.place(m);
    }
  }

  private place(m: Mote): void {
    const u = m.life > 0 ? Math.min(1, m.age / m.life) : 1;
    const sc = m.s0 + (m.s1 - m.s0) * u;
    m.s.position.set(m.x, m.y);
    m.s.scale.set(sc, sc * m.sy);
    m.s.rotation = m.rot;
    const fadeIn = m.inShare > 0 && u < m.inShare ? u / m.inShare : 1;
    m.s.alpha = Math.max(0, (m.a0 + (m.a1 - m.a0) * u * u) * fadeIn);
  }

  destroy(): void {
    for (const m of this.list) m.s.destroy();
    this.list.length = 0;
  }
}

// ---------------------------------------------------------------------------------------------
// fx.momentum_trail and fx.raider_trail (custom: speed lines on the body, dust left on the ground)

/** A kick every this many ms while the trail runs (Lite: every other one, without dust). */
const TRAIL_KICK_MS = 55;

class TrailFx implements CustomFx {
  private t = 0;
  private acc = 0;
  private n = 0;
  private readonly motes: Motes;
  private readonly dir: 1 | -1;
  private readonly k: number;
  private readonly h: number;
  private readonly lite: boolean;
  private readonly dur: number;
  private readonly off: boolean;

  constructor(
    private readonly ctx: CustomFxContext,
    private readonly raider: boolean,
  ) {
    const o = ctx.o;
    const size = code(o, 'size', SIG_SIZES.length);
    this.dir = dirOf(o);
    this.k = SIZE_K[size] ?? 1;
    this.h = SIZE_H[size] ?? 62;
    this.lite = flag(o, 'lite');
    // Reduce motion drops trails (A18.17.1): the pose and the icon tell it
    this.off = flag(o, 'reduce');
    this.dur = Math.max(0, o['durationMs'] ?? (raider ? 320 : 300));
    this.motes = new Motes(ctx);
    if (!this.off) this.kick();
  }

  get done(): boolean {
    return this.off || (this.t >= this.dur && this.motes.empty);
  }

  update(dtMs: number): void {
    if (this.off) return;
    this.t += dtMs;
    if (this.t < this.dur) {
      this.acc += dtMs;
      while (this.acc >= TRAIL_KICK_MS) {
        this.acc -= TRAIL_KICK_MS;
        this.kick();
      }
    }
    this.motes.update(dtMs);
  }

  private kick(): void {
    const r = this.ctx.rng;
    const d = this.dir;
    const n = this.n++;
    const lite = this.lite;
    // speed lines stream off the back of the body (they ride with it, sliding back as they fade)
    if (!lite || n % 2 === 0) {
      const lanes = this.raider ? [0.32, 0.5, 0.7] : [0.28, 0.46, 0.64, 0.8];
      const lane = lanes[n % lanes.length] ?? 0.5;
      const len = (this.raider ? 2.6 : 3.2) + r.next() * 1.4;
      this.motes.add(
        'fx.p.beam',
        {
          x: -d * (this.h * (this.raider ? 0.22 : 0.34) + r.next() * 8),
          y: -this.h * lane + (r.next() - 0.5) * 4,
          vx: -d * (150 + r.next() * 70),
          life: 150 + r.next() * 80,
          s0: len,
          s1: len * 1.3,
          sy: 0.11 + r.next() * 0.06,
          a0: this.raider ? 0.75 : 0.62,
          a1: 0,
          rot: d < 0 ? Math.PI : 0,
          inShare: 0.15,
        },
        CREAM,
      );
    }
    if (lite) return;
    // dust kicked up from the feet stays where it was kicked
    this.motes.add(
      'fx.p.dust',
      {
        x: -d * (4 + r.next() * 10) * this.k,
        y: -1 - r.next() * 3,
        vx: -d * (12 + r.next() * 26),
        vy: -(10 + r.next() * 22),
        drag: 1.6,
        g: -8,
        life: 360 + r.next() * 180,
        s0: (0.45 + r.next() * 0.2) * this.k,
        s1: (1.15 + r.next() * 0.35) * this.k,
        sy: 0.8,
        a0: 0.72,
        a1: 0,
        spin: (r.next() - 0.5) * 1.2,
        world: true,
        inShare: 0.1,
      },
      DUST,
    );
    // now and then a clod flicks up
    if (!this.raider && n % 3 === 1) {
      this.motes.add(
        'fx.p.clod',
        { x: -d * 3 * this.k, y: -2, vx: -d * (35 + r.next() * 45), vy: -(70 + r.next() * 50), g: 640, life: 360, s0: 0.85 * this.k, s1: 0.7 * this.k, a0: 1, a1: 0.4, spin: (r.next() - 0.5) * 14, world: true },
        WHITE,
      );
    }
  }

  destroy(): void {
    this.motes.destroy();
  }
}

// ---------------------------------------------------------------------------------------------
// fx.charge_hit

export function chargeHitRecipe(k: FxKit, size: number, lite: boolean, reduce: boolean): FxRecipe {
  const s = SIZE_K[size] ?? 1;
  const v = reduce ? 0.6 : 1;
  const sprites: SpriteSpec[] = [
    { sprite: 'fx.p.flash', life: 95, jitter: { r: 22, s: [0.92, 1.08] }, keys: [{ t: 0, sx: 0.5 * s, sy: 0.5 * s, a: 1 }, { t: 0.28, sx: 1.55 * s, sy: 1.55 * s, a: 1 }, { t: 1, sx: 1.75 * s, sy: 1.75 * s, a: 0 }], tint: WHITE },
    { sprite: 'fx.sig.p.burst', life: 210, jitter: { r: 20 }, keys: [{ t: 0, sx: 0.55 * s, sy: 0.55 * s, a: 1 }, { t: 0.35, sx: 1.2 * s, sy: 1.2 * s, a: 0.95 }, { t: 1, sx: 1.55 * s, sy: 1.55 * s, a: 0 }], tint: CREAM },
    k.ring(2.5 * s, 230, CREAM, 0.9),
  ];
  if (!lite) sprites.unshift(k.bloom(1.5 * s, 200, 0xfff0d8, 0.55));
  if (!lite) sprites.push({ ...k.ring(3.4 * s, 300, 0xf4ecdc, 0.42), delay: 45 });
  // dust, sparks and pebbles thrown along the blow; Lite keeps the tell as sprites without particles (A18.17.1)
  const particles: ParticleSpec[] = lite
    ? []
    : [
        { ...k.dust(5, 0.95 * s), angle: [-42, 8], speed: [90 * v, 200 * v], drag: 2.4, gravity: -10, life: [320, 480] },
        { ...k.sparks(4, [160 * s * v, 300 * s * v], 'fx.p.spark', [-75, 12]), gravity: 380 },
      ];
  if (!lite && !reduce) particles.push({ ...k.chunks(3, 'fx.p.rock'), tint: 0x8e867c, scale: [0.6, 0.5], speed: [100, 200], angle: [-78, -14], life: [360, 500] });
  return { id: `fx.charge_hit/${SIG_SIZES[size] ?? 'm'}${lite ? '/lite' : ''}${reduce ? '/reduce' : ''}`, durationMs: 420, sprites, particles };
}

// ---------------------------------------------------------------------------------------------
// fx.cover_glance and fx.shield_glance (the tick and flash as a recipe; the shot flipping off is custom)

/** What flips off the shield by `shot` (arrow, javelin, stone, other) and how big. */
const FLIP_PARTS: readonly (readonly [string, number])[] = [
  ['fx.p.stuckArrow', 0.85],
  ['fx.p.stuckJavelin', 0.7],
  ['proj.rock', 1.0],
  ['fx.p.splinter', 1.0],
];

export function glanceRecipe(k: FxKit, mat: number, lite: boolean, reduce: boolean, legion: boolean): FxRecipe {
  const name = SIG_MATS[mat] ?? 'wood';
  const metal = name === 'bronze' || name === 'metal';
  const s = legion ? 1.12 : 1;
  const v = reduce ? 0.6 : 1;
  const sprites: SpriteSpec[] = [
    // the shield face lights where it took the shot (the flash faces the shooter: the player plays it mirrored)
    { sprite: 'fx.sig.p.shieldFace', life: 210, keys: [{ t: 0, x: -1, sx: 1.05 * s, sy: 1.05 * s, a: 0.95 }, { t: 0.3, x: -1.5, sx: 1.2 * s, sy: 1.2 * s, a: 0.8 }, { t: 1, x: -2, sx: 1.32 * s, sy: 1.32 * s, a: 0 }], tint: WHITE },
    { sprite: 'fx.p.flash', life: 85, jitter: { r: 30 }, keys: [{ t: 0, sx: 0.45 * s, sy: 0.45 * s, a: 1 }, { t: 0.35, sx: 1.2 * s, sy: 1.2 * s, a: 1 }, { t: 1, sx: 1.3 * s, sy: 1.3 * s, a: 0 }], tint: WHITE },
    k.ring((metal ? 1.2 : 1.05) * s, metal ? 160 : 190, metal ? WHITE : 0xf4ecdc, 0.9),
  ];
  const particles: ParticleSpec[] = [];
  if (!lite) {
    // sparks (bronze, steel) or chips (hide, wood) fan back toward the shooter and up (the recipe plays facing the shooter)
    if (metal) particles.push({ ...k.sparks(4, [140 * v, 250 * v], 'fx.p.spark', [-85, -15]), gravity: 460, life: [140, 260] });
    else if (name === 'hide') particles.push({ ...k.dust(2, 0.45), tint: 0xd6ccbc, angle: [-80, -25], speed: [40 * v, 80 * v], life: [220, 360] });
    else {
      // wood chips (the splinter's own pale wood) or stone grit
      const chip = name === 'stone' ? 'fx.p.chunk' : 'fx.p.splinter';
      particles.push({ ...k.chunks(2, chip), speed: [70 * v, 130 * v], angle: [-80, -25], gravity: 820, scale: [0.75, 0.65], life: [260, 400], spin: reduce ? [0, 0] : [-560, 560] });
    }
  }
  return { id: `fx.${legion ? 'shield' : 'cover'}_glance/${name}${lite ? '/lite' : ''}${reduce ? '/reduce' : ''}`, durationMs: 420, sprites, particles };
}

/** The shot that glanced off: it flips back up toward the shooter, spinning, and falls away. */
class FlipFx implements CustomFx {
  private t = 0;
  private readonly s: Sprite;
  private x = 0;
  private y = 0;
  private readonly vx: number;
  private vy: number;
  private readonly spin: number;
  private rot: number;
  done = false;

  constructor(ctx: CustomFxContext, dir: 1 | -1, shot: number, reduce: boolean) {
    const [id, k] = FLIP_PARTS[shot] ?? FLIP_PARTS[0] ?? ['fx.p.stuckArrow', 0.85];
    const r = ctx.rng;
    const v = reduce ? 0.55 : 1;
    this.s = ctx.sprite(id);
    // the shaft trails its buried head along the shot (the part's shaft runs along -x)
    this.s.scale.set(k * dir, k);
    ctx.layer.addChild(this.s);
    // back toward the shooter (against the shot) and up
    this.vx = -dir * (70 + r.next() * 50) * v;
    this.vy = -(150 + r.next() * 60) * v;
    this.spin = reduce ? -dir * 2 : -dir * (8 + r.next() * 6);
    this.rot = -dir * 0.3;
    this.place();
  }

  update(dtMs: number): void {
    if (this.done) return;
    this.t += dtMs;
    const dt = dtMs / 1000;
    this.vy += 720 * dt;
    this.x += this.vx * dt;
    this.y += this.vy * dt;
    this.rot += this.spin * dt;
    this.place();
    if (this.t >= 430) {
      this.s.visible = false;
      this.done = true;
    }
  }

  private place(): void {
    this.s.position.set(this.x, this.y);
    this.s.rotation = this.rot;
    this.s.alpha = this.t < 260 ? 1 : Math.max(0, 1 - (this.t - 260) / 170);
  }

  destroy(): void {
    this.s.destroy();
  }
}

// ---------------------------------------------------------------------------------------------
// fx.cover_arc (custom: a sweep of short segments along a dome from the shield back over the covered troops)

/** The arc's segments (Lite: the core line only, no team glow). */
const ARC_SEGMENTS = 10;

interface ArcSeg {
  core: Sprite;
  glow: Sprite | null;
  /** When the sweep reaches it (ms). */
  at: number;
}

/** Peak alphas of the arc's cream core and its team glow. */
const ARC_CORE_A = 0.78;
const ARC_GLOW_A = 0.36;

class CoverArcFx implements CustomFx {
  private t = 0;
  private readonly segs: ArcSeg[] = [];
  private readonly reduce: boolean;
  done = false;

  constructor(ctx: CustomFxContext) {
    const o = ctx.o;
    const dir = dirOf(o);
    const lite = flag(o, 'lite');
    this.reduce = flag(o, 'reduce');
    const len = Math.max(30, Math.min(140, o['length'] ?? 60)) + 12;
    const team = ctx.teamColor(o['side'] ?? 0);
    // a quadratic dome from the shield's top (0, -18) over the heads to behind the last covered troop
    const p0 = { x: 0, y: -18 };
    const p1 = { x: -dir * len * 0.42, y: -66 };
    const p2 = { x: -dir * len, y: 6 };
    const at = (u: number): { x: number; y: number } => ({
      x: (1 - u) * (1 - u) * p0.x + 2 * (1 - u) * u * p1.x + u * u * p2.x,
      y: (1 - u) * (1 - u) * p0.y + 2 * (1 - u) * u * p1.y + u * u * p2.y,
    });
    for (let i = 0; i < ARC_SEGMENTS; i++) {
      const a = at(i / ARC_SEGMENTS);
      const b = at((i + 0.82) / ARC_SEGMENTS);
      const ang = Math.atan2(b.y - a.y, b.x - a.x);
      const l = Math.hypot(b.x - a.x, b.y - a.y);
      const mk = (w: number, tint: number): Sprite => {
        const s = ctx.sprite('fx.p.beam');
        s.anchor.set(0, 0.5);
        s.position.set(a.x, a.y);
        s.rotation = ang;
        s.scale.set(l / 10, w / 4);
        s.tint = tint;
        s.alpha = 0;
        s.visible = false;
        ctx.layer.addChild(s);
        return s;
      };
      const glow = lite ? null : mk(5.2, team);
      const core = mk(1.5, CREAM);
      this.segs.push({ core, glow, at: this.reduce ? 0 : i * 11 });
    }
    this.update(0);
  }

  update(dtMs: number): void {
    if (this.done) return;
    this.t += dtMs;
    // the sweep runs from the shield back over the troops in about 110 ms, holds, and fades by 380 ms
    const fadeFrom = 150;
    const end = 380;
    const fade = this.t <= fadeFrom ? 1 : Math.max(0, 1 - (this.t - fadeFrom) / (end - fadeFrom));
    for (const s of this.segs) {
      const on = this.t >= s.at && fade > 0;
      const pop = on ? Math.min(1, (this.t - s.at) / 50) : 0;
      s.core.visible = on;
      s.core.alpha = ARC_CORE_A * pop * fade;
      if (s.glow) {
        s.glow.visible = on;
        s.glow.alpha = ARC_GLOW_A * pop * fade;
      }
    }
    if (this.t >= end) this.done = true;
  }

  destroy(): void {
    for (const s of this.segs) {
      s.core.destroy();
      s.glow?.destroy();
    }
  }
}

// ---------------------------------------------------------------------------------------------
// fx.hardened_clink

export function clinkRecipe(k: FxKit, hide: boolean, tier: number, lite: boolean, reduce: boolean): FxRecipe {
  // F1 (review 9: Hardened could not be seen in a melee): the star and the ring of the blunt impact of the same tier
  // (`SPARK_TIER_SCALE`), as big, but a dull steel grey on an ink rim and no bloom: a blow that hit armour, not a body.
  // The star holds a beat longer than the warm one (150 ms against 75), so it reads over the hide's grey flash.
  // Sprites only, so Lite and Reduce motion keep the whole tell (they grow in place); the chips below are extra.
  const s = SPARK_TIER_SCALE[tier] ?? 1;
  const v = reduce ? 0.6 : 1;
  const star = 0.9 * s;
  const sprites: SpriteSpec[] = [
    {
      sprite: 'fx.sig.p.clinkStar',
      life: 150,
      jitter: { r: 25, s: [0.92, 1.08] },
      keys: [
        { t: 0, sx: 0.35 * star, sy: 0.35 * star, a: 1 },
        { t: 0.22, sx: star, sy: star, a: 1 },
        { t: 0.6, sx: 1.06 * star, sy: 1.06 * star, a: 1 },
        { t: 1, sx: 1.12 * star, sy: 1.12 * star, a: 0 },
      ],
    },
    k.ring(1.3 * s, 190, 0xe1e4e8, 0.85),
  ];
  const particles: ParticleSpec[] = [];
  if (!lite) {
    if (hide) {
      particles.push({ ...k.dust(2, 0.5 * s), tint: 0xbdb3a2, angle: [-205, -125], speed: [28 * v, 62 * v], life: [260, 420] });
      particles.push({ ...k.chunks(1, 'fx.p.chunk'), tint: 0x9a9288, scale: [0.45, 0.4], speed: [60 * v, 110 * v], angle: [-200, -140], gravity: 760, life: [260, 380], spin: reduce ? [0, 0] : [-300, 300] });
    } else {
      // a few slow, short sparks bouncing back: a clink, not a clang
      particles.push({ ...k.sparks(3, [70 * v, 135 * v], 'fx.p.spark', [-205, -138]), tint: 0xeeeae2, gravity: 520, life: [130, 230] });
    }
  }
  return { id: `fx.hardened_clink/${hide ? 'hide' : 'metal'}/${tier}${lite ? '/lite' : ''}${reduce ? '/reduce' : ''}`, durationMs: 380, sprites, particles };
}

// ---------------------------------------------------------------------------------------------
// fx.stagger_daze

/**
 * F1 (reviews 9 and 9b: in a melee pile a stagger looked like any hit, and Lite lost its dust): three daze stars, the
 * stun's language in small, burst from a staggered troop's crown into an arc over its HP bar (the `head` anchor sits 6 lu
 * over the crown and the bar fills the 6 lu over that, so the stars settle above it, never behind it), hang for a beat
 * and drift up as they fade (430 ms in all). Sprites only, so Lite keeps all of it; Reduce motion pops them in place,
 * without the burst, the drift or the spin.
 */
export function dazeRecipe(reduce: boolean): FxRecipe {
  const star = (x: number, y: number, delay: number, spin: number): SpriteSpec => ({
    sprite: 'fx.sig.p.dazeStar',
    life: 380,
    delay,
    keys: reduce
      ? [
          { t: 0, x, y, sx: 0.55, sy: 0.55, a: 0 },
          { t: 0.14, x, y, sx: 1.1, sy: 1.1, a: 1 },
          { t: 0.28, x, y, sx: 1, sy: 1, a: 1 },
          { t: 0.7, x, y, sx: 1, sy: 1, a: 1 },
          { t: 1, x, y, sx: 0.9, sy: 0.9, a: 0 },
        ]
      : [
          { t: 0, x: x * 0.1, y: 4, sx: 0.45, sy: 0.45, a: 1, r: 0 },
          { t: 0.2, x: x * 1.08, y: y - 1.5, sx: 1.15, sy: 1.15, a: 1, r: spin * 0.35 },
          { t: 0.32, x, y, sx: 1, sy: 1, a: 1, r: spin * 0.5 },
          { t: 0.7, x: x * 1.04, y: y - 2.5, sx: 1, sy: 1, a: 1, r: spin * 0.8 },
          { t: 1, x: x * 1.08, y: y - 4.5, sx: 0.85, sy: 0.85, a: 0, r: spin },
        ],
  });
  return { id: `fx.stagger_daze${reduce ? '/reduce' : ''}`, durationMs: 430, sprites: [star(-12, -14, 0, -40), star(0, -19.5, 25, 30), star(12, -14, 50, 50)] };
}

// ---------------------------------------------------------------------------------------------
// fx.swing_fizzle

/**
 * F1 (review 9: "a small 'spoiled' fizzle, the attacker's weapon trail breaking off"): in front of a staggered troop's
 * face (the `head` anchor, facing its foe with `dir`), the arc its spoiled swing would have drawn flashes in whole 35 ms
 * after the blow (once the hit's own flash has peaked), holds for a beat, then cracks into three shards that tumble and
 * fall away as they fade, with a grey puff where it broke (and three grey sputters, in High only). The arc wraps the
 * face below the HP bar, so the bar never hides it. The shards and the puff are sprites, so Lite keeps the whole tell;
 * Reduce motion keeps the shards where they broke (they only fade).
 */
export function fizzleRecipe(lite: boolean, reduce: boolean): FxRecipe {
  const m = reduce ? 0 : 1;
  // the arc's centre: 12 lu under the crown (the anchor is 6 lu over it), on the troop's axis
  const cy = 18;
  const at = (deg: number, r: number): [number, number] => [r * Math.cos((deg * Math.PI) / 180), cy + r * Math.sin((deg * Math.PI) / 180)];
  const shard = (deg: number, fall: number, turn: number): SpriteSpec => {
    const [x, y] = at(deg, ARC_SHARD_R);
    const [ux, uy] = at(deg, 1);
    const out = (d: number, f: number): { x: number; y: number } => ({ x: x + ux * d * m, y: y + (uy - cy) * d * m + f * m });
    return {
      sprite: 'fx.sig.p.arcSeg',
      life: 300,
      delay: 35,
      keys: [
        { t: 0, x, y, r: deg, sx: 0.9, sy: 0.9, a: 0 },
        { t: 0.1, x, y, r: deg, sx: 1, sy: 1, a: 1 },
        { t: 0.26, x, y, r: deg, sx: 1, sy: 1, a: 1 },
        { t: 0.5, ...out(2.5, fall * 0.3), r: deg + turn * 0.4 * m, sx: 1, sy: 1, a: 0.9 },
        { t: 1, ...out(5, fall), r: deg + turn * m, sx: 0.95, sy: 0.95, a: 0 },
      ],
    };
  };
  const [bx, by] = at(-37.5, ARC_SHARD_R);
  const sprites: SpriteSpec[] = [
    shard(-55, 9, -30),
    shard(-20, 12, 20),
    shard(15, 10, 35),
    { sprite: 'fx.p.dust', life: 230, delay: 100, keys: [{ t: 0, x: bx, y: by, sx: 0.25, sy: 0.25, a: 0.75 }, { t: 1, x: bx + 1.5 * m, y: by - 3 * m, sx: reduce ? 0.55 : 0.75, sy: reduce ? 0.55 : 0.75, a: 0 }], tint: 0xd6d2cc },
  ];
  if (!lite && !reduce) {
    for (const [deg, delay] of [[-70, 100], [-35, 110], [5, 105]] as const) {
      const [ux, uy] = at(deg, 1);
      const dx = ux;
      const dy = uy - cy;
      sprites.push({
        sprite: 'fx.p.spark',
        life: 180,
        delay,
        keys: [
          { t: 0, x: bx, y: by, r: deg, sx: 0.8, sy: 0.8, a: 1 },
          { t: 0.5, x: bx + dx * 7, y: by + dy * 7 + 1, r: deg + 20, sx: 0.7, sy: 0.7, a: 1 },
          { t: 1, x: bx + dx * 10, y: by + dy * 10 + 5, r: deg + 45, sx: 0.5, sy: 0.5, a: 0 },
        ],
        tint: 0xc9c5bf,
      });
    }
  }
  return { id: `fx.swing_fizzle${lite ? '/lite' : ''}${reduce ? '/reduce' : ''}`, durationMs: 340, sprites };
}

// ---------------------------------------------------------------------------------------------
// fx.shatter

export function shatterRecipe(k: FxKit, mat: number, pop: boolean, size: number, lite: boolean, reduce: boolean): FxRecipe {
  const s = SIZE_K[size] ?? 1;
  const v = reduce ? 0.6 : 1;
  const n = (base: number): number => Math.max(1, Math.round(base * (lite ? 0.5 : 1)));
  const tint = MAT_TINT[mat] ?? 0xb39c7e;
  const sprites: SpriteSpec[] = [
    { sprite: 'fx.p.flash', life: 70, jitter: { r: 30 }, keys: [{ t: 0, sx: 0.45 * s, sy: 0.45 * s, a: 1 }, { t: 0.35, sx: 1.2 * s, sy: 1.2 * s, a: 1 }, { t: 1, sx: 1.3 * s, sy: 1.3 * s, a: 0 }], tint: WHITE },
    { sprite: 'fx.sig.p.crack', life: 170, jitter: { r: 40 }, keys: [{ t: 0, sx: 0.6 * s, sy: 0.6 * s, a: 1 }, { t: 0.3, sx: 1.15 * s, sy: 1.15 * s, a: 1 }, { t: 1, sx: 1.25 * s, sy: 1.25 * s, a: 0 }], tint: 0xf8f2e6 },
    k.ring(1.6 * s, 200, CREAM, 0.8),
  ];
  if (pop) sprites.push({ sprite: 'fx.p.bubble', life: 160, keys: [{ t: 0, sx: 1.5 * s, sy: 1.5 * s, a: 0.95 }, { t: 1, sx: 2.4 * s, sy: 2.4 * s, a: 0 }], tint: 0xe6f6fa });
  const particles: ParticleSpec[] = [
    // the shield's shards fly along the blow, spinning, and fall
    { sprite: 'fx.sig.p.shard', count: n(6), life: [420, 680], speed: [120 * s * v, 240 * s * v], angle: [-82, 12], spread: 3, gravity: 760, scale: [1.15 * s, 0.95 * s], alpha: [1, 0.25], spin: reduce ? [-90, 90] : [-760, 760], tint },
    { ...k.dust(n(2), 0.7 * s), angle: [-150, -30], speed: [30 * v, 80 * v] },
  ];
  // ART S3-4: two or three big dark chunks of the shield itself, thrown high over the pile and tumbling down. They are
  // the victim's shield, so their size and throw do not follow the striker's body class (`s`)
  const chunk = CHUNK_PART[mat] ?? 'fx.sig.p.chunkPlank';
  const chunkTint = CHUNK_TINT[mat] ?? 0x7d6650;
  for (const angle of CHUNK_THROWS.slice(0, lite ? 2 : 3)) {
    particles.push({ sprite: chunk, count: 1, life: [640, 700], speed: [500 * v, 560 * v], angle, spread: 2, gravity: 1400, scale: [1.4, 1.25], alpha: [1, 0.55], spin: reduce ? [-60, 60] : [-380, 380], tint: chunkTint });
  }
  if (pop) particles.push({ sprite: 'fx.p.shard', count: n(6), life: [240, 400], speed: [80 * v, 170 * v], angle: [-180, 180], spread: 4 * s, gravity: 180, scale: [1, 0.5], alpha: [1, 0], spin: reduce ? [0, 0] : [-360, 360], tint: 0xeef8fc });
  return { id: `fx.shatter/${SIG_MATS[mat] ?? 'wood'}${pop ? '/pop' : ''}/${SIG_SIZES[size] ?? 'm'}${lite ? '/lite' : ''}${reduce ? '/reduce' : ''}`, durationMs: 700, sprites, particles };
}

// ---------------------------------------------------------------------------------------------
// fx.aim_line (the target's reticle: four brackets closing in over the aim)

/** The reticle's corners in turn: top-left, top-right, bottom-right, bottom-left. */
const RETICLE_CORNERS: readonly (readonly [number, number])[] = [
  [-1, -1],
  [1, -1],
  [1, 1],
  [-1, 1],
];

class AimReticleFx implements CustomFx {
  private t = 0;
  private readonly corners: Sprite[] = [];
  private readonly dur: number;
  private readonly reduce: boolean;
  /** `out: 1`: the aim was spoiled (a stun, a knockback): the brackets spring apart and fade in 160 ms. */
  private readonly out: boolean;
  done = false;

  constructor(ctx: CustomFxContext) {
    const o = ctx.o;
    this.dur = Math.max(200, o['durationMs'] ?? 1400);
    this.reduce = flag(o, 'reduce');
    this.out = flag(o, 'out');
    const tint = o['side'] !== undefined ? mixRgb(ctx.teamColor(o['side']), WHITE, 0.35) : WHITE;
    for (let i = 0; i < 4; i++) {
      const s = ctx.sprite('fx.sig.p.bracket');
      s.tint = tint;
      ctx.layer.addChild(s);
      this.corners.push(s);
    }
    this.update(0);
  }

  update(dtMs: number): void {
    if (this.done) return;
    this.t += dtMs;
    if (this.out) {
      // the lock is lost: the brackets spring apart from where they were, twist away and fade
      const v = Math.min(1, this.t / 160);
      const r = 7 + 7.5 * (1 - (1 - v) * (1 - v));
      const turn = this.reduce ? 0 : (-v * Math.PI) / 7;
      for (let i = 0; i < 4; i++) {
        const s = this.corners[i] as Sprite;
        const [bx, by] = RETICLE_CORNERS[i] ?? [1, 1];
        s.position.set(bx * r * Math.cos(turn) - by * r * Math.sin(turn), bx * r * Math.sin(turn) + by * r * Math.cos(turn));
        s.rotation = (i * Math.PI) / 2 + turn;
        s.alpha = 0.95 * (1 - v);
      }
      if (v >= 1) {
        for (const s of this.corners) s.visible = false;
        this.done = true;
      }
      return;
    }
    const u = Math.min(1, this.t / this.dur);
    // closes from 1.9x to 1x (ease-out), turning 45 degrees into place; locks with a short squeeze at the end
    const e = 1 - (1 - u) * (1 - u) * (1 - u);
    const lockT = this.t - this.dur;
    const squeeze = lockT > 0 ? 1 - 0.18 * Math.sin(Math.min(1, lockT / 120) * Math.PI) : 1;
    const r = (7 + 6.5 * (1 - e)) * squeeze;
    const turn = this.reduce ? 0 : ((1 - e) * Math.PI) / 4;
    const alpha = lockT > 0 ? Math.max(0, 1 - lockT / 140) : 0.35 + 0.6 * Math.min(1, u * 1.6);
    const cos = Math.cos(turn);
    const sin = Math.sin(turn);
    for (let i = 0; i < 4; i++) {
      const s = this.corners[i] as Sprite;
      // the corners of a square (top-left, top-right, bottom-right, bottom-left), each bracket turned a quarter more,
      // so its arms run along the square's sides; the whole reticle turns into place as it closes
      const [bx, by] = RETICLE_CORNERS[i] ?? [1, 1];
      const cx = bx * r;
      const cy = by * r;
      s.position.set(cx * cos - cy * sin, cx * sin + cy * cos);
      s.rotation = (i * Math.PI) / 2 + turn;
      s.alpha = alpha;
    }
    if (lockT >= 140) {
      for (const s of this.corners) s.visible = false;
      this.done = true;
    }
  }

  destroy(): void {
    for (const s of this.corners) s.destroy();
  }
}

/** `a` toward `b` by `t` (0..1), per channel. */
function mixRgb(a: number, b: number, t: number): number {
  const ch = (shift: number): number => {
    const x = (a >> shift) & 0xff;
    const y = (b >> shift) & 0xff;
    return Math.round(x + (y - x) * t) & 0xff;
  };
  return (ch(16) << 16) | (ch(8) << 8) | ch(0);
}

// ---------------------------------------------------------------------------------------------
// fx.shove_dust

export function shoveDustRecipe(k: FxKit, size: number, distance: number, lite: boolean, reduce: boolean): FxRecipe {
  const s = SIZE_K[size] ?? 1;
  const v = reduce ? 0.6 : 1;
  const d = Math.max(8, Math.min(40, distance));
  const sprites: SpriteSpec[] = [
    // two furrows growing along the slide, then fading
    { sprite: 'fx.sig.p.skid', life: 420, keys: [{ t: 0, y: 1, sx: 0.15, sy: 1.1 * s, a: 0.55 }, { t: 0.5, sx: d / 10, sy: 1.1 * s, a: 0.5 }, { t: 1, sx: d / 10, sy: 1.1 * s, a: 0 }], tint: EARTH },
    { ...k.ring(1.9 * s, 260, 0xf4ecdc, 0.24) },
  ];
  // the dust skating along the push; Lite keeps the furrows (sprites) without particles (A18.17.1)
  const particles: ParticleSpec[] = [];
  if (!lite) particles.push({ ...k.dust(5, 0.85 * s), angle: [-24, -3], speed: [70 * v, 150 * v], drag: 2.8, gravity: -6, spread: 2.5, life: [360, 560] });
  if (!lite) particles.push({ ...k.dust(2, 0.6 * s), angle: [-178, -160], speed: [40 * v, 80 * v], drag: 3, life: [300, 460] });
  if (!lite && !reduce) particles.push({ sprite: 'fx.p.clod', count: 2, life: [320, 460], speed: [60, 120], angle: [-60, -20], gravity: 700, scale: [0.85, 0.7], alpha: [1, 0.3], spin: [-500, 500] });
  return { id: `fx.shove_dust/${SIG_SIZES[size] ?? 'm'}/${Math.round(d)}${lite ? '/lite' : ''}${reduce ? '/reduce' : ''}`, durationMs: 560, sprites, particles };
}

// ---------------------------------------------------------------------------------------------
// fx.war_cry_ring (the ground ring and motes at the feet; the shout at the head)

const WAR_CRY_TINT: readonly number[] = [STEEL, MINT_PALE, GOLD_PALE];
/** The radius is quantized to this (lu) for the recipe cache. */
const RADIUS_STEP = 10;

export function warCryRingRecipe(k: FxKit, variant: number, radius: number, lite: boolean, reduce: boolean): FxRecipe {
  const tint = WAR_CRY_TINT[variant] ?? STEEL;
  const r = Math.max(60, Math.min(260, Math.round(radius / RADIUS_STEP) * RADIUS_STEP));
  const v = reduce ? 0.6 : 1;
  const flat = 0.28;
  const sprites: SpriteSpec[] = [
    // the call rolls out along the ground to its radius (`fx.p.ring` is 10 lu: the scale is radius / 10)
    { sprite: 'fx.p.ringThick', life: 600, keys: [{ t: 0, sx: 0.12 * (r / 10), sy: 0.12 * (r / 10) * flat, a: 0.9 }, { t: 0.62, sx: 0.96 * (r / 10), sy: 0.96 * (r / 10) * flat, a: 0.55 }, { t: 1, sx: 1.04 * (r / 10), sy: 1.04 * (r / 10) * flat, a: 0 }], tint },
    k.flash(1.3, tint, 130),
  ];
  if (!lite) sprites.push({ sprite: 'fx.p.ring', life: 520, delay: 70, keys: [{ t: 0, sx: 0.1 * (r / 10), sy: 0.1 * (r / 10) * flat, a: 0.75 }, { t: 1, sx: 0.9 * (r / 10), sy: 0.9 * (r / 10) * flat, a: 0 }], tint: 'team' });
  const particles: ParticleSpec[] = [];
  if (!lite) {
    const name = SIG_WAR_CRIES[variant] ?? 'shield';
    if (name === 'speed') {
      // chevrons skating out along the ground both ways
      particles.push({ sprite: 'fx.p.wedge', count: 4, life: [380, 520], speed: [r * 0.9 * v, r * 1.25 * v], angle: [-8, 8], box: [6, 2], drag: 1.6, scale: [0.9, 0.6], alpha: [0.9, 0], align: true, tint });
      particles.push({ sprite: 'fx.p.wedge', count: 4, life: [380, 520], speed: [r * 0.9 * v, r * 1.25 * v], angle: [172, 188], box: [6, 2], drag: 1.6, scale: [0.9, 0.6], alpha: [0.9, 0], align: true, tint });
    } else if (name === 'damage') {
      particles.push({ ...k.sparks(8, [90 * v, 170 * v], 'fx.p.spark', [-150, -30]), tint, gravity: 120, life: [260, 460], box: [r * 0.35, 4] });
    } else {
      particles.push({ sprite: 'fx.sig.p.shieldPip', count: 5, life: [460, 700], speed: [30 * v, 60 * v], angle: [-110, -70], box: [r * 0.3, 3], gravity: -30, scale: [0.4, 1.0], alpha: [1, 0], spin: reduce ? [0, 0] : [-40, 40], tint });
    }
    particles.push({ ...k.dust(4, 0.8), box: [r * 0.25, 2], angle: [-170, -10], speed: [20 * v, 60 * v], tint: 0xeae0cc });
  }
  return { id: `fx.war_cry_ring/${SIG_WAR_CRIES[variant] ?? 'shield'}/${r}${lite ? '/lite' : ''}${reduce ? '/reduce' : ''}`, durationMs: 720, sprites, particles };
}

export function warCryShoutRecipe(variant: number, lite: boolean, reduce: boolean): FxRecipe {
  const tint = WAR_CRY_TINT[variant] ?? STEEL;
  const arcs = lite ? 2 : 3;
  const sprites: SpriteSpec[] = [];
  for (let i = 0; i < arcs; i++) {
    for (const side of [1, -1]) {
      sprites.push({
        sprite: 'fx.sig.p.shout',
        life: 360,
        delay: i * 70,
        keys: [
          { t: 0, x: side * 4, sx: side * 0.55, sy: 0.55, a: 0.95 },
          { t: 1, x: side * (reduce ? 10 : 18), sx: side * 1.25, sy: 1.25, a: 0 },
        ],
        tint,
      });
    }
  }
  return { id: `fx.war_cry_shout/${SIG_WAR_CRIES[variant] ?? 'shield'}${lite ? '/lite' : ''}${reduce ? '/reduce' : ''}`, durationMs: 520, sprites };
}

// ---------------------------------------------------------------------------------------------
// fx.tortoise_lock

export function tortoiseLockRecipe(k: FxKit, lite: boolean, reduce: boolean): FxRecipe {
  const v = reduce ? 0.5 : 1;
  const sprites: SpriteSpec[] = [
    // the clack along the shield tops
    { sprite: 'fx.p.beam', life: 110, keys: [{ t: 0, x: -10, y: -44, sx: 0.4, sy: 0.4, a: 0.95 }, { t: 0.4, x: -10, y: -44, sx: 2.0, sy: 0.45, a: 0.95 }, { t: 1, x: -10, y: -44, sx: 2.2, sy: 0.3, a: 0 }], tint: WHITE },
    { ...k.ring(1.7, 260, 0xf4ecdc, 0.26) },
  ];
  const particles: ParticleSpec[] = [];
  // the slam's dust at the shield feet, rolling out both ways (not in Lite; Reduce motion: no dust, item 45 4.1)
  if (!lite && !reduce) {
    particles.push({ ...k.dust(3, 0.75), angle: [-12, -2], speed: [55 * v, 110 * v], drag: 3, gravity: -4, life: [320, 480] });
    particles.push({ ...k.dust(3, 0.75), angle: [-178, -168], speed: [55 * v, 110 * v], drag: 3, gravity: -4, life: [320, 480] });
  }
  return { id: `fx.tortoise_lock${lite ? '/lite' : ''}${reduce ? '/reduce' : ''}`, durationMs: 480, sprites, particles };
}

/**
 * The shell breaking (item 45 4.1): the shields swing down and out, kicking dust off both sides; Lite a ring without
 * particles; Reduce motion nothing (the pose's cross-fade and the sound carry it).
 */
export function tortoiseBreakRecipe(k: FxKit, lite: boolean, reduce: boolean): FxRecipe {
  if (reduce) return { id: 'fx.tortoise_lock/break/reduce', durationMs: 1, sprites: [], particles: [] };
  const sprites: SpriteSpec[] = [{ ...k.ring(2.1, 300, 0xf4ecdc, 0.3) }];
  const particles: ParticleSpec[] = [];
  if (!lite) {
    particles.push({ ...k.dust(3, 0.8), angle: [-40, -12], speed: [70, 130], drag: 2.6, gravity: -6, life: [340, 520] });
    particles.push({ ...k.dust(3, 0.8), angle: [-168, -140], speed: [70, 130], drag: 2.6, gravity: -6, life: [340, 520] });
  }
  return { id: `fx.tortoise_lock/break${lite ? '/lite' : ''}`, durationMs: 520, sprites, particles };
}

/** Plays a nested recipe after `delayMs` (the lock's ripple along the shell, 0-120 ms). */
class DelayedFx implements CustomFx {
  private t = 0;
  private started = false;
  done = false;

  constructor(
    private readonly ctx: CustomFxContext,
    private readonly recipe: FxRecipe,
    private readonly delayMs: number,
  ) {
    this.update(0);
  }

  update(dtMs: number): void {
    if (this.done) return;
    this.t += dtMs;
    if (!this.started && this.t >= this.delayMs) {
      this.started = true;
      this.ctx.play(this.recipe, 0, 0);
      this.done = true;
    }
  }

  destroy(): void {}
}

// ---------------------------------------------------------------------------------------------
// fx.plunder_coins (a UI cue: coins are exempt from the lane colour rule, like fx.coin)

export const PLUNDER_COINS: FxRecipe = {
  id: 'fx.plunder_coins',
  durationMs: 760,
  exemptColorRule: true,
  sprites: [
    { sprite: 'fx.p.glint', life: 260, keys: [{ t: 0, y: -12, sx: 0.3, sy: 0.3, a: 0 }, { t: 0.3, y: -14, sx: 1.2, sy: 1.2, a: 1, r: 30 }, { t: 1, y: -16, sx: 0.5, sy: 0.5, a: 0, r: 70 }], tint: 0xfff2c4, blendAdd: true },
  ],
  particles: [
    // the coins leap toward the plunderer's side (`dir`)
    { sprite: 'fx.p.coin', count: 4, life: [520, 720], speed: [100, 180], angle: [-112, -40], spread: 4, gravity: 560, scale: [1.35, 1.15], alpha: [1, 0.15], spin: [-420, 420] },
    { sprite: 'fx.p.xp', count: 5, life: [380, 600], speed: [30, 80], angle: [-150, -30], spread: 8, scale: [1, 0.3], alpha: [1, 0], tint: 0xfff0b8, blendAdd: true },
  ],
};

// ---------------------------------------------------------------------------------------------
// fx.formation_band, fx.formation_glyph and fx.state_icon (custom loops; the view places, scales and ends them)

class BandFx implements CustomFx {
  private t = 0;
  private readonly band: Sprite;
  private readonly rim: Sprite;
  private readonly dur: number;
  private readonly out: boolean;
  private readonly reduce: boolean;
  done = false;

  constructor(ctx: CustomFxContext) {
    const o = ctx.o;
    this.dur = Math.max(1, o['durationMs'] ?? 600_000);
    this.out = flag(o, 'out');
    this.reduce = flag(o, 'reduce');
    const team = ctx.teamColor(o['side'] ?? 0);
    this.band = ctx.sprite('fx.sig.p.band');
    this.band.tint = team;
    this.rim = ctx.sprite('fx.sig.p.bandRim');
    this.rim.tint = mixRgb(team, WHITE, 0.45);
    ctx.layer.addChild(this.band, this.rim);
    this.update(0);
  }

  update(dtMs: number): void {
    if (this.done) return;
    this.t += dtMs;
    let a: number;
    let sx: number;
    if (this.out) {
      const u = Math.min(1, this.t / 220);
      a = 1 - u;
      sx = 1 - 0.12 * u;
      if (u >= 1) this.done = true;
    } else {
      // the band draws out from the middle as the troops lock (ease-out-back; Reduce motion: a fade)
      const u = Math.min(1, this.t / 240);
      a = Math.min(1, this.t / 140);
      sx = this.reduce ? 1 : easeOutBack(u, 1.4) * 0.6 + 0.4;
      if (this.t >= this.dur) this.done = true;
    }
    this.band.scale.set(sx, 1);
    this.rim.scale.set(sx, 1);
    this.band.alpha = 0.95 * a;
    this.rim.alpha = 0.42 * a;
  }

  destroy(): void {
    this.band.destroy();
    this.rim.destroy();
  }
}

/**
 * F1 (review 9, item 1): `fx.cover_zone` `{ side, out, reduce }`, the Cover zone the view lays on the ground behind a
 * shield while a friendly shooter stands in it. The view places it at the shield and stretches it over the reach
 * (`root.scale.x`, negative behind a troop facing left); it sweeps back from the shield as it shows (Reduce motion: a
 * fade) and fades out with `out: 1`.
 */
class CoverZoneFx implements CustomFx {
  private t = 0;
  private readonly zone: Sprite;
  private readonly rim: Sprite;
  private readonly edge: Sprite;
  private readonly dur: number;
  private readonly out: boolean;
  private readonly reduce: boolean;
  done = false;

  constructor(ctx: CustomFxContext) {
    const o = ctx.o;
    this.dur = Math.max(1, o['durationMs'] ?? 600_000);
    this.out = flag(o, 'out');
    this.reduce = flag(o, 'reduce');
    const team = ctx.teamColor(o['side'] ?? 0);
    this.zone = ctx.sprite('fx.sig.p.zone');
    this.zone.tint = team;
    this.rim = ctx.sprite('fx.sig.p.zoneRim');
    this.rim.tint = mixRgb(team, WHITE, 0.4);
    this.edge = ctx.sprite('fx.sig.p.zoneEdge');
    this.edge.tint = mixRgb(team, WHITE, 0.3);
    ctx.layer.addChild(this.zone, this.rim, this.edge);
    this.update(0);
  }

  update(dtMs: number): void {
    if (this.done) return;
    this.t += dtMs;
    let a: number;
    let sweep: number;
    if (this.out) {
      const u = Math.min(1, this.t / 240);
      a = 1 - u;
      sweep = 1;
      if (u >= 1) this.done = true;
    } else {
      a = Math.min(1, this.t / 160);
      sweep = this.reduce ? 1 : 0.2 + 0.8 * easeOut(Math.min(1, this.t / 280));
      if (this.t >= this.dur) this.done = true;
    }
    this.zone.scale.set(sweep, 1);
    this.rim.scale.set(sweep, 1);
    this.zone.alpha = a;
    this.rim.alpha = 0.55 * a;
    this.edge.alpha = 0.9 * a;
  }

  destroy(): void {
    this.zone.destroy();
    this.rim.destroy();
    this.edge.destroy();
  }
}

function easeOutBack(u: number, s = 1.70158): number {
  const x = u - 1;
  return 1 + (s + 1) * x * x * x + s * x * x;
}

/** A glyph or state pip: the team plate and the white glyph popping in (0 -> 1.18 -> 1), or out with `out: 1`. */
class GlyphFx implements CustomFx {
  private t = 0;
  private readonly plate: Sprite;
  private readonly glyph: Sprite;
  private readonly dur: number;
  private readonly out: boolean;
  private readonly reduce: boolean;
  private readonly nudge: boolean;
  private readonly dir: 1 | -1;
  /** Drop 2: a Rampage's stacks as pips under the plate (`stacks` 1-2). */
  private readonly dots: Sprite[] = [];
  done = false;

  constructor(ctx: CustomFxContext, glyphPart: string, nudge: boolean) {
    const o = ctx.o;
    this.dur = Math.max(1, o['durationMs'] ?? 600_000);
    this.out = flag(o, 'out');
    this.reduce = flag(o, 'reduce');
    this.nudge = nudge && !this.reduce;
    // a glyph that points (the chevrons, the arrowhead, the raid's arrow) faces the enemy
    this.dir = dirOf(o);
    this.plate = ctx.sprite('fx.sig.p.plate');
    this.plate.tint = ctx.teamColor(o['side'] ?? 0);
    this.glyph = ctx.sprite(glyphPart);
    ctx.layer.addChild(this.plate, this.glyph);
    const stacks = Math.max(0, Math.min(3, Math.round(o['stacks'] ?? 0)));
    for (let i = 0; i < stacks; i++) {
      const d = ctx.sprite('fx.sig.p.plate');
      d.tint = 0xf6e2c8;
      ctx.layer.addChild(d);
      this.dots.push(d);
    }
    this.update(0);
  }

  update(dtMs: number): void {
    if (this.done) return;
    this.t += dtMs;
    let k: number;
    let a: number;
    if (this.out) {
      const u = Math.min(1, this.t / 160);
      k = 1 - 0.4 * u;
      a = 1 - u;
      if (u >= 1) this.done = true;
    } else {
      const u = Math.min(1, this.t / 220);
      k = this.reduce ? 1 : u < 0.6 ? 1.18 * easeOut(u / 0.6) : 1.18 - 0.18 * easeOut((u - 0.6) / 0.4);
      a = this.reduce ? Math.min(1, this.t / 150) : Math.min(1, this.t / 60);
      if (this.t >= this.dur) this.done = true;
    }
    // the charging chevrons lean forward at 3 Hz, a small nudge (no flashing)
    const nx = this.nudge && !this.out && this.t > 220 ? Math.max(0, Math.sin(((this.t - 220) / 333) * Math.PI * 2)) * 1.1 : 0;
    this.plate.scale.set(k);
    this.glyph.scale.set(k * this.dir, k);
    this.glyph.position.set(nx * this.dir, 0);
    this.plate.alpha = a;
    this.glyph.alpha = a;
    // the stack pips sit in a row under the plate, popping in after it
    const n = this.dots.length;
    for (let i = 0; i < n; i++) {
      const d = this.dots[i] as Sprite;
      const pop = this.out ? k : this.reduce ? 1 : Math.min(1, Math.max(0, (this.t - 120 - i * 60) / 120));
      d.position.set((i - (n - 1) / 2) * 6.2, 11.2);
      d.scale.set(0.3 * pop);
      d.alpha = a;
    }
  }

  destroy(): void {
    this.plate.destroy();
    this.glyph.destroy();
    for (const d of this.dots) d.destroy();
  }
}

function easeOut(u: number): number {
  const x = Math.max(0, Math.min(1, u));
  return 1 - (1 - x) * (1 - x);
}

// =============================================================================================
// Drop 2 (DESIGN A18.17.17, docs/signatures/PLAN-2.md 6.4, track VIEW-2): Burn, Focus, Backstep, Tunnel, Overrun,
// Rampage and Spotting. Same rules as drop 1: the sim owns every timing, the view only reads its events and state;
// options are numbers; `lite` keeps each tell as sprites, `reduce` drops shake, trails and drift. Fire, heat and the
// surfacing cracks glow because they are the signal (ai-tells ART-8); dust and dirt stay in the ages' muted earths.

/** Pale flame tones (A11: under 40% saturation in the team bands) and the few hot accents that make fire read. */
const FLAME_GLOW = 0xffb25c;
const EMBER_HOT = 0xffc27a;
/** Earth tones of a dug lane: the fresh dirt, its shaded side and the clods. */
const DIRT = 0xa48c72;
const DIRT_DARK = 0x6e5c4a;
const DIRT_LIGHT = 0xcdb89c;
/** The heat ramp of a Focus attack by step (1: a first hit, no glow; 2 dull red ... 6+ white-hot). */
const HEAT_RAMP: readonly number[] = [0xffffff, 0xd8644a, 0xf0823c, 0xffa83c, 0xffd27a, 0xfff2d2];
/** The Rampage's colour: a dark blood-amber, desaturated toward the A11 earths except at its peak. */
const RAGE = 0xe0784e;
/** A Spotting flare: a pale signal yellow. */
const FLARE = 0xfff0b0;

/**
 * A flame tongue standing on its base (y 0), about 15 lu tall at scale 1: A11's brown rim (as the damage fire's
 * `fx.p.dmgFlame`, under the colour rule's 40% saturation), a peach body and a pale core.
 */
part('fx.sig.p.flame', [
  { d: blob([0, -15, 3.2, -9.4, 5.6, -3.8, 5.2, 0.8, 2.6, 3.2, -2.6, 3.2, -5.2, 0.8, -5.4, -3.8, -2.4, -7.8], 0.9), zone: '#A2806A', line: 0, shade: false, light: false },
  { d: blob([0.3, -13, 2.7, -7.8, 4.3, -2.6, 3.8, 1.5, 0, 2.5, -3.8, 1.5, -4.3, -2.8, -2, -6.6], 0.9), zone: '#F2D2A8', line: 0, shade: false, light: false },
  { d: ellipse(0, -0.8, 2.1, 2.6), zone: '#FFF6E6', line: 0, shade: false, light: false },
]);

/** The dirt hump over a tunneler (about 34 x 11 lu): a shaded base, a lit crown and two clods on it. */
part('fx.sig.p.mound', [
  { d: blob([-17, 1.5, -12, -4.4, -5, -9, 3, -10.6, 10, -7.4, 16.5, -1.6, 17, 1.6, 0, 3], 0.85), zone: '#6E5C4A', line: 0, shade: false, light: false },
  { d: blob([-13.6, -1.2, -9, -5.6, -2.4, -8.8, 4.2, -9.4, 10.4, -5.6, 13.4, -1.8, 0, 0.4], 0.85), zone: '#A48C72', line: 0, shade: false, light: false },
  { d: blob([-7.4, -5.6, -2.6, -8.2, 3.4, -8.6, 6.8, -6.6, 0, -5.2], 0.9), zone: '#CDB89C', line: 0, shade: false, light: false },
  { d: join(circle(-9.6, -4.6, 1.5), circle(8.6, -7.6, 1.3), circle(1.4, -10.2, 1.1)), zone: '#5A4A3C', line: 0, shade: false, light: false },
]);

/** Ground cracks radiating from a centre, drawn flat (the player squashes them onto the ground). */
part('fx.sig.p.cracks', [
  {
    d: join(
      ...Array.from({ length: 9 }, (_, i) => {
        const a = ((i * 40 + (i % 2) * 13) * Math.PI) / 180;
        const r1 = i % 3 === 0 ? 10 : 8.2;
        const bend = (i % 2 === 0 ? 1 : -1) * 0.22;
        const p = (r: number, da: number): [number, number] => [Math.cos(a + da) * r, Math.sin(a + da) * r];
        const [x0, y0] = p(1.6, 0.18);
        const [x1, y1] = p(r1 * 0.55, bend);
        const [x2, y2] = p(r1, 0);
        const [x3, y3] = p(r1 * 0.55, bend + 0.1);
        const [x4, y4] = p(1.6, -0.18);
        return poly([x0, y0, x1, y1, x2, y2, x3, y3, x4, y4]);
      }),
    ),
    zone: 'white',
    line: 0,
    shade: false,
    light: false,
  },
]);

/** A spotted shot's dotted arc dot and the Spotting flare's star (white, tinted per use). */
part('fx.sig.p.flare', [
  { d: star(0, 0, 4, 1.1, 5.2, -90), zone: 'white', line: 0, shade: false, light: false },
  { d: circle(0, 0, 1.9), zone: 'white', line: 0, shade: false, light: false },
]);

/** A trampled troop's hoof-print stamp in the dust (Overrun), flat on the ground. */
part('fx.sig.p.stamp', [{ d: join(ellipse(0, 0, 5.2, 4), ellipse(-6.4, -2.6, 1.6, 1.4), ellipse(6.4, -2.6, 1.6, 1.4)), zone: 'white', line: 0, shade: false, light: false }]);

/** The Rampage's claw marks (three tapered slashes), white, tinted per use. */
part('fx.sig.p.claws', [{ d: join(limb(-6.4, -6, 0.5, -1.6, 6.4, 1.5), limb(-1.6, -7, 0.5, 2.8, 6, 1.5), limb(3.2, -7.6, 0.5, 7, 4.6, 1.3)), zone: 'white', line: 0, shade: false, light: false }]);

// ---------------------------------------------------------------------------------------------
// fx.burn (custom: flames licking over the body while it burns, embers and a wisp of smoke; `out: 1` dies down)

/** Where the tongues stand on the body, as shares of its width (x) and height (y, up), and their sizes. */
const TONGUES: readonly (readonly [x: number, y: number, k: number])[] = [
  [-0.22, 0.2, 1.0],
  [0.22, 0.36, 0.85],
  [-0.04, 0.58, 0.7],
  [0.3, 0.1, 0.75],
];

class BurnFx implements CustomFx {
  private t = 0;
  private outT = -1;
  private emberAcc = 0;
  private smokeAcc = 0;
  private readonly tongues: { s: Sprite; x: number; y: number; k: number; ph: number; w: number }[] = [];
  private readonly glow: Sprite;
  private readonly motes: Motes;
  private readonly lite: boolean;
  private readonly reduce: boolean;
  private readonly dur: number;
  private readonly h: number;
  private readonly kBody: number;
  done = false;

  constructor(private readonly ctx: CustomFxContext) {
    const o = ctx.o;
    const size = code(o, 'size', SIG_SIZES.length);
    this.lite = flag(o, 'lite');
    this.reduce = flag(o, 'reduce');
    this.dur = Math.max(100, o['durationMs'] ?? 3000);
    // the body's height (lu) when the view knows it, else its class
    this.h = Math.max(30, Math.min(220, o['heightLu'] ?? SIZE_H[size] ?? 62));
    this.kBody = this.h / 62;
    const w = this.h * 0.42;
    this.motes = new Motes(ctx);
    // the warm light the fire throws on the body: the signal, so it glows (ART-8). Normal blend, like the tongues and
    // embers: a burn draws in one batch with its neighbours' (G9: an additive glow under each fire split the batches)
    this.glow = ctx.sprite('fx.p.glow');
    this.glow.tint = FLAME_GLOW;
    this.glow.position.set(0, -this.h * 0.3);
    ctx.layer.addChild(this.glow);
    const n = this.lite ? 2 : size >= 2 ? 4 : 3;
    for (let i = 0; i < n; i++) {
      const [sx, sy, k] = TONGUES[i] ?? [0, 0.2, 0.8];
      const s = ctx.sprite('fx.sig.p.flame');
      ctx.layer.addChild(s);
      this.tongues.push({ s, x: sx * w, y: -sy * this.h, k: k * (1.2 + 0.35 * this.kBody), ph: ctx.rng.next() * Math.PI * 2, w: 9 + ctx.rng.next() * 5 });
    }
    // `out: 1` (the overlay retires a burn that ran out): the flames start full and die down
    if (flag(o, 'out')) {
      this.outT = 0;
      this.t = 200;
    }
    this.update(0);
  }

  update(dtMs: number): void {
    if (this.done) return;
    this.t += dtMs;
    if (this.outT < 0 && this.t >= this.dur) this.outT = 0;
    let fade = 1;
    if (this.outT >= 0) {
      this.outT += dtMs;
      fade = Math.max(0, 1 - this.outT / 240);
    }
    // the flames lick up in turn: each tongue grows, leans with the flicker and settles, out of phase with the others
    const amp = this.reduce ? 0.35 : 1;
    const ts = this.t / 1000;
    const catchK = Math.min(1, this.t / 140);
    for (const g of this.tongues) {
      const f = Math.sin(g.ph + ts * g.w);
      const f2 = Math.sin(g.ph * 1.7 + ts * g.w * 1.9);
      const k = g.k * catchK * (0.82 + 0.16 * amp * f + 0.06 * amp * f2) * (0.55 + 0.45 * fade);
      g.s.position.set(g.x + 0.8 * amp * f2, g.y);
      g.s.scale.set(k * (1 - 0.08 * amp * f), k * (1 + 0.14 * amp * f));
      g.s.rotation = 0.1 * amp * f2;
      g.s.alpha = 0.95 * fade;
    }
    this.glow.scale.set((1.5 + 0.12 * amp * Math.sin(ts * 11)) * this.kBody);
    this.glow.alpha = (0.2 + 0.05 * amp * Math.sin(ts * 7.3)) * fade * catchK;
    // embers rise and drift behind a walker (they stay where they rose); a wisp of smoke now and then
    if (!this.lite && !this.reduce && this.outT < 0) {
      const r = this.ctx.rng;
      this.emberAcc += dtMs;
      while (this.emberAcc >= 110) {
        this.emberAcc -= 110;
        this.motes.add('fx.p.ember', { x: (r.next() - 0.5) * this.h * 0.4, y: -this.h * (0.2 + r.next() * 0.35), vx: (r.next() - 0.5) * 14, vy: -(28 + r.next() * 30), drag: 0.6, life: 420 + r.next() * 260, s0: 1.1, s1: 0.4, a0: 1, a1: 0, world: true }, EMBER_HOT);
      }
      this.smokeAcc += dtMs;
      while (this.smokeAcc >= 340) {
        this.smokeAcc -= 340;
        this.motes.add('fx.p.smoke', { x: (r.next() - 0.5) * 6, y: -this.h * 0.62, vx: (r.next() - 0.5) * 8, vy: -(16 + r.next() * 10), life: 700, s0: 0.35 * this.kBody, s1: 0.9 * this.kBody, a0: 0.3, a1: 0, world: true, inShare: 0.2 }, 0xb8b0a6);
      }
    }
    this.motes.update(dtMs);
    if (fade <= 0 && this.motes.empty) {
      for (const g of this.tongues) g.s.visible = false;
      this.glow.visible = false;
      this.done = true;
    }
  }

  destroy(): void {
    for (const g of this.tongues) g.s.destroy();
    this.glow.destroy();
    this.motes.destroy();
  }
}

/** A Burn tick (A18.17.17: a `hit` with `burn`): the flames flare up for a moment with a puff of embers. */
export function burnTickRecipe(size: number, lite: boolean, reduce: boolean): FxRecipe {
  const s = SIZE_K[size] ?? 1;
  const h = SIZE_H[size] ?? 62;
  const sprites: SpriteSpec[] = [
    { sprite: 'fx.sig.p.flame', life: 260, keys: [{ t: 0, y: -h * 0.12, sx: 0.6 * s, sy: 0.5 * s, a: 0.9 }, { t: 0.35, y: -h * 0.12, sx: 1.25 * s, sy: 1.6 * s, a: 1 }, { t: 1, y: -h * 0.2, sx: 0.9 * s, sy: 1.1 * s, a: 0 }], tint: WHITE },
    { sprite: 'fx.sig.p.flame', life: 220, delay: 40, keys: [{ t: 0, x: 6 * s, y: -h * 0.24, sx: 0.4 * s, sy: 0.4 * s, a: 0.85 }, { t: 0.4, x: 6 * s, y: -h * 0.24, sx: 0.9 * s, sy: 1.2 * s, a: 0.9 }, { t: 1, x: 6 * s, y: -h * 0.3, sx: 0.6 * s, sy: 0.8 * s, a: 0 }], tint: 0xfffaf2 },
  ];
  const particles: ParticleSpec[] = [];
  if (!lite) particles.push({ sprite: 'fx.p.ember', count: reduce ? 2 : 4, life: [260, 420], speed: reduce ? [20, 40] : [40, 90], angle: [-120, -60], box: [h * 0.18, 2], gravity: -20, drag: 1, scale: [1.1, 0.4], alpha: [1, 0] });
  return { id: `fx.burn_tick/${SIG_SIZES[size] ?? 'm'}${lite ? '/lite' : ''}${reduce ? '/reduce' : ''}`, durationMs: 420, sprites, particles };
}

// ---------------------------------------------------------------------------------------------
// fx.focus_heat (custom: the drill or beam heating where it bites, hotter with each consecutive hit)

class FocusHeatFx implements CustomFx {
  private t = 0;
  private sparkAcc = 0;
  private readonly glow: Sprite;
  private readonly disc: Sprite;
  private readonly core: Sprite;
  private readonly ring: Sprite | null;
  private readonly motes: Motes;
  private readonly step: number;
  private readonly heat: number;
  private readonly dur: number;
  private readonly dir: 1 | -1;
  private readonly lite: boolean;
  private readonly reduce: boolean;
  done = false;

  constructor(private readonly ctx: CustomFxContext) {
    const o = ctx.o;
    this.step = Math.max(1, Math.min(HEAT_RAMP.length, Math.round(o['step'] ?? 1)));
    // 0 at the second hit, 1 at the cap (the sixth: x2.5)
    this.heat = (this.step - 2) / (HEAT_RAMP.length - 2);
    this.dur = Math.max(150, Math.min(2000, o['durationMs'] ?? 500));
    this.dir = dirOf(o);
    this.lite = flag(o, 'lite');
    this.reduce = flag(o, 'reduce');
    const tint = HEAT_RAMP[this.step - 1] ?? WHITE;
    this.motes = new Motes(ctx);
    this.glow = ctx.sprite('fx.p.glow');
    this.glow.tint = tint;
    this.glow.blendMode = 'add';
    // the heated metal itself, drawn plain (an additive glow alone washes out on a pale sky): dull red to white
    this.disc = ctx.sprite('fx.p.disc');
    this.disc.tint = tint;
    this.core = ctx.sprite('fx.p.flash');
    this.core.tint = mixRgb(tint, WHITE, 0.55);
    this.core.blendMode = 'add';
    // the plain disc under the additive glow and core, so the bite costs one blend switch (G9)
    ctx.layer.addChild(this.disc, this.glow, this.core);
    // from the fourth hit on, a heat ring shimmers out from the bite on the wind-up
    this.ring = this.step >= 4 && !this.lite ? ctx.sprite('fx.p.ring') : null;
    if (this.ring) {
      this.ring.tint = mixRgb(tint, WHITE, 0.3);
      this.ring.blendMode = 'add';
      ctx.layer.addChild(this.ring);
    }
    this.update(0);
  }

  update(dtMs: number): void {
    if (this.done) return;
    this.t += dtMs;
    const u = Math.min(1, this.t / this.dur);
    // builds over the wind-up and peaks at the bite, then cools in 180 ms
    const cool = this.t > this.dur ? Math.max(0, 1 - (this.t - this.dur) / 180) : 1;
    // the heat the earlier hits left shows from the start of the wind-up; it builds to the bite
    const build = 0.6 + 0.4 * u * u;
    const k = (0.95 + 1.1 * this.heat) * build;
    const pulse = this.reduce ? 0 : 0.06 * Math.sin(this.t / 28);
    this.glow.scale.set(k * (1 + pulse));
    this.glow.alpha = (0.6 + 0.4 * this.heat) * cool * build;
    this.disc.scale.set((0.32 + 0.22 * this.heat) * build * (1 + pulse));
    this.disc.alpha = 0.9 * cool;
    this.core.scale.set(0.26 + 0.36 * this.heat * build);
    this.core.alpha = (0.6 + 0.4 * this.heat) * cool * build;
    if (this.ring) {
      const rr = (this.t % 260) / 260;
      this.ring.scale.set(0.5 + 1.1 * rr, (0.5 + 1.1 * rr) * 0.8);
      this.ring.alpha = 0.5 * (1 - rr) * cool;
    }
    // sparks thrown back off the bite, more and faster the hotter it runs (none in Lite: the glow carries it)
    if (!this.lite && cool > 0 && this.t <= this.dur) {
      const every = Math.max(30, 110 - 16 * (this.step - 2));
      this.sparkAcc += dtMs;
      const r = this.ctx.rng;
      while (this.sparkAcc >= every) {
        this.sparkAcc -= every;
        const v = (this.reduce ? 0.55 : 1) * (60 + 50 * this.heat + r.next() * 50);
        const a = (-150 + r.next() * 80) * (Math.PI / 180);
        this.motes.add(this.step >= 5 ? 'fx.p.sparkHot' : 'fx.p.spark', { vx: -this.dir * Math.abs(Math.cos(a)) * v, vy: Math.sin(a) * v, g: 320, life: 160 + r.next() * 140, s0: 0.9, s1: 0.4, a0: 1, a1: 0, rot: Math.atan2(Math.sin(a), -this.dir * Math.abs(Math.cos(a))) }, mixRgb(HEAT_RAMP[this.step - 1] ?? WHITE, WHITE, 0.45), true);
      }
    }
    this.motes.update(dtMs);
    if (cool <= 0 && this.motes.empty) {
      this.glow.visible = false;
      this.disc.visible = false;
      this.core.visible = false;
      if (this.ring) this.ring.visible = false;
      this.done = true;
    }
  }

  destroy(): void {
    this.glow.destroy();
    this.disc.destroy();
    this.core.destroy();
    this.ring?.destroy();
    this.motes.destroy();
  }
}

// ---------------------------------------------------------------------------------------------
// fx.backstep_dust (the push-off: dust thrown toward the melee foe as the feet kick back, a skid under them)

export function backstepDustRecipe(k: FxKit, size: number, lite: boolean, reduce: boolean): FxRecipe {
  const s = SIZE_K[size] ?? 1;
  const v = reduce ? 0.6 : 1;
  // the recipe faces +x = toward the foe (the hop goes the other way)
  const sprites: SpriteSpec[] = [
    { sprite: 'fx.sig.p.skid', life: 360, keys: [{ t: 0, x: 2, y: 1, sx: 0.2, sy: 1.0 * s, a: 0.5 }, { t: 0.4, x: -4, sx: 1.3, sy: 1.0 * s, a: 0.45 }, { t: 1, x: -4, sx: 1.4, sy: 1.0 * s, a: 0 }], tint: EARTH },
    { ...k.ring(1.4 * s, 240, 0xf4ecdc, 0.26) },
  ];
  const particles: ParticleSpec[] = [];
  if (!lite) particles.push({ ...k.dust(4, 0.75 * s), angle: [-30, -6], speed: [60 * v, 120 * v], drag: 3, gravity: -6, spread: 2, life: [300, 480] });
  if (!lite && !reduce) particles.push({ sprite: 'fx.p.clod', count: 1, life: [280, 380], speed: [60, 100], angle: [-55, -30], gravity: 700, scale: [0.7, 0.6], alpha: [1, 0.3], spin: [-500, 500] });
  return { id: `fx.backstep_dust/${SIG_SIZES[size] ?? 'm'}${lite ? '/lite' : ''}${reduce ? '/reduce' : ''}`, durationMs: 480, sprites, particles };
}

// ---------------------------------------------------------------------------------------------
// Tunnel: the burst where it digs in or breaks out, the mound that travels the lane, its trail, the surfacing cracks

/** `fx.tunnel_burst` `{ dir, out }`: dirt thrown up where a tunneler digs in (`out: 0`) or breaks out (`out: 1`). */
export function tunnelBurstRecipe(k: FxKit, out: boolean, lite: boolean, reduce: boolean): FxRecipe {
  const v = reduce ? 0.55 : 1;
  const sprites: SpriteSpec[] = [
    { sprite: 'fx.sig.p.mound', life: out ? 520 : 700, keys: out ? [{ t: 0, sx: 1.25, sy: 1.6, a: 1 }, { t: 0.25, sx: 1.4, sy: 0.7, a: 1 }, { t: 1, sx: 1.5, sy: 0.35, a: 0 }] : [{ t: 0, sx: 0.4, sy: 0.3, a: 0.9 }, { t: 0.5, sx: 1.0, sy: 0.85, a: 1 }, { t: 1, sx: 1.05, sy: 0.9, a: 0 }], tint: WHITE },
    { ...k.ring(out ? 3.2 : 2.2, out ? 340 : 300, DIRT_LIGHT, 0.28) },
  ];
  if (out) sprites.push(k.flash(1.4, 0xfff0dc, 110));
  const particles: ParticleSpec[] = [];
  if (!lite) {
    particles.push({ sprite: 'fx.p.clod', count: out ? 7 : 4, life: [380, 620], speed: [70 * v, (out ? 210 : 140) * v], angle: [-150, -30], box: [8, 2], gravity: 720, scale: [1.05, 0.8], alpha: [1, 0.4], spin: reduce ? [0, 0] : [-600, 600] });
    particles.push({ ...k.dust(out ? 6 : 4, out ? 1.1 : 0.9), tint: DIRT_LIGHT, angle: [-170, -10], speed: [30 * v, 90 * v], drag: 2.2, gravity: -10, box: [10, 2], life: [420, 700] });
  }
  if (out && !lite && !reduce) particles.push({ sprite: 'fx.p.rock2', count: 3, life: [360, 520], speed: [120, 200], angle: [-120, -60], gravity: 820, scale: [0.8, 0.6], alpha: [1, 0.5], spin: [-400, 400], tint: DIRT_DARK });
  return { id: `fx.tunnel_burst/${out ? 'out' : 'in'}${lite ? '/lite' : ''}${reduce ? '/reduce' : ''}`, durationMs: out ? 640 : 760, sprites, particles };
}

/** The mound's scale over its part (34 x 11 lu): about 50 x 16 lu, wide enough to read under a troop's bar at 844 px. */
const MOUND_K = 1.45;

/**
 * `fx.tunnel_mound` `{ dir, durationMs }` (custom, a loop the view moves with the tunneler): the hump of dirt rolling
 * forward, heaving with each scoop, clods spilling off its crown.
 */
class MoundFx implements CustomFx {
  private t = 0;
  private outT = -1;
  private acc = 0;
  private readonly mound: Sprite;
  private readonly back: Sprite;
  private readonly motes: Motes;
  private readonly dir: 1 | -1;
  private readonly lite: boolean;
  private readonly reduce: boolean;
  private readonly dur: number;
  done = false;

  constructor(private readonly ctx: CustomFxContext) {
    const o = ctx.o;
    this.dir = dirOf(o);
    this.lite = flag(o, 'lite');
    this.reduce = flag(o, 'reduce');
    this.dur = Math.max(100, o['durationMs'] ?? 600_000);
    this.motes = new Motes(ctx);
    // a second, darker hump behind: the dirt settling where it has just passed
    this.back = ctx.sprite('fx.sig.p.mound');
    this.back.tint = 0xb8a690;
    this.mound = ctx.sprite('fx.sig.p.mound');
    ctx.layer.addChild(this.back, this.mound);
    if (flag(o, 'out')) this.outT = 0;
    this.update(0);
  }

  update(dtMs: number): void {
    if (this.done) return;
    this.t += dtMs;
    if (this.outT < 0 && this.t >= this.dur) this.outT = 0;
    let fade = 1;
    if (this.outT >= 0) {
      this.outT += dtMs;
      fade = Math.max(0, 1 - this.outT / 200);
    }
    const grow = Math.min(1, this.t / 180);
    // a heave every 420 ms (a scoop underground); Reduce motion keeps a slow swell
    const ph = (this.t % 420) / 420;
    const heave = this.reduce ? 0.03 * Math.sin((this.t / 900) * Math.PI * 2) : 0.1 * Math.sin(ph * Math.PI) * Math.sin(ph * Math.PI);
    this.mound.scale.set(MOUND_K * (1.02 - heave * 0.4) * this.dir * grow, MOUND_K * (0.95 + heave) * grow * fade);
    this.mound.alpha = fade;
    this.back.position.set(-this.dir * 13 * MOUND_K, 1);
    this.back.scale.set(0.8 * MOUND_K * this.dir * grow, 0.55 * MOUND_K * grow * fade);
    this.back.alpha = 0.85 * fade;
    if (!this.lite && this.outT < 0) {
      this.acc += dtMs;
      const r = this.ctx.rng;
      while (this.acc >= 150) {
        this.acc -= 150;
        // clods tumble off the crown and roll back down the lane (they stay where they fell)
        this.motes.add('fx.p.clod', { x: this.dir * (2 + r.next() * 8) * MOUND_K, y: -9 * MOUND_K, vx: -this.dir * (20 + r.next() * 40), vy: -(this.reduce ? 20 : 50 + r.next() * 50), g: 520, life: 320 + r.next() * 120, s0: 0.75, s1: 0.6, a0: 1, a1: 0.2, spin: this.reduce ? 0 : (r.next() - 0.5) * 12, world: true }, DIRT);
      }
    }
    this.motes.update(dtMs);
    if (fade <= 0 && this.motes.empty) {
      this.mound.visible = false;
      this.back.visible = false;
      this.done = true;
    }
  }

  destroy(): void {
    this.mound.destroy();
    this.back.destroy();
    this.motes.destroy();
  }
}

/**
 * `fx.tunnel_trail` `{ dir, durationMs }` (custom, re-emitted along the way): a furrow of turned earth left on the lane
 * behind the mound and a low dust haze, both settling where they were made.
 */
class TunnelTrailFx implements CustomFx {
  private readonly motes: Motes;
  private readonly off: boolean;
  done = false;

  constructor(ctx: CustomFxContext) {
    const o = ctx.o;
    const dir = dirOf(o);
    const lite = flag(o, 'lite');
    const reduce = flag(o, 'reduce');
    // Reduce motion: no trail (the mound and the burrowed icon carry the tell, A18.17.1)
    this.off = reduce;
    this.motes = new Motes(ctx);
    if (this.off) {
      this.done = true;
      return;
    }
    const r = ctx.rng;
    const life = Math.max(600, Math.min(2600, o['durationMs'] ?? 1800));
    // the furrow: a flat dark streak with a crest of fresh, paler earth along it (stays on the ground where it was dug)
    this.motes.add('fx.sig.p.skid', { x: -dir * 14, y: 1, life, s0: 2.2, s1: 2.2, sy: 1.8, a0: 0.75, a1: 0, world: true, rot: dir < 0 ? Math.PI : 0 }, DIRT_DARK);
    this.motes.add('fx.sig.p.skid', { x: -dir * 14, y: -1.2, life: life * 0.8, s0: 2, s1: 2, sy: 0.8, a0: 0.8, a1: 0, world: true, rot: dir < 0 ? Math.PI : 0 }, DIRT_LIGHT);
    if (lite) return;
    for (let i = 0; i < 3; i++) {
      this.motes.add('fx.p.dust', { x: -dir * (8 + r.next() * 14), y: -2, vx: -dir * (6 + r.next() * 10), vy: -(6 + r.next() * 8), drag: 1.2, life: 700 + r.next() * 300, s0: 0.6, s1: 1.4, sy: 0.7, a0: 0.5, a1: 0, world: true, inShare: 0.15 }, DIRT_LIGHT);
    }
  }

  update(dtMs: number): void {
    if (this.done) return;
    this.motes.update(dtMs);
    if (this.motes.empty) this.done = true;
  }

  destroy(): void {
    this.motes.destroy();
  }
}

const CRACK_DARK = 0x3a2e26;
const CRACK_HOT = 0xfff0d2;
const CRACK_GLOW = 0xffcf98;

/** The telegraph's beat, 0..1: twice a second, quickening to four at the breakout; held at half with Reduce motion. */
function beatOf(t: number, u: number, reduce: boolean): number {
  return reduce ? 0.5 : 0.5 + 0.5 * Math.sin((t / 1000) * Math.PI * 2 * (2 + 2 * u));
}

/**
 * `fx.surface_crack` `{ durationMs, side }` (custom, the whole surfacing telegraph): the ground cracks open in a ring
 * that widens over the telegraph, the cracks glowing hotter (a warning: the defender can still answer it), pebbles
 * jumping on the trembling ground. The breakout's burst is `fx.tunnel_burst`.
 */
class SurfaceCrackFx implements CustomFx {
  private t = 0;
  private acc = 0;
  private readonly cracks: Sprite;
  private readonly glow: Sprite;
  private readonly rim: Sprite;
  private readonly motes: Motes;
  private readonly dur: number;
  private readonly lite: boolean;
  private readonly reduce: boolean;
  done = false;

  constructor(private readonly ctx: CustomFxContext) {
    const o = ctx.o;
    this.dur = Math.max(200, Math.min(4000, o['durationMs'] ?? 1500));
    this.lite = flag(o, 'lite');
    this.reduce = flag(o, 'reduce');
    this.motes = new Motes(ctx);
    // the warm glow under the cracks (the signal) and a darker rim of heaved earth around them
    this.rim = ctx.sprite('fx.p.groundDisc');
    this.rim.tint = DIRT_DARK;
    this.glow = ctx.sprite('fx.p.glow');
    this.glow.tint = CRACK_GLOW;
    this.glow.blendMode = 'add';
    this.cracks = ctx.sprite('fx.sig.p.cracks');
    this.cracks.tint = CRACK_DARK;
    // the additive glow last, over the cracks (it runs them hot), so the plain rim and cracks batch together (G9)
    ctx.layer.addChild(this.rim, this.cracks, this.glow);
    this.update(0);
  }

  update(dtMs: number): void {
    if (this.done) return;
    this.t += dtMs;
    const u = Math.min(1, this.t / this.dur);
    const e = 1 - (1 - u) * (1 - u);
    const end = this.t > this.dur ? Math.max(0, 1 - (this.t - this.dur) / 220) : 1;
    // the ring widens from 20 lu to 40 lu across the ground (flat: y x 0.32), wider than the troop rising in it
    const r = (2 + 2 * e) * (1 + (this.t > this.dur ? 0.2 * (1 - end) : 0));
    // the ground trembles faster as it nears the breakout (not with Reduce motion)
    const shake = this.reduce ? 0 : (0.4 + 1.2 * u) * Math.sin(this.t / (30 - 14 * u));
    this.cracks.position.set(shake, 0);
    this.cracks.scale.set(r, r * 0.32);
    this.cracks.alpha = (0.55 + 0.45 * e) * end;
    // the cracks open dark and run hot toward the breakout (pale, so the glow is not mistaken for a team's colour)
    this.cracks.tint = mixRgb(CRACK_DARK, CRACK_HOT, e * (0.75 + 0.25 * beatOf(this.t, u, this.reduce)));
    this.rim.scale.set(r * 1.05, r * 0.3);
    this.rim.alpha = 0.45 * end * Math.min(1, this.t / 200);
    // the glow beats twice a second, quickening, and swells to the breakout
    const beat = beatOf(this.t, u, this.reduce);
    this.glow.scale.set(r * (0.9 + 0.2 * beat), r * 0.42 * (0.9 + 0.2 * beat));
    this.glow.alpha = (0.3 + 0.5 * e) * (0.75 + 0.25 * beat) * end;
    if (!this.lite && !this.reduce && this.t < this.dur) {
      this.acc += dtMs;
      const rng = this.ctx.rng;
      while (this.acc >= 140 - 70 * u) {
        this.acc -= 140 - 70 * u;
        const a = rng.next() * Math.PI * 2;
        this.motes.add('fx.p.clod', { x: Math.cos(a) * r * 8, y: Math.sin(a) * r * 2.6, vy: -(40 + rng.next() * 50), g: 600, life: 220 + rng.next() * 80, s0: 0.6, s1: 0.55, a0: 1, a1: 0.4, spin: (rng.next() - 0.5) * 10 }, DIRT);
      }
    }
    this.motes.update(dtMs);
    if (end <= 0 && this.motes.empty) {
      this.cracks.visible = false;
      this.glow.visible = false;
      this.rim.visible = false;
      this.done = true;
    }
  }

  destroy(): void {
    this.cracks.destroy();
    this.glow.destroy();
    this.rim.destroy();
    this.motes.destroy();
  }
}

// ---------------------------------------------------------------------------------------------
// fx.trample (Overrun: a troop run over is knocked aside in a puff of dust, a hoof-print stamped where it stood)

export function trampleRecipe(k: FxKit, size: number, lite: boolean, reduce: boolean): FxRecipe {
  const s = SIZE_K[size] ?? 1;
  const v = reduce ? 0.6 : 1;
  const sprites: SpriteSpec[] = [
    { sprite: 'fx.sig.p.stamp', life: 520, keys: [{ t: 0, sx: 1.4 * s, sy: 0.45 * s, a: 0 }, { t: 0.12, sx: 1.0 * s, sy: 0.34 * s, a: 0.6 }, { t: 1, sx: 1.0 * s, sy: 0.34 * s, a: 0 }], tint: EARTH },
    { ...k.ring(2.2 * s, 280, 0xf4ecdc, 0.28) },
  ];
  const particles: ParticleSpec[] = [];
  if (!lite) {
    particles.push({ ...k.dust(5, 0.95 * s), angle: [-175, -5], speed: [50 * v, 120 * v], drag: 2.4, gravity: -8, box: [6, 2], life: [360, 560] });
    if (!reduce) particles.push({ sprite: 'fx.p.clod', count: 2, life: [300, 420], speed: [70, 130], angle: [-140, -40], gravity: 700, scale: [0.8, 0.6], alpha: [1, 0.3], spin: [-500, 500] });
  }
  return { id: `fx.trample/${SIG_SIZES[size] ?? 'm'}${lite ? '/lite' : ''}${reduce ? '/reduce' : ''}`, durationMs: 560, sprites, particles };
}

// ---------------------------------------------------------------------------------------------
// fx.rampage (a stack gained: a roar ring, claw marks slashing across, embers of rage)

export function rampageRecipe(k: FxKit, stacks: number, lite: boolean, reduce: boolean): FxRecipe {
  const n = Math.max(1, Math.min(2, stacks));
  const v = reduce ? 0.6 : 1;
  const sprites: SpriteSpec[] = [
    { sprite: 'fx.p.ringThick', life: 380, keys: [{ t: 0, y: -40, sx: 0.8, sy: 0.8, a: 0.85 }, { t: 1, y: -40, sx: 3.6 + n, sy: 3.6 + n, a: 0 }], tint: mixRgb(RAGE, WHITE, 0.45) },
    { sprite: 'fx.sig.p.claws', life: 300, keys: [{ t: 0, y: -46, sx: 0.6, sy: 0.6, a: 0 }, { t: 0.15, y: -46, sx: 1.5 + 0.3 * n, sy: 1.5 + 0.3 * n, a: 1 }, { t: 1, y: -46, sx: 1.7 + 0.3 * n, sy: 1.7 + 0.3 * n, a: 0 }], tint: mixRgb(RAGE, WHITE, 0.6) },
  ];
  if (!lite) sprites.unshift(k.bloom(2.2 + 0.4 * n, 260, mixRgb(RAGE, WHITE, 0.55), 0.4));
  const particles: ParticleSpec[] = [];
  if (!lite && !reduce) particles.push({ sprite: 'fx.p.ember', count: 4 + 3 * n, life: [300, 520], speed: [60 * v, 140 * v], angle: [-170, -10], box: [16, 10], gravity: -30, drag: 1.4, scale: [1.2, 0.4], alpha: [1, 0] });
  return { id: `fx.rampage/${n}${lite ? '/lite' : ''}${reduce ? '/reduce' : ''}`, durationMs: 520, sprites, particles };
}

// ---------------------------------------------------------------------------------------------
// fx.spot_mark (a spotted shot leaves: the flare over the marked target flashes and brackets snap onto it)

export function spotMarkRecipe(k: FxKit, lite: boolean, reduce: boolean): FxRecipe {
  const sprites: SpriteSpec[] = [
    { sprite: 'fx.sig.p.flare', life: 340, keys: [{ t: 0, y: -14, sx: 0.4, sy: 0.4, a: 1, r: 0 }, { t: 0.25, y: -14, sx: 1.35, sy: 1.35, a: 1, r: reduce ? 0 : 20 }, { t: 1, y: -14, sx: 0.9, sy: 0.9, a: 0, r: reduce ? 0 : 45 }], tint: FLARE },
    { ...k.ring(1.6, 260, FLARE, 1) },
  ];
  if (!lite) sprites.unshift(k.bloom(1.4, 220, FLARE, 0.45));
  for (let i = 0; i < 4; i++) {
    const [bx, by] = RETICLE_CORNERS[i] ?? [1, 1];
    const from = reduce ? 9 : 14;
    sprites.push({ sprite: 'fx.sig.p.bracket', life: 380, keys: [{ t: 0, x: bx * from, y: by * from, r: i * 90, a: 0 }, { t: 0.3, x: bx * 8, y: by * 8, r: i * 90, a: 1 }, { t: 0.7, x: bx * 8, y: by * 8, r: i * 90, a: 1 }, { t: 1, x: bx * 8, y: by * 8, r: i * 90, a: 0 }], tint: FLARE });
  }
  return { id: `fx.spot_mark${lite ? '/lite' : ''}${reduce ? '/reduce' : ''}`, durationMs: 400, sprites };
}

/** Every concrete drop-2 variant recipe (the colour-rule test runs over them). */
export function signatureVariantRecipes2(k: FxKit): FxRecipe[] {
  const out: FxRecipe[] = [];
  for (const lite of [false, true]) {
    for (const reduce of [false, true]) {
      for (let size = 0; size < SIG_SIZES.length; size++) out.push(burnTickRecipe(size, lite, reduce), backstepDustRecipe(k, size, lite, reduce), trampleRecipe(k, size, lite, reduce));
      for (const o of [false, true]) out.push(tunnelBurstRecipe(k, o, lite, reduce));
      for (let n = 1; n <= 2; n++) out.push(rampageRecipe(k, n, lite, reduce));
      out.push(spotMarkRecipe(k, lite, reduce));
    }
  }
  return out;
}

/** The drop-2 effect ids (PLAN-2 section 6.4) and their players. */
export const SIGNATURE_FX_IDS_2 = ['fx.burn', 'fx.burn_tick', 'fx.focus_heat', 'fx.backstep_dust', 'fx.tunnel_burst', 'fx.tunnel_mound', 'fx.tunnel_trail', 'fx.surface_crack', 'fx.trample', 'fx.rampage', 'fx.spot_mark'] as const;

function signatureFxRecipes2(k: FxKit, cached: (key: string, make: () => FxRecipe) => FxRecipe): FxRecipe[] {
  const motion = (o: Opts): [boolean, boolean] => [flag(o, 'lite'), flag(o, 'reduce')];
  const sizeOf = (o: Opts): number => code(o, 'size', SIG_SIZES.length);
  return [
    { id: 'fx.burn', durationMs: 3000, maxInstances: 1, loops: true, custom: (ctx) => new BurnFx(ctx) },
    {
      id: 'fx.burn_tick',
      durationMs: 420,
      maxInstances: 1,
      custom: (ctx) => {
        const [lite, reduce] = motion(ctx.o);
        const size = sizeOf(ctx.o);
        ctx.play(cached(`burnTick|${size}|${lite}|${reduce}`, () => burnTickRecipe(size, lite, reduce)), 0, 0);
        return NOTHING;
      },
    },
    { id: 'fx.focus_heat', durationMs: 700, maxInstances: 1, loops: true, custom: (ctx) => new FocusHeatFx(ctx) },
    {
      id: 'fx.backstep_dust',
      durationMs: 480,
      maxInstances: 1,
      custom: (ctx) => {
        const [lite, reduce] = motion(ctx.o);
        const size = sizeOf(ctx.o);
        ctx.play(cached(`backstep|${size}|${lite}|${reduce}`, () => backstepDustRecipe(k, size, lite, reduce)), 0, 0);
        return NOTHING;
      },
    },
    {
      id: 'fx.tunnel_burst',
      durationMs: 760,
      maxInstances: 1,
      custom: (ctx) => {
        const [lite, reduce] = motion(ctx.o);
        const out = flag(ctx.o, 'out');
        ctx.play(cached(`tunnel|${out}|${lite}|${reduce}`, () => tunnelBurstRecipe(k, out, lite, reduce)), 0, 0);
        return NOTHING;
      },
    },
    { id: 'fx.tunnel_mound', durationMs: 600_000, maxInstances: 1, loops: true, custom: (ctx) => new MoundFx(ctx) },
    { id: 'fx.tunnel_trail', durationMs: 1800, maxInstances: 1, loops: true, custom: (ctx) => new TunnelTrailFx(ctx) },
    { id: 'fx.surface_crack', durationMs: 1500, maxInstances: 1, loops: true, custom: (ctx) => new SurfaceCrackFx(ctx) },
    {
      id: 'fx.trample',
      durationMs: 560,
      maxInstances: 1,
      custom: (ctx) => {
        const [lite, reduce] = motion(ctx.o);
        const size = sizeOf(ctx.o);
        ctx.play(cached(`trample|${size}|${lite}|${reduce}`, () => trampleRecipe(k, size, lite, reduce)), 0, 0);
        return NOTHING;
      },
    },
    {
      id: 'fx.rampage',
      durationMs: 520,
      maxInstances: 1,
      custom: (ctx) => {
        const [lite, reduce] = motion(ctx.o);
        const n = Math.max(1, Math.min(2, Math.round(ctx.o['stacks'] ?? 1)));
        const h = Math.max(30, Math.min(220, ctx.o['heightLu'] ?? 80));
        // the roar sits at the head (the recipe is authored for a body about 80 lu tall)
        ctx.play(cached(`rampage|${n}|${lite}|${reduce}`, () => rampageRecipe(k, n, lite, reduce)), 0, -(h - 80) * 0.6);
        return NOTHING;
      },
    },
    {
      id: 'fx.spot_mark',
      durationMs: 400,
      maxInstances: 1,
      custom: (ctx) => {
        const [lite, reduce] = motion(ctx.o);
        ctx.play(cached(`spot|${lite}|${reduce}`, () => spotMarkRecipe(k, lite, reduce)), 0, 0);
        return NOTHING;
      },
    },
  ];
}

// =============================================================================================
// Drop 3 (DESIGN A18.17.18, docs/signatures/PLAN-3.md 6.6, track VIEW-3): Fuse, Dive (bomb and strafe), the hardlight
// Cover and the EMP switch, the Sandbag's glance and the primed glint. Same rules as drops 1 and 2: the sim owns every
// timing (a fuse's spark, a shadow's tightening and a strip's march run off the `durationMs` the view reads from the
// event's `blastTick` or `impactTick`); options are numbers; `lite` keeps each tell as sprites, `reduce` drops sputter,
// pulses and travel. A fuse's spark, a blast and the hardlight glow because they are the signal (ai-tells ART-8);
// Modern's charge is canvas, cord and brass (the 1940s: no beeper, no LED), the hardlight is the Hardlight Barrier's
// mint (`fx.p.hexDome`), and the EMP's arc a violet that no team colour uses. The telegraphs a player must answer in
// time (the strafe's strip, the primed glint) wear one signal colour, the game's mark magenta over an ink edge; a bomb's
// is a dark ground shadow (REVIEW-D3V round 1 and 2: each reads at 844 x 390 on Modern's road and the Future's paving).

/** The hardlight's mint: the Hardlight Barrier's (pale), its bright rim and a saturated green accent (out of the bands). */
const HARDLIGHT = 0xc9f7e4;
const HARDLIGHT_RIM = 0xeefff8;
const HARDLIGHT_EDGE = 0x6fe6b8;
/**
 * The EMP's arc: a pale violet-white and its saturated violet core (hue 270, out of the team bands): a colour of its
 * own, so the EMP that strikes the wall never reads as the wall's mint (REVIEW-D3V N2).
 */
const EMP_ARC = 0xe6d6ff;
const EMP_CORE = 0xaa64f0;
/** A fuse's spark (pale signal yellow, its hot accent) and the smoke of a cord. */
const FUSE_SPARK = 0xfff2c0;
const FUSE_HOT = 0xffd08a;
const CORD_SMOKE = 0xc8c0b6;
/** A charge's cord: pale twine over an ink edge, so it reads on a grey, an olive or a dark hull. */
const CORD = 0xe6d8b4;
const CORD_INK = 0x2b241c;
/** Sandbag sand (Modern's burlap and its fill). */
const SAND = 0xd9c9a4;
const SAND_DARK = 0xa89878;
/**
 * The signal colour of the drop-3 telegraphs (the strafe's strip, the primed glint): the game's mark magenta (the
 * reticle's `mark`, hue 328, out of the team bands), always over an ink edge so it reads on sky, steel and ground.
 */
const SIGNAL = 0xe04c9a;
const SIGNAL_INK = 0x2a1224;
/** A falling bomb's shadow: near-black ink (multiplied down by its alpha on the age's ground). */
const SHADE_INK = 0x141018;
/** A laser strafe's hit: a pale mint-white core and its scorch. */
const LASER_HIT = 0xf2fff8;
/** A switched-off hardlight screen: dead charcoal glass (the Future's charcoal) and its static. */
const GLASS_DEAD = 0x1c2026;
/**
 * How far in front of the middle depth row a strafe's strip lies (lu): past the front row's feet (+16), so no body
 * covers it.
 */
export const STRIP_Y_LU = 24;

/**
 * Modern's limpet charge (about 13 x 10 lu): an olive canvas satchel with a lighter flap, a dark strap and the brass cap
 * the cord comes out of (at 0, -6), inside a pale canvas rim so it stands off a grey, an olive or a dark hull
 * (REVIEW-D3V 5).
 */
part('fx.sig.p.charge', [
  { d: rrect(-6.6, -5, 13.2, 10, 2.8), zone: '#EFE6CF', line: 0, shade: false, light: false },
  { d: rrect(-5.4, -3.9, 10.8, 7.8, 1.9), zone: '#55543C', line: 0.9, shade: false, light: false },
  { d: rrect(-4.6, -3.3, 9.2, 3.2, 1.2), zone: '#7E7B58', line: 0, shade: false, light: false },
  { d: rect(-1.2, -3.9, 2.4, 7.8), zone: '#3A392A', line: 0, shade: false, light: false },
  { d: rrect(-1.8, -6.2, 3.6, 2.6, 0.9), zone: '#B8A27C', line: 0.7, shade: false, light: false },
]);

/**
 * A hardlight wall seen from the side: an arc of light (about 6 lu thick and 56 tall, its middle at the origin) that
 * bows toward +x, with a brighter rim and a row of cells.
 */
part('fx.sig.p.panel', [
  { d: arcBand(-34, 0, 30, 36, -56, 56), zone: '#C9F7E4', line: 0, alpha: 0.42, shade: false, light: false },
  { d: join(arcBand(-34, 0, 34.6, 36, -56, 56), arcBand(-34, 0, 30, 31, -50, 50)), zone: '#EEFFF8', line: 0, alpha: 0.9, shade: false, light: false },
  {
    d: join(
      ...Array.from({ length: 6 }, (_, i) => {
        const a = ((-42 + i * 16.8) * Math.PI) / 180;
        const r = 33;
        return ellipse(-34 + Math.cos(a) * r, Math.sin(a) * r, 1.3, 2.6);
      }),
    ),
    zone: '#9FEFD0',
    line: 0,
    alpha: 0.7,
    shade: false,
    light: false,
  },
]);

/** One link of a zig-zag arc (10 lu along +x, tapered), white, tinted per use. */
part('fx.sig.p.zap', [{ d: poly([0, -0.9, 10, -0.4, 10, 0.4, 0, 0.9]), zone: 'white', line: 0, shade: false, light: false }]);

/** A short bar (6 x 1.6 lu), white, tinted per use: the hardlight's scanline. */
part('fx.sig.p.dash', [{ d: rrect(-3, -0.8, 6, 1.6, 0.8), zone: 'white', line: 0, shade: false, light: false }]);

/**
 * One dash of a strafe's strip on the ground (about 9 x 4 lu, pointing +x: the run's way): the signal magenta over an
 * ink edge, so it is at least 3 px at 844 x 390 and reads on brown, grey or green ground.
 */
part('fx.sig.p.strip', [
  { d: poly([-5.4, -2.6, 2.4, -2.6, 5.6, 0, 2.4, 2.6, -5.4, 2.6, -3.2, 0]), zone: '#2A1224', line: 0, shade: false, light: false },
  { d: poly([-4.2, -1.6, 1.9, -1.6, 4, 0, 1.9, 1.6, -4.2, 1.6, -2.4, 0]), zone: '#E04C9A', line: 0, shade: false, light: false },
  { d: poly([-3.6, -1.6, 1.9, -1.6, 2.6, -0.6, -2.9, -0.6]), zone: '#F7A8CF', line: 0, shade: false, light: false },
]);

/**
 * A falling bomb's shadow on the ground: a crisp ellipse 100 lu wide and 44 deep, so at a 50 lu half width it covers
 * every depth row (-16 to +16) and shows in front of the front row's feet; white, tinted ink.
 */
const SHADE_DEPTH = 0.44;
part('fx.sig.p.shade', [{ d: ellipse(0, 0, 50, 50 * SHADE_DEPTH), zone: 'white', line: 0, shade: false, light: false }]);
/** The same shadow's soft penumbra (three stacked ellipses), for the bomb still high up. */
part('fx.sig.p.shadeSoft', [
  { d: ellipse(0, 0, 50, 50 * SHADE_DEPTH), zone: 'white', line: 0, alpha: 0.34, shade: false, light: false },
  { d: ellipse(0, 0, 43, 43 * SHADE_DEPTH), zone: 'white', line: 0, alpha: 0.34, shade: false, light: false },
  { d: ellipse(0, 0, 35, 35 * SHADE_DEPTH), zone: 'white', line: 0, alpha: 0.34, shade: false, light: false },
]);

/**
 * The primed glint (24 lu across, the view scales it to `primedPx` on screen): a fat four-point star in the signal
 * magenta inside an ink rim, with a pale core. Its solid body is about 11 lu, so at least 6 px at 844 x 390.
 */
part('fx.sig.p.primed', [
  { d: star(0, 0, 4, 7, 12.6, -90), zone: '#2A1224', line: 0, shade: false, light: false },
  { d: star(0, 0, 4, 5.4, 10.6, -90), zone: '#E04C9A', line: 0, shade: false, light: false },
  { d: star(0, -1.2, 4, 2.2, 5.4, -90), zone: '#FFD6EA', line: 0, alpha: 0.9, shade: false, light: false },
]);

/** A screen's glass (10 x 10 lu, rounded), white, tinted and scaled per use: a hardlight screen's flicker and dead glass. */
part('fx.sig.p.glass', [{ d: rrect(-5, -5, 10, 10, 1.4), zone: 'white', line: 0, shade: false, light: false }]);

export const SIGNATURE_PARTS_3: readonly string[] = ['fx.sig.p.charge', 'fx.sig.p.panel', 'fx.sig.p.zap', 'fx.sig.p.dash', 'fx.sig.p.strip', 'fx.sig.p.shade', 'fx.sig.p.shadeSoft', 'fx.sig.p.primed', 'fx.sig.p.glass'];

// ---------------------------------------------------------------------------------------------
// fx.fuse_charge (custom: the charge on the hull, its cord burning down to the blast, the spark sputtering)

/**
 * The cord's beads from the cap (u 0) to its free end (u 1), at scale 1 and facing +x (the cord curls back and up). Five
 * beads, one about every 3 lu: each one the fire eats is a step a phone player can count (REVIEW-D3V 5).
 */
const CORD_BEADS = 5;
/** The charge drawn a little over its body scale, so it is about 12 px at 844 x 390 on the smallest hull. */
const CHARGE_K = 1.12;
function cordPoint(u: number): [number, number] {
  return [(-(1.2 + 9 * u) + Math.sin(u * 5) * 1.6) * CHARGE_K, (-6.6 - 12 * u + Math.sin(u * 3.1) * 0.8) * CHARGE_K];
}

class FuseChargeFx implements CustomFx {
  private t = 0;
  private outT = -1;
  private sputAcc = 0;
  private smokeAcc = 0;
  private readonly charge: Sprite;
  private readonly beads: { under: Sprite; over: Sprite }[] = [];
  private readonly glow: Sprite;
  private readonly spark: Sprite;
  private readonly core: Sprite;
  private readonly star: Sprite;
  private readonly motes: Motes;
  private readonly dur: number;
  /** The share of the cord already burnt when it was drawn (the view joins a charge late, or a renewed one). */
  private readonly burnt0: number;
  private readonly dir: 1 | -1;
  private readonly k: number;
  private readonly lite: boolean;
  private readonly reduce: boolean;
  done = false;

  constructor(private readonly ctx: CustomFxContext) {
    const o = ctx.o;
    this.dur = Math.max(50, o['durationMs'] ?? 2000);
    const total = Math.max(this.dur, o['totalMs'] ?? this.dur);
    this.burnt0 = 1 - this.dur / total;
    this.dir = dirOf(o);
    this.k = SIZE_K[code(o, 'size', SIG_SIZES.length)] ?? 1;
    this.lite = flag(o, 'lite');
    this.reduce = flag(o, 'reduce');
    this.motes = new Motes(ctx);
    // plain pieces first (the cord's ink edge under its twine), the spark's additive glow last (G9: one blend switch)
    this.charge = ctx.sprite('fx.sig.p.charge');
    const unders: Sprite[] = [];
    const overs: Sprite[] = [];
    for (let i = 0; i < CORD_BEADS; i++) {
      const under = ctx.sprite('fx.p.disc');
      under.tint = CORD_INK;
      const over = ctx.sprite('fx.p.disc');
      over.tint = CORD;
      unders.push(under);
      overs.push(over);
      this.beads.push({ under, over });
    }
    this.spark = ctx.sprite('fx.p.disc');
    this.spark.tint = FUSE_SPARK;
    this.core = ctx.sprite('fx.p.disc');
    this.core.tint = WHITE;
    this.star = ctx.sprite('fx.p.glint');
    this.star.tint = FUSE_SPARK;
    this.glow = ctx.sprite('fx.p.glow');
    this.glow.tint = FUSE_HOT;
    this.glow.blendMode = 'add';
    ctx.layer.addChild(...unders, this.charge, ...overs, this.spark, this.core, this.star, this.glow);
    if (flag(o, 'out')) this.outT = 0;
    this.update(0);
  }

  /** The cord left (1 full, 0 burnt to the cap); Reduce motion steps it down in quarters. */
  private left(): number {
    const u = Math.min(1, this.t / this.dur);
    const l = (1 - this.burnt0) * (1 - u);
    return this.reduce ? Math.ceil(l * 4 - 1e-6) / 4 : l;
  }

  update(dtMs: number): void {
    if (this.done) return;
    this.t += dtMs;
    let fade = 1;
    if (this.outT >= 0) {
      this.outT += dtMs;
      fade = Math.max(0, 1 - this.outT / 150);
    } else if (this.t > this.dur + 400) {
      // the view ends a charge at its blast or dud; one it never hears about goes by itself
      this.outT = 0;
    }
    const k = this.k;
    const d = this.dir;
    // the slap-on: the charge lands squashed and springs to its shape (Reduce motion: it is simply there)
    const slap = this.reduce ? 1 : Math.min(1, this.t / 160);
    const sk = this.reduce ? 1 : slap < 1 ? 0.7 + 0.3 * easeOutBack(slap) : 1;
    this.charge.scale.set(CHARGE_K * k * d * (2 - sk), CHARGE_K * k * sk);
    this.charge.alpha = fade;
    const left = this.left();
    // the beads the fire has not reached; the one at the burning end glows
    for (let i = 0; i < CORD_BEADS; i++) {
      const u = (i + 0.5) / CORD_BEADS;
      const b = this.beads[i] as { under: Sprite; over: Sprite };
      const [x, y] = cordPoint(u);
      const on = u <= left;
      const hot = on && u > left - 1 / CORD_BEADS;
      b.under.position.set(x * k * d, y * k);
      b.over.position.set(x * k * d, y * k);
      b.under.scale.set(0.26 * k);
      b.over.scale.set(0.165 * k);
      b.over.tint = hot ? FUSE_HOT : CORD;
      b.under.visible = on;
      b.over.visible = on;
      b.under.alpha = fade;
      b.over.alpha = fade;
    }
    // the spark rides the burning end (a hot disc of about 4 lu with a white core and a turning star); it sputters
    // faster as the blast nears (the sim's `blastTick`)
    const [sx, sy] = cordPoint(left);
    const urgency = Math.min(1, this.t / this.dur);
    const still = this.lite || this.reduce;
    const flick = still ? 1 : 0.8 + 0.2 * Math.sin(this.t / (26 - 12 * urgency)) + 0.1 * Math.sin(this.t / 7.3);
    const px = sx * k * d;
    const py = sy * k;
    this.spark.position.set(px, py);
    this.spark.scale.set((0.26 + 0.05 * urgency) * k * flick);
    this.spark.alpha = fade;
    this.core.position.set(px, py);
    this.core.scale.set(0.1 * k * flick);
    this.core.alpha = fade;
    this.star.position.set(px, py);
    this.star.scale.set((0.36 + 0.14 * urgency) * k * flick);
    this.star.rotation = still ? 0.4 : this.t / 90;
    this.star.alpha = fade;
    this.glow.position.set(px, py);
    this.glow.scale.set((0.55 + 0.3 * urgency) * k * flick);
    this.glow.alpha = (0.6 + 0.3 * urgency) * fade;
    if (!still && this.outT < 0 && this.t < this.dur) {
      const r = this.ctx.rng;
      const every = 64 - 38 * urgency;
      this.sputAcc += dtMs;
      while (this.sputAcc >= every) {
        this.sputAcc -= every;
        const a = -Math.PI / 2 + (r.next() - 0.5) * 2.6;
        const v = 45 + r.next() * 60;
        this.motes.add('fx.p.spark', { x: px, y: py, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: 260, life: 120 + r.next() * 100, s0: 0.62 * k, s1: 0.22 * k, a0: 1, a1: 0, rot: a }, r.next() < 0.5 ? FUSE_SPARK : FUSE_HOT, true);
      }
      this.smokeAcc += dtMs;
      while (this.smokeAcc >= 190) {
        this.smokeAcc -= 190;
        this.motes.add('fx.p.smoke', { x: px, y: py - 1, vx: (r.next() - 0.5) * 6, vy: -(14 + r.next() * 8), life: 520, s0: 0.12 * k, s1: 0.32 * k, a0: 0.35, a1: 0, world: true, inShare: 0.2 }, CORD_SMOKE);
      }
    }
    this.motes.update(dtMs);
    if (fade <= 0 && this.motes.empty) {
      this.charge.visible = false;
      for (const b of this.beads) {
        b.under.visible = false;
        b.over.visible = false;
      }
      this.spark.visible = false;
      this.core.visible = false;
      this.star.visible = false;
      this.glow.visible = false;
      this.done = true;
    }
  }

  destroy(): void {
    this.charge.destroy();
    for (const b of this.beads) {
      b.under.destroy();
      b.over.destroy();
    }
    this.spark.destroy();
    this.core.destroy();
    this.star.destroy();
    this.glow.destroy();
    this.motes.destroy();
  }
}

/** The bomber's hand as it lights or sets off a charge (a fallback until ART's `detonate`): a small spark and a puff. */
export function fuseHandRecipe(lite: boolean, reduce: boolean): FxRecipe {
  const sprites: SpriteSpec[] = [
    { sprite: 'fx.p.glint', life: 200, keys: [{ t: 0, sx: 0.15, sy: 0.15, a: 1, r: 0 }, { t: 0.3, sx: 0.42, sy: 0.42, a: 1, r: reduce ? 0 : 30 }, { t: 1, sx: 0.2, sy: 0.2, a: 0, r: reduce ? 0 : 60 }], tint: FUSE_SPARK },
  ];
  const particles: ParticleSpec[] = [];
  if (!lite) particles.push({ sprite: 'fx.p.spark', count: reduce ? 2 : 4, life: [90, 170], speed: reduce ? [30, 50] : [50, 110], angle: [-160, -20], gravity: 300, scale: [0.5, 0.2], alpha: [1, 0], tint: FUSE_SPARK, blendAdd: true });
  return { id: `fx.fuse_hand${lite ? '/lite' : ''}${reduce ? '/reduce' : ''}`, durationMs: 220, sprites, particles };
}

/** A blast radius as the recipes cache it (10 lu steps). */
function radiusStep(r: number | undefined, lo: number, hi: number, fallback: number): number {
  return Math.max(lo, Math.min(hi, Math.round((r ?? fallback) / RADIUS_STEP) * RADIUS_STEP));
}

/**
 * `fx.fuse_blast` `{ radius, size, lift }` at the carrier's feet: the satchel goes off where it rode (`lift` lu up the
 * hull), a cluster of fire lobes that rolls up into dark smoke, with a two-frame flash and a spray of debris; and on the
 * ground under it the blast's radius, a ring that snaps open to the edge and holds a beat so the area reads.
 */
export function fuseFireRecipe(k: FxKit, size: number, lite: boolean, reduce: boolean): FxRecipe {
  const s = (SIZE_K[size] ?? 1) * 1.3;
  const v = reduce ? 0.5 : 1;
  const n = lite ? 3 : 5;
  const sprites: SpriteSpec[] = [];
  // smoke first (under the fire): each lobe rolls on into a dark puff that rises and spreads
  for (let i = n - 1; i >= 0; i--) {
    const a = (i / n) * Math.PI * 2 + 0.9;
    const d = (i === 0 ? 0 : 7.5) * s;
    const x = Math.cos(a) * d;
    const y = Math.sin(a) * d * 0.7;
    const kk = (i === 0 ? 1.15 : 0.78 + ((i * 37) % 5) * 0.07) * s;
    const fireLife = 230 + i * 40;
    sprites.push({
      sprite: 'fx.p.smokeLobe',
      life: 560 + i * 50,
      delay: fireLife - 110,
      keys: [
        { t: 0, x, y, sx: 0.9 * kk, sy: 0.9 * kk, a: 0.85 },
        { t: 0.45, x: x * 1.15, y: y - 8 * s * v, sx: 1.25 * kk, sy: 1.15 * kk, a: 0.7 },
        { t: 1, x: x * 1.3, y: y - 18 * s * v, sx: 1.5 * kk, sy: 1.35 * kk, a: 0 },
      ],
      tint: i % 2 ? 0x8f877f : 0x7a736c,
    });
  }
  for (let i = n - 1; i >= 0; i--) {
    const a = (i / n) * Math.PI * 2 + 0.9;
    const d = (i === 0 ? 0 : 7.5) * s;
    const x = Math.cos(a) * d;
    const y = Math.sin(a) * d * 0.7;
    const kk = (i === 0 ? 1.15 : 0.78 + ((i * 37) % 5) * 0.07) * s;
    const life = 230 + i * 40;
    sprites.push({
      sprite: 'fx.p.fireLobe',
      life,
      delay: i * 14,
      jitter: reduce ? undefined : { x: 1.5 * s, y: 1.5 * s, s: [0.9, 1.15], r: 30 },
      keys: [
        { t: 0, x, y, sx: 0.5 * kk, sy: 0.5 * kk, a: 1 },
        { t: 55 / life, x, y, sx: 1.15 * kk, sy: 1.1 * kk, a: 1 },
        { t: 0.7, x, y: y - 4 * s * v, sx: 1.05 * kk, sy: 1.02 * kk, a: 1 },
        { t: 1, x, y: y - 7 * s * v, sx: 1.1 * kk, sy: 1.05 * kk, a: 0 },
      ],
    });
  }
  // the satchel's cap and strap thrown clear
  sprites.push({
    sprite: 'fx.sig.p.charge',
    life: 520,
    keys: [
      { t: 0, sx: 0.9, sy: 0.9, a: 1, r: 0 },
      { t: 0.45, x: 10 * v, y: -16 * v, sx: 0.8, sy: 0.8, a: 1, r: reduce ? 0 : 220 },
      { t: 1, x: 20 * v, y: 6, sx: 0.7, sy: 0.7, a: 0, r: reduce ? 0 : 420 },
    ],
    tint: 0x5a5448,
  });
  // the flash: two frames of white at the fireball's size, then the additive bloom (G9: additive last)
  sprites.push({ sprite: 'fx.p.flash', life: 40, keys: [{ t: 0, sx: 2.2 * s, sy: 2.2 * s, a: 1 }, { t: 1, sx: 2.4 * s, sy: 2.4 * s, a: 1 }], tint: 0xfffaf0 });
  if (!lite) sprites.push(k.bloom(2 * s, 260, 0xffe6c4, 0.5));
  const particles: ParticleSpec[] = [{ ...k.chunks(lite ? 2 : 5, 'fx.p.chunk'), speed: [110 * v, 230 * v], angle: [-160, -20], gravity: 820, life: [420, 680], spin: reduce ? [0, 0] : [-600, 600] }];
  if (!lite) {
    particles.push({ ...k.sparks(7, [140 * v, 280 * v], 'fx.p.sparkHot', [-175, -5]), gravity: 420, life: [180, 340] });
    if (!reduce) particles.push({ sprite: 'fx.p.ember', count: 6, life: [420, 800], speed: [40, 140], angle: [-160, -20], gravity: 90, drag: 1, scale: [1, 0.4], alpha: [1, 0], spread: 5 * s, blendAdd: true });
  }
  return { id: `fx.fuse_blast/fire/${SIG_SIZES[size] ?? 'm'}${lite ? '/lite' : ''}${reduce ? '/reduce' : ''}`, durationMs: 1000, sprites, particles };
}

/** The ground half of `fx.fuse_blast`: the scorch, and the radius as a ring that snaps open and holds a beat. */
export function fuseGroundRecipe(k: FxKit, radius: number, lite: boolean, reduce: boolean): FxRecipe {
  const ring = radius / 50;
  const v = reduce ? 0.55 : 1;
  const sprites: SpriteSpec[] = [
    k.scorch(ring * 0.75, 1000),
    { sprite: 'fx.p.groundDisc', life: 240, keys: [{ t: 0, sx: ring * 0.5, sy: ring * 0.5 * 0.3, a: 0.55 }, { t: 1, sx: ring, sy: ring * 0.3, a: 0 }], tint: 0xfff0d6 },
    { sprite: 'fx.p.groundRing', life: 480, keys: [{ t: 0, sx: ring * 0.3, sy: ring * 0.3 * 0.3, a: 1 }, { t: 0.28, sx: ring, sy: ring * 0.3, a: 0.95 }, { t: 0.7, sx: ring * 1.02, sy: ring * 1.02 * 0.3, a: 0.6 }, { t: 1, sx: ring * 1.05, sy: ring * 1.05 * 0.3, a: 0 }], tint: CREAM },
  ];
  const particles: ParticleSpec[] = [];
  if (!lite) {
    particles.push({ ...k.dust(6, 0.9), angle: [-25, 25], speed: [80 * v, 150 * v], box: [4, 2], drag: 3, life: [320, 520] });
    particles.push({ ...k.dust(6, 0.9), angle: [155, 205], speed: [80 * v, 150 * v], box: [4, 2], drag: 3, life: [320, 520] });
  }
  return { id: `fx.fuse_blast/ground/${radius}${lite ? '/lite' : ''}${reduce ? '/reduce' : ''}`, durationMs: 1000, sprites, particles };
}

/**
 * `fx.fuse_dud` `{ dir, size }` on the carrier where the charge rode: the charge fizzles. No spark and no flash: the
 * last stub of cord goes limp and droops off the cap, a thin curl of grey smoke winds up from its dead end, then the
 * satchel slides off the hull and drops (REVIEW-D3V N1: it reads at a glance as "it failed").
 */
export function fuseDudRecipe(k: FxKit, size: number, lite: boolean, reduce: boolean): FxRecipe {
  const s = (SIZE_K[size] ?? 1) * CHARGE_K;
  // the satchel hangs a beat, then slides down off the hull and drops (Reduce motion: it drops straight, no turn)
  const fall = (dx: number, dy: number): SpriteSpec['keys'] => [
    { t: 0, x: dx * s, y: dy * s, sx: s, sy: s, a: 1, r: 0 },
    { t: 0.42, x: dx * s, y: dy * s + 1, sx: s, sy: s, a: 1, r: 0 },
    { t: 0.6, x: (dx + 1.5) * s, y: (dy + 4) * s, sx: s, sy: s, a: 1, r: reduce ? 0 : 12 },
    { t: 0.9, x: (dx + 4) * s, y: (dy + (reduce ? 10 : 22)) * s, sx: s, sy: s, a: 1, r: reduce ? 0 : 38 },
    { t: 1, x: (dx + 4.5) * s, y: (dy + (reduce ? 10 : 24)) * s, sx: s, sy: s * 0.92, a: 0, r: reduce ? 0 : 40 },
  ];
  const sprites: SpriteSpec[] = [{ sprite: 'fx.sig.p.charge', life: 900, keys: fall(0, 0) }];
  // the limp stub: three dead beads that sag from standing up off the cap to hanging down its side (follow-through),
  // riding the satchel down; an ink bead under each grey one, as on the live cord
  const up: [number, number][] = [[-1.4, -7.6], [-2.6, -10.4], [-3.4, -13.2]];
  const hang: [number, number][] = [[-2.4, -6.8], [-4.4, -5.4], [-5.4, -2.8]];
  for (let i = 0; i < up.length; i++) {
    const [ux, uy] = up[i] as [number, number];
    const [hx, hy] = hang[i] as [number, number];
    for (const [tint, sc] of [[CORD_INK, 0.26], [0x8c8478, 0.165]] as const) {
      const keys = fall(hx, hy).map((kf) => ({ ...kf, sx: sc * s, sy: sc * s, r: 0 }));
      // the sag: from standing (the cord's own curl) to hanging, overshooting a little and settling
      keys.splice(0, 1, { t: 0, x: ux * s, y: uy * s, sx: sc * s, sy: sc * s, a: 1, r: 0 }, { t: reduce ? 0.05 : 0.16, x: (hx - 0.4) * s, y: (hy + 0.8) * s, sx: sc * s, sy: sc * s, a: 1, r: 0 });
      sprites.push({ sprite: 'fx.p.disc', life: 900, keys, tint });
    }
  }
  // the smoke curl: thin grey puffs that wind up from the dead end, each a little later and further round
  const curl = reduce ? 1 : lite ? 2 : 3;
  for (let i = 0; i < curl; i++) {
    const x0 = -3.4 * s;
    const y0 = -13 * s;
    const w = (i % 2 === 0 ? -1 : 1) * 3 * s;
    sprites.push({
      sprite: 'fx.p.smoke',
      life: 760,
      delay: 60 + i * 120,
      keys: [
        { t: 0, x: x0, y: y0, sx: 0.12 * s, sy: 0.12 * s, a: 0 },
        { t: 0.15, x: x0 + w * 0.4, y: y0 - 4 * s, sx: 0.22 * s, sy: 0.2 * s, a: 0.75 },
        { t: 0.5, x: x0 - w, y: y0 - 12 * s, sx: 0.36 * s, sy: 0.32 * s, a: 0.55 },
        { t: 1, x: x0 + w * 0.6, y: y0 - (reduce ? 16 : 24) * s, sx: 0.54 * s, sy: 0.48 * s, a: 0 },
      ],
      tint: 0x8a847c,
    });
  }
  const particles: ParticleSpec[] = [];
  if (!lite && !reduce) particles.push({ ...k.smoke(2, 0.22 * s, [520, 700]), delay: [40, 200], tint: 0x9a948c });
  return { id: `fx.fuse_dud/${SIG_SIZES[size] ?? 'm'}${lite ? '/lite' : ''}${reduce ? '/reduce' : ''}`, durationMs: 900, sprites, particles };
}

// ---------------------------------------------------------------------------------------------
// Dive: the bomb's shadow, the strafe's strip, the bomb, the stitch and a spoiled dive

/**
 * `fx.dive_shadow` `{ durationMs, totalMs, halfLu }` on the ground at the locked point: the bomb's shadow (REVIEW-D3V 1).
 * A dark ink shadow 2 x `halfLu` wide, so it reaches past the bodies standing on it: soft, broad and faint while the
 * plane is high, then darker and tighter, its crisp edge settling on the hit zone at the drop. A dark rim beats faster
 * toward the drop (Lite and Reduce motion: steady). No pale ring: it must not read as a selection ring.
 */
class DiveShadowFx implements CustomFx {
  private t = 0;
  private outT = -1;
  private readonly soft: Sprite;
  private readonly shade: Sprite;
  private readonly core: Sprite;
  private readonly rim: Sprite;
  private readonly dur: number;
  private readonly done0: number;
  private readonly half: number;
  private readonly lite: boolean;
  private readonly reduce: boolean;
  done = false;

  constructor(ctx: CustomFxContext) {
    const o = ctx.o;
    this.dur = Math.max(50, o['durationMs'] ?? 2000);
    const total = Math.max(this.dur, o['totalMs'] ?? this.dur);
    this.done0 = 1 - this.dur / total;
    this.half = Math.max(10, Math.min(200, o['halfLu'] ?? 50));
    this.lite = flag(o, 'lite');
    this.reduce = flag(o, 'reduce');
    this.soft = ctx.sprite('fx.sig.p.shadeSoft');
    this.shade = ctx.sprite('fx.sig.p.shade');
    this.core = ctx.sprite('fx.sig.p.shade');
    this.rim = ctx.sprite('fx.p.groundRing');
    for (const s of [this.soft, this.shade, this.core, this.rim]) s.tint = SHADE_INK;
    ctx.layer.addChild(this.soft, this.shade, this.core, this.rim);
    if (flag(o, 'out')) this.outT = 0;
    this.update(0);
  }

  /** 0 when the point was locked, 1 at the drop. */
  share(): number {
    return Math.min(1, this.done0 + (1 - this.done0) * Math.min(1, this.t / this.dur));
  }

  update(dtMs: number): void {
    if (this.done) return;
    this.t += dtMs;
    let fade = 1;
    if (this.outT >= 0) {
      this.outT += dtMs;
      fade = Math.max(0, 1 - this.outT / 160);
    } else if (this.t > this.dur + 300) this.outT = 0;
    const u = this.share();
    const e = u * u * (3 - 2 * u);
    const appear = this.reduce ? Math.min(1, this.t / 120) : easeOut(Math.min(1, this.t / 180));
    const a = appear * fade;
    // the parts are 100 lu wide: a zone of 2 x half is `half / 50`
    const zone = this.half / 50;
    // the umbra: crisp, from 1.3 to 1 x the zone, ink from 32% to 56% (it must read on the Modern road's dark asphalt
    // from the lock on, REVIEW-D3V round 3 N1, as well as on the Future's pale paving)
    const w = zone * (1.3 - 0.3 * e);
    this.shade.scale.set(w);
    this.shade.alpha = (0.32 + 0.24 * e) * a;
    // the penumbra: broad and soft while the plane is high, gone into the crisp edge at the drop
    const sw = zone * (1.75 - 0.6 * e);
    this.soft.scale.set(sw);
    this.soft.alpha = 0.3 * (1 - e) * a;
    // the darkest middle gathers as it falls
    const cw = zone * (0.25 + 0.3 * e);
    this.core.scale.set(cw);
    this.core.alpha = (0.1 + 0.28 * e) * a;
    // the crisp dark rim on the umbra's edge, beating faster toward the drop
    const steady = this.lite || this.reduce;
    const beat = steady ? 0 : Math.max(0, Math.sin((this.t / 1000) * Math.PI * 2 * (1.2 + 3.6 * u)));
    this.rim.scale.set(w, w * SHADE_DEPTH);
    this.rim.alpha = (0.32 + 0.36 * e + 0.15 * beat * e) * a;
    if (fade <= 0) {
      this.soft.visible = false;
      this.shade.visible = false;
      this.core.visible = false;
      this.rim.visible = false;
      this.done = true;
    }
  }

  destroy(): void {
    this.soft.destroy();
    this.shade.destroy();
    this.core.destroy();
    this.rim.destroy();
  }
}

/** Dashes per lu of a strafe's strip (one every 11 lu). */
const DASH_LU = 11;

/**
 * `fx.strafe_line` `{ durationMs, totalMs, halfLu, dir }` at the locked point: the strafe's strip on the ground in front
 * of the troops (`STRIP_Y_LU`, where no body covers it), `halfLu` each way (REVIEW-D3V 2). Bold signal-magenta dashes on
 * an ink edge, each pointing along the run (`dir`): it draws itself in along the run, then the dashes march along it,
 * faster toward the strike, with an end bar across each end (Lite and Reduce motion: still).
 */
class StrafeLineFx implements CustomFx {
  private t = 0;
  private outT = -1;
  private readonly dashes: { s: Sprite; x: number }[] = [];
  private readonly ends: { s: Sprite; ink: Sprite }[] = [];
  private readonly dur: number;
  private readonly done0: number;
  private readonly half: number;
  private readonly dir: 1 | -1;
  private readonly lite: boolean;
  private readonly reduce: boolean;
  done = false;

  constructor(ctx: CustomFxContext) {
    const o = ctx.o;
    this.dur = Math.max(50, o['durationMs'] ?? 2000);
    const total = Math.max(this.dur, o['totalMs'] ?? this.dur);
    this.done0 = 1 - this.dur / total;
    this.half = Math.max(10, Math.min(200, o['halfLu'] ?? 60));
    this.dir = dirOf(o);
    this.lite = flag(o, 'lite');
    this.reduce = flag(o, 'reduce');
    const n = Math.max(3, Math.round((this.half * 2) / DASH_LU) + 1);
    const inks: Sprite[] = [];
    const bars: Sprite[] = [];
    for (let i = 0; i < 2; i++) {
      // the end bars stand across the strip (its width on the ground): an ink bar under a magenta one
      const ink = ctx.sprite('fx.sig.p.dash');
      ink.tint = SIGNAL_INK;
      const s = ctx.sprite('fx.sig.p.dash');
      s.tint = SIGNAL;
      inks.push(ink);
      bars.push(s);
      this.ends.push({ s, ink });
    }
    const strip: Sprite[] = [];
    for (let i = 0; i < n; i++) {
      const s = ctx.sprite('fx.sig.p.strip');
      strip.push(s);
      this.dashes.push({ s, x: -this.half + (i * this.half * 2) / (n - 1) });
    }
    ctx.layer.addChild(...inks, ...bars, ...strip);
    if (flag(o, 'out')) this.outT = 0;
    this.update(0);
  }

  update(dtMs: number): void {
    if (this.done) return;
    this.t += dtMs;
    let fade = 1;
    if (this.outT >= 0) {
      this.outT += dtMs;
      fade = Math.max(0, 1 - this.outT / 160);
    } else if (this.t > this.dur + 300) this.outT = 0;
    const u = Math.min(1, this.done0 + (1 - this.done0) * Math.min(1, this.t / this.dur));
    // drawn in along the run over 260 ms (Reduce motion: all at once, fading in)
    const draw = this.reduce ? 1 : easeOut(Math.min(1, this.t / 260));
    const a0 = this.reduce ? Math.min(1, this.t / 150) : 1;
    const march = this.lite || this.reduce ? 0 : ((this.t / 1000) * (1 + 2.6 * u)) % 1;
    const n = this.dashes.length;
    const sp = (this.half * 2) / Math.max(1, n - 1);
    const span = this.half * 2 + sp;
    const y = STRIP_Y_LU;
    for (let i = 0; i < n; i++) {
      const d = this.dashes[i] as { s: Sprite; x: number };
      // the share of the strip from the run's start (the run goes along `dir`)
      const q = (this.dir === 1 ? i : n - 1 - i) / Math.max(1, n - 1);
      // the dashes march along the run and wrap round (the one between the ends hides)
      const x = ((((d.x + march * sp * this.dir + this.half) % span) + span) % span) - this.half;
      const edge = x > this.half + 0.01 ? 0 : 1;
      d.s.visible = q <= draw && edge > 0;
      d.s.position.set(x, y);
      // a little bigger as the strike nears (it is coming)
      const g = 1 + 0.12 * u;
      d.s.scale.set(g * this.dir, g);
      d.s.alpha = (0.78 + 0.22 * u) * a0 * fade;
    }
    for (let i = 0; i < 2; i++) {
      const e = this.ends[i] as { s: Sprite; ink: Sprite };
      const ex = (i === 0 ? -1 : 1) * (this.half + 5);
      const shown = draw >= 1 || i === (this.dir === 1 ? 0 : 1) ? 1 : 0;
      for (const [s, sx, sy] of [[e.ink, 1.75, 3.2], [e.s, 1.35, 1.8]] as const) {
        s.position.set(ex, y);
        s.rotation = Math.PI / 2;
        s.scale.set(sx, sy);
        s.alpha = (0.75 + 0.25 * u) * a0 * fade * shown;
      }
    }
    if (fade <= 0) {
      for (const d of this.dashes) d.s.visible = false;
      for (const e of this.ends) {
        e.s.visible = false;
        e.ink.visible = false;
      }
      this.done = true;
    }
  }

  destroy(): void {
    for (const d of this.dashes) d.s.destroy();
    for (const e of this.ends) {
      e.s.destroy();
      e.ink.destroy();
    }
  }
}

/**
 * `fx.dive_bomb` `{ halfLu }` at the locked point: the bomb whistles down out of the sky into the shadow, a big flash
 * and fireball, a ring opening to the hit zone, a smoke column, clods and a scorch.
 */
export function diveBombRecipe(k: FxKit, half: number, lite: boolean, reduce: boolean): FxRecipe {
  const ring = half / 50;
  const v = reduce ? 0.55 : 1;
  const sprites: SpriteSpec[] = [
    k.scorch(ring * 0.9, 1100),
    { sprite: 'fx.p.streak', life: 90, keys: [{ t: 0, y: -70, sx: 0.5, sy: 0.6, a: 0.9 }, { t: 1, y: 0, sx: 0.5, sy: 0.25, a: 0.4 }], tint: 0xf4ecdc },
    { sprite: 'fx.p.groundRing', life: 480, delay: 60, keys: [{ t: 0, sx: ring * 0.3, sy: ring * 0.3 * 0.3, a: 1 }, { t: 0.3, sx: ring, sy: ring * 0.3, a: 0.9 }, { t: 0.7, sx: ring * 1.02, sy: ring * 1.02 * 0.3, a: 0.5 }, { t: 1, sx: ring * 1.06, sy: ring * 1.06 * 0.3, a: 0 }], tint: CREAM },
    { sprite: 'fx.p.smokeLobe', life: 760, delay: 60, keys: [{ t: 0, y: -14, sx: 0.7 * ring, sy: 0.7 * ring, a: 0.9 }, { t: 0.35, y: -30, sx: 1.3 * ring, sy: 1.4 * ring, a: 0.8 }, { t: 1, y: reduce ? -40 : -60, sx: 1.7 * ring, sy: 1.8 * ring, a: 0 }], tint: 0x8e8780 },
    { sprite: 'fx.p.fireLobe', life: 300, delay: 60, keys: [{ t: 0, y: -10, sx: 0.5 * ring, sy: 0.5 * ring, a: 1 }, { t: 0.35, y: -18, sx: 1.25 * ring, sy: 1.25 * ring, a: 1 }, { t: 1, y: -28, sx: 1.45 * ring, sy: 1.3 * ring, a: 0 }] },
    { ...k.flash(1.9 * ring, 0xfff4dc, 140), delay: 60, keys: [{ t: 0, y: -12, sx: 0.7 * ring, sy: 0.7 * ring, a: 1 }, { t: 0.3, y: -12, sx: 2 * ring, sy: 1.8 * ring, a: 1 }, { t: 1, y: -12, sx: 2.2 * ring, sy: 2 * ring, a: 0 }] },
  ];
  if (!lite) sprites.push({ ...k.bloom(2.2 * ring, 240, 0xfff0d6, 0.55), delay: 60 });
  const particles: ParticleSpec[] = [{ sprite: 'fx.p.clod', count: lite ? 3 : 7, life: [420, 700], speed: [130 * v, 260 * v], angle: [-150, -30], box: [half * 0.35, 2], gravity: 900, scale: [0.9, 0.7], alpha: [1, 0.4], spin: reduce ? [0, 0] : [-600, 600], delay: [60, 80] }];
  if (!lite) {
    particles.push({ ...k.smoke(6, 1.1 * ring, [700, 1000]), box: [half * 0.6, 4], delay: [80, 140] });
    particles.push({ ...k.dust(8, 1), angle: [-12, 12], speed: [110 * v, 200 * v], box: [6, 2], drag: 3, life: [360, 560], delay: [60, 70] });
    particles.push({ ...k.sparks(8, [160 * v, 300 * v], 'fx.p.sparkHot', [-160, -20]), gravity: 420, life: [180, 340], delay: [60, 70] });
  }
  return { id: `fx.dive_bomb/${half}${lite ? '/lite' : ''}${reduce ? '/reduce' : ''}`, durationMs: 1200, sprites, particles };
}

/**
 * `fx.strafe_stitch` `{ halfLu, dir }` at the locked point: the stitch of hits runs the strip's length along the run
 * (`STRIP_Y_LU`, where the strip lay), one end to the other over `runMs` (REVIEW-D3V 2): each hit a tracer slanting in
 * from behind the run, a pale flash, a spurt of dirt and a scorch dot that stays a beat, so the stitched line reads.
 */
class StrafeStitchFx implements CustomFx {
  private t = 0;
  private next = 0;
  private readonly motes: Motes;
  private readonly hits: number[] = [];
  private readonly dir: 1 | -1;
  private readonly lite: boolean;
  private readonly reduce: boolean;
  /** The run takes this long from one end of the strip to the other. */
  private readonly runMs = 420;
  done = false;

  constructor(private readonly ctx: CustomFxContext) {
    const o = ctx.o;
    const half = Math.max(10, Math.min(200, o['halfLu'] ?? 60));
    this.dir = dirOf(o);
    this.lite = flag(o, 'lite');
    this.reduce = flag(o, 'reduce');
    const step = this.lite ? 20 : 12;
    for (let x = -half; x <= half + 0.01; x += step) this.hits.push(x * this.dir);
    this.motes = new Motes(ctx);
    this.update(0);
  }

  update(dtMs: number): void {
    if (this.done) return;
    this.t += dtMs;
    const n = this.hits.length;
    while (this.next < n && this.t >= (this.next / Math.max(1, n - 1)) * this.runMs) {
      this.hit(this.hits[this.next] as number);
      this.next++;
    }
    this.motes.update(dtMs);
    if (this.next >= n && this.motes.empty) this.done = true;
  }

  private hit(x: number): void {
    const r = this.ctx.rng;
    const m = this.motes;
    const y = STRIP_Y_LU;
    m.add('fx.p.scorch', { x, y: y + 0.5, life: 1100, s0: 0.7, s1: 0.7, sy: 0.45, a0: 0.85, a1: 0, inShare: 0 });
    // the burn still glows a beat in its scorch (it reads on Modern's dark asphalt, where the dark dot alone does not:
    // REVIEW-D3V round 3 N2)
    m.add('fx.p.ember', { x, y: y + 0.5, life: 520, s0: 1.5, s1: 0.8, sy: 0.5, a0: 0.95, a1: 0 }, EMBER_HOT, true);
    if (!this.reduce) m.add('fx.p.streak', { x, y, life: 70, s0: 0.4, s1: 0.4, sy: 0.32, a0: 0.9, a1: 0.3, rot: -this.dir * 0.55 }, LASER_HIT, true);
    m.add('fx.p.flash', { x, y: y - 2, life: 120, s0: 0.5, s1: 1.05, a0: 1, a1: 0 }, LASER_HIT, true);
    if (!this.lite) {
      for (let i = 0; i < (this.reduce ? 1 : 3); i++) {
        const a = -Math.PI / 2 + (r.next() - 0.5) * 1.4;
        const v = (this.reduce ? 40 : 80) + r.next() * 60;
        m.add('fx.p.dust', { x, y: y - 1, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: 280, drag: 2, life: 320 + r.next() * 180, s0: 0.42, s1: 0.75, a0: 0.8, a1: 0 }, DUST);
      }
    }
  }

  destroy(): void {
    this.motes.destroy();
  }
}

/**
 * `fx.dive_spoiled` `{ halfLu }` at the locked point: the shadow comes apart. It thins and spreads out as it fades (the
 * plane pulled up and away), its rim breaks outward, and a soft grey puff lifts off the ground. Nothing falls.
 */
export function diveSpoiledRecipe(k: FxKit, half: number, lite: boolean, reduce: boolean): FxRecipe {
  const zone = half / 50;
  const spread = reduce ? 1.1 : 1.45;
  const sprites: SpriteSpec[] = [
    { sprite: 'fx.sig.p.shade', life: 360, keys: [{ t: 0, sx: zone, sy: zone, a: 0.5 }, { t: 0.35, sx: zone * 1.08, sy: zone * 1.08, a: 0.2 }, { t: 1, sx: zone * spread, sy: zone * spread, a: 0 }], tint: SHADE_INK },
    { sprite: 'fx.p.groundRing', life: 340, keys: [{ t: 0, sx: zone, sy: zone * SHADE_DEPTH, a: 0.6 }, { t: 1, sx: zone * spread * 1.05, sy: zone * spread * 1.05 * SHADE_DEPTH, a: 0 }], tint: SHADE_INK },
  ];
  const particles: ParticleSpec[] = [];
  if (!lite) particles.push({ ...k.dust(5, 0.7), tint: 0xd6d0c6, angle: [-30, 30], speed: reduce ? [30, 50] : [50, 100], box: [half * 0.5, 2], drag: 3, life: [280, 420] });
  return { id: `fx.dive_spoiled/${half}${lite ? '/lite' : ''}${reduce ? '/reduce' : ''}`, durationMs: 420, sprites, particles };
}

// ---------------------------------------------------------------------------------------------
// The hardlight Cover and the EMP switch; the Sandbag's glance

/**
 * `fx.hardlight_panel` `{ heightLu, dir, out }` (loop) in front of a hardlight Cover troop while its wall is up (the
 * art draws only the emitter): the wall boots up from the ground, then hums: a scanline climbs it and its light
 * breathes. `out: 1` folds it away. The view places it at the troop's front and ends it when the EMP switches it off.
 */
class HardlightPanelFx implements CustomFx {
  private t = 0;
  private readonly panel: Sprite;
  private readonly scan: Sprite;
  private readonly h: number;
  private readonly dir: 1 | -1;
  private out: boolean;
  /** A loop ends by itself after `durationMs` when the caller passes one (the overlay retires it with `out`). */
  private readonly life: number;
  private readonly lite: boolean;
  private readonly reduce: boolean;
  done = false;

  constructor(ctx: CustomFxContext) {
    const o = ctx.o;
    this.h = Math.max(30, Math.min(160, o['heightLu'] ?? 70));
    this.dir = dirOf(o);
    this.out = flag(o, 'out');
    this.life = o['durationMs'] ?? 0;
    this.lite = flag(o, 'lite');
    this.reduce = flag(o, 'reduce');
    this.panel = ctx.sprite('fx.sig.p.panel');
    this.scan = ctx.sprite('fx.sig.p.dash');
    this.scan.tint = HARDLIGHT_RIM;
    this.scan.blendMode = 'add';
    ctx.layer.addChild(this.panel, this.scan);
    this.update(0);
  }

  update(dtMs: number): void {
    if (this.done) return;
    if (!this.out && this.life > 0 && this.t >= this.life) {
      this.out = true;
      this.t = 0;
    }
    this.t += dtMs;
    const k = (this.h * 0.82) / 56;
    let grow: number;
    let a: number;
    if (this.out) {
      const u = Math.min(1, this.t / 140);
      grow = 1 - u;
      a = 1 - u;
      if (u >= 1) this.done = true;
    } else {
      // it builds up from the emitter at the ground (Reduce motion: it fades in where it stands)
      const u = Math.min(1, this.t / 220);
      grow = this.reduce ? 1 : easeOut(u);
      a = this.reduce ? u : Math.min(1, this.t / 80);
    }
    const breathe = this.lite || this.reduce ? 0 : 0.06 * Math.sin(this.t / 260);
    // the wall's foot stays on the ground as it grows: the part's middle sits half a wall up
    const hh = this.h * 0.82 * grow;
    this.panel.position.set(0, -hh / 2 - this.h * 0.04);
    this.panel.scale.set(k * 0.8 * this.dir, k * Math.max(0.02, grow));
    this.panel.alpha = (0.85 + breathe) * a;
    // the scanline climbs the wall every 1.4 s (none in Lite or with Reduce motion)
    const sweep = this.lite || this.reduce ? -1 : (this.t % 1400) / 1400;
    this.scan.visible = sweep >= 0 && sweep < 0.75 && !this.out;
    if (this.scan.visible) {
      const q = sweep / 0.75;
      this.scan.position.set(1.4 * this.dir, -this.h * 0.04 - hh * q);
      this.scan.rotation = Math.PI / 2;
      this.scan.scale.set(0.55, 0.9);
      this.scan.alpha = 0.55 * Math.sin(q * Math.PI) * a;
    }
  }

  destroy(): void {
    this.panel.destroy();
    this.scan.destroy();
  }
}

/**
 * `fx.hardlight_off` `{ heightLu, dir }` where a hardlight wall stood: the flicker-out. The wall stutters (three
 * blinks), collapses to a line at its emitter and spits a few sparks: switched off.
 */
export function hardlightOffRecipe(h: number, lite: boolean, reduce: boolean): FxRecipe {
  const k = (h * 0.82) / 56;
  const y = -h * 0.45;
  const blink = reduce
    ? [{ t: 0, y, sx: k * 0.8, sy: k, a: 0.8 }, { t: 1, y, sx: k * 0.8, sy: k, a: 0 }]
    : [
        { t: 0, y, sx: k * 0.8, sy: k, a: 1 },
        { t: 0.1, y, sx: k * 0.82, sy: k, a: 0.15 },
        { t: 0.2, y, sx: k * 0.8, sy: k, a: 0.9 },
        { t: 0.3, y, sx: k * 0.8, sy: k * 0.96, a: 0.1 },
        { t: 0.38, y, sx: k * 0.8, sy: k * 0.9, a: 0.75 },
        { t: 0.62, y: -h * 0.06, sx: k * 0.8, sy: k * 0.04, a: 0.8 },
        { t: 1, y: -h * 0.06, sx: k * 0.5, sy: k * 0.02, a: 0 },
      ];
  const sprites: SpriteSpec[] = [
    { sprite: 'fx.sig.p.panel', life: 420, keys: blink },
    { sprite: 'fx.p.beam', life: 260, delay: 160, keys: [{ t: 0, x: 0, y: -h * 0.06, sx: 0.4, sy: 0.5, r: 90, a: 0 }, { t: 0.2, y: -h * 0.06, sx: 0.4, sy: 0.6, r: 90, a: 0.9 }, { t: 1, y: -h * 0.06, sx: 0.1, sy: 0.3, r: 90, a: 0 }], tint: HARDLIGHT_RIM },
  ];
  const particles: ParticleSpec[] = [];
  if (!lite) particles.push({ sprite: 'fx.p.spark', count: reduce ? 2 : 5, life: [140, 280], speed: reduce ? [30, 60] : [60, 140], angle: [-160, -20], gravity: 420, box: [2, h * 0.3], scale: [0.6, 0.25], alpha: [1, 0], tint: HARDLIGHT_EDGE, blendAdd: true, delay: [120, 220] });
  return { id: `fx.hardlight_off/${Math.round(h / 10) * 10}${lite ? '/lite' : ''}${reduce ? '/reduce' : ''}`, durationMs: 480, sprites, particles };
}

/**
 * `fx.hardlight_on` `{ heightLu, dir }` as a switched-off wall comes back: the boot-up flash at the emitter and a ring
 * of light up the wall (the panel loop builds the wall itself).
 */
export function hardlightOnRecipe(k: FxKit, h: number, lite: boolean, reduce: boolean): FxRecipe {
  const sprites: SpriteSpec[] = [
    { sprite: 'fx.p.flash', life: 160, keys: [{ t: 0, y: -h * 0.06, sx: 0.3, sy: 0.3, a: 1 }, { t: 0.35, y: -h * 0.06, sx: 0.9, sy: 0.6, a: 1 }, { t: 1, y: -h * 0.06, sx: 1, sy: 0.7, a: 0 }], tint: HARDLIGHT_RIM },
    { sprite: 'fx.p.ring', life: 260, keys: [{ t: 0, y: -h * 0.06, sx: 0.4, sy: 0.15, a: 0.9 }, { t: 1, y: -h * (reduce ? 0.1 : 0.8), sx: 1.0, sy: 0.32, a: 0 }], tint: HARDLIGHT },
  ];
  if (!lite) sprites.push(k.bloom(1.2, 200, HARDLIGHT, 0.4));
  const particles: ParticleSpec[] = [];
  if (!lite && !reduce) particles.push({ sprite: 'fx.p.spark', count: 4, life: [120, 220], speed: [70, 130], angle: [-120, -60], gravity: -60, box: [3, 2], scale: [0.5, 0.2], alpha: [1, 0], tint: HARDLIGHT_EDGE, blendAdd: true });
  return { id: `fx.hardlight_on/${Math.round(h / 10) * 10}${lite ? '/lite' : ''}${reduce ? '/reduce' : ''}`, durationMs: 300, sprites, particles };
}

/** A held screen's glass size as the recipes cache it (2 lu steps). */
function glassStep(v: number | undefined, fallback: number): number {
  return Math.max(6, Math.min(80, Math.round((v ?? fallback) / 2) * 2));
}

/**
 * `fx.hardlight_off` `{ screenW, screenH }` on the art's held screen (its glass centred on the origin, lu): the
 * flicker-out where the troop holds its own wall (`tuning.drop3.hardlightPanel` off). The glass stutters bright three
 * times, a violet crackle of the EMP runs across it and it goes dark (the dead loop holds it dark), spitting sparks off
 * its foot.
 */
export function hardlightOffScreenRecipe(w: number, h: number, lite: boolean, reduce: boolean): FxRecipe {
  const sx = w / 10;
  const sy = h / 10;
  const blink = reduce
    ? [{ t: 0, sx, sy, a: 0.85 }, { t: 1, sx, sy, a: 0 }]
    : [
        { t: 0, sx, sy, a: 0.95 },
        { t: 0.12, sx, sy, a: 0.1 },
        { t: 0.24, sx, sy, a: 0.85 },
        { t: 0.36, sx, sy, a: 0.05 },
        { t: 0.46, sx, sy, a: 0.6 },
        { t: 0.6, sx: sx * 0.96, sy: sy * 0.2, a: 0.7 },
        { t: 1, sx: sx * 0.9, sy: sy * 0.04, a: 0 },
      ];
  const sprites: SpriteSpec[] = [{ sprite: 'fx.sig.p.glass', life: 420, keys: blink, tint: HARDLIGHT_RIM }];
  if (!lite) {
    // the EMP's crackle across the glass, in its own violet
    for (let i = 0; i < (reduce ? 1 : 3); i++) {
      const y = (i - 1) * h * 0.26;
      const len = w * 0.9;
      sprites.push({
        sprite: 'fx.sig.p.zap',
        life: 110,
        delay: 20 + i * 70,
        keys: [{ t: 0, x: -len / 2, y, sx: len / 10, sy: 1.4, a: 1, r: (i % 2 ? -1 : 1) * 14 }, { t: 1, x: -len / 2, y: y + 1, sx: len / 10, sy: 1, a: 0, r: (i % 2 ? -1 : 1) * 14 }],
        tint: i === 1 ? EMP_ARC : EMP_CORE,
      });
    }
  }
  const particles: ParticleSpec[] = [];
  if (!lite) particles.push({ sprite: 'fx.p.spark', count: reduce ? 2 : 6, life: [140, 280], speed: reduce ? [30, 60] : [60, 150], angle: [-170, -10], gravity: 420, box: [w * 0.4, 1], scale: [0.6, 0.25], alpha: [1, 0], tint: HARDLIGHT_EDGE, blendAdd: true, delay: [60, 240], spread: 0 });
  return { id: `fx.hardlight_off/screen/${w}x${h}${lite ? '/lite' : ''}${reduce ? '/reduce' : ''}`, durationMs: 480, sprites, particles };
}

/**
 * `fx.hardlight_on` `{ screenW, screenH }` on the art's held screen: the boot-up. The glass flashes mint, a scanline
 * climbs it and its light blooms back (the dead loop lets go of it at the same time).
 */
export function hardlightOnScreenRecipe(k: FxKit, w: number, h: number, lite: boolean, reduce: boolean): FxRecipe {
  const sx = w / 10;
  const sy = h / 10;
  const sprites: SpriteSpec[] = [
    { sprite: 'fx.sig.p.glass', life: 260, keys: [{ t: 0, sx, sy: sy * (reduce ? 1 : 0.1), y: reduce ? 0 : h * 0.45, a: 0.95 }, { t: 0.4, sx, sy, y: 0, a: 0.85 }, { t: 1, sx, sy, a: 0 }], tint: HARDLIGHT_RIM },
  ];
  if (!reduce) sprites.push({ sprite: 'fx.sig.p.dash', life: 240, keys: [{ t: 0, y: h * 0.48, sx: w / 6, sy: 1.2, a: 1 }, { t: 1, y: -h * 0.48, sx: w / 6, sy: 1, a: 0.2 }], tint: WHITE });
  if (!lite) sprites.push(k.bloom(Math.max(w, h) / 30, 220, HARDLIGHT, 0.4));
  const particles: ParticleSpec[] = [];
  if (!lite && !reduce) particles.push({ sprite: 'fx.p.spark', count: 4, life: [120, 220], speed: [60, 120], angle: [-120, -60], gravity: -60, box: [w * 0.4, 2], scale: [0.5, 0.2], alpha: [1, 0], tint: HARDLIGHT_EDGE, blendAdd: true });
  return { id: `fx.hardlight_on/screen/${w}x${h}${lite ? '/lite' : ''}${reduce ? '/reduce' : ''}`, durationMs: 300, sprites, particles };
}

/**
 * `fx.hardlight_glance` `{ dir }` on a hardlight wall that stopped a shot: a mint ripple across the face, a white
 * tick and a few green sparks fanned back at the shooter (a bolt or a bullet spends itself on the light: nothing flips).
 */
export function hardlightGlanceRecipe(k: FxKit, lite: boolean, reduce: boolean): FxRecipe {
  const v = reduce ? 0.6 : 1;
  const sprites: SpriteSpec[] = [
    { sprite: 'fx.sig.p.panel', life: 240, keys: [{ t: 0, x: 2, sx: 0.26, sy: 0.26, a: 0.95 }, { t: 0.4, x: 2.5, sx: 0.36, sy: 0.36, a: 0.75 }, { t: 1, x: 3, sx: 0.46, sy: 0.46, a: 0 }] },
    { sprite: 'fx.p.flash', life: 90, keys: [{ t: 0, sx: 0.4, sy: 0.4, a: 1 }, { t: 0.35, sx: 0.95, sy: 0.95, a: 1 }, { t: 1, sx: 1.05, sy: 1.05, a: 0 }], tint: HARDLIGHT_RIM },
    k.ring(0.95, 180, HARDLIGHT, 0.9),
  ];
  const particles: ParticleSpec[] = [];
  if (!lite) particles.push({ ...k.sparks(4, [130 * v, 230 * v], 'fx.p.spark', [-80, 10]), tint: HARDLIGHT_EDGE, blendAdd: true, gravity: 120, life: [120, 220] });
  return { id: `fx.hardlight_glance${lite ? '/lite' : ''}${reduce ? '/reduce' : ''}`, durationMs: 260, sprites, particles };
}

/**
 * `fx.sand_glance` `{ dir }` on a Sandbag that stopped a shot: the round buries itself in the bag with a dull puff of
 * sand toward the shooter and a little grit dribbling down (no spark, no flip: sand eats it).
 */
export function sandGlanceRecipe(k: FxKit, lite: boolean, reduce: boolean): FxRecipe {
  const v = reduce ? 0.6 : 1;
  const sprites: SpriteSpec[] = [
    { sprite: 'fx.p.dust', life: 320, keys: [{ t: 0, x: 1, sx: 0.35, sy: 0.35, a: 0.95 }, { t: 0.35, x: 4, sx: 0.8, sy: 0.7, a: 0.8 }, { t: 1, x: 7, y: reduce ? 0 : -3, sx: 1.05, sy: 0.9, a: 0 }], tint: SAND },
    { sprite: 'fx.p.disc', life: 380, keys: [{ t: 0, sx: 0.14, sy: 0.14, a: 0.9 }, { t: 0.7, sx: 0.14, sy: 0.14, a: 0.8 }, { t: 1, sx: 0.14, sy: 0.14, a: 0 }], tint: 0x4e4436 },
  ];
  const particles: ParticleSpec[] = [];
  if (!lite) {
    particles.push({ ...k.dust(3, 0.45), tint: SAND, angle: [-60, 10], speed: [50 * v, 100 * v], drag: 3, life: [240, 380] });
    particles.push({ ...k.chunks(3, 'fx.p.chunk'), tint: SAND_DARK, speed: [20 * v, 50 * v], angle: [40, 110], gravity: 500, scale: [0.35, 0.3], life: [260, 380], spin: [0, 0] });
  }
  return { id: `fx.sand_glance${lite ? '/lite' : ''}${reduce ? '/reduce' : ''}`, durationMs: 400, sprites, particles };
}

/**
 * `fx.emp_switch` `{ dx, dy }` from the EMP troop (at the origin) to a hardlight wall it switches off (at dx, dy, lu): a
 * jagged arc in the EMP's own violet (never the wall's mint) that strikes the wall, flickers twice and goes, with a
 * small ring where it lands.
 */
class EmpSwitchFx implements CustomFx {
  private t = 0;
  private readonly links: Sprite[] = [];
  private readonly end: Sprite;
  private readonly dx: number;
  private readonly dy: number;
  private readonly n: number;
  private readonly reduce: boolean;
  private seed = 0;
  done = false;

  constructor(private readonly ctx: CustomFxContext) {
    const o = ctx.o;
    this.dx = o['dx'] ?? 60;
    this.dy = o['dy'] ?? 0;
    this.reduce = flag(o, 'reduce');
    const len = Math.hypot(this.dx, this.dy);
    this.n = Math.max(3, Math.min(14, Math.round(len / 14)));
    for (let i = 0; i < this.n; i++) {
      const s = ctx.sprite('fx.sig.p.zap');
      s.tint = i % 2 === 0 ? EMP_ARC : EMP_CORE;
      this.links.push(s);
    }
    this.end = ctx.sprite('fx.p.ring');
    this.end.tint = EMP_CORE;
    ctx.layer.addChild(...this.links, this.end);
    this.lay();
    this.update(0);
  }

  /** A new zig-zag through the same two ends (Reduce motion keeps one). */
  private lay(): void {
    const r = this.ctx.rng;
    const len = Math.hypot(this.dx, this.dy) || 1;
    const nx = -this.dy / len;
    const ny = this.dx / len;
    const pts: [number, number][] = [[0, 0]];
    for (let i = 1; i < this.n; i++) {
      const q = i / this.n;
      const off = (r.next() - 0.5) * Math.min(18, len * 0.22) * Math.sin(q * Math.PI);
      pts.push([this.dx * q + nx * off, this.dy * q + ny * off - Math.sin(q * Math.PI) * len * 0.12]);
    }
    pts.push([this.dx, this.dy]);
    for (let i = 0; i < this.n; i++) {
      const [x0, y0] = pts[i] as [number, number];
      const [x1, y1] = pts[i + 1] as [number, number];
      const s = this.links[i] as Sprite;
      s.position.set(x0, y0);
      s.rotation = Math.atan2(y1 - y0, x1 - x0);
      s.scale.set(Math.hypot(x1 - x0, y1 - y0) / 10, 1.8);
    }
    this.seed++;
  }

  update(dtMs: number): void {
    if (this.done) return;
    this.t += dtMs;
    // strike (0-60 ms), two flickers with a fresh path, gone by 300 ms
    const t = this.t;
    if (!this.reduce && ((t >= 110 && this.seed === 1) || (t >= 190 && this.seed === 2))) this.lay();
    const on = t < 70 || (t >= 110 && t < 160) || (t >= 190 && t < 240);
    const a = this.reduce ? Math.max(0, 1 - t / 300) : on ? 1 - t / 400 : 0;
    const head = Math.min(1, t / 60);
    for (let i = 0; i < this.n; i++) {
      const s = this.links[i] as Sprite;
      s.visible = i / this.n <= head;
      s.alpha = a;
    }
    const e = Math.min(1, Math.max(0, (t - 50) / 220));
    this.end.position.set(this.dx, this.dy);
    this.end.scale.set(0.3 + 0.9 * e, (0.3 + 0.9 * e) * 0.9);
    this.end.alpha = t < 50 ? 0 : (1 - e) * 0.9;
    if (t >= 300) {
      for (const s of this.links) s.visible = false;
      this.end.visible = false;
      this.done = true;
    }
  }

  destroy(): void {
    for (const s of this.links) s.destroy();
    this.end.destroy();
  }
}

/**
 * `fx.hardlight_dead` (loop) while a hardlight Cover is switched off (REVIEW-D3V 4: an off look for the whole window).
 *
 * - `{ screenW, screenH }` (the troop holds its wall as a screen in the art; placed on the glass's centre, lu): the glass
 *   goes dead dark over the flicker-out and stays dark: charcoal with a crawl of static across it, now and then a
 *   stutter of mint as it fails to boot, and its foot (the emitter) spitting a weak spark. Lite: the dark glass and one
 *   still line of static; Reduce motion: the dark glass and still static, no stutter or sparks. `part: 2` draws only the
 *   emitter's glow and sparks, for a screen whose glass is `HardlightGlassFx` (`part: 1`: the face as drawn on each
 *   frame of the art, REVIEW-D3V 4).
 * - `{ heightLu }` (the view draws the wall, `tuning.drop3.hardlightPanel`; placed at the wall's foot): a weak glow and
 *   sparks at the emitter, and the wall's ghost stuttering in now and then (it is off, not gone).
 */
class HardlightDeadFx implements CustomFx {
  private t = 0;
  private acc = 0;
  private outT = -1;
  private staticAcc = 0;
  /** Ends by itself after `durationMs` when the caller passes one. */
  private readonly life: number;
  private readonly glow: Sprite;
  private readonly ghost: Sprite;
  private readonly glass: Sprite | null = null;
  private readonly lines: Sprite[] = [];
  private readonly motes: Motes;
  private readonly h: number;
  private readonly w: number;
  private readonly screen: boolean;
  /** Whether it draws a screen's glass (static, stutter) besides its emitter (glow, sparks); a view-drawn wall has both. */
  private readonly glassPart: boolean;
  /** Where in its 1.1 s beat the glass's failed boot falls (ms). */
  private readonly phase: number;
  private readonly dir: 1 | -1;
  private readonly lite: boolean;
  private readonly reduce: boolean;
  done = false;

  constructor(private readonly ctx: CustomFxContext) {
    const o = ctx.o;
    this.screen = (o['screenW'] ?? 0) > 0 && (o['screenH'] ?? 0) > 0;
    this.w = this.screen ? glassStep(o['screenW'], 16) : 0;
    this.h = this.screen ? glassStep(o['screenH'], 40) : Math.max(30, Math.min(160, o['heightLu'] ?? 70));
    this.dir = dirOf(o);
    this.lite = flag(o, 'lite');
    this.reduce = flag(o, 'reduce');
    this.glassPart = !this.screen || (o['part'] ?? 0) !== 2;
    this.ghost = ctx.sprite(this.screen ? 'fx.sig.p.glass' : 'fx.sig.p.panel');
    this.glow = ctx.sprite('fx.p.glow');
    this.glow.tint = HARDLIGHT;
    if (this.screen) {
      this.ghost.tint = HARDLIGHT;
      this.ghost.visible = this.glassPart;
      if (this.glassPart) {
        this.glass = ctx.sprite('fx.sig.p.glass');
        this.glass.tint = GLASS_DEAD;
        for (let i = 0; i < (this.lite ? 1 : 3); i++) {
          const l = ctx.sprite('fx.sig.p.dash');
          l.tint = i === 1 ? HARDLIGHT_EDGE : 0xb8c4c8;
          this.lines.push(l);
        }
        ctx.layer.addChild(this.glass, ...this.lines, this.ghost, this.glow);
      } else ctx.layer.addChild(this.ghost, this.glow);
    } else ctx.layer.addChild(this.ghost, this.glow);
    this.motes = new Motes(ctx);
    // two walls switched off by one pulse fail to boot each on its own beat, never in step
    this.phase = Math.floor(ctx.rng.next() * 1100);
    if (flag(o, 'out')) this.outT = 0;
    this.life = o['durationMs'] ?? 0;
    this.update(0);
  }

  update(dtMs: number): void {
    if (this.done) return;
    if (this.outT < 0 && this.life > 0 && this.t >= this.life) this.outT = 0;
    this.t += dtMs;
    let fade = 1;
    if (this.outT >= 0) {
      this.outT += dtMs;
      fade = Math.max(0, 1 - this.outT / 120);
    }
    if (this.screen) this.updateScreen(dtMs, fade);
    else this.updateWall(fade);
    if (!this.lite && !this.reduce && this.outT < 0) {
      this.acc += dtMs;
      const r = this.ctx.rng;
      const every = this.screen ? 380 : 450;
      while (this.acc >= every) {
        this.acc -= every;
        const a = -Math.PI / 2 + (r.next() - 0.5) * 1.8;
        const v = 40 + r.next() * 50;
        const x = this.screen ? (r.next() - 0.5) * this.w * 0.8 : 0;
        const y = this.screen ? this.h * 0.5 : -this.h * 0.05;
        this.motes.add('fx.p.spark', { x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: 300, life: 140 + r.next() * 90, s0: 0.5, s1: 0.2, a0: 1, a1: 0, rot: a }, HARDLIGHT_EDGE, true);
      }
    }
    this.motes.update(dtMs);
    if (fade <= 0 && this.motes.empty) {
      this.ghost.visible = false;
      this.glow.visible = false;
      if (this.glass) this.glass.visible = false;
      for (const l of this.lines) l.visible = false;
      this.done = true;
    }
  }

  /** The art's screen: the glass goes dark over the flicker-out (300-650 ms) and holds, with static and stutters. */
  private updateScreen(dtMs: number, fade: number): void {
    const sx = this.w / 10;
    const sy = this.h / 10;
    const dark = this.reduce ? Math.min(1, this.t / 300) : Math.max(0, Math.min(1, (this.t - 300) / 350));
    const still = this.lite || this.reduce;
    // the dead emitter at the glass's foot: a weak glow (Lite, Reduce motion: steady)
    this.glow.position.set(0, this.h * 0.5);
    this.glow.scale.set((this.w / 20) * 0.9, 0.28);
    this.glow.alpha = (0.3 + (still ? 0 : 0.12 * Math.sin(this.t / 90))) * dark * fade;
    const glass = this.glass;
    if (!glass) return;
    // a stutter every 1.1 s: the glass flicks back to a weak mint for two frames (it tries to boot and fails)
    const ph = (this.t + this.phase) % 1100;
    const stutter = !this.lite && !this.reduce && this.t > 900 && ph < 70 ? (ph < 35 ? 1 : 0.5) : 0;
    glass.scale.set(sx, sy);
    glass.alpha = 0.86 * dark * (1 - 0.55 * stutter) * fade;
    this.ghost.scale.set(sx, sy);
    this.ghost.alpha = 0.4 * stutter * fade;
    // the static: thin lines across the glass that jump to a new height every 80 ms (still with Reduce motion or Lite)
    this.staticAcc += dtMs;
    const jump = !still && this.staticAcc >= 80;
    if (jump) this.staticAcc = 0;
    for (let i = 0; i < this.lines.length; i++) {
      const l = this.lines[i] as Sprite;
      if (jump || l.y === 0) {
        const q = still ? (i + 1) / (this.lines.length + 1) : this.ctx.rng.next();
        l.position.set(0, (q - 0.5) * this.h * 0.86);
      }
      l.scale.set((this.w * 0.82) / 6, i === 1 ? 0.9 : 0.6);
      l.alpha = (0.32 + (still ? 0 : 0.18 * Math.sin(this.t / 40 + i * 2))) * dark * fade;
    }
  }

  /** The view-drawn wall: its ghost stutters in for a frame or two every 900 ms (not with Reduce motion or in Lite). */
  private updateWall(fade: number): void {
    const k = (this.h * 0.82) / 56;
    const ph = this.t % 900;
    const stutter = !this.lite && !this.reduce && this.t > 500 && ph < 90 ? (ph < 40 ? 0.35 : ph > 60 ? 0.2 : 0) : 0;
    this.ghost.position.set(0, -this.h * 0.45);
    this.ghost.scale.set(k * 0.8 * this.dir, k);
    this.ghost.alpha = stutter * fade;
    this.glow.position.set(0, -this.h * 0.05);
    this.glow.scale.set(0.45, 0.3);
    this.glow.alpha = (0.28 + (this.lite || this.reduce ? 0 : 0.1 * Math.sin(this.t / 90))) * fade;
  }

  destroy(): void {
    this.ghost.destroy();
    this.glow.destroy();
    this.glass?.destroy();
    for (const l of this.lines) l.destroy();
    this.motes.destroy();
  }
}

/** A dead glass's failed boot lasts this long (ms). */
const BOOT_TRY_MS = 140;
/** The most parts a face is drawn as (its glass, a blade or an arm splitting it, the lit rim's and highlight's parts). */
export const GLASS_MAX_PARTS = 8;
/** The most points a part of a face has. */
export const GLASS_MAX_POINTS = 64;
/** The dead glass's darker rim (lu, half of it past the face's edge). */
const GLASS_RIM_LU = 1.2;

/**
 * `fx.hardlight_dead` `{ part: 1, pn, pc0.., p0.., rx, ry, rw, rh, rl, t0, phase }`: a held screen's dead glass on the
 * face as the art draws it on one frame (REVIEW-D3V 4). The face is `pn` polygons of `pc<i>` points (`p<k>`: x along the
 * facing, y up from the feet, lu): the view puts the root on the body's feet, turned and facing with the body, and plays
 * it again whenever the frame on screen changes, with `t0` the time since the switch-off, so the glass goes on where it
 * was. Charcoal glass that goes dead over the flicker-out (300-650 ms) and holds; static across it, along the face's
 * lean (`rl`, degrees) inside its rect (`rx`, `ry`, `rw`, `rh`), cut to the face; a failed boot every 1.1 s on its own
 * beat (`phase`): a line of mint that climbs from the emitter and dies, while the glass stays dark. It stops at
 * whatever the art draws in front of the face (a blade, an arm), since the face's polygons do; its edge is a darker rim
 * (`GLASS_RIM_LU`). Lite: one still line of static; Reduce motion: still static, no failed boot.
 */
class HardlightGlassFx implements CustomFx {
  private t: number;
  private outT = -1;
  private staticAcc = 0;
  private readonly polys: number[][] = [];
  private readonly glass = new Graphics();
  private readonly ghost = new Graphics();
  private readonly lines = new Graphics();
  private readonly levels: number[] = [];
  private readonly rect: { x: number; y: number; w: number; h: number; c: number; s: number };
  private readonly phase: number;
  private readonly lite: boolean;
  private readonly reduce: boolean;
  done = false;

  constructor(private readonly ctx: CustomFxContext) {
    const o = ctx.o;
    this.lite = flag(o, 'lite');
    this.reduce = flag(o, 'reduce');
    this.t = Math.max(0, o['t0'] ?? 0);
    this.phase = o['phase'] ?? 0;
    let k = 0;
    for (let i = 0; i < Math.min(GLASS_MAX_PARTS, o['pn'] ?? 0); i++) {
      const n = Math.min(GLASS_MAX_POINTS, o[`pc${i}`] ?? 0);
      const poly: number[] = [];
      // (y up in the table, down on the layer)
      for (let j = 0; j < n; j++, k++) poly.push(o[`p${2 * k}`] ?? 0, -(o[`p${2 * k + 1}`] ?? 0));
      if (poly.length >= 6) this.polys.push(poly);
    }
    const lean = ((o['rl'] ?? 0) * Math.PI) / 180;
    this.rect = { x: o['rx'] ?? 0, y: -(o['ry'] ?? 0), w: o['rw'] ?? 16, h: o['rh'] ?? 28, c: Math.cos(lean), s: Math.sin(lean) };
    for (const p of this.polys) {
      // a darker rim on the glass's edge (its stroke over its fill), which also swallows the lit fringe the art's own
      // filtering leaves just past the face (REVIEW-D3V round 4 N1)
      this.glass.poly(p).fill(0xffffff).stroke({ width: GLASS_RIM_LU, color: 0xffffff, alignment: 0.5, join: 'miter', miterLimit: 2 });
      this.ghost.poly(p).fill(0xffffff);
    }
    this.glass.tint = GLASS_DEAD;
    this.ghost.tint = HARDLIGHT;
    const n = this.lite ? 1 : 3;
    for (let i = 0; i < n; i++) this.levels.push((i + 1) / (n + 1));
    ctx.layer.addChild(this.glass, this.lines, this.ghost);
    if (flag(o, 'out')) this.outT = 0;
    this.update(0);
  }

  update(dtMs: number): void {
    if (this.done) return;
    this.t += dtMs;
    let fade = 1;
    if (this.outT >= 0) {
      this.outT += dtMs;
      fade = Math.max(0, 1 - this.outT / 120);
    }
    const still = this.lite || this.reduce;
    const dark = this.reduce ? Math.min(1, this.t / 300) : Math.max(0, Math.min(1, (this.t - 300) / 350));
    // the failed boot: a line of mint climbs from the emitter a third of the way up and dies (the dark holds: the screen
    // never reads as on again before its boot-up)
    const ph = (this.t + this.phase) % 1100;
    const boot = !still && this.t > 900 && ph < BOOT_TRY_MS ? ph / BOOT_TRY_MS : -1;
    this.glass.alpha = 0.86 * dark * fade;
    this.ghost.alpha = boot >= 0 ? 0.12 * (1 - boot) * fade : 0;
    // the static: thin lines across the face, along its lean, that jump to a new height every 80 ms
    this.staticAcc += dtMs;
    if (!still && (this.staticAcc >= 80 || dtMs === 0)) {
      this.staticAcc = 0;
      for (let i = 0; i < this.levels.length; i++) this.levels[i] = this.ctx.rng.next();
    }
    const r = this.rect;
    this.lines.clear();
    const n = this.levels.length;
    for (let i = 0; i < n + (boot >= 0 ? 1 : 0); i++) {
      const tried = i === n;
      const v = tried ? r.h * (0.46 - 0.34 * boot) : ((this.levels[i] ?? 0.5) - 0.5) * r.h * 0.86;
      const a = tried ? 0.85 * (1 - boot * boot) * fade : (0.32 + (still ? 0 : 0.18 * Math.sin(this.t / 40 + i * 2))) * dark * fade;
      if (a <= 0.01) continue;
      const thick = tried ? 1.6 : i === 1 ? 1.4 : 0.95;
      const color = tried ? HARDLIGHT_RIM : i === 1 ? HARDLIGHT_EDGE : 0xb8c4c8;
      for (const [s0, s1] of this.cut(v, r.w * (tried ? 0.5 : 0.41))) {
        const ax = r.x - v * r.s;
        const ay = r.y + v * r.c;
        const nx = (-r.s * thick) / 2;
        const ny = (r.c * thick) / 2;
        const x0 = ax + s0 * r.c;
        const y0 = ay + s0 * r.s;
        const x1 = ax + s1 * r.c;
        const y1 = ay + s1 * r.s;
        this.lines.poly([x0 - nx, y0 - ny, x1 - nx, y1 - ny, x1 + nx, y1 + ny, x0 + nx, y0 + ny]).fill({ color, alpha: a });
      }
    }
    if (fade <= 0) {
      this.glass.visible = false;
      this.ghost.visible = false;
      this.lines.visible = false;
      this.done = true;
    }
  }

  /**
   * The spans (along the face's lean, from the rect's centre, within `half`) where a line `v` across the face lies on
   * the face: its crossings with every polygon's edges, paired inside to outside.
   */
  private cut(v: number, half: number): [number, number][] {
    const r = this.rect;
    const ax = r.x - v * r.s;
    const ay = r.y + v * r.c;
    const out: [number, number][] = [];
    for (const p of this.polys) {
      const hits: number[] = [];
      for (let i = 0; i < p.length; i += 2) {
        const x0 = (p[i] as number) - ax;
        const y0 = (p[i + 1] as number) - ay;
        const x1 = (p[(i + 2) % p.length] as number) - ax;
        const y1 = (p[(i + 3) % p.length] as number) - ay;
        // the edge in the line's frame: d along the normal; where it changes sign, the line crosses
        const d0 = -x0 * r.s + y0 * r.c;
        const d1 = -x1 * r.s + y1 * r.c;
        if (d0 > 0 === d1 > 0) continue;
        const k = d0 / (d0 - d1);
        hits.push((x0 + (x1 - x0) * k) * r.c + (y0 + (y1 - y0) * k) * r.s);
      }
      hits.sort((a, b) => a - b);
      for (let i = 0; i + 1 < hits.length; i += 2) {
        const s0 = Math.max(-half, hits[i] as number);
        const s1 = Math.min(half, hits[i + 1] as number);
        if (s1 - s0 > 0.6) out.push([s0, s1]);
      }
    }
    return out;
  }

  destroy(): void {
    this.glass.destroy();
    this.ghost.destroy();
    this.lines.destroy();
  }
}

// ---------------------------------------------------------------------------------------------
// fx.primed (custom: one shared glint at a primed card's anchor while its cycle is ready; the view keeps it at a
// constant screen size)

class PrimedFx implements CustomFx {
  private t = 0;
  private readonly halo: Sprite;
  private readonly star: Sprite;
  private readonly flare: Sprite;
  private out: boolean;
  /** A loop ends by itself after `durationMs` when the caller passes one (the overlay retires it with `out`). */
  private readonly life: number;
  private readonly still: boolean;
  private readonly reduce: boolean;
  private readonly phase: number;
  done = false;

  /**
   * The signal-magenta star in its ink rim (`fx.sig.p.primed`, REVIEW-D3V 3) over a dark halo, so it reads on pale sky,
   * silver airframes and a busy lane alike; a white flare crosses it on each twinkle.
   */
  constructor(ctx: CustomFxContext) {
    const o = ctx.o;
    this.out = flag(o, 'out');
    this.life = o['durationMs'] ?? 0;
    this.reduce = flag(o, 'reduce');
    // Lite: a static sprite; Reduce motion: a static glint (A18.17.18)
    this.still = flag(o, 'lite') || this.reduce;
    // each card twinkles on its own beat (the view passes the unit id), so a row of them never blinks in step
    this.phase = ((o['seed'] ?? 0) * 397) % 1600;
    this.halo = ctx.sprite('fx.p.glow');
    this.halo.tint = SIGNAL_INK;
    this.star = ctx.sprite('fx.sig.p.primed');
    this.flare = ctx.sprite('fx.p.glint');
    this.flare.tint = WHITE;
    ctx.layer.addChild(this.halo, this.star, this.flare);
    this.update(0);
  }

  update(dtMs: number): void {
    if (this.done) return;
    if (!this.out && this.life > 0 && this.t >= this.life) {
      this.out = true;
      this.t = 0;
    }
    this.t += dtMs;
    let k: number;
    let a: number;
    if (this.out) {
      const u = Math.min(1, this.t / 160);
      k = 1 - 0.6 * u;
      a = 1 - u;
      if (u >= 1) this.done = true;
    } else {
      // it pops in with a small overshoot (Reduce motion: it fades in)
      const u = Math.min(1, this.t / 200);
      k = this.reduce ? 1 : u < 0.6 ? 1.3 * easeOut(u / 0.6) : 1.3 - 0.3 * easeOut((u - 0.6) / 0.4);
      a = Math.min(1, this.t / (this.reduce ? 150 : 60));
    }
    // a twinkle every 1.6 s: the star swells and turns an eighth, a white flare crosses it (none when still)
    let tw = 0;
    if (!this.still && !this.out && this.t > 200) {
      const p = ((this.t + this.phase) % 1600) / 1600;
      tw = p < 0.18 ? Math.sin((p / 0.18) * Math.PI) : 0;
    }
    this.halo.scale.set(k * 1.45);
    this.halo.alpha = a * 0.55;
    this.star.scale.set(k * (1 + 0.22 * tw));
    this.star.rotation = this.still ? 0 : tw * (Math.PI / 8);
    this.star.alpha = a;
    this.flare.scale.set(k * (0.5 + 0.6 * tw));
    this.flare.rotation = Math.PI / 4;
    this.flare.alpha = a * 0.95 * tw;
  }

  destroy(): void {
    this.halo.destroy();
    this.star.destroy();
    this.flare.destroy();
  }
}

/** Every concrete drop-3 variant recipe (the colour-rule test runs over them). */
export function signatureVariantRecipes3(k: FxKit): FxRecipe[] {
  const out: FxRecipe[] = [];
  for (const lite of [false, true]) {
    for (const reduce of [false, true]) {
      out.push(fuseHandRecipe(lite, reduce), hardlightGlanceRecipe(k, lite, reduce), sandGlanceRecipe(k, lite, reduce));
      for (let size = 0; size < SIG_SIZES.length; size++) out.push(fuseFireRecipe(k, size, lite, reduce), fuseDudRecipe(k, size, lite, reduce));
      for (const r of [30, 40, 60]) out.push(fuseGroundRecipe(k, r, lite, reduce));
      for (const half of [50, 60]) out.push(diveBombRecipe(k, half, lite, reduce), diveSpoiledRecipe(k, half, lite, reduce));
      for (const h of [70, 110]) out.push(hardlightOffRecipe(h, lite, reduce), hardlightOnRecipe(k, h, lite, reduce));
      out.push(hardlightOffScreenRecipe(16, 42, lite, reduce), hardlightOnScreenRecipe(k, 16, 42, lite, reduce));
    }
  }
  return out;
}

/** The drop-3 effect ids (A18.17.18, PLAN-3 6.6) and the view's own loops (the wall, the dead emitter, the hand). */
export const SIGNATURE_FX_IDS_3 = [
  'fx.fuse_charge',
  'fx.fuse_blast',
  'fx.fuse_dud',
  'fx.fuse_hand',
  'fx.dive_shadow',
  'fx.strafe_line',
  'fx.dive_bomb',
  'fx.strafe_stitch',
  'fx.dive_spoiled',
  'fx.hardlight_glance',
  'fx.sand_glance',
  'fx.hardlight_panel',
  'fx.hardlight_off',
  'fx.hardlight_dead',
  'fx.hardlight_on',
  'fx.emp_switch',
  'fx.primed',
] as const;

function signatureFxRecipes3(k: FxKit, cached: (key: string, make: () => FxRecipe) => FxRecipe): FxRecipe[] {
  const motion = (o: Opts): [boolean, boolean] => [flag(o, 'lite'), flag(o, 'reduce')];
  const heightOf = (o: Opts): number => Math.round(Math.max(30, Math.min(160, o['heightLu'] ?? 70)) / 10) * 10;
  const one = (id: string, durationMs: number, key: (o: Opts, lite: boolean, reduce: boolean) => [string, () => FxRecipe], at?: (o: Opts) => [number, number]): FxRecipe => ({
    id,
    durationMs,
    maxInstances: 1,
    custom: (ctx) => {
      const [lite, reduce] = motion(ctx.o);
      const [ck, make] = key(ctx.o, lite, reduce);
      const [x, y] = at ? at(ctx.o) : [0, 0];
      ctx.play(cached(ck, make), x, y);
      return NOTHING;
    },
  });
  return [
    { id: 'fx.fuse_charge', durationMs: 2000, maxInstances: 1, loops: true, custom: (ctx) => new FuseChargeFx(ctx) },
    one('fx.fuse_hand', 220, (_o, lite, reduce) => [`fuseHand|${lite}|${reduce}`, () => fuseHandRecipe(lite, reduce)]),
    {
      id: 'fx.fuse_blast',
      durationMs: 1000,
      maxInstances: 1,
      custom: (ctx) => {
        const [lite, reduce] = motion(ctx.o);
        const r = radiusStep(ctx.o['radius'], 20, 120, 40);
        const size = code(ctx.o, 'size', SIG_SIZES.length);
        const lift = Math.max(0, Math.min(140, ctx.o['lift'] ?? (SIZE_H[size] ?? 96) * 0.55));
        ctx.play(cached(`fuseGround|${r}|${lite}|${reduce}`, () => fuseGroundRecipe(k, r, lite, reduce)), 0, 0);
        ctx.play(cached(`fuseFire|${size}|${lite}|${reduce}`, () => fuseFireRecipe(k, size, lite, reduce)), 0, -lift);
        return NOTHING;
      },
    },
    one('fx.fuse_dud', 900, (o, lite, reduce) => {
      const size = code(o, 'size', SIG_SIZES.length);
      return [`fuseDud|${size}|${lite}|${reduce}`, () => fuseDudRecipe(k, size, lite, reduce)];
    }),
    { id: 'fx.dive_shadow', durationMs: 2000, maxInstances: 1, loops: true, custom: (ctx) => new DiveShadowFx(ctx) },
    { id: 'fx.strafe_line', durationMs: 2000, maxInstances: 1, loops: true, custom: (ctx) => new StrafeLineFx(ctx) },
    one('fx.dive_bomb', 1200, (o, lite, reduce) => {
      const h = radiusStep(o['halfLu'], 20, 150, 50);
      return [`diveBomb|${h}|${lite}|${reduce}`, () => diveBombRecipe(k, h, lite, reduce)];
    }),
    { id: 'fx.strafe_stitch', durationMs: 1600, maxInstances: 1, custom: (ctx) => new StrafeStitchFx(ctx) },
    one('fx.dive_spoiled', 420, (o, lite, reduce) => {
      const h = radiusStep(o['halfLu'], 20, 150, 50);
      return [`diveSpoiled|${h}|${lite}|${reduce}`, () => diveSpoiledRecipe(k, h, lite, reduce)];
    }),
    {
      id: 'fx.hardlight_glance',
      durationMs: 260,
      maxInstances: 1,
      custom: (ctx) => {
        const [lite, reduce] = motion(ctx.o);
        // the ripple faces the shooter: the recipe faces +x, so it plays against the shot (as `fx.cover_glance`)
        ctx.play(cached(`hlGlance|${lite}|${reduce}`, () => hardlightGlanceRecipe(k, lite, reduce)), 0, 0, { dir: -dirOf(ctx.o) });
        return NOTHING;
      },
    },
    {
      id: 'fx.sand_glance',
      durationMs: 400,
      maxInstances: 1,
      custom: (ctx) => {
        const [lite, reduce] = motion(ctx.o);
        ctx.play(cached(`sandGlance|${lite}|${reduce}`, () => sandGlanceRecipe(k, lite, reduce)), 0, 0, { dir: -dirOf(ctx.o) });
        return NOTHING;
      },
    },
    { id: 'fx.hardlight_panel', durationMs: 600_000, maxInstances: 1, loops: true, custom: (ctx) => new HardlightPanelFx(ctx) },
    one('fx.hardlight_off', 480, (o, lite, reduce) => {
      if ((o['screenW'] ?? 0) > 0) {
        const [w, h] = [glassStep(o['screenW'], 16), glassStep(o['screenH'], 40)];
        return [`hlOffScreen|${w}|${h}|${lite}|${reduce}`, () => hardlightOffScreenRecipe(w, h, lite, reduce)];
      }
      const h = heightOf(o);
      return [`hlOff|${h}|${lite}|${reduce}`, () => hardlightOffRecipe(h, lite, reduce)];
    }),
    { id: 'fx.hardlight_dead', durationMs: 600_000, maxInstances: 1, loops: true, custom: (ctx) => (ctx.o['part'] === 1 ? new HardlightGlassFx(ctx) : new HardlightDeadFx(ctx)) },
    one('fx.hardlight_on', 300, (o, lite, reduce) => {
      if ((o['screenW'] ?? 0) > 0) {
        const [w, h] = [glassStep(o['screenW'], 16), glassStep(o['screenH'], 40)];
        return [`hlOnScreen|${w}|${h}|${lite}|${reduce}`, () => hardlightOnScreenRecipe(k, w, h, lite, reduce)];
      }
      const h = heightOf(o);
      return [`hlOn|${h}|${lite}|${reduce}`, () => hardlightOnRecipe(k, h, lite, reduce)];
    }),
    { id: 'fx.emp_switch', durationMs: 300, maxInstances: 1, custom: (ctx) => new EmpSwitchFx(ctx) },
    { id: 'fx.primed', durationMs: 600_000, maxInstances: 1, loops: true, custom: (ctx) => new PrimedFx(ctx) },
  ];
}

// ---------------------------------------------------------------------------------------------
// The recipes

/** Every concrete variant recipe the signature effects can play (the colour-rule test runs over them). */
export function signatureVariantRecipes(k: FxKit): FxRecipe[] {
  const out: FxRecipe[] = [];
  for (const lite of [false, true]) {
    for (const reduce of [false, true]) {
      for (let size = 0; size < SIG_SIZES.length; size++) {
        out.push(chargeHitRecipe(k, size, lite, reduce));
        out.push(shoveDustRecipe(k, size, 20, lite, reduce));
        for (let mat = 0; mat < SIG_MATS.length; mat++) for (const pop of [false, true]) out.push(shatterRecipe(k, mat, pop, size, lite, reduce));
      }
      for (let mat = 0; mat < SIG_MATS.length; mat++) out.push(glanceRecipe(k, mat, lite, reduce, false));
      out.push(glanceRecipe(k, 2, lite, reduce, true));
      for (let tier = 0; tier < 4; tier++) for (const hide of [false, true]) out.push(clinkRecipe(k, hide, tier, lite, reduce));
      for (let v = 0; v < SIG_WAR_CRIES.length; v++) out.push(warCryRingRecipe(k, v, 200, lite, reduce), warCryShoutRecipe(v, lite, reduce));
      out.push(tortoiseLockRecipe(k, lite, reduce));
      out.push(fizzleRecipe(lite, reduce));
      if (!lite) out.push(dazeRecipe(reduce));
    }
  }
  out.push(...signatureVariantRecipes2(k));
  out.push(...signatureVariantRecipes3(k));
  return out;
}

/** The ids of the signature effects (PLAN section 6) plus the glyph and state-icon players. */
export const SIGNATURE_FX_IDS = [
  'fx.momentum_trail',
  'fx.charge_hit',
  'fx.cover_glance',
  'fx.cover_arc',
  'fx.hardened_clink',
  'fx.shatter',
  'fx.aim_line',
  'fx.shove_dust',
  'fx.war_cry_ring',
  'fx.raider_trail',
  'fx.plunder_coins',
  'fx.formation_band',
  'fx.shield_glance',
  'fx.tortoise_lock',
  'fx.formation_glyph',
  'fx.state_icon',
  // F1 (the fix round before the switch-on, PLAN section 10.3): the Cover zone, a spoiled swing's fizzle, the daze
  'fx.cover_zone',
  'fx.swing_fizzle',
  'fx.stagger_daze',
] as const;

/**
 * The signature recipes. Each one-shot is one complete effect sized by its options, so a multi-count emit draws it
 * once (`maxInstances: 1`); the loops (trails, band, glyphs) are custom players the view ends.
 */
export function signatureFxRecipes(k: FxKit): FxRecipe[] {
  const cache = new Map<string, FxRecipe>();
  const cached = (key: string, make: () => FxRecipe): FxRecipe => {
    let r = cache.get(key);
    if (!r) {
      r = make();
      cache.set(key, r);
    }
    return r;
  };
  const motion = (o: Opts): [boolean, boolean] => [flag(o, 'lite'), flag(o, 'reduce')];
  return [
    { id: 'fx.momentum_trail', durationMs: 300, maxInstances: 1, custom: (ctx) => new TrailFx(ctx, false) },
    {
      id: 'fx.charge_hit',
      durationMs: 420,
      maxInstances: 1,
      custom: (ctx) => {
        const size = code(ctx.o, 'size', SIG_SIZES.length);
        const [lite, reduce] = motion(ctx.o);
        ctx.play(cached(`charge|${size}|${lite}|${reduce}`, () => chargeHitRecipe(k, size, lite, reduce)), 0, 0);
        return NOTHING;
      },
    },
    {
      id: 'fx.cover_glance',
      durationMs: 430,
      maxInstances: 1,
      custom: (ctx) => {
        const mat = code(ctx.o, 'mat', SIG_MATS.length);
        const [lite, reduce] = motion(ctx.o);
        const dir = dirOf(ctx.o);
        // the shield face lights toward the shooter: the recipe faces +x, so it plays against the shot
        ctx.play(cached(`glance|${mat}|${lite}|${reduce}`, () => glanceRecipe(k, mat, lite, reduce, false)), 0, 0, { dir: -dir });
        return new FlipFx(ctx, dir, code(ctx.o, 'shot', SIG_SHOTS.length), reduce);
      },
    },
    {
      id: 'fx.shield_glance',
      durationMs: 430,
      maxInstances: 1,
      custom: (ctx) => {
        const [lite, reduce] = motion(ctx.o);
        const dir = dirOf(ctx.o);
        ctx.play(cached(`legion|${lite}|${reduce}`, () => glanceRecipe(k, 2, lite, reduce, true)), 0, 0, { dir: -dir });
        // an arrow that sticks in the shield (the mapper's `stick`) does not flip off; Lite flips none (item 45 4.1)
        return flag(ctx.o, 'stick') || lite ? NOTHING : new FlipFx(ctx, dir, code(ctx.o, 'shot', SIG_SHOTS.length), reduce);
      },
    },
    { id: 'fx.cover_arc', durationMs: 380, maxInstances: 1, custom: (ctx) => new CoverArcFx(ctx) },
    // F1: the Cover zone (a loop the view places, stretches and ends) and a spoiled swing's fizzle
    { id: 'fx.cover_zone', durationMs: 600_000, maxInstances: 1, loops: true, custom: (ctx) => new CoverZoneFx(ctx) },
    {
      id: 'fx.swing_fizzle',
      durationMs: 340,
      maxInstances: 1,
      custom: (ctx) => {
        const [lite, reduce] = motion(ctx.o);
        ctx.play(cached(`fizzle|${lite}|${reduce}`, () => fizzleRecipe(lite, reduce)), 0, 0);
        return NOTHING;
      },
    },
    {
      id: 'fx.stagger_daze',
      durationMs: 430,
      maxInstances: 1,
      custom: (ctx) => {
        const reduce = flag(ctx.o, 'reduce');
        ctx.play(cached(`daze|${reduce}`, () => dazeRecipe(reduce)), 0, 0);
        return NOTHING;
      },
    },
    {
      id: 'fx.hardened_clink',
      durationMs: 380,
      maxInstances: 1,
      custom: (ctx) => {
        const hide = code(ctx.o, 'mat', SIG_MATS.length) === 0;
        const tier = code(ctx.o, 'tier', 4);
        const [lite, reduce] = motion(ctx.o);
        ctx.play(cached(`clink|${hide}|${tier}|${lite}|${reduce}`, () => clinkRecipe(k, hide, tier, lite, reduce)), 0, 0);
        return NOTHING;
      },
    },
    {
      id: 'fx.shatter',
      durationMs: 700,
      maxInstances: 1,
      custom: (ctx) => {
        const mat = code(ctx.o, 'mat', SIG_MATS.length);
        const pop = flag(ctx.o, 'pop');
        const size = code(ctx.o, 'size', SIG_SIZES.length);
        const [lite, reduce] = motion(ctx.o);
        ctx.play(cached(`shatter|${mat}|${pop}|${size}|${lite}|${reduce}`, () => shatterRecipe(k, mat, pop, size, lite, reduce)), 0, 0);
        return NOTHING;
      },
    },
    { id: 'fx.aim_line', durationMs: 1400, maxInstances: 1, loops: true, custom: (ctx) => new AimReticleFx(ctx) },
    {
      id: 'fx.shove_dust',
      durationMs: 560,
      maxInstances: 1,
      custom: (ctx) => {
        const size = code(ctx.o, 'size', SIG_SIZES.length);
        const d = Math.round(Math.max(8, Math.min(40, ctx.o['distance'] ?? 20)) / 4) * 4;
        const [lite, reduce] = motion(ctx.o);
        ctx.play(cached(`shove|${size}|${d}|${lite}|${reduce}`, () => shoveDustRecipe(k, size, d, lite, reduce)), 0, 0);
        return NOTHING;
      },
    },
    {
      id: 'fx.war_cry_ring',
      durationMs: 720,
      maxInstances: 1,
      custom: (ctx) => {
        const variant = code(ctx.o, 'variant', SIG_WAR_CRIES.length);
        const r = Math.max(60, Math.min(260, Math.round((ctx.o['radius'] ?? 190) / RADIUS_STEP) * RADIUS_STEP));
        const head = Math.max(30, Math.min(220, ctx.o['heightLu'] ?? 64));
        const [lite, reduce] = motion(ctx.o);
        ctx.play(cached(`cry|${variant}|${r}|${lite}|${reduce}`, () => warCryRingRecipe(k, variant, r, lite, reduce)), 0, 0);
        ctx.play(cached(`shout|${variant}|${lite}|${reduce}`, () => warCryShoutRecipe(variant, lite, reduce)), 0, -head * 0.86);
        return NOTHING;
      },
    },
    { id: 'fx.raider_trail', durationMs: 320, maxInstances: 1, custom: (ctx) => new TrailFx(ctx, true) },
    PLUNDER_COINS,
    { id: 'fx.formation_band', durationMs: 600_000, maxInstances: 1, loops: true, custom: (ctx) => new BandFx(ctx) },
    {
      id: 'fx.tortoise_lock',
      durationMs: 600,
      maxInstances: 1,
      custom: (ctx) => {
        const [lite, reduce] = motion(ctx.o);
        // `break: 1`: the shell breaking (the shields swing out), else its lock rippling along it by `delayMs`
        const brk = flag(ctx.o, 'break');
        const recipe = brk ? cached(`break|${lite}|${reduce}`, () => tortoiseBreakRecipe(k, lite, reduce)) : cached(`lock|${lite}|${reduce}`, () => tortoiseLockRecipe(k, lite, reduce));
        return new DelayedFx(ctx, recipe, brk ? 0 : Math.max(0, Math.min(200, ctx.o['delayMs'] ?? 0)));
      },
    },
    {
      id: 'fx.formation_glyph',
      durationMs: 600_000,
      maxInstances: 1,
      loops: true,
      custom: (ctx) => new GlyphFx(ctx, formationGlyphPart(SIG_FORMATION_GLYPHS[code(ctx.o, 'kind', SIG_FORMATION_GLYPHS.length)] ?? 'shield'), false),
    },
    {
      id: 'fx.state_icon',
      durationMs: 600_000,
      maxInstances: 1,
      loops: true,
      custom: (ctx) => {
        const kind = SIG_STATE_ICONS[code(ctx.o, 'kind', SIG_STATE_ICONS.length)] ?? 'charging';
        return new GlyphFx(ctx, stateIconPart(kind), kind === 'charging');
      },
    },
    ...signatureFxRecipes2(k, cached),
    ...signatureFxRecipes3(k, cached),
  ];
}
