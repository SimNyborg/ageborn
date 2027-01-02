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
import type { Container, Sprite } from 'pixi.js';
import { arcBand, blob, circle, ellipse, join, limb, poly, rect, reversePath, rrect, star, transformPath, matCompose } from '../svg';
import { part } from '../parts/registry';
import type { PuppetDef } from '../types';
import type { FxKit } from './powerRecipes';
import { SPARK_TIER_SCALE } from './combat';
import type { CustomFx, CustomFxContext, FxRecipe, ParticleSpec, SpriteSpec } from './recipes';
import type { Drop3Fx } from './signatureRecipes3';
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

export type Opts = Readonly<Record<string, number>>;

/** An option read as a code in [0, n). */
export function code(o: Opts, key: string, n: number): number {
  const v = Math.round(o[key] ?? 0);
  return Number.isFinite(v) ? Math.max(0, Math.min(n - 1, v)) : 0;
}

export const flag = (o: Opts, key: string): boolean => (o[key] ?? 0) > 0;
export const dirOf = (o: Opts): 1 | -1 => ((o['dir'] ?? 1) < 0 ? -1 : 1);

/** A custom player that has nothing left to draw itself (its nested recipe plays as the view's sub-effect). */
export const NOTHING: CustomFx = { update: () => {}, done: true, destroy: () => {} };

/** Body scale by `size` (the effects are authored for infantry, about 68 lu tall). */
export const SIZE_K: readonly number[] = [0.85, 1.12, 1.45];
/** Body height (lu) by `size`, where speed lines and streaks sit. */
export const SIZE_H: readonly number[] = [62, 96, 150];

// Tints (A11 colour rule: pale, or desaturated under 40% where they sit in the team bands).
export const CREAM = 0xfff6e6;
export const WHITE = 0xffffff;
export const DUST = 0xe6dac2;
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
/**
 * DROP2-TELLS round 3 (drop-2 play review S3-3): a plate Shield Wall shows its second shield. The two Iron Mantlets
 * stand one behind the other, so a player only ever sees the front shield; while the wall stands, a second plate of
 * the same kind locks on top of it like a roof tile and the shield stands twice as high. Drawn after the Mantlet's own
 * sheet (its idle frame: a dark steel plate with an inked rim, a pale panel with a cog, a row of vents and corner
 * rivets), 19.5 x 26 lu, its origin at the middle of its bottom edge, facing +x. Body and face are drawn light and both
 * tinted with the team's steel (the sheet's plate shows the team underlay through it), in the sheet's ink, no rim light;
 * the vents are the shield's dark slits.
 */
part('fx.sig.p.mantletPlateBody', [{ d: rrect(-9.75, -26, 19.5, 26, 3), zone: 'white', line: 1.5, light: false }]);
part('fx.sig.p.mantletPlate', [
  { d: rrect(-7.95, -23.2, 15.9, 13.6, 1.6), zone: '#E6E6E2', line: 0.9, light: false },
  { d: star(0, -16.4, 8, 3.3, 2.4), zone: '#8D9197', line: 0.6, shade: false, light: false },
  { d: circle(0, -16.4, 1.3), zone: '#E6E6E2', line: 0, shade: false, light: false },
  { d: join(...[-6, -2.4, 1.2, 4.8].map((x) => rrect(x + 0.6, -7.9, 1.4, 3.4, 0.5))), zone: '#1F2226', line: 0, shade: false, light: false },
  { d: join(circle(-7.6, -24, 0.85), circle(7.6, -24, 0.85), circle(-7.6, -2.4, 0.85), circle(7.6, -2.4, 0.85)), zone: '#C6C9CE', line: 0.4, shade: false, light: false },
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

/** A stroked numeral about 7 lu tall (capsule strokes joined at their ends), white, tinted per use. */
function numeral(pts: readonly number[], w = 1.1): string {
  const segs: string[] = [];
  for (let i = 0; i + 3 < pts.length; i += 2) segs.push(limb(pts[i] ?? 0, pts[i + 1] ?? 0, w, pts[i + 2] ?? 0, pts[i + 3] ?? 0, w));
  return join(...segs);
}

/** DROP2-FIX (art review S3-3): the Rampage pip's stack count, 1 to 3, on a small badge at the plate's corner. */
export const STACK_DIGITS: readonly string[] = ['fx.sig.p.digit1', 'fx.sig.p.digit2', 'fx.sig.p.digit3'];
/** Review round 1, F2: the Focus pip counts the stack, 2 to 6 (the cap), so it adds the three numerals past 3. */
export const FOCUS_DIGITS: readonly string[] = ['fx.sig.p.digit1', 'fx.sig.p.digit2', 'fx.sig.p.digit3', 'fx.sig.p.digit4', 'fx.sig.p.digit5', 'fx.sig.p.digit6'];
part('fx.sig.p.digit1', [{ d: join(numeral([-1.4, -2.2, 0.2, -3.4, 0.2, 3.4]), numeral([-1.6, 3.4, 2, 3.4])), zone: 'white', line: 0, shade: false, light: false }]);
part('fx.sig.p.digit2', [{ d: numeral([-1.9, -1.9, -0.9, -3.3, 0.9, -3.3, 1.9, -2, 1.6, -0.5, -1.9, 3.3, 2.1, 3.3]), zone: 'white', line: 0, shade: false, light: false }]);
part('fx.sig.p.digit3', [{ d: numeral([-1.9, -3.3, 1.8, -3.3, -0.1, -0.4, 1.4, 0.2, 2, 1.6, 1.2, 3.1, -0.4, 3.4, -2, 2.6]), zone: 'white', line: 0, shade: false, light: false }]);
part('fx.sig.p.digit4', [{ d: numeral([1.2, 3.4, 1.2, -3.4, -2, 1.2, 2.2, 1.2]), zone: 'white', line: 0, shade: false, light: false }]);
part('fx.sig.p.digit5', [{ d: numeral([1.9, -3.3, -1.5, -3.3, -1.8, -0.3, 0.6, -0.6, 1.9, 0.6, 1.8, 2.4, 0.4, 3.4, -1.9, 2.9]), zone: 'white', line: 0, shade: false, light: false }]);
part('fx.sig.p.digit6', [{ d: numeral([1.6, -3.3, -0.4, -2.4, -1.8, 0.2, -1.7, 2.4, -0.2, 3.4, 1.4, 2.8, 1.8, 1, 0.6, -0.2, -1.2, 0.2, -1.8, 1.2]), zone: 'white', line: 0, shade: false, light: false }]);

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
  'fx.sig.p.mantletPlateBody',
  'fx.sig.p.mantletPlate',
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
  'fx.sig.p.flame2',
  'fx.sig.p.flame3',
  'fx.sig.p.bit',
  'fx.sig.p.bitTip',
  ...STACK_DIGITS,
  'fx.sig.p.digit4',
  'fx.sig.p.digit5',
  'fx.sig.p.digit6',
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

export class Motes {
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
export const RADIUS_STEP = 10;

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
  // the team rim that edges the call: Lite keeps it too (drop-2 play review S3-2: without it only a pale, edgeless
  // ellipse was left on the sand); one sprite
  sprites.push({ sprite: 'fx.p.ring', life: 520, delay: 70, keys: [{ t: 0, sx: 0.1 * (r / 10), sy: 0.1 * (r / 10) * flat, a: 0.75 }, { t: 1, sx: 0.9 * (r / 10), sy: 0.9 * (r / 10) * flat, a: 0 }], tint: 'team' });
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
export class DelayedFx implements CustomFx {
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
  /** DROP2-TELLS round 3: a plate Shield Wall's second shield on top of the front one (`plate: 1`), in place of the band. */
  private readonly plate: { body: Sprite; sprite: Sprite; seam: Sprite; sparks: Motes | null } | null;
  private readonly dur: number;
  private readonly out: boolean;
  private readonly reduce: boolean;
  done = false;

  constructor(private readonly ctx: CustomFxContext) {
    const o = ctx.o;
    this.dur = Math.max(1, o['durationMs'] ?? 600_000);
    this.out = flag(o, 'out');
    this.reduce = flag(o, 'reduce');
    const team = ctx.teamColor(o['side'] ?? 0);
    this.band = ctx.sprite('fx.sig.p.band');
    this.band.tint = team;
    this.rim = ctx.sprite('fx.sig.p.bandRim');
    this.rim.tint = mixRgb(team, WHITE, 0.45);
    if (flag(o, 'plate')) {
      // the plate in the Mantlet's own colours: its steel body with the team under it, its panel, cog, vents and rivets;
      // and a thin light at the seam for the clank
      const body = ctx.sprite('fx.sig.p.mantletPlateBody');
      // measured against the sheet's shield at 844x390 (review round 3): its team panel and its darker steel frame
      const face = mixRgb(team, 0x5a5a5a, 0.35);
      body.tint = 0x434247; // the sheet shield's own charcoal frame (review round 4, measured at 844x390)
      const sprite = ctx.sprite('fx.sig.p.mantletPlate');
      // review round 3: the face takes the team's steel too, so the whole plate lands at the shield's own value (it read
      // as a pale sign); its ink, cog and vent slits stay dark
      sprite.tint = face;
      const seam = ctx.sprite('fx.p.flash');
      seam.blendMode = 'add';
      ctx.layer.addChild(body, sprite, seam);
      // the break's spark at the seam: the default mode only (not Lite, not Reduce motion)
      const sparks = this.out && !flag(o, 'lite') && !this.reduce ? new Motes(ctx) : null;
      if (sparks) {
        const r = ctx.rng;
        for (let k = 0; k < 5; k++) {
          const ang = (-165 + r.next() * 150) * (Math.PI / 180);
          const v = 70 + r.next() * 70;
          sparks.add('fx.p.spark', { x: (r.next() - 0.5) * 14, vx: Math.cos(ang) * v, vy: Math.sin(ang) * v, g: 320, life: 130 + r.next() * 90, s0: 0.8, s1: 0.3, a0: 1, a1: 0, rot: ang }, 0xfff1d2, true);
        }
      }
      this.plate = { body, sprite, seam, sparks };
    } else {
      ctx.layer.addChild(this.band, this.rim);
      this.plate = null;
    }
    this.update(0);
  }

  update(dtMs: number): void {
    if (this.done) return;
    this.t += dtMs;
    if (this.plate) {
      this.updatePlate(dtMs);
      return;
    }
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

  /**
   * The second shield: the view puts the root on the front Mantlet's shield top (the plate's bottom edge overlapping it
   * a little) and flips it with the bearer's facing (`Shown.plate` in the overlay). Forming (150 ms): it comes up from
   * behind the front shield, drops onto it with a small squash and a short light at the seam. Standing: still, no glow.
   * Breaking (`out`, 200 ms): it tips forward off the top about its front foot and falls, with a spark at the seam in the
   * default mode. Reduce motion: it fades in and out where it stands. Lite: no spark.
   */
  private updatePlate(dtMs: number): void {
    const pl = this.plate;
    if (!pl) return;
    this.movePlate(pl, dtMs);
    pl.body.position.copyFrom(pl.sprite.position);
    pl.body.scale.copyFrom(pl.sprite.scale);
    pl.body.rotation = pl.sprite.rotation;
    pl.body.alpha = pl.sprite.alpha;
    pl.body.visible = pl.sprite.visible;
  }

  private movePlate(pl: NonNullable<BandFx['plate']>, dtMs: number): void {
    const { sprite, seam } = pl;
    seam.scale.set(1.1, 0.18);
    seam.position.set(0, 1);
    if (this.out) {
      const u = Math.min(1, this.t / 200);
      if (this.reduce) {
        sprite.position.set(0, 0);
        sprite.rotation = 0;
        sprite.alpha = 1 - u;
      } else {
        // about the plate's front foot (+x, bottom): it tips over the front and drops
        const th = 1.1 * u * u;
        const px = 9.75;
        sprite.rotation = th;
        sprite.position.set(px - px * Math.cos(th), 18 * u * u - px * Math.sin(th));
        sprite.alpha = u < 0.6 ? 1 : 1 - (u - 0.6) / 0.4;
      }
      seam.alpha = 0;
      pl.sparks?.update(dtMs);
      if (u >= 1 && (pl.sparks?.empty ?? true)) {
        sprite.visible = false;
        this.done = true;
      }
      return;
    }
    if (this.reduce) {
      sprite.position.set(0, 0);
      sprite.scale.set(1, 1);
      sprite.alpha = Math.min(1, this.t / 150);
      seam.alpha = 0;
    } else {
      const t = this.t;
      // up from 9 lu down (behind the front shield's top) to 2 lu over its seat in 90 ms, then down onto it
      let y: number;
      let sy = 1;
      if (t < 90) y = 9 - 11 * easeOut(t / 90);
      else if (t < 120) y = -2 + 2 * ((t - 90) / 30);
      else y = 0;
      if (t >= 120 && t < 150) sy = 1 - 0.1 * Math.sin(((t - 120) / 30) * Math.PI);
      sprite.position.set(0, y);
      sprite.scale.set(1 + (1 - sy) * 0.5, sy);
      sprite.alpha = Math.min(1, t / 50);
      // the clank: a short light along the seam as it lands
      seam.alpha = t >= 115 && t < 175 ? 0.8 * (1 - Math.abs(t - 130) / 45) : 0;
    }
    if (this.t >= this.dur) this.done = true;
  }

  destroy(): void {
    this.band.destroy();
    this.rim.destroy();
    if (this.plate) {
      this.plate.body.destroy();
      this.plate.sprite.destroy();
      this.plate.seam.destroy();
      this.plate.sparks?.destroy();
    }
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

export function easeOutBack(u: number, s = 1.70158): number {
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
  /** Drop 2: a Rampage's stack count on a badge at the plate's corner (`stacks` 1-3; DROP2-FIX, S3-3). */
  private readonly badge: Sprite | null = null;
  private readonly digit: Sprite | null = null;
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
    if (stacks > 0) {
      this.badge = ctx.sprite('fx.sig.p.plate');
      this.badge.tint = 0xf6e2c8;
      this.digit = ctx.sprite(STACK_DIGITS[stacks - 1] ?? 'fx.sig.p.digit1');
      this.digit.tint = 0x3a2e26;
      ctx.layer.addChild(this.badge, this.digit);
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
    // the stack count's badge pops in at the plate's top corner (ahead of the troop) after the plate, overshooting
    if (this.badge && this.digit) {
      const u = Math.min(1, Math.max(0, (this.t - 100) / 200));
      const pop = this.out ? k : this.reduce ? 1 : u < 0.6 ? 1.3 * easeOut(u / 0.6) : 1.3 - 0.3 * easeOut((u - 0.6) / 0.4);
      // review round 1, N3: 1.6x (an 8 px digit at 844) and up and ahead, clear of the HP bar's icon
      this.badge.position.set(12 * this.dir, -12);
      this.badge.scale.set(1.0 * pop);
      this.badge.alpha = a;
      this.digit.position.set(12 * this.dir, -12);
      this.digit.scale.set(1.3 * pop);
      this.digit.alpha = a;
    }
  }

  destroy(): void {
    this.plate.destroy();
    this.glyph.destroy();
    this.badge?.destroy();
    this.digit?.destroy();
  }
}

export function easeOut(u: number): number {
  const x = Math.max(0, Math.min(1, u));
  return 1 - (1 - x) * (1 - x);
}

// =============================================================================================
// Drop 2 (DESIGN A18.17.17, docs/signatures/PLAN-2.md 6.4, track VIEW-2): Burn, Focus, Backstep, Tunnel, Overrun,
// Rampage and Spotting. Same rules as drop 1: the sim owns every timing, the view only reads its events and state;
// options are numbers; `lite` keeps each tell as sprites, `reduce` drops shake, trails and drift. Fire, heat and the
// surfacing cracks glow because they are the signal (ai-tells ART-8); dust and dirt stay in the ages' muted earths.

/**
 * Burn's marsh-fire (DROP2-FIX, art review S2-1): the Lindworm breathes green marsh-fire (`fx.lindworm_breath`), so
 * the flames it lights are the same green, one fire colour per attack. Green also sits outside every team hue band
 * (A11: 350-81 and 182-254 degrees), so the flames can be saturated and dark-rimmed where an orange fire would have to
 * stay pale (and would read as the orange team's colour). `FLAME_GLOW` is the light the fire throws on the body.
 */
const FLAME_GLOW = 0x6fe08a;
/** Marsh-fire embers: a pale yellow-green (outside the team bands). */
const MARSH_EMBER = 0xc6f7a2;
/** The hot embers of drop 3's fuses (amber, kept small: the colour rule's accent share). */
export const EMBER_HOT = 0xffc27a;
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
 * A marsh-fire tongue standing on its base (y 0), about 16 lu tall at scale 1 and broader at the foot than at the tip,
 * so it sits on the body it burns: a dark green rim line that holds against pale plumes and plate, a saturated green
 * body, a bright lime middle and a pale core (all outside the team hue bands, A11).
 */
part('fx.sig.p.flame', [
  { d: blob([0, -16.4, 3.4, -10.2, 6.4, -4.6, 7.4, 0.2, 5, 3.4, -5, 3.4, -7.4, 0.2, -6.4, -4.8, -2.8, -9.4], 0.9), zone: '#1E4A2A', line: 0, shade: false, light: false },
  { d: blob([0.2, -14.2, 2.8, -8.8, 5.2, -3.8, 5.8, 0.4, 3.6, 2.2, -3.6, 2.2, -5.8, 0.2, -5.2, -4, -2.2, -8.2], 0.9), zone: '#34B556', line: 0, shade: false, light: false },
  { d: blob([0.4, -10.4, 2.6, -5.2, 3.8, -0.8, 2.4, 1.4, -2.4, 1.4, -3.6, -1, -1.8, -5.6], 0.9), zone: '#93EE7E', line: 0, shade: false, light: false },
  { d: ellipse(0, -1.2, 2.2, 2.8), zone: '#EEFFD8', line: 0, shade: false, light: false },
]);

/**
 * Review round 1, N4: two more tongue shapes, so a burn is a fire and not a row of one drop: a tongue whose tip leans
 * off-centre with a short side lick, and a tall thin one leaning the other way. Same marsh-green layers as the first.
 */
part('fx.sig.p.flame2', [
  { d: blob([-3, -18, -0.5, -12, 3, -9.5, 5.6, -11.5, 5.4, -6, 7, -1, 5, 3.4, -5, 3.4, -7.2, 0, -6.6, -6, -4.6, -11], 0.9), zone: '#1E4A2A', line: 0, shade: false, light: false },
  { d: blob([-2.5, -14.8, -0.4, -9.8, 2.5, -7.8, 4.6, -9.4, 4.4, -4.9, 5.7, -0.8, 4.1, 2.8, -4.1, 2.8, -5.9, 0, -5.4, -4.9, -3.8, -9], 0.9), zone: '#34B556', line: 0, shade: false, light: false },
  { d: blob([-1.7, -9.8, -0.3, -6.4, 1.7, -5, 3.1, -6.2, 3, -3.1, 3.9, -0.3, 2.8, 2.2, -2.8, 2.2, -4, 0.3, -3.7, -3.1, -2.6, -5.9], 0.9), zone: '#93EE7E', line: 0, shade: false, light: false },
  { d: ellipse(-0.4, -1, 2, 2.6), zone: '#EEFFD8', line: 0, shade: false, light: false },
]);
part('fx.sig.p.flame3', [
  { d: blob([3.4, -20, 3.6, -13, 5.4, -6.6, 6, -1, 4, 3.4, -4.6, 3.4, -6.2, -0.6, -4.6, -6, -1.6, -10, 0.4, -15], 0.9), zone: '#1E4A2A', line: 0, shade: false, light: false },
  { d: blob([2.8, -16.4, 3, -10.7, 4.4, -5.4, 4.9, -0.8, 3.3, 2.8, -3.8, 2.8, -5.1, -0.5, -3.8, -4.9, -1.3, -8.2, 0.3, -12.3], 0.9), zone: '#34B556', line: 0, shade: false, light: false },
  { d: blob([1.9, -10.9, 2, -7, 3, -3.4, 3.4, -0.3, 2.2, 2.2, -2.6, 2.2, -3.5, -0.1, -2.6, -3.1, -0.9, -5.3, 0.2, -8.1], 0.9), zone: '#93EE7E', line: 0, shade: false, light: false },
  { d: ellipse(0.2, -1, 1.9, 2.6), zone: '#EEFFD8', line: 0, shade: false, light: false },
]);

/**
 * A drill bit's heated nose (Focus, DROP2-FIX art review S2-2), about 22 lu long, its tip at the origin and its collar
 * toward -x (the effect flips it to point at the target): a tapered, inked and cel-shaded cone with two dark flute
 * grooves, white, tinted with the heat step, so the heat reads on the Steam Driller's own drill rather than on the pile around it.
 */
part('fx.sig.p.bit', [
  { d: blob([0.6, 0, -6, -2.4, -16, -4.2, -22, -4.6, -22.6, 0, -22, 4.6, -16, 4.2, -6, 2.4], 0.7), zone: 'white', line: 1.4 },
  { d: join(limb(-3, -0.9, 0.45, -10, 2.4, 0.6), limb(-10, -2.6, 0.55, -18, 3.4, 0.7)), zone: '#6A6A6A', alpha: 0.55, line: 0, shade: false, light: false },
]);

/**
 * The heat in a drill bit's nose (signature-polish, drop-2 review N9): the bit's shape inset inside its ink, its tip at
 * the origin, a solid front third over a softer back. The effect scales it from the tip with the stack, so the heat
 * starts as a dark cherry nose and spreads back along the steel; the bit's own body stays steel at the second hit
 * (a steel-to-red mix there landed on a skin pink beside the Riveters' faces).
 */
part('fx.sig.p.bitTip', [
  { d: blob([-0.2, 0, -6, -1.8, -16, -3.4, -21, -3.7, -21.6, 0, -21, 3.7, -16, 3.4, -6, 1.8], 0.7), zone: 'white', alpha: 0.45, line: 0, shade: false, light: false },
  { d: blob([-0.2, 0, -6, -1.8, -11, -2.7, -12.4, 0, -11, 2.7, -6, 1.8], 0.7), zone: 'white', line: 0, shade: false, light: false },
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
const TONGUES: readonly (readonly [x: number, y: number, k: number, part: string, lean: number])[] = [
  [-0.22, 0.2, 1.0, 'fx.sig.p.flame2', -0.12],
  [0.22, 0.4, 0.8, 'fx.sig.p.flame3', 0.1],
  [-0.04, 0.62, 0.62, 'fx.sig.p.flame', -0.05],
  [0.32, 0.08, 0.72, 'fx.sig.p.flame2', 0.16],
];

class BurnFx implements CustomFx {
  private t = 0;
  private outT = -1;
  private emberAcc = 0;
  private smokeAcc = 0;
  private readonly tongues: { s: Sprite; x: number; y: number; k: number; ph: number; w: number; lean: number }[] = [];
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
    // the green light the fire throws on the body: the signal, so it glows (ART-8). Normal blend, like the tongues and
    // embers: a burn draws in one batch with its neighbours' (G9: an additive glow under each fire split the batches)
    this.glow = ctx.sprite('fx.p.glow');
    this.glow.tint = FLAME_GLOW;
    this.glow.position.set(0, -this.h * 0.3);
    ctx.layer.addChild(this.glow);
    const n = this.lite ? 2 : size >= 2 ? 4 : 3;
    for (let i = 0; i < n; i++) {
      const [sx, sy, k, partId, lean] = TONGUES[i] ?? [0, 0.2, 0.8, 'fx.sig.p.flame', 0];
      const s = ctx.sprite(partId);
      ctx.layer.addChild(s);
      // staggered heights and a lean of its own per tongue, a little random within it (N4)
      const kr = 0.9 + 0.2 * ctx.rng.next();
      this.tongues.push({ s, x: sx * w, y: -sy * this.h, k: k * kr * (1.2 + 0.35 * this.kBody), ph: ctx.rng.next() * Math.PI * 2, w: 9 + ctx.rng.next() * 5, lean: lean + (ctx.rng.next() - 0.5) * 0.08 });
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
      g.s.rotation = g.lean + 0.1 * amp * f2;
      g.s.alpha = 0.95 * fade;
    }
    this.glow.scale.set((1.5 + 0.12 * amp * Math.sin(ts * 11)) * this.kBody);
    this.glow.alpha = (0.3 + 0.06 * amp * Math.sin(ts * 7.3)) * fade * catchK;
    // embers rise and drift behind a walker (they stay where they rose); a wisp of smoke now and then
    if (!this.lite && !this.reduce && this.outT < 0) {
      const r = this.ctx.rng;
      this.emberAcc += dtMs;
      while (this.emberAcc >= 110) {
        this.emberAcc -= 110;
        this.motes.add('fx.p.ember', { x: (r.next() - 0.5) * this.h * 0.4, y: -this.h * (0.2 + r.next() * 0.35), vx: (r.next() - 0.5) * 14, vy: -(28 + r.next() * 30), drag: 0.6, life: 420 + r.next() * 260, s0: 1.1, s1: 0.4, a0: 1, a1: 0, world: true }, MARSH_EMBER);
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
  if (!lite) particles.push({ sprite: 'fx.p.ember', count: reduce ? 2 : 4, life: [260, 420], speed: reduce ? [20, 40] : [40, 90], angle: [-120, -60], box: [h * 0.18, 2], gravity: -20, drag: 1, scale: [1.1, 0.4], alpha: [1, 0], tint: MARSH_EMBER });
  return { id: `fx.burn_tick/${SIG_SIZES[size] ?? 'm'}${lite ? '/lite' : ''}${reduce ? '/reduce' : ''}`, durationMs: 420, sprites, particles };
}

// ---------------------------------------------------------------------------------------------
// fx.focus_heat (custom: the drill or beam heating where it bites, hotter with each consecutive hit)

/**
 * A Focus effect now playing (a heat or a reset's ring): the newest at one bite takes over from the ones before it
 * (review round 1, F2: held for the whole swing interval, the last bite's pip would sit over the new one's numeral).
 */
interface FocusLive {
  /** Its age (ms) and whether a newer one has taken over. */
  readonly age: number;
  readonly superseded: boolean;
  /** Where it is drawn (its root, placed by the battle view), or null before it is placed. */
  where(): { x: number; y: number } | null;
  /** A newer Focus effect at the same bite took over: the pip goes at once, the heat cools out. */
  supersede(): void;
  /** Where its stack pip was last drawn, in its root's layer (a heat only), or null. */
  pipPoint?(): { x: number; y: number } | null;
}

/**
 * The Focus effects now playing, per layer the battle view places them in (signature-polish, drop-2 review N8: one set
 * per module was shared by every battle view; two views never see each other's bites now).
 */
const LIVE_FOCUS = new WeakMap<Container, Set<FocusLive>>();
const BARE_FOCUS = new Set<FocusLive>();
/** How long a superseded heat's bit and glow take to cool out (its pip goes at once). */
const SUPERSEDE_MS = 90;
/** Two Focus effects closer than this (px, in their layer) are at one bite. */
const SAME_BITE_PX = 40;

/** The set of live Focus effects `fx`'s root shares a layer with (null without a root). */
function focusSet(fx: { layer: Container }): Set<FocusLive> | null {
  const root = fx.layer.parent;
  if (!root) return null;
  // a root no layer holds yet (a gallery or a test playing it bare) shares one set with the other bare ones
  const host = root.parent;
  if (!host) return BARE_FOCUS;
  let set = LIVE_FOCUS.get(host);
  if (!set) {
    set = new Set();
    LIVE_FOCUS.set(host, set);
  }
  return set;
}

/**
 * Joins `me` to its layer's live set once placed and takes over every older effect at the same bite (the newest one
 * does it at its first placed frame, so the old pip never shows beside the new one; N8). Returns the set, or null.
 */
function focusJoin(me: FocusLive, layer: Container, joined: Set<FocusLive> | null): Set<FocusLive> | null {
  if (joined) return joined;
  const set = focusSet({ layer });
  const at = me.where();
  if (!set || !at) return null;
  for (const f of set) {
    if (f === me || f.superseded || f.age < me.age) continue;
    const w = f.where();
    if (w && Math.abs(w.x - at.x) < SAME_BITE_PX && Math.abs(w.y - at.y) < SAME_BITE_PX) f.supersede();
  }
  set.add(me);
  return set;
}

/**
 * The stack pip's place (lu from the weapon tip, where the bit's nose is). DROP2-TELLS round 2: straight over the tip
 * and 13 lu up, so it stands between the two troops' chests and heads, well below both HP bar rows (at 40 or 34 lu up
 * the target's bar covered half the numeral at 844x390).
 */
const FOCUS_PIP_X = 0;
export const FOCUS_PIP_Y = -13;

/** The colour of the heat in a bit's nose at a step (2 to 6): a dark cherry at the second hit, the ramp from the third. */
const FOCUS_NOSE_CHERRY = 0x8e2a2c;

class FocusHeatFx implements CustomFx, FocusLive {
  private t = 0;
  /** A newer heat on the same bite has taken over: this one cools out in `SUPERSEDE_MS`. */
  private overT = -1;
  /** The live set it joined (its layer's), once placed. */
  private live: Set<FocusLive> | null = null;
  private sparkAcc = 0;
  private hazeAcc = 0;
  private readonly bit: Sprite;
  private readonly nose: Sprite;
  private readonly pipY: number;
  private readonly glow: Sprite;
  private readonly disc: Sprite;
  private readonly core: Sprite;
  private readonly ring: Sprite | null;
  private readonly hand: Sprite;
  private readonly pip: Sprite;
  private readonly pipDigit: Sprite;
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
    // 0 at the second hit, 1 at the cap (the sixth: x2)
    this.heat = (this.step - 2) / (HEAT_RAMP.length - 2);
    this.dur = Math.max(150, Math.min(2000, o['durationMs'] ?? 500));
    // the view lowers the pip under the HP bars when they sit close (`pipY`, DROP2-TELLS round 2)
    this.pipY = Math.max(-40, Math.min(0, o['pipY'] ?? FOCUS_PIP_Y));
    this.dir = dirOf(o);
    this.lite = flag(o, 'lite');
    this.reduce = flag(o, 'reduce');
    const tint = HEAT_RAMP[this.step - 1] ?? WHITE;
    this.motes = new Motes(ctx);
    // DROP2-FIX (art review S2-2): the drill's own nose glows, from the bite back toward the Driller (the effect sits
    // at the contact point and `dir` is the Driller's facing), so the heat is tied to the troop that builds it. Steel
    // at the second hit turns dull red, then orange, then near white at the cap; it stays inside the troop's reach.
    // signature-polish (review N9): the body stays steel at the second hit, with the heat in its nose (a dark cherry
    // tip that spreads back with the stack); from the third hit the steel itself warms
    this.bit = ctx.sprite('fx.sig.p.bit');
    this.bit.tint = this.step <= 2 ? mixRgb(0xb4b8bc, 0x8a8e94, 0.35) : mixRgb(0xb4b8bc, tint, 0.45 + 0.55 * Math.min(1, this.heat * 1.6 + 0.15));
    this.nose = ctx.sprite('fx.sig.p.bitTip');
    this.nose.tint = this.step <= 2 ? FOCUS_NOSE_CHERRY : mixRgb(FOCUS_NOSE_CHERRY, tint, Math.min(1, 0.45 + this.heat));
    this.glow = ctx.sprite('fx.p.glow');
    this.glow.tint = tint;
    this.glow.blendMode = 'add';
    // the heated metal itself, drawn plain (an additive glow alone washes out on a pale sky): dull red to white
    this.disc = ctx.sprite('fx.p.disc');
    this.disc.tint = tint;
    this.core = ctx.sprite('fx.p.flash');
    this.core.tint = mixRgb(tint, WHITE, 0.55);
    this.core.blendMode = 'add';
    // review round 1, F2: the Driller's tool hand (the bit's collar end) glows with the stack too, a soft warm light
    // the eye finds on the troop, and a pip over the bite counts the stack (2 to 6) on a plate in the heat's colour,
    // up at head height, where the front rank of a pile does not cover it (as the Rampage pip does)
    this.hand = ctx.sprite('fx.p.glow');
    this.hand.tint = tint;
    this.pip = ctx.sprite('fx.sig.p.plate');
    this.pip.tint = mixRgb(0xc8c4bc, tint, 0.35 + 0.65 * Math.min(1, this.heat * 1.4 + 0.3));
    this.pipDigit = ctx.sprite(FOCUS_DIGITS[this.step - 1] ?? 'fx.sig.p.digit2');
    this.pipDigit.tint = 0x2e241e;
    // the plain bit and disc under the additive glow and core, so the bite costs one blend switch (G9)
    ctx.layer.addChild(this.hand, this.bit, this.nose, this.disc, this.glow, this.core, this.pip, this.pipDigit);
    // from the third hit on, a heat ring shimmers out from the bite on the wind-up
    this.ring = this.step >= 3 && !this.lite ? ctx.sprite('fx.p.ring') : null;
    if (this.ring) {
      this.ring.tint = mixRgb(tint, WHITE, 0.3);
      this.ring.blendMode = 'add';
      ctx.layer.addChild(this.ring);
    }
    this.update(0);
  }

  get age(): number {
    return this.t;
  }

  get superseded(): boolean {
    return this.overT >= 0;
  }

  /** Where the effect is drawn (its root, placed by the battle view), for the hand-over between two heats. */
  where(): { x: number; y: number } | null {
    const r = this.ctx.layer.parent;
    return r ? { x: r.x, y: r.y } : null;
  }

  pipPoint(): { x: number; y: number } | null {
    const r = this.ctx.layer.parent;
    if (!r) return null;
    return { x: r.x + this.pip.x * r.scale.x, y: r.y + this.pip.y * r.scale.y };
  }

  supersede(): void {
    if (this.overT >= 0) return;
    this.overT = 0;
    // N8: the old numeral goes at once (it faded over 90 ms beside the new one, which read as "65")
    this.pip.visible = false;
    this.pipDigit.visible = false;
  }

  update(dtMs: number): void {
    if (this.done) return;
    this.t += dtMs;
    this.live = focusJoin(this, this.ctx.layer, this.live);
    if (this.overT >= 0) this.overT += dtMs;
    const u = Math.min(1, this.t / this.dur);
    // builds over the wind-up and peaks at the bite, then the bite's flash cools in 180 ms
    const after = this.t - this.dur;
    const cool = after > 0 ? Math.max(0, 1 - after / 180) : 1;
    // the bit keeps its heat after the bite (to 65% in 120 ms, held for the Driller's whole 1.2 s swing interval, then
    // out over 400 ms), so between two hits of a stack it never goes cold and the pip stays up: the next wind-up
    // starts from it and steps it hotter (review round 1, F2). A stack that breaks lets it cool for good.
    const held = after <= 0 ? 1 : after < 120 ? 1 - 0.35 * (after / 120) : after < 1250 ? 0.65 : Math.max(0, 0.65 * (1 - (after - 1250) / 400));
    const residual = this.overT < 0 ? held : held * Math.max(0, 1 - this.overT / SUPERSEDE_MS);
    // the heat the earlier hits left shows from the start of the wind-up; it builds to the bite
    const build = 0.6 + 0.4 * u * u;
    const k = (0.95 + 1.1 * this.heat) * build;
    const pulse = this.reduce ? 0 : 0.06 * Math.sin(this.t / 28);
    // the bit pushes into the bite over the wind-up (a short thrust, not with Reduce motion) and grows with the heat
    const thrust = this.reduce || after > 0 ? 0 : -3 * (1 - u * u);
    // review round 1, F2: about 32 lu at the second hit (1.5x), to about 40 at the cap
    const bk = 1.45 + 0.4 * this.heat;
    this.bit.position.set(thrust * this.dir, 0);
    this.bit.scale.set(bk * this.dir, bk * (1 + pulse * 0.5));
    const show = Math.min(1, this.t / 60);
    this.bit.alpha = show * residual;
    // the nose's heat spreads back from the tip with the stack: about 40% of the bit at the second hit, all of it at the cap
    const ns = 0.42 + 0.58 * this.heat;
    this.nose.position.set(thrust * this.dir, 0);
    this.nose.scale.set(bk * ns * this.dir, bk * ns * (1 + pulse * 0.5));
    this.nose.alpha = this.bit.alpha;
    // the hand's glow at the collar: on through the wind-up, kept between hits with the residual heat
    this.hand.position.set(-this.dir * 22 * bk + thrust * this.dir, 0);
    this.hand.scale.set((0.55 + 0.45 * this.heat) * (1 + pulse));
    this.hand.alpha = (0.55 + 0.35 * this.heat) * show * residual;
    // the pip pops in with the wind-up (no overshoot with Reduce motion) and stays while the bit is warm
    const pu = Math.min(1, this.t / 200);
    const pop = this.reduce ? 1 : pu < 0.6 ? 1.25 * easeOut(pu / 0.6) : 1.25 - 0.25 * easeOut((pu - 0.6) / 0.4);
    const px = FOCUS_PIP_X;
    this.pip.position.set(px, this.pipY);
    this.pip.scale.set(1.05 * pop);
    this.pip.alpha = show * Math.min(1, residual / 0.4);
    this.pipDigit.position.set(px, this.pipY);
    this.pipDigit.scale.set(1.45 * pop);
    this.pipDigit.alpha = this.pip.alpha;
    this.glow.position.set(-this.dir * 6 * bk, 0);
    this.glow.scale.set(k * 1.25 * (1 + pulse), k * (1 + pulse));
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
    const r = this.ctx.rng;
    // a heat haze rises off the bit from the third hit (pale, slow; Lite and Reduce motion keep the glow alone)
    if (!this.lite && !this.reduce && this.step >= 3 && cool > 0 && this.t <= this.dur) {
      this.hazeAcc += dtMs;
      while (this.hazeAcc >= 90) {
        this.hazeAcc -= 90;
        this.motes.add('fx.p.dust', { x: -this.dir * (4 + r.next() * 12), y: -2, vx: (r.next() - 0.5) * 6, vy: -(22 + r.next() * 16), drag: 0.8, life: 360 + r.next() * 160, s0: 0.3, s1: 0.75, sy: 1.3, a0: 0.28 + 0.12 * this.heat, a1: 0 }, mixRgb(HEAT_RAMP[this.step - 1] ?? WHITE, WHITE, 0.7));
      }
    }
    // a short spark spray thrown back off the bite from the third hit, more and faster the hotter it runs (none in
    // Lite: the glow carries it)
    if (!this.lite && this.step >= 3 && cool > 0 && this.t <= this.dur) {
      const every = Math.max(30, 110 - 16 * (this.step - 2));
      this.sparkAcc += dtMs;
      while (this.sparkAcc >= every) {
        this.sparkAcc -= every;
        const v = (this.reduce ? 0.55 : 1) * (60 + 50 * this.heat + r.next() * 50);
        const a = (-150 + r.next() * 80) * (Math.PI / 180);
        this.motes.add(this.step >= 5 ? 'fx.p.sparkHot' : 'fx.p.spark', { vx: -this.dir * Math.abs(Math.cos(a)) * v, vy: Math.sin(a) * v, g: 320, life: 160 + r.next() * 140, s0: 0.9, s1: 0.4, a0: 1, a1: 0, rot: Math.atan2(Math.sin(a), -this.dir * Math.abs(Math.cos(a))) }, mixRgb(HEAT_RAMP[this.step - 1] ?? WHITE, WHITE, 0.45), true);
      }
    }
    this.motes.update(dtMs);
    if (cool <= 0 && residual <= 0 && this.motes.empty) {
      this.bit.visible = false;
      this.nose.visible = false;
      this.hand.visible = false;
      this.pip.visible = false;
      this.pipDigit.visible = false;
      this.glow.visible = false;
      this.disc.visible = false;
      this.core.visible = false;
      if (this.ring) this.ring.visible = false;
      this.done = true;
      this.live?.delete(this);
    }
  }

  destroy(): void {
    this.live?.delete(this);
    this.bit.destroy();
    this.nose.destroy();
    this.hand.destroy();
    this.pip.destroy();
    this.pipDigit.destroy();
    this.glow.destroy();
    this.disc.destroy();
    this.core.destroy();
    this.ring?.destroy();
    this.motes.destroy();
  }
}

/** How long a Focus reset's ring flashes (docs/requests/drop2fix-focus-reset.md). */
export const FOCUS_RESET_MS = 200;

/**
 * A Focus stack that broke without a last bite (a swarm, a stun, a stagger, a new target): `{ step: 0, reset: 1, last }`
 * (request drop2fix-focus-reset, art review S2-2 b; signature-polish review round 1, finding 1). Two beats:
 * - where the player's eye already is, the run's last pip (`last`, its step) loses its heat to steel, tips and drops
 *   and fades over `FOCUS_RESET_MS` at its own anchor above the head (a pip that simply vanished read as "the number
 *   went", not "the run broke");
 * - 60 ms later, a steel-grey ring about 1.5 times the bit's length opens on the bite, drawn above the contact dust (the
 *   effect lifts its root to the top of its layer while it plays, so a shove's or a stun's burst does not bury it).
 * The heat still on that bite cools out at once. Steel grey, the bit's own colour: the heat going out, not a new tell.
 * Reduce motion: the pip fades and greys without the drop, the ring holds its size and fades.
 */
class FocusResetFx implements CustomFx, FocusLive {
  private t = 0;
  private live: Set<FocusLive> | null = null;
  private readonly ring: Sprite;
  private readonly inner: Sprite;
  private readonly pip: Sprite | null;
  private readonly pipDigit: Sprite | null;
  private readonly pipHot: number;
  private px: number;
  private py = FOCUS_PIP_Y;
  /** Whether the pip has taken the live heat's last drawn place (once, at the first placed frame). */
  private placed = false;
  private readonly ringK: number;
  private readonly dir: 1 | -1;
  private readonly reduce: boolean;
  done = false;

  constructor(private readonly ctx: CustomFxContext) {
    this.reduce = flag(ctx.o, 'reduce');
    this.dir = dirOf(ctx.o);
    const last = Math.round(ctx.o['last'] ?? 0);
    // the heat the last pip showed (FocusHeatFx's own sizes and colours, so it reads as that pip)
    const step = Math.max(2, Math.min(HEAT_RAMP.length, last || 2));
    const heat = (step - 2) / (HEAT_RAMP.length - 2);
    const bk = 1.45 + 0.4 * heat;
    this.px = FOCUS_PIP_X;
    this.py = Math.max(-40, Math.min(0, ctx.o['pipY'] ?? FOCUS_PIP_Y));
    // the bit is about 22 lu times its scale; the ring part is 20 lu across, so 1.5 bits across is this scale
    this.ringK = (1.5 * 22 * bk) / 20;
    this.pipHot = mixRgb(0xc8c4bc, HEAT_RAMP[step - 1] ?? WHITE, 0.35 + 0.65 * Math.min(1, heat * 1.4 + 0.3));
    this.ring = ctx.sprite('fx.p.ring');
    this.ring.tint = 0xb4b8bc;
    this.inner = ctx.sprite('fx.p.ring');
    this.inner.tint = 0x5c6168;
    ctx.layer.addChild(this.inner, this.ring);
    if (last >= 2) {
      this.pip = ctx.sprite('fx.sig.p.plate');
      this.pipDigit = ctx.sprite(FOCUS_DIGITS[step - 1] ?? 'fx.sig.p.digit2');
      this.pipDigit.tint = 0x2e241e;
      ctx.layer.addChild(this.pip, this.pipDigit);
    } else {
      this.pip = null;
      this.pipDigit = null;
    }
    this.update(0);
  }

  get age(): number {
    return this.t;
  }

  get superseded(): boolean {
    return false;
  }

  where(): { x: number; y: number } | null {
    const r = this.ctx.layer.parent;
    return r ? { x: r.x, y: r.y } : null;
  }

  supersede(): void {}

  /** The last drawn pip of the nearest live heat at this bite (in this root's layer), or null. */
  private livePip(): { x: number; y: number } | null {
    const set = focusSet({ layer: this.ctx.layer });
    const at = this.where();
    if (!set || !at) return null;
    let best: { x: number; y: number } | null = null;
    let bestD = Infinity;
    for (const f of set) {
      const w = f.where();
      const p = f.pipPoint?.() ?? null;
      if (!w || !p) continue;
      const d = Math.abs(w.x - at.x) + Math.abs(w.y - at.y);
      if (d < SAME_BITE_PX * 2 && d < bestD) {
        bestD = d;
        best = p;
      }
    }
    return best;
  }

  update(dtMs: number): void {
    if (this.done) return;
    this.t += dtMs;
    // DROP2-TELLS (review round 2, finding 1): the broken pip starts where the live one was last drawn (the nearest heat
    // at this bite, taken over or not), so it greys and drops from there instead of jumping to the bite
    if (!this.placed && dtMs > 0 && this.ctx.layer.parent) {
      this.placed = true;
      const from = this.livePip();
      const r = this.ctx.layer.parent;
      if (from && r.scale.x !== 0 && r.scale.y !== 0) {
        this.px = (from.x - r.x) / r.scale.x;
        this.py = (from.y - r.y) / r.scale.y;
      }
    }
    this.live = focusJoin(this, this.ctx.layer, this.live);
    // above the contact dust: the root goes to the top of its layer while it plays
    const root = this.ctx.layer.parent;
    const host = root?.parent;
    if (root && host && host.children[host.children.length - 1] !== root) host.addChild(root);
    // beat 1: the pip loses its heat (the first 60 ms), tips and drops, and fades
    const pu = Math.min(1, this.t / FOCUS_RESET_MS);
    if (this.pip && this.pipDigit) {
      const cold = Math.min(1, this.t / 60);
      const drop = this.reduce ? 0 : 7 * pu * pu;
      const tilt = this.reduce ? 0 : this.dir * 0.32 * pu * pu;
      const sc = 1 - 0.12 * pu;
      const a = 1 - pu * pu;
      this.pip.tint = mixRgb(this.pipHot, 0x9a9fa6, cold);
      this.pip.position.set(this.px, this.py + drop);
      this.pip.rotation = tilt;
      this.pip.scale.set(1.05 * sc);
      this.pip.alpha = a;
      this.pipDigit.position.set(this.px, this.py + drop);
      this.pipDigit.rotation = tilt;
      this.pipDigit.scale.set(1.45 * sc);
      this.pipDigit.alpha = a;
    }
    // beat 2: the ring, 60 ms later
    const ru = Math.max(0, Math.min(1, (this.t - 60) / FOCUS_RESET_MS));
    const on = this.t >= 60;
    const grow = this.ringK * (this.reduce ? 1 : 0.85 + 0.15 * easeOut(ru));
    const fade = on ? 1 - ru * ru : 0;
    this.ring.scale.set(grow, grow * 0.8);
    this.ring.alpha = 0.95 * fade;
    this.inner.scale.set(grow * 0.9, grow * 0.9 * 0.8);
    this.inner.alpha = 0.6 * fade;
    if (pu >= 1 && ru >= 1) {
      this.ring.visible = false;
      this.inner.visible = false;
      if (this.pip) this.pip.visible = false;
      if (this.pipDigit) this.pipDigit.visible = false;
      this.done = true;
      this.live?.delete(this);
    }
  }

  destroy(): void {
    this.live?.delete(this);
    this.ring.destroy();
    this.inner.destroy();
    this.pip?.destroy();
    this.pipDigit?.destroy();
  }
}

// ---------------------------------------------------------------------------------------------
// fx.backstep_dust (the push-off: dust thrown toward the melee foe as the feet kick back, a skid under them)

/**
 * The age's darker ochre dust a skirmisher kicks up (DROP2-FIX, art review S3-1: light grey vanished on the pale roads;
 * saturation under the A11 rule's 40%).
 */
const OCHRE_DUST = 0x988a72;
const OCHRE_SKID = 0x6e5e48;
/** The landing's puff, paler than the road, and its skid, darker (review round 1, N5). */
const LAND_DUST = 0xe4d6bc;
const LAND_SKID = 0x4c3f30;

/**
 * `fx.backstep_dust` `{ dir, size, land }`: the push-off (dust thrown toward the melee foe as the feet kick back, a skid
 * under them) or, with `land: 1`, the landing (a low ring of ochre dust spreading both ways and a skid where the feet
 * dig in). The recipe faces +x = toward the foe (the hop goes the other way).
 */
export function backstepDustRecipe(k: FxKit, size: number, lite: boolean, reduce: boolean, land = false, puff = false): FxRecipe {
  const s = SIZE_K[size] ?? 1;
  const v = reduce ? 0.6 : 1;
  const tag = `${SIG_SIZES[size] ?? 'm'}${land ? '/land' : ''}${puff ? '/puff' : ''}${lite ? '/lite' : ''}${reduce ? '/reduce' : ''}`;
  if (land && puff) {
    // signature-polish (drop-2 review N10): the landing's dust, played over the troops (the battle view puts `puff`
    // above the bodies): on the ground layer the front rank of the squad hid it. It billows out both ways past the
    // feet and rises to the shin, wider than a body, so the edges show beside the figures in front; the skid stays on
    // the ground under them. Lite keeps a flat ring; Reduce motion a slower, smaller billow.
    // review round 1, finding 3: Lite has no particles, and its pale ring alone read as a sparkle; there the ring
    // takes the darker dust of the push-off, with two low dust clouds sliding out either way
    const sprites: SpriteSpec[] = lite
      ? [
          { ...k.ring(3.6 * s, 380, OCHRE_DUST, 0.26) },
          ...[-1, 1].map((d): SpriteSpec => ({ sprite: 'fx.p.dust', life: 460, keys: [{ t: 0, x: 4 * d, y: -3, sx: 1.1 * s, sy: 0.75 * s, a: 0.95 }, { t: 0.35, x: 15 * d * s, y: -6, sx: 1.8 * s, sy: 1.15 * s, a: 0.85 }, { t: 1, x: 24 * d * s, y: -9, sx: 2.1 * s, sy: 1.3 * s, a: 0 }], tint: OCHRE_DUST })),
        ]
      : [{ ...k.ring(3.6 * s, 380, LAND_DUST, 0.26) }];
    const particles: ParticleSpec[] = [];
    if (!lite) {
      const side = (angle: [number, number]): ParticleSpec => ({ ...k.dust(reduce ? 3 : 5, 1.2 * s), tint: LAND_DUST, angle, speed: [70 * v, 150 * v], drag: 3.2, gravity: -10, spread: 2, box: [8, 1], life: [380, 620], alpha: [0.85, 0] });
      particles.push(side([-178, -150]), side([-30, -2]));
      if (!reduce) particles.push({ ...k.dust(3, 0.8 * s), tint: LAND_DUST, angle: [-120, -60], speed: [30, 60], drag: 2, gravity: -16, spread: 3, box: [12, 1], life: [420, 640], alpha: [0.6, 0] });
    }
    return { id: `fx.backstep_dust/${tag}`, durationMs: 640, sprites, particles };
  }
  if (land) {
    const sprites: SpriteSpec[] = [
      // review round 1, N5: wider than the feet (the squad's front rank hid a narrow one), a darker skid under a puff
      // paler than the Gunpowder road, so it reads against the ground on both sides of it
      { sprite: 'fx.sig.p.skid', life: 460, keys: [{ t: 0, x: 3, y: 1, sx: 0.6, sy: 1.3 * s, a: 0.85 }, { t: 0.3, x: 1, sx: 2.2, sy: 1.3 * s, a: 0.75 }, { t: 1, x: 1, sx: 2.4, sy: 1.3 * s, a: 0 }], tint: LAND_SKID },
      { ...k.ring(2.6 * s, 320, LAND_DUST, 0.3) },
    ];
    // the puff itself plays over the troops (`puff`, above): the ground keeps the skid and a low ring
    const particles: ParticleSpec[] = [];
    return { id: `fx.backstep_dust/${tag}`, durationMs: 520, sprites, particles };
  }
  const sprites: SpriteSpec[] = [
    { sprite: 'fx.sig.p.skid', life: 360, keys: [{ t: 0, x: 2, y: 1, sx: 0.2, sy: 1.0 * s, a: 0.6 }, { t: 0.4, x: -4, sx: 1.3, sy: 1.0 * s, a: 0.55 }, { t: 1, x: -4, sx: 1.4, sy: 1.0 * s, a: 0 }], tint: OCHRE_SKID },
    { ...k.ring(1.4 * s, 240, OCHRE_DUST, 0.26) },
  ];
  const particles: ParticleSpec[] = [];
  if (!lite) particles.push({ ...k.dust(4, 0.75 * s), tint: OCHRE_DUST, angle: [-30, -6], speed: [60 * v, 120 * v], drag: 3, gravity: -6, spread: 2, life: [300, 480] });
  if (!lite && !reduce) particles.push({ sprite: 'fx.p.clod', count: 1, life: [280, 380], speed: [60, 100], angle: [-55, -30], gravity: 700, scale: [0.7, 0.6], alpha: [1, 0.3], spin: [-500, 500] });
  return { id: `fx.backstep_dust/${tag}`, durationMs: 480, sprites, particles };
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
const CRACK_GLOW = 0xffcf98;

/** The telegraph's beat, 0..1: twice a second, quickening to four at the breakout; held at half with Reduce motion. */
function beatOf(t: number, u: number, reduce: boolean): number {
  return reduce ? 0.5 : 0.5 + 0.5 * Math.sin((t / 1000) * Math.PI * 2 * (2 + 2 * u));
}

/** The bright dust kicked up round the cracks (pale, low saturation: a warning, not a team colour). */
const CRACK_DUST = 0xf6ead2;

/**
 * `fx.surface_crack` `{ durationMs, side }` (custom, the whole surfacing telegraph): the ground cracks open in a ring
 * that widens over the telegraph, pebbles jumping on the trembling ground. The breakout's burst is `fx.tunnel_burst`.
 *
 * DROP2-FIX (art review S2-3: at your own gate the ring was hidden under the base's art): the ring is about 1.5 times a
 * troop's footprint from the start (60 lu across, widening to 80), its cracks stay dark, a bright rim of dust round it
 * beats with the warning (twice a second, quickening), and a second, thin dust ring closes from the rim to the middle
 * over the telegraph, so the eye reads how long is left to train a blocker. Reduce motion holds the beat and the
 * tremble; the closing ring (the timer) stays.
 */
class SurfaceCrackFx implements CustomFx {
  private t = 0;
  private acc = 0;
  private readonly cracks: Sprite;
  private readonly glow: Sprite;
  private readonly rim: Sprite;
  private readonly dust: Sprite;
  private readonly timer: Sprite;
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
    // a dark rim of heaved earth, the dark cracks in it, the glow from below, the bright dust rim and the closing timer
    this.rim = ctx.sprite('fx.p.groundDisc');
    this.rim.tint = DIRT_DARK;
    this.cracks = ctx.sprite('fx.sig.p.cracks');
    this.cracks.tint = CRACK_DARK;
    this.dust = ctx.sprite('fx.p.ringThick');
    this.dust.tint = CRACK_DUST;
    this.timer = ctx.sprite('fx.p.ring');
    this.timer.tint = WHITE;
    this.glow = ctx.sprite('fx.p.glow');
    this.glow.tint = CRACK_GLOW;
    this.glow.blendMode = 'add';
    // the additive glow last, so the plain pieces batch together (G9)
    ctx.layer.addChild(this.rim, this.cracks, this.dust, this.timer, this.glow);
    this.update(0);
  }

  update(dtMs: number): void {
    if (this.done) return;
    this.t += dtMs;
    const u = Math.min(1, this.t / this.dur);
    const e = 1 - (1 - u) * (1 - u);
    const end = this.t > this.dur ? Math.max(0, 1 - (this.t - this.dur) / 220) : 1;
    const open = Math.min(1, this.t / 160);
    // the ring widens from 60 lu to 80 lu across (`r`: its radius over the 10 lu parts), flat on the ground (y x 0.32),
    // and a little more as it bursts
    const r = (3 + 1 * e) * (1 + (this.t > this.dur ? 0.2 * (1 - end) : 0));
    // the ground trembles faster as it nears the breakout (not with Reduce motion)
    const shake = this.reduce ? 0 : (0.4 + 1.2 * u) * Math.sin(this.t / (30 - 14 * u));
    const beat = beatOf(this.t, u, this.reduce);
    this.cracks.position.set(shake, 0);
    this.cracks.scale.set(r, r * 0.32);
    this.cracks.alpha = (0.75 + 0.25 * e) * end * open;
    // the cracks stay dark (they must hold on a pale road); only their glow from below runs hotter
    this.cracks.tint = mixRgb(CRACK_DARK, DIRT_DARK, 0.3 * beat);
    // the heaved earth round them (the disc part is 50 lu across its radius)
    this.rim.scale.set(r * 0.24, r * 0.24 * 0.3);
    this.rim.alpha = 0.8 * end * open;
    // the bright dust rim beats with the warning
    const dk = r * (1.05 + 0.07 * beat);
    this.dust.scale.set(dk, dk * 0.32);
    this.dust.alpha = (0.6 + 0.4 * beat) * end * open;
    // the timer: a thin ring closing from the rim to the middle over the telegraph, gone at the breakout
    const left = 1 - u;
    const tk = r * (0.15 + 0.9 * left);
    this.timer.scale.set(tk, tk * 0.32);
    this.timer.alpha = this.t < this.dur ? 0.85 * open * Math.min(1, left * 6) : 0;
    this.glow.scale.set(r * (0.9 + 0.2 * beat), r * 0.42 * (0.9 + 0.2 * beat));
    this.glow.alpha = (0.25 + 0.45 * e) * (0.75 + 0.25 * beat) * end;
    // the ground boils: clods jump off the trembling ring and dirt puffs up off it on each beat, so the warning shows
    // above the ground line too (a front row's feet can sit at the bottom edge of the lane, under the card tray).
    // Lite keeps fewer clods and no puffs; Reduce motion keeps the still ring, the cracks and the timer
    if (!this.reduce && this.t < this.dur) {
      this.acc += dtMs;
      const rng = this.ctx.rng;
      const every = (this.lite ? 220 : 120) - 50 * u;
      while (this.acc >= every) {
        this.acc -= every;
        const a = rng.next() * Math.PI * 2;
        this.motes.add('fx.p.clod', { x: Math.cos(a) * r * 9, y: Math.sin(a) * r * 2.9, vx: Math.cos(a) * 18, vy: -(90 + rng.next() * 70 + 50 * u), g: 640, life: 300 + rng.next() * 120, s0: 0.75, s1: 0.6, a0: 1, a1: 0.4, spin: (rng.next() - 0.5) * 10 }, DIRT_DARK);
        if (!this.lite && rng.next() < 0.55) {
          this.motes.add('fx.p.dust', { x: Math.cos(a) * r * 7, y: Math.sin(a) * r * 2.2 - 2, vx: Math.cos(a) * 10, vy: -(34 + rng.next() * 30), drag: 1.1, life: 520 + rng.next() * 200, s0: 0.5, s1: 1.3, a0: 0.7, a1: 0, inShare: 0.15 }, DIRT);
        }
      }
    }
    this.motes.update(dtMs);
    if (end <= 0 && this.motes.empty) {
      this.cracks.visible = false;
      this.glow.visible = false;
      this.rim.visible = false;
      this.dust.visible = false;
      this.timer.visible = false;
      this.done = true;
    }
  }

  destroy(): void {
    this.cracks.destroy();
    this.glow.destroy();
    this.rim.destroy();
    this.dust.destroy();
    this.timer.destroy();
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
      for (let size = 0; size < SIG_SIZES.length; size++) out.push(burnTickRecipe(size, lite, reduce), backstepDustRecipe(k, size, lite, reduce), backstepDustRecipe(k, size, lite, reduce, true), trampleRecipe(k, size, lite, reduce));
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
    { id: 'fx.focus_heat', durationMs: 700, maxInstances: 1, loops: true, custom: (ctx) => (flag(ctx.o, 'reset') ? new FocusResetFx(ctx) : new FocusHeatFx(ctx)) },
    {
      id: 'fx.backstep_dust',
      durationMs: 520,
      maxInstances: 1,
      custom: (ctx) => {
        const [lite, reduce] = motion(ctx.o);
        const size = sizeOf(ctx.o);
        const land = flag(ctx.o, 'land');
        const puff = land && flag(ctx.o, 'puff');
        ctx.play(cached(`backstep|${size}|${land}|${puff}|${lite}|${reduce}`, () => backstepDustRecipe(k, size, lite, reduce, land, puff)), 0, 0);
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

// Their players are in `signatureRecipes3.ts` (loaded with the drop, `loadDrop3Fx`); the recipes, parts and constants
// below stay here.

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
export const SHADE_DEPTH = 0.44;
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

/** Repair (the Repair Drone, drop 3): a fat open spanner, 26 lu long, its jaw up; the heals' pale mint in an ink rim. */
part('fx.sig.p.spanner', [
  { d: poly([-3.2, 13, 3.2, 13, 3.2, -1, 8.4, -5, 8.4, -13, 3.6, -15, 3.6, -8.4, -3.6, -8.4, -3.6, -15, -8.4, -13, -8.4, -5, -3.2, -1]), zone: '#1E2B2A', line: 5, shade: false, light: false },
  { d: poly([-3.2, 13, 3.2, 13, 3.2, -1, 8.4, -5, 8.4, -13, 3.6, -15, 3.6, -8.4, -3.6, -8.4, -3.6, -15, -8.4, -13, -8.4, -5, -3.2, -1]), zone: '#E6FBEF', line: 0, shade: false, light: false },
  { d: poly([-1.1, 10.4, 1.1, 10.4, 1.1, -0.6, -1.1, -0.6]), zone: '#9AA6A8', line: 0, shade: false, light: false },
]);
/** Mend (the Tendril Nurse, drop 3): a tendril's curl with two leaves, 26 lu tall, rooted at its foot (the origin). */
part('fx.sig.p.sprout', [
  { d: join(limb(0, 0, 3.4, 0, -20, 2.4), arcBand(-4.6, -20, 3.2, 5.8, -180, 0)), zone: '#1E2B2A', line: 4, shade: false, light: false },
  { d: blob([0, -7, 5, -14, 13, -15, 12, -8, 6, -4], 0.8), zone: '#1E2B2A', line: 4, shade: false, light: false },
  { d: blob([0, -4, -5, -10, -13, -10, -12, -4, -6, -0.5], 0.8), zone: '#1E2B2A', line: 4, shade: false, light: false },
  { d: join(limb(0, 0, 3.4, 0, -20, 2.4), arcBand(-4.6, -20, 3.2, 5.8, -180, 0)), zone: '#DDF3DF', line: 1.8, shade: false, light: false },
  { d: blob([0, -7, 5, -14, 13, -15, 12, -8, 6, -4], 0.8), zone: '#CDEFD2', line: 1.8, shade: false },
  { d: blob([0, -4, -5, -10, -13, -10, -12, -4, -6, -0.5], 0.8), zone: '#CDEFD2', line: 1.8, shade: false },
]);

/** The Crystal Guard (Geode): a six-sided crystal point, 24 lu long, its base at the origin, lit along one face. */
part('fx.sig.p.crystal', [
  { d: poly([0, -3, 17, -3.6, 25, 1.4, 20, 3, 3, 2.4]), zone: '#33274A', line: 4.2, shade: false, light: false },
  { d: poly([0, -3, 17, -3.6, 25, 1.4, 20, 3, 3, 2.4]), zone: '#C9BBE2', line: 0, shade: false, light: false },
  { d: poly([0, -3, 17, -3.6, 25, 1.4, 2, 0]), zone: '#FBF8FF', line: 0, shade: false, light: false },
]);
/** A crack's stroke as a flat ribbon `[x, y, width, ...]`: thin ends, an uneven middle. `f` scales the width. */
function ribbon(pts: readonly number[], f = 1): string {
  const n = pts.length / 3;
  const at = (i: number): [number, number, number] => [pts[i * 3] as number, pts[i * 3 + 1] as number, pts[i * 3 + 2] as number];
  const [left, right]: [number[], number[][]] = [[], []];
  for (let i = 0; i < n; i++) {
    const [x, y, w] = at(i);
    const [a, b] = [at(Math.max(0, i - 1)), at(Math.min(n - 1, i + 1))];
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const [nx, ny] = [((b[1] - a[1]) / len) * ((w * f) / 2), ((b[0] - a[0]) / len) * ((w * f) / 2)];
    left.push(x + nx, y - ny);
    right.unshift([x - nx, y + ny]);
  }
  return poly([...left, ...right.flat()]);
}
/**
 * The Crystal Guard's three cracks (Geode), each about the damage spot it belongs to, shaped to the crystal's face there:
 * down the slab above its strap, down the head's front, down the head's back into the front one. Long, thin and uneven,
 * in the crystal's own dark violet, with a hairline of light as a part of its own. Kinks stay shallow and nothing is
 * white with a thick rim: that is the sign for electricity.
 */
const CRACK_LINES: readonly (readonly (readonly number[])[])[] = [
  [[3.8, -18, 0.6, 2.2, -14.6, 1.7, 3, -11, 2.6, 0.8, -7.6, 1.5, -0.2, -4.8, 0.4], [3, -11, 1.6, 7, -7.6, 0.4], [2.2, -14.6, 1.2, -1.4, -12.8, 0.4]],
  [[8.8, -16.4, 0.6, 8, -12.6, 1.8, 10, -9, 2.6, 9.3, -5.4, 1.5, 10.6, -2.4, 0.4], [10, -9, 1.6, 15.6, -6.2, 0.4]],
  [[-2, -14, 0.5, 0.2, -10.6, 2.3, 0.6, -7, 1.7, 2.6, -3.2, 0.4], [0.2, -10.6, 1.5, 4.4, -11.8, 0.8, 8, -12.6, 1]],
];
CRACK_LINES.forEach((lines, i) => {
  part(`fx.sig.p.crack${i}`, lines.map((l) => ({ d: ribbon(l, 1.35), zone: '#2A1E40' as const, line: 0, shade: false, light: false })));
  part(`fx.sig.p.crackLight${i}`, [{ d: ribbon((lines[0] as readonly number[]).slice(3, -3), 0.3), zone: '#E6DCFA', line: 0, shade: false, light: false }]);
});
/** The Can Opener (Ring Pull): a can's pull tab, 30 lu long, its ring at +x and its rivet at -x. */
part('fx.sig.p.canTab', [
  { d: join(arcBand(5, 0, 5.6, 11.4, 0, 360), poly([-4, -7, -14, -4.6, -19, -2, -19, 2, -14, 4.6, -4, 7])), zone: '#26282E', line: 4.6, shade: false, light: false },
  { d: join(arcBand(5, 0, 5.8, 11.2, 0, 360), poly([-4, -7, -14, -4.6, -19, -2, -19, 2, -14, 4.6, -4, 7])), zone: '#D5DADF', line: 0, shade: false, light: false },
  { d: arcBand(5, 0, 7.4, 9.4, 175, 330), zone: '#FFFFFF', line: 0, shade: false, light: false },
  { d: rrect(-15, -1.1, 8, 2.2, 1), zone: '#6C7178', line: 0, shade: false, light: false },
]);
/** The HE shell's blast as it leaves the troop's back: a ragged fan of five tongues toward +x, 46 lu long. */
part('fx.sig.p.blastFan', [
  { d: poly([0, -6, 22, -25, 20, -13, 38, -16, 28, -6, 46, 0, 28, 5, 39, 15, 20, 12, 21, 24, 0, 6]), zone: '#2B241C', line: 4.6, shade: false, light: false },
  { d: poly([0, -6, 22, -25, 20, -13, 38, -16, 28, -6, 46, 0, 28, 5, 39, 15, 20, 12, 21, 24, 0, 6]), zone: '#EBDCBC', line: 0, shade: false, light: false },
  { d: poly([0, -4, 15, -14, 15, -7, 26, -7, 20, -2, 31, 0, 20, 3, 26, 8, 14, 7, 14, 13, 0, 4]), zone: '#FFFDF4', line: 0, shade: false, light: false },
]);
/** The Star Mortar's star as it lands: a fat five-point star, 34 lu across, standing on two points. */
part('fx.sig.p.fallenStar', [
  { d: star(0, 0, 5, 8.4, 17), zone: '#2A3A3A', line: 4.4, shade: false, light: false },
  { d: star(0, 0, 5, 8.4, 17), zone: '#F6FFF9', line: 0, shade: false, light: false },
  { d: star(0, 0, 5, 4, 8), zone: '#BFEFDB', line: 0, shade: false, light: false },
]);

export const SIGNATURE_PARTS_3: readonly string[] = ['fx.sig.p.charge', 'fx.sig.p.panel', 'fx.sig.p.zap', 'fx.sig.p.dash', 'fx.sig.p.strip', 'fx.sig.p.shade', 'fx.sig.p.shadeSoft', 'fx.sig.p.primed', 'fx.sig.p.glass', 'fx.sig.p.spanner', 'fx.sig.p.sprout', 'fx.sig.p.crystal', ...[0, 1, 2].flatMap((i) => [`fx.sig.p.crack${i}`, `fx.sig.p.crackLight${i}`]), 'fx.sig.p.canTab', 'fx.sig.p.blastFan', 'fx.sig.p.fallenStar'];

/** The most parts a face is drawn as (its glass, a blade or an arm splitting it, the lit rim's and highlight's parts). */
export const GLASS_MAX_PARTS = 8;
/** The most points a part of a face has. */
export const GLASS_MAX_POINTS = 64;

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
  'fx.overrun_kick',
  'fx.mend',
  'fx.geode_burst',
  'fx.geode_cracks',
  'fx.pulse_ring',
  'fx.pulse_tint',
  'fx.ring_pull',
  'fx.stagger_splash',
  'fx.star_land',
] as const;

/**
 * The drop-3 recipes (`signatureRecipes3.ts` holds their players): ids, durations and loops stay here, so `FX_RECIPES`
 * and the manifest are the same with or without the drop loaded, in the order they always had.
 */
const DROP3_FX_HEADS: readonly (readonly [id: (typeof SIGNATURE_FX_IDS_3)[number], durationMs: number, loops: boolean])[] = [
  ['fx.fuse_charge', 2000, true],
  ['fx.fuse_hand', 220, false],
  ['fx.fuse_blast', 1000, false],
  ['fx.fuse_dud', 900, false],
  ['fx.dive_shadow', 2000, true],
  ['fx.strafe_line', 2000, true],
  ['fx.dive_bomb', 1200, false],
  ['fx.strafe_stitch', 1600, false],
  ['fx.dive_spoiled', 420, false],
  ['fx.hardlight_glance', 260, false],
  ['fx.sand_glance', 400, false],
  ['fx.hardlight_panel', 600_000, true],
  ['fx.hardlight_off', 480, false],
  ['fx.hardlight_dead', 600_000, true],
  ['fx.hardlight_on', 300, false],
  ['fx.emp_switch', 300, false],
  ['fx.primed', 600_000, true],
  ['fx.overrun_kick', 480, false],
  ['fx.mend', 760, false],
  ['fx.geode_burst', 760, false],
  ['fx.geode_cracks', 600_000, true],
  ['fx.pulse_ring', 760, false],
  ['fx.pulse_tint', 4000, true],
  ['fx.ring_pull', 560, false],
  ['fx.stagger_splash', 420, false],
  ['fx.star_land', 3000, false],
];

/**
 * Drop 3's players, once loaded (`loadDrop3Fx`). Until then a drop-3 recipe plays nothing, which only content with
 * drop 3 could ask for, and the app loads them before its first screen when its content has drop 3.
 */
let drop3Fx: Drop3Fx | null = null;

/** Installs drop 3's players (`loadDrop3Fx` does it; tests install them up front). */
export function installDrop3Fx(m: Drop3Fx): void {
  drop3Fx = m;
}

/** Whether drop 3's players are loaded. */
export function drop3FxLoaded(): boolean {
  return drop3Fx !== null;
}

/** Loads drop 3's players (a chunk of their own): the app calls it when its content carries drop 3. */
export async function loadDrop3Fx(): Promise<void> {
  if (drop3Fx) return;
  const m = await import('./signatureRecipes3');
  installDrop3Fx(m.DROP3_FX);
}

/** The drop-3 effects already warned about (dev builds: once per id). */
const warned3 = new Set<string>();

/**
 * Dev builds only: a drop-3 effect asked for before its players are loaded plays nothing, so say so once per id
 * (whoever builds drop-3 content must call `loadDrop3Fx` or the app's `loadDrop3View` first; R5 review, nit 3).
 */
function warnUnloaded(id: string): void {
  if ((import.meta as { env?: { DEV?: boolean } }).env?.DEV !== true || warned3.has(id)) return;
  warned3.add(id);
  console.warn(`[signatures] ${id} played before drop 3's effects were loaded (loadDrop3Fx): it draws nothing`);
}

function signatureFxRecipes3(k: FxKit, cached: (key: string, make: () => FxRecipe) => FxRecipe): FxRecipe[] {
  let customs: Readonly<Record<string, (ctx: CustomFxContext) => CustomFx>> | null = null;
  const play =
    (id: string) =>
    (ctx: CustomFxContext): CustomFx => {
      if (!drop3Fx) {
        warnUnloaded(id);
        return NOTHING;
      }
      customs ??= drop3Fx.signatureFxCustoms3(k, cached);
      const make = customs[id];
      return make ? make(ctx) : NOTHING;
    };
  return DROP3_FX_HEADS.map(([id, durationMs, loops]): FxRecipe => (loops ? { id, durationMs, maxInstances: 1, loops: true, custom: play(id) } : { id, durationMs, maxInstances: 1, custom: play(id) }));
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
  out.push(...(drop3Fx?.signatureVariantRecipes3(k) ?? []));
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
