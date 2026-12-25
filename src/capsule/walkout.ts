/**
 * Legendary walkout and the 2 s mini-walkout of a NEW Epic (DESIGN A10 steps 5 and 6), which the
 * NEW cards of the first onboarding capsule get as well (A8 "Spear Hunter NEW (short walkout)").
 * Turret cards are staged with `createTurret` (they drop in and fire); units with `createUnit`.
 *
 * Legendary reveal order: the screen dims to a spotlight over a stone plinth; a Legendary rarity flare;
 * a gold-rimmed silhouette grows from 20% to full size; a bass drop as the unit bursts into colour
 * and performs its signature move across its own age's scene (item 55 audit 2, art-11: the provider's
 * `sceneLease` loads the scene during the beats before the drop; a painted strip in the age's colours
 * stands in when it is not there in time); its victory pose; last the age glyph and name banner with
 * "LEGENDARY", confetti, and "NEW!" or the copies bar. Beats come from the plan.
 *
 * The light is the spotlight's and the flare's (queue item 55, T-R5): no rays behind the hero, no glow
 * sphere and no lightning; the unit, its rarity colour on the floor and the shockwave carry the moment.
 */
import { BlurFilter, ColorMatrixFilter, Container, FillGradient, Graphics, Sprite, type Text } from 'pixi.js';
import type { AgeId, ArtProvider, BackdropView, I18n, RoleGroup, TeamPreset, UnitView } from '@/contracts';
import type { CosmeticRng } from '@/core';
import { clamp01, easeInCubic, easeInOutCubic, easeOutBack, easeOutCubic, easeOutElastic, hump, lerp, span } from './ease';
import { CLASS_KEY, classBadge } from './classBadge';
import { glowSprite, label, type Particles } from './fx';
import { AGE_COLORS, RARITY_COLORS, ROOM, shade } from './palette';
import { MINI_BEATS, type MiniWalkoutStep, type WalkoutBeats, type WalkoutStep } from './plan';
import type { RevealCard } from './summaryModel';
import { confettiTexture, coneTexture, dotTexture, glowTexture } from './textures';
import type { CapsuleCatalog, CardInfo, CardProgress } from './types';

export interface WalkoutDeps {
  art: ArtProvider;
  i18n: I18n;
  catalog: CapsuleCatalog;
  particles: Particles;
  rng: CosmeticRng;
  teamPreset: TeamPreset;
  reduceMotion: boolean;
  progress: CardProgress | null;
  /** Screen-level punch: the bass drop (flash, slow motion), a pop, or the name slamming down. */
  impact(kind: 'drop' | 'pop' | 'slam'): void;
}

const FLOOR_Y = 520;
const UNIT_H = 300;

/**
 * The provider's duck-typed scene lease (visuals' `sceneLease`, art-11): the walkout's age scene and its ground
 * load during the beats before the drop. Absent on a provider without pre-rendered scenes.
 */
type SceneLeasingArt = ArtProvider & { sceneLease?(o: { age: AgeId }): { ready: Promise<boolean>; release(): void } };

/** A backdrop view that takes the camera's range and the motion settings (the battle's, duck-typed). */
type StageView = BackdropView & { setView?(left: number, width: number, above: number): void; setMotion?(o: { reduce: boolean; lite: boolean }): void };

/**
 * How the walkout frames its age scene: px per lu (the whole scene height from sky to the lane, as the Customize
 * diorama shows it, and no finer than the strips are drawn), centred on the lane's middle, the lane's ground line
 * on the walkout floor.
 */
const STAGE_PX_PER_LU = 1.18;
const STAGE_CENTRE_LU = 600;

function flatFilter(color: number): ColorMatrixFilter {
  const f = new ColorMatrixFilter();
  const r = ((color >> 16) & 0xff) / 255;
  const g = ((color >> 8) & 0xff) / 255;
  const b = (color & 0xff) / 255;
  f.matrix = [0, 0, 0, 0, r, 0, 0, 0, 0, g, 0, 0, 0, 0, b, 0, 0, 0, 1, 0];
  return f;
}

/**
 * A small age glyph in a medallion (A10 step 6 "age glyph"): gold for a Legendary walkout, or the
 * given rim and face (the Aeon halo uses white-gold filigree on midnight).
 */
export function ageGlyph(age: AgeId | null, size = 60, medallion?: { rim: number; face: number }): Container {
  const root = new Container();
  const c = age ? AGE_COLORS[age] : { accent: ROOM.brass, light: ROOM.parchment, sky: 0x444444, ground: 0x333333 };
  const r = size / 2;
  const g = new Graphics();
  const rim = medallion?.rim ?? shade(RARITY_COLORS.legendary, -0.1);
  g.circle(0, 0, r).fill(rim).stroke({ width: 4, color: shade(rim, -0.6) });
  g.circle(0, 0, r - 7).fill(medallion ? medallion.face : shade(c.sky, -0.25));
  const k = r / 30;
  const ink = c.light;
  switch (age) {
    case 'stone':
      g.poly([-12 * k, 12 * k, 0, -16 * k, 12 * k, 12 * k, 0, 6 * k]).fill(ink);
      break;
    case 'medieval':
      g.poly([-13 * k, -13 * k, 13 * k, -13 * k, 13 * k, 2 * k, 0, 16 * k, -13 * k, 2 * k]).fill(ink);
      g.rect(-2 * k, -10 * k, 4 * k, 20 * k).fill(shade(c.sky, -0.25));
      break;
    case 'gunpowder':
      g.circle(-2 * k, 3 * k, 11 * k).fill(ink);
      g.moveTo(5 * k, -6 * k).lineTo(11 * k, -14 * k).stroke({ width: 3 * k, color: ink });
      g.circle(12 * k, -15 * k, 3 * k).fill(c.accent);
      break;
    case 'modern':
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        g.rect(Math.cos(a) * 12 * k - 3 * k, Math.sin(a) * 12 * k - 3 * k, 6 * k, 6 * k).fill(ink);
      }
      g.circle(0, 0, 10 * k).fill(ink);
      g.circle(0, 0, 4 * k).fill(shade(c.sky, -0.25));
      break;
    case 'future':
      g.circle(0, 0, 4 * k).fill(ink);
      g.ellipse(0, 0, 15 * k, 6 * k).stroke({ width: 2.5 * k, color: ink });
      g.ellipse(0, 0, 6 * k, 15 * k).stroke({ width: 2.5 * k, color: c.accent });
      break;
    case 'bronze':
      // A crested helmet.
      g.moveTo(-11 * k, 12 * k).lineTo(-11 * k, -2 * k).quadraticCurveTo(-11 * k, -13 * k, 0, -13 * k).quadraticCurveTo(11 * k, -13 * k, 11 * k, -2 * k).lineTo(11 * k, 12 * k).lineTo(4 * k, 12 * k).lineTo(4 * k, 2 * k).lineTo(-4 * k, 2 * k).lineTo(-4 * k, 12 * k).closePath().fill(ink);
      g.moveTo(-9 * k, -15 * k).quadraticCurveTo(0, -24 * k, 9 * k, -15 * k).stroke({ width: 3 * k, color: c.accent });
      break;
    case 'industrial':
      // A gear.
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        g.circle(Math.cos(a) * 12 * k, Math.sin(a) * 12 * k, 3.4 * k).fill(ink);
      }
      g.circle(0, 0, 11 * k).fill(ink);
      g.circle(0, 0, 4.5 * k).fill(c.accent);
      break;
    case 'cosmic':
      // A ringed planet and a star.
      g.circle(0, 2 * k, 8 * k).fill(ink);
      g.ellipse(0, 2 * k, 16 * k, 4.5 * k).stroke({ width: 2.2 * k, color: c.accent });
      g.circle(10 * k, -12 * k, 2.4 * k).fill(ink);
      break;
    default:
      g.circle(0, 0, 8 * k).fill(ink);
  }
  root.addChild(g);
  return root;
}

/** The plinth's stone: a weathered grey with warm light from above. */
const STONE = { top: 0xa89f8f, worn: 0x9a917f, side: 0x6e665a, edge: 0x4b453c, light: 0xd9d0bd, crack: 0x5b544a, ink: 0x2a2620 } as const;

/**
 * The stone plinth the hero rises on (art-11, in place of the spinning floor rings): a low round drum seen from
 * above, its worn top inlaid with a ring of the rarity colour that breathes while the hero stands on it.
 */
class Plinth {
  readonly root = new Container();
  private readonly body = new Container();
  private readonly inlay = new Graphics();
  private t = 0;
  constructor(color: number, rx: number) {
    const ry = rx * 0.24;
    const h = rx * 0.15;
    const g = new Graphics();
    // the drum's front face: down its left side, along the front of its foot, up its right side
    const front: number[] = [-rx, 0, -rx, h];
    for (let i = 1; i < 24; i++) {
      const a = Math.PI - (i / 24) * Math.PI;
      front.push(Math.cos(a) * rx, h + Math.sin(a) * ry);
    }
    front.push(rx, h, rx, 0);
    // contact shadow on the floor
    g.ellipse(0, h + 3, rx * 1.1, ry * 1.12).fill({ color: 0x000000, alpha: 0.38 });
    // the drum, lit in the middle and falling off to its sides
    g.poly(front).fill(
      new FillGradient({
        type: 'linear',
        start: { x: 0, y: 0.5 },
        end: { x: 1, y: 0.5 },
        colorStops: [
          { offset: 0, color: STONE.edge },
          { offset: 0.38, color: STONE.side },
          { offset: 0.55, color: shade(STONE.side, 0.12) },
          { offset: 1, color: STONE.edge },
        ],
      }),
    );
    // the joints between the drum's blocks, foreshortened toward its sides
    for (const a of [-0.78, -0.36, 0.06, 0.5, 0.86]) {
      const x = Math.sin(a * Math.PI * 0.5) * rx;
      const y = Math.cos(a * Math.PI * 0.5) * ry;
      g.moveTo(x, y).lineTo(x, y + h).stroke({ width: 2, color: STONE.crack, alpha: 0.8 });
    }
    // the top face, its worn middle and the lit rim
    g.ellipse(0, 0, rx, ry).fill(STONE.top);
    g.ellipse(0, ry * 0.08, rx * 0.74, ry * 0.7).fill(STONE.worn);
    g.ellipse(0, 0, rx, ry).stroke({ width: 3, color: STONE.light, alpha: 0.55 });
    // a few chips out of the front edge
    for (const [a, w] of [
      [0.55, 0.1],
      [1.85, 0.07],
      [2.45, 0.08],
    ] as const) {
      const p0 = [Math.cos(a) * rx, Math.sin(a) * ry];
      const p1 = [Math.cos(a + w) * rx, Math.sin(a + w) * ry];
      const m = [Math.cos(a + w / 2) * rx * 0.97, Math.sin(a + w / 2) * ry * 0.8 + h * 0.35];
      g.poly([p0[0]!, p0[1]!, m[0]!, m[1]!, p1[0]!, p1[1]!]).fill(STONE.crack);
    }
    // the outline of the whole stone (cel look)
    g.moveTo(front[0]!, front[1]!);
    for (let i = 2; i < front.length; i += 2) g.lineTo(front[i]!, front[i + 1]!);
    g.stroke({ width: 2.5, color: STONE.ink, alpha: 0.85 });
    g.ellipse(0, 0, rx, ry).stroke({ width: 2, color: STONE.ink, alpha: 0.5 });
    // the inlay sits on its own ellipse, flattened like the top
    this.inlay.ellipse(0, ry * 0.04, rx * 0.86, ry * 0.82).stroke({ width: 5, color });
    this.inlay.ellipse(0, ry * 0.04, rx * 0.86, ry * 0.82).stroke({ width: 1.5, color: shade(color, 0.5) });
    this.body.addChild(g, this.inlay);
    this.root.addChild(this.body);
  }
  /** `bounce`: 0..1 of the drop's thump (the stone squashes as the hero lands). */
  update(dtMs: number, bounce = 0): void {
    this.t += dtMs;
    this.inlay.alpha = 0.7 + 0.3 * Math.sin(this.t / 320);
    this.body.scale.set(1 + 0.04 * bounce, 1 - 0.1 * bounce);
  }
}

/** The clips a walkout asks for; turrets map them onto their own clip set. */
type WalkoutClip = 'idle' | 'spawn' | 'walk' | 'attack' | 'ability' | 'victory';

/** One drawn copy of the card: a `UnitView` or, for turret cards, a `TurretView` (DESIGN B5). */
interface Performer {
  readonly root: Container;
  play(clip: WalkoutClip, loop?: boolean): void;
  update(dtMs: number): void;
  destroy(): void;
}

const TURRET_CLIPS: Readonly<Record<WalkoutClip, 'build' | 'idle' | 'fire'>> = {
  idle: 'idle',
  spawn: 'build',
  walk: 'idle',
  attack: 'fire',
  ability: 'fire',
  victory: 'idle',
};

function performer(art: ArtProvider, info: CardInfo, skin: string | null, teamPreset: TeamPreset, fallbackGroup: RoleGroup): Performer {
  const o = { visualId: info.visualId, side: 0 as const, teamPreset, ...(skin ? { skin } : {}) };
  if (info.view === 'turret') {
    const t = art.createTurret(o);
    // Aim along the lane, the way it faces in battle.
    t.aimAt(400);
    t.play('idle');
    return { root: t.root, play: (clip) => t.play(TURRET_CLIPS[clip]), update: (dt) => t.update(dt), destroy: () => t.destroy() };
  }
  const u: UnitView = art.createUnit(o);
  u.setPose({ x: 0, y: 0, facing: 1, hpBp: 10000, shieldBp: 0, stunned: false, frozen: false, alpha: 1, levelTrim: 'none', roleGlyph: info.group ?? fallbackGroup });
  u.play('idle', { loop: true });
  return { root: u.root, play: (clip, loop = false) => u.play(clip, { loop }), update: (dt) => u.update(dt), destroy: () => u.destroy() };
}

/** Two copies of the card: the body (silhouette → colour) and a blurred rim glow behind it. */
class UnitPair {
  readonly root = new Container();
  readonly body: Performer;
  readonly rim: Performer;
  private readonly bodyFilter = flatFilter(0x0d0b16);
  private readonly rimFilter: ColorMatrixFilter;
  readonly baseScale: number;

  constructor(art: ArtProvider, info: CardInfo, skin: string | null, teamPreset: TeamPreset, rimColor: number, fallbackGroup: RoleGroup, heightK = 1) {
    this.rim = performer(art, info, skin, teamPreset, fallbackGroup);
    this.body = performer(art, info, skin, teamPreset, fallbackGroup);
    this.rimFilter = flatFilter(rimColor);
    this.rim.root.filters = [this.rimFilter, new BlurFilter({ strength: 9, quality: 3 })];
    this.rim.root.blendMode = 'add';
    this.body.root.filters = [this.bodyFilter];
    this.root.addChild(this.rim.root, this.body.root);
    const b = this.body.root.getLocalBounds();
    const h = Math.max(20, b.height || 40);
    this.baseScale = Math.max(0.5, Math.min(6, (UNIT_H * heightK) / h));
  }

  /** 1 = flat silhouette, 0 = full colour. */
  setSilhouette(k: number): void {
    const v = clamp01(k);
    this.bodyFilter.alpha = v;
    this.body.root.filters = v <= 0.001 ? [] : [this.bodyFilter];
  }

  setRim(alpha: number, scale: number): void {
    this.rim.root.alpha = alpha;
    this.rim.root.scale.set(scale);
    this.rim.root.visible = alpha > 0.01;
  }

  play(clip: WalkoutClip, loop = false): void {
    this.body.play(clip, loop);
    this.rim.play(clip, loop);
  }

  update(dtMs: number): void {
    this.body.update(dtMs);
    this.rim.update(dtMs);
  }

  destroy(): void {
    this.body.destroy();
    this.rim.destroy();
    this.root.destroy({ children: true });
  }
}

/** A lane strip in the unit's age colours, behind the signature move when its age scene is not in (or the card has no age). */
function laneBackdrop(age: AgeId | null): Container {
  const c = age ? AGE_COLORS[age] : { sky: 0x3a4252, ground: 0x262c38, accent: 0x8f98aa, light: 0xdde2ea };
  const root = new Container();
  const sky = new Graphics()
    .rect(-100, 150, 1480, 380)
    .fill(
      new FillGradient({
        type: 'linear',
        start: { x: 0, y: 0 },
        end: { x: 0, y: 1 },
        colorStops: [
          { offset: 0, color: `rgba(0,0,0,0)` },
          { offset: 0.3, color: shade(c.sky, -0.35) },
          { offset: 1, color: shade(c.sky, 0.05) },
        ],
      }),
    );
  const hills = new Graphics();
  hills.moveTo(-100, 470);
  for (let x = -100; x <= 1380; x += 80) hills.lineTo(x + 40, 420 + ((x * 37) % 60)).lineTo(x + 80, 455 + ((x * 13) % 30));
  hills.lineTo(1380, 530).lineTo(-100, 530).closePath().fill(shade(c.sky, -0.5));
  const ground = new Graphics()
    .rect(-100, FLOOR_Y, 1480, 90)
    .fill(
      new FillGradient({
        type: 'linear',
        start: { x: 0, y: 0 },
        end: { x: 0, y: 1 },
        colorStops: [
          { offset: 0, color: shade(c.ground, -0.15) },
          { offset: 1, color: 'rgba(0,0,0,0)' },
        ],
      }),
    );
  ground.rect(-100, FLOOR_Y - 3, 1480, 6).fill({ color: shade(c.ground, 0.25), alpha: 0.8 });
  root.addChild(sky, hills, ground);
  return root;
}

export class Walkout {
  readonly root = new Container();
  private readonly dim = new Graphics();
  private readonly cone: Sprite;
  private readonly floorGlow: Sprite;
  private readonly plinth: Plinth;
  private readonly lane: Container;
  /** The age scene the hero walks out onto (art-11), once its files are in; null shows the painted strip. */
  private stage: { root: Container; view: StageView } | null = null;
  private readonly sceneLease: { ready: Promise<boolean>; release(): void } | null;
  private destroyed = false;
  private readonly flare = new Container();
  private slammed = false;
  private readonly unitHolder = new Container();
  private readonly unit: UnitPair;
  private readonly shock = new Graphics();
  private readonly bannerTop: Text;
  private readonly bannerName = new Container();
  private readonly stampOrBar = new Container();
  private readonly beats: WalkoutBeats | null;
  private readonly mini: boolean;
  private readonly color: number;
  private dropped = false;
  private moved = { walk: false, attack: false, ability: false, pose: false, spawn: false };
  private confettiT = 0;
  private lastT = 0;

  constructor(
    readonly step: WalkoutStep | MiniWalkoutStep,
    private readonly d: WalkoutDeps,
  ) {
    const card: RevealCard = step.card;
    this.mini = step.kind === 'miniWalkout';
    this.beats = step.kind === 'walkout' ? step.beats : null;
    this.color = RARITY_COLORS[card.rarity];
    const info = d.catalog.card(card.card);

    this.dim.rect(-600, -600, 2480, 1920).fill(0x05040a);
    this.dim.alpha = 0;
    this.cone = new Sprite(coneTexture());
    this.cone.anchor.set(0.5, 0);
    this.cone.position.set(640, -40);
    this.cone.width = 620;
    this.cone.height = FLOOR_Y + 80;
    this.cone.tint = this.mini ? shade(this.color, 0.5) : 0xfff0c8;
    this.cone.blendMode = 'add';
    this.cone.alpha = 0;
    this.floorGlow = glowSprite(glowTexture(), this.color, 600, 0);
    this.floorGlow.position.set(640, FLOOR_Y);
    this.floorGlow.scale.y *= 0.28;
    // The plinth stands under the spotlight, wide enough that the hero rises on its left half and its signature move
    // (560 to 720) and victory pose end on its right half (review round 1: the pose ended half off its back rim)
    this.plinth = new Plinth(this.color, this.mini ? 110 : 175);
    this.plinth.root.position.set(640, this.mini ? 470 : FLOOR_Y);
    this.plinth.root.alpha = 0;
    this.lane = laneBackdrop(info.age);
    this.lane.alpha = 0;
    // The Legendary's own age scene loads during the beats before the drop (the mini-walkout keeps the spotlight)
    const age = info.age;
    this.sceneLease = !this.mini && age ? ((d.art as SceneLeasingArt).sceneLease?.({ age }) ?? null) : null;
    void this.sceneLease?.ready.then(
      (ok) => {
        if (ok && age && !this.destroyed && !this.dropped) this.buildStage(age);
      },
      () => {},
    );

    // The flare: a white-hot core in a glow of the rarity colour (no rays, no star).
    const flareGlow = glowSprite(glowTexture(), this.color, 640, 0.85);
    const flareCore = glowSprite(glowTexture(), 0xffffff, 300, 1);
    this.flare.addChild(flareGlow, flareCore);
    this.flare.position.set(640, 300);
    this.flare.alpha = 0;

    // The Legendary hero stands larger than a mini-walkout's Epic: it owns the screen.
    this.unit = new UnitPair(d.art, info, card.skin, d.teamPreset, this.color, this.mini ? 'epic' : 'legendary', this.mini ? 1 : 1.25);
    this.unitHolder.addChild(this.unit.root);
    this.unitHolder.position.set(this.mini ? 640 : 560, this.mini ? 470 : FLOOR_Y);
    this.unitHolder.scale.set(0);

    this.shock.blendMode = 'add';

    // The mini-walkout is a NEW Epic's, or a NEW card's in the first onboarding capsule (A8).
    const top = !this.mini ? d.i18n.t('capsule.legendary') : card.rarity === 'epic' ? d.i18n.t('capsule.newEpic') : d.i18n.t('capsule.newCard');
    this.bannerTop = label(top, this.mini ? 46 : 72, this.color, { outline: 8, letterSpacing: 6 });
    this.bannerTop.position.set(640, 112);
    this.bannerTop.alpha = 0;

    const name = label(d.i18n.t(info.nameKey), this.mini ? 30 : 40, 0xffffff, { outline: 7 });
    const glyph = ageGlyph(info.age, this.mini ? 46 : 62);
    glyph.position.set(-name.width / 2 - (this.mini ? 36 : 48), 0);
    this.bannerName.addChild(glyph, name);
    // The class badge and label under the name (owner feedback 2026-09-28).
    if (info.cls) {
      const r = this.mini ? 15 : 19;
      const cls = label(d.i18n.t(CLASS_KEY[info.cls]), this.mini ? 18 : 22, 0xffffff, { outline: 5, letterSpacing: 2 });
      const badge = classBadge(info.cls, r);
      const y = this.mini ? 38 : 48;
      badge.position.set(-cls.width / 2 - r - 4, y);
      cls.position.set(r / 2 - 2, y);
      this.bannerName.addChild(badge, cls);
    }
    this.bannerName.position.set(640, this.mini ? 590 : 612);
    this.bannerName.alpha = 0;

    this.buildStampOrBar(card);
    this.stampOrBar.alpha = 0;

    this.root.addChild(this.dim, this.lane, this.cone, this.floorGlow, this.plinth.root, this.flare, this.shock, this.unitHolder, this.bannerTop, this.bannerName, this.stampOrBar);
    if (this.mini) {
      this.unit.setSilhouette(0);
      this.unit.setRim(0, 1);
    } else {
      this.unit.setSilhouette(1);
    }
  }

  /**
   * The age scene behind the signature move (art-11): the provider's backdrop with both halves in the card's age,
   * framed on the lane's middle with the ground line on the floor, under a shade that keeps the spotlight's mood and
   * the banners readable. Built hidden once the scene is in; shown at the drop in place of the painted strip.
   */
  private buildStage(age: AgeId): void {
    let view: StageView;
    try {
      view = this.d.art.createBackdrop({ left: age, right: age, arena: 'none' }) as StageView;
    } catch {
      return;
    }
    const k = STAGE_PX_PER_LU;
    view.setSeam(STAGE_CENTRE_LU * 4);
    view.setView?.(STAGE_CENTRE_LU - 640 / k, 1280 / k, FLOOR_Y / k);
    view.setMotion?.({ reduce: this.d.reduceMotion, lite: false });
    view.root.position.set(640 - STAGE_CENTRE_LU * k, FLOOR_Y);
    view.root.scale.set(k);
    const shadeG = new Graphics();
    shadeG.rect(-600, -600, 2480, 1920).fill({ color: 0x05040a, alpha: 0.22 });
    shadeG.rect(-600, -600, 2480, 260).fill({ color: 0x05040a, alpha: 0.92 });
    shadeG.rect(-600, -340, 2480, 680).fill(
      new FillGradient({
        type: 'linear',
        start: { x: 0, y: 0 },
        end: { x: 0, y: 1 },
        colorStops: [
          { offset: 0, color: 'rgba(5,4,10,0.92)' },
          { offset: 0.6, color: 'rgba(5,4,10,0.5)' },
          { offset: 1, color: 'rgba(5,4,10,0)' },
        ],
      }),
    );
    shadeG.rect(-600, 760, 2480, 560).fill({ color: 0x05040a, alpha: 0.8 });
    shadeG.rect(-600, FLOOR_Y + 40, 2480, 760 - FLOOR_Y - 40).fill(
      new FillGradient({
        type: 'linear',
        start: { x: 0, y: 0 },
        end: { x: 0, y: 1 },
        colorStops: [
          { offset: 0, color: 'rgba(5,4,10,0)' },
          { offset: 1, color: 'rgba(5,4,10,0.8)' },
        ],
      }),
    );
    const root = new Container();
    root.addChild(view.root, shadeG);
    root.alpha = 0;
    this.root.addChildAt(root, this.root.getChildIndex(this.lane));
    this.stage = { root, view };
  }

  private buildStampOrBar(card: RevealCard): void {
    const t = this.d.i18n.t.bind(this.d.i18n);
    if (card.isNew) {
      const g = new Graphics().roundRect(-64, -22, 128, 44, 10).fill(ROOM.newStamp).stroke({ width: 4, color: 0xffffff });
      const l = label(t('capsule.newBang'), 26, 0xffffff, { outline: 5, outlineColor: shade(ROOM.newStamp, -0.6) });
      this.stampOrBar.addChild(g, l);
      this.stampOrBar.rotation = -0.12;
    } else {
      const p = this.d.progress;
      const g = new Graphics().roundRect(-110, -14, 220, 28, 14).fill(0x14121f).stroke({ width: 3, color: ROOM.brassDark });
      let text: string;
      if (p && p.need !== null) {
        const ratio = clamp01(p.after / Math.max(1, p.need));
        g.roundRect(-106, -10, Math.max(12, 212 * ratio), 20, 10).fill(p.after >= p.need ? ROOM.ready : ROOM.amber);
        text = p.after >= p.need ? t('capsule.upgradeReady') : t('capsule.copiesOf', { have: p.after, need: p.need });
      } else if (card.dust > 0) {
        g.roundRect(-106, -10, 212, 20, 10).fill(0x9b7bff);
        text = t('capsule.dustPlus', { n: card.dust });
      } else {
        g.roundRect(-106, -10, 212, 20, 10).fill(ROOM.amber);
        text = t('capsule.copiesPlus', { n: card.copies });
      }
      const l = label(text, 16, 0xffffff, { outline: 4 });
      this.stampOrBar.addChild(g, l);
    }
    this.stampOrBar.position.set(640, this.mini ? 644 : 668);
  }

  /** Advances to step time `t` (ms). */
  update(t: number, dtMs: number): void {
    const thump = this.beats && this.dropped && !this.d.reduceMotion ? Math.max(0, 1 - (t - this.beats.drop) / 260) : 0;
    this.plinth.update(dtMs, thump * Math.abs(Math.cos((t - (this.beats?.drop ?? 0)) / 45)));
    this.stage?.view.update(dtMs);
    // The floor light follows the unit across the lane.
    this.floorGlow.x = this.unitHolder.x;
    this.unit.update(dtMs);
    if (this.mini) this.updateMini(t);
    else if (this.beats) this.updateLegendary(this.beats, t, dtMs);
    this.lastT = t;
  }

  private updateLegendary(b: WalkoutBeats, t: number, dtMs: number): void {
    const end = this.step.durationMs;
    const outro = span(t, end - 260, end);
    const dim = span(t, b.dim[0], b.dim[1]);
    this.dim.alpha = 0.9 * easeOutCubic(dim) * (1 - outro);
    this.cone.alpha = (0.55 + 0.1 * Math.sin(t / 120)) * easeOutCubic(dim) * (1 - outro);
    this.floorGlow.alpha = 0.7 * dim * (1 - outro);
    this.plinth.root.alpha = easeOutCubic(dim) * (1 - outro);
    this.plinth.root.scale.set(lerp(0.85, 1, easeOutBack(dim, 1.4)));

    // Flare.
    const f = span(t, b.flare[0], b.flare[1]);
    this.flare.alpha = hump(f) * (1 - outro);
    this.flare.scale.set(lerp(0.2, 1.3, easeOutCubic(f)));

    // Silhouette grows 20% → 100% with a slow anticipation, a hover bob and a gold rim.
    const g = span(t, b.grow[0], b.grow[1]);
    const growScale = lerp(0.2, 1, easeInOutCubic(g));
    const bob = this.dropped ? 0 : Math.sin(t / 180) * 6 * g;
    if (t >= b.grow[0]) {
      this.unitHolder.scale.set(this.unit.baseScale * (this.dropped ? 1 : growScale));
      this.unitHolder.y = FLOOR_Y + bob - (this.dropped ? 0 : 40 * (1 - g));
    }
    this.unit.setRim(this.dropped ? Math.max(0, 1 - span(t, b.drop, b.drop + 500)) : span(t, b.grow[0], b.grow[0] + 300), 1.08 + 0.02 * Math.sin(t / 90));

    // The drop: flash, shockwave, colour.
    if (!this.dropped && t >= b.drop) {
      this.dropped = true;
      this.d.impact('drop');
      this.burst(this.unitHolder.x, FLOOR_Y - 120, 70, [this.color, 0xffffff, shade(this.color, 0.4)]);
      this.unit.play('spawn');
    }
    const col = span(t, b.drop, b.drop + 260);
    this.unit.setSilhouette(1 - col);
    // the age scene when it is in, else the painted strip (the drop's flash covers the switch)
    const laneIn = easeOutCubic(span(t, b.drop, b.drop + 400)) * (1 - outro);
    this.lane.alpha = this.stage ? 0 : laneIn;
    if (this.stage) this.stage.root.alpha = laneIn;
    const sw = span(t, b.drop, b.drop + 700);
    this.shock.clear();
    if (sw > 0 && sw < 1) {
      this.shock.ellipse(this.unitHolder.x, FLOOR_Y, 40 + 700 * easeOutCubic(sw), (40 + 700 * easeOutCubic(sw)) * 0.3).stroke({ width: 14 * (1 - sw), color: this.color, alpha: 1 - sw });
      this.shock.circle(this.unitHolder.x, FLOOR_Y - 140, 30 + 500 * easeOutCubic(sw)).stroke({ width: 8 * (1 - sw), color: 0xffffff, alpha: 0.7 * (1 - sw) });
    }

    // Signature move across the lane.
    const m = span(t, b.move[0], b.move[1]);
    if (m > 0 && !this.moved.walk) {
      this.moved.walk = true;
      this.unit.play('walk', true);
    }
    if (m > 0) this.unitHolder.x = lerp(560, 720, easeInOutCubic(span(m, 0, 0.45)));
    if (m >= 0.45 && !this.moved.attack) {
      this.moved.attack = true;
      this.unit.play('attack');
      this.dust(this.unitHolder.x + 120, FLOOR_Y, 18);
    }
    if (m >= 0.72 && !this.moved.ability) {
      this.moved.ability = true;
      this.unit.play('ability');
      this.d.impact('pop');
      this.dust(this.unitHolder.x + 60, FLOOR_Y, 26);
    }
    if (t >= b.pose[0] && !this.moved.pose) {
      this.moved.pose = true;
      this.unit.play('victory');
    }

    // Banner.
    const bn = span(t, b.banner[0], b.banner[0] + 450);
    this.bannerTop.alpha = Math.min(1, bn * 2) * (1 - outro);
    this.bannerTop.scale.set(lerp(1.8, 1, easeOutBack(bn, 2)));
    // Letters close in as the banner lands (re-rasterised only when the spacing changes).
    const spacing = Math.round(lerp(40, 6, easeOutCubic(bn)) / 2) * 2;
    if (this.bannerTop.style.letterSpacing !== spacing) this.bannerTop.style.letterSpacing = spacing;
    // The name slams down from above, big, and lands with a shake and a puff of dust.
    const nm = span(t, b.banner[0] + 150, b.banner[0] + 330);
    this.bannerName.alpha = Math.min(1, nm * 3) * (1 - outro);
    this.bannerName.scale.set(lerp(2.6, 1, easeInCubic(nm)) * (nm >= 1 ? 1 + 0.12 * Math.exp(-(t - b.banner[0] - 330) / 70) * Math.cos((t - b.banner[0] - 330) / 30) : 1));
    this.bannerName.y = 612 - 40 * (1 - nm);
    if (nm >= 1 && !this.slammed) {
      this.slammed = true;
      this.d.impact('slam');
      this.dust(640 - 120, 640, 12);
      this.dust(640 + 120, 640, 12);
      this.burst(640, 612, 24, [this.color, 0xffffff]);
    }
    const sb = span(t, b.banner[0] + 300, b.banner[0] + 700);
    this.stampOrBar.alpha = sb * (1 - outro);
    this.stampOrBar.scale.set(easeOutElastic(sb));
    if (t >= b.banner[0] && outro < 1) this.confetti(dtMs);
  }

  private updateMini(t: number): void {
    const B = MINI_BEATS;
    const out = span(t, B.out[0], B.out[1]);
    const inn = span(t, 0, 200);
    this.dim.alpha = 0.82 * inn * (1 - out);
    this.cone.alpha = 0.45 * inn * (1 - out);
    this.floorGlow.alpha = 0.8 * inn * (1 - out);
    this.plinth.root.alpha = inn * (1 - out);
    this.plinth.root.scale.set(lerp(0.85, 1, easeOutBack(inn, 1.4)));
    const pop = span(t, B.pop[0], B.pop[1]);
    if (pop > 0 && !this.moved.spawn) {
      this.moved.spawn = true;
      this.unit.play('spawn');
      this.d.impact('pop');
      this.burst(640, 400, 36, [this.color, 0xffffff]);
    }
    this.unitHolder.scale.set(this.unit.baseScale * 0.72 * easeOutElastic(pop) * (1 - easeInCubic(out)));
    const act = span(t, B.act[0], B.act[1]);
    if (act > 0 && !this.moved.attack) {
      this.moved.attack = true;
      this.unit.play('attack');
    }
    if (t >= B.pose[0] && !this.moved.pose) {
      this.moved.pose = true;
      this.unit.play('victory');
    }
    const bn = span(t, 250, 650);
    this.bannerTop.alpha = bn * (1 - out);
    this.bannerTop.scale.set(lerp(1.6, 1, easeOutBack(bn, 2)));
    // The name drops in and lands with a small thump.
    const nm = span(t, 400, 560);
    this.bannerName.alpha = Math.min(1, nm * 3) * (1 - out);
    this.bannerName.scale.set(lerp(2, 1, easeInCubic(nm)) * (nm >= 1 ? 1 + 0.1 * Math.exp(-(t - 560) / 70) * Math.cos((t - 560) / 30) : 1));
    if (nm >= 1 && !this.slammed) {
      this.slammed = true;
      this.d.impact('pop');
      this.burst(640, this.bannerName.y, 16, [this.color, 0xffffff]);
    }
    this.stampOrBar.alpha = span(t, 550, 900) * (1 - out);
    this.stampOrBar.scale.set(easeOutElastic(span(t, 550, 1100)));
  }

  private burst(x: number, y: number, n: number, colors: number[]): void {
    const count = this.d.reduceMotion ? Math.ceil(n / 3) : n;
    for (let i = 0; i < count; i++) {
      const a = this.d.rng.next() * Math.PI * 2;
      const sp = 250 + this.d.rng.next() * 650;
      this.d.particles.spawn({
        tex: dotTexture(),
        x,
        y,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp - 120,
        life: 600 + this.d.rng.next() * 700,
        drag: 0.1,
        gravity: 350,
        scale: [0.8 + this.d.rng.next(), 0],
        alpha: [1, 0],
        tint: colors[i % colors.length] ?? 0xffffff,
        add: true,
      });
    }
  }

  private dust(x: number, y: number, n: number): void {
    const count = this.d.reduceMotion ? Math.ceil(n / 3) : n;
    for (let i = 0; i < count; i++) {
      this.d.particles.spawn({
        tex: dotTexture(),
        x: x + (this.d.rng.next() - 0.5) * 80,
        y: y - this.d.rng.next() * 20,
        vx: (this.d.rng.next() - 0.3) * 260,
        vy: -80 - this.d.rng.next() * 180,
        life: 500 + this.d.rng.next() * 400,
        drag: 0.15,
        gravity: 300,
        scale: [1.6 + this.d.rng.next(), 2.6],
        alpha: [0.55, 0],
        tint: ROOM.dust,
      });
    }
  }

  private confetti(dtMs: number): void {
    this.confettiT += dtMs;
    const every = this.d.reduceMotion ? 90 : 22;
    const colors = [RARITY_COLORS.legendary, 0xffffff, 0xff8a5c, 0x7dd3fc, shade(RARITY_COLORS.legendary, 0.4)];
    while (this.confettiT >= every) {
      this.confettiT -= every;
      const x = 80 + this.d.rng.next() * 1120;
      this.d.particles.spawn({
        tex: confettiTexture(),
        x,
        y: -20,
        vx: (this.d.rng.next() - 0.5) * 120,
        vy: 160 + this.d.rng.next() * 160,
        life: 2600,
        drag: 0.6,
        gravity: 60,
        scale: [1 + this.d.rng.next() * 0.8, 1],
        alpha: [1, 0.8],
        rot: this.d.rng.next() * 6,
        vr: (this.d.rng.next() - 0.5) * 10,
        tint: colors[Math.floor(this.d.rng.next() * colors.length)] ?? 0xffffff,
        flutter: true,
      });
    }
  }

  destroy(): void {
    this.destroyed = true;
    this.unit.destroy();
    // the backdrop view first: it lets go of its own layers (the shared scene textures stay cached)
    if (this.stage) {
      this.stage.root.removeChild(this.stage.view.root);
      this.stage.view.destroy();
      this.stage = null;
    }
    this.sceneLease?.release();
    this.root.destroy({ children: true });
  }
}
