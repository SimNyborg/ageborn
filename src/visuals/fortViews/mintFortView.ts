/**
 * The Mint's fort view (queue item 42, `docs/design-history/item42-gold-building.md` addenda A5 and A6): the age's
 * code-drawn building (`mintArt.ts`) with its motion. The sim owns every timing (B5); the view reads the pose:
 *
 * - placing: the scaffold drops in with a thud and a dust ring; the building rises from the ground behind its poles
 *   as `scaffoldBp` runs, then pops with squash and stretch when done;
 * - idle: the age's life (the sluice's water, the mill's wheel and smoke, the printer's glow), a glint on the heap;
 * - the payout: the crew's tool winds up over the last 350 ms before `nextPayoutInMs` reaches 0 and strikes on the
 *   payout, the building squashes once (1.04), a coin pops out spinning with a glint, the heap shrinks a stage and a
 *   purse pip goes dark (both sides see it: an enemy's full Mint reads as a target);
 * - hits: a shake, a white flash, chips of its materials; crumble stages add cracks and a debris burst;
 * - the fall: it sinks and tilts with debris, dust and a spill of coins; the close (its last payout): the shutter
 *   comes down over the front with one last glint and the building fades out quietly.
 *
 * Reduce motion (`setMotion`) keeps the fades and the glint, and drops the shake, squash and flying bits.
 *
 * The building itself comes from its Blender sheet (`art/blender/world/mints.py`, `public/art/forts/<age>/<id>.json`)
 * once it has loaded: `body` per crumble stage, the `work` part's five poses (rest, three wind-up steps, the strike),
 * the `idle` loop, the `heap` in five stages, the `shutter`, the `scaffold` and the `rubble`, each with its team layer
 * and one feet anchor. Until then (or with no sheet) the code drawing of `mintArt.ts` stands in at the same size; every
 * motion above runs on either.
 */
import { Container, Graphics, Sprite, Texture } from 'pixi.js';
import type { FortPose, FortView, VisualDef } from '@/contracts/art';
import type { AgeId, Side } from '@/contracts/ids';
import { mulberry32, type CosmeticRng } from '@/core/rng';
import type { PartBaker } from '../bake';
import { FX_ZONES } from '../effects/sprites';
import { partSprite, PuffList } from '../adapters/procedural/shared';
import { setFrame, type WorldAtlas, type WorldSheet } from '../adapters/worldAtlas';
import { Bits, clamp01, DEFAULT_MOTION, easeInQuad, easeOutCubic, springSettle, texRect, type ViewMotion } from '../adapters/world/upgradeFx';
import { fortSource } from '../forts';
import { coinHeap, GOLD, GOLD_DARK, GOLD_LIGHT, heapStage, INK, INK_W, MINT_ART, MINT_FOOT_LU, MINT_HEIGHT_LU, shade, type MintArt, type Pen, type PenStyle } from './mintArt';

/** The wind-up before a payout, ms (the strike lands on the payout tick). */
export const MINT_WINDUP_MS = 350;
const STRIKE_MS = 320;
const PURSE_MAX = 10;
/** The drawing's scale on the lane: a Mint stands about as tall as a wall (`KIND_SHAPE.mint`, 88 lu). */
export const MINT_SCALE = 1.25;
const K = MINT_SCALE;
const DUST = 0xcbbba0;

/** A `Pen` on a Pixi `Graphics`; `mono` fills every shape with one colour and no ink (the flash copy). */
export class GraphicsPen implements Pen {
  constructor(
    readonly g: Graphics,
    readonly mono: number | null = null,
  ) {}

  private paint(s: PenStyle): void {
    if (this.mono !== null) {
      if (s.fill !== undefined || s.ink !== false) this.g.fill({ color: this.mono, alpha: 1 });
      return;
    }
    if (s.fill !== undefined) this.g.fill({ color: s.fill, alpha: s.alpha ?? 1 });
  }

  private ink(s: PenStyle, again: () => void): void {
    if (this.mono !== null || s.ink === false) return;
    again();
    this.g.stroke({ color: INK, width: s.width ?? INK_W, alpha: 0.95, join: 'round', cap: 'round' });
  }

  poly(pts: readonly number[], s: PenStyle): void {
    if (s.fill !== undefined || this.mono !== null) {
      this.g.poly([...pts], true);
      this.paint(s);
    }
    this.ink(s, () => this.g.poly([...pts], true));
  }

  rect(x: number, y: number, w: number, h: number, s: PenStyle, r = 0): void {
    const shape = (): void => {
      if (r > 0) this.g.roundRect(x, y, w, h, r);
      else this.g.rect(x, y, w, h);
    };
    if (s.fill !== undefined || this.mono !== null) {
      shape();
      this.paint(s);
    }
    this.ink(s, shape);
  }

  circle(x: number, y: number, r: number, s: PenStyle): void {
    if (s.fill !== undefined || this.mono !== null) {
      this.g.circle(x, y, r);
      this.paint(s);
    }
    this.ink(s, () => this.g.circle(x, y, r));
  }

  ellipse(x: number, y: number, rx: number, ry: number, s: PenStyle): void {
    if (s.fill !== undefined || this.mono !== null) {
      this.g.ellipse(x, y, rx, ry);
      this.paint(s);
    }
    this.ink(s, () => this.g.ellipse(x, y, rx, ry));
  }

  line(pts: readonly number[], color: number, width: number, alpha = 1): void {
    if (pts.length < 4) return;
    this.g.moveTo(pts[0] as number, pts[1] as number);
    for (let i = 2; i < pts.length; i += 2) this.g.lineTo(pts[i] as number, pts[i + 1] as number);
    this.g.stroke({ color: this.mono ?? color, width, alpha: this.mono !== null ? 1 : alpha, cap: 'round', join: 'round' });
  }
}

export interface MintFortViewOptions {
  def: VisualDef;
  side: Side;
  /** The Mint's age (the code stand-in's building); a fort sheet source in `def` names it too. */
  age: AgeId;
  teamColor: number;
  decor: PartBaker;
  seed: number;
  /** Fort sheets (the provider's): the view draws the code stand-in until `source` has loaded. */
  sheets?: WorldAtlas;
  /** The sheet to draw (`hd` or 1x); null or absent: the code stand-in only. */
  source?: string | null;
  /** Runs once when the view is destroyed (the provider lets go of the sheet). */
  onDestroy?: () => void;
}

/** What a Mint sheet's meta adds (`art/blender/world/mints.py`): layer order and points in screen lu, y up. */
export interface MintSheetMeta {
  heightLu: number;
  footLu?: number;
  mint?: { work: 'front' | 'back'; idle: 'front' | 'back'; coinLu?: [number, number]; smokeLu?: [number, number][]; glowLu?: [number, number, number] };
  clips?: Record<string, { durationsMs?: number[] }>;
  flag?: { crumbleMax?: number; z?: 'front' | 'back' };
}

interface Pair {
  c: Container;
  team: Sprite;
  base: Sprite;
}

function pair(tint: number): Pair {
  const c = new Container();
  const team = new Sprite(Texture.EMPTY);
  team.tint = tint;
  const base = new Sprite(Texture.EMPTY);
  c.addChild(team, base);
  return { c, team, base };
}

function showFrame(p: Pair, sheet: WorldSheet, clip: string, i: number): void {
  const f = sheet.animations[clip];
  if (!f || f.length === 0) {
    p.c.visible = false;
    return;
  }
  const k = Math.max(0, Math.min(f.length - 1, i));
  setFrame(p.base, f[k]);
  setFrame(p.team, sheet.animations[`${clip}_team`]?.[k]);
  p.c.visible = true;
}

/** The sheet's layers (`attach`). */
interface SheetArt {
  sheet: WorldSheet;
  art: Container;
  body: Pair;
  work: Pair;
  idle: Pair;
  heap: Pair;
  shutter: Pair;
  scaffold: Pair;
  rubble: Pair;
  flag: Pair | null;
  /** The last crumble stage the flag still flies at (the sheet meta's `flag.crumbleMax`, as on every fort). */
  flagCrumbleMax: number;
  /** One add-blend flash copy per drawn layer (body, work, idle, heap), each just above its layer. */
  flashes: { of: Pair; s: Sprite }[];
  /** The scaffold's own container: above the art and outside the reveal mask. */
  scaffoldC: Container;
  idleMs: number;
  /** The shutter's top and height in lu (y down), for its drop. */
  shutterTop: number;
  shutterH: number;
  shutterMask: Graphics;
}

/** The work clip's frames: rest, three wind-up steps, the strike. */
const WORK_STRIKE = 4;
const IDLE_MS = 130;
/** From this crumble stage on the Mint is broken: the idle loop stops and the machine and heap lean and darken. */
export const BROKEN_STAGE = 2;
/** The crossfade from the code stand-in to the sheet. */
export const SWAP_MS = 150;

/** The code stand-in's drawn parts (hidden or faded out once the sheet draws). */
function STAND_IN(v: MintFortView): Container[] {
  const o = v as unknown as Record<string, Container>;
  return ['building', 'moverC', 'wheel', 'water', 'heap', 'cracks'].map((k) => o[k] as Container);
}

/** Leans a layer by `rad` about the bottom centre of its frame (so it tips on its own foot, not the Mint's). */
function tiltLayer(p: Pair, rad: number): void {
  if (rad === 0) {
    if (p.c.rotation !== 0) {
      p.c.rotation = 0;
      p.c.pivot.set(0, 0);
      p.c.position.set(0, 0);
    }
    return;
  }
  const r = texRect(p.base.texture);
  const x = r ? r.x + r.w / 2 : 0;
  const y = r ? r.y + r.h : 0;
  p.c.pivot.set(x, y);
  p.c.position.set(x, y);
  p.c.rotation = rad;
}

export class MintFortView implements FortView {
  readonly root = new Container();
  readonly anchors: VisualDef['anchors'];
  private readonly art: MintArt;
  private readonly facing: 1 | -1;
  private readonly rng: CosmeticRng;
  private readonly body = new Container();
  private readonly building = new Graphics();
  private readonly flashG = new Graphics();
  private readonly heap = new Graphics();
  private readonly moverC = new Container();
  private readonly wheel = new Graphics();
  private readonly glow = new Graphics();
  private readonly water = new Graphics();
  private readonly shutter = new Graphics();
  private readonly scaffold = new Graphics();
  private readonly reveal = new Graphics();
  private readonly cracks = new Graphics();
  private readonly fx = new Container();
  private readonly overlay = new Container();
  private readonly pips = new Graphics();
  private readonly puffs: PuffList;
  private readonly bits: Bits;
  private motion: ViewMotion = DEFAULT_MOTION;
  private pose: FortPose = { x: 0, y: 0, hpBp: 10000, scaffoldBp: 10000, decayBp: 0, crumbleStage: 0, silenced: false };
  private posed = false;
  private built = true;
  private clockMs = 0;
  private frozenMs = 0;
  private placeT = -1;
  private buildT = -1;
  private payT = -1;
  private strikeT = -1;
  private hitT = -1;
  private shakeMs = 0;
  private flashMs = 0;
  private flashDur = 1;
  private collapseT = -1;
  private closeT = -1;
  private crumble = 0;
  private purse = -1;
  private heapShown = -1;
  private smokeAcc = 0;
  private glintAcc = 0;
  private dustAcc = 0;
  private destroyed = false;
  /** The drawing's scale: `MINT_SCALE` for the code stand-in, 1 for the sheet (drawn in lu). */
  private k = K;
  private sa: SheetArt | null = null;
  /** Where the coin pops out and the heap glints (lu, the body's frame: facing right, y down, before `k`). */
  private coinAt: { x: number; y: number };
  private heapX: number;
  private heightLu = MINT_HEIGHT_LU;
  private footLu = MINT_FOOT_LU;
  private smokeAt: { x: number; y: number }[] = [];
  private glowAt: { x: number; y: number; r: number } | null = null;
  private readonly rubbleC = new Container();
  /** The work clip's frame now (0 rest, 1-3 the wind-up, 4 the strike). */
  private workFrame = 0;
  /** The crossfade from the code stand-in to the sheet (ms since it began; -1 none). */
  private swapT = -1;

  constructor(private readonly o: MintFortViewOptions) {
    const fromSheet = fortSource(o.def.source)?.age;
    if (fromSheet) o = { ...o, age: fromSheet };
    this.o = o;
    this.art = MINT_ART[o.age];
    this.coinAt = { ...this.art.coinAt };
    this.heapX = this.art.heapX;
    this.facing = o.side === 0 ? 1 : -1;
    this.rng = mulberry32(o.seed);
    this.anchors = o.def.anchors;
    this.root.label = `fort:mint:${o.age}`;
    if (this.art.idle.smoke) this.smokeAt = [{ ...this.art.idle.smoke }];
    this.body.scale.set(this.facing * K, K);
    // draw order: glow and wheel behind, the building, the moving tool, water, heap, shutter, cracks, flash copy
    this.art.draw(new GraphicsPen(this.building), o.teamColor);
    this.art.draw(new GraphicsPen(this.flashG, 0xffffff), o.teamColor);
    this.flashG.blendMode = 'add';
    this.flashG.alpha = 0;
    const m = this.art.mover;
    const moverG = new Graphics();
    m.draw(new GraphicsPen(moverG), o.teamColor);
    this.moverC.addChild(moverG);
    this.moverC.position.set(m.x, m.y);
    this.drawIdleParts();
    this.drawScaffold();
    this.body.addChild(this.glow, this.wheel, this.building, this.moverC, this.water, this.heap, this.shutter, this.cracks, this.flashG, this.scaffold, this.reveal);
    this.root.addChild(this.rubbleC, this.body, this.fx, this.overlay);
    this.overlay.addChild(this.pips);
    this.puffs = new PuffList(this.fx);
    this.bits = new Bits(this.fx, 50);
    this.shutter.visible = false;
    const src = o.source ?? null;
    const sheets = o.sheets;
    if (src && sheets) {
      const s = sheets.get(src);
      if (s) this.attach(s);
      else
        void sheets.ensure(src).then((sh) => {
          if (sh && !this.destroyed) this.attach(sh);
        });
    }
  }

  /** True once the Blender sheet draws the building (the code stand-in is gone). */
  get sheetDrawn(): boolean {
    return this.sa !== null;
  }

  /** Swaps the code stand-in for the sheet's layers, keeping every motion and state. */
  private attach(sheet: WorldSheet): void {
    const m = sheet.meta as unknown as MintSheetMeta;
    if (!sheet.animations['body'] || !m.mint) return;
    const tint = this.o.teamColor;
    // a standing, already drawn stand-in crossfades to the sheet (SWAP_MS); otherwise the swap is instant
    const fade = this.built && this.clockMs > 0 && !this.motion.reduce && this.collapseT < 0 && this.closeT < 0;
    for (const c of [this.flashG, this.glow, this.shutter, this.scaffold]) c.visible = false;
    if (!fade) for (const c of STAND_IN(this)) c.visible = false;
    for (const c of [this.building, this.moverC, this.glow, this.wheel, this.water]) c.mask = null;
    this.reveal.clear();
    const art = new Container();
    art.scale.set(sheet.luPerUnit);
    const body = pair(tint);
    const work = pair(tint);
    const idle = pair(tint);
    const heap = pair(tint);
    const shutter = pair(tint);
    const scaffold = pair(tint);
    const rubble = pair(tint);
    const flag = sheet.animations['flag'] ? pair(tint) : null;
    const flashes: { of: Pair; s: Sprite }[] = [];
    const lit = (p: Pair): Container[] => {
      const s = new Sprite(Texture.EMPTY);
      s.blendMode = 'add';
      s.visible = false;
      flashes.push({ of: p, s });
      return [p.c, s];
    };
    const layers: Container[] = [];
    if (flag) layers.push(flag.c);
    if (m.mint.idle === 'back') layers.push(...lit(idle));
    if (m.mint.work === 'back') layers.push(...lit(work));
    layers.push(...lit(body));
    if (m.mint.work === 'front') layers.push(...lit(work));
    if (m.mint.idle === 'front') layers.push(...lit(idle));
    layers.push(...lit(heap), shutter.c);
    art.addChild(...layers);
    // the scaffold sits above the art in its own container, outside the reveal mask
    const scaffoldC = new Container();
    scaffoldC.scale.set(sheet.luPerUnit);
    scaffoldC.addChild(scaffold.c);
    showFrame(body, sheet, 'body', this.crumble);
    showFrame(work, sheet, 'work', 0);
    showFrame(idle, sheet, 'idle', 0);
    showFrame(heap, sheet, 'heap', this.built ? heapStage(this.purse, this.pose.purseMax ?? PURSE_MAX) : 0);
    showFrame(shutter, sheet, 'shutter', 0);
    showFrame(scaffold, sheet, 'scaffold', 0);
    showFrame(rubble, sheet, 'rubble', 0);
    if (flag) showFrame(flag, sheet, 'flag', 0);
    shutter.c.visible = this.closeT >= 0;
    scaffold.c.visible = !this.built;
    rubble.c.visible = false;
    const rr = new Container();
    rr.scale.set(sheet.luPerUnit);
    rr.addChild(rubble.c);
    this.rubbleC.addChild(rr);
    // the shutter drops from its top edge: a mask that grows down over it
    const sr = texRect(shutter.base.texture);
    const shutterMask = new Graphics();
    art.addChild(shutterMask);
    const lu = sheet.luPerUnit;
    const shutterTop = sr ? sr.y * lu : -this.heightLu;
    const shutterH = sr ? sr.h * lu : this.heightLu;
    // the scaffold reveal masks the art container; the scaffold's own container stays outside the mask, on top
    this.body.addChildAt(art, this.body.getChildIndex(this.building));
    this.body.addChildAt(scaffoldC, this.body.getChildIndex(this.reveal));
    const idleMs = sheet.meta && m.clips?.['idle']?.durationsMs?.[0] ? (m.clips['idle'].durationsMs[0] as number) : IDLE_MS;
    const flagCrumbleMax = m.flag?.crumbleMax ?? 2;
    this.sa = { sheet, art, body, work, idle, heap, shutter, scaffold, rubble, flag, flagCrumbleMax, flashes, scaffoldC, idleMs, shutterTop, shutterH, shutterMask };
    if (fade) {
      art.alpha = 0;
      this.swapT = 0;
    }
    // the sheet's own size and points
    this.k = 1;
    this.heightLu = m.heightLu || this.heightLu;
    this.footLu = m.footLu ?? this.footLu;
    const c = m.mint.coinLu;
    if (c) this.coinAt = { x: c[0], y: -c[1] };
    this.heapX = this.coinAt.x;
    this.smokeAt = (m.mint.smokeLu ?? []).map(([x, y]) => ({ x, y: -y }));
    const gl = m.mint.glowLu;
    this.glowAt = gl ? { x: gl[0], y: -gl[1], r: gl[2] } : null;
    if (this.glowAt) {
      const g = this.glow;
      g.clear();
      for (let i = 3; i >= 1; i--) g.circle(this.glowAt.x, this.glowAt.y, this.glowAt.r * (0.5 + i * 0.35)).fill({ color: 0xfff1c8, alpha: 0.09 });
      g.blendMode = 'add';
      g.position.set(0, 0);
      this.body.addChild(g);
      g.visible = true;
    }
    this.drawPurse();
  }

  // ------------------------------------------------------------------------------------------
  // Setup

  private drawIdleParts(): void {
    const i = this.art.idle;
    if (i.glow) {
      const g = this.glow;
      for (let k = 3; k >= 1; k--) g.circle(i.glow.x, i.glow.y, i.glow.r * (0.5 + k * 0.35)).fill({ color: i.glow.col, alpha: 0.09 });
      g.blendMode = 'add';
    }
    if (i.wheel) {
      const w = i.wheel;
      const g = this.wheel;
      g.circle(0, 0, w.r).stroke({ color: INK, width: 2.6 }).circle(0, 0, w.r).stroke({ color: w.col, width: 1.4 });
      for (let k = 0; k < w.spokes; k++) {
        const a = (k / w.spokes) * Math.PI * 2;
        g.moveTo(0, 0).lineTo(Math.cos(a) * w.r, Math.sin(a) * w.r).stroke({ color: w.col, width: 1 });
      }
      g.circle(0, 0, 1.4).fill(INK);
      g.position.set(w.x, w.y);
    }
    const d = i.door;
    const s = this.shutter;
    s.rect(d.x, d.y, d.w, d.h).fill(shade(0x5a4a3c, 0.9)).stroke({ color: INK, width: INK_W });
    for (let y = d.y + 3; y < d.y + d.h; y += 3) s.moveTo(d.x + 0.8, y).lineTo(d.x + d.w - 0.8, y).stroke({ color: 0x3a2e24, width: 0.7 });
  }

  /** Scaffold poles and planks around the footprint (shown while it builds). */
  private drawScaffold(): void {
    const g = this.scaffold;
    const H = MINT_HEIGHT_LU * 0.8;
    const f = MINT_FOOT_LU;
    for (const x of [-f + 2, -f * 0.3, f * 0.35, f - 2]) g.moveTo(x, 0).lineTo(x, -H).stroke({ color: INK, width: 2.6 }).moveTo(x, 0).lineTo(x, -H).stroke({ color: 0xa47a4e, width: 1.3 });
    for (const y of [-H * 0.35, -H * 0.7]) g.rect(-f, y - 1.4, f * 2, 2.8).fill(0xb98b58).stroke({ color: INK, width: 1 });
    g.moveTo(-f + 2, -H * 0.35).lineTo(-f * 0.3, -H * 0.7).stroke({ color: 0x8a6a4a, width: 1.1 });
    g.moveTo(f * 0.35, -H * 0.35).lineTo(f - 2, -H * 0.7).stroke({ color: 0x8a6a4a, width: 1.1 });
    g.visible = false;
  }

  setMotion(m: ViewMotion): void {
    this.motion = m;
  }

  // ------------------------------------------------------------------------------------------
  // Pose

  setPose(p: FortPose): void {
    if (this.destroyed) return;
    const first = !this.posed;
    this.pose = p;
    this.posed = true;
    this.root.position.set(p.x, p.y);
    if (first) {
      this.built = p.scaffoldBp >= 10000;
      if (p.scaffoldBp < 2500) this.placeT = 0;
      this.crumble = p.crumbleStage;
      // a view made mid-match at low HP starts on its crumbled body (the sheet may have attached in the constructor)
      if (this.sa) showFrame(this.sa.body, this.sa.sheet, 'body', this.crumble);
      else if (this.crumble > 0) this.drawCracks();
    }
    if (!this.built && p.scaffoldBp >= 10000) this.play('build');
    if (p.crumbleStage !== this.crumble) {
      if (p.crumbleStage > this.crumble && this.collapseT < 0) this.crumbleBurst(p.crumbleStage);
      this.crumble = p.crumbleStage;
      if (this.sa) showFrame(this.sa.body, this.sa.sheet, 'body', this.crumble);
      else this.drawCracks();
    }
    const left = p.purseLeft ?? -1;
    if (left >= 0 && this.purse >= 0 && left < this.purse && this.built) this.payout();
    if (left !== this.purse) {
      this.purse = left;
      this.drawPurse();
    }
  }

  // ------------------------------------------------------------------------------------------
  // Moments

  play(clip: string): void {
    if (this.destroyed) return;
    switch (clip) {
      case 'place':
        this.placeT = 0;
        return;
      case 'build':
        if (this.built && this.buildT >= 0) return;
        this.built = true;
        this.buildT = 0;
        this.dustRing(1.1);
        this.drawPurse();
        return;
      case 'hit':
        this.hitT = 0;
        this.shakeMs = Math.max(this.shakeMs, 170);
        this.flashNow(80);
        this.chips(3);
        return;
      case 'close':
        this.close();
        return;
      case 'die':
      case 'collapse':
        // gone on its last payout's tick: it closed, it was not broken (the sim pays no bounty for it)
        if (this.closeT >= 0 || (this.purse <= 1 && this.purse >= 0 && (this.pose.nextPayoutInMs ?? Number.MAX_SAFE_INTEGER) <= 120)) this.close();
        else this.collapse();
        return;
      default:
        return;
    }
  }

  freeze(ms: number): void {
    this.frozenMs = Math.max(this.frozenMs, ms);
  }

  flash(ms: number): void {
    this.flashNow(ms);
  }

  private flashNow(ms: number): void {
    this.flashMs = Math.max(this.flashMs, ms);
    this.flashDur = Math.max(1, ms);
  }

  private payout(): void {
    this.payT = 0;
    this.strikeT = 0;
    const c = this.coinAt;
    // the coin pops out spinning, with a glint (both sides: the building's own feedback, never a number)
    const coin = new Graphics();
    coin.circle(0, 0, 3.6).fill(GOLD).stroke({ color: GOLD_DARK, width: 1.1 });
    coin.circle(-1, -1, 1.3).fill({ color: GOLD_LIGHT, alpha: 0.95 });
    coin.position.set(c.x * this.k * this.facing, c.y * this.k);
    if (this.motion.reduce) this.puffs.add(coin, { vy: -18, life: 650, s0: 1, s1: 1, a0: 1 });
    else this.bits.add(coin, { vx: 14 * this.facing, vy: -150, g: 300, life: 720, s0: 1.05, s1: 0.9, spin: 0, pulse: false });
    const glint = partSprite(this.o.decor, 'fx.p.glint', FX_ZONES);
    glint.tint = GOLD_LIGHT;
    glint.blendMode = 'add';
    glint.position.set(c.x * this.k * this.facing, c.y * this.k - 4);
    this.puffs.add(glint, { life: 320, s0: 0.4, s1: 1.3, a0: 0.95, spin: 2.4 });
  }

  private dustPuff(x: number, y: number, s: number, vx = 0, vy = -12, life = 700): void {
    const d = partSprite(this.o.decor, 'fx.p.dust', FX_ZONES);
    d.tint = DUST;
    d.position.set(x, y);
    this.puffs.add(d, { vx, vy, life, s0: 0.8 * s, s1: 1.8 * s, a0: 0.7, spin: (this.rng.next() - 0.5) * 1.2 });
  }

  private dustRing(power: number): void {
    const n = this.motion.lite ? 5 : 8;
    for (let i = 0; i < n; i++) {
      const u = i / (n - 1) - 0.5;
      this.dustPuff(u * this.footLu * this.k * 2, -2, power * (1 + this.rng.next() * 0.5), u * 70 * power, -8 - this.rng.next() * 14, 650 + this.rng.next() * 300);
    }
  }

  private chunk(x: number, y: number, vx: number, vy: number, s: number, life: number, coin = false): void {
    const cols = this.art.debris;
    const c = partSprite(this.o.decor, coin ? 'fx.p.coin' : this.rng.next() < 0.5 ? 'fx.p.rock' : 'fx.p.chunk', FX_ZONES);
    c.tint = coin ? GOLD : (cols[Math.floor(this.rng.next() * cols.length)] ?? 0x8a7e70);
    c.position.set(x, y);
    this.bits.add(c, { vx, vy, g: 420, drag: 0.4, spin: (this.rng.next() - 0.5) * 14, life, s0: s, s1: s * 0.85, ground: true });
  }

  private chips(n: number): void {
    if (this.motion.reduce) return;
    const hc = this.anchors.hitCenter;
    for (let i = 0; i < n; i++) this.chunk(hc.x + (this.rng.next() - 0.5) * 12, hc.y + (this.rng.next() - 0.5) * 14, (this.rng.next() - 0.2) * 90 * this.facing, -60 - this.rng.next() * 90, 0.55 + this.rng.next() * 0.3, 520 + this.rng.next() * 300);
  }

  private crumbleBurst(stage: number): void {
    this.shakeMs = Math.max(this.shakeMs, 220);
    this.flashNow(90);
    if (!this.motion.reduce) {
      const n = this.motion.lite ? 4 : 5 + stage * 2;
      for (let i = 0; i < n; i++) this.chunk((this.rng.next() - 0.5) * this.footLu * 1.6, -this.heightLu * (0.2 + this.rng.next() * 0.5), (this.rng.next() - 0.5) * 160, -40 - this.rng.next() * 120, 0.65 + this.rng.next() * 0.45, 700 + this.rng.next() * 400);
    }
    for (let i = 0; i < 3; i++) this.dustPuff((this.rng.next() - 0.5) * this.footLu * 1.4, -4 - this.rng.next() * 10, 1.2, (this.rng.next() - 0.5) * 30, -10);
  }

  private collapse(): void {
    if (this.collapseT >= 0 || this.closeT >= 0) return;
    this.collapseT = 0;
    this.shakeMs = Math.max(this.shakeMs, 320);
    this.flashNow(110);
    if (!this.motion.reduce) {
      const n = this.motion.lite ? 8 : 14;
      for (let i = 0; i < n; i++) this.chunk((this.rng.next() - 0.5) * this.footLu * 1.8, -this.heightLu * (0.15 + this.rng.next() * 0.55), (this.rng.next() - 0.5) * 220, -80 - this.rng.next() * 170, 0.7 + this.rng.next() * 0.6, 900 + this.rng.next() * 600);
      // the purse spills: what was left in it rolls out
      const coins = Math.max(2, Math.min(8, this.purse));
      for (let i = 0; i < coins; i++) this.chunk((this.rng.next() - 0.5) * 16, -8, (this.rng.next() - 0.5) * 180, -110 - this.rng.next() * 120, 0.8, 1100 + this.rng.next() * 400, true);
    }
    for (let i = 0; i < (this.motion.lite ? 4 : 6); i++) this.dustPuff((this.rng.next() - 0.5) * this.footLu * 2.2, -4 - this.rng.next() * 20, 1.6 + this.rng.next(), (this.rng.next() - 0.5) * 60, -14 - this.rng.next() * 16, 1000 + this.rng.next() * 500);
    this.pips.visible = false;
  }

  private close(): void {
    if (this.closeT >= 0 || this.collapseT >= 0) return;
    this.closeT = 0;
    // the code plank belongs to the stand-in alone: a sheet Mint closes with its own age's shutter
    this.shutter.visible = !this.sa;
    this.pips.visible = false;
    const c = this.coinAt;
    const glint = partSprite(this.o.decor, 'fx.p.glint', FX_ZONES);
    glint.tint = GOLD_LIGHT;
    glint.blendMode = 'add';
    glint.position.set(c.x * this.k * this.facing, -this.heightLu * this.k * 0.7);
    if (this.sa) {
      this.sa.shutter.c.visible = true;
      this.sa.shutter.c.mask = this.sa.shutterMask;
    }
    this.puffs.add(glint, { life: 520, s0: 0.5, s1: 1.6, a0: 1, spin: 1.8 });
  }

  // ------------------------------------------------------------------------------------------
  // Drawing that follows the state

  private drawPurse(): void {
    const g = this.pips;
    g.clear();
    const left = this.purse;
    const max = this.pose.purseMax ?? PURSE_MAX;
    if (left < 0 || this.collapseT >= 0 || this.closeT >= 0) return;
    // ten pips over the building, under the HP bar: gold while the purse holds them, dark once paid out
    const y = -(this.heightLu * this.k + 5);
    const step = 5.4;
    for (let i = 0; i < max; i++) {
      const x = (i - (max - 1) / 2) * step;
      const full = i < left;
      g.circle(x, y, 2.2).fill({ color: full ? GOLD : 0x3a3430, alpha: full ? 1 : 0.7 }).stroke({ color: INK, width: 0.8, alpha: 0.9 });
      if (full) g.circle(x - 0.6, y - 0.6, 0.75).fill({ color: GOLD_LIGHT, alpha: 0.9 });
    }
    g.alpha = this.built ? 1 : 0.55;
    const stage = this.built ? heapStage(left, max) : 0;
    if (stage !== this.heapShown || this.sa) {
      this.heapShown = stage;
      if (this.sa) showFrame(this.sa.heap, this.sa.sheet, 'heap', stage);
      else {
        this.heap.clear();
        coinHeap(new GraphicsPen(this.heap), this.art.heapX, stage);
      }
    }
  }

  private drawCracks(): void {
    const g = this.cracks;
    g.clear();
    const st = this.crumble;
    if (st <= 0) return;
    const r = mulberry32(this.o.seed * 7 + 3);
    for (let i = 0; i < st * 2; i++) {
      let x = (r.next() - 0.5) * MINT_FOOT_LU * 1.4;
      let y = -MINT_HEIGHT_LU * (0.25 + r.next() * 0.45);
      g.moveTo(x, y);
      for (let k = 0; k < 3; k++) {
        x += (r.next() - 0.5) * 8;
        y += 3 + r.next() * 5;
        g.lineTo(x, y);
      }
      g.stroke({ color: INK, width: 1.1, alpha: 0.75 });
    }
  }

  // ------------------------------------------------------------------------------------------
  // Frame

  update(dtMs: number): void {
    if (this.destroyed) return;
    let dt = dtMs;
    if (this.frozenMs > 0) {
      this.frozenMs -= dtMs;
      dt = 0;
    }
    this.clockMs += dt;
    this.puffs.update(dtMs);
    this.bits.update(dtMs);
    const reduce = this.motion.reduce;
    let sx = 1;
    let sy = 1;
    let ox = 0;
    let oy = 0;
    let alpha = 1;
    // placing: drops in with a thud
    if (this.placeT >= 0) {
      this.placeT += dt;
      const u = clamp01(this.placeT / 260);
      if (reduce) alpha *= clamp01(this.placeT / 200);
      else {
        oy -= (1 - easeInQuad(u)) * 10;
        if (u >= 1) {
          const v = clamp01((this.placeT - 260) / 260);
          sy *= 1 - 0.08 * Math.sin(Math.PI * v) * (1 - v);
          sx *= 1 + 0.06 * Math.sin(Math.PI * v) * (1 - v);
        }
      }
      if (this.placeT >= 260 && this.placeT - dt < 260) this.dustRing(1);
      if (this.placeT > 560) this.placeT = -1;
    }
    // the scaffold: the building rises from the ground behind its poles
    if (!this.built) {
      this.scaffold.visible = true;
      const u = 0.1 + 0.9 * clamp01(this.pose.scaffoldBp / 10000);
      const top = -(this.heightLu + 6) * u;
      this.reveal.clear().rect(-this.footLu * 2 - 12, top, this.footLu * 4 + 24, -top + 8).fill(0xffffff);
      if (this.sa) {
        this.sa.art.mask = this.reveal;
        this.sa.scaffold.c.visible = true;
        this.scaffold.visible = false;
      } else for (const c of [this.building, this.moverC, this.glow, this.wheel, this.water]) c.mask = this.reveal;
      this.building.alpha = 0.92;
      this.dustAcc += dt;
      if (this.dustAcc > 520) {
        this.dustAcc = 0;
        this.dustPuff((this.rng.next() - 0.5) * this.footLu * 1.6, -3, 0.8, (this.rng.next() - 0.5) * 20, -10, 600);
        if (!reduce) sy *= 0.985;
      }
    } else if (this.building.mask || this.sa?.art.mask) {
      for (const c of [this.building, this.moverC, this.glow, this.wheel, this.water]) c.mask = null;
      if (this.sa) this.sa.art.mask = null;
      this.reveal.clear();
      this.building.alpha = 1;
    }
    // completion: the poles fall away, the building pops
    if (this.buildT >= 0) {
      this.buildT += dt;
      const u = clamp01(this.buildT / 520);
      const sc: Container = this.sa ? this.sa.scaffold.c : this.scaffold;
      sc.visible = u < 0.8;
      sc.alpha = 1 - clamp01(u / 0.8);
      sc.y = (reduce ? 0 : easeInQuad(u) * 20) / (this.sa ? this.sa.scaffoldC.scale.y : 1);
      if (!reduce) {
        const sp = springSettle(u, 2.4, 5);
        sy *= 1 + (u < 0.14 ? -0.1 * (u / 0.14) : 0.12 * (1 - u) * Math.sin(u * 9));
        sx *= 1 - (sp - 1) * 0.1;
      }
      if (u >= 1) this.buildT = -1;
    } else if (this.built) {
      this.scaffold.visible = false;
      if (this.sa) this.sa.scaffold.c.visible = false;
    }
    // the crew's tool: wound up before the payout, struck on it, then back to rest
    this.poseMover(dt);
    // the payout squash (1.04)
    if (this.payT >= 0) {
      this.payT += dt;
      const u = clamp01(this.payT / 300);
      if (!reduce) {
        sy *= 1 - 0.04 * Math.sin(Math.PI * u) * (1 - u * 0.5);
        sx *= 1 + 0.04 * Math.sin(Math.PI * u) * (1 - u * 0.5);
      }
      if (u >= 1) this.payT = -1;
    }
    // idle life
    const i = this.art.idle;
    const live = this.built && this.collapseT < 0 && this.closeT < 0;
    if (i.wheel) this.wheel.rotation += (dt / 1000) * (live ? (this.strikeT >= 0 ? 6 : 1.4) : 0);
    if (i.glow || this.glowAt) this.glow.alpha = live ? 0.75 + 0.25 * Math.sin(this.clockMs / 420 + this.o.seed) + (this.strikeT >= 0 ? 0.5 * (1 - clamp01(this.strikeT / STRIKE_MS)) : 0) : 0.2;
    if (i.water) this.drawWater(live);
    if (this.smokeAt.length > 0 && live) {
      this.smokeAcc += dt;
      if (this.smokeAcc > 700 / this.smokeAt.length) {
        this.smokeAcc = 0;
        const at = this.smokeAt[Math.floor(this.rng.next() * this.smokeAt.length)] ?? this.smokeAt[0];
        const s = partSprite(this.o.decor, 'fx.p.smoke', FX_ZONES);
        s.tint = 0xbdb6ac;
        if (at) s.position.set(at.x * this.k * this.facing, at.y * this.k);
        this.puffs.add(s, { vx: (-5 + this.rng.next() * 4) * this.facing, vy: -15, life: 1700, s0: 0.45, s1: 1.6, a0: 0.4 });
      }
    }
    if (this.sa) this.poseSheet(live && this.crumble < BROKEN_STAGE);
    // the heap catches the light now and then: gold to take (it reads as a prize on the enemy's side too)
    if (live && this.heapShown > 0) {
      this.glintAcc += dt;
      if (this.glintAcc > 1900 - this.heapShown * 200) {
        this.glintAcc = 0;
        const gl = partSprite(this.o.decor, 'fx.p.glint', FX_ZONES);
        gl.tint = GOLD_LIGHT;
        gl.blendMode = 'add';
        gl.position.set((this.heapX + (this.rng.next() - 0.5) * 10) * this.k * this.facing, (-3 - this.rng.next() * this.heapShown * 2.2) * this.k);
        this.puffs.add(gl, { life: 420, s0: 0.25, s1: 0.8, a0: 0.9, spin: 3 });
      }
    }
    // hit shake and flash
    if (this.shakeMs > 0) {
      this.shakeMs = Math.max(0, this.shakeMs - dtMs);
      if (!reduce) {
        const k = this.shakeMs / 200;
        ox += (this.rng.next() - 0.5) * 3.2 * k;
        oy += (this.rng.next() - 0.5) * 1.2 * k;
      }
    }
    if (this.hitT >= 0) {
      this.hitT += dt;
      if (!reduce) sy *= 1 - 0.025 * Math.sin(Math.PI * clamp01(this.hitT / 140));
      if (this.hitT > 140) this.hitT = -1;
    }
    if (this.flashMs > 0) {
      this.flashMs = Math.max(0, this.flashMs - dtMs);
      this.flashG.alpha = 0.55 * (this.flashMs / this.flashDur);
    } else this.flashG.alpha = 0;
    // the fall: it sinks and tilts away
    if (this.collapseT >= 0) {
      this.collapseT += dt;
      const u = clamp01((this.collapseT - 80) / 620);
      const e = easeInQuad(u);
      if (this.sa) {
        this.sa.rubble.c.visible = true;
        this.rubbleC.alpha = clamp01(u * 2.5);
        this.body.alpha = 1 - clamp01((u - 0.4) / 0.6);
      } else alpha *= 1 - clamp01((u - 0.4) / 0.6);
      if (!reduce) {
        sy *= 1 - 0.45 * e;
        this.body.rotation = -0.06 * e * this.facing;
      }
    }
    // the close: the shutter comes down, then a quiet fade
    if (this.closeT >= 0) {
      this.closeT += dt;
      const u = clamp01(this.closeT / 380);
      if (!this.sa) {
        const d = i.door;
        this.shutter.scale.y = easeOutCubic(u);
        this.shutter.pivot.y = d.y;
        this.shutter.y = d.y;
      } else {
        const sa = this.sa;
        const k = sa.art.scale.y;
        sa.shutterMask.clear().rect((-this.footLu * 3) / k, sa.shutterTop / k, (this.footLu * 6) / k, (sa.shutterH * easeOutCubic(u)) / k).fill(0xffffff);
      }
      alpha *= 1 - clamp01((this.closeT - 520) / 700);
      if (!reduce) oy += easeInQuad(clamp01((this.closeT - 520) / 700)) * 3;
    }
    // decay or damage darkens it a little
    const dk = Math.min(1, this.pose.decayBp / 8000) * 0.18 + this.crumble * 0.04;
    const v = Math.round(255 * (1 - dk));
    this.building.tint = (v << 16) | (v << 8) | v;
    if (this.sa) {
      const sa = this.sa;
      const tint = (v << 16) | (v << 8) | v;
      sa.body.base.tint = tint;
      // broken (crumble stage 2+): the machine, its idle part and the heap darken a step more and lean with the ruin
      const broken = this.crumble >= BROKEN_STAGE;
      const vm = broken ? Math.round(v * (this.crumble >= 3 ? 0.78 : 0.86)) : v;
      const tm = (vm << 16) | (vm << 8) | vm;
      const lean = broken ? (this.crumble >= 3 ? 0.075 : 0.045) : 0;
      for (const [p, dir] of [[sa.work, 1], [sa.idle, -1], [sa.heap, 0.5]] as const) {
        p.base.tint = tm;
        tiltLayer(p, lean * dir);
      }
      for (const { of, s } of sa.flashes) {
        if (this.flashMs > 0 && of.c.visible) {
          s.texture = of.base.texture;
          s.anchor.copyFrom(of.base.anchor);
          s.pivot.copyFrom(of.c.pivot);
          s.position.copyFrom(of.c.position);
          s.rotation = of.c.rotation;
          s.alpha = 0.55 * (this.flashMs / this.flashDur);
          s.visible = true;
        } else s.visible = false;
      }
      // the crossfade from the code stand-in
      if (this.swapT >= 0) {
        this.swapT += dt;
        const u = clamp01(this.swapT / SWAP_MS);
        sa.art.alpha = u;
        for (const c of STAND_IN(this)) {
          c.alpha = 1 - u;
          if (u >= 1) {
            c.visible = false;
            c.alpha = 1;
          }
        }
        if (u >= 1) this.swapT = -1;
      }
    }
    this.body.position.set(ox, oy);
    this.body.scale.set(this.facing * sx * this.k, sy * this.k);
    this.root.alpha = alpha;
  }

  /** The tool's pose: rest, wound up over the last `MINT_WINDUP_MS`, struck on the payout and eased back. */
  private poseMover(dt: number): void {
    const m = this.art.mover;
    let v = m.rest;
    const next = this.pose.nextPayoutInMs;
    if (this.strikeT >= 0) {
      this.strikeT += dt;
      const u = clamp01(this.strikeT / STRIKE_MS);
      // the hit lands in the first 15%, holds a beat, then eases back (follow-through)
      const k = u < 0.15 ? easeInQuad(u / 0.15) : 1 - easeOutCubic(clamp01((u - 0.3) / 0.7));
      v = m.rest + (m.strike - m.rest) * k;
      if (u >= 1) this.strikeT = -1;
    } else if (this.built && this.closeT < 0 && this.collapseT < 0 && next !== undefined && next > 0 && next <= MINT_WINDUP_MS && this.purse > 0) {
      const w = 1 - next / MINT_WINDUP_MS;
      v = m.rest + (m.windup - m.rest) * easeOutCubic(w);
    }
    if (this.motion.reduce && this.strikeT < 0) v = m.rest;
    this.workFrame = this.sheetWorkFrame(next);
    if (m.kind === 'rotate') this.moverC.rotation = v;
    else if (m.kind === 'drop') this.moverC.y = m.y + v;
    else this.moverC.x = m.x + v;
  }

  /** The sheet's work frame for the tool's state (the same timing as the code tool: wind-up, strike, back). */
  private sheetWorkFrame(next: number | undefined): number {
    if (this.motion.reduce) return 0;
    if (this.strikeT >= 0) return this.strikeT < STRIKE_MS * 0.55 ? WORK_STRIKE : this.strikeT < STRIKE_MS * 0.8 ? 1 : 0;
    if (this.built && this.closeT < 0 && this.collapseT < 0 && next !== undefined && next > 0 && next <= MINT_WINDUP_MS && this.purse > 0) {
      const w = easeOutCubic(1 - next / MINT_WINDUP_MS);
      return Math.min(3, 1 + Math.floor(w * 3));
    }
    return 0;
  }

  /** The sheet's frames for the moment: the tool, the idle loop (still once closed, broken or building). */
  private poseSheet(live: boolean): void {
    const sa = this.sa;
    if (!sa) return;
    showFrame(sa.work, sa.sheet, 'work', this.workFrame);
    const n = sa.sheet.animations['idle']?.length ?? 1;
    const f = live && !this.motion.reduce ? Math.floor(this.clockMs / sa.idleMs) % n : 0;
    showFrame(sa.idle, sa.sheet, 'idle', f);
    if (sa.flag) {
      // the flag comes down with the building past its crumble stage, as on every fort; it stays through the fall
      showFrame(sa.flag, sa.sheet, 'flag', Math.floor(this.clockMs / 120) % (sa.sheet.animations['flag']?.length ?? 1));
      sa.flag.c.visible = (this.built && this.crumble <= sa.flagCrumbleMax) || this.collapseT >= 0;
    }
  }

  /** The sluice's water: light dashes running down the trough. */
  private drawWater(live: boolean): void {
    const w = this.art.idle.water;
    if (!w) return;
    const g = this.water;
    g.clear();
    const dx = w.x1 - w.x0;
    const dy = w.y1 - w.y0;
    g.moveTo(w.x0, w.y0).lineTo(w.x1, w.y1).stroke({ color: 0x7cc4e0, width: 2.4, alpha: 0.9 });
    if (!live) return;
    const n = 5;
    const t = (this.clockMs / 900) % 1;
    for (let k = 0; k < n; k++) {
      const u = (k / n + t) % 1;
      const x = w.x0 + dx * u;
      const y = w.y0 + dy * u;
      g.moveTo(x, y).lineTo(x + dx * 0.05, y + dy * 0.05).stroke({ color: 0xe8f8ff, width: 1.1, alpha: 0.85 });
    }
    // a glint of gold in the riffles
    const gu = (this.clockMs / 2300 + this.o.seed * 0.13) % 1;
    g.circle(w.x0 + dx * gu, w.y0 + dy * gu + 0.6, 0.9).fill({ color: GOLD, alpha: 0.9 });
  }

  destroy(): void {
    if (this.destroyed) return;
    this.destroyed = true;
    this.puffs.clear();
    this.bits.clear();
    this.root.destroy({ children: true });
    this.o.onDestroy?.();
  }
}
