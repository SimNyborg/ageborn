/**
 * Drop 3's effect players (DESIGN A18.17.18, docs/signatures/PLAN-3.md 6.6, track VIEW-3): Fuse, Dive (bomb and
 * strafe), the hardlight Cover and the EMP switch, the Sandbag's glance and the primed glint. Split from
 * `signatureRecipes.ts` so they load with their drop (R5 review, POLISH-PERF): that module keeps the drop's recipes (ids,
 * durations, loops: the manifest and `FX_RECIPES` are as before), its parts and its constants, and loads this one with
 * `loadDrop3Fx` (a dynamic import) when the app's content carries drop 3; each recipe's `custom` then plays the player
 * here. A build whose drop is below 3 never downloads it. The players are unchanged.
 */
import { Graphics, type Sprite } from 'pixi.js';
import type { FxKit } from './powerRecipes';
import type { CustomFx, CustomFxContext, FxRecipe, ParticleSpec, SpriteSpec } from './recipes';
// what this module shares with `signatureRecipes.ts` (several are exported for it alone)
import {
  code,
  CREAM,
  DelayedFx,
  dirOf,
  DUST,
  easeOut,
  easeOutBack,
  flag,
  GLASS_MAX_PARTS,
  GLASS_MAX_POINTS,
  Motes,
  NOTHING,
  RADIUS_STEP,
  SHADE_DEPTH,
  SIG_SIZES,
  SIZE_H,
  SIZE_K,
  STRIP_Y_LU,
  WHITE,
  type Opts,
} from './signatureRecipes';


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

/** Where the strafing plane's guns are at the strike (lu from the locked point, run +x): it is over the point then. */
const GUN_X_LU = 16;
const GUN_Y_LU = -114;
/** The bolts strike at the boots of the middle rows, so each crosses the body standing there. */
const BOLT_Y_LU = -4;

/**
 * `fx.strafe_stitch` `{ halfLu, dir, fromLu? }` at the locked point: the plane's guns rake the strip along the run over
 * `runMs`, from the first enemy on it (`fromLu`, along the run from the point; absent: its near end) to its far end. Each shot is a laser bolt in the strip's signal magenta round a white core, slanting
 * down from the guns through the troops to the ground, where it flashes and leaves a small burn. The bolts carry the
 * tell (the eye is on the bodies); what lies on the ground is only their trace. Reduce motion: the bolts stand and fade.
 */
class StrafeStitchFx implements CustomFx {
  private t = 0;
  private next = 0;
  private readonly motes: Motes;
  private readonly hits: number[] = [];
  private readonly dir: 1 | -1;
  private readonly lite: boolean;
  private readonly reduce: boolean;
  private readonly runMs = 260;
  done = false;

  constructor(private readonly ctx: CustomFxContext) {
    const o = ctx.o;
    const half = Math.max(10, Math.min(200, o['halfLu'] ?? 60));
    this.dir = dirOf(o);
    this.lite = flag(o, 'lite');
    this.reduce = flag(o, 'reduce');
    const n = this.lite ? 4 : 6;
    const far = half * 0.92;
    const near = Math.max(-far, Math.min(far, o['fromLu'] ?? -far));
    for (let i = 0; i < n; i++) this.hits.push((near + (i / (n - 1)) * (far - near)) * this.dir);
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
    const y = BOLT_Y_LU;
    const gx = GUN_X_LU * this.dir;
    const [dx, dy] = [x - gx, y - GUN_Y_LU];
    const len = Math.hypot(dx, dy) / 10;
    const rot = Math.atan2(dy, dx);
    const bolt = { x: gx, y: GUN_Y_LU, rot, s0: len, s1: len, a0: 1, a1: 0 };
    m.add('fx.sig.p.zap', { ...bolt, life: 190, sy: 4.6 / len }, SIGNAL_INK);
    m.add('fx.sig.p.zap', { ...bolt, life: 190, sy: 3.4 / len }, SIGNAL);
    m.add('fx.sig.p.zap', { ...bolt, life: 120, sy: 1.3 / len }, WHITE);
    m.add('fx.p.scorch', { x, y, life: 700, s0: 0.5, s1: 0.5, sy: 0.45, a0: 0.7, a1: 0 });
    m.add('fx.p.flash', { x, y: y - 3, life: 130, s0: 0.55, s1: 1.15, a0: 1, a1: 0 }, LASER_HIT, true);
    if (!this.lite) {
      for (let i = 0; i < (this.reduce ? 1 : 2); i++) {
        const a = -Math.PI / 2 + (r.next() - 0.5) * 1.4;
        const v = (this.reduce ? 40 : 80) + r.next() * 60;
        m.add('fx.p.dust', { x, y: y - 1, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: 280, drag: 2, life: 300 + r.next() * 140, s0: 0.42, s1: 0.75, a0: 0.8, a1: 0 }, DUST);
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

// ---------------------------------------------------------------------------------------------
// The machine Overruns (the Bulldozer's blade, the Board Bandit's board) and the tagged heals (Repair, Mend)

/** The Overrun rigs of drop 3, by their code: a blade shoves the troop over, a board clips it in passing. */
export const OVERRUN_RIGS = ['blade', 'board'] as const;

/**
 * `fx.overrun_kick` `{ rig, dir, size }` at the troop run over, on its body (the eye is there, not on its boots): the
 * blow's star where the rig meets it, then the board's hover wash streaming back under the rider, or the earth the
 * blade throws ahead. No print: neither rig has a foot.
 */
export function overrunKickRecipe(k: FxKit, rig: number, size: number, lite: boolean, reduce: boolean): FxRecipe {
  const s = SIZE_K[size] ?? 1;
  const v = reduce ? 0.6 : 1;
  const board = rig === 1;
  const y = -(SIZE_H[size] ?? 96) * 0.42;
  const sprites: SpriteSpec[] = [
    { sprite: 'fx.p.star', life: 260, keys: [{ t: 0, y, sx: 0.9 * s, sy: 0.9 * s, a: 1 }, { t: 0.3, y, sx: 2 * s, sy: 2 * s, a: 1, r: reduce ? 0 : 20 }, { t: 1, y, sx: 2.3 * s, sy: 2.3 * s, a: 0, r: reduce ? 0 : 30 }] },
  ];
  if (board) {
    // the wash: three short streaks of the board's own light, left behind at the height it passed
    for (let i = 0; i < (lite ? 2 : 3); i++) {
      const x = -8 - i * 11;
      const yy = y + 4 + i * 4;
      sprites.push({ sprite: 'fx.sig.p.dash', life: 300, delay: i * 30, keys: [{ t: 0, x, y: yy, sx: 1.6, sy: 1.6, a: 0 }, { t: 0.2, x, y: yy, sx: 4.4 - i, sy: 1.9, a: 1 }, { t: 1, x: x - (reduce ? 0 : 16), y: yy, sx: 1.4, sy: 0.9, a: 0 }], tint: HARDLIGHT });
    }
  }
  const particles: ParticleSpec[] = [];
  if (!lite) {
    particles.push({ ...k.dust(board ? 3 : 6, 0.9 * s), angle: board ? [-175, -120] : [-70, -5], speed: [50 * v, 120 * v], drag: 2.4, gravity: -8, box: [6, 2], life: [300, 460] });
    if (!board && !reduce) particles.push({ sprite: 'fx.p.clod', count: 5, life: [320, 460], speed: [120, 210], angle: [-75, -25], gravity: 700, scale: [1.3, 0.9], alpha: [1, 0.3], spin: [-500, 500] });
  }
  return { id: `fx.overrun_kick/${OVERRUN_RIGS[rig] ?? 'blade'}/${SIG_SIZES[size] ?? 'm'}${lite ? '/lite' : ''}${reduce ? '/reduce' : ''}`, durationMs: 480, sprites, particles };
}

/**
 * `fx.mend` `{ bio }` on the healed body: what kind of healer works on it. Repair: a spanner takes two turns and throws
 * weld sparks. Mend: a tendril sprouts, opens its leaves and sways. Two silhouettes, so they never read as each other.
 * `crowd`: more than two sprouts are up, so each is drawn at 0.8 and they stay apart.
 */
export function mendRecipe(k: FxKit, bio: boolean, lite: boolean, reduce: boolean, crowd = false): FxRecipe {
  const sprites: SpriteSpec[] = [];
  const particles: ParticleSpec[] = [];
  if (bio) {
    const c = crowd ? 0.8 : 1;
    sprites.push({
      sprite: 'fx.sig.p.sprout',
      life: 740,
      keys: reduce
        ? [{ t: 0, y: 12, sx: 1.1 * c, sy: 1.1 * c, a: 0 }, { t: 0.15, y: 12, a: 1 }, { t: 0.75, y: 12, a: 1 }, { t: 1, y: 12, sx: 1.1 * c, sy: 1.1 * c, a: 0 }]
        : [{ t: 0, y: 12, sx: 0.5 * c, sy: 0.1 * c, a: 1, r: -14 }, { t: 0.22, y: 12, sx: 1.05 * c, sy: 1.3 * c, a: 1, r: 8 }, { t: 0.4, y: 12, sx: 1.15 * c, sy: 1.1 * c, a: 1, r: -6 }, { t: 0.75, y: 12, sx: 1.1 * c, sy: 1.1 * c, a: 1, r: 4 }, { t: 1, y: 6, sx: 1 * c, sy: 1.1 * c, a: 0, r: 0 }],
    });
    if (!lite && !reduce) particles.push({ sprite: 'fx.p.plus', count: 3, life: [420, 600], speed: [24, 46], angle: [-130, -50], box: [14, 8], delay: [140, 260], scale: [0.7, 0.4], alpha: [1, 0] });
  } else {
    sprites.push({
      sprite: 'fx.sig.p.spanner',
      life: 740,
      keys: reduce
        ? [{ t: 0, sx: 1, sy: 1, a: 0, r: 35 }, { t: 0.15, a: 1, r: 35 }, { t: 0.75, a: 1, r: 35 }, { t: 1, sx: 1, sy: 1, a: 0, r: 35 }]
        : [{ t: 0, sx: 0.5, sy: 0.5, a: 0, r: -10 }, { t: 0.12, sx: 1.15, sy: 1.15, a: 1, r: -10 }, { t: 0.3, sx: 1, sy: 1, a: 1, r: 70 }, { t: 0.42, a: 1, r: -5 }, { t: 0.62, a: 1, r: 70 }, { t: 0.8, sx: 1, sy: 1, a: 1, r: 70 }, { t: 1, sx: 0.8, sy: 0.8, a: 0, r: 70 }],
    });
    if (!lite) particles.push({ ...k.sparks(reduce ? 3 : 7, reduce ? [40, 80] : [90, 190], 'fx.p.spark', [-160, -20]), tint: FUSE_SPARK, gravity: 460, life: [180, 340], delay: [80, 420] });
  }
  return { id: `fx.mend/${bio ? 'mend' : 'repair'}${crowd ? '/crowd' : ''}${lite ? '/lite' : ''}${reduce ? '/reduce' : ''}`, durationMs: 760, sprites, particles };
}

/** The Crystal Guard's pale light; the Sky Hermit's halo and its ink. */
const GEODE_LIGHT = 0xefe6ff;
const HALO = 0xe9defc;
const HALO_INK = 0x4a3a6c;

/** The geode's splinters: angle (deg, 0 = along the facing), size, and how far of the blast's reach each flies. Clearly unequal, big and small mixed. */
const SPLINTERS: readonly (readonly [a: number, s: number, far: number])[] = [
  [-62, 1.9, 1], [-158, 1.45, 0.95], [-8, 1.1, 0.9], [-112, 0.8, 0.6], [14, 1.3, 0.55], [-30, 0.6, 1], [-188, 0.7, 0.6], [-84, 0.55, 1], [-136, 0.5, 0.75],
];

/**
 * `fx.geode_burst` `{ radius }` at the fallen guard's middle: the slab bursts like a split geode. Uneven crystal
 * splinters, pale inside a dark rim, fly to the blast's edge (60 lu). Each is turned out of its own line of flight from
 * the first frame on, and the core is empty at once: points that stand straight out from one middle read as a flower.
 * No fire, no smoke. Reduce motion: the splinters stand where they end, turned the same way, and fade.
 */
export function geodeBurstRecipe(k: FxKit, radius: number, lite: boolean, reduce: boolean): FxRecipe {
  const sprites: SpriteSpec[] = [];
  SPLINTERS.slice(0, lite ? 7 : SPLINTERS.length).forEach(([a, s, far], i) => {
    const [cx, cy] = [Math.cos((a * Math.PI) / 180), Math.sin((a * Math.PI) / 180)];
    // the splinter's tip ends on the blast's edge
    const end = Math.max(12, radius * far - 20 * s);
    const at = (d: number): { x: number; y: number } => ({ x: cx * d, y: cy * d });
    const turn = (i % 2 ? 1 : -1) * (35 + 12 * (i % 4));
    const r0 = a + turn;
    sprites.push({
      sprite: 'fx.sig.p.crystal',
      life: reduce ? 420 : 420 + 30 * (i % 4),
      keys: reduce
        ? [{ t: 0, ...at(end), sx: s, sy: s, r: r0, a: 1 }, { t: 0.5, ...at(end), a: 1 }, { t: 1, ...at(end), sx: s, sy: s, r: r0, a: 0 }]
        : [{ t: 0, ...at(end * 0.35), sx: s, sy: s, r: r0, a: 1 }, { t: 0.15, ...at(end * 0.75), sx: s, sy: s, r: r0 + turn * 0.2, a: 1 }, { t: 0.5, ...at(end * 0.92), sx: s, sy: s, r: r0 + turn * 0.5, a: 1 }, { t: 1, ...at(end), sx: s * 0.75, sy: s * 0.75, r: r0 + turn, a: 0 }],
    });
  });
  sprites.push({ ...k.flash(2.2, GEODE_LIGHT, 140) });
  const particles: ParticleSpec[] = [];
  if (!lite) particles.push({ sprite: 'fx.p.glint', count: 5, life: [260, 480], speed: [60, 150], angle: [-170, -10], gravity: 260, scale: [0.9, 0.4], alpha: [1, 0], tint: GEODE_LIGHT, delay: [60, 140] });
  return { id: `fx.geode_burst/${radius}${lite ? '/lite' : ''}${reduce ? '/reduce' : ''}`, durationMs: 760, sprites, particles };
}

/** How many cracks a Crystal Guard can show, and how long one takes to open. */
const CRACKS = 3;
const CRACK_OPEN_MS = 160;

/**
 * `fx.geode_cracks` `{ crack, last }` (loop): one of a Crystal Guard's cracks (0 to 2), one more at each damage stage,
 * drawn about the damage spot the view puts it on. It comes up in place and never grows past its own lines, so it stays
 * on the crystal. At the last stage (`last`) the hairline of light in it beats: the slab is about to burst.
 */
class GeodeCracksFx implements CustomFx {
  private t = 0;
  private readonly dark: Sprite;
  private readonly light: Sprite;
  private readonly beat: boolean;
  private readonly fade: boolean;
  private readonly life: number;
  done = false;

  constructor(ctx: CustomFxContext) {
    const i = code(ctx.o, 'crack', CRACKS);
    this.fade = !flag(ctx.o, 'reduce');
    this.beat = flag(ctx.o, 'last') && this.fade && !flag(ctx.o, 'lite');
    this.life = ctx.o['durationMs'] ?? 0;
    this.dark = ctx.sprite(`fx.sig.p.crack${i}`);
    this.light = ctx.sprite(`fx.sig.p.crackLight${i}`);
    ctx.layer.addChild(this.dark, this.light);
    this.update(0);
  }

  update(dtMs: number): void {
    if (this.done) return;
    this.t += dtMs;
    if (this.life > 0 && this.t >= this.life) {
      this.dark.visible = this.light.visible = false;
      this.done = true;
      return;
    }
    const open = this.fade ? Math.min(1, this.t / CRACK_OPEN_MS) : 1;
    this.dark.alpha = open;
    this.light.alpha = open * (this.beat ? 0.6 + 0.4 * Math.sin((this.t / 420) * Math.PI * 2) : 0.8);
  }

  destroy(): void {
    this.dark.destroy();
    this.light.destroy();
  }
}

/**
 * `fx.pulse_ring` `{ radius }` at the Sky Hermit's middle: its halo, the ring with three beads over its head, drops,
 * opens out to the pulse's reach at knee height and is gone. Reduce motion: it stands at its full width and fades.
 */
class PulseRingFx implements CustomFx {
  private t = 0;
  private readonly rings: Sprite[] = [];
  private readonly beads: Sprite[] = [];
  private readonly r: number;
  private readonly reduce: boolean;
  private readonly ms = 620;
  done = false;

  constructor(ctx: CustomFxContext) {
    this.r = Math.max(40, Math.min(240, ctx.o['radius'] ?? 120));
    this.reduce = flag(ctx.o, 'reduce');
    for (const tint of [HALO_INK, HALO]) {
      const s = ctx.sprite('fx.p.ring');
      s.tint = tint;
      ctx.layer.addChild(s);
      this.rings.push(s);
    }
    for (let i = 0; i < 6; i++) {
      const s = ctx.sprite('fx.p.disc');
      s.tint = i % 2 ? WHITE : HALO_INK;
      ctx.layer.addChild(s);
      this.beads.push(s);
    }
    this.update(0);
  }

  update(dtMs: number): void {
    if (this.done) return;
    this.t += dtMs;
    const v = Math.min(1, this.t / this.ms);
    const k = this.reduce ? 1 : easeOut(v);
    const rx = 16 + (this.r - 16) * k;
    const ry = rx * 0.2;
    const y = this.reduce ? 8 : -44 + 52 * k;
    const a = v < 0.65 ? 1 : (1 - v) / 0.35;
    this.rings.forEach((s, i) => {
      s.position.set(0, y + (i === 0 ? 1.4 : 0));
      s.scale.set(rx / 10, ry / 10);
      s.alpha = a;
    });
    this.beads.forEach((s, i) => {
      const th = Math.floor(i / 2) * ((Math.PI * 2) / 3) + 0.5 + (this.reduce ? 0 : v * 1.6);
      s.position.set(Math.cos(th) * rx * 0.94, y + Math.sin(th) * ry * 0.94);
      s.scale.set((i % 2 ? 0.42 : 0.62) * (1 + 0.5 * k));
      s.alpha = a;
    });
    if (v >= 1) this.done = true;
  }

  destroy(): void {
    for (const s of [...this.rings, ...this.beads]) s.destroy();
  }
}

/**
 * `fx.pulse_tint` `{ durationMs, radius }` (loop) at a marked troop's feet, behind it: the ground it stands on glows in
 * the Hermit's violet for as long as it takes more damage, and the glow climbs behind it to its shoulders, so the troop
 * stands dark against it. No glyph on the troop.
 */
class PulseTintFx implements CustomFx {
  private t = 0;
  private readonly pool: Sprite;
  private readonly light: Sprite;
  private readonly w: number;
  private readonly life: number;
  private readonly still: boolean;
  done = false;

  constructor(ctx: CustomFxContext) {
    this.w = Math.max(12, Math.min(60, ctx.o['radius'] ?? 20)) * 2.2;
    this.life = ctx.o['durationMs'] ?? 4000;
    this.still = flag(ctx.o, 'reduce') || flag(ctx.o, 'lite');
    this.pool = ctx.sprite('fx.sig.p.shadeSoft');
    this.light = ctx.sprite('fx.p.glow');
    this.pool.tint = 0x9a74ea;
    this.light.tint = 0xa585f2;
    ctx.layer.addChild(this.pool, this.light);
    this.update(0);
  }

  update(dtMs: number): void {
    if (this.done) return;
    this.t += dtMs;
    const left = this.life - this.t;
    if (left <= 0) {
      this.pool.visible = this.light.visible = false;
      this.done = true;
      return;
    }
    const a = Math.min(1, this.t / 160, left / 400) * (this.still ? 1 : 0.88 + 0.12 * Math.sin((this.t / 700) * Math.PI * 2));
    this.pool.scale.set(this.w / 50, (this.w / 50) * 1.15);
    this.pool.alpha = a;
    this.light.position.set(0, -this.w * 0.62);
    this.light.scale.set((this.w / 10) * 0.9, (this.w / 10) * 1.15);
    this.light.alpha = a;
  }

  destroy(): void {
    this.pool.destroy();
    this.light.destroy();
  }
}

/**
 * `fx.ring_pull` `{ dir }` on the pulled troop's middle; `dir` is the way it is pulled (+x here). The hooked halberd
 * has caught it like the tab on a can: the tab snaps up on its chest, is yanked toward the Can Opener, tears off and
 * tumbles away. Short rush lines trail behind the troop.
 */
export function ringPullRecipe(lite: boolean, reduce: boolean): FxRecipe {
  const sprites: SpriteSpec[] = [
    {
      sprite: 'fx.sig.p.canTab',
      life: 540,
      keys: reduce
        ? [{ t: 0, x: 14, y: -4, sx: 1.05, sy: 1.05, a: 1, r: -12 }, { t: 0.7, x: 14, y: -4, a: 1, r: -12 }, { t: 1, x: 14, y: -4, sx: 1.05, sy: 1.05, a: 0, r: -12 }]
        : [{ t: 0, x: 4, y: -2, sx: 0.7, sy: 0.3, a: 1, r: 0 }, { t: 0.16, x: 12, y: -4, sx: 1.3, sy: 1.05, a: 1, r: -16 }, { t: 0.42, x: 26, y: -10, sx: 1.1, sy: 1.1, a: 1, r: -30 }, { t: 0.72, x: 40, y: -34, sx: 1, sy: 1, a: 1, r: -200 }, { t: 1, x: 50, y: -22, sx: 0.9, sy: 0.9, a: 0, r: -330 }],
    },
  ];
  for (let i = 0; i < (lite ? 2 : 3); i++) {
    const y = -18 + i * 15;
    sprites.push({ sprite: 'fx.p.beam', life: 260, tint: CREAM, keys: [{ t: 0, x: -44, y, sx: 0.6, sy: 0.8, a: 0.95 }, { t: 0.4, x: -46, y, sx: 2.6, sy: 0.8, a: 0.9 }, { t: 1, x: -28, y, sx: 0.5, sy: 0.4, a: 0 }] });
  }
  return { id: `fx.ring_pull${lite ? '/lite' : ''}${reduce ? '/reduce' : ''}`, durationMs: 560, sprites };
}

/**
 * `fx.stagger_splash` `{ dir }` on the troop the Assault Gun's high explosive shell lands on, `dir` the way the shell
 * flew (+x here): the blast goes through it and out of its back in one ragged fan, with clods thrown along. The first
 * two shells are a round hit on its front, so the third is told apart by where it goes.
 */
export function staggerSplashRecipe(k: FxKit, lite: boolean, reduce: boolean): FxRecipe {
  const sprites: SpriteSpec[] = [
    {
      sprite: 'fx.sig.p.blastFan',
      life: 340,
      keys: reduce
        ? [{ t: 0, x: 8, y: 2, sx: 1.1, sy: 1.1, a: 1 }, { t: 0.55, x: 8, y: 2, a: 1 }, { t: 1, x: 8, y: 2, sx: 1.1, sy: 1.1, a: 0 }]
        : [{ t: 0, x: 2, y: 2, sx: 0.4, sy: 0.6, a: 1 }, { t: 0.2, x: 8, y: 2, sx: 1.35, sy: 1.15, a: 1 }, { t: 0.55, x: 14, y: 2, sx: 1.2, sy: 1.1, a: 1 }, { t: 1, x: 34, y: 2, sx: 0.8, sy: 0.7, a: 0 }],
    },
  ];
  const particles: ParticleSpec[] = [];
  if (!lite) {
    particles.push({ sprite: 'fx.p.clod', count: 5, life: [300, 460], speed: [150, 260], angle: [-45, 5], gravity: 700, scale: [1.1, 0.8], alpha: [1, 0.3], spin: reduce ? [0, 0] : [-500, 500], box: [8, 12] });
    particles.push({ ...k.dust(4, 1), angle: [-20, 10], speed: [90, 170], drag: 3, life: [260, 420], box: [6, 12] });
  }
  return { id: `fx.stagger_splash${lite ? '/lite' : ''}${reduce ? '/reduce' : ''}`, durationMs: 420, sprites, particles };
}

/**
 * One star of the Star Mortar's row as it lands, its points in the ground at the origin: it slams down whole, stands a
 * moment and sinks out. All three stand at once, 40 lu apart, so the row is seen as a row.
 */
export function starLandRecipe(k: FxKit, lite: boolean, reduce: boolean): FxRecipe {
  const sprites: SpriteSpec[] = [
    {
      sprite: 'fx.sig.p.fallenStar',
      life: 520,
      keys: reduce
        ? [{ t: 0, y: -12, sx: 1, sy: 1, a: 1 }, { t: 0.7, y: -12, a: 1 }, { t: 1, y: -12, sx: 1, sy: 1, a: 0 }]
        : [{ t: 0, y: -26, sx: 0.8, sy: 1.25, a: 1, r: -24 }, { t: 0.1, y: -9, sx: 1.4, sy: 0.75, a: 1, r: 0 }, { t: 0.24, y: -15, sx: 1, sy: 1.15, a: 1, r: 0 }, { t: 0.36, y: -12, sx: 1.05, sy: 1, a: 1 }, { t: 0.72, y: -12, sx: 1, sy: 1, a: 1 }, { t: 1, y: -2, sx: 0.9, sy: 0.3, a: 0 }],
    },
  ];
  const particles: ParticleSpec[] = lite ? [] : [{ ...k.dust(4, 0.9), angle: [-170, -10], speed: [50, 110], drag: 3, life: [240, 400], box: [10, 2], delay: [40, 60] }];
  return { id: `fx.star_land${lite ? '/lite' : ''}${reduce ? '/reduce' : ''}`, durationMs: 560, sprites, particles };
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
      for (const rig of [0, 1]) for (const size of [0, 1]) out.push(overrunKickRecipe(k, rig, size, lite, reduce));
      for (const bio of [false, true]) out.push(mendRecipe(k, bio, lite, reduce));
      out.push(mendRecipe(k, true, lite, reduce, true));
      out.push(geodeBurstRecipe(k, 60, lite, reduce), ringPullRecipe(lite, reduce), staggerSplashRecipe(k, lite, reduce), starLandRecipe(k, lite, reduce));
      out.push(hardlightOffScreenRecipe(16, 42, lite, reduce), hardlightOnScreenRecipe(k, 16, 42, lite, reduce));
    }
  }
  return out;
}


function fxRecipes3(k: FxKit, cached: (key: string, make: () => FxRecipe) => FxRecipe): FxRecipe[] {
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
    one('fx.overrun_kick', 480, (o, lite, reduce) => {
      const [rig, size] = [code(o, 'rig', OVERRUN_RIGS.length), code(o, 'size', SIG_SIZES.length)];
      return [`kick|${rig}|${size}|${lite}|${reduce}`, () => overrunKickRecipe(k, rig, size, lite, reduce)];
    }),
    one('fx.mend', 760, (o, lite, reduce) => {
      const bio = flag(o, 'bio');
      const crowd = flag(o, 'crowd');
      return [`mend|${bio}|${crowd}|${lite}|${reduce}`, () => mendRecipe(k, bio, lite, reduce, crowd)];
    }),
    one('fx.geode_burst', 760, (o, lite, reduce) => {
      const r = radiusStep(o['radius'], 30, 120, 60);
      return [`geode|${r}|${lite}|${reduce}`, () => geodeBurstRecipe(k, r, lite, reduce)];
    }),
    { id: 'fx.geode_cracks', durationMs: 600_000, maxInstances: 1, loops: true, custom: (ctx) => new GeodeCracksFx(ctx) },
    { id: 'fx.pulse_ring', durationMs: 760, maxInstances: 1, custom: (ctx) => new PulseRingFx(ctx) },
    { id: 'fx.pulse_tint', durationMs: 4000, maxInstances: 1, loops: true, custom: (ctx) => new PulseTintFx(ctx) },
    one('fx.ring_pull', 560, (_o, lite, reduce) => [`ringPull|${lite}|${reduce}`, () => ringPullRecipe(lite, reduce)]),
    one('fx.stagger_splash', 420, (_o, lite, reduce) => [`staggerSplash|${lite}|${reduce}`, () => staggerSplashRecipe(k, lite, reduce)]),
    {
      id: 'fx.star_land',
      durationMs: 3000,
      maxInstances: 1,
      // asked for when the star is fired: it lands `delayMs` later, when the sim's does
      custom: (ctx) => {
        const [lite, reduce] = motion(ctx.o);
        return new DelayedFx(ctx, cached(`starLand|${lite}|${reduce}`, () => starLandRecipe(k, lite, reduce)), Math.max(0, ctx.o['delayMs'] ?? 0));
      },
    },
  ];
}

/** The players of the drop-3 effects by id: each recipe's `custom` in `signatureRecipes.ts` plays the one of its id. */
export function signatureFxCustoms3(k: FxKit, cached: (key: string, make: () => FxRecipe) => FxRecipe): Readonly<Record<string, (ctx: CustomFxContext) => CustomFx>> {
  const out: Record<string, (ctx: CustomFxContext) => CustomFx> = {};
  for (const r of fxRecipes3(k, cached)) if (r.custom) out[r.id] = r.custom;
  return out;
}

/** The drop-3 recipes as this module plays them (the test checks `signatureRecipes.ts` declares the same). */
export function drop3FxRecipes(k: FxKit, cached: (key: string, make: () => FxRecipe) => FxRecipe): FxRecipe[] {
  return fxRecipes3(k, cached);
}

/** What `signatureRecipes.ts` reads once this module is loaded. */
export interface Drop3Fx {
  signatureFxCustoms3: typeof signatureFxCustoms3;
  signatureVariantRecipes3: typeof signatureVariantRecipes3;
}

export const DROP3_FX: Drop3Fx = { signatureFxCustoms3, signatureVariantRecipes3 };
