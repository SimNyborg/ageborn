/**
 * Sprite-sheet base view (DESIGN A11 Bases and Base clips) for the 3D-rendered bases.
 *
 * Frames: the body per crumble stage (75/50/25%), waving flags (looping clips, dropped by crumble
 * stage), Treasury props per level, prop loops (below). Code motion on top: torch and window light flicker, damage
 * smoke from stage 2, hit shake with a white flash and debris, the Last Stand horn and glow, the
 * evolve sequence, the Treasury and new-slot moments, and the collapse.
 *
 * The evolve sequence (A11, A12; owner 2026-09-28: "the base upgrade must be much more satisfying"):
 * - Build-up (`ascend(ms)`, the sim's Ascension, duck-typed on top of the BaseView contract): the
 *   base trembles harder and harder, light seeps through cracks, the windows burn brighter, energy
 *   motes rise from a glowing footprint and dust trickles off; the last 12% squash down in
 *   anticipation.
 * - Beat (`morphTo`, on `ageUp`): the old body breaks into shards that burst away, a core flash,
 *   a ground shockwave and an air ring, sparks and rubble; the new body assembles from bands that
 *   drop in bottom-up, each landing with a squash, a white edge flash and dust; then the whole base
 *   settles with overshoot, the flags unfurl and the Treasury pops back.
 * - Flourish: a gleam over the new body, twinkles at its lights and ledges, a light pulse.
 * Everything scales with the age (later ages: more shards, sparks and shake). If the next age's
 * sheet has not arrived yet, the build-up holds at its peak (at most 3 s).
 *
 * The Treasury moment (`setTreasury` up): coins burst out of the Treasury and rain back into it,
 * the new Treasury level pops in with squash and stretch and a golden glint. A new turret slot
 * (`mountBuilt(i)`, duck-typed): a ledge slides out of the wall and blocks fly in and set on it
 * with dust (metal plates and sparks from the Industrial Age on).
 *
 * The destroyed collapse (`collapseWith({ seed })`, duck-typed; `collapse()` uses the view's own seed):
 * the body trembles, sinks and leans while cracks spread along the coming fracture and dust trickles
 * off it, then the frame breaks into textured pieces (collapse/): towers topple toward the lane and
 * come apart in the air, the rest bursts out, everything tumbles, bounces and piles up; flag poles
 * snap, banners flutter down, lights die on their pieces, dust rolls out over a shockwave, and smoke,
 * embers and small fires linger over the stump. Seeded from match data, so replays look the same.
 *
 * Base skin models (PLAN 2c): `sourceFor(age)` names the age's own sheet, a skin model
 * (`art/bases/skins/<skin>.json`) where the side wears one. A model loads lazily: until it arrives the
 * age's standard sheet draws, tinted by the dressing's `setSkinTint` (the old tint skin), and when it
 * lands the model blooms in over the tinted base (a cross-fade with a small pop and twinkles; a plain
 * cross-fade under Reduce motion). A model's sheet takes no tint, and brings its own collapse topple,
 * material, rubble and dust colours and ambient spots (`meta.ageborn`, `skinModel()` and `ambientSpots()`
 * for the dressing). An evolve into a skinned age whose model is still loading assembles the standard
 * base of that age and swaps the model in afterwards (the build-up never waits for a skin). A Legendary
 * model (`meta.ageborn.aura: 'legendary'`: Crystal Spire, Nebula Ark) stands in a soft white aura that
 * breathes slowly (still under Reduce motion), dims with the crumble stages and goes out in the collapse;
 * a model whose meta places it (`auraLu`: Colossus Lighthouse's raised torch) wears it there as a round
 * halo that flickers with the fire instead.
 *
 * Prop loops (round 3, the base contract's generic `prop` clip, `meta.ageborn.props`): an N-frame loop over the
 * body (Windmill Redoubt's sails, Arctic Radar's dish, Crystal Spire's orbiting shards, Nebula Ark's nebula), in
 * front of or behind it, shown within its own crumble range, played by the view's clock from a seeded phase and
 * held at its rest step under Reduce motion; in the collapse it rides its piece down and fades.
 *
 * The world HD tier (`../../worldHd.ts`, `hdLink`): on a dense screen the base holds the HD sheet of the sheet it
 * draws (its age's base, or its skin model), taken with its first frame or motion change outside Lite (a battle that
 * starts at Lite never asks for one). It draws the 1x sheet until the HD one is loaded and on the GPU, then the 1x
 * frames fade out over the HD frames in step (`BASE_HD_FADE_MS`; the opening shows the 1x base first, so the
 * bases-first opening never waits for HD). The build-up of an evolve asks for the next age's HD sheet, so the new body
 * usually assembles in HD; the old age's HD sheet is let go of once its shards are gone (the drop-back: a passed age
 * keeps only its 1x copy). The collapse cuts its pieces from the sheet drawn, along the 1x sheet's outline (which
 * keeps its decoded copy: an HD sheet's is released once it is on the GPU). Lite (Graphics Auto's drop) draws the 1x
 * sheet at once and lets go of the HD holds (after an evolve, a skin's bloom or the collapse that draws from them),
 * and no new hold starts while it lasts. A base that goes before its side left the opening age lets its HD sheet
 * linger (`WORLD_HD_LINGER_MS`), so a Restart's new base takes it back without loading it in the countdown.
 *
 * Reduce motion (`setMotion`): no shake, no flying shards and no squash bounces (fades instead).
 * Lite: fewer shards, bands and particles. All of it is cosmetic; the sim owns every timing.
 *
 * The root sits on the gate at ground level; side 1 is mirrored. `mountPoints()` returns the
 * sheet's `mountsLu` (the same four points in every age, `WORLD_BASE_MOUNTS_LU`), so turrets and
 * tap targets sit on real ledges and never move on a morph.
 */
import { Container, Sprite, Texture } from 'pixi.js';
import type { BaseView, VisualDef } from '@/contracts/art';
import type { AgeId, PendingAgeId, Pt, Side } from '@/contracts/ids';
import { mulberry32, type CosmeticRng } from '@/core/rng';
import { AGES } from '../../ages';
import type { PartBaker } from '../../bake';
import { FX_ZONES } from '../../effects/sprites';
import { CLIP_TIMING } from '../../style';
import { baseSheetSource } from '../../manifest.world';
import { partSprite, PuffList } from '../procedural/shared';
import { clipDurations, frameIndex, isBaseSkinSource, setFrame, WORLD_RETRY_MS, type WorldAtlas, type WorldHdLink, type WorldSheet } from '../worldAtlas';
import { CollapseView } from './collapse/collapseView';
import { collapseProfileFor, type CollapseMaterial } from './collapse/profiles';
import { warmCollapse } from './collapse/warm';
import {
  Bits,
  bump,
  clamp01,
  DEFAULT_MOTION,
  destroyPiece,
  easeInQuad,
  easeOutBack,
  easeOutCubic,
  makePiece,
  springSettle,
  texRect,
  unionRect,
  type Piece,
  type Rect,
  type ViewMotion,
} from './upgradeFx';

export interface AtlasBaseOptions {
  age: AgeId;
  side: Side;
  teamColor: number;
  decor: PartBaker;
  seed: number;
  world: WorldAtlas;
  /** The sheet source of an age's base (for morphs); undefined when that age has no sheet. */
  sourceFor: (age: AgeId) => string | undefined;
  def: VisualDef;
  /**
   * The collapse kit sheet of an age (3D debris and rubble heaps, manifest `clips.collapse`), loaded
   * lazily once the base is badly damaged; undefined when that age has none (code-drawn debris).
   */
  collapseKitFor?: (age: AgeId) => string | undefined;
  /**
   * The world HD tier (`../../worldHd.ts`): a hold on the HD sheet of a sheet source (`WorldAtlas.hdLink`), null when
   * it has none or the tier is off. Absent: the 1x sheets only.
   */
  hdLink?: (source: string) => WorldHdLink | null;
}

/** The beats of the destroyed collapse (ms of game time from its start), for the render layer's feel. */
export interface CollapseBeats {
  breakMs: number;
  landMs: number;
  settleMs: number;
  material: CollapseMaterial;
}

/** Where a mount is during the collapse (the root's parent space), so its turret falls with it. */
export interface MountPose {
  x: number;
  y: number;
  rotation: number;
  landed: boolean;
}

interface Pair {
  c: Container;
  team: Sprite;
  base: Sprite;
  /** The world HD tier's cross-fade: the 1x frame (and its team twin) fading out over the HD one, in step with it. */
  ghost?: { team: Sprite; base: Sprite } | null;
}

function pair(tint: number): Pair {
  const c = new Container();
  const team = new Sprite(Texture.EMPTY);
  team.tint = tint;
  const base = new Sprite(Texture.EMPTY);
  c.addChild(team, base);
  return { c, team, base, ghost: null };
}

/** The world HD tier: how long the 1x frames fade out over the HD ones when a base on screen switches (ms). */
export const BASE_HD_FADE_MS = 420;

/** Rubble tints per age: the base's own large-area colours (wall, dark stone, accent material). */
const RUBBLE_COLORS: Record<AgeId | PendingAgeId, readonly number[]> = {
  stone: [0x8c7b68, 0x77695a, 0xa08e78, 0x6e8b3d],
  medieval: [0x9a9c98, 0x7c7f80, 0xaeb0aa, 0x7a5e44],
  gunpowder: [0xb8a88a, 0x9a8c72, 0xcabb9c, 0x857860],
  modern: [0xa29f96, 0x86837b, 0xb6b3a9, 0x62664a],
  future: [0xbfc4cb, 0x3a3f4a, 0xced3d9, 0x23262e],
  // A17.12: Ziggurat sandstone and verdigris, Foundry brick and iron, Star Ark hull plates and void
  bronze: [0xcdbe9e, 0xb0a282, 0xdccfb2, 0x4f8f7f],
  industrial: [0x8a6a63, 0x5b6168, 0x9c7e76, 0x2b2a2e],
  cosmic: [0xc8c4dc, 0x33264c, 0xe0dcf2, 0x8e44c8],
  // Samurai (6.1): plaster white, lacquer black, roof-tile iron grey, aged cedar
  shogun: [0xece7db, 0x312c2a, 0x666b72, 0x6e5644],
};
const DUST_COLORS: Record<AgeId | PendingAgeId, number> = {
  stone: 0xb8a88e,
  bronze: 0xcfc2a6,
  medieval: 0xb4b2aa,
  gunpowder: 0xcfc2a6,
  industrial: 0xa8a29a,
  modern: 0xb0ada4,
  future: 0xa8adb8,
  cosmic: 0xa8a4c0,
  shogun: 0xc9bfa8,
};
/** Sparks and energy of the evolve per age: pale warm for the old ages, mint and lilac for the last (A11 colour rule). */
const ENERGY_COLORS: Record<AgeId | PendingAgeId, number> = {
  stone: 0xfff0d2,
  bronze: 0xfff0d2,
  medieval: 0xfff4dc,
  gunpowder: 0xfff4dc,
  industrial: 0xfff6e4,
  modern: 0xf4f8ff,
  future: 0xc8fff0,
  cosmic: 0xe6dcff,
  shogun: 0xfff4dc,
};
/** At most this many rubble chunks live at once (hits, crumbles and the collapse share it). */
const MAX_CHUNKS = 40;
/** When a live base asks for its collapse kit if no hit has asked first (game ms; well after the opening load). */
const KIT_ASK_MS = 4000;
/** A kit piece thrown as a crumble chip is about this long (lu, before its size and random grow): the size of the old rocks. */
const KIT_CHIP_LU = 9.5;
const EVOLVE_FLASH_MAX = 0.55;
/** The reference length of the evolve beat; a morph of `ms` scales every beat time by ms / 1800. */
const MORPH_REF_MS = CLIP_TIMING.baseMorphMs;
/** Longest hold at the peak of the build-up while the next age's sheet loads. */
const MAX_HOLD_MS = 3000;
const GOLD = 0xffd760;
const GOLD_GLINT = 0xfff0b8;

interface Chunk {
  s: Container;
  vx: number;
  vy: number;
  spin: number;
  age: number;
  life: number;
  bounces: number;
}

const LIGHT_COLORS: Record<AgeId | PendingAgeId, number> = {
  stone: 0xffc27a,
  medieval: 0xffd08a,
  gunpowder: 0xffd89a,
  modern: 0xf2ecd2,
  future: 0x9ff5d8,
  bronze: 0xffc27a, // braziers
  industrial: 0xf6e2b0, // gas lamps
  cosmic: 0xa8f2dc, // mint hull lights
  shogun: 0xffd9a0, // paper lanterns
};

/** A light leaking through a crack during the build-up. */
interface Crack {
  c: Container;
  at: number;
  phase: number;
  a: number;
}

interface Ascend {
  t: number;
  ms: number;
  cracks: Crack[];
  footprint: Container;
  moteAcc: number;
  dustAcc: number;
  over?: number;
}

interface Shard {
  p: Piece;
  vx: number;
  vy: number;
  spin: number;
  life: number;
}

interface Band {
  p: Piece;
  start: number;
  dur: number;
  drop: number;
  landed: boolean;
}

interface Morph {
  age: AgeId;
  ms: number;
  /** Time since the beat (ms); negative while waiting for the next sheet. */
  t: number;
  hold: number;
  started: boolean;
  next: WorldSheet | null;
  /** The source `next` came from (a skin model, or the age's standard sheet while the model loads). */
  nextSource: string | null;
  power: number;
  shards: Shard[];
  bands: Band[];
  /** Beat time when every band has landed: art shows, the settle and the flags start. */
  assembled: number;
  shown: boolean;
  end: number;
  twinkled: number;
}

/** A block flying onto a new ledge (new turret slot). */
interface Flyer {
  s: Container;
  x0: number;
  y0: number;
  x1: number;
  y1: number;
  arc: number;
  spin: number;
  delay: number;
  t: number;
  T: number;
  hold: number;
  landed: boolean;
}

interface SlotBuild {
  x: number;
  y: number;
  t: number;
  ledge: Container;
  flyers: Flyer[];
  metal: boolean;
}

/** A skin model blooming in over the tinted standard base (ms since it started; the old body fades). */
interface Reskin {
  t: number;
  ghost: Container;
}

const RESKIN_MS = 460;
const RESKIN_REDUCE_MS = 260;

/** The Legendary aura (PLAN 2c "white Legendary aura"): a pale lilac-white additive halo, its peak alpha. */
const AURA_TINT = 0xf6f0ff;
// normal blending (a little stronger than the old additive 0.3, which looked the same on the near-white tint): an
// additive aura between the shadow and the body broke the base's batch twice a side (frame time, round 3b)
const AURA_ALPHA = 0.42;
const AURA_PX = 64;
/** Times a base view asks again for a sheet that failed (a dropped fetch), {@link WORLD_RETRY_MS} apart. */
const RETRY_TRIES = 3;
let auraTex: Texture | null = null;

/** The aura's soft radial falloff (a 64 px canvas, made once and shared); empty without a canvas (tests). */
function auraTexture(): Texture {
  if (auraTex) return auraTex;
  if (typeof document === 'undefined') return Texture.EMPTY;
  const c = document.createElement('canvas');
  c.width = AURA_PX;
  c.height = AURA_PX;
  const ctx = c.getContext('2d');
  if (!ctx) return Texture.EMPTY;
  const h = AURA_PX / 2;
  const g = ctx.createRadialGradient(h, h, 0, h, h, h);
  g.addColorStop(0, 'rgba(255,255,255,1)');
  g.addColorStop(0.35, 'rgba(255,255,255,0.62)');
  g.addColorStop(0.7, 'rgba(255,255,255,0.18)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, AURA_PX, AURA_PX);
  auraTex = Texture.from(c);
  return auraTex;
}

/** The top (lu above the ground) of a base sheet's undamaged body, or null when the sheet has none. */
export function bodyTopLu(sheet: Pick<WorldSheet, 'animations' | 'luPerUnit'>): number | null {
  const body = sheet.animations['body']?.[0];
  if (!body?.defaultAnchor) return null;
  return (body.defaultAnchor.y * body.orig.height - (body.trim?.y ?? 0)) * sheet.luPerUnit;
}

export class AtlasBaseView implements BaseView {
  readonly root = new Container();
  private readonly body = new Container();
  private readonly art = new Container();
  private readonly lightLayer = new Container();
  /** New-body bands while it assembles (lu, mirrored with the body). */
  private readonly bandLayer = new Container();
  /** Crack light of the build-up (lu, mirrored with the body, so it shakes along). */
  private readonly crackLayer = new Container();
  /** Shards of the old body (lu, mirrored; not squashed with the body). */
  private readonly shardLayer = new Container();
  private readonly overlay = new Container();
  private readonly fxLayer = new Container();
  private readonly glow: Container;
  private readonly horn: Container;
  private readonly puffs: PuffList;
  private readonly bits: Bits;
  private readonly chunkLayer = new Container();
  private chunks: Chunk[] = [];
  private readonly shadow: Container;
  private readonly rng: CosmeticRng;
  private readonly facing: 1 | -1;
  private sheet: WorldSheet;
  private age: AgeId;
  private backFlags: Pair[] = [];
  private frontFlags: Pair[] = [];
  /** The sheet's prop loops (round 3), behind and in front of the body, and each one's step durations. */
  private backProps: Pair[] = [];
  private frontProps: Pair[] = [];
  private propDurations: number[][] = [];
  /** Where the prop loops start (ms of their clock): seeded, so two bases never turn in step. */
  private readonly propPhase: number;
  private bodyPair: Pair;
  private treasuryPair: Pair;
  private readonly flash: Sprite;
  /** The Legendary aura behind the body (hidden for other sheets) and its base scale for the sheet. */
  private readonly aura: Sprite;
  private auraOn = false;
  private auraScale = { x: 1, y: 1 };
  /** Where the aura shines when the sheet places it (`meta.ageborn.auraLu`, screen lu from the gate, y up). */
  private auraAt: { x: number; y: number; r: number } | null = null;
  private lights: { s: Container; phase: number; crumbleMax: number; a: number }[] = [];
  private crumble = 0;
  private treasury = 0;
  private clockMs = 0;
  private shakeMs = 0;
  private shakeAmp = 1;
  private flashMs = 0;
  private popMs = 0;
  private smokeAcc = 0;
  private hornOn = false;
  private motion: ViewMotion = DEFAULT_MOTION;
  /** False until the first update: the state a view is created with never plays a moment. */
  private live = false;
  private ascending: Ascend | null = null;
  private morph: Morph | null = null;
  /** The Treasury pop (ms since it started; -1 = none) and whether coins fly with it. */
  private treasuryT = -1;
  private slots: SlotBuild[] = [];
  /** Extra light on the windows (the build-up and the flourish), 0..1.5. */
  private lightBoost = 0;
  private collapseT = -1;
  /** The collapse kit was asked for (the first hit or crumble asks, so the debris can be the base's own pieces). */
  private kitAsked = false;
  private collapsing: CollapseView | null = null;
  /** The light multiplier of the collapse build-up (failing power flickers, fires flare). */
  private collapseLight = 1;
  private destroyed = false;
  /** A cosmetic base skin's body tint (A18.9.4), or null; the team layer keeps its colour. */
  private skinTint: number | null = null;
  /** The sheet source drawn now (a skin model, or the age's standard sheet while the model loads). */
  private source: string;
  /** The 1x sheet of `source`; `sheet` is it, or its HD sheet (the world HD tier). */
  private x1: WorldSheet;
  /** The hold on `source`'s HD sheet (null: none, or the tier is off). */
  private hd: WorldHdLink | null = null;
  /** The next age's HD sheet, asked for at the build-up (`ascend`) so the new body assembles in HD. */
  private nextHd: WorldHdLink | null = null;
  /** HD holds of sheets the view left during an evolve: they go once the old body's shards are gone (`finishMorph`). */
  private retiredHd: WorldHdLink[] = [];
  /** The HD cross-fade: ms into it, and the 1x sheet whose frames fade out over the HD ones (`BASE_HD_FADE_MS`). */
  private hdFade: { t: number; from: WorldSheet } | null = null;
  /** Sheets this view asked the world atlas for (each once, until a failed ask's retry comes round). */
  private readonly requested = new Set<string>();
  /** Failed asks (a dropped fetch on mobile data) and the render time left until this view asks again. */
  private readonly retry = new Map<string, number>();
  /** How often each sheet has failed for this view: it stops asking after {@link RETRY_TRIES} (the next match tries). */
  private readonly failures = new Map<string, number>();
  private reskin: Reskin | null = null;

  constructor(private readonly o: AtlasBaseOptions) {
    const s = o.world.get(o.def.source);
    if (!s) throw new Error(`World sheet "${o.def.source}" is not loaded`);
    this.x1 = s;
    this.source = o.def.source;
    // the 1x sheet until the world HD tier's hold, taken outside Lite (`checkHd`), hands over the HD sheet
    this.sheet = s;
    // compile the collapse code now, while the scene loads, not on the frame the base falls
    warmCollapse();
    this.age = o.age;
    this.facing = o.side === 0 ? 1 : -1;
    this.rng = mulberry32(o.seed);
    // its own stream, so the loops' phase never shifts the view's other cosmetic randomness
    this.propPhase = Math.floor(mulberry32((o.seed ^ 0x2f6b9e1d) >>> 0).next() * 60000);
    this.root.label = o.def.source;
    this.bodyPair = pair(o.teamColor);
    this.treasuryPair = pair(o.teamColor);
    this.flash = new Sprite(Texture.EMPTY);
    this.flash.blendMode = 'add';
    this.flash.tint = 0xfff0d8;
    this.flash.visible = false;
    this.aura = new Sprite(auraTexture());
    this.aura.anchor.set(0.5);
    this.aura.tint = AURA_TINT;
    this.aura.visible = false;
    this.body.addChild(this.art, this.lightLayer, this.bandLayer, this.crackLayer);
    this.body.scale.x = this.facing;
    this.shardLayer.scale.x = this.facing;
    this.glow = partSprite(o.decor, 'fx.p.glow', FX_ZONES);
    this.glow.tint = 0xffb3a0;
    this.glow.visible = false;
    this.horn = partSprite(o.decor, 'icon.horn', { ...FX_ZONES, bone: 0xede3c8, metal: 0x9aa3ab });
    this.horn.visible = false;
    // soft contact shadow: a wide pale ellipse and a tighter darker one at the foot
    this.shadow = new Container();
    for (const [sx, sy, a] of [
      [1, 1, 0.9],
      [0.72, 0.55, 1],
    ] as const) {
      const sh = partSprite(o.decor, 'shared.shadow', FX_ZONES);
      sh.scale.set(sx, sy);
      sh.alpha = a;
      this.shadow.addChild(sh);
    }
    this.root.addChild(this.shadow, this.aura, this.glow, this.body, this.shardLayer, this.overlay, this.chunkLayer, this.fxLayer);
    this.overlay.addChild(this.horn);
    this.puffs = new PuffList(this.overlay);
    this.bits = new Bits(this.fxLayer);
    this.build();
  }

  /** (Re)builds the sprite layers for the current sheet. */
  private build(): void {
    // the flash sprite lives across rebuilds (it is re-added below): only detach it
    for (const c of [...this.art.children]) {
      if (c === this.flash) this.art.removeChild(c);
      else c.destroy({ children: true });
    }
    for (const c of [...this.lightLayer.children]) c.destroy({ children: true });
    const m = this.sheet.meta;
    const k = this.sheet.luPerUnit;
    this.art.scale.set(k);
    const tint = this.o.teamColor;
    this.bodyPair = pair(tint);
    // a skin model is the skin itself: the old body tint is for the standard sheet only
    if (this.skinTint !== null && !m.skin) this.bodyPair.base.tint = this.skinTint;
    this.treasuryPair = pair(tint);
    const flags = m.flags ?? [];
    this.backFlags = flags.filter((f) => f.z === 'back').map(() => pair(tint));
    this.frontFlags = flags.filter((f) => f.z !== 'back').map(() => pair(tint));
    // prop loops (round 3): back props, back flags, the body, the Treasury, front props, front flags
    const props = m.props ?? [];
    const propPair = (alpha: number | undefined): Pair => {
      const p = pair(tint);
      p.c.alpha = alpha ?? 1;
      return p;
    };
    this.backProps = props.filter((q) => q.z === 'back').map((q) => propPair(q.alpha));
    this.frontProps = props.filter((q) => q.z !== 'back').map((q) => propPair(q.alpha));
    this.propDurations = props.map((q) => clipDurations(this.sheet, q.clip));
    this.art.addChild(
      ...this.backProps.map((p) => p.c),
      ...this.backFlags.map((p) => p.c),
      this.bodyPair.c,
      this.flash,
      this.treasuryPair.c,
      ...this.frontProps.map((p) => p.c),
      ...this.frontFlags.map((p) => p.c),
    );
    this.lights = (m.lightsLu ?? []).map((l, i) => {
      const s = partSprite(this.o.decor, 'fx.p.glow', FX_ZONES);
      s.tint = LIGHT_COLORS[this.age];
      s.blendMode = 'add';
      s.position.set(l.x, -l.y);
      s.scale.set(Math.max(0.5, l.r / 9));
      this.lightLayer.addChild(s);
      return { s, phase: i * 1.7, crumbleMax: l.crumbleMax, a: 0.38 };
    });
    this.placeHorn();
    const w = m.widthLu ?? 160;
    this.shadow.position.set(-w * 0.48 * this.facing, 3);
    this.shadow.scale.set((w * 1.25) / 36, 2.4);
    // a Legendary model's aura: an upright ellipse a little larger than the body, or a round halo where the
    // sheet places it (Colossus Lighthouse's torch)
    this.auraOn = m.aura === 'legendary';
    this.aura.visible = this.auraOn;
    const tw = Math.max(1, this.aura.texture.width);
    this.auraAt = this.auraOn && m.auraLu ? m.auraLu : null;
    this.auraScale = this.auraAt ? { x: (this.auraAt.r * 2) / tw, y: (this.auraAt.r * 2) / tw } : { x: (w * 1.55) / tw, y: (m.heightLu * 1.3) / tw };
    this.aura.scale.set(this.auraScale.x, this.auraScale.y);
    this.show();
  }

  private placeHorn(): void {
    const h = this.sheet.meta.hornLu ?? [-80, 250];
    this.horn.position.set(h[0] * this.facing, -h[1]);
    this.horn.scale.set(1.6);
    const hc = this.o.def.anchors.hitCenter;
    this.glow.position.set(hc.x * this.facing, hc.y);
    this.glow.scale.set(this.sheet.meta.heightLu / 14);
  }

  /**
   * Duck-typed by the base dressing (A18.9.4): tints the body, never the team layer (A11). A skin model
   * takes no tint; the tint shows only while the standard sheet stands in for a model that is loading.
   */
  setSkinTint(tint: number | null): void {
    this.skinTint = tint;
    this.bodyPair.base.tint = tint !== null && !this.sheet.meta.skin ? tint : 0xffffff;
  }

  /**
   * Duck-typed for the battle camera (item 38): how tall (lu above the ground) the whole body stands, without its flags, from
   * its sheet's own trimmed frame, so a new skin brings its height along.
   */
  topLu(): number | null {
    return bodyTopLu(this.x1);
  }

  /** Duck-typed for the dressing (PLAN 2c): the skin whose model shows now, or null (a standard sheet). */
  skinModel(): string | null {
    return this.sheet.meta.skin ?? null;
  }

  /**
   * Duck-typed for the dressing: where a skin model's ambient code particles start (base-local lu,
   * unmirrored, y up; the dressing mirrors them with the side). Empty for a standard sheet.
   */
  ambientSpots(): readonly { kind: string; x: number; y: number; r: number; rate: number; color?: string }[] {
    return this.sheet.meta.skin ? (this.sheet.meta.ambientLu ?? []) : [];
  }

  /** The sheet source drawn now (tests, the dev pages). */
  get sheetSource(): string {
    return this.source;
  }

  mountPoints(): Pt[] {
    return (this.sheet.meta.mountsLu ?? []).map(([x, y]) => ({ x: this.root.x + x * this.facing, y: this.root.y - y }));
  }

  /**
   * Motion options from the render layer (duck-typed on top of the BaseView contract). Lite (the Graphics preset, or
   * Auto dropping to it) goes back to the 1x sheet and lets go of the HD one (`checkHd`, at once unless an evolve, a
   * skin's bloom or the collapse still draws from it).
   */
  setMotion(m: ViewMotion): void {
    this.motion = m;
    this.checkHd();
  }

  // ------------------------------------------------------------------------------------------
  // The world HD tier

  /** The sheet drawn now: the 1x sheet of its source, or its HD sheet (tests, dev pages). */
  get drawnSheet(): WorldSheet {
    return this.sheet;
  }

  /** True while something draws from the sheets' textures besides the view's own sprites (shards, bands, ghosts, pieces). */
  private hdBusy(): boolean {
    return this.morph !== null || this.reskin !== null || this.collapsing !== null || this.destroyed;
  }

  /**
   * The world HD tier, every update and motion change: under Lite the view goes back to its 1x sheet and lets go of its
   * HD holds; else the hold on its source's HD sheet starts (once), and the view switches to that sheet once it can be
   * drawn: at once while the base is out of sight (its first frame, a base made again whose HD sheet another view
   * holds), otherwise the 1x frames fade out over the HD ones (`BASE_HD_FADE_MS`). Never in the middle of an evolve, a
   * skin's bloom or the collapse, which draw from the sheets' textures themselves.
   */
  private checkHd(): void {
    this.releaseRetiredHd();
    if (this.hdBusy()) return;
    if (this.motion.lite) {
      if (this.sheet !== this.x1) {
        this.endHdFade();
        this.sheet = this.x1;
        this.show();
      }
      for (const l of [this.hd, this.nextHd]) l?.release();
      this.hd = null;
      this.nextHd = null;
      return;
    }
    this.hd ??= this.o.hdLink?.(this.source) ?? null;
    if (this.sheet !== this.x1 || !this.hd) return;
    const hd = this.hd.sheet();
    if (!hd) return;
    const unseen = !this.live || !this.root.visible || this.root.alpha < 0.05 || this.art.alpha < 0.05;
    const from = this.sheet;
    this.sheet = hd;
    if (!unseen) this.startHdFade(from);
    this.show();
  }

  /**
   * The view draws `source` (its 1x sheet `x1`) from now on: an evolve's new age, a skin model that landed. The HD hold
   * of the old source is kept until nothing draws its textures any more (`releaseRetiredHd`); the next age's one asked
   * for at the build-up becomes the source's hold when it is that one, and its HD sheet is drawn at once when it is in;
   * otherwise the next `checkHd` takes the source's hold (outside Lite).
   */
  private adopt(source: string, x1: WorldSheet): void {
    this.endHdFade();
    if (this.hd) this.retiredHd.push(this.hd);
    let link: WorldHdLink | null = null;
    if (this.nextHd && this.nextHd.source === source.replace(/\.json$/, '.hd.json')) link = this.nextHd;
    else this.nextHd?.release();
    this.nextHd = null;
    this.hd = link;
    this.source = source;
    this.root.label = source;
    this.x1 = x1;
    this.sheet = (!this.motion.lite && this.hd?.sheet()) || x1;
  }

  /**
   * Lets go of the HD holds of sheets the view left (the drop-back) once nothing draws their textures: no evolve's
   * shards or bands, no skin bloom's ghost.
   */
  private releaseRetiredHd(): void {
    if (this.retiredHd.length === 0 || this.morph !== null || this.reskin !== null) return;
    for (const l of this.retiredHd) l.release();
    this.retiredHd = [];
  }

  /** Starts the HD cross-fade: a ghost of each pair, drawn from `from` over the HD frames, fades out. */
  private startHdFade(from: WorldSheet): void {
    this.endHdFade();
    this.hdFade = { t: 0, from };
    for (const p of this.pairs()) {
      const team = new Sprite(Texture.EMPTY);
      team.tint = p.team.tint;
      const base = new Sprite(Texture.EMPTY);
      base.tint = p.base.tint;
      // over the pair's HD frame (the body's flash stays above everything in the art)
      p.c.addChildAt(team, p.c.getChildIndex(p.base) + 1);
      p.c.addChildAt(base, p.c.getChildIndex(team) + 1);
      p.ghost = { team, base };
    }
  }

  private stepHdFade(dtMs: number): void {
    const f = this.hdFade;
    if (!f) return;
    f.t += dtMs;
    const u = clamp01(f.t / BASE_HD_FADE_MS);
    // ease in and out: the sharper frames come through without a visible step
    const a = 1 - u * u * (3 - 2 * u);
    for (const p of this.pairs()) {
      if (!p.ghost) continue;
      p.ghost.team.alpha = a;
      p.ghost.base.alpha = a;
    }
    if (u >= 1) this.endHdFade();
  }

  private endHdFade(): void {
    if (!this.hdFade) return;
    this.hdFade = null;
    for (const p of this.pairs()) {
      p.ghost?.team.destroy();
      p.ghost?.base.destroy();
      p.ghost = null;
    }
  }

  /** Every sprite pair the view draws its sheet into. */
  private pairs(): Pair[] {
    return [this.bodyPair, this.treasuryPair, ...this.backFlags, ...this.frontFlags, ...this.backProps, ...this.frontProps];
  }

  /** Shows step `i` of `clip` on a pair from the sheet drawn (and, in the HD cross-fade, the 1x step on its ghost). */
  private frameOf(p: Pair, clip: string, i: number): void {
    const A = this.sheet.animations;
    setFrame(p.base, A[clip]?.[i]);
    setFrame(p.team, A[`${clip}_team`]?.[i]);
    const g = p.ghost;
    const from = this.hdFade?.from;
    if (g && from) {
      setFrame(g.base, from.animations[clip]?.[i]);
      setFrame(g.team, from.animations[`${clip}_team`]?.[i]);
    }
  }

  setCrumble(stage: 0 | 1 | 2 | 3): void {
    if (this.collapsing) return;
    // the collapse kit of this age streams in once the base is damaged: its pieces are the crumble's debris too
    if (stage >= 1) this.loadKit();
    if (stage > this.crumble) this.debris(4 + stage * 2);
    this.crumble = stage;
    this.show();
  }

  /**
   * Asks for the collapse kit once: on the first hit, or a few seconds into the battle (about 10-15 KB, long after the
   * opening load), so it is there before the first crumble and the chips are the base's own pieces.
   */
  private askKit(): void {
    if (this.kitAsked) return;
    this.kitAsked = true;
    this.loadKit();
  }

  private loadKit(): WorldSheet | null {
    const src = this.o.collapseKitFor?.(this.age);
    if (!src) return null;
    const hit = this.o.world.get(src);
    if (hit) return hit;
    void this.o.world.ensure(src);
    return null;
  }

  setTreasury(level: number): void {
    const up = level > this.treasury;
    this.treasury = level;
    this.show();
    if (!up || !this.live) return;
    this.popMs = 320;
    // during the evolve the assembly pops the Treasury itself
    if (this.morph && !this.morph.shown) return;
    this.treasuryT = 0;
    this.coinBurst();
  }

  /**
   * The Ascension build-up (duck-typed; render calls it on `ascendStart`): `ms` is the time until
   * `ageUp`, when `morphTo` fires the beat.
   */
  ascend(ms: number): void {
    if (this.destroyed || this.collapseT >= 0) return;
    this.endAscend(false);
    // the next age's skin model (when the side wears one) starts streaming now, so it is usually in
    // by the beat; if not, the standard base of that age assembles and the model swaps in after
    const next = AGES[AGES.indexOf(this.age) + 1];
    if (next) this.request(this.o.sourceFor(next));
    // the world HD tier: the next age's HD sheet loads through the build-up, so the new body assembles in HD
    const nextSource = next ? this.o.sourceFor(next) : undefined;
    if (nextSource && !this.motion.lite && this.nextHd?.source !== nextSource.replace(/\.json$/, '.hd.json')) {
      this.nextHd?.release();
      this.nextHd = this.o.hdLink?.(nextSource) ?? null;
    }
    const footprint = partSprite(this.o.decor, 'fx.p.glow', FX_ZONES);
    footprint.tint = ENERGY_COLORS[this.age];
    footprint.blendMode = 'add';
    const r = this.bodyRect();
    footprint.position.set((r ? r.x + r.w / 2 : -80) * this.facing, -2);
    footprint.scale.set(((r?.w ?? 160) * 0.75) / 10, 1.6);
    footprint.alpha = 0;
    this.overlay.addChildAt(footprint, 0);
    this.ascending = { t: 0, ms: Math.max(300, ms), cracks: this.makeCracks(), footprint, moteAcc: 0, dustAcc: 0 };
  }

  /** A new turret slot is built on mount `i` (duck-typed; render calls it on `mountBought`). */
  mountBuilt(i: number): void {
    const m = this.sheet.meta.mountsLu?.[i];
    if (!m || this.destroyed) return;
    const colors = this.rubbleOf(this.age);
    const metal = AGES.indexOf(this.age) >= AGES.indexOf('industrial');
    const x = m[0] * this.facing;
    const y = -m[1];
    const ledge = new Container();
    const slab = partSprite(this.o.decor, 'fx.p.beam', FX_ZONES);
    slab.tint = colors[1] ?? 0x77695a;
    slab.position.set(0, -2);
    slab.scale.set(1, 1.3);
    const lip = partSprite(this.o.decor, 'fx.p.beam', FX_ZONES);
    lip.tint = colors[2] ?? 0xa08e78;
    lip.scale.set(1, 0.5);
    lip.position.set(0, -3.2);
    // a dark underside and a warm top edge so the grey ledge reads against the grey wall
    const under = partSprite(this.o.decor, 'fx.p.beam', FX_ZONES);
    under.tint = 0x2a2220;
    under.alpha = 0.7;
    under.scale.set(1, 0.9);
    under.position.set(0, 2.4);
    const edge = partSprite(this.o.decor, 'fx.p.beam', FX_ZONES);
    edge.tint = 0xffe7b0;
    edge.blendMode = 'add';
    edge.alpha = 0.55;
    edge.scale.set(1, 0.22);
    edge.position.set(0, -4.4);
    ledge.addChild(under, slab, lip, edge);
    // the ledge slides out of the wall toward the lane: its left end sits at the wall
    ledge.position.set(x - 18 * this.facing, y + 2);
    ledge.scale.set(0, 1.4);
    this.overlay.addChild(ledge);
    const flyers: Flyer[] = [];
    const n = this.motion.lite ? 4 : 6;
    for (let j = 0; j < n; j++) {
      const s = partSprite(this.o.decor, metal ? 'fx.p.chunk' : j % 2 ? 'fx.p.rock' : 'fx.p.rock2', FX_ZONES);
      s.tint = colors[j % 3] ?? 0x8c7b68;
      s.scale.set(metal ? 1.9 : 1.8);
      s.visible = false;
      this.overlay.addChild(s);
      const x1 = x + (-15 + (30 * j) / Math.max(1, n - 1)) * this.facing;
      flyers.push({
        s,
        x0: x - (30 + this.rng.next() * 30) * this.facing,
        y0: y + 50 + this.rng.next() * 30,
        x1,
        y1: y - 3,
        arc: 45 + this.rng.next() * 25,
        spin: (this.rng.next() - 0.5) * 14,
        delay: 140 + j * 70,
        t: 0,
        T: 240,
        hold: 520 - j * 40,
        landed: false,
      });
    }
    this.slots.push({ x, y, t: 0, ledge, flyers, metal });
    this.dust(x, y + 2, 3, 0.8);
  }

  morphTo(age: AgeId, ms: number = CLIP_TIMING.baseMorphMs): void {
    if (this.collapsing) return;
    this.finishMorph();
    const idx = Math.max(0, AGES.indexOf(age));
    const m: Morph = {
      age,
      ms: Math.max(200, ms),
      t: 0,
      hold: 0,
      started: false,
      next: null,
      nextSource: null,
      power: 0.78 + 0.075 * idx,
      shards: [],
      bands: [],
      assembled: 0,
      shown: false,
      end: 0,
      twinkled: 0,
    };
    this.morph = m;
    const src = this.o.sourceFor(age);
    if (src) {
      const hit = this.o.world.get(src);
      if (hit) {
        m.next = hit;
        m.nextSource = src;
      } else {
        this.requested.add(src);
        void this.o.world.ensure(src).then((s) => {
          if (s && !m.started) {
            m.next = s;
            m.nextSource = src;
          }
        });
        // a skin model still loading never holds the beat: the age's standard sheet assembles, and
        // the model blooms in once it lands (`checkModel`)
        if (isBaseSkinSource(src)) {
          const plain = baseSheetSource(age);
          const ph = this.o.world.get(plain);
          if (ph) {
            m.next = ph;
            m.nextSource = plain;
          } else {
            void this.o.world.ensure(plain).then((s) => {
              if (s && !m.started && !m.next) {
                m.next = s;
                m.nextSource = plain;
              }
            });
          }
        }
      }
    }
    // the next sheet is usually loaded (one age ahead); otherwise the build-up holds at its peak
    if (!m.next && src !== undefined && !this.ascending) this.ascend(MAX_HOLD_MS);
  }

  lastStandGlow(on: boolean): void {
    this.hornOn = on;
    this.horn.visible = on;
    this.glow.visible = on;
  }

  hit(): void {
    this.shakeAmp = this.shakeMs > 0 ? Math.max(this.shakeAmp, 1) : 1;
    this.shakeMs = Math.max(this.shakeMs, 240);
    this.flashMs = 90;
    this.askKit();
    this.debris(2);
  }

  collapse(): void {
    this.collapseWith({ seed: this.o.seed });
  }

  /**
   * The destroyed collapse (duck-typed by the battle view, which seeds it from the match so a replay
   * collapses the same way). Returns its beats so the feel layer can land the hit-stop, the camera
   * punch and the sounds on them.
   */
  collapseWith(o: { seed: number }): CollapseBeats {
    // a skin model collapses as itself: its own towers, material and rubble colours (meta.ageborn)
    const profile = collapseProfileFor(this.age, this.sheet.meta.skin ? this.sheet.meta : null);
    if (this.collapsing) return this.collapsing.beats;
    this.endAscend(false);
    this.finishMorph();
    this.finishReskin();
    this.endHdFade();
    this.collapseT = 0;
    this.hornOn = false;
    this.horn.visible = false;
    this.glow.visible = false;
    const m = this.sheet.meta;
    const visibleFlags = (m.flags ?? []).filter((f) => this.crumble <= f.crumbleMax).map((f) => ({ clip: f.clip, z: f.z }));
    // the prop loops showing now ride their pieces down (sails, a dish, shards) and fade
    const visibleProps = (m.props ?? [])
      .map((q, k) => ({ q, k }))
      .filter(({ q }) => this.crumble >= q.crumbleMin && this.crumble <= q.crumbleMax)
      .map(({ q, k }) => ({ clip: q.clip, z: q.z, anchor: { x: q.anchorLu[0], y: -q.anchorLu[1] }, hold: q.holdFrame, phase: this.propPhase, alpha: q.alpha ?? 1, step: this.propStep(k) }));
    const tr = this.treasury > 0 ? this.treasuryRect() : null;
    const cv = new CollapseView({
      sheet: this.sheet,
      // the fracture follows the 1x sheet's outline: the same pieces on every screen, read from the copy that keeps its
      // decoded pixels (an HD sheet's are released once it is on the GPU)
      maskSheet: this.x1,
      stage: this.crumble,
      teamColor: this.o.teamColor,
      skinTint: this.skinTint,
      decor: this.o.decor,
      profile,
      seed: o.seed >>> 0,
      motion: this.motion,
      kit: this.loadKit(),
      flags: visibleFlags,
      props: visibleProps,
      clockMs: this.clockMs,
      lightColor: LIGHT_COLORS[this.age],
      lights: (m.lightsLu ?? []).filter((l) => this.crumble <= l.crumbleMax).map((l) => ({ x: l.x, y: -l.y })),
      smokeSpots: (m.smokeLu ?? []).map((q) => ({ x: q.x, y: -q.y })),
      treasury: tr,
    });
    cv.root.scale.x = this.facing;
    this.root.addChildAt(cv.root, this.root.getChildIndex(this.body) + 1);
    this.body.addChild(cv.cracks, cv.cracksGlow);
    this.collapsing = cv;
    // the live object: its landing is filled in a frame later (CollapseView.beats)
    return cv.beats;
  }

  /** During the collapse: where mount `i` is (the root's parent space), riding its piece. */
  mountPose(i: number): MountPose | null {
    const p = this.collapsing?.mountPose(i);
    if (!p) return null;
    return { x: this.root.x + p.x * this.facing, y: this.root.y + p.y, rotation: p.rotation * this.facing, landed: p.landed };
  }

  update(dtMs: number): void {
    if (this.destroyed) return;
    if (this.retry.size > 0) this.stepRetry(dtMs);
    this.checkModel();
    this.checkHd();
    this.stepHdFade(dtMs);
    this.live = true;
    this.clockMs += dtMs;
    if (!this.kitAsked && this.clockMs >= KIT_ASK_MS) this.askKit();
    const reduce = this.motion.reduce;
    let sx = 1;
    let sy = 1;
    let ox = 0;
    let oy = 0;
    if (this.reskin) {
      const k = this.stepReskin(dtMs);
      sx *= k.sx;
      sy *= k.sy;
    }
    if (this.shakeMs > 0) {
      this.shakeMs = Math.max(0, this.shakeMs - dtMs);
      const k = (this.shakeMs / 240) * this.shakeAmp * (reduce ? 0 : 1);
      ox = (this.rng.next() - 0.5) * 6 * k;
      oy = (this.rng.next() - 0.5) * 3 * k;
    }
    let flash = this.flashMs > 0 ? this.flashMs / 90 : 0;
    this.flashMs = Math.max(0, this.flashMs - dtMs);
    this.lightBoost = 0;
    if (this.ascending) {
      const a = this.stepAscend(dtMs);
      ox += a.ox;
      oy += a.oy;
      sx *= a.sx;
      sy *= a.sy;
      flash = Math.max(flash, a.flash);
    }
    if (this.morph) {
      const m = this.stepMorph(dtMs);
      sx *= m.sx;
      sy *= m.sy;
      flash = Math.max(flash, m.flash);
    }
    let rot = 0;
    this.collapseLight = 1;
    const cv = this.collapsing;
    if (cv) {
      this.collapseT += dtMs;
      cv.update(dtMs);
      if (!cv.broken) {
        const p = cv.bodyPose();
        ox += p.ox * this.facing;
        oy += p.oy;
        rot = p.rot * this.facing;
        sx *= p.sx;
        sy *= p.sy;
        this.collapseLight = cv.lightFactor();
      } else {
        this.body.visible = false;
        this.shadow.alpha = Math.max(0.55, this.shadow.alpha - dtMs / 900);
      }
    }
    if (this.popMs > 0) {
      this.popMs = Math.max(0, this.popMs - dtMs);
      const s = Math.sin((this.popMs / 320) * Math.PI) * (reduce ? 0 : 1);
      sx *= 1 + 0.025 * s;
      sy *= 1 - 0.02 * s;
    }
    this.stepTreasury(dtMs);
    // squash and stretch about the body's bottom centre, not the gate
    const r = this.bodyRect();
    const cx = r ? r.x + r.w / 2 : -(this.sheet.meta.widthLu ?? 160) * 0.48;
    this.body.pivot.set(cx, 0);
    this.body.position.set(cx * this.facing + ox, oy);
    this.body.scale.set(this.facing * sx, sy);
    this.body.rotation = rot;
    this.flash.visible = flash > 0.01;
    this.flash.alpha = Math.min(1, flash) * EVOLVE_FLASH_MAX;
    if (this.auraOn) this.stepAura(r, reduce);
    // lights flicker (two sines, per light phase), brighter during the build-up and the flourish
    for (const l of this.lights) {
      const on = this.crumble <= l.crumbleMax && !this.collapsing?.broken;
      l.s.visible = on;
      if (on) {
        const f = 1 + 0.14 * Math.sin(this.clockMs / 83 + l.phase) + 0.08 * Math.sin(this.clockMs / 37 + l.phase * 2);
        l.s.alpha = Math.min(1, l.a * f * (1 + this.lightBoost) * this.collapseLight);
        l.s.scale.y = l.s.scale.x * (0.96 + 0.06 * f);
      }
    }
    // damage smoke from the stage-2 crumble on
    const smoke = (this.sheet.meta.smokeLu ?? []).filter((s) => this.crumble >= s.crumbleMin);
    if (smoke.length > 0 && !this.collapsing) {
      this.smokeAcc += (dtMs / 1000) * 1.1 * smoke.length;
      while (this.smokeAcc >= 1) {
        this.smokeAcc -= 1;
        const s = smoke[Math.floor(this.rng.next() * smoke.length)] ?? smoke[0];
        if (s) this.smokePuff(s.x, s.y);
      }
    }
    if (this.hornOn) {
      const k = 0.5 + 0.5 * Math.sin(this.clockMs / 180);
      const h = this.sheet.meta.hornLu ?? [-80, 250];
      this.horn.y = -h[1] - 4 * k;
      this.horn.rotation = Math.sin(this.clockMs / 260) * 0.08;
      this.glow.alpha = 0.35 + 0.35 * k;
    }
    this.show();
    this.stepSlots(dtMs);
    this.puffs.update(dtMs);
    this.bits.update(dtMs);
    this.stepChunks(dtMs);
  }

  /**
   * The Legendary aura: centred on the body (or round the spot the sheet names), breathing (still under Reduce
   * motion; a placed halo flickers with its fire instead), out once the base breaks.
   */
  private stepAura(r: Rect | null, reduce: boolean): void {
    const broken = !!this.collapsing?.broken;
    this.aura.visible = !broken;
    if (broken) return;
    const at = this.auraAt;
    if (at) {
      this.aura.position.set(at.x * this.facing, -at.y);
    } else {
      const h = this.sheet.meta.heightLu;
      const cx = r ? r.x + r.w / 2 : -(this.sheet.meta.widthLu ?? 160) * 0.5;
      const cy = r ? r.y + r.h * 0.48 : -h * 0.5;
      this.aura.position.set(cx * this.facing, cy);
    }
    const t = this.clockMs;
    const breathe = reduce ? 0 : at ? 0.62 * Math.sin(t / 230) + 0.38 * Math.sin(t / 97 + 1.3) : Math.sin(t / 900);
    this.aura.alpha = AURA_ALPHA * (1 - 0.16 * this.crumble) * (1 + 0.16 * breathe) * this.collapseLight;
    const k = reduce ? 1 : 1 + 0.025 * Math.sin(t / 1300 + 1.2);
    this.aura.scale.set(this.auraScale.x * k, this.auraScale.y * k);
  }

  // ------------------------------------------------------------------------------------------
  // Evolve: build-up

  /** Spots on the body where light leaks: its lights, ledges and centre, jittered. */
  private crackSpots(): Pt[] {
    const m = this.sheet.meta;
    const spots: Pt[] = [];
    for (const l of m.lightsLu ?? []) spots.push({ x: l.x, y: -l.y });
    for (const [x, y] of m.mountsLu ?? []) spots.push({ x: x - 10, y: -y + 14 });
    const hc = this.o.def.anchors.hitCenter;
    spots.push({ x: hc.x, y: hc.y }, { x: hc.x, y: hc.y - 40 }, { x: hc.x + 20, y: hc.y + 30 });
    return spots;
  }

  private makeCracks(): Crack[] {
    const spots = this.crackSpots();
    const idx = Math.max(0, AGES.indexOf(this.age));
    const n = this.motion.lite ? 4 : Math.min(spots.length + 3, 7 + Math.round(idx * 0.5));
    const tint = LIGHT_COLORS[this.age];
    const out: Crack[] = [];
    for (let i = 0; i < n; i++) {
      const p = spots[Math.floor(this.rng.next() * spots.length)] ?? { x: -80, y: -100 };
      const c = new Container();
      // a jagged streak: two thin sparks at an angle, and a soft glow behind them
      const g = partSprite(this.o.decor, 'fx.p.glow', FX_ZONES);
      g.tint = tint;
      g.blendMode = 'add';
      g.scale.set(2.2);
      c.addChild(g);
      const rot = -Math.PI / 2 + (this.rng.next() - 0.5) * 1.2;
      for (let j = 0; j < 2; j++) {
        const s = partSprite(this.o.decor, 'fx.p.spark', FX_ZONES);
        s.tint = 0xfff8ea;
        s.blendMode = 'add';
        s.rotation = rot + (j ? 0.6 : -0.3);
        s.scale.set(2.6 + this.rng.next() * 1.4, 1.3);
        s.position.set(j ? 4 : -3, j ? -7 : 6);
        c.addChild(s);
      }
      c.position.set(p.x + (this.rng.next() - 0.5) * 16, p.y + (this.rng.next() - 0.5) * 16);
      c.alpha = 0;
      this.crackLayer.addChild(c);
      out.push({ c, at: 0.08 + (0.62 * i) / Math.max(1, n), phase: this.rng.next() * 6, a: 0 });
    }
    return out;
  }

  private stepAscend(dtMs: number): { ox: number; oy: number; sx: number; sy: number; flash: number } {
    const a = this.ascending;
    if (!a) return { ox: 0, oy: 0, sx: 1, sy: 1, flash: 0 };
    a.t = Math.min(a.ms, a.t + dtMs);
    if (a.t >= a.ms && !this.morph) {
      // no ageUp followed (the match ended): let the peak go after a while
      a.over = (a.over ?? 0) + dtMs;
      if (a.over > MAX_HOLD_MS) {
        this.endAscend(false);
        return { ox: 0, oy: 0, sx: 1, sy: 1, flash: 0 };
      }
    }
    const u = a.t / a.ms;
    const reduce = this.motion.reduce;
    const power = 0.78 + 0.075 * Math.max(0, AGES.indexOf(this.age) + 1);
    // tremble: grows with u², faster near the end
    const amp = reduce ? 0 : (0.25 + 1.9 * u * u) * power;
    const hz = 18 + 16 * u;
    const ox = amp * (Math.sin((this.clockMs / 1000) * hz * Math.PI * 2) * 0.7 + (this.rng.next() - 0.5) * 0.6);
    const oy = amp * 0.35 * (this.rng.next() - 0.5);
    // anticipation: the last 12% squash down
    const ant = reduce ? 0 : easeInQuad((u - 0.88) / 0.12);
    const sx = 1 + 0.035 * ant;
    const sy = 1 - 0.055 * ant;
    for (const c of a.cracks) {
      const v = clamp01((u - c.at) / 0.18);
      const flick = 0.82 + 0.18 * Math.sin(this.clockMs / 47 + c.phase) * Math.sin(this.clockMs / 113 + c.phase * 2);
      c.c.alpha = Math.min(1, v * flick * (0.7 + 0.5 * u));
      c.c.scale.set(0.6 + 0.6 * v + 0.45 * u);
    }
    a.footprint.alpha = 0.15 + 0.55 * u * (0.85 + 0.15 * Math.sin(this.clockMs / 90));
    this.lightBoost = Math.max(this.lightBoost, 1.4 * u);
    // energy motes rising around the base, dust trickling off it
    const r = this.bodyRect();
    const w = r?.w ?? 160;
    const x0 = r?.x ?? -160;
    if (!this.motion.lite) {
      a.moteAcc += (dtMs / 1000) * (5 + 22 * u) * power;
      while (a.moteAcc >= 1) {
        a.moteAcc -= 1;
        const s = partSprite(this.o.decor, 'fx.p.xp', FX_ZONES);
        s.tint = ENERGY_COLORS[this.age];
        s.blendMode = 'add';
        s.position.set((x0 + this.rng.next() * w) * this.facing, -2 - this.rng.next() * 12);
        this.bits.add(s, { vx: (this.rng.next() - 0.5) * 16, vy: -70 - this.rng.next() * 90 - 60 * u, life: 800 + this.rng.next() * 500, s0: 0.9 + 0.5 * u, s1: 0.2, a0: 0.9, fadeIn: 0.15, spin: (this.rng.next() - 0.5) * 6 });
      }
    }
    a.dustAcc += (dtMs / 1000) * (1 + 7 * u) * (this.motion.lite ? 0.5 : 1);
    while (a.dustAcc >= 1) {
      a.dustAcc -= 1;
      const s = partSprite(this.o.decor, this.rng.next() < 0.5 ? 'fx.p.dust' : 'fx.p.rock2', FX_ZONES);
      s.tint = this.dustTint();
      const h = this.sheet.meta.heightLu;
      s.position.set((x0 + w * (0.15 + this.rng.next() * 0.7)) * this.facing, -h * (0.3 + this.rng.next() * 0.55));
      this.bits.add(s, { vx: (this.rng.next() - 0.5) * 20, vy: 10, g: 520, life: 700, s0: 0.5, s1: 0.35, a0: 0.8, spin: 3 });
    }
    // the body heats up: a pulsing glow that quickens toward the beat
    const pulse = 0.75 + 0.25 * Math.sin((this.clockMs / 1000) * (4 + 10 * u) * Math.PI * 2);
    return { ox, oy, sx, sy, flash: (0.06 + 0.5 * u * u) * pulse };
  }

  /** Ends the build-up; with `burst` its crack lights blow out as sparks. */
  private endAscend(burst: boolean): void {
    const a = this.ascending;
    if (!a) return;
    this.ascending = null;
    for (const c of a.cracks) {
      if (burst) this.sparks(c.c.x * this.facing, c.c.y, 3, 220, ENERGY_COLORS[this.age]);
      c.c.destroy({ children: true });
    }
    a.footprint.destroy({ children: true });
  }

  // ------------------------------------------------------------------------------------------
  // Evolve: beat, assembly, flourish

  private stepMorph(dtMs: number): { sx: number; sy: number; flash: number } {
    const m = this.morph;
    if (!m) return { sx: 1, sy: 1, flash: 0 };
    if (!m.started) {
      const waiting = !m.next && m.hold < MAX_HOLD_MS && this.o.sourceFor(m.age) !== undefined;
      if (waiting) {
        m.hold += dtMs;
        return { sx: 1, sy: 1, flash: 0 };
      }
      this.beat(m);
    } else {
      m.t += dtMs;
    }
    const f = m.ms / MORPH_REF_MS;
    const reduce = this.motion.reduce;
    let sx = 1;
    let sy = 1;
    let flash = 0;
    // old shards burst away
    const dt = dtMs / 1000;
    for (const s of m.shards) {
      const u = clamp01(m.t / s.life);
      s.vy += 1150 * dt;
      s.p.c.x += s.vx * dt;
      s.p.c.y += s.vy * dt;
      s.p.c.rotation += s.spin * dt;
      s.p.c.alpha = 1 - easeInQuad((u - 0.35) / 0.65);
      s.p.c.scale.set(1 - 0.25 * u);
      if (s.p.flash) s.p.flash.alpha = Math.max(0, 0.9 - u * 3);
      s.p.c.visible = u < 1;
    }
    // the new body assembles band by band
    for (const b of m.bands) {
      const bt = m.t - b.start;
      if (bt < 0) {
        b.p.c.visible = false;
        continue;
      }
      b.p.c.visible = true;
      const land = b.dur * 0.55;
      if (reduce) {
        b.p.c.alpha = clamp01(bt / (b.dur * 0.6));
        b.p.c.position.set(b.p.x, b.p.y);
        if (b.p.flash) b.p.flash.alpha = 0.6 * bump(bt / b.dur, 0, 1);
        continue;
      }
      if (bt < land) {
        const u = bt / land;
        b.p.c.alpha = clamp01(u * 3);
        b.p.c.position.set(b.p.x, b.p.y - b.drop * (1 - easeInQuad(u)));
        b.p.c.scale.set(0.96, 1.06);
        if (b.p.flash) b.p.flash.alpha = 0.5 * (1 - u);
      } else {
        if (!b.landed) {
          b.landed = true;
          this.bandLanded(b, m);
        }
        const u = clamp01((bt - land) / (b.dur - land));
        const s = springSettle(u, 2, 4.5);
        b.p.c.alpha = 1;
        // squash on the landing, then settle: scale about the band's bottom edge
        const ssy = 0.84 + 0.16 * s;
        const ssx = 1.08 - 0.08 * s;
        b.p.c.scale.set(ssx, ssy);
        b.p.c.position.set(b.p.x, b.p.y + (b.p.h / 2) * (1 - ssy));
        if (b.p.flash) b.p.flash.alpha = 0.9 * (1 - easeOutCubic(u * 1.6));
      }
    }
    if (!m.shown && m.t >= m.assembled) {
      m.shown = true;
      for (const b of m.bands) destroyPiece(b.p);
      m.bands = [];
      this.art.visible = true;
      this.lightLayer.visible = true;
      // the settle thump: ground dust and a camera-free squash
      if (!reduce) this.billows(this.motion.lite ? 1 : 2, 0.5);
      this.treasuryT = 0;
    }
    if (m.shown) {
      const st = m.t - m.assembled;
      if (!reduce) {
        const u = clamp01(st / (440 * f));
        const s = springSettle(u, 2.2, 4.2);
        sy = 0.93 + 0.07 * s;
        sx = 1.045 - 0.045 * s;
      }
      // flags unfurl from their tops
      this.unfurlFlags(clamp01(st / (460 * f)));
      // flourish: a gleam over the new body and twinkles at its lights and ledges
      const fl = st - 220 * f;
      flash = Math.max(flash, 0.5 * bump(fl / (520 * f), 0, 1));
      this.lightBoost = Math.max(this.lightBoost, 1.5 * bump(fl / (700 * f), 0, 1));
      const spots = this.crackSpots();
      const want = Math.min(spots.length, 6);
      while (fl > 0 && m.twinkled < want && fl >= m.twinkled * 70 * f) {
        const p = spots[(m.twinkled * 5 + 1) % spots.length];
        if (p) this.twinkle(p.x * this.facing, p.y, m.twinkled === 0 ? 1.4 : 1);
        m.twinkled++;
      }
    }
    // the beat's core flash
    flash = Math.max(flash, 1 - clamp01(m.t / (260 * f)));
    if (m.t >= m.end) this.finishMorph();
    return { sx, sy, flash };
  }

  /** The transformation beat: the old body shatters, the new sheet swaps in as bands. */
  private beat(m: Morph): void {
    m.started = true;
    m.t = 0;
    this.endAscend(true);
    const f = m.ms / MORPH_REF_MS;
    const reduce = this.motion.reduce;
    const lite = this.motion.lite;
    const k0 = this.sheet.luPerUnit;
    const oldAge = this.age;
    // 1. the old body breaks into shards
    const A0 = this.sheet.animations;
    const stage0 = Math.max(0, Math.min((A0['body']?.length ?? 1) - 1, this.crumble));
    const oldMain = A0['body']?.[stage0];
    const oldTeam = A0['body_team']?.[stage0];
    const r0 = unionRect(texRect(oldMain), texRect(oldTeam));
    if (r0) {
      const cols = reduce ? 1 : lite ? 3 : Math.round(3 + m.power * 1.4);
      const rows = reduce ? 1 : lite ? 3 : Math.round(4 + m.power * 1.6);
      const cxAll = r0.x + r0.w / 2;
      const cyAll = r0.y + r0.h * 0.55;
      for (let i = 0; i < cols; i++) {
        for (let j = 0; j < rows; j++) {
          const rect: Rect = { x: r0.x + (r0.w * i) / cols, y: r0.y + (r0.h * j) / rows, w: r0.w / cols + 0.5, h: r0.h / rows + 0.5 };
          const p = makePiece(oldTeam, oldMain, rect, k0, this.o.teamColor, true);
          if (!p) continue;
          this.shardLayer.addChild(p.c);
          const dx = (rect.x + rect.w / 2 - cxAll) / (r0.w / 2);
          const dy = (rect.y + rect.h / 2 - cyAll) / (r0.h / 2);
          const sp = reduce ? 0 : (170 + this.rng.next() * 170) * m.power;
          m.shards.push({
            p,
            // outward from the centre and mostly up, only a little toward the back: the base sits
            // at the world's end, so shards that fly backward leave the screen at once (review
            // in a real battle); up-and-over arcs stay in view and clear the lane as they fall
            vx: reduce ? 0 : (dx * 0.85 - 0.1) * sp + (this.rng.next() - 0.5) * 50,
            vy: reduce ? 0 : dy * sp * 0.3 - (170 + this.rng.next() * 190) * m.power,
            spin: reduce ? 0 : (this.rng.next() - 0.5) * 9,
            life: (reduce ? 320 : 480 + this.rng.next() * 300) * f,
          });
        }
      }
    }
    // 2. the new sheet (its HD sheet when the build-up's ask has brought it in; the old one's goes with the shards)
    if (m.next) {
      this.finishReskin();
      this.age = m.age;
      const src = m.nextSource ?? this.o.sourceFor(m.age);
      if (src) this.adopt(src, m.next);
      else {
        this.endHdFade();
        this.x1 = m.next;
        this.sheet = m.next;
      }
      this.build();
    }
    this.art.visible = false;
    this.lightLayer.visible = false;
    const A = this.sheet.animations;
    const stage = Math.max(0, Math.min((A['body']?.length ?? 1) - 1, this.crumble));
    const main = A['body']?.[stage];
    const team = A['body_team']?.[stage];
    const r = unionRect(texRect(main), texRect(team));
    const k = this.sheet.luPerUnit;
    let last = 0;
    if (r) {
      const n = lite || reduce ? 3 : m.power > 1.1 ? 5 : 4;
      for (let i = 0; i < n; i++) {
        // i = 0 is the bottom band
        const rect: Rect = { x: r.x, y: r.y + (r.h * (n - 1 - i)) / n, w: r.w, h: r.h / n + 0.6 };
        const p = makePiece(team, main, rect, k, this.o.teamColor, true);
        if (!p) continue;
        p.c.visible = false;
        this.bandLayer.addChild(p.c);
        const start = (110 + i * (reduce ? 70 : 105)) * f;
        const dur = (reduce ? 260 : 330) * f;
        m.bands.push({ p, start, dur, drop: (38 + 16 * i) * (0.8 + 0.25 * m.power), landed: false });
        last = Math.max(last, start + dur);
      }
    }
    m.assembled = last;
    m.end = Math.max(m.ms, last + 1000 * f);
    // 3. the beat itself: core glow, shockwave, sparks, rubble, dust
    const hc = this.o.def.anchors.hitCenter;
    const rb = this.bodyRect();
    const cx = rb ? rb.x + rb.w / 2 : hc.x;
    const w = rb?.w ?? 160;
    const energy = ENERGY_COLORS[m.age];
    const core = partSprite(this.o.decor, 'fx.p.glow', FX_ZONES);
    core.tint = 0xfff6e8;
    core.blendMode = 'add';
    core.position.set(cx * this.facing, hc.y);
    this.bits.add(core, { life: 420 * f, s0: 3, s1: 12 * m.power, a0: 0.8 });
    if (!reduce) {
      const ground = partSprite(this.o.decor, 'fx.p.ringThick', FX_ZONES);
      ground.tint = 0xfff4e2;
      ground.position.set(cx * this.facing, -2);
      this.bits.add(ground, { life: 560 * f, s0: 1.5, s1: (w / 10) * 1.1 * m.power, a0: 0.7 });
      ground.scale.y = 0.3;
      const ring = partSprite(this.o.decor, 'fx.p.ring', FX_ZONES);
      ring.tint = energy;
      ring.blendMode = 'add';
      ring.position.set(cx * this.facing, hc.y);
      this.bits.add(ring, { life: 480 * f, s0: 2, s1: 11 * m.power, a0: 0.75, delay: 40 });
    }
    this.sparks(cx * this.facing, hc.y, Math.round((lite ? 8 : 16) * m.power), 520 * m.power, energy);
    this.debrisOf(oldAge, Math.round((lite ? 4 : 8) * m.power), 1.2);
    this.billows(lite ? 2 : 3, 0.8);
    this.shakeMs = reduce ? 0 : 260;
    this.shakeAmp = 1.6 * m.power;
    // the ground squash: the shadow flattens and springs back
    this.popMs = 0;
  }

  /** A band sets down: dust at its corners, a little shake, sparks on the last one. */
  private bandLanded(b: Band, m: Morph): void {
    const left = b.p.x - b.p.w / 2;
    const right = b.p.x + b.p.w / 2;
    const y = b.p.y + b.p.h / 2;
    this.dust(left * this.facing + 6 * this.facing, y, this.motion.lite ? 1 : 2, 0.7);
    this.dust(right * this.facing - 6 * this.facing, y, this.motion.lite ? 1 : 2, 0.7);
    this.shakeMs = Math.max(this.shakeMs, this.motion.reduce ? 0 : 110);
    this.shakeAmp = Math.max(0.5, 0.6 * m.power);
    if (b === m.bands[m.bands.length - 1]) this.sparks(b.p.x * this.facing, b.p.y - b.p.h / 2, this.motion.lite ? 4 : 8, 260, ENERGY_COLORS[m.age]);
  }

  /** Flags grow down from their tops with a spring (u = 0..1; 1 resets them). */
  private unfurlFlags(u: number): void {
    const A = this.sheet.animations;
    const flags = this.sheet.meta.flags ?? [];
    let bi = 0;
    let fi = 0;
    for (let i = 0; i < flags.length; i++) {
      const f = flags[i];
      if (!f) continue;
      const p = f.z === 'back' ? this.backFlags[bi++] : this.frontFlags[fi++];
      if (!p) continue;
      if (u >= 1 || this.motion.reduce) {
        p.c.pivot.set(0, 0);
        p.c.position.set(0, 0);
        p.c.scale.set(1);
        p.c.alpha = this.motion.reduce ? clamp01(u * 2) : 1;
        continue;
      }
      const r = texRect(A[f.clip]?.[0]);
      if (!r) continue;
      const lu = clamp01((u - i * 0.12) / 0.8);
      p.c.pivot.set(r.x + r.w / 2, r.y);
      p.c.position.set(r.x + r.w / 2, r.y);
      p.c.scale.set(0.55 + 0.45 * easeOutBack(lu, 2.2), Math.max(0.01, springSettle(lu, 2.4, 4)));
      p.c.alpha = clamp01(lu * 4);
    }
  }

  /** Clears whatever the running morph left (shards, bands), shows the art and resets the flags. */
  private finishMorph(): void {
    const m = this.morph;
    if (!m) return;
    this.morph = null;
    for (const s of m.shards) destroyPiece(s.p);
    for (const b of m.bands) destroyPiece(b.p);
    if (!m.started && m.next) {
      // interrupted before the beat: take the new sheet at once
      this.finishReskin();
      this.age = m.age;
      if (m.nextSource) this.adopt(m.nextSource, m.next);
      else {
        this.endHdFade();
        this.x1 = m.next;
        this.sheet = m.next;
      }
      this.build();
    }
    // the old body's shards are gone: its HD sheet goes too (unless the other side's base still draws it)
    this.releaseRetiredHd();
    this.art.visible = true;
    this.lightLayer.visible = true;
    this.unfurlFlags(1);
  }

  // ------------------------------------------------------------------------------------------
  // Base skin models (lazy)

  /**
   * Asks the world atlas for a sheet once (a skin model streaming in). A failed load (a dropped fetch) is asked
   * for again after {@link WORLD_RETRY_MS}, when the atlas fetches it again, so the model still blooms in over
   * its stand-in once the network is back.
   */
  private request(src: string | undefined): void {
    if (!src || this.requested.has(src) || this.o.world.get(src)) return;
    this.requested.add(src);
    void this.o.world.ensure(src).then((s) => {
      if (s || this.destroyed) return;
      const n = (this.failures.get(src) ?? 0) + 1;
      this.failures.set(src, n);
      // a sheet that is really missing is not fetched every few seconds for the whole battle
      if (n <= RETRY_TRIES) this.retry.set(src, WORLD_RETRY_MS);
    });
  }

  private stepRetry(dtMs: number): void {
    for (const [src, ms] of [...this.retry]) {
      if (ms > dtMs) {
        this.retry.set(src, ms - dtMs);
        continue;
      }
      this.retry.delete(src);
      this.requested.delete(src);
    }
  }

  /**
   * The age's own sheet (a skin model) replaces the standing-in standard sheet once it has loaded; never
   * in the middle of an evolve, a build-up or the collapse (the morph takes the model itself).
   */
  private checkModel(): void {
    if (this.morph || this.ascending || this.collapsing) return;
    const want = this.o.sourceFor(this.age);
    if (!want || want === this.source) return;
    const s = this.o.world.get(want);
    if (!s) {
      this.request(want);
      return;
    }
    const animate = this.live;
    // (an HD cross-fade still running ends first: its ghosts belong to the pairs about to go)
    this.endHdFade();
    let ghost: Container | null = null;
    if (animate) {
      // the old body, flags and Treasury as they showed (tint and team layer), fading out over the model
      ghost = new Container();
      ghost.scale.set(this.art.scale.x, this.art.scale.y);
      for (const c of [...this.art.children]) if (c !== this.flash) ghost.addChild(c);
    }
    this.adopt(want, s);
    this.build();
    if (!ghost) return;
    this.finishReskin();
    this.body.addChild(ghost);
    this.reskin = { t: 0, ghost };
    this.art.alpha = 0;
    if (!this.motion.reduce) {
      this.flashMs = 90;
      const spots = this.crackSpots();
      const n = this.motion.lite ? 3 : 6;
      for (let i = 0; i < n && spots.length > 0; i++) {
        const p = spots[(i * 5 + 2) % spots.length];
        if (p) this.twinkle(p.x * this.facing, p.y, i === 0 ? 1.3 : 0.8);
      }
    }
  }

  /** The model blooms in: the old body fades out, the model fades in with a small pop. */
  private stepReskin(dtMs: number): { sx: number; sy: number } {
    const r = this.reskin;
    if (!r) return { sx: 1, sy: 1 };
    r.t += dtMs;
    const reduce = this.motion.reduce;
    const u = clamp01(r.t / (reduce ? RESKIN_REDUCE_MS : RESKIN_MS));
    this.art.alpha = reduce ? u : easeOutCubic(clamp01(u * 1.7));
    r.ghost.alpha = reduce ? 1 - u : 1 - easeInQuad(u);
    if (u >= 1) {
      this.finishReskin();
      return { sx: 1, sy: 1 };
    }
    if (reduce) return { sx: 1, sy: 1 };
    // anticipation, then a soft overshoot and settle
    const p = u < 0.22 ? -easeOutCubic(u / 0.22) : springSettle((u - 0.22) / 0.78, 2.2, 4.4) - 1;
    return { sx: 1 - 0.025 * p, sy: 1 + 0.045 * p };
  }

  private finishReskin(): void {
    const r = this.reskin;
    if (!r) return;
    this.reskin = null;
    r.ghost.destroy({ children: true });
    this.art.alpha = 1;
  }

  /** Rubble tints: a skin model's own materials, else the age's. */
  private rubbleOf(age: AgeId): readonly number[] {
    const own = age === this.age && this.sheet.meta.skin ? (this.sheet.meta.rubbleColors ?? []).map((c) => parseInt(c.replace('#', ''), 16)).filter((c) => Number.isFinite(c)) : [];
    return own.length > 0 ? own : RUBBLE_COLORS[age];
  }

  private dustTint(): number {
    const d = this.sheet.meta.skin ? this.sheet.meta.dustColor : undefined;
    const c = d ? parseInt(d.replace('#', ''), 16) : NaN;
    return Number.isFinite(c) ? c : DUST_COLORS[this.age];
  }

  // ------------------------------------------------------------------------------------------
  // Treasury

  /** The Treasury prop's rect in lu (unmirrored, y down), or null. */
  private treasuryRect(): Rect | null {
    const tl = Math.min(this.treasury, this.sheet.animations['treasury']?.length ?? 0);
    const r = texRect(this.sheet.animations['treasury']?.[tl - 1]);
    const k = this.sheet.luPerUnit;
    return r ? { x: r.x * k, y: r.y * k, w: r.w * k, h: r.h * k } : null;
  }

  /** The Treasury pops in with squash and stretch and a golden glint. */
  private stepTreasury(dtMs: number): void {
    const c = this.treasuryPair.c;
    if (this.treasuryT < 0) return;
    this.treasuryT += dtMs;
    const t = this.treasuryT;
    const tl = Math.min(this.treasury, this.sheet.animations['treasury']?.length ?? 0);
    const r = texRect(this.sheet.animations['treasury']?.[tl - 1]);
    const done = t >= 520 || !r;
    if (done || this.motion.reduce) {
      c.pivot.set(0, 0);
      c.position.set(0, 0);
      c.scale.set(1);
      c.alpha = this.motion.reduce && !done ? clamp01(t / 200) : 1;
      if (done) this.treasuryT = -1;
      return;
    }
    // pivot at the prop's bottom centre
    c.pivot.set(r.x + r.w / 2, r.y + r.h);
    c.position.set(r.x + r.w / 2, r.y + r.h);
    let sx: number;
    let sy: number;
    if (t < 110) {
      const u = t / 110;
      sx = 0.2 + 0.45 * u;
      sy = 0.2 + 1.2 * easeOutCubic(u);
    } else if (t < 220) {
      const u = (t - 110) / 110;
      sx = 0.65 + 0.7 * easeOutCubic(u);
      sy = 1.4 - 0.65 * easeOutCubic(u);
    } else {
      const s = springSettle((t - 220) / 300, 1.6, 4);
      sx = 1.35 - 0.35 * s;
      sy = 0.75 + 0.25 * s;
    }
    c.scale.set(sx, sy);
    c.alpha = 1;
    if (t - dtMs < 200 && t >= 200) {
      const tr = this.treasuryRect();
      if (tr) this.glint((tr.x + tr.w * 0.7) * this.facing, tr.y + tr.h * 0.2, 1.6);
    }
  }

  /** Coins burst out of the Treasury and rain back into it; each one lands with a tiny glint. */
  private coinBurst(): void {
    const tr = this.treasuryRect();
    const r = this.bodyRect();
    const cx = tr ? tr.x + tr.w / 2 : r ? r.x + r.w * 0.6 : -60;
    const top = tr ? tr.y + tr.h * 0.3 : -30;
    const x = cx * this.facing;
    const lite = this.motion.lite;
    const burst = lite ? 6 : 12;
    const onKill = (kx: number, ky: number): void => {
      if (this.rng.next() < 0.6) this.glint(kx, ky, 0.55);
    };
    for (let i = 0; i < burst; i++) {
      const s = partSprite(this.o.decor, 'fx.p.coin', FX_ZONES);
      s.position.set(x + (this.rng.next() - 0.5) * 8, top);
      const a = -Math.PI / 2 + (this.rng.next() - 0.5) * 1.3;
      const sp = 300 + this.rng.next() * 170;
      this.bits.add(s, { vx: Math.cos(a) * sp * 0.3, vy: Math.sin(a) * sp, g: 1100, life: 1400, s0: 1.9, s1: 1.5, flip: 0.02 + this.rng.next() * 0.01, killY: top + 6, onKill, delay: i * 12 });
    }
    const rain = lite ? 5 : 10;
    for (let i = 0; i < rain; i++) {
      const s = partSprite(this.o.decor, 'fx.p.coin', FX_ZONES);
      s.position.set(x + (this.rng.next() - 0.5) * 36, top - 90 - this.rng.next() * 60);
      this.bits.add(s, { vx: -(s.x - x) * 0.6, vy: 40 + this.rng.next() * 60, g: 900, life: 1400, s0: 1.7, s1: 1.4, flip: 0.02 + this.rng.next() * 0.01, killY: top + 4, onKill, delay: 260 + i * 55, fadeIn: 0.08 });
    }
    const g = partSprite(this.o.decor, 'fx.p.glow', FX_ZONES);
    g.tint = GOLD;
    g.blendMode = 'add';
    g.position.set(x, top);
    this.bits.add(g, { life: 800, s0: 1, s1: 6, a0: 0.7, pulse: true });
  }

  // ------------------------------------------------------------------------------------------
  // New turret slot

  private stepSlots(dtMs: number): void {
    for (let i = this.slots.length - 1; i >= 0; i--) {
      const sl = this.slots[i];
      if (!sl) continue;
      sl.t += dtMs;
      // the ledge slides out with an overshoot, holds, then fades into the modelled ledge
      const u = clamp01(sl.t / 320);
      const ext = this.motion.reduce ? (u > 0 ? 1 : 0) : easeOutBack(u, 2);
      sl.ledge.scale.set(3.6 * ext * this.facing, 1.4);
      sl.ledge.alpha = sl.t < 900 ? 1 : 1 - clamp01((sl.t - 900) / 300);
      if (this.motion.reduce) sl.ledge.alpha *= clamp01(sl.t / 200);
      for (const f of sl.flyers) {
        if (sl.t < f.delay) continue;
        f.s.visible = true;
        f.t = sl.t - f.delay;
        if (f.t < f.T) {
          const v = f.t / f.T;
          f.s.position.set(f.x0 + (f.x1 - f.x0) * v, f.y0 + (f.y1 - f.y0) * v - f.arc * Math.sin(Math.PI * v));
          f.s.rotation = f.spin * (1 - v);
          f.s.alpha = clamp01(v * 4);
        } else {
          if (!f.landed) {
            f.landed = true;
            f.s.position.set(f.x1, f.y1);
            f.s.rotation = 0;
            if (sl.metal) this.sparks(f.x1, f.y1, 4, 200, 0xfff4dc);
            else this.dust(f.x1, f.y1 + 2, 2, 0.8);
            this.twinkle(f.x1, f.y1 - 2, 0.35);
          }
          const lt = f.t - f.T;
          const sq = this.motion.reduce ? 0 : bump(lt / 160, 0, 1);
          f.s.scale.set(1.8 * (1 + 0.3 * sq), 1.8 * (1 - 0.3 * sq));
          f.s.alpha = 1 - clamp01((lt - f.hold) / 250);
        }
      }
      if (sl.t - dtMs < 720 && sl.t >= 720) {
        // done: a golden ring and glow on the new ledge (a slot is a reward), sparks and a twinkle
        const ring = partSprite(this.o.decor, 'fx.p.ringThick', FX_ZONES);
        ring.tint = GOLD;
        ring.blendMode = 'add';
        ring.position.set(sl.x, sl.y - 6);
        this.bits.add(ring, { life: 460, s0: 0.8, s1: 5.5, a0: 0.9 });
        const g = partSprite(this.o.decor, 'fx.p.glow', FX_ZONES);
        g.tint = GOLD;
        g.blendMode = 'add';
        g.position.set(sl.x, sl.y - 8);
        this.bits.add(g, { life: 600, s0: 1, s1: 4, a0: 0.7, pulse: true });
        this.sparks(sl.x, sl.y - 6, this.motion.lite ? 4 : 8, 240, 0xfff1d2);
        this.twinkle(sl.x, sl.y - 14, 1.2);
        this.popMs = 320;
      }
      if (sl.t > 1400) {
        sl.ledge.destroy({ children: true });
        for (const f of sl.flyers) f.s.destroy({ children: true });
        this.slots.splice(i, 1);
      }
    }
  }

  // ------------------------------------------------------------------------------------------
  // Small effects

  /** The body frame's rect in lu (unmirrored, y down). */
  private bodyRect(): Rect | null {
    const A = this.sheet.animations;
    const r = texRect(A['body']?.[0]);
    const k = this.sheet.luPerUnit;
    return r ? { x: r.x * k, y: r.y * k, w: r.w * k, h: r.h * k } : null;
  }

  private sparks(x: number, y: number, n: number, speed: number, tint: number): void {
    for (let i = 0; i < n; i++) {
      const s = partSprite(this.o.decor, i % 3 === 0 ? 'fx.p.sparkHot' : 'fx.p.spark', FX_ZONES);
      if (i % 3 !== 0) s.tint = tint;
      s.blendMode = 'add';
      s.position.set(x, y);
      const a = -Math.PI / 2 + (this.rng.next() - 0.5) * Math.PI * 1.6;
      const sp = speed * (0.45 + this.rng.next() * 0.55);
      this.bits.add(s, { vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, g: 420, drag: 2.2, life: 380 + this.rng.next() * 300, s0: 1.5, s1: 0.4, align: true });
    }
  }

  private twinkle(x: number, y: number, size: number): void {
    const s = partSprite(this.o.decor, 'fx.p.star', FX_ZONES);
    s.tint = 0xfff8e6;
    s.blendMode = 'add';
    s.position.set(x, y);
    this.bits.add(s, { life: 520, s0: 0.1, s1: 2.8 * size, spin: 4, pulse: true });
  }

  private glint(x: number, y: number, size: number): void {
    const s = partSprite(this.o.decor, 'fx.p.star', FX_ZONES);
    s.tint = GOLD_GLINT;
    s.blendMode = 'add';
    s.position.set(x, y);
    this.bits.add(s, { life: 360, s0: 0.1, s1: 1.6 * size, spin: 5, pulse: true });
  }

  private dust(x: number, y: number, n: number, size: number): void {
    for (let i = 0; i < n; i++) {
      const s = partSprite(this.o.decor, 'fx.p.dust', FX_ZONES);
      s.tint = this.dustTint();
      s.position.set(x + (this.rng.next() - 0.5) * 8, y);
      const dir = this.rng.next() < 0.5 ? -1 : 1;
      this.puffs.add(s, { vx: dir * (30 + this.rng.next() * 40), vy: -14 - this.rng.next() * 16, life: 520, s0: 0.8 * size, s1: 2 * size, a0: 0.85 });
    }
  }

  private smokePuff(x: number, y: number): void {
    const s = partSprite(this.o.decor, 'fx.p.smoke', FX_ZONES);
    s.tint = this.age === 'future' || this.age === 'cosmic' ? 0x8c8aa0 : 0x7a746c;
    s.position.set(x * this.facing + (this.rng.next() - 0.5) * 8, -y);
    this.puffs.add(s, { vx: 6 + this.rng.next() * 8, vy: -26 - this.rng.next() * 14, life: 1600, s0: 1.1, s1: 3.2, a0: 0.45 });
  }

  /** Rubble chunks: spin, fall under gravity, bounce on the ground (y = 0) twice, then fade. */
  private stepChunks(dtMs: number): void {
    const dt = dtMs / 1000;
    for (let i = this.chunks.length - 1; i >= 0; i--) {
      const c = this.chunks[i];
      if (!c) continue;
      c.age += dtMs;
      if (c.age >= c.life) {
        c.s.destroy();
        this.chunks.splice(i, 1);
        continue;
      }
      c.vy += 900 * dt;
      c.s.x += c.vx * dt;
      c.s.y += c.vy * dt;
      c.s.rotation += c.spin * dt;
      if (c.s.y > 0 && c.vy > 0) {
        c.s.y = 0;
        if (c.bounces < 2) {
          c.vy *= -0.38;
          c.vx *= 0.6;
          c.spin *= 0.5;
          c.bounces++;
        } else {
          c.vy = 0;
          c.vx *= 0.8;
          c.spin = 0;
        }
      }
      const fade = c.life - c.age;
      c.s.alpha = Math.min(1, fade / 300);
    }
  }

  private show(): void {
    const A = this.sheet.animations;
    const stage = Math.max(0, Math.min((A['body']?.length ?? 1) - 1, this.crumble));
    this.frameOf(this.bodyPair, 'body', stage);
    setFrame(this.flash, A['body']?.[stage]);
    const tl = Math.min(this.treasury, A['treasury']?.length ?? 0);
    this.treasuryPair.c.visible = tl > 0;
    if (tl > 0) this.frameOf(this.treasuryPair, 'treasury', tl - 1);
    const flags = this.sheet.meta.flags ?? [];
    let bi = 0;
    let fi = 0;
    for (const f of flags) {
      const p = f.z === 'back' ? this.backFlags[bi++] : this.frontFlags[fi++];
      if (!p) continue;
      p.c.visible = this.crumble <= f.crumbleMax;
      if (!p.c.visible) continue;
      const i = frameIndex(clipDurations(this.sheet, f.clip), this.clockMs + fi * 170 + bi * 90, true);
      this.frameOf(p, f.clip, i);
    }
    this.showProps();
  }

  /**
   * The prop loops (round 3, the base contract's generic `prop` clip): each shows within its crumble range and
   * plays by the view's clock from the seeded phase; under Reduce motion it holds its rest step.
   */
  private showProps(): void {
    const props = this.sheet.meta.props ?? [];
    let bi = 0;
    let fi = 0;
    for (let k = 0; k < props.length; k++) {
      const q = props[k]!;
      const p = q.z === 'back' ? this.backProps[bi++] : this.frontProps[fi++];
      if (!p) continue;
      p.c.visible = this.crumble >= q.crumbleMin && this.crumble <= q.crumbleMax;
      if (!p.c.visible) continue;
      this.frameOf(p, q.clip, this.propStep(k));
    }
  }

  /** The step prop loop `k` shows now (its rest step under Reduce motion). */
  private propStep(k: number): number {
    const q = this.sheet.meta.props?.[k];
    const d = this.propDurations[k] ?? [];
    if (!q || d.length === 0) return 0;
    if (this.motion.reduce) return Math.min(d.length - 1, Math.max(0, q.holdFrame));
    return frameIndex(d, this.clockMs + this.propPhase, true);
  }

  /**
   * Knocks `n` chunks off the base (`size` scales them): pieces of its own collapse kit (the 3D debris rendered in the
   * model's materials, a skin's own) once the kit has loaded, else rounded chunks in its palette.
   */
  private debris(n: number, size = 1): void {
    this.debrisOf(this.age, n, size);
  }

  /** The collapse kit of `age` if it has loaded (no request). */
  private kitOf(age: AgeId): WorldSheet | null {
    const src = this.o.collapseKitFor?.(age);
    return src ? (this.o.world.get(src) ?? null) : null;
  }

  /** One kit piece as a chunk sprite: its team layer (when it has one) under it, about `lu` long, lit as the base. */
  private kitChunk(kit: WorldSheet, frame: number, lu: number): Container | null {
    const tex = kit.animations['piece']?.[frame];
    const r = texRect(tex);
    if (!tex || !r) return null;
    const c = new Container({ label: 'kit-piece' });
    const team = kit.animations['piece_team']?.[frame];
    if (team && texRect(team)) {
      const ts = new Sprite(Texture.EMPTY);
      setFrame(ts, team);
      ts.tint = this.o.teamColor;
      c.addChild(ts);
    }
    const sp = new Sprite(Texture.EMPTY);
    setFrame(sp, tex);
    c.addChild(sp);
    const k = lu / (Math.max(r.w, r.h) * kit.luPerUnit);
    // a mirrored base is lit from the other side: its chips are too
    c.scale.set(k * kit.luPerUnit * this.facing, k * kit.luPerUnit);
    return c;
  }

  private debrisOf(age: AgeId, n: number, size: number): void {
    const w = this.sheet.meta.widthLu ?? 150;
    const h = this.sheet.meta.heightLu;
    const colors = this.rubbleOf(age);
    const kit = this.kitOf(age);
    const kitN = kit?.animations['piece']?.length ?? 0;
    for (let i = 0; i < n; i++) {
      if (this.chunks.length >= MAX_CHUNKS) {
        const old = this.chunks.shift();
        old?.s.destroy();
      }
      const grow = 0.9 + this.rng.next() * 1.1;
      const own = kit && kitN > 0 ? this.kitChunk(kit, Math.floor(this.rng.next() * kitN), KIT_CHIP_LU * size * grow) : null;
      let s: Container;
      if (own) s = own;
      else {
        const rock = partSprite(this.o.decor, i % 2 ? 'fx.p.rock' : 'fx.p.rock2', FX_ZONES);
        rock.tint = colors[i % colors.length] ?? 0x9a9288;
        rock.scale.set(size * grow);
        s = rock;
      }
      s.rotation = this.rng.next() * Math.PI * 2;
      s.position.set(-(0.1 + this.rng.next() * 0.8) * w * this.facing, -h * (0.2 + this.rng.next() * 0.6));
      this.chunkLayer.addChild(s);
      this.chunks.push({
        s,
        vx: (this.rng.next() - 0.25) * 150 * this.facing,
        vy: -120 - this.rng.next() * 180,
        spin: (this.rng.next() - 0.5) * 9,
        age: 0,
        life: 1400 + this.rng.next() * 900,
        bounces: 0,
      });
    }
  }

  /** Big soft dust billows that grow, rise a little and fade (the collapse, the evolve). */
  private billows(n: number, size = 1): void {
    const w = this.sheet.meta.widthLu ?? 150;
    for (let i = 0; i < n; i++) {
      const s = partSprite(this.o.decor, 'fx.p.cloud', FX_ZONES);
      s.tint = this.dustTint();
      s.position.set(-(0.15 + (i / Math.max(1, n - 1)) * 0.7) * w * this.facing, -10 - this.rng.next() * 30 * size);
      this.puffs.add(s, { vx: (this.rng.next() - 0.5) * 30, vy: -14 - this.rng.next() * 14, life: (1800 + this.rng.next() * 700) * size, s0: 2.2 * size, s1: 5.2 * size, a0: 0.8 });
    }
  }

  destroy(): void {
    if (this.destroyed) return;
    this.endAscend(false);
    this.finishMorph();
    this.destroyed = true;
    this.collapsing?.destroy();
    this.collapsing = null;
    this.puffs.clear();
    this.bits.clear();
    for (const c of this.chunks) c.s.destroy();
    this.chunks = [];
    this.slots = [];
    this.root.destroy({ children: true });
    // the HD sheets it held go once nothing draws them (after its sprites, which drew them); when the battle ends before
    // this side left its opening age, that age's lingers a moment for a Restart's new base (`WORLD_HD_LINGER_MS`)
    this.hd?.release(this.age === this.o.age);
    for (const l of [this.nextHd, ...this.retiredHd]) l?.release();
    this.hd = null;
    this.nextHd = null;
    this.retiredHd = [];
  }

  /** Test and gallery hooks. */
  get debug(): {
    crumble: number;
    treasury: number;
    age: string;
    horn: boolean;
    morphing: boolean;
    ascending: boolean;
    fx: number;
    collapse: { chunks: number; particles: number; broken: boolean; t: number; settled: boolean } | null;
  } {
    return {
      crumble: this.crumble,
      treasury: this.treasury,
      age: this.age,
      horn: this.hornOn,
      morphing: this.morph !== null,
      ascending: this.ascending !== null,
      fx: this.bits.items.length + this.puffs.items.length + this.chunks.length,
      collapse: this.collapsing?.stats ?? null,
    };
  }

  /** The running collapse (gallery, dev captures). */
  get collapseView(): CollapseView | null {
    return this.collapsing;
  }
}
