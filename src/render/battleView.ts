/**
 * The battle view (DESIGN B6, A2.1, A11, A12): renders a running sim with an injected `ArtProvider`
 * and `AudioService`.
 *
 * - Layers, interpolation between ticks, the scrolling camera (A17.4: drag, swipe, wheel, keys, edge
 *   scroll, auto-follow of the fronts with priority moments) and depth rows.
 * - The minimap and off-screen badge snapshot for the HUD (A17.5), culling outside the view and the
 *   backdrop's parallax (A17.7).
 * - The event mapper turns each tick's `SimEvent`s into clips, feel (hitstop with the global cap,
 *   shake, flash), particles, numbers, sounds and music.
 * - Health bars with ghost segments, power telegraphs and drag targeting, mount markers and taps.
 * - Split-age backdrop seam and the evolve sequence (base morph, backdrop wipe, pillar, cheer).
 * - Graphics presets with the Auto fallback.
 *
 * It only reads sim state and events; the sim owns all timing (B5). The session calls
 * `onEvents(events)` after every `sim.step` and `render(alpha, frameMs)` once per frame, and pauses its
 * accumulator while `simFrozen` is true (global freezes, A12).
 */
import type {
  AgeId,
  ArtProvider,
  AudioService,
  BackdropView,
  BaseDressingView,
  BaseView,
  CardId,
  EffectView,
  MatchConfig,
  PowerDef,
  PowerReach,
  PowerSlot,
  Pt,
  Side,
  SimEvent,
  SimState,
  SkinId,
  TurretView,
  UnitDef,
  UnitPose,
  UnitState,
  UnitView,
  VisualId,
} from '@/contracts';
import { mulberry32, xmur3, type CosmeticRng } from '@/core';
import { reachAreaMax, type PowerReachRules } from '@/core/powerReach';
import { ColorMatrixFilter, Container, Graphics, Sprite, Texture } from 'pixi.js';
import { aimedPath, attackAt, firesVisual, leanFor, lineDeg, lineDegXY, pickAimVariant, shotKindOf, type ShotKind, type ShotPath } from './aim';
import { aimWantDeg } from './aim';
import { CAMERA, Camera, type CameraHold } from './camera';
import { bodySizeOf, LEAP_DEFAULTS, leapLift, SIZE_CODE, type BodySize, type HitTier } from './combatFeel';
import { CouncilMarksSync } from './councilMarks';
import { CONTACT_DEFAULTS, springOffset, stage, type OffsetState, type Reach, type StageBody, type StageUnit } from './contact';
import { DAMAGE_TUNING_DEFAULTS, DamageFeel, type DamageStepInfo, type DamageTuning, type DamageView } from './damageFeel';
import { depthZ } from './depth';
import { CROWD_FRAME_CAP, crowdTargets, stepSpread, type CrowdUnit } from './crowdSpread';
import { EventMapper, crumbleStage, decodeTurretSource, stingerLine, type UnitInfo } from './eventMapper';
import { newGait, stepGait, tickVelocity, walkDurationForSpeed, type GaitState } from './gait';
import { FeelDirector } from './feel/director';
import { SlowMotion } from './feel/hitstop';
import { FloatingNumbers, warmNumberFont, type LabelFactory } from './feel/numbers';
import { ParticlePool, type ParticleHandle } from './feel/particlePool';
import { clashRules, cloneFeelConfig, combatTuning, defaultFeelConfig, signatureTuning, type RenderFeelConfig } from './feelConfig';
import { BAR_HEIGHT_PX, HealthBars, barWidthLu, newBar, stepBar, type BarDraw, type BarState } from './healthbars';
import { HOLD_FLAG_FOOT_Y, HOLD_FLAG_TOP_Y, HoldFlagMarker } from './holdFlag';
import { LeadMarks, type LeadDraw } from './leadMark';
import { pickTroop, type PickBody } from './leadPick';
import { ageOrder, canEvolve, xpThreshold } from './hudModel';
import { heldVisuals, keptAges, nearEvolve, RECENT_FIELD_TICKS, type ArtHoldLike } from './matchArt';
import { BattleInput, edgeSpeed } from './input';
import { createLayers, type BattleLayers } from './layers';
import { LANE_LU, MILLI_LU, WORLD_LEFT_LU, WORLD_RIGHT_LU, baseCenterX, facingOf, gateX, pToX, xToP, type HudInsets } from './layout';
import { MOUNT_TAP_LU, MOUNT_TAP_PX, MountMarkers, hitTestMount, mountTapKind, textLabelFactory } from './mounts';
import { EDGE_STICK_LU, previewBand, previewFront, previewTargets, powerTakesAim, powerZoneWidth, reachRulesLu, resolveAim, type PreviewTargets, type PreviewUnit } from './powerPreview';
import { ZoneOverlay, clampPowerP, ghostStyle, powerZoneLu, type GhostTarget } from './powerTargeting';
import { AutoPresetMonitor, PRESETS, particleCap, presetDpr, type GraphicsPreset } from './presets';
import { SEAM_START_LU, cameraFronts, followFocus, frontLines, frontMidpoint, framingCenter, spectatorFocus, stepSeam } from './seam';
import { teamColor } from './teamColors';
import {
  DEFAULT_VIEW_SETTINGS,
  type Anchor,
  type CameraCommand,
  type EdgeBadge,
  type MinimapSnapshot,
  type MinimapUnit,
  type MinimapZone,
  type PowerPreviewOpts as HudPowerPreviewOpts,
  type ViewAction,
  type ViewEvent,
  type ViewEventListener,
  type ViewSettings,
} from './types';
import { FORT_ROW_LU, FORT_Z, fortCrumble, fortPoseOf, FortUnitView, scaffoldMsFor, TrapViews } from './fortViews';
import { FORT_SOUNDS } from './fortFeel';
import { SignatureOverlay, type SignatureHost, type SigUnit } from './signatureFeel';
import { StakesOverlay, type StakesHudSnapshot } from './stakesView';

/** DROP2-TELLS round 2: the Focus pip's lift over the weapon tip (lu, up), and its least gap under an HP bar (lu). */
const FOCUS_PIP_LIFT_LU = -13;
const FOCUS_PIP_BAR_GAP_LU = 8;

/** How near my Hold flag a formation's glyph steps the flag's pill back (lu; drop2fix-hud-tells 3). */
const HOLD_FLAG_COVER_LU = 40;

export interface BattleViewOptions {
  /** The running sim (or anything with read-only state and config, such as a replay). */
  sim: { readonly state: Readonly<SimState>; readonly config: Readonly<MatchConfig> };
  art: ArtProvider;
  audio: AudioService;
  /** The side whose HUD, colours and "own" feel apply. Default 0 (the player). */
  mySide?: Side;
  settings?: Partial<ViewSettings>;
  feel?: RenderFeelConfig;
  /** Mobile devices get the lower particle cap and Lite under Auto. */
  isMobile?: boolean;
  /** Arena id for the ground layer (A14.1 `ground.<arena>`). */
  arena?: string;
  /** Cosmetic RNG seed (defaults to the match seed). */
  seed?: number;
  /** Text factory for numbers and labels (tests pass a plain one). */
  labelFactory?: LabelFactory;
  /**
   * Called when the Auto preset drops to Lite (the host lowers the resolution), with the view's frame time until then
   * (capped frames, `AutoPresetMonitor.elapsedMs`).
   */
  onPresetChange?: (preset: GraphicsPreset, afterMs: number) => void;
  /**
   * The preset Graphics Auto starts at (default High): the app passes Lite once Auto has dropped in an earlier battle
   * on this page (`AutoVerdict`, RUNTIME job 4), so a Restart or the next match does not spend its first seconds at
   * High again. An explicit Graphics setting ignores it.
   */
  autoStart?: GraphicsPreset;
  /** The next-mount tag ("New slot · 150"); render has no i18n, so the app passes the text. */
  mountLabel?: (cost: number) => string;
  /** Replays: auto-follow the midpoint of both fronts with no bias toward `mySide` (A17.4). */
  spectator?: boolean;
  /**
   * The host scales its match clock by `simTimeScale` (queue item 38 A8: offline sessions and replays), so the view
   * may slow the whole match for a beat (a Legendary's fall). Without it, or in a live match, nothing is slowed.
   */
  timeScaleHost?: boolean;
  /** Queue item 58 change 2, show the stakes (behind its switch, off by default): the lane bands and the Siege call. */
  stakes?: boolean;
}

type LoopClip = 'walk' | 'idle';

interface UnitEntry {
  id: number;
  side: Side;
  card: CardId;
  def: UnitDef | undefined;
  view: UnitView;
  air: boolean;
  sizeLu: number;
  level: number;
  /** Interpolated world x (lu). */
  x: number;
  /** Current depth y (lu), easing toward the row. */
  y: number;
  bar: BarState;
  shieldBp: number;
  stunned: boolean;
  frozen: boolean;
  /** Walk/idle from the measured sim velocity, with hysteresis (ANIM_SPEC R1). */
  gait: GaitState;
  /** Ground speed of the card (card speed x march speed), lu/s: scales the walk thresholds. */
  refSpeed: number;
  /** The walk length last requested from a view without `setGait` (ms), 0 when none. */
  walkMs: number;
  dying: boolean;
  dieLeftMs: number;
  jitterLeftMs: number;
  jitterPx: number;
  loopClip: LoopClip | null;
  oneShotLeftMs: number;
  aura: EffectView | null;
  pose: UnitPose;
  /** A1 contact staging: the eased offset (contact stand-off and same-side spread, world lu) and its velocity. */
  stage: OffsetState;
  /** What is drawn: the interpolated sim x plus every presentation offset (A1, A2 knockback, A4 slide). */
  drawX: number;
  /** In melee contact this frame (an attacker with a stand-off, or its victim): drawn in front of idle units. */
  engaged: boolean;
  /** Item 57 C6: the contact state last sent to the view (`setEngaged`). */
  engagedSent: boolean;
  /** Item 57 R1: the drawn offset that keeps it off a same-side unit at its x (lu, eased; `crowdSpread.ts`). */
  spread: number;
  crowded: boolean;
  /** Item 57 R5: its speed across the depth rows (lu/s), so a row change eases in and out instead of gliding at a constant pace. */
  rowV: number;
  /** Item 57 R5: the row change under way (lu, from and to), for the little step a standing unit takes across it. */
  rowFrom: number;
  rowTo: number;
  /**
   * How its staging offset eases (review A, S1): `engaged` into a stand-off, `approach` while it walks up to a foe (fast,
   * the target is already smooth), `release` once a stand-off ended (held while the unit stands, then at most its own
   * walking speed), `free` otherwise (the same-side spread).
   */
  stageMode: 'free' | 'approach' | 'engaged' | 'release';
  /** Attack 0 is melee (staged); the reach of the attack playing or the main one, null while unknown. */
  melee: boolean;
  reach: Reach | null;
  /** The body's idle extents (lu), null when unknown, undefined before the first ask. */
  body: StageBody | null | undefined;
  /** Frames to wait before asking a view without data again (a sheet still loading). */
  reachRetry: number;
  /** The last offset and lunge compensation sent to a view with the A1 hooks. */
  offSent: number;
  compSent: number;
  /** The tick its last melee swing landed or will land (the sim clears it after the blow): mirror exchanges (A1). */
  impactTick: number;
  /** A2: a sim knockback drawn over `ms` (the jump `dx` lu, the tick it happened, game ms since). */
  /** A2: a knockback's jump being drawn; `toX`: where the sim put the unit (lu), for a body that dies in that tick. */
  kb: { tick: number; dx: number; t: number; ms: number; toX: number } | null;
  /**
   * A4: the slide of a falling body along the killing blow (lu, signed world x) and its time; it also settles `dy` lu
   * back in depth from the row `y0` it fell in (review A, N7: the winner walking on passes in front of the body).
   */
  slide: { t: number; ms: number; lu: number; y0: number; dy: number; fall?: true } | null;
  /** Item 57 C11: a dead flyer has hit the ground (its wreck sorts among the ground units from then on). */
  crashed?: true;
  /** A4: the view runs the death itself (`dieWith`: fall, landing, lying, fade); the entry ends when it is finished. */
  dieWith: boolean;
  /** A1: its staging input, updated in place every frame. */
  su?: StageUnit;
  /** Walls, towers and camps (A16.14.8): the fort view and the tick the view first saw it (scaffold start). */
  fort?: FortUnitView;
  fortStart?: number;
  fortStage?: number;
  /** Was the fort complete last frame (a completion sets the crumble stage silently)? */
  fortDone?: boolean;
  /** The decay clock the view last saw, the decay shown then, and the decay carried over a Siege switch. */
  fortDecayFrom?: number;
  fortDecayShown?: number;
  fortDecayCarry?: number;
  /**
   * Queue item 44: a ranged attack 0 aiming at its target, from the start of its first wind-up for as long as the unit
   * keeps attacking that target (the view leans toward it as drawn, every frame, and holds the lean through the shots
   * and the gaps between them); null when not aiming.
   */
  aim?: { targetId: number; kind: ShotKind; maxLean: number } | null;
  /** Queue item 40: the world direction of the last blow (a step's pieces fly along it) and its emitters' spawn debt. */
  hitDir?: 1 | -1;
  dmgAcc?: number[];
  /** Item 38 B0: the view's `contactRevision` the reach and body were read at (they are read again when it changes). */
  contactRev?: number;
  /** Items 51/52: a raider's duck-and-weave past a shooter this frame (a depth offset in lu and a crouch 0..1), view only. */
  weave?: { dy: number; duck: number } | null;
}

interface TurretEntry {
  side: Side;
  mount: number;
  card: CardId;
  view: TurretView;
  selling: boolean;
  outdated: boolean;
  /** Fell with its base's collapse and broke on landing. */
  wrecked?: boolean;
  /** Queue item 44: the live muzzle's height over the mount (lu, y down), read at each shot (no allocation per frame). */
  muzzleDy?: number;
  /** Queue item 44: the target of the last shot (a new one's first shot turns the barrel at once where the view can). */
  lastTarget?: number;
}

interface BaseEntry {
  side: Side;
  view: BaseView;
  age: AgeId;
  crumble: 0 | 1 | 2 | 3;
  treasury: number;
  glow: boolean;
  flashLeftMs: number;
  mountsLocal: Pt[];
  /** Base flag, national flag, decorations and skin (A18.9.4), when the side has a look. */
  dressing?: BaseDressingView;
  /** The destroyed collapse: game ms since it started and its beats (A12). */
  collapse?: { t: number; beats: CollapseBeats; fired: Set<string> };
  /**
   * The base waits unseen for its opening age's sheet (`openingBases`, W4 review): `view` is an empty placeholder
   * (`pendingBaseView`), no stand-in is made, and `swapBase` makes the base once the sheet is in or the battle runs.
   */
  pending?: true;
  /** Real ms left of the fade-in of a base made in place of a pending one (`swapBase`). */
  fadeInLeftMs?: number;
}

/**
 * The view of a base still waiting for its opening sheet (`BattleView.openingBases`, W4 review): an empty container in
 * the base's place in the structures layer, so the base made from the sheet takes its slot. It draws nothing and has
 * no mounts yet (a fresh battle has no turret to seat, and the battle's clock waits for the sheet).
 */
function pendingBaseView(): BaseView {
  const root = new Container();
  const none = (): void => undefined;
  return {
    root,
    mountPoints: () => [],
    setCrumble: none,
    setTreasury: none,
    morphTo: none,
    lastStandGlow: none,
    hit: none,
    collapse: none,
    update: none,
    destroy: () => root.destroy({ children: true }),
  };
}

/** The beats of a destroyed base's collapse (game ms from its start) and its sound material. */
interface CollapseBeats {
  breakMs: number;
  landMs: number;
  material: string;
}

/** Duck-typed collapse hooks of the world base views (WP4 atlas views; the art contract stays unchanged). */
interface CollapseBaseView {
  collapseWith(o: { seed: number }): { breakMs: number; landMs: number; material: string };
  mountPose(i: number): { x: number; y: number; rotation: number; landed: boolean } | null;
}

/** Duck-typed by the base dressing: its props topple and its flag snaps on the collapse's break. */
interface CollapseDressing {
  collapseAt(breakMs: number): void;
}

/**
 * The seed of a destroyed base's collapse, from match data only (the match seed, the losing side and
 * the end tick), so a replay of the match collapses exactly the same way.
 */
export function collapseSeed(matchSeed: number | string, side: Side, tick: number): number {
  return xmur3(`collapse|${matchSeed}|${side}|${tick}`)();
}

/** How tall a base stands (lu, flags aside) when its view knows it (the atlas base's `topLu`, duck-typed), else null. */
function baseTopLu(view: BaseView): number | null {
  return (view as BaseView & { topLu?(): number | null }).topLu?.() ?? null;
}

/**
 * A side's base skin per age as art skin ids (save v14, PLAN 2c), the map `ArtProvider.createBase`
 * takes: the base's troop-system skin (`skins['base.<age>']`, Crystal Spire on the Future base) or else
 * the side's cosmetic base skin of that age (`look.baseSkins[age]`, `baseSkin.<id>` → `<id>`). Meta keeps
 * one per age; the troop skin wins if a side ever carries both.
 */
export function baseSkinsOf(side: Pick<MatchConfig['sides'][number], 'skins' | 'look'>): Partial<Record<AgeId, string>> {
  const out: Partial<Record<AgeId, string>> = {};
  for (const [age, key] of Object.entries(side.look?.baseSkins ?? {}) as [AgeId, string | undefined][]) {
    if (key?.startsWith('baseSkin.')) out[age] = key.slice('baseSkin.'.length);
  }
  for (const [target, skin] of Object.entries(side.skins)) {
    if (target.startsWith('base.') && skin) out[target.slice('base.'.length) as AgeId] = skin;
  }
  return out;
}

interface ProjectileEntry {
  key: string;
  view: EffectView;
  /**
   * A8: the shot homes to its target as drawn: `t` of `ms` flown, the target and where it was drawn at the shot
   * (its drawn x and row), and the correction last added to the view's root.
   */
  home?: { t: number; ms: number; target: number; x0: number; y0: number; ax: number; ay: number };
}

/** A particle that moves with a unit (status effects, buffs) and ends when the unit dies. */
interface Follower {
  h: ParticleHandle;
  id: number;
  part: 'feet' | 'hit' | 'head';
  dx: number;
  dy: number;
}

/** One-shot clip lengths used to know when to go back to walk/idle (ms of game time). */
const ONE_SHOT_MS = { spawn: 260, hit: 160, ability: 650, stun: 900, victory: 900, attackRecover: 220 } as const;
const AIR_TAGS = 'air';
/** Health bars in a crowd: above this many units only the front ones and recently hit ones show. */
const BAR_CROWD_UNITS = 10;
const BAR_FRONT_UNITS = 3;
/** Display objects further than this outside the view are not drawn (A17.7 culling). */
const CULL_LU = 150;
/** How long a battle's start waits for its opening ages' damage bundles (ms); a slower one applies when it lands. */
const DAMAGE_BUNDLE_WAIT_MS = 2000;
/**
 * A destroyed base's camera frame (lu above the ground): the tallest base. The towers fall sideways
 * toward the lane, so after the break the action only gets lower. Desktop pushes in about 1.25x; a
 * phone's shorter band eases back toward `COLLAPSE_MIN_ZOOM`.
 */
const COLLAPSE_FRAME_LU = 320;
/** The camera never pulls back further than this to frame a collapse. */
const COLLAPSE_MIN_ZOOM = 0.86;

/** How long a fort's collapse and rubble stay after it falls (A16.14.8). */
const FORT_RUBBLE_MS = 2600;
/** At most this many minimap dots (the B16 on-screen cap). */
const MINIMAP_MAX_UNITS = 80;
/** Turret cover on the minimap: the turret range cap (A17.3). */
const TURRET_COVER_LU = 480;
/** Priority moments (A17.4): your power zone at most 3.5 s; your Last Stand pans to your gate 1.5 s. */
const POWER_MOMENT_MAX_MS = 3500;
/** Tap-to-aim brings the ghost's centre at least this far inside the view (lu). */
const AIM_REVEAL_MARGIN_LU = 120;
/** A power drag's edge scroll stops once the view shows this far past the reach band's magnetic edge. */
const DRAG_SCROLL_MARGIN_LU = 60;
const LAST_STAND_MOMENT_MS = 1500;
/** Off-screen badges (A17.5). */
const BADGE_BASE_HIT_MS = 2000;
const BADGE_BASE_LINGER_MS = 3000;
const BADGE_LEGENDARY_MS = 4000;
const ALERT_BASE_GAP_MS = 10_000;
/** How often (real ms) the held unit sheets are re-checked against the units on the field (G7, `matchArt.ts`). */
const HOLD_SYNC_MS = 1000;
/** A base made again from its sheet (`swapBase`) shows under the stand-in, which fades out this long (real ms). */
export const BASE_SWAP_FADE_MS = 400;
/**
 * How long (real ms from the battle screen on screen) a base waits unseen for its opening sheet (`openingBases`, W4
 * review S1-a). A sheet in by then fades in on an empty slot; one still on the network leaves the base to its
 * stand-in, as live drew it, and the sheet's base cross-fades over it when it lands. A slow link never shows an empty
 * base slot (with the HUD fully up it read as broken) for longer than this. Counted from the battle screen on screen
 * (W4 review S2-1): not from the view's making (a battle's set-up holds a slow phone's page for most of a second after
 * it), nor from its first frame, which a slow phone puts on screen about half a second later, under the still-painted
 * screen before (`OPENING_SCREEN_FRAMES`).
 */
export const OPENING_BASE_WAIT_MS = 1500;
/**
 * The view's frame that counts as the battle screen on screen (W4 review S2-1): its first frame is drawn while the
 * page still paints the screen before over it (the battle screen's own first paint, the HUD's, is that frame's), and
 * reaches the screen with that frame's end; the second frame can only begin after it. The bound starts there.
 */
export const OPENING_SCREEN_FRAMES = 2;
/**
 * The app's countdown ("3-2-1 Fight!") starts once the view has drawn this many frames (`shown`; review job 5 S2 a). A
 * new view's first frame is its set-up frame: it pays for the view's first draw and holds the screen before meanwhile
 * (1.7-2.0 s after VS on a CPU-4x software-GL phone profile, 0.2-0.5 s on a Restart), and the frame after it is still
 * heavier than the rest. A countdown started with the route showed its "3" for 0.22-0.30 s instead of its 0.7 s.
 */
export const SHOWN_AFTER_FRAMES = 2;
/**
 * After the bound, a base whose sheet's bytes are all in (decoding, parsing, or its base being made on a busy device)
 * waits this much longer (real ms) before its stand-in shows (W4 review S2-1): the stand-in is for a slow link, not for
 * a busy main thread. A sheet still on the network at the bound shows its stand-in then.
 */
export const OPENING_BASE_BUILD_WAIT_MS = 1000;
/**
 * Big sheet uploads wait from an Ascension's start until this long (real ms) after its age-up (review S1: no
 * upload of 16 MB or more within 3 s of an evolve; your camera push holds 1.4 s past the age-up). Counted from
 * the age-up itself: on a slow device the sim runs behind real time and the Ascension lasts longer.
 */
export const EVOLVE_QUIET_AFTER_MS = 3500;
const BADGES_PER_EDGE = 3;

/** A power zone the view tracks for the camera, the minimap and the badges (game ms). */
interface ZoneTrack {
  id: string;
  side: Side;
  x: number;
  width: number;
  telegraphMs: number;
  totalMs: number;
  ageMs: number;
  power: CardId;
}

/** Legendary aura radius (lu): about half the figure's height, from its head anchor. */
function auraRadius(view: UnitView): number {
  const h = Math.abs(view.anchors.head.y - view.anchors.feet.y);
  return Math.max(24, Math.round(h * 0.55));
}

/** P3: how far a view lifts its over-head stack to clear its level crest (duck-typed; 0 for views without marks). */
function overheadLift(view: UnitView): number {
  const v = (view as UnitView & { overheadLiftLu?: number }).overheadLiftLu;
  return typeof v === 'number' && Number.isFinite(v) ? v : 0;
}

function levelTrim(level: number): UnitPose['levelTrim'] {
  if (level >= 10) return 'gold';
  if (level >= 7) return 'silver';
  if (level >= 4) return 'bronze';
  return 'none';
}

export class BattleView {
  readonly root: Container;
  readonly camera: Camera;
  readonly layers: BattleLayers;
  readonly director: FeelDirector;
  readonly mySide: Side;
  /** Spectator follow (replays, A17.4): the midpoint of both fronts, unframed. */
  private readonly spectator: boolean;
  private readonly sim: BattleViewOptions['sim'];
  private readonly config: Readonly<MatchConfig>;
  private readonly art: ArtProvider;
  /** The HUD's per-match opponent mute (A18.9.4). */
  private matchMute = false;
  private readonly rng: CosmeticRng;
  private readonly mapper: EventMapper;
  private readonly units = new Map<number, UnitEntry>();
  private readonly turrets = new Map<string, TurretEntry>();
  private leavingTurrets: { view: TurretView; leftMs: number }[] = [];
  /** Stand-in turrets a view made from the sheet replaced (`swapTurret`), fading out over it (real ms left). */
  private fadingTurrets: { view: TurretView; leftMs: number }[] = [];
  private readonly projectiles = new Map<number, ProjectileEntry>();
  private readonly projectilePool = new Map<string, EffectView[]>();
  private readonly bases: [BaseEntry, BaseEntry];
  private readonly backdrop: BackdropView;
  private readonly particles: ParticlePool;
  private readonly numbers: FloatingNumbers;
  private readonly bars = new HealthBars();
  private readonly shadows = new Graphics();
  private readonly zones = new ZoneOverlay();
  private readonly markers: MountMarkers;
  /** Traps on the lane (A16.14.3; not units). */
  private readonly trapViews: TrapViews;
  /** War Council III marks (queue item 12 prototype, `councilMarks.ts`); inert on live content. */
  private readonly councilMarks: CouncilMarksSync;
  /** Your Hold flag on the lane (A18.4.2) and the p a flag drag previews (null when not dragging). */
  private readonly holdFlag = new HoldFlagMarker();
  /** Lead a troop (queue item 28 prototype): the plume, the ring, the strike glow and burst; idle without a lead. */
  private readonly leadMarks = new LeadMarks();
  private flagGhostP: number | null = null;
  private readonly screenFx: EffectView[] = [];
  private readonly listeners = new Set<ViewEventListener>();
  private readonly ages: AgeId[];
  /** Ages this view asked the art provider to load (`preloadAhead`). */
  private readonly preloadedAges = new Set<AgeId>();
  /**
   * The unit sheets this match draws (G7, Safari memory; `matchArt.ts`): the provider's duck-typed hold,
   * null for providers without one (they load by age). `holdKey` is the held set last sent, `holdNear`
   * each side's near-evolve flag at that time, `holdReady` the load of that set.
   */
  private readonly hold: ArtHoldLike | null;
  private holdKey = '';
  private holdNear: [boolean, boolean] = [false, false];
  private holdReady: Promise<void> | null = null;
  private holdSettled = true;
  private holdSyncAt = 0;
  /** When each side's card last stood on the lane (sim tick), for the hold's ranks (`RECENT_FIELD_TICKS`). */
  private readonly fieldSeen = new Map<string, { side: Side; card: CardId; tick: number }>();
  /**
   * The opening bases' sheets still loading (review S2: a battle opening in a later age on a fresh page drew
   * code bases for the whole battle): the battle's clock waits for them (`artReady`), and each base is made
   * from its sheet once it is in (`swapBase`): one waiting unseen fades in (`openingBases`), a stand-in fades out
   * over it (`leavingBases`).
   */
  private baseWaits: Promise<void>[] = [];
  /**
   * The opening bases' unseen wait while a base is pending (W4 review S1-a, S2-1): `screen` until the battle screen is
   * on screen (`OPENING_SCREEN_FRAMES` drawn: `openingFrames`), then `bound` (`OPENING_BASE_WAIT_MS` from `openingAt`,
   * the page's clock then), then `build` (`OPENING_BASE_BUILD_WAIT_MS` more) while a sheet whose bytes are in is made;
   * null when no base waits or the wait is over. The view's frames run it (`openingFrame`), not a timer: on a busy phone
   * a timer's task ran late behind the opening's loads and its stand-in waited for the next frame besides (0.3 s), where
   * a frame makes the stand-in and draws it at once.
   */
  private openingPhase: 'screen' | 'bound' | 'build' | null = null;
  private openingFrames = 0;
  private openingAt = 0;
  /**
   * The frames this view has begun to draw (catch-up steps not counted), up to the one after `SHOWN_AFTER_FRAMES`; and
   * the wait for them that `shown` handed out, resolved when that frame begins (or the view goes).
   */
  private framesBegun = 0;
  private shownWait: { promise: Promise<void>; resolve: () => void } | null = null;
  /** Item 40: the opening ages' damage bundles while they load (bounded), and every age asked for (W0 review S2). */
  private damageWait: Promise<void> | null = null;
  private readonly damageAsked = new Set<AgeId>();
  private leavingBases: { view: BaseView; dressing?: BaseDressingView; leftMs: number }[] = [];
  private gone = false;
  /** Each side's next age whose scene the backdrop was asked to load (`<side>.<age>`, `prefetchNextScenes`). */
  private readonly scenesAsked = new Set<string>();
  /** Created on the first base flash (a filter needs a GPU context). */
  private baseFlashFilter: ColorMatrixFilter | null | undefined;
  /**
   * Draws the base-flash filter once in the first frames (an invisible speck), so its shader compiles
   * at the start instead of on the first base hit or, worse, on the frame a base breaks.
   */
  private filterWarmup: { s: Sprite; frames: number } | null = null;
  /**
   * The first-contact warm-up (W0, item 38 Phase A's open hot spot): one-time set-ups that used to land on the battle's
   * first hit and first kill, done one step per frame from a few frames after the battle starts (`stepWarmup`).
   * `frame` counts the battle's frames, `step` the next step; null once done (once per view; the font once per page).
   */
  private warmup: { frame: number; step: number; fx: EffectView[] } | null = { frame: 0, step: 0, fx: [] };
  /** The warm-up's invisible health bar is drawn this frame (`drawBars`). */
  private barWarm = false;
  private readonly labelFactory: LabelFactory | undefined;
  /** Queue item 40: damage steps' bursts and sounds, and the emitters of damaged units (`damageFeel.ts`). */
  private readonly damage: DamageFeel;
  private damageTuning: DamageTuning = DAMAGE_TUNING_DEFAULTS;
  private readonly onPresetChange: ((p: GraphicsPreset, afterMs: number) => void) | undefined;
  private feel: RenderFeelConfig;
  private settings: ViewSettings;
  private readonly isMobile: boolean;
  private autoPreset: AutoPresetMonitor;
  private readonly autoStart: GraphicsPreset | undefined;
  private seam = SEAM_START_LU;
  private speed = 1;
  private paused = false;
  private ended = false;
  /** True once the battle has run (the first unpause); the title backdrop shows no mount markers. */
  private started = false;
  private input: BattleInput | null = null;
  private inputEl: HTMLElement | null = null;
  private hudAnchors: { gold: Pt | null; xp: Pt | null } = { gold: null, xp: null };
  /** A1: the depth rows of the last staged frame (rows are sticky) and the sim units by id this frame. */
  private stageRows = new Map<number, number>();
  private readonly rowScratch: OffsetState = { x: 0, v: 0 };
  private readonly crowdList: CrowdUnit[] = [];
  /** The staging's input, rebuilt in place every frame. */
  private readonly stageBuf: StageUnit[] = [];
  private readonly simById = new Map<number, Readonly<UnitState>>();
  /**
   * A8: slow motion of the whole match (a Legendary's fall), game time and the host's match clock together; only
   * with a `timeScaleHost` and never in a live match (`live`: the opponent is shown as an online player).
   */
  private readonly simSlow = new SlowMotion();
  private readonly timeScaleHost: boolean;
  private readonly live: boolean;
  private readonly audio: AudioService;
  /** The battle ambience level last sent (A7, `setBattleAmbience`) and when (real ms). */
  private ambienceSent = 0;
  private ambienceAt = -Infinity;
  private frameGameDt = 0;
  private followers: Follower[] = [];
  /** Your Evolve was available after the last step (the chime plays on the rising edge, A13). */
  private evolveReady: boolean;
  /** Power zones in flight (telegraph plus effect), for follow moments, the minimap and badges. */
  private zoneTracks: ZoneTrack[] = [];
  /** A priority moment the camera frames while following (A17.4), in game ms left. */
  private moment: { x: number; leftMs: number } | null = null;
  /** Real-time clock for badge and minimap timings (ms). */
  private nowMs = 0;
  private baseHitAt: [number | null, number | null] = [null, null];
  private evolveFlashAt: [number | null, number | null] = [null, null];
  private lastAlertAt = -Infinity;
  private legendaryBadges: { id: string; x: number; unitId: number; side: Side; card: CardId; ageMs: number }[] = [];
  /** Your power drag: the pointer (client px) and the previewed p, kept current while edge-scrolling. */
  private powerDrag: { clientX: number; clientY: number; p: number | null; valid: boolean; raw: boolean } | null = null;
  /** Items 51/52: the persistent signature tells (trails, sight lines, pips, formation bands and glyphs, poses). */
  private readonly sigOverlay: SignatureOverlay;
  private readonly stakesLayer: StakesOverlay | null;
  /** The interpolation alpha of the frame being drawn (the sight line's progress reads it). */
  private frameAlpha = 0;

  constructor(o: BattleViewOptions) {
    this.sim = o.sim;
    this.config = o.sim.config;
    this.art = o.art;
    this.mySide = o.mySide ?? 0;
    this.spectator = o.spectator === true;
    this.timeScaleHost = o.timeScaleHost === true;
    // a live match (queue item 34: the opponent shown as an online player, `live/match.ts`): nothing may slow its clock
    this.live = !this.spectator && !!this.config.sides[this.mySide === 0 ? 1 : 0]?.online;
    this.audio = o.audio;
    this.feel = o.feel ?? cloneFeelConfig(defaultFeelConfig);
    this.settings = { ...DEFAULT_VIEW_SETTINGS, ...o.settings };
    this.isMobile = o.isMobile ?? false;
    this.onPresetChange = o.onPresetChange;
    this.rng = mulberry32((o.seed ?? this.config.seed) ^ 0x5eed);
    this.ages = ageOrder(this.config);
    this.layers = createLayers();
    this.root = this.layers.root;
    this.camera = new Camera(this.feel.tuning.maxZoom);
    this.director = new FeelDirector(this.feel, o.audio, this.config.seed);
    this.layers.flash.addChild(this.director.flash.root);
    this.mapper = new EventMapper({ content: this.config.content, feel: this.feel, mySide: this.mySide, rng: this.rng });
    this.hold = (o.art as ArtProvider & { holdArt?: () => ArtHoldLike }).holdArt?.() ?? null;
    this.autoStart = o.autoStart;
    this.autoPreset = new AutoPresetMonitor(this.settings.graphics, this.isMobile, { start: this.autoStart });
    this.particles = new ParticlePool(o.art, this.layers.vfx, 0, this.rng, { layer: this.layers.ground, ids: GROUND_FX });
    this.numbers = new FloatingNumbers(this.layers.text, this.feel.tuning, this.rng, o.labelFactory);
    this.labelFactory = o.labelFactory;
    this.damageTuning = { ...DAMAGE_TUNING_DEFAULTS, ...(this.feel.tuning.damage ?? {}) };
    this.damage = new DamageFeel({
      particles: this.particles,
      rule: (key, t, out) => this.mapper.rule(key, t, out),
      exec: (a) => this.exec(a),
      nearView: (x) => this.nearView(x),
      viewMid: () => (this.viewL + this.viewR) / 2,
      lite: () => this.preset === 'lite',
      reduce: () => this.settings.reduceMotion,
      mobile: () => this.isMobile,
      tuning: () => this.damageTuning,
      teamOf: (side) => teamColor(this.settings.teamPreset, side),
    });
    this.markers = new MountMarkers(o.labelFactory ?? textLabelFactory, o.mountLabel);
    this.sigOverlay = new SignatureOverlay(this.signatureHost(), this.mapper.sig, signatureTuning(this.feel));
    this.stakesLayer = o.stakes ? new StakesOverlay({ art: o.art, ground: this.layers.ground, over: this.layers.bars, mySide: this.mySide, reduce: () => this.settings.reduceMotion, lite: () => this.preset === 'lite', team: () => this.settings.teamPreset }) : null;

    const st = this.sim.state;
    // A match starts (review 2, Safari memory): the art the menus left decoded that this match does not
    // open with goes first (Customize's scenes and models of every age); duck-typed, providers without it
    // keep everything
    const begin = (o.art as ArtProvider & { beginMatch?: (b: { sides: { age: AgeId; scene: string | null; skin: string | null }[]; arena: string }) => void }).beginMatch;
    begin?.call(o.art, {
      arena: o.arena ?? 'tar_pits',
      sides: ([0, 1] as const).map((side) => {
        const age = this.ageOf(side);
        return { age, scene: this.config.sides[side].look?.scenes?.[age] ?? null, skin: baseSkinsOf(this.config.sides[side])[age] ?? null };
      }),
    });
    // A18.9.4: each half wears its side's backdrop skin (the Sky) and, from save v14, its scene per age
    // (bots keep the classic sky and scenes; the sim never sees them)
    this.backdrop = o.art.createBackdrop({
      left: this.ageOf(0),
      right: this.ageOf(1),
      arena: o.arena ?? 'tar_pits',
      skins: { left: this.config.sides[0].look?.backdrop ?? null, right: this.config.sides[1].look?.backdrop ?? null },
      scenes: { left: { ...(this.config.sides[0].look?.scenes ?? {}) }, right: { ...(this.config.sides[1].look?.scenes ?? {}) } },
    });
    this.backdrop.setSeam(this.seam);
    this.layers.backdrop.addChild(this.backdrop.root);
    this.layers.ground.addChild(this.shadows);
    this.bases = this.openingBases();
    this.layers.bars.addChild(this.bars.root);
    if (this.config.lead) {
      this.layers.ground.addChild(this.leadMarks.under);
      this.layers.bars.addChild(this.leadMarks.over);
    }
    this.layers.telegraphs.addChild(this.zones.root, this.markers.root);
    this.layers.ground.addChild(this.zones.groundRoot);
    this.layers.structures.addChildAt(this.holdFlag.root, 0);
    this.trapViews = new TrapViews(o.art, this.layers.ground, this.config.content, () => this.settings.teamPreset, (p, side) => (side === 0 ? p : LANE_LU * MILLI_LU - p));
    this.councilMarks = new CouncilMarksSync(o.art, this.config.content, () => this.settings.teamPreset, this.mySide);

    this.applySettings(this.settings);
    this.resize(1280, 720);
    this.camera.setHome(this.mySide);
    const warm = this.flashFilter();
    if (warm) {
      const s = new Sprite(Texture.WHITE);
      s.width = 4;
      s.height = 4;
      s.alpha = 0.004;
      s.filters = [warm];
      this.layers.flash.addChild(s);
      this.filterWarmup = { s, frames: 0 };
    }
    // A view created mid-match (replay seek) picks up what is already on the field.
    for (const u of st.units) this.ensureUnit(u);
    this.syncTurrets(0);
    this.evolveReady = canEvolve(st, this.config, this.mySide);
    this.syncHold(true);
    this.preloadAhead();
    // item 40 / item 38 B0: the opening ages' damage bundles and the damage kit's bake (one upload, none mid-battle; VS
    // has usually baked it); the art readiness waits for them briefly (W0 review S2)
    const kitArt = this.art as ArtProvider & { damageKitReady?: () => Promise<void> | null };
    const kit = typeof kitArt.damageKitReady === 'function' ? kitArt.damageKitReady() : null;
    const dmg = [...[0, 1].map((s) => this.askDamage(this.ages[st.sides[s]?.ageIndex ?? 0])), kit].filter((w): w is Promise<void> => w !== null);
    if (dmg.length > 0) {
      const wait: Promise<void> = Promise.race([Promise.all(dmg), new Promise<void>((r) => setTimeout(r, DAMAGE_BUNDLE_WAIT_MS))]).then(() => {
        if (this.damageWait === wait) this.damageWait = null;
      });
      this.damageWait = wait;
    }
  }

  /**
   * Item 40 / item 38 B0 (W0 review S2): asks the provider for an age's damage bundle (the spots, the tracked torso and
   * head) once per view; duck-typed. The opening ages are asked for here and waited for in `artReady`, the next age when
   * an evolve nears, a unit's own age when it is made (a spawn of another age); menus never ask.
   */
  private askDamage(age: AgeId | undefined): Promise<void> | null {
    if (!age || this.damageAsked.has(age)) return null;
    this.damageAsked.add(age);
    const art = this.art as ArtProvider & { damageBundleReady?: (age: AgeId) => Promise<void> | null; levelMarksReady?: (age: AgeId) => Promise<void> | null };
    const dmg = typeof art.damageBundleReady === 'function' ? art.damageBundleReady(age) : null;
    // P3: the age's level marks with it (null while the marks are off), so the opening's troops wear them from frame one
    const marks = typeof art.levelMarksReady === 'function' ? art.levelMarksReady(age) : null;
    return dmg && marks ? Promise.all([dmg, marks]).then(() => undefined) : (dmg ?? marks);
  }

  /**
   * Sends the held unit sheets to the provider when the set changed (G7): each side's current age, its
   * next age from 70% of the evolve bar, its queue and the units on the field (`matchArt.ts`). Cheap when
   * nothing changed; `force` builds the set even when no side's evolve flag moved.
   */
  private syncHold(force = false): void {
    const hold = this.hold;
    if (!hold) return;
    const near: [boolean, boolean] = [nearEvolve(this.sim.state, this.config, 0), nearEvolve(this.sim.state, this.config, 1)];
    if (!force && near[0] === this.holdNear[0] && near[1] === this.holdNear[1]) return;
    this.holdNear = near;
    const tick = this.sim.state.tick;
    for (const u of this.units.values()) this.fieldSeen.set(`${u.side}:${u.card}`, { side: u.side, card: u.card, tick });
    const recent: { side: Side; card: CardId }[] = [];
    for (const [k, v] of this.fieldSeen) {
      if (tick - v.tick > RECENT_FIELD_TICKS) this.fieldSeen.delete(k);
      else recent.push(v);
    }
    const want = heldVisuals(this.config, this.sim.state, this.ages, this.units.values(), recent);
    // a visual whose rank moved (queued, on the lane, gone) is sent again: the provider plans HD by rank; and one
    // whose side started or finished leaving its age (`noRaise`, `leaving`; a unit on the lane keeps its rank then)
    const key = [...want].map(([k, v]) => `${k}:${v.priority ?? ''}${v.noRaise ? 'r' : ''}${v.leaving ? 'l' : ''}`).sort().join('|');
    if (key === this.holdKey) return;
    this.holdKey = key;
    const ready = hold.set([...want.values()]);
    this.holdReady = ready;
    this.holdSettled = false;
    void ready.then(() => {
      if (this.holdReady === ready) this.holdSettled = true;
    });
  }

  /**
   * Resolves once the unit sheets the match holds and the opening bases' sheets have loaded (or failed); null
   * when they already have (G7, review S2). The app starts a battle's clock only then, so no unit appears
   * without its art and no base is drawn by its stand-in.
   */
  artReady(): Promise<void> | null {
    const units = this.holdSettled ? null : this.holdReady;
    // and the opening ages' damage bundles, at most `DAMAGE_BUNDLE_WAIT_MS` (item 40, W0 review S2)
    const waits = [units, this.damageWait, ...this.baseWaits].filter((w): w is Promise<void> => w !== null);
    if (waits.length === 0) return null;
    if (waits.length === 1) return waits[0] as Promise<void>;
    return Promise.all(waits).then(() => undefined);
  }

  /**
   * Resolves once the view has drawn its first `SHOWN_AFTER_FRAMES` frames, as the next one begins: the battle screen is
   * on screen, past the view's set-up frame (review job 5 S2 a); null once it has, or once the view is gone. The app starts
   * the countdown only then (`AppController.startBattle`), so its "3" shows for as long as "2" and "1". A live match's
   * catch-up step is no drawn frame.
   */
  shown(): Promise<void> | null {
    if (this.framesBegun > SHOWN_AFTER_FRAMES || this.gone) return null;
    if (!this.shownWait) {
      let resolve: () => void = () => undefined;
      const promise = new Promise<void>((r) => (resolve = r));
      this.shownWait = { promise, resolve };
    }
    return this.shownWait.promise;
  }

  /** A frame begins (`render`): the one after the first `SHOWN_AFTER_FRAMES` resolves `shown`. */
  private countShownFrame(): void {
    this.framesBegun += 1;
    if (this.framesBegun > SHOWN_AFTER_FRAMES) this.endShownWait();
  }

  private endShownWait(): void {
    this.shownWait?.resolve();
    this.shownWait = null;
  }

  /**
   * The opening bases (W4 review: a war opening in Medieval or later on a fresh page opened on four bases drawn by
   * their stand-ins, until their sheets loaded). Each side's base sheet is asked for before its base is made, as the
   * decks' unit sheets are (`syncHold`; VS asks for both earlier still, `prefetchMatch`, but Quick Battle, Play
   * again, Restart, Training and the onboarding matches open without VS); the provider's `beginMatch` has started
   * them already, ahead of the decks' sheets and the rest of the opening's art (W4 review S2-b). A sheet that is in
   * draws the base at once; one still loading is waited for unseen: the side's base is an empty placeholder
   * (`pendingBaseView`), so no stand-in is made, and once the sheet is in `swapBase` makes the base from it and fades
   * it in. The battle's clock waits for the sheets (`artReady`); a sheet that failed, one still on the network
   * `OPENING_BASE_WAIT_MS` after the battle screen is on screen (W4 review S1-a: a slow link left the slot empty through
   * the whole art wait and countdown, about 17 s), one whose bytes are in but whose base is still not made
   * `OPENING_BASE_BUILD_WAIT_MS` later (S2-1), or one still loading when the battle runs (the app's art wait gave up),
   * leaves the base to its stand-in until the sheet lands (`openingBound`, `syncBases`). Only at a fresh opening (tick 0,
   * no turret built): a view made mid-match (a replay seek) needs its base's mounts at once, so it draws the stand-in and
   * swaps it as before. Duck-typed: a provider without `baseSheetReady` (fakes) draws as before.
   */
  private openingBases(): [BaseEntry, BaseEntry] {
    const st = this.sim.state;
    const fresh = st.tick === 0 && st.sides.every((s) => s.turrets.every((t) => t === null));
    const open = (side: Side): BaseEntry => {
      const age = this.ageOf(side);
      const loading = this.baseSheetLoad(age);
      const entry = loading && fresh ? this.pendingBase(side) : this.createBase(side);
      if (loading) this.awaitBase(side, age, loading);
      return entry;
    };
    const bases: [BaseEntry, BaseEntry] = [open(0), open(1)];
    if (bases.some((b) => b.pending)) this.openingPhase = 'screen';
    return bases;
  }

  /**
   * A frame of the opening bases' unseen wait (W4 review S1-a, S2-1): the `OPENING_SCREEN_FRAMES`th drawn frame finds
   * the battle screen on screen and starts the bound (a live match's catch-up step is not a drawn frame); a frame past
   * the bound shows the stand-ins of the bases whose sheets are still on the network (`openingBound`), and one past the
   * build wait those of any base still not made (`showStandIns`). Over once no base waits.
   */
  private openingFrame(catchUp: boolean): void {
    if (!this.bases.some((b) => b.pending)) {
      this.openingPhase = null;
      return;
    }
    if (this.openingPhase === 'screen') {
      if (catchUp || ++this.openingFrames < OPENING_SCREEN_FRAMES) return;
      this.openingPhase = 'bound';
      this.openingAt = performance.now();
      return;
    }
    const waited = performance.now() - this.openingAt;
    if (this.openingPhase === 'bound' && waited >= OPENING_BASE_WAIT_MS) this.openingBound();
    if (this.openingPhase === 'build' && waited >= OPENING_BASE_WAIT_MS + OPENING_BASE_BUILD_WAIT_MS) this.showStandIns();
  }

  /**
   * The bound has passed (W4 review S1-a): a base whose sheet is still on the network is drawn by its stand-in now,
   * fading in on its slot, and its sheet's base cross-fades over it when it lands (`awaitBase`). One whose sheet's
   * bytes are all in (decoded, parsed or made on a busy device) waits up to `OPENING_BASE_BUILD_WAIT_MS` more (S2-1).
   */
  private openingBound(): void {
    let building = false;
    for (const side of [0, 1] as const) {
      const b = this.bases[side];
      if (!b.pending) continue;
      if (this.baseSheetArrived(b.age)) building = true;
      else this.swapBase(side, b.age);
    }
    this.openingPhase = building ? 'build' : null;
  }

  /** The opening bases' unseen wait is over: a base still pending is drawn by its stand-in now (`openingBound`). */
  private showStandIns(): void {
    this.openingPhase = null;
    for (const side of [0, 1] as const) if (this.bases[side].pending) this.swapBase(side, this.bases[side].age);
  }

  /** The provider's load of an age's base sheet: null when it is in, or the provider has none to wait for. */
  private baseSheetLoad(age: AgeId): Promise<void> | null {
    const art = this.art as ArtProvider & { baseSheetReady?: (age: AgeId) => Promise<void> | null };
    return typeof art.baseSheetReady === 'function' ? art.baseSheetReady(age) : null;
  }

  /**
   * Whether all of the bytes of an age's base sheet are in, only the work on this device left (W4 review S2-1); false
   * for a provider that cannot tell (duck-typed).
   */
  private baseSheetArrived(age: AgeId): boolean {
    const art = this.art as ArtProvider & { baseSheetArrived?: (age: AgeId) => boolean };
    return typeof art.baseSheetArrived === 'function' && art.baseSheetArrived(age);
  }

  /** A side's base while its opening sheet loads (`openingBases`): the placeholder in the base's place. */
  private pendingBase(side: Side): BaseEntry {
    const view = pendingBaseView();
    view.root.position.set(gateX(side), 0);
    this.layers.structures.addChild(view.root);
    const s = this.sim.state.sides[side];
    const glow = s.lastStand === 'armed' || s.lastStand === 'charging';
    return { side, view, age: this.ageOf(side), crumble: crumbleStage(s.baseHp, s.baseMaxHp), treasury: s.treasury, glow, flashLeftMs: 0, mountsLocal: [], pending: true };
  }

  /** The battle's clock waits for a side's base sheet (`artReady`); once it has loaded or failed the base is made again. */
  private awaitBase(side: Side, age: AgeId, loading: Promise<void>): void {
    const wait: Promise<void> = loading.then(() => {
      this.baseWaits = this.baseWaits.filter((w) => w !== wait);
      this.swapBase(side, age);
    });
    this.baseWaits.push(wait);
  }

  /**
   * Waits for the sheet of a side's base in its age now (the base is drawn by its stand-in, or still pending, in an
   * age it has left: `swapBase`); a sheet that is in makes it at once.
   */
  private watchBase(side: Side): void {
    const age = this.bases[side].age;
    const loading = this.baseSheetLoad(age);
    if (loading) this.awaitBase(side, age, loading);
    else this.swapBase(side, age);
  }

  /**
   * Makes a side's base again (its sheet has loaded or failed: `awaitBase`; or its opening wait is over, or the battle
   * runs, while it is still pending: `openingBound`, `showStandIns`, `syncBases`). A pending base gives way to the new
   * one, which fades in over `BASE_SWAP_FADE_MS`; a stand-in stays over the new view and fades out (both at once with
   * Reduce motion), and one still fading in hands its fade-in over to the new view. A base that morphed into another
   * age meanwhile waits for that age's sheet instead; a collapsing base keeps its view, as does an ended battle.
   */
  private swapBase(side: Side, age: AgeId): void {
    const old = this.bases[side];
    if (this.gone || this.ended || old.collapse) return;
    if (old.age !== age) {
      this.watchBase(side);
      return;
    }
    const fresh = this.createBase(side);
    const layer = this.layers.structures;
    const at = layer.getChildIndex(old.view.root);
    if (at >= 0) layer.setChildIndex(fresh.view.root, at);
    this.bases[side] = fresh;
    if (old.pending) {
      // nothing was drawn in its place yet
      old.view.destroy();
      if (!this.settings.reduceMotion) {
        fresh.fadeInLeftMs = BASE_SWAP_FADE_MS;
        fresh.view.root.alpha = 0;
      }
      return;
    }
    if (old.fadeInLeftMs) {
      // a stand-in still fading in on an empty slot (S1-a: its sheet landed just after the wait): the new base takes
      // the fade over where it is, so the slot neither flashes the half-faded stand-in nor pops the new base in
      this.replacedStandIn(old.view);
      fresh.fadeInLeftMs = old.fadeInLeftMs;
      fresh.view.root.alpha = old.view.root.alpha;
      old.dressing?.destroy();
      old.view.destroy();
      return;
    }
    this.replacedStandIn(old.view);
    if (this.settings.reduceMotion) {
      old.dressing?.destroy();
      old.view.destroy();
      return;
    }
    this.leavingBases.push({ view: old.view, ...(old.dressing ? { dressing: old.dressing } : {}), leftMs: BASE_SWAP_FADE_MS });
  }

  /**
   * A turret the provider drew by its stand-in because its world sheet was not in yet is made again from its sheet
   * once that has loaded, as the bases are (`watchBase`; review 2 S-c: a fast-forward, or a slow device, can build
   * a turret just after an evolve, before the age's turret sheets land, and it kept its stand-in for life). A sheet
   * that failed leaves the stand-in. Duck-typed: a provider without `turretSheetReady` (fakes) draws as before.
   */
  private watchTurret(e: TurretEntry, o: { visualId: VisualId; skin?: SkinId }): void {
    const art = this.art as ArtProvider & { turretSheetReady?: (o: { visualId: VisualId; skin?: SkinId }) => Promise<void> | null };
    if (typeof art.turretSheetReady !== 'function') return;
    const loading = art.turretSheetReady(o);
    if (!loading) return;
    void loading.then(() => {
      if (art.turretSheetReady?.(o) === null) this.swapTurret(e, o);
    });
  }

  /**
   * Makes a turret again from its sheet (`watchTurret`): the new view goes under the stand-in at the same mount,
   * pose and outdated mark, and the stand-in fades out over `BASE_SWAP_FADE_MS` (at once with Reduce motion). A
   * turret sold, wrecked or replaced meanwhile keeps its view, as does an ended battle.
   */
  private swapTurret(e: TurretEntry, o: { visualId: VisualId; skin?: SkinId }): void {
    if (this.gone || this.ended || e.selling || e.wrecked || this.turrets.get(`${e.side}:${e.mount}`) !== e) return;
    const old = e.view;
    const fresh = this.art.createTurret({ ...o, side: e.side, teamPreset: this.settings.teamPreset });
    fresh.root.position.copyFrom(old.root.position);
    fresh.root.rotation = old.root.rotation;
    fresh.root.scale.x = old.root.scale.x;
    const layer = this.layers.structures;
    const at = layer.children.indexOf(old.root);
    if (at >= 0) layer.addChildAt(fresh.root, at);
    else layer.addChild(fresh.root);
    withMotion(fresh, this.viewMotion());
    if (e.outdated) fresh.setOutdated(true);
    e.view = fresh;
    this.replacedStandIn(old);
    if (this.settings.reduceMotion) old.destroy();
    else this.fadingTurrets.push({ view: old, leftMs: BASE_SWAP_FADE_MS });
  }

  /** Tells the provider a stand-in now fades out over its sheet's view (its live stand-in count; duck-typed). */
  private replacedStandIn(view: TurretView | BaseView): void {
    (this.art as ArtProvider & { replacedStandIn?: (v: TurretView | BaseView) => void }).replacedStandIn?.(view);
  }

  /**
   * The bases (and stand-in turrets) a swap replaced fade out (real time) and go; a base made in place of a pending
   * one fades in.
   */
  private fadeLeavingBases(realDt: number, gameDt: number): void {
    for (const b of this.bases) {
      if (!b.fadeInLeftMs) continue;
      b.fadeInLeftMs = Math.max(0, b.fadeInLeftMs - realDt);
      b.view.root.alpha = 1 - b.fadeInLeftMs / BASE_SWAP_FADE_MS;
    }
    if (this.fadingTurrets.length > 0) {
      for (const l of this.fadingTurrets) {
        l.leftMs -= realDt;
        l.view.update(gameDt);
        l.view.root.alpha = Math.max(0, l.leftMs / BASE_SWAP_FADE_MS);
        if (l.leftMs <= 0) l.view.destroy();
      }
      this.fadingTurrets = this.fadingTurrets.filter((l) => l.leftMs > 0);
    }
    if (this.leavingBases.length === 0) return;
    for (const l of this.leavingBases) {
      l.leftMs -= realDt;
      l.view.update(gameDt);
      l.dressing?.update(gameDt);
      l.view.root.alpha = Math.max(0, l.leftMs / BASE_SWAP_FADE_MS);
      if (l.leftMs <= 0) {
        l.dressing?.destroy();
        l.view.destroy();
      }
    }
    this.leavingBases = this.leavingBases.filter((l) => l.leftMs > 0);
  }

  /**
   * Art per match (B16, perf audit 2026-10-01): each side's current age and the next one load while
   * the battle runs, instead of every age at boot. An age a match never reaches is never downloaded.
   */
  private preloadAhead(): void {
    const want: AgeId[] = [];
    for (const side of [0, 1] as const) {
      const i = this.sim.state.sides[side].ageIndex;
      for (const a of [this.ages[i], this.ages[i + 1]]) {
        if (a && !this.preloadedAges.has(a)) {
          this.preloadedAges.add(a);
          want.push(a);
        }
      }
    }
    if (want.length === 0) return;
    // of the turrets only the decks' (2026-10-18, iPhone memory); a provider without it loads every turret
    const match = (this.art as ArtProvider & { preloadMatch?: (o: { ages: AgeId[]; turrets: { visualId: VisualId; skin?: string | null }[] }) => Promise<void> }).preloadMatch;
    const p = match ? match.call(this.art, { ages: want, turrets: this.deckTurrets(want) }) : this.art.preload(want);
    void Promise.resolve(p).catch(() => undefined);
  }

  /** The turrets both sides' decks can build in these ages (visual and skin), for `preloadAhead`. */
  private deckTurrets(ages: readonly AgeId[]): { visualId: VisualId; skin?: string | null }[] {
    const out = new Map<string, { visualId: VisualId; skin?: string | null }>();
    for (const side of [0, 1] as const) {
      const cfg = this.config.sides[side];
      for (const age of ages) {
        for (const card of cfg.loadouts[age]?.turrets ?? []) {
          const visualId = card ? this.config.content.turrets[card]?.visualId : undefined;
          if (!card || !visualId) continue;
          const skin = cfg.skins[card] ?? null;
          out.set(`${visualId}@${skin ?? ''}`, skin ? { visualId, skin } : { visualId });
        }
      }
    }
    return [...out.values()];
  }

  /**
   * A side's backdrop scene for its next age starts loading once that side's evolve is near (70% of the
   * XP it needs) or its Ascension starts (`force`), so the strips are in before the evolve wipe (review 1:
   * they were requested only when the wipe began). The side's base skin model of that age (PLAN 2c) is
   * asked for at the same moment, so the evolve assembles the model itself rather than the standard base
   * with the model swapping in after. An age a match never nears is never downloaded (B16). Duck-typed: a
   * backdrop without `prefetchAge` loads at the wipe as before, a provider without `prefetchBaseSkins`
   * leaves the model to the base view's own request at the Ascension.
   */
  private prefetchNextScenes(force?: { side: Side; age: AgeId }): void {
    const bd = this.backdrop as BackdropView & { prefetchAge?: (side: Side, age: AgeId) => void };
    const art = this.art as ArtProvider & { prefetchBaseSkins?: (skins: Partial<Record<AgeId, string>>) => Promise<void> };
    if (typeof bd.prefetchAge !== 'function' && typeof art.prefetchBaseSkins !== 'function') return;
    const ask = (side: Side, age: AgeId): void => {
      const key = `${side}.${age}`;
      if (this.scenesAsked.has(key)) return;
      this.scenesAsked.add(key);
      bd.prefetchAge?.(side, age);
      void this.askDamage(age);
      const skin = baseSkinsOf(this.config.sides[side])[age];
      if (skin && art.prefetchBaseSkins) void art.prefetchBaseSkins({ [age]: skin }).catch(() => undefined);
    };
    if (force) ask(force.side, force.age);
    for (const side of [0, 1] as const) {
      const st = this.sim.state.sides[side];
      const next = this.ages[st.ageIndex + 1];
      if (!next || this.scenesAsked.has(`${side}.${next}`)) continue;
      const need = xpThreshold(this.config, st.ageIndex);
      if (need !== null && st.xp >= need * 700) ask(side, next);
    }
  }

  // ------------------------------------------------------------------------------------------
  // Public API
  // ------------------------------------------------------------------------------------------

  /** True while a global freeze runs: the session must not add time to its sim accumulator (A12). */
  get simFrozen(): boolean {
    return this.director.frozen && !this.ended;
  }

  /**
   * The match clock's speed factor right now (queue item 38 A8): below 1 for a short beat when a Legendary falls, in
   * a host that scales its clock by it (`timeScaleHost`: offline sessions and replays), else always 1. Never below 1
   * in a live match or with Reduce motion.
   */
  get simTimeScale(): number {
    return this.timeScaleHost && !this.live ? this.simSlow.timeScale : 1;
  }

  /** The preset in use right now (Auto may have dropped to Lite). */
  get preset(): GraphicsPreset {
    return this.autoPreset.preset;
  }

  /** Render resolution for the host: capped at 2, and 1 in Lite (B16). */
  resolution(devicePixelRatio: number): number {
    return presetDpr(this.preset, devicePixelRatio);
  }

  /** Screen size in CSS px. */
  resize(width: number, height: number): void {
    const wasHome = !this.started && this.camera.following;
    this.camera.resize(width, height);
    // Before the battle starts the opening view keeps your base at the screen edge.
    if (wasHome) this.camera.setHome(this.mySide);
    this.director.flash.resize(width, height);
    for (const fx of this.screenFx) this.playScreenFx(fx);
  }

  setSpeed(s: number): void {
    this.speed = s > 0 ? s : 1;
  }

  setPaused(p: boolean): void {
    this.paused = p;
    if (!p) this.started = true;
  }

  /** Mutes the opponent's emotes and quotes for this match (HUD wheel, A18.9.4), on top of Settings. */
  muteEmotes(on: boolean): void {
    this.matchMute = on;
  }

  /** True while the opponent's emotes are muted: the Settings switch or the per-match mute. */
  emotesMuted(): boolean {
    return this.settings.mutedEmotes || this.matchMute;
  }

  setSettings(s: Partial<ViewSettings>): void {
    const graphicsChanged = s.graphics !== undefined && s.graphics !== this.settings.graphics;
    this.settings = { ...this.settings, ...s };
    if (graphicsChanged) this.autoPreset = new AutoPresetMonitor(this.settings.graphics, this.isMobile, { start: this.autoStart });
    this.applySettings(this.settings);
  }

  get currentSettings(): Readonly<ViewSettings> {
    return this.settings;
  }

  /** Live feel tuning (dev feel page). */
  setFeel(feel: RenderFeelConfig): void {
    this.feel = feel;
    this.mapper.feel = feel;
    this.director.setFeel(feel);
    this.numbers.setTuning(feel.tuning);
    this.camera.setTuning(feel.tuning.maxZoom);
    this.damageTuning = { ...DAMAGE_TUNING_DEFAULTS, ...(feel.tuning.damage ?? {}) };
    this.sigOverlay.setTuning(signatureTuning(feel));
    this.applySettings(this.settings);
  }

  /** Subscribes to view events (mount taps, emotes, denied commands, evolves, match end). */
  on(listener: ViewEventListener): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  /** Where coins and XP sparkles fly to, in CSS px relative to the canvas (the HUD measures them). */
  setHudAnchors(a: { gold?: Pt | null; xp?: Pt | null }): void {
    if (a.gold !== undefined) this.hudAnchors.gold = a.gold;
    if (a.xp !== undefined) this.hudAnchors.xp = a.xp;
  }

  /**
   * The HUD chrome's insets in CSS px (docs/ui-plan.md 3.1 world framing): the camera fits the lane
   * between the top band (with the minimap) and the tray, so unit feet and HP pips never sit under it;
   * the backdrop's far and mid strips stay under the war bar's drawn bottom (`bar`).
   */
  setHudInsets(insets: HudInsets | null): void {
    const wasHome = !this.started && this.camera.following;
    this.camera.setInsets(insets);
    if (wasHome) this.camera.setHome(this.mySide);
  }

  /** Attaches canvas pointer input (mount taps, pinch zoom, double-tap reset). Returns a detach. */
  attachInput(el: HTMLElement): () => void {
    this.input?.destroy();
    this.inputEl = el;
    this.input = new BattleInput(el, {
      camera: this.camera,
      tap: (p, shift) => this.tap(p, shift),
      jump: (where) => this.cameraCommand({ t: where }),
      cameraEnabled: () => this.cameraActive(),
      arrowsTaken: () => this.ledId(this.mySide) !== null,
      edgeScrollEnabled: () => this.settings.edgeScroll && !this.camera.isHeld('popover') && !this.camera.isHeld('powerDrag'),
    });
    return () => {
      this.input?.destroy();
      this.input = null;
      this.inputEl = null;
    };
  }

  /** Handles a tap at a view-local point. Returns true when it hit one of your mounts. */
  tap(screen: Pt, shift: boolean): boolean {
    if (this.ended) return false;
    const pts = this.mountPoints(this.mySide);
    const at = this.camera.screenToWorld(screen.x, screen.y);
    const radius = Math.max(MOUNT_TAP_LU, MOUNT_TAP_PX / this.camera.scale);
    const idx = hitTestMount(pts, at, radius);
    if (idx === null) return this.leadTap(screen);
    const kind = mountTapKind(idx, this.sim.state.sides[this.mySide].mountsOwned);
    if (!kind) return false;
    this.emit({ t: 'mountTap', mount: idx, kind, screen: { ...screen }, shift });
    return true;
  }

  /** The troop a side leads now (sim state), or null. */
  private ledId(side: Side): number | null {
    const id = this.sim.state.sides[side].lead?.id ?? 0;
    return id > 0 ? id : null;
  }

  /**
   * Lead a troop (queue item 28 prototype, 6.10): a tap on the lane picks one of your ground troops as drawn (its body
   * grown by 12 px, else the nearest within 32 px in the unit band) and asks the HUD to lead it. Mounts keep priority.
   */
  private leadTap(screen: Pt): boolean {
    if (!this.config.lead || this.spectator) return false;
    const bodies: PickBody[] = [];
    for (const e of this.units.values()) {
      if (e.side !== this.mySide || e.dying || e.air || e.fort || !e.view.root.visible) continue;
      const feet = this.camera.worldToScreen(e.drawX, e.y);
      const head = this.camera.worldToScreen(e.drawX, e.y + e.view.anchors.head.y);
      const half = (e.sizeLu * 0.5 * this.camera.scale) || 10;
      bodies.push({ id: e.id, x: feet.x, y: feet.y, left: feet.x - half, right: feet.x + half, top: head.y, z: e.view.root.zIndex });
    }
    const id = pickTroop(screen, bodies, this.camera.worldToScreen(0, 0).y);
    if (id === null) return false;
    this.emit({ t: 'unitTap', id, screen: { ...screen } });
    return true;
  }

  /** Draws the lead's marks for both sides (queue item 28 prototype, 6.11). */
  private updateLeadMarks(realDt: number, scale: number): void {
    if (!this.config.lead) return;
    if (this.ended) {
      this.leadMarks.hide();
      return;
    }
    const draw = (side: Side): LeadDraw | null => {
      const id = this.ledId(side);
      const e = id === null ? undefined : this.units.get(id);
      if (!e || e.dying) return null;
      const an = e.view.anchors;
      const f = facingOf(e.side);
      const armed = this.sim.state.sides[side].lead?.armed === true;
      return {
        id: e.id,
        x: e.drawX,
        y: e.y,
        barY: e.y + an.head.y - 12,
        half: e.sizeLu * 0.62 + 6,
        armed,
        glow: { x: e.drawX + (an.hitCenter.x + Math.max(6, e.sizeLu * 0.35)) * f, y: e.y + an.hitCenter.y - 4 },
        dir: f,
      };
    };
    const preset = this.settings.teamPreset;
    this.leadMarks.update(realDt, {
      scale,
      phone: this.camera.layout.height < 500,
      reduce: this.settings.reduceMotion,
      lite: this.preset === 'lite',
      colors: [teamColor(preset, 0), teamColor(preset, 1)],
      mySide: this.mySide,
      led: [draw(0), draw(1)],
    });
  }

  /**
   * Where the fighting is, from your side: your and their front ground unit as progress 0..1 from
   * your gate (null when a side has no units). Feeds the HUD's front-line strip.
   */
  /** Show the stakes (queue item 58 change 2): what the HUD writes about them; null with the switch off. */
  stakes(): StakesHudSnapshot | null {
    return this.stakesLayer?.snapshot() ?? null;
  }

  frontLine(): { mine: number | null; theirs: number | null } {
    const f = frontLines(this.frontInputs());
    const toP = (x: number | null): number | null => (x === null ? null : Math.max(0, Math.min(1, xToP(x, this.mySide) / LANE_LU)));
    return this.mySide === 0 ? { mine: toP(f.left), theirs: toP(f.right) } : { mine: toP(f.right), theirs: toP(f.left) };
  }

  /**
   * True when your front is in a fight within 300 lu of the camera centre (MR-80): the evolve moment
   * then leaves the camera alone.
   */
  private frontBusy(): boolean {
    const f = frontLines(this.frontInputs());
    const mine = this.mySide === 0 ? f.left : f.right;
    const theirs = this.mySide === 0 ? f.right : f.left;
    if (mine === null || theirs === null) return false;
    return Math.abs(mine - theirs) <= 160 && Math.abs(mine - this.camera.centerX) <= 300;
  }

  /** True while the camera takes input: the battle has started (the title backdrop stays put). */
  private cameraActive(): boolean {
    return this.started && !this.camera.isLocked;
  }

  /**
   * Camera commands from the HUD and keys (A17.4): the base button (H), the front button (J), a
   * minimap tap (eases to x in 300 ms) and a minimap drag (scrubs 1:1). All but the front button go
   * Manual.
   */
  cameraCommand(c: CameraCommand): void {
    if (!this.cameraActive()) return;
    switch (c.t) {
      case 'base':
        this.camera.jumpHome();
        return;
      case 'front':
        this.camera.jumpFront();
        return;
      case 'center':
        this.camera.jumpTo(c.x, CAMERA.minimapMs);
        return;
      case 'scrub':
        this.camera.scrubTo(c.x);
        return;
    }
  }

  /**
   * Blocks the auto-follow from resuming (and edge scroll) while the HUD holds something open: a mount
   * popover, a power drag, a minimap scrub, a tutorial beat pointing at your base (A17.4, A17.6).
   */
  cameraHold(key: CameraHold, on: boolean): void {
    this.camera.hold(key, on);
    if (key === 'powerDrag' && !on) {
      this.restoreDragView();
      this.powerDrag = null;
    }
  }

  /**
   * Where the camera was when a power was picked up (drag or tap-to-aim). A cast keeps the view where
   * the aim took it; a cancelled aim goes back there, so an edge-scroll that ended in nothing never
   * leaves the camera away from a base under attack (A2.9.10, A17.6).
   */
  private dragFrom: { x: number; follow: boolean } | null = null;

  private noteDragStart(): void {
    if (this.powerDrag || this.dragFrom) return;
    this.dragFrom = { x: this.camera.centerX, follow: this.camera.following };
  }

  private restoreDragView(): void {
    const from = this.dragFrom;
    this.dragFrom = null;
    if (!from || !this.cameraActive() || Math.abs(this.camera.centerX - from.x) < 2) return;
    if (from.follow) this.camera.resumeFollow(true);
    else this.camera.jumpTo(from.x);
  }

  /** Brings your base into view for something that needs it (a tutorial beat, A17.6); stays Manual. */
  showBase(): void {
    if (!this.cameraActive()) return;
    if (!this.camera.inView(baseCenterX(this.mySide), -60)) this.camera.jumpHome();
  }

  // ------------------------------------------------------------------------------------------
  // The Hold flag (A18.4.2): drawn here, dragged by the HUD.

  private updateHoldFlag(realDt: number): void {
    const me = this.sim.state.sides[this.mySide];
    const rule = this.config.content.economy.holdFlag;
    const on = !this.spectator && !this.ended && me.stance === 'hold';
    this.holdFlag.update(realDt, {
      on,
      x: pToX(me.holdP / MILLI_LU, this.mySide),
      color: teamColor(this.settings.teamPreset, this.mySide),
      ghostX: this.flagGhostP === null || this.spectator ? null : pToX(this.flagGhostP, this.mySide),
      range: [pToX(rule.minP, this.mySide), pToX(rule.maxP, this.mySide)],
      dir: facingOf(this.mySide),
      reduce: this.settings.reduceMotion,
    });
  }

  /**
   * Your Hold flag's screen point (view-local CSS px): its foot and the top of its pole, or null when
   * it is not standing (not holding, spectating, match over).
   */
  holdFlagScreen(): { x: number; y: number; top: number } | null {
    const me = this.sim.state.sides[this.mySide];
    if (this.spectator || this.ended || me.stance !== 'hold') return null;
    const x = pToX(me.holdP / MILLI_LU, this.mySide);
    const foot = this.camera.worldToScreen(x, HOLD_FLAG_FOOT_Y);
    const top = this.camera.worldToScreen(x, HOLD_FLAG_TOP_Y);
    return { x: foot.x, y: foot.y, top: top.y };
  }

  /**
   * Drop 2 (docs/requests/drop2fix-hud-tells.md 3): is one of my formations' glyphs drawn within 40 lu of my Hold flag
   * now? The HUD steps the flag's pill back while it is. Content without formations never has one.
   */
  holdFlagCovered(): boolean {
    const me = this.sim.state.sides[this.mySide];
    if (this.spectator || this.ended || me.stance !== 'hold') return false;
    return this.sigOverlay.formationNear(pToX(me.holdP / MILLI_LU, this.mySide), this.mySide, HOLD_FLAG_COVER_LU);
  }

  /** Own-side p (lu, unclamped) under a client point, or null off the lane band: for the flag drag. */
  flagPAt(clientX: number, clientY: number): number | null {
    const r = this.inputEl?.getBoundingClientRect();
    const sx = clientX - (r?.left ?? 0);
    const sy = clientY - (r?.top ?? 0);
    const L = this.camera.layout;
    if (sx < 0 || sx > L.width || sy < L.bandY - L.bandH * 0.1 || sy > L.bandY + L.bandH * 1.1) return null;
    return xToP(this.camera.screenToWorld(sx, sy).x, this.mySide);
  }

  /** Shows the flag drag's ghost at own-side p (lu), or hides it with null; holds the camera while shown. */
  previewHoldFlag(p: number | null): void {
    this.flagGhostP = p;
    this.camera.hold('powerDrag', p !== null);
  }

  /** The screen point (view-local CSS px) of one of your mounts, for placing the HUD popover. */
  mountScreenPoint(mount: number): Pt | null {
    const p = this.mountPoints(this.mySide)[mount];
    return p ? this.camera.worldToScreen(p.x, p.y) : null;
  }

  /**
   * The ground point of your own-side p (lu) in view-local CSS px, and the scale (px per lu): the HUD
   * draws fort pads, the placement ghost and lane tags there (A16.14.7).
   */
  laneScreen(p: number): { x: number; y: number; scale: number } {
    const pt = this.camera.worldToScreen(pToX(p, this.mySide), 0);
    return { x: pt.x, y: pt.y, scale: this.camera.scale };
  }

  /**
   * A troop's drawn box in view-local CSS px (its feet to its head, its body's width, a little margin), or null when
   * it is not drawn: the tutorial bubble keeps clear of a caption's subject (REVIEW-D3V: the Dive warning covered the
   * plane it named). Flyers included: their depth is their height in the air.
   */
  unitScreenRect(id: number): { x: number; y: number; w: number; h: number } | null {
    const e = this.units.get(id);
    if (!e || !e.view.root.visible) return null;
    const feet = this.camera.worldToScreen(e.drawX, e.y);
    const head = this.camera.worldToScreen(e.drawX, e.y + e.view.anchors.head.y);
    const top = Math.min(feet.y, head.y);
    const bottom = Math.max(feet.y, head.y);
    // a craft is drawn about twice as wide as it is tall, far wider than its body size; a troop about half as wide
    const half = Math.max(12, e.sizeLu * 0.5 * this.camera.scale, (bottom - top) * (e.air ? 1.2 : 0.4));
    return { x: feet.x - half - 6, y: top - 8, w: 2 * half + 12, h: bottom - top + 16 };
  }

  /**
   * A stretch of the road around world x `xLu` (± `halfLu`, at least 16 px each way) in view-local CSS px, from a
   * little above the ground line to just below it: a dive's shadow or strip, a pulse's ring, a charge's blast point.
   */
  groundSpanScreen(xLu: number, halfLu: number): { x: number; y: number; w: number; h: number } {
    const a = this.camera.worldToScreen(xLu - halfLu, 0);
    const b = this.camera.worldToScreen(xLu + halfLu, 0);
    const left = Math.min(a.x, b.x, (a.x + b.x) / 2 - 16);
    const right = Math.max(a.x, b.x, (a.x + b.x) / 2 + 16);
    return { x: left, y: a.y - 28, w: right - left, h: 40 };
  }

  /** The slot the HUD aims now (A2.9.10: the dock has a Home and a Field button). */
  private aimSlot: PowerSlot = 'home';
  /** The preview's labels and reason, kept for the edge-scroll re-preview. */
  private previewOpts: HudPowerPreviewOpts = {};

  /** A slot's power in your current loadout, if any (default: the slot being aimed). */
  private myPower(slot: PowerSlot = this.aimSlot): PowerDef | undefined {
    const age = this.ageOf(this.mySide);
    const id = this.config.sides[this.mySide].loadouts[age]?.powers[slot];
    return id ? this.config.content.powers[id] : undefined;
  }

  /** True when the slot's power (default Home) is placed by dragging (area powers and strikes). */
  powerAimable(slot: PowerSlot = 'home'): boolean {
    const def = this.myPower(slot);
    return !!def && powerTakesAim(def);
  }

  /** Units as the power preview sees them: own-frame p (lu) of your side, from the sim. */
  private previewUnits(): PreviewUnit[] {
    const out: PreviewUnit[] = [];
    const eco = this.config.content.economy;
    const led = this.config.lead ? this.ledId(this.mySide) : null;
    for (const u of this.sim.state.units) {
      if (u.mode === 'dying' || u.hp <= 0) continue;
      const def = this.config.content.units[u.card];
      out.push({
        ...(u.id === led ? { led: true } : {}),
        id: u.id,
        own: u.side === this.mySide,
        p: xToP(u.x / MILLI_LU, this.mySide),
        air: u.air,
        summoned: u.summoned,
        leaping: u.mode === 'leap',
        cost: def?.cost ?? 0,
        half: (def ? eco.sizes[def.size] : 24) / 2,
      });
    }
    return out;
  }

  private reachRules(): PowerReachRules {
    return reachRulesLu(this.config.content.economy);
  }

  /**
   * A slot's reach band now (A2.9.4): the legal zone centres in own-side lu; null for powers that take
   * no aim. The Front band follows your front live.
   */
  powerReach(slot: PowerSlot): { reach: PowerReach; band: [number, number] | null } | null {
    const def = this.myPower(slot);
    if (!def) return null;
    const rules = this.reachRules();
    return { reach: def.reach, band: previewBand(def, previewFront(this.previewUnits(), rules), rules) };
  }

  /**
   * Converts a client point to own-side progress p (lu) clamped to the power band, or null when the
   * point is not over the lane band. Use for power drag targeting.
   */
  laneP(clientX: number, clientY: number): number | null {
    const p = this.lanePAt(clientX, clientY);
    this.noteDragStart();
    // A drag near the band's edge scrolls the camera (A17.6); remember the pointer for that.
    this.powerDrag = { clientX, clientY, p, valid: this.powerDrag?.valid ?? true, raw: false };
    this.camera.hold('powerDrag', true);
    return p;
  }

  /**
   * Own-side p (lu) under a client point, not clamped to any band (0 to the lane length), or null off
   * the lane: the HUD resolves it against the slot's reach (the magnetic edge, A2.9.10).
   */
  laneRawP(clientX: number, clientY: number): number | null {
    const p = this.laneRawAt(clientX, clientY);
    this.noteDragStart();
    this.powerDrag = { clientX, clientY, p, valid: this.powerDrag?.valid ?? true, raw: true };
    this.camera.hold('powerDrag', true);
    return p;
  }

  private laneRawAt(clientX: number, clientY: number): number | null {
    const r = this.inputEl?.getBoundingClientRect();
    const sx = clientX - (r?.left ?? 0);
    const sy = clientY - (r?.top ?? 0);
    const L = this.camera.layout;
    if (sy < L.bandY - L.bandH * 0.05 || sy > L.bandY + L.bandH * 1.02 || sx < 0 || sx > L.width) return null;
    const w = this.camera.screenToWorld(sx, sy);
    return Math.round(Math.max(0, Math.min(LANE_LU, xToP(w.x, this.mySide))));
  }

  /**
   * Starts tap-to-aim (owner decision "Age Power targeting"): holds the camera like a drag and returns
   * where the ghost starts: over the eligible enemies nearest your gate inside the reach band (else
   * ahead of your front, else mid-band). Powers without an aim show where they act.
   */
  powerAimStart(slot: PowerSlot = 'home'): number | null {
    this.aimSlot = slot;
    const def = this.myPower(slot);
    const legacy = this.config.content.economy.powerZoneClamp;
    if (!def || !powerTakesAim(def)) {
      // The power picks its own spot (a charge, a drop, a buff, Suppress): the ghost shows it.
      const z = this.ghostZone(0);
      const p = z ? clampPowerP(xToP(z.x, this.mySide), legacy) : Math.round((legacy[0] + legacy[1]) / 2);
      this.noteDragStart();
      this.powerDrag = { clientX: Number.NaN, clientY: Number.NaN, p, valid: true, raw: false };
      this.camera.hold('powerDrag', true);
      if (z) this.revealAim(z.x);
      return p;
    }
    const p = this.aimStartP(def);
    this.noteDragStart();
    this.powerDrag = { clientX: Number.NaN, clientY: Number.NaN, p, valid: true, raw: false };
    this.camera.hold('powerDrag', true);
    this.revealAim(pToX(p, this.mySide));
    return p;
  }

  /**
   * Where aiming a power that takes aim starts, as own-side p (lu): over the eligible enemies nearest
   * your gate inside the reach band, else ahead of your front, else mid-band; always inside the band.
   */
  private aimStartP(def: PowerDef): number {
    const legacy = this.config.content.economy.powerZoneClamp;
    const rules = this.reachRules();
    const units = this.previewUnits();
    const front = previewFront(units, rules);
    const band = previewBand(def, front, rules) ?? legacy;
    const width = powerZoneWidth(def);
    let foe: number | null = null;
    let mine: number | null = null;
    for (const u of units) {
      if (u.own) mine = mine === null ? u.p : Math.max(mine, u.p);
      else foe = foe === null ? u.p : Math.min(foe, u.p);
    }
    const at = foe !== null ? foe + width * 0.35 : mine !== null ? mine + width * 0.5 : (band[0] + band[1]) / 2;
    return clampPowerP(at, band);
  }

  /**
   * A legal drop point for a slot's power in view-local CSS px (the middle of the lane band over the
   * spot tap-to-aim would start at), or null for a power that takes no aim. The tutorial's drag hand
   * aims here (MVP fix 2026-10-01: it aimed at a fixed screen point, which often lay in the enemy half).
   * With `reveal`, an off-screen point is brought into view first, as tap-to-aim does.
   */
  powerAimScreen(slot: PowerSlot = 'home', reveal = false): Pt | null {
    const def = this.myPower(slot);
    if (!def || !powerTakesAim(def)) return null;
    const x = pToX(this.aimStartP(def), this.mySide);
    if (reveal) this.revealAim(x);
    const L = this.camera.layout;
    const pt = this.camera.worldToScreen(x, 0);
    return { x: pt.x, y: L.bandY + L.bandH * 0.5 };
  }

  /**
   * Aiming mode starts with the ghost on screen: after the player scrolled away (a cancelled drag
   * that edge-scrolled, a minimap jump), a tap would otherwise show "Tap the battlefield" with the
   * ghost out of view. Eases there and stays Manual, like a minimap tap (A17.4).
   */
  private revealAim(x: number): void {
    if (!this.cameraActive() || this.camera.inView(x, -AIM_REVEAL_MARGIN_LU)) return;
    this.camera.jumpTo(x);
  }

  /** The drag ghost now: centre x (lu), width, validity and how many enemy units it would hit. */
  powerGhost(): { x: number; width: number; valid: boolean; targets: number } | null {
    return this.zones.preview;
  }

  /** What the ghost would do now, for the HUD token ("Hits 4 of 5"; a strike's lock). */
  powerGhostInfo(): { covered: number; eligible: number; locked: boolean | null; valid: boolean } | null {
    const g = this.zones.preview;
    if (!g) return null;
    const def = this.myPower();
    const strike = def?.effect.kind === 'strike';
    const t = this.ghostTargets;
    return { covered: t ? t.covered.size : 0, eligible: t ? t.eligible.length : 0, locked: strike ? !!t && t.lock !== null : null, valid: g.valid };
  }

  private lanePAt(clientX: number, clientY: number): number | null {
    const raw = this.laneRawAt(clientX, clientY);
    return raw === null ? null : clampPowerP(raw, this.config.content.economy.powerZoneClamp);
  }

  /** Own-side p for a world x (the minimap drop), clamped to the power band. */
  powerPAtWorld(x: number): number {
    return clampPowerP(xToP(x, this.mySide), this.config.content.economy.powerZoneClamp);
  }

  /** Own-side p for a world x, not clamped (a power dragged over the minimap). */
  pAtWorld(x: number): number {
    return Math.round(Math.max(0, Math.min(LANE_LU, xToP(x, this.mySide))));
  }

  /** The p the drag preview shows right now (it moves while the camera edge-scrolls under the finger). */
  previewedP(): number | null {
    return this.powerDrag?.p ?? null;
  }

  /**
   * Shows a slot's ghost at own-side progress `p` (lu), or hides it with null. `valid` false tints it
   * red: over the HUD (a drop there puts it back) or beyond the power's reach (`o.invalid` 'reach':
   * hatched, with `o.invalidLabel`). The reach band shows while a ghost is out.
   */
  previewPower(p: number | null, valid = true, o: HudPowerPreviewOpts = {}): void {
    if (o.slot) this.aimSlot = o.slot;
    this.previewOpts = o;
    const def = this.myPower();
    if (this.powerDrag) this.powerDrag.valid = valid;
    const z = p === null ? null : this.ghostZone(p);
    if (p === null || z === null) {
      this.zones.hidePreview();
      this.ghostTargets = null;
      if (this.powerDrag) this.powerDrag.p = p;
      return;
    }
    if (this.powerDrag) this.powerDrag.p = p;
    const color = teamColor(this.settings.teamPreset, this.mySide);
    const areaMax = this.refreshBand(def);
    const fx = def?.effect;
    this.zones.showPreview(z.x, z.width, color, {
      valid,
      style: ghostStyle(def),
      dir: facingOf(this.mySide),
      outOfReach: o.invalid === 'reach',
      edge: o.edge === true,
      invalidLabel: o.invalidLabel ?? null,
      clipX: areaMax === null ? null : pToX(areaMax, this.mySide),
      fringe: fx?.kind === 'barrage' ? fx.radius : 0,
    });
  }

  /**
   * Shows the reach band of the power being aimed (A2.9.10 step 1) and returns its far edge (own-side
   * lu; null without one): the Home line for Home powers, the band's reach for Front ones. Called on
   * every preview and every frame, so a Front band's edge follows your front live.
   */
  private refreshBand(def: PowerDef | undefined): number | null {
    if (!def) {
      this.zones.setBand(null);
      return null;
    }
    const rules = this.reachRules();
    const band = previewBand(def, previewFront(this.previewUnits(), rules), rules);
    const areaMax = band && def.reach !== 'anywhere' ? reachAreaMax(def.reach, powerZoneWidth(def), band, rules) : null;
    this.zones.setBand({
      gateX: pToX(0, this.mySide),
      edgeX: areaMax === null ? null : pToX(areaMax, this.mySide),
      farX: pToX(LANE_LU, this.mySide),
      dir: facingOf(this.mySide),
      color: teamColor(this.settings.teamPreset, this.mySide),
      label: this.previewOpts.bandLabel ?? null,
    });
    return areaMax;
  }

  /** A cast was sent: the ghost contracts and fades (MR-70b) instead of vanishing. */
  powerCommit(): void {
    this.zones.commit();
    this.ghostTargets = null;
    // A cast keeps the view where the aim took it.
    this.dragFrom = null;
  }

  /**
   * Where the ghost goes for an aim at `p`: the aimed zone (a strike's pick range), or for a power that
   * picks its own spot the area it will act on (WP2 "abilities and powers"): a charge runs from your
   * front F (p 200 without one) for its distance; a drop lands beyond the enemy front; a buff glows
   * over your front group; Suppress over the enemy wall.
   */
  private ghostZone(p: number): { x: number; width: number } | null {
    const def = this.myPower();
    if (!def) return null;
    const e = def.effect;
    const width = powerZoneLu(def);
    if (width !== null) return { x: pToX(p, this.mySide), width };
    const band = this.config.content.economy.powerZoneClamp;
    const rules = this.reachRules();
    const units = this.previewUnits();
    if (e.kind === 'stampede') {
      const battle = (this.config.content as { battle?: { stampedeFallbackP?: number } }).battle;
      const start = previewFront(units, rules) ?? battle?.stampedeFallbackP ?? 200;
      return { x: pToX(start + e.distance / 2, this.mySide), width: e.distance };
    }
    if (e.kind === 'paradrop') {
      let f: number | null = null;
      for (const u of units) if (!u.own && !u.air) f = f === null ? u.p : Math.min(f, u.p);
      const land = f === null ? e.fallbackP : Math.min(band[1], f + e.beyondFront);
      return { x: pToX(land, this.mySide), width: 220 };
    }
    if (e.kind === 'buffAll') {
      // Your 8 frontmost units glow (A2.9.5): the ghost spans them.
      const own = units.filter((u) => u.own).sort((a, b) => b.p - a.p || a.id - b.id).slice(0, e.maxTargets);
      if (own.length === 0) return { x: pToX(300, this.mySide), width: 200 };
      const lo = Math.min(...own.map((u) => u.p)) - 30;
      const hi = Math.max(...own.map((u) => u.p)) + 30;
      return { x: pToX((lo + hi) / 2, this.mySide), width: Math.max(120, hi - lo) };
    }
    if (e.kind === 'suppress') {
      // The jam lands on the enemy wall (every enemy mount).
      return { x: pToX(LANE_LU - rules.turretRangeCap / 2, this.mySide), width: rules.turretRangeCap };
    }
    return null;
  }

  /** The last prediction for the ghost (pips, covered, lock), refreshed every frame. */
  private ghostTargets: PreviewTargets | null = null;

  /** The enemy units the ghost would hit, refreshed every frame while it shows (they keep walking). */
  private updateGhostTargets(): void {
    const g = this.zones.preview;
    if (g) this.refreshBand(this.myPower());
    if (!g || !g.valid) {
      if (g) {
        this.zones.setTargets([]);
        this.zones.setPips([]);
        this.zones.setNotHit([]);
        this.zones.setLock(null);
      }
      this.ghostTargets = null;
      return;
    }
    const def = this.myPower();
    const fx = def?.effect;
    if (!def || !fx || fx.kind === 'paradrop' || fx.kind === 'suppress') {
      this.zones.setTargets([]);
      this.zones.setPips([]);
      this.zones.setNotHit([]);
      this.zones.setLock(null);
      this.ghostTargets = null;
      return;
    }
    const rules = this.reachRules();
    const units = this.previewUnits();
    const front = previewFront(units, rules);
    const aimP = xToP(g.x, this.mySide);
    const battle = (this.config.content as { battle?: { stampedeFallbackP?: number } }).battle;
    if (fx.kind === 'buffAll') {
      // A buff glows over your 8 frontmost units (the gold ring marks each).
      const own = units.filter((u) => u.own).sort((a, b) => b.p - a.p || a.id - b.id).slice(0, fx.maxTargets);
      this.zones.setTargets(own.flatMap((u) => this.targetAt(u.id)));
      this.zones.setPips([]);
      this.zones.setNotHit([]);
      this.zones.setLock(null);
      this.ghostTargets = { eligible: own.map((u) => u.id), covered: new Set(own.map((u) => u.id)), notHit: [], lock: null, areaMax: rules.lane, run: null };
      return;
    }
    const pt = previewTargets(def, units, aimP, front, rules, battle?.stampedeFallbackP ?? 200);
    this.ghostTargets = pt;
    const capped = fx.kind !== 'cloud' && fx.kind !== 'strike';
    this.zones.setTargets([...pt.covered].flatMap((id) => this.targetAt(id)));
    this.zones.setPips(
      capped
        ? pt.eligible.flatMap((id, i) => {
            const u = this.units.get(id);
            return u && !u.dying ? [{ x: u.drawX, y: u.y, size: u.sizeLu, n: i + 1, covered: pt.covered.has(id) }] : [];
          })
        : [],
      this.mountPoints(this.mySide),
    );
    this.zones.setNotHit(pt.notHit.flatMap((id) => this.targetAt(id)));
    this.zones.setLock(pt.lock === null ? null : (this.targetAt(pt.lock)[0] ?? null));
  }

  /** A ghost's target ring sits on the unit as drawn (A1); which units it covers is the sim's (the zone keeps sim x). */
  private targetAt(id: number): GhostTarget[] {
    const u = this.units.get(id);
    return u && !u.dying ? [{ x: u.drawX, y: u.y, size: u.sizeLu }] : [];
  }

  /** Call after every `sim.step` with that tick's events. */
  onEvents(events: readonly SimEvent[]): void {
    // Muted AI emotes (Settings) show no bubble and make no sound.
    const evs = this.emotesMuted() ? events.filter((e) => !(e.e === 'emote' && e.side !== this.mySide)) : events;
    for (const ev of evs) this.watchEvent(ev);
    if (evs.length > 0) {
      this.mapper.tick = this.sim.state.tick;
      const actions = this.mapper.map(evs, (id) => this.lookup(id), () => this.liveUnitInfos());
      for (const a of actions) this.exec(a);
    }
    this.prefetchNextScenes();
    this.syncHold();
    // A13 `evolve_ready`: one soft chime when your Evolve becomes available (there is no sim event).
    const ready = canEvolve(this.sim.state, this.config, this.mySide);
    if (ready && !this.evolveReady && !this.ended) {
      const out: ViewAction[] = [];
      this.mapper.rule('evolve.ready', { at: { k: 'base', side: this.mySide, part: 'top' } }, out);
      for (const a of out) this.exec(a);
    }
    this.evolveReady = ready;
  }

  /**
   * Draws one frame. `alpha` = acc / 50 from the session, `frameMs` the real frame time. `catchUp`: a live
   * match's catch-up step (queue item 34, `session.ts`) ages the scene by `frameMs` but is not a drawn
   * frame, so the Auto preset does not count it.
   */
  render(alpha: number, frameMs: number, catchUp = false): void {
    const realDt = Math.max(0, Math.min(frameMs, 250));
    // the app's countdown waits for the view's first frames (`shown`, review job 5 S2 a)
    if (!catchUp && this.framesBegun <= SHOWN_AFTER_FRAMES) this.countShownFrame();
    // the opening bases' unseen wait runs from the battle screen on screen (W4 review S1-a, S2-1)
    if (this.openingPhase !== null) this.openingFrame(catchUp);
    if (!catchUp && this.autoPreset.frame(frameMs)) {
      this.applySettings(this.settings);
      this.onPresetChange?.(this.autoPreset.preset, this.autoPreset.elapsedMs);
    }
    const frozen = this.director.frozen;
    // the match slow motion (A8) runs the view's game time at the rate the host runs the sim (`simTimeScale`)
    const gameDt = this.paused || frozen ? 0 : realDt * this.speed * this.director.slowMo.timeScale * this.simTimeScale;
    this.frameGameDt = gameDt;
    this.frameAlpha = Math.min(1, Math.max(0, alpha));
    this.director.update(this.paused ? 0 : realDt, gameDt);
    if (!this.paused && !frozen) this.simSlow.update(realDt);

    // item 40: the frame's game time before the poses (their steps check the fast-forward guard), the emitters after
    this.damage.beginFrame(gameDt);
    this.syncUnits(alpha, gameDt);
    this.damage.update(this.units.values());
    this.trapViews.sync(this.sim.state, gameDt, (x) => this.nearView(x));
    this.updateFollowers();
    this.syncBases(gameDt);
    this.fadeLeavingBases(realDt, gameDt);
    this.syncTurrets(gameDt);
    this.updateCollapses(gameDt);
    if (this.filterWarmup && ++this.filterWarmup.frames > 2) {
      this.filterWarmup.s.destroy();
      this.filterWarmup = null;
    }
    if (this.warmup && !catchUp) this.stepWarmup();
    this.updateProjectiles(gameDt);
    this.particles.update(gameDt);
    for (const fx of this.screenFx) {
      fx.update(gameDt);
      if (fx.done) this.playScreenFx(fx);
    }

    const mid = frontMidpoint(this.frontInputs());
    this.seam = stepSeam(this.seam, mid, gameDt, this.feel.tuning.seamMaxLuPerSec);
    this.backdrop.setSeam(this.seam);

    this.nowMs += realDt;
    if (!catchUp) this.updateAmbience();
    if (this.nowMs - this.holdSyncAt >= HOLD_SYNC_MS) {
      this.holdSyncAt = this.nowMs;
      this.syncHold(true);
    }
    this.updateTracks(gameDt);
    this.input?.tick();
    this.updatePowerDragEdge();
    this.camera.setBaseTops(baseTopLu(this.bases[0].view), baseTopLu(this.bases[1].view));
    this.camera.follow(this.followTarget());
    this.camera.update(realDt, this.paused ? 1 : this.speed);
    const t = this.camera.transform();
    this.layers.world.position.set(t.x, t.y);
    this.layers.world.scale.set(t.scale);
    this.viewL = -t.x / t.scale;
    this.viewR = this.viewL + this.camera.layout.width / t.scale;
    // The backdrop's layers scroll at their parallax factors (A17.7); it is told the visible range and the world height the
    // HUD covers down to the war bar's drawn bottom (its far and mid strips fit under it: owner item 56).
    (this.backdrop as BackdropView & { setView?(left: number, width: number, above: number, hud: number): void }).setView?.(
      this.viewL, this.viewR - this.viewL, t.y / t.scale, this.camera.layout.hudEdge / t.scale);
    this.backdrop.update(gameDt);
    // Thunderstorm skin: thunder follows each lightning strike, later and softer the farther it is
    // from the view (audit 2026-10-01: the lightning was silent). Presentation only.
    const strikes = this.backdrop.drainStrikes?.();
    if (strikes && strikes.length > 0 && !this.ended) {
      for (const st of strikes) {
        const near = st.x >= this.viewL && st.x <= this.viewR;
        this.exec({ a: 'sound', id: 'thunder', delayMs: (near ? 220 : 650) + Math.floor(this.rng.next() * 500), volumeDb: near ? -2 : -9, gap: { key: 'thunder', gapMs: 1500 } });
      }
    }
    this.cull();

    this.updateGhostTargets();
    this.zones.setView(this.viewL, this.viewR);
    this.zones.update(gameDt, t.scale, realDt);
    this.updateMarkers(realDt, t.scale);
    this.updateHoldFlag(realDt);
    this.updateLeadMarks(realDt, t.scale);
    this.numbers.update(this.paused ? 0 : realDt, t.scale);
    this.drawBars(t.scale);
    this.drawShadows();
    this.sigOverlay.update(gameDt);
    this.stakesLayer?.update(this.sim.state, this.config, realDt);

    const L = this.camera.layout;
    const s = this.director.shake.offset();
    this.layers.shaker.pivot.set(L.width / 2, L.height / 2);
    this.layers.shaker.position.set(L.width / 2 + s.x, L.height / 2 + s.y);
    this.layers.shaker.rotation = s.rot;
  }

  // ------------------------------------------------------------------------------------------
  // Camera follow, moments, badges and the minimap (A17.4, A17.5)
  // ------------------------------------------------------------------------------------------

  /** The visible world range of the last frame (lu), for culling and badges. */
  private viewL = WORLD_LEFT_LU;
  private viewR = WORLD_RIGHT_LU;

  /** Tracks the events that feed the camera moments, the badges and the minimap flashes. */
  private watchEvent(ev: SimEvent): void {
    switch (ev.e) {
      case 'struck': {
        // the strike's cream burst over the contact (6.11); the heavy hit itself is the mapper's (`lead.strike.hit`)
        const at = this.contactAt(ev.targetId, { from: ev.id });
        const a = this.units.get(ev.id);
        this.leadMarks.burst(at, a ? facingOf(a.side) : 1, { reduce: this.settings.reduceMotion, lite: this.preset === 'lite' });
        return;
      }
      case 'leadEnded':
        if (ev.reason === 'died') this.leadMarks.died(ev.side, ev.id);
        return;
      case 'ascendStart':
        this.prefetchNextScenes({ side: ev.side, age: ev.age });
        this.syncHold(true);
        this.preloadAhead();
        {
          // an evolve (the Ascension, the age-up's Vanguard and new base, your camera push) shows a long frame
          // most: big sheet uploads wait until a while after the age-up (review S1; the provider keeps units on
          // a sheet's 1x copy until its HD copy is uploaded)
          const ms = this.config.content.economy.ascendMs / Math.max(1, this.speed) + EVOLVE_QUIET_AFTER_MS;
          (this.art as ArtProvider & { quietUploads?: (ms: number) => void }).quietUploads?.(ms);
        }
        return;
      case 'ageUp': {
        // the quiet window runs on from the age-up itself (`EVOLVE_QUIET_AFTER_MS`)
        (this.art as ArtProvider & { quietUploads?: (ms: number) => void }).quietUploads?.(EVOLVE_QUIET_AFTER_MS);
        this.syncHold(true);
        this.preloadAhead();
        // the turrets and forts of ages both sides have left go (2026-10-18; those still standing stay)
        (this.art as ArtProvider & { releaseAges?: (keep: readonly AgeId[]) => number }).releaseAges?.(keptAges(this.ages, this.sim.state));
        return;
      }
      case 'queueChanged':
      case 'queueConverted':
        // a queued card's HD sheet loads while it trains (the provider's memory governor ranks the queue high)
        this.syncHold(true);
        return;
      case 'baseDamaged': {
        if (ev.sourceId === null) return; // Siege decay is not an attack
        this.baseHitAt[ev.side] = this.nowMs;
        if (ev.side === this.mySide && this.started && !this.ended && !this.camera.inView(gateX(this.mySide), -20)) {
          if (this.nowMs - this.lastAlertAt >= ALERT_BASE_GAP_MS) {
            this.lastAlertAt = this.nowMs;
            this.director.sound('alert_base', { priority: 4 });
          }
        }
        return;
      }
      case 'unitSpawned': {
        if (ev.side === this.mySide) return;
        const def = this.config.content.units[ev.card];
        if (def?.group !== 'legendary') return;
        const x = ev.x / MILLI_LU;
        if (this.camera.inView(x, -40)) return;
        this.legendaryBadges.push({ id: `leg:${ev.id}`, x, unitId: ev.id, side: ev.side, card: ev.card, ageMs: 0 });
        return;
      }
      case 'lastStandFire':
        if (ev.side === this.mySide) this.moment = { x: gateX(this.mySide), leftMs: LAST_STAND_MOMENT_MS };
        return;
      default:
        return;
    }
  }

  /** A cast's telegraph: tracked for the minimap and badges; your casts (or theirs on your units) get a moment. */
  private trackZone(a: Extract<ViewAction, { a: 'telegraph' }>): void {
    const def = this.config.content.powers[a.power];
    const e = def?.effect as { durationMs?: number } | undefined;
    const effectMs = typeof e?.durationMs === 'number' ? e.durationMs : 1500;
    const totalMs = a.ms + effectMs;
    this.zoneTracks.push({ id: `pw:${a.side}:${a.castId}`, side: a.side, x: a.x, width: a.zone, telegraphMs: a.ms, totalMs, ageMs: 0, power: a.power });
    const half = Math.max(40, a.zone / 2);
    const hitsMine = a.side !== this.mySide && [...this.units.values()].some((u) => u.side === this.mySide && !u.dying && Math.abs(u.x - a.x) <= half);
    if (a.side === this.mySide || hitsMine) this.moment = { x: a.x, leftMs: Math.min(POWER_MOMENT_MAX_MS, totalMs) };
  }

  private updateTracks(gameDt: number): void {
    for (const z of this.zoneTracks) z.ageMs += gameDt;
    this.zoneTracks = this.zoneTracks.filter((z) => z.ageMs < z.totalMs);
    if (this.moment) {
      this.moment.leftMs -= gameDt;
      if (this.moment.leftMs <= 0) this.moment = null;
    }
    for (const b of this.legendaryBadges) {
      b.ageMs += gameDt;
      const u = this.units.get(b.unitId);
      if (u && !u.dying) b.x = u.x;
    }
    this.legendaryBadges = this.legendaryBadges.filter((b) => {
      const u = this.units.get(b.unitId);
      return b.ageMs < BADGE_LEGENDARY_MS && !!u && !u.dying && !this.camera.inView(b.x, -40);
    });
  }

  /** The follow target centre (A17.4): a priority moment, else the fronts' focus, framed. */
  private followTarget(): number | null {
    const V = this.camera.viewLu;
    // Lead a troop (6.10): the camera follows your led troop, a quarter of the view ahead of it
    const led = this.spectator ? null : this.ledId(this.mySide);
    const le = led === null ? undefined : this.units.get(led);
    if (le && !le.dying && !this.moment) return le.drawX + (facingOf(this.mySide) * V) / 4;
    if (this.spectator) return this.moment ? this.moment.x : spectatorFocus(cameraFronts(this.frontInputs()));
    const focus = this.moment ? this.moment.x : followFocus(cameraFronts(this.frontInputs()), this.mySide, V);
    return focus === null ? null : framingCenter(focus, this.mySide, V);
  }

  private dragEdgeOn = false;

  /** A power drag within 48 px of the band's left or right edge scrolls the camera (A17.6). */
  private updatePowerDragEdge(): void {
    const d = this.powerDrag;
    let speed = 0;
    if (d && this.inputEl && this.cameraActive()) {
      const r = this.inputEl.getBoundingClientRect();
      const sx = d.clientX - r.left;
      const sy = d.clientY - r.top;
      const L = this.camera.layout;
      if (sy >= L.bandY && sy <= L.bandY + L.bandH) speed = edgeSpeed(sx, L.width, CAMERA.dragEdgePx, 150, CAMERA.edgeMaxLuPerSec);
      if (speed !== 0) speed = this.clampDragScroll(speed);
    }
    if (speed !== 0) {
      this.camera.setEdge(speed);
      this.dragEdgeOn = true;
      if (d) {
        if (d.raw) {
          // The HUD aims with raw points: resolve them against the reach band as it does.
          const raw = this.laneRawAt(d.clientX, d.clientY);
          const def = this.myPower();
          if (raw !== null && def) {
            const rules = this.reachRules();
            const r = resolveAim(raw, previewBand(def, previewFront(this.previewUnits(), rules), rules));
            this.previewPower(r.p, r.inReach, { ...this.previewOpts, invalid: r.inReach ? undefined : 'reach', edge: r.edge });
            d.raw = true;
          }
        } else {
          d.p = this.lanePAt(d.clientX, d.clientY);
          this.previewPower(d.p, d.valid, this.previewOpts);
        }
      }
    } else if (this.dragEdgeOn) {
      this.camera.setEdge(0);
      this.dragEdgeOn = false;
    }
  }

  /**
   * A power in hand never edge-scrolls the view past its reach band's far edge plus the magnetic
   * overshoot (A2.9.10): nothing beyond it can be cast, and scrolling on toward the enemy base turned the
   * ghost invalid and took the view away from home. Scrolling back toward your own gate is always free;
   * powers without an aim (a drop may land anywhere) and strikes (the whole lane) are not limited.
   */
  private clampDragScroll(speed: number): number {
    const def = this.myPower();
    if (!def || !powerTakesAim(def)) return speed;
    const rules = this.reachRules();
    const band = previewBand(def, previewFront(this.previewUnits(), rules), rules);
    if (!band) return speed;
    const toEnemy = this.mySide === 0 ? speed > 0 : speed < 0;
    if (!toEnemy) return speed;
    const farX = pToX(Math.min(LANE_LU, band[1] + EDGE_STICK_LU + DRAG_SCROLL_MARGIN_LU), this.mySide);
    const view = this.camera.viewRange();
    const edge = this.mySide === 0 ? view.right : view.left;
    const past = this.mySide === 0 ? edge >= farX : edge <= farX;
    return past ? 0 : speed;
  }

  /** Hides display objects more than 150 lu outside the view; their state still updates (A17.7). */
  private cull(): void {
    const lo = this.viewL - CULL_LU;
    const hi = this.viewR + CULL_LU;
    for (const e of this.units.values()) {
      const on = e.drawX >= lo && e.drawX <= hi;
      e.view.root.visible = on;
      if (e.aura) e.aura.root.visible = on;
    }
    for (const p of this.projectiles.values()) {
      const x = p.view.root.x;
      p.view.root.visible = x >= lo && x <= hi;
    }
  }

  /** The ids of a side's `max` frontmost live units (own-frame p high to low, ties to the lower id). */
  private frontmostUnits(side: Side, max: number): number[] {
    return this.sim.state.units
      .filter((u) => u.side === side && u.mode !== 'dying' && u.hp > 0)
      .map((u) => ({ id: u.id, p: side === 0 ? u.x : -u.x }))
      .sort((a, b) => b.p - a.p || a.id - b.id)
      .slice(0, Math.max(0, max))
      .map((u) => u.id);
  }

  /** True when a world x is near enough the view to be worth emitting particles for (A17.7). */
  private nearView(x: number): boolean {
    return x >= this.viewL - CULL_LU && x <= this.viewR + CULL_LU;
  }

  /** The off-screen badges (A17.5), newest first, at most 3 per edge. */
  private badges(): EdgeBadge[] {
    const out: EdgeBadge[] = [];
    const L = this.viewL;
    const R = this.viewR;
    const edgeOf = (x: number): 'left' | 'right' => (x < (L + R) / 2 ? 'left' : 'right');
    const hit = this.baseHitAt[this.mySide];
    const gate = gateX(this.mySide);
    if (hit !== null && this.nowMs - hit <= BADGE_BASE_HIT_MS + BADGE_BASE_LINGER_MS && (gate < L - 20 || gate > R + 20) && !this.ended) {
      out.push({ id: 'base', kind: 'base', edge: edgeOf(gate), x: baseCenterX(this.mySide), side: this.mySide, countdown: null, ageMs: this.nowMs - hit });
    }
    for (const z of this.zoneTracks) {
      const half = z.width / 2;
      if (z.x + half >= L && z.x - half <= R) continue;
      out.push({
        id: z.id,
        kind: 'power',
        edge: edgeOf(z.x),
        x: z.x,
        side: z.side,
        card: z.power,
        countdown: z.ageMs < z.telegraphMs ? 1 - z.ageMs / Math.max(1, z.telegraphMs) : null,
        ageMs: z.ageMs,
      });
    }
    for (const b of this.legendaryBadges) {
      out.push({ id: b.id, kind: 'legendary', edge: edgeOf(b.x), x: b.x, side: b.side, card: b.card, countdown: null, ageMs: b.ageMs });
    }
    out.sort((a, b) => a.ageMs - b.ageMs);
    const left = out.filter((b) => b.edge === 'left').slice(0, BADGES_PER_EDGE);
    const right = out.filter((b) => b.edge === 'right').slice(0, BADGES_PER_EDGE);
    return [...left, ...right];
  }

  /**
   * What the HUD's minimap strip and off-screen badges draw (A17.5), from the view's interpolated
   * positions. Cheap: at most 80 unit dots.
   */
  minimap(): MinimapSnapshot {
    const st = this.sim.state;
    const units: MinimapUnit[] = [];
    for (const e of this.units.values()) {
      if (e.dying) continue;
      const g = e.def?.group;
      units.push({ x: e.x, side: e.side, air: e.air, size: g === 'legendary' ? 2 : g === 'heavy' || g === 'epic' ? 1 : 0 });
    }
    // Over the cap: keep the Legendaries and the fronts (the dots that matter most).
    if (units.length > MINIMAP_MAX_UNITS) {
      units.sort((a, b) => b.size - a.size || (a.side === 0 ? b.x - a.x : a.x - b.x));
      units.length = MINIMAP_MAX_UNITS;
    }
    const f = cameraFronts(this.frontInputs());
    const base = (side: Side) => {
      const s = st.sides[side];
      const hit = this.baseHitAt[side];
      const evo = this.evolveFlashAt[side];
      return {
        hpBp: s.baseMaxHp > 0 ? Math.max(0, Math.floor((s.baseHp * 10000) / s.baseMaxHp)) : 0,
        age: this.ageOf(side),
        hitAgoMs: hit === null ? null : this.nowMs - hit,
        evolveAgoMs: evo === null ? null : this.nowMs - evo,
      };
    };
    const zones: MinimapZone[] = this.zoneTracks.map((z) => ({ x: z.x, width: z.width, side: z.side, kind: z.ageMs < z.telegraphMs ? 'telegraph' : 'effect' }));
    const ghost = this.zones.preview;
    if (ghost?.valid) zones.push({ x: ghost.x, width: ghost.width, side: this.mySide, kind: 'preview' });
    // The reach band of the power being aimed (A2.9.10 step 1): the minimap shows the same tint.
    const rb = this.zones.bandShown;
    const reach = rb && rb.edgeX !== null ? { from: Math.min(rb.gateX, rb.edgeX), to: Math.max(rb.gateX, rb.edgeX), side: this.mySide, invalid: this.zones.outOfReach } : null;
    const L = this.camera.layout;
    const r = this.camera.viewRange();
    return {
      worldLeft: WORLD_LEFT_LU,
      worldRight: WORLD_RIGHT_LU,
      lane: LANE_LU,
      mySide: this.mySide,
      view: { left: Math.max(WORLD_LEFT_LU, r.left), right: Math.min(WORLD_RIGHT_LU, r.right) },
      following: this.camera.following,
      autoCamera: this.settings.autoCamera,
      units,
      fronts: [f.left, f.right],
      bases: [base(0), base(1)],
      cover: [st.sides[0].turrets.some((t) => t !== null), st.sides[1].turrets.some((t) => t !== null)],
      coverLu: TURRET_COVER_LU,
      zones,
      badges: this.started ? this.badges() : [],
      band: { y: L.bandY, h: L.bandH },
      reach,
    };
  }

  /**
   * The staging of every unit this frame (dev pages and the contact check, queue item 38): the interpolated
   * sim x, the drawn x, the depth row, contact state and the reach the staging used. Cheap; reads only.
   */
  stagingDebug(): { id: number; side: Side; card: CardId; simX: number; drawX: number; y: number; engaged: boolean; dying: boolean; comp: number; reach: Reach | null; body: StageBody | null; facing: 1 | -1; stageX: number; spread: number; sizeLu: number }[] {
    const out: ReturnType<BattleView['stagingDebug']> = [];
    for (const e of this.units.values()) {
      out.push({ id: e.id, side: e.side, card: e.card, simX: e.x, drawX: e.drawX, y: e.y, engaged: e.engaged, dying: e.dying, comp: e.compSent, reach: e.reach, body: e.body ?? null, facing: facingOf(e.side), stageX: e.stage.x, spread: e.spread, sizeLu: e.sizeLu });
    }
    return out;
  }

  /** Counters for the dev pages. */
  stats(): {
    units: number;
    projectiles: number;
    particles: number;
    particleCap: number;
    dropped: number;
    numbers: number;
    trauma: number;
    freezeUsedMs: number;
    preset: GraphicsPreset;
    seam: number;
    zoom: number;
    cameraX: number;
    following: boolean;
  } {
    return {
      units: this.units.size,
      projectiles: this.projectiles.size,
      particles: this.particles.liveCount,
      particleCap: this.particles.cap,
      dropped: this.particles.dropped,
      numbers: this.numbers.liveCount,
      trauma: this.director.shake.trauma,
      freezeUsedMs: this.director.freeze.usedMs(this.director.nowMs),
      preset: this.preset,
      seam: this.seam,
      zoom: this.camera.zoom,
      cameraX: this.camera.centerX,
      following: this.camera.following,
    };
  }

  destroy(): void {
    this.endWarmup();
    this.gone = true;
    this.openingPhase = null;
    // a start still waiting for this view's frames goes on (the app checks the battle is still on screen)
    this.endShownWait();
    // the battle ambience goes quiet with the battle (A7)
    if (this.ambienceSent > 0 || this.ambienceAt > -Infinity) (this.audio as AudioService & { setBattleAmbience?: (level: number) => void }).setBattleAmbience?.(0);
    this.input?.destroy();
    this.input = null;
    for (const l of this.leavingBases) {
      l.dressing?.destroy();
      l.view.destroy();
    }
    this.leavingBases = [];
    for (const e of this.units.values()) this.destroyUnit(e);
    this.units.clear();
    this.trapViews.destroy();
    for (const e of this.turrets.values()) e.view.destroy();
    this.turrets.clear();
    for (const l of this.leavingTurrets) l.view.destroy();
    this.leavingTurrets = [];
    for (const l of this.fadingTurrets) l.view.destroy();
    this.fadingTurrets = [];
    for (const p of this.projectiles.values()) p.view.destroy();
    this.projectiles.clear();
    for (const list of this.projectilePool.values()) for (const v of list) v.destroy();
    this.projectilePool.clear();
    for (const fx of this.screenFx) fx.destroy();
    this.sigOverlay.destroy();
    this.stakesLayer?.destroy();
    this.followers = [];
    this.particles.destroy();
    this.numbers.destroy();
    for (const b of this.bases) {
      b.dressing?.destroy();
      b.view.destroy();
    }
    this.backdrop.destroy();
    this.director.destroy();
    this.listeners.clear();
    this.root.destroy({ children: true });
    // after the views: a released sheet unloads only once nothing draws it (G7)
    this.hold?.release();
  }

  // ------------------------------------------------------------------------------------------
  // Settings and presets
  // ------------------------------------------------------------------------------------------

  private applySettings(s: ViewSettings): void {
    this.director.applySettings({ hitstop: s.hitstop, reduceMotion: s.reduceMotion, shake: s.shake });
    this.zones.setReduceMotion(s.reduceMotion);
    this.camera.autoCamera = s.autoCamera;
    this.camera.reduceMotion = s.reduceMotion;
    this.numbers.mode = s.damageNumbers;
    const preset = this.autoPreset.preset;
    this.particles.cap = particleCap(preset, this.isMobile, this.feel.particleCaps);
    this.shadows.visible = PRESETS[preset].shadows;
    if (!PRESETS[preset].legendaryAuras) {
      for (const e of this.units.values()) this.dropAura(e);
    }
    // base and turret upgrade moments follow Reduce motion and Lite (duck-typed `setMotion`), and so
    // does the backdrop skin weather (no lightning with Reduce motion)
    if (this.backdrop) withMotion(this.backdrop, this.viewMotion());
    for (const b of this.bases ?? []) {
      withMotion(b.view, this.viewMotion());
      if (b.dressing) withMotion(b.dressing, this.viewMotion());
    }
    for (const e of this.turrets?.values() ?? []) withMotion(e.view, this.viewMotion());
    for (const e of this.units?.values() ?? []) withMotion(e.fort ? e.fort.fort : e.view, this.viewMotion());
    this.councilMarks?.setMotion(this.viewMotion());
  }

  private viewMotion(): ViewMotion {
    return { reduce: this.settings.reduceMotion, lite: this.preset === 'lite' };
  }

  /**
   * The first-contact warm-up (W0 DAMAGE step 1; item 38 Phase A's open hot spot, profiled at CPU 4x: the first kill's
   * frame paid for the number font's install (its glyphs drawn on a canvas), the first label's layout and GPU set-up,
   * the font page's upload and the first `toLocaleString`; the first hit's frame for the health bars' first Graphics
   * context and the first combat effects). Each is one-time, so it moves to the battle's quiet opening: from
   * `WARMUP_AFTER_FRAMES` frames after the battle starts (never the first frame or the VS hand-off), one step a frame,
   * each drawn invisibly (alpha 0.004 or 0.012 and a speck in size, below the ground line) for one frame. The font and
   * the label only with the bitmap number font (tests pass their own labels). Idempotent; a second battle on the page
   * finds the font installed.
   */
  private stepWarmup(): void {
    const w = this.warmup;
    if (!w) return;
    if (!this.started || this.paused || this.gone) return;
    if (++w.frame < WARMUP_AFTER_FRAMES) return;
    const bitmap = this.labelFactory === undefined;
    const at = { x: (this.viewL + this.viewR) / 2, y: WARMUP_Y_LU };
    switch (w.step) {
      case 0:
      case 1:
      case 2:
      case 3:
      case 4:
        // the number font, a glyph group a frame (each a few ms at CPU 4x instead of one long install)
        if (bitmap && !warmNumberFont(1) && w.step < 4) break;
        w.step = 4;
        break;
      case 5: {
        // one label, the health bars' Graphics and the first combat effects, drawn invisibly for a frame
        if (bitmap) this.numbers.warmLabel(at);
        this.barWarm = true;
        for (const id of WARMUP_FX) {
          const fx = this.art.createEffect(id, WARMUP_FX_OPTS);
          fx.playAt(at, WARMUP_FX_OPTS);
          fx.root.alpha = 0.004;
          fx.root.scale.set(0.1);
          fx.update(16);
          this.layers.vfx.addChild(fx.root);
          w.fx.push(fx);
        }
        break;
      }
      default:
        this.endWarmup();
        return;
    }
    w.step++;
  }

  /** Ends the warm-up draws (the label goes to the numbers' free list; the effect views go). */
  private endWarmup(): void {
    const w = this.warmup;
    if (!w) return;
    this.warmup = null;
    this.barWarm = false;
    this.numbers.endWarmLabel();
    for (const fx of w.fx) fx.destroy();
  }

  // ------------------------------------------------------------------------------------------
  // Lookups
  // ------------------------------------------------------------------------------------------

  private ageOf(side: Side): AgeId {
    return this.ages[this.sim.state.sides[side].ageIndex] ?? this.ages[0] ?? 'stone';
  }

  /** The live (not dying) units as the mapper sees them; the heal gesture looks for a healer near a healed unit. */
  private *liveUnitInfos(): Generator<readonly [number, UnitInfo]> {
    for (const [id, e] of this.units) if (!e.dying) yield [id, { side: e.side, card: e.card, x: e.x }];
  }

  private lookup(id: number): UnitInfo | undefined {
    const e = this.units.get(id);
    // the sim's max HP for the hit tiers (A3); units spawned this tick are not in this frame's map yet
    const u = this.simById.get(id) ?? this.sim.state.units.find((v) => v.id === id);
    if (e) return { side: e.side, card: e.card, x: e.x, ...(u ? { maxHp: u.maxHp } : {}), ...(e.shieldBp > 0 ? { shieldBp: e.shieldBp } : {}) };
    return u ? { side: u.side, card: u.card, x: u.x / MILLI_LU, maxHp: u.maxHp } : undefined;
  }

  /** World points of a side's four mounts (cached from the base view: world space, see createBase). */
  private mountPoints(side: Side): Pt[] {
    return this.bases[side].mountsLocal;
  }

  private anchor(a: Anchor): Pt {
    switch (a.k) {
      case 'world':
        return { x: a.x, y: a.y };
      case 'unit': {
        const e = this.units.get(a.id);
        if (!e) {
          const u = this.sim.state.units.find((v) => v.id === a.id);
          return { x: u ? u.x / MILLI_LU : SEAM_START_LU, y: -30 };
        }
        // everything that anchors on a unit follows its drawn body (A1), not its sim x
        const an = e.view.anchors;
        const f = facingOf(e.side);
        if (a.part === 'feet') return { x: e.drawX, y: e.y };
        if (a.part === 'head') return { x: e.drawX + an.head.x * f, y: e.y + an.head.y - 6 };
        return { x: e.drawX + an.hitCenter.x * f, y: e.y + an.hitCenter.y };
      }
      case 'base': {
        const cx = baseCenterX(a.side);
        const top = Math.min(-90, ...this.bases[a.side].mountsLocal.map((p) => p.y)) - 24;
        if (a.part === 'front') return { x: gateX(a.side) + (a.side === 0 ? -10 : 10), y: -44 };
        if (a.part === 'top') return { x: cx, y: top };
        return { x: cx, y: top * 0.45 };
      }
      case 'mount': {
        const p = this.mountPoints(a.side)[a.mount];
        return p ?? { x: baseCenterX(a.side), y: -80 };
      }
    }
  }

  /**
   * Where a blow lands on victim `v` (A5): the attacker's impact-frame tip (its reach, less the lunge taken back)
   * clamped into the front half of the victim's drawn body, at the tip's height (clamped to the body); for a shot,
   * or an attacker without a reach, the victim's surface facing the blow at its hit centre's height. `dir` is the
   * blow's world direction.
   */
  private contactAt(id: number, c: { from?: number; dir?: 1 | -1 }): Pt {
    const v = this.units.get(id);
    return v ? this.contactPoint(v, c.from, c.dir) : this.anchor({ k: 'unit', id, part: 'hit' });
  }

  /**
   * DROP2-TELLS: a melee unit's own weapon tip now: along the lane its impact-frame reach less the lunge taken back, at
   * the height its art holds the tool (the muzzle anchor); null for a unit with neither a reach nor a muzzle.
   */
  private weaponTip(id: number): Pt | null {
    const att = this.units.get(id);
    if (!att) return null;
    const f = facingOf(att.side);
    const m = att.view.anchors.muzzle;
    const r = att.melee ? att.reach : null;
    const muzzle = m.x !== 0 || m.y !== 0;
    if (!r && !muzzle) return null;
    // along the lane: the measured reach's tip (the impact frame's, less the lunge taken back); without one, the muzzle
    // anchor's x, which the art places at the tool's far end
    const x = r ? att.drawX + f * (r.tipLu - att.compSent * Math.max(0, r.lungeLu)) : att.drawX + f * m.x * 0.6;
    // its height: the muzzle anchor, where the art holds the tool (the Steam Driller's drill at chest height; the
    // impact frame's tip height sits low on a thrust, which drew the bit at the ground line), else the reach's
    const y = muzzle ? att.y + m.y : att.y - (r?.tipYLu ?? -att.view.anchors.hitCenter.y);
    return { x, y };
  }

  /**
   * DROP2-TELLS round 2: the Focus pip's height over a weapon tip `tip` (lu, negative is up): 13 lu up, but never within
   * 8 lu of the lower edge of the attacker's or the target's HP bar (at 844x390 the target's bar covered the numeral).
   */
  private focusPipY(tip: Pt, from: number, target: number): number {
    const barBottom = (id: number): number => {
      const e = this.units.get(id);
      return e ? e.y + e.view.anchors.head.y - 12 - overheadLift(e.view) + BAR_HEIGHT_PX / Math.max(0.0001, this.camera.scale) : -Infinity;
    };
    const lowest = Math.max(barBottom(from), barBottom(target));
    return Math.max(FOCUS_PIP_LIFT_LU, lowest + FOCUS_PIP_BAR_GAP_LU - tip.y);
  }

  private contactPoint(v: UnitEntry, from: number | undefined, dir: 1 | -1 | undefined): Pt {
    const an = v.view.anchors;
    const fv = facingOf(v.side);
    const att = from !== undefined ? this.units.get(from) : undefined;
    const d: 1 | -1 = dir ?? (att ? (v.drawX >= att.drawX ? 1 : -1) : fv === 1 ? -1 : 1);
    // the victim's extent toward the blow's source: its torso front when it faces the blow, else its back
    const b = v.body;
    const facesBlow = -d === fv;
    const extent = facesBlow ? (b?.torsoFront ?? (b ? b.front * 0.6 : v.sizeLu * 0.6)) : (b?.torsoBack ?? (b ? b.back : v.sizeLu * 0.6));
    const near = v.drawX - d * Math.max(4, Math.min(extent, v.sizeLu));
    const height = Math.max(10, -an.head.y);
    let x = near;
    let y = v.y + an.hitCenter.y;
    const r = att?.melee ? att.reach : null;
    if (att && r) {
      const tip = att.drawX + facingOf(att.side) * (r.tipLu - att.compSent * Math.max(0, r.lungeLu));
      // from the near surface to the centre line, along the blow
      const lo = Math.min(near, v.drawX);
      const hi = Math.max(near, v.drawX);
      x = Math.max(lo, Math.min(hi, tip));
      if (r.tipYLu !== undefined) y = v.y - Math.max(0.18 * height, Math.min(0.8 * height, r.tipYLu));
    }
    return { x, y };
  }

  private emit(ev: ViewEvent): void {
    for (const l of this.listeners) l(ev);
  }

  // ------------------------------------------------------------------------------------------
  // Action execution
  // ------------------------------------------------------------------------------------------

  private exec(a: ViewAction): void {
    switch (a.a) {
      case 'unitSpawn': {
        if (this.units.has(a.id)) return;
        this.createUnit(a.id, a.side, a.card, a.level, a.x);
        return;
      }
      case 'unitClip': {
        const e = this.units.get(a.id);
        if (!e || e.dying) return;
        if (a.clip === 'hit') {
          // A2: every hit shows on the victim: an additive reaction on top of whatever plays (attack, walk, idle),
          // scaled by its tier; the view decides whether to insert a hit pose or play the hit clip
          const cv = e.view as CombatView;
          e.hitDir = a.dir ?? (e.side === 0 ? -1 : 1);
          if (a.tier && typeof cv.react === 'function') {
            // queue item 40: the blow's kind keys the damage mark of a step it crosses
            cv.react(a.tier, e.hitDir, a.kind, a.effective === true);
            return;
          }
          if (a.kind) (e.view as DamageView).noteDamageBlow?.(a.kind, a.effective === true);
          if (e.oneShotLeftMs > 0) return; // views without `react`: never cut an attack or spawn short
        }
        if (a.clip === 'attack' && (a.attackIndex ?? 0) >= 1) {
          // R3: a second attacker never restarts the body clip; the view plays `attack_alt` (aimed, C2) or an accent
          const altAim = this.shotAim(e, a.targetId ?? 0, a.attackIndex ?? 1);
          (e.view as GaitView).playAlt?.({ ...(a.impactAtMs !== undefined ? { impactAtMs: a.impactAtMs } : {}), ...(altAim !== null ? { aimAt: altAim } : {}) });
          return;
        }
        if (a.clip === 'attack') {
          // item 44: a ranged shooter aims at its target: the variant that can start its shot, then the lean toward it
          // (held from shot to shot while the target stays the same)
          const variant = this.startAim(e, a.targetId ?? 0) ?? this.shoveVariant(e);
          const opts: { impactAtMs?: number; variant?: string; aimAt?: number } = {};
          if (a.impactAtMs !== undefined) opts.impactAtMs = a.impactAtMs;
          if (variant) opts.variant = variant;
          // art round W0 (contract C2): the variant's aimed clip drawn closest to the shot's launch angle
          const aimAt = this.shotAim(e, a.targetId ?? 0, 0);
          if (aimAt !== null) opts.aimAt = aimAt;
          e.view.play('attack', opts);
          this.updateAim(e);
          e.oneShotLeftMs = (a.impactAtMs ?? 0) + ONE_SHOT_MS.attackRecover;
          // A1: the variant now playing sets the stand-off (its tip and its lunge)
          if (e.melee) {
            const r = readReach(e.view);
            if (r) e.reach = r;
          }
        } else if (a.impactAtMs !== undefined) {
          if (e.aim) this.endAim(e);
          // A8: a pounce's ability clip holds its strike to the touch-down (the attack clip for the pouncers)
          e.view.play(a.clip, { impactAtMs: a.impactAtMs });
          e.oneShotLeftMs = a.impactAtMs + ONE_SHOT_MS.attackRecover;
        } else {
          // a stun, a hit clip or an ability cuts the attack: its aim ends (the view stands up again)
          if (e.aim) this.endAim(e);
          e.view.play(a.clip);
          e.oneShotLeftMs = a.clip === 'spawn' ? ONE_SHOT_MS.spawn : a.clip === 'hit' ? ONE_SHOT_MS.hit : a.clip === 'stun' ? ONE_SHOT_MS.stun : ONE_SHOT_MS.ability;
        }
        e.loopClip = null;
        return;
      }
      case 'unitDie': {
        const e = this.units.get(a.id);
        if (!e || e.dying) return;
        e.dying = true;
        e.aim = null;
        e.loopClip = null;
        e.bar.shown = false;
        // a knockback still in flight finishes its travel under the falling body (it used to pop by what was left of the
        // jump, up to about 20 lu, review A N2). WP4 kill hop: a body killed in its knockback's own tick is compacted out of
        // the sim before the view ever takes it at its new x (`syncUnits`), so it is taken there now: the eased jump then
        // draws it from where it stood (it jumped back toward its killer by the whole knockback and travelled to where it
        // had stood). Its view folds the hop into the death (`dieWith`): no corpse riding the arc up upright.
        if (e.kb && e.kb.tick === this.sim.state.tick) e.x = e.kb.toX;
        this.dropAura(e);
        const cv = e.view as UnitView & CombatView & ExtentView;
        if (!e.fort && a.dir !== undefined && typeof cv.dieWith === 'function') {
          // A4: a death with weight: the body falls along the killing blow and slides 10-25 lu with it (lighter
          // bodies and heavier blows further), lands with dust and a thud by its size, lies about 2 s and fades;
          // the ring, glyph and bar go at once
          const d = combatTuning(this.feel).death;
          const heavy = a.heavy === true;
          const tier = a.tier ?? 'medium';
          const lu = (d.slideLu[tier] ?? d.slideLu.medium) * (heavy ? d.heavySlideShare : 1);
          e.dieWith = true;
          e.dieLeftMs = d.lingerMs;
          cv.setGroundMarks?.(false);
          const size = a.size ?? bodySizeOf(e.def);
          if (e.air) {
            // item 57 C11: a dead flyer falls out of the sky and crashes onto the road (a row a little off the middle
            // per unit, so two wrecks do not stack); the view times the fall and says how far it has dropped
            // (`fallShare`), and it drifts on along the blow for as long as it falls
            const ground = crashRowOf(e.id);
            e.slide = { t: 0, ms: d.slideMs * CRASH_SLIDE_SHARE, lu: lu * CRASH_SLIDE_SHARE * a.dir, y0: e.y, dy: ground - e.y, fall: true };
            const dir = a.dir;
            cv.dieWith({ dir, tier, heavy, lieMs: d.lieMs, fadeMs: d.fadeMs, fallLu: ground - e.y, onLand: () => this.crashLanded(e.id, size, dir) });
            return;
          }
          e.slide = { t: 0, ms: d.slideMs, lu: lu * a.dir, y0: e.y, dy: -LYING_BACK_LU };
          cv.dieWith({ dir: a.dir, tier, heavy, lieMs: d.lieMs, fadeMs: d.fadeMs, onLand: () => this.bodyLanded(e.id, size, a.dir ?? 1) });
          return;
        }
        // a fort's rubble lingers a moment after the collapse (A16.14.8)
        e.dieLeftMs = e.fort ? FORT_RUBBLE_MS : this.feel.tuning.deathLingerMs;
        e.view.play('die');
        return;
      }
      case 'unitKnock': {
        const e = this.units.get(a.id);
        if (!e || e.dying || e.fort) return;
        // A2: the sim moved the unit in one tick; the view draws the jump over `ms` on an ease-out with a hop.
        // A view with `airborne` lets its frame lock go for the hop, so the offset carries the body; without it
        // only a jump the lock lets go of anyway (over 16 lu) is smoothed, as the lock already eases a small one
        const cv = e.view as CombatView;
        const k = combatTuning(this.feel).knockLift;
        // items 51/52: a shove's push is a slide on the feet (its furrows are the mapper's), not a hop
        const slide = this.mapper.sig.shoved.has(a.id);
        const lift = slide ? SHOVE_SLIDE_LIFT_LU : Math.max(k.minLu, Math.min(k.maxLu, Math.abs(a.dx) * k.share));
        if (typeof cv.airborne === 'function') {
          e.kb = { tick: this.sim.state.tick, dx: a.dx, t: 0, ms: a.ms, toX: this.knockToX(e, a.dx) };
          const size = bodySizeOf(e.def);
          const dir: 1 | -1 = a.dx < 0 ? -1 : 1;
          cv.airborne({ ms: a.ms, liftLu: lift, kind: 'knockback', tumble: !slide && size === 's' && Math.abs(a.dx) >= 20, onLand: () => this.landed(e.id, `knock.land.${size}`, dir) });
        } else if (Math.abs(a.dx) > KNOCK_LOCK_LU) {
          e.kb = { tick: this.sim.state.tick, dx: a.dx, t: 0, ms: a.ms, toX: this.knockToX(e, a.dx) };
        }
        return;
      }
      case 'unitStagger': {
        // F1 (items 51/52): a shove that pushes nobody: the victim reels on its feet and its swing breaks off (a view
        // without `stagger` takes it as a medium hit's reaction)
        const e = this.units.get(a.id);
        if (!e || e.dying || e.fort) return;
        const cv = e.view as CombatView;
        if (typeof cv.stagger === 'function') cv.stagger(a.dir, a.spoiled === true);
        else cv.react?.('medium', a.dir);
        return;
      }
      case 'kick': {
        // A3: a directional kick only for what the player can see
        const at = this.anchor(a.at);
        if (!this.camera.inView(at.x, 10)) return;
        const ct = combatTuning(this.feel);
        this.director.kick(a.px, a.dir, ct.kickGapMs, ct.kickFlipMs ?? 0);
        return;
      }
      case 'unitLeap': {
        // A8: the sim leaps in a straight line; the view draws the hop (U's `airborne`: take-off crouch, arc, landing
        // squash; its frame lock lets go, so the sim x carries the body) and lands it with dust and a thump
        const e = this.units.get(a.id);
        if (!e || e.dying || e.fort) return;
        const cv = e.view as CombatView;
        if (typeof cv.airborne !== 'function') return;
        const leap = { ...LEAP_DEFAULTS, ...(combatTuning(this.feel).leap ?? {}) };
        const dir: 1 | -1 = a.dx < 0 ? -1 : 1;
        cv.airborne({ ms: a.ms, liftLu: leapLift(a.dx, leap), kind: a.kind, tumble: false, onLand: () => this.landed(e.id, 'leap.land', dir) });
        return;
      }
      case 'clash':
        this.clashAt(a);
        return;
      case 'simSlowMo':
        // A8: the whole match slows for a beat only where the host's clock follows (offline, replays), never in a
        // live match (queue item 34: nothing may slow the shared clock), never with Reduce motion
        if (!this.timeScaleHost || this.live || this.settings.reduceMotion) return;
        this.simSlow.start(a.scale, a.ms, a.easeMs ?? 0);
        return;
      case 'unitFlash':
        this.units.get(a.id)?.view.flash(a.ms, a.color);
        return;
      case 'fortClip':
        this.units.get(a.id)?.fort?.fort.play(a.clip);
        return;
      case 'trapClip':
        this.trapViews.play(a.id, a.clip);
        return;
      case 'unitFreeze': {
        const e = this.units.get(a.id);
        const ms = this.director.hitstopMs(a.ms);
        if (!e || ms <= 0) return;
        // the timing contract (B5, A12 checklist 3): a unit whose own swing is still winding up is never held, or
        // its impact frame would land after the sim's hit (and after its sound and spark); it reacts without the
        // hold, and its own hit-stop at its impact holds the real impact frame (review A, B1)
        if (this.swingPending(a.id)) return;
        e.view.freeze(ms);
        if (a.jitterPx) {
          e.jitterLeftMs = ms;
          e.jitterPx = a.jitterPx;
        }
        return;
      }
      case 'cheer':
        for (const e of this.units.values()) {
          if (e.side !== a.side || e.dying) continue;
          e.view.play('victory');
          e.oneShotLeftMs = this.feel.tuning.cheerMs;
          e.loopClip = null;
        }
        return;
      case 'projectile':
        this.fireProjectile(a);
        return;
      case 'fx': {
        // A5: a blow's effects play where it lands on the victim's drawn body
        const tipOf = a.contact?.tip && a.contact.from !== undefined ? this.weaponTip(a.contact.from) : null;
        const at = tipOf ?? (a.contact && a.at.k === 'unit' ? this.contactAt(a.at.id, a.contact) : this.anchor(a.at));
        // Off-screen particles are not emitted (A17.7); zones and strikes still show when they matter.
        if (!this.nearView(at.x) && a.at.k !== 'base' && a.opts?.['durationMs'] === undefined) return;
        const handles: ParticleHandle[] = [];
        // the combat recipes read Lite and Reduce motion from their options (the effect cannot see the settings);
        // a fallen unit's bits start from its body's height (track U's `fx.bits` `heightLu`)
        const motion = this.fxMotion();
        const tall = a.effectId === 'fx.bits' && a.at.k === 'unit' ? this.units.get(a.at.id) : undefined;
        const height = tall ? { heightLu: Math.max(20, -tall.view.anchors.head.y) } : null;
        // DROP2-TELLS round 2: a Focus pip on the weapon tip keeps 8 lu under both troops' HP bars (`pipY`, lu from the tip)
        const pip = tipOf && a.effectId === 'fx.focus_heat' && a.at.k === 'unit' && a.contact?.from !== undefined ? this.focusPipY(tipOf, a.contact.from, a.at.id) : null;
        const opts = a.opts || motion || height || pip !== null ? { ...(a.opts ?? {}), ...(motion ?? {}), ...(height ?? {}), ...(pip !== null ? { pipY: pip } : {}) } : undefined;
        this.particles.emit(a.effectId, a.count, a.priority, at, {
          ...(a.spreadLu !== undefined ? { spreadLu: a.spreadLu } : {}),
          ...(opts ? { opts } : {}),
          out: handles,
        });
        // a contact point (A5: an arrow stuck where it hit) follows the body at its offset from the anchor
        if (a.follow && tipOf && a.contact?.from !== undefined) this.follow(handles, a.contact.from, 'hit', this.anchor({ k: 'unit', id: a.contact.from, part: 'hit' }));
        else if (a.follow && a.at.k === 'unit') this.follow(handles, a.at.id, a.at.part ?? 'hit', a.contact ? this.anchor(a.at) : at);
        // F1: over the bars and the glyphs (the pool returns the view to its own layer on its next emit)
        if (a.over) for (const h of handles) this.layers.bars.addChild(h.view.root);
        return;
      }
      case 'fxUnits': {
        // A capped buff glows on the side's `max` frontmost units (own-frame p high to low, ties to the
        // lower id), as the sim picks them (A2.9.6).
        const front = a.max !== undefined ? new Set(this.frontmostUnits(a.side, a.max)) : null;
        for (const e of this.units.values()) {
          if (e.side !== a.side || e.dying || !this.nearView(e.x)) continue;
          if (front && !front.has(e.id)) continue;
          if (a.roles && !(e.def && a.roles.includes(e.def.role))) continue;
          const at = this.anchor({ k: 'unit', id: e.id, part: 'hit' });
          const handles: ParticleHandle[] = [];
          this.particles.emit(a.effectId, 1, a.priority, at, { ...(a.opts ? { opts: a.opts } : {}), out: handles });
          this.follow(handles, e.id, 'hit', at);
        }
        return;
      }
      case 'fxFly': {
        const from = this.anchor(a.from);
        const target = this.hudTarget(a.to);
        const to = this.camera.screenToWorld(target.x, target.y);
        const t = this.feel.tuning;
        const travel = a.to === 'gold' ? t.coinTravelMs : t.xpTravelMs;
        for (let i = 0; i < a.count; i++) {
          const jitter = { x: from.x + (this.rng.next() - 0.5) * 16, y: from.y + (this.rng.next() - 0.5) * 10 };
          this.particles.fly(a.effectId, jitter, to, travel + i * t.coinStaggerMs, true, a.priority);
        }
        return;
      }
      case 'sound': {
        // A13 (A17.7): a world sound pans by its screen position and fades off view
        const place = a.x !== undefined ? this.soundPlace(a.x, a.noFade === true) : null;
        const db = (a.volumeDb ?? 0) + (place?.db ?? 0);
        this.director.sound(a.id, {
          ...(a.delayMs !== undefined ? { delayMs: a.delayMs } : {}),
          ...(a.gap ? { gap: a.gap } : {}),
          ...(a.climb ? { climb: a.climb } : {}),
          ...(a.priority !== undefined ? { priority: a.priority } : {}),
          ...(a.pitchBp !== undefined ? { pitchBp: a.pitchBp } : {}),
          ...(a.volumeDb !== undefined || db !== 0 ? { volumeDb: db } : {}),
          ...(place && place.pan !== 0 ? { pan: place.pan } : {}),
        });
        return;
      }
      case 'trauma':
        this.director.addTrauma(a.amount, a.dir, a.gap);
        return;
      case 'screenFlash':
        this.director.screenFlash(a.ms, a.color, a.alpha);
        return;
      case 'baseFlash': {
        const b = this.bases[a.side];
        b.flashLeftMs = Math.max(b.flashLeftMs, a.ms * (this.settings.reduceMotion ? 0.5 : 1));
        return;
      }
      case 'freeze':
        // a global freeze stops the match clock (`simFrozen`): never in a live match (queue item 34, item 38 A3),
        // whose clock both players share; its local hit-stops still play
        if (this.live) return;
        this.director.requestFreeze(a.ms, a.exempt);
        return;
      case 'slowMo':
        this.director.startSlowMo(a.scale, a.ms, a.easeMs ?? 0);
        return;
      case 'cameraPunch':
        if (!this.settings.reduceMotion) this.camera.punch(a.zoom, a.ms);
        return;
      case 'camera': {
        const at = this.anchor(a.at);
        if (a.outMs <= 0) {
          // A base falls (A17.4): always pan (500 ms) to it, then frame it and stay. The push is
          // capped so the whole collapse fits the lane band (a phone's band is shorter than the base:
          // there it eases back a little instead of cutting the toppling tower off).
          this.camera.lockOn(at.x);
          if (!this.settings.reduceMotion) {
            const L = this.camera.layout;
            const visible = (L.groundY - L.bandY) / Math.max(0.01, this.camera.scale);
            const zoom = Math.max(COLLAPSE_MIN_ZOOM, Math.min(a.zoom, visible / COLLAPSE_FRAME_LU));
            this.camera.pushTo({ x: at.x, y: at.y, zoom, inMs: a.inMs, holdMs: a.holdMs, outMs: a.outMs });
          }
          return;
        }
        // Your evolve frames your base from anywhere (MR-80): a pan and a push, at most 3 s, ended by any
        // camera input. The player keeps the camera when they are working it (a drag or Manual input
        // in the last 2 s) or their front is fighting near the camera centre: then the minimap base
        // flashes gold and the banner still drops. Reduce motion: no pan and no push, the flash only.
        const push = { x: at.x, y: at.y, zoom: a.zoom, inMs: a.inMs, holdMs: a.holdMs, outMs: a.outMs };
        if (a.at.k === 'base') {
          const framed = !this.settings.reduceMotion && !this.frontBusy() && this.camera.frameMoment(at.x, push);
          if (!framed || !this.camera.inView(at.x, -40)) this.evolveFlashAt[a.at.side] = this.nowMs;
          return;
        }
        if (this.settings.reduceMotion) return;
        this.camera.pushTo(push);
        return;
      }
      case 'duck':
        this.director.duck(a.db, a.ms);
        return;
      case 'musicCue': {
        this.director.musicCue(a.cue, a.fadeMs);
        // the result's stinger (the collapse's stinger beat, or at once without a collapse): the announcer says the
        // outcome with it (P7). It goes as a cue through `play`, which a live match's silent catch-up holds back
        // (`app/live/silence.ts` forwards no duck-typed method), and the audio service says it only where the
        // announcer is on and speaks the game's language (`announcerOn`: ANNOUNCER_LIVE and the English-only guard).
        const line = stingerLine(a.cue);
        if (line) this.audio.play(`announce_${line}`);
        return;
      }
      case 'musicTranspose':
        this.director.transpose(a.semitones);
        return;
      case 'musicLayer':
        this.director.musicLayer(a.layer, a.v);
        return;
      case 'intensity':
        this.director.addIntensity(a.amount);
        return;
      case 'number':
        this.numbers.show(a.kind, a.value, this.anchor(a.at), {
          important: a.important,
          ...(a.key !== undefined ? { key: a.key } : {}),
          ...(a.mergeMs !== undefined ? { mergeMs: a.mergeMs } : {}),
          ...(a.small ? { small: true } : {}),
          scale: this.camera.scale,
        });
        return;
      case 'turret':
        this.turretAction(a);
        return;
      case 'base': {
        const b = this.bases[a.side];
        if (a.op === 'hit') {
          b.view.hit();
          b.dressing?.hit();
        } else {
          this.startCollapse(b);
        }
        return;
      }
      case 'baseTreasury': {
        const b = this.bases[a.side];
        b.treasury = a.level;
        b.view.setTreasury(a.level);
        return;
      }
      case 'baseGlow': {
        const b = this.bases[a.side];
        b.glow = a.on;
        b.view.lastStandGlow(a.on);
        return;
      }
      case 'baseMorph': {
        const b = this.bases[a.side];
        b.age = a.age;
        b.view.morphTo(a.age, a.ms);
        b.dressing?.setAge(a.age, a.ms);
        b.mountsLocal = b.view.mountPoints();
        return;
      }
      case 'baseAscend':
        (this.bases[a.side].view as Partial<UpgradeBaseView>).ascend?.(a.ms);
        return;
      case 'baseMount':
        (this.bases[a.side].view as Partial<UpgradeBaseView>).mountBuilt?.(a.mount);
        return;
      case 'backdropWipe':
        this.backdrop.wipe(a.side, a.age, a.ms);
        return;
      case 'telegraph': {
        this.trackZone(a);
        const color = teamColor(this.settings.teamPreset, a.side);
        this.zones.telegraph(a.x, a.zone, color, a.ms);
        const kind = this.config.content.powers[a.power]?.effect.kind;
        // A strike's lock ring on its target, Suppress's jam marks on every enemy mount (A2.9.10).
        if (kind === 'strike' && a.targetId !== undefined) {
          const id = a.targetId;
          this.zones.lockTelegraph(() => this.targetAt(id)[0] ?? null, color, a.ms);
        }
        if (kind === 'suppress') {
          const foe: Side = a.side === 0 ? 1 : 0;
          for (const pt of this.mountPoints(foe)) this.zones.jam(pt.x, pt.y, color, a.ms, false);
        }
        // The art's decoration sizes itself by `zone` and loops for `durationMs` (WP4 recipe options).
        if (a.zone > 0) this.particles.emit('fx.telegraph_zone', 1, 3, { x: a.x, y: 0 }, { opts: { zone: a.zone, side: a.side, durationMs: a.ms } });
        return;
      }
      case 'jam': {
        const pt = this.mountPoints(a.side)[a.mount];
        if (pt && a.ms > 0) this.zones.jam(pt.x, pt.y, teamColor(this.settings.teamPreset, a.side === 0 ? 1 : 0), a.ms, true);
        return;
      }
      case 'phase':
        if (a.phase === 'overdrive') this.addScreenFx('fx.overdrive_frame');
        if (a.phase === 'siege') this.addScreenFx('fx.siege_vignette');
        return;
      case 'view':
        if (a.ev.t === 'emote' && a.ev.side !== this.mySide && this.emotesMuted()) return;
        if (a.ev.t === 'matchEnded') this.ended = true;
        this.emit(a.ev);
        return;
    }
  }

  /** Items 51/52: what the signature overlay reads and calls (units as drawn, layers, camera, motion, the pool). */
  private signatureHost(): SignatureHost {
    return {
      unit: (id) => this.units.get(id),
      units: () => this.units.values() as Iterable<SigUnit>,
      art: this.art,
      layers: { ground: this.layers.ground, bars: this.layers.bars, vfx: this.layers.vfx },
      scale: () => this.camera.scale,
      near: (x) => this.nearView(x),
      motion: () => ({ lite: this.preset === 'lite', reduce: this.settings.reduceMotion }),
      teamColor: (side) => teamColor(this.settings.teamPreset, side),
      tick: () => this.sim.state.tick,
      alpha: () => this.frameAlpha,
      barTop: (u) => u.y + u.view.anchors.head.y - 12 - overheadLift(u.view),
      barWidth: (u) => barWidthLu(u.sizeLu),
      extra: (visualId, side) => this.art.createUnit({ visualId, side, teamPreset: this.settings.teamPreset }),
      emitOn: (effectId, unitId, part, opts, priority) => {
        const e = this.units.get(unitId);
        if (!e || e.dying) return;
        const at = this.anchor({ k: 'unit', id: unitId, part });
        const motion = this.fxMotion();
        const handles: ParticleHandle[] = [];
        this.particles.emit(effectId, 1, priority, at, { opts: { ...opts, ...(motion ?? {}) }, out: handles });
        this.follow(handles, unitId, part, at);
      },
    };
  }

  /**
   * Items 51/52: a shove swing plays the card's heavier attack variant (the feel table's, else the last one the view
   * has); null keeps the view's own cycle.
   */
  private shoveVariant(e: UnitEntry): string | undefined {
    if (!this.mapper.sig.swingOf(e.id)?.shove) return undefined;
    const named = signatureTuning(this.feel).shoveVariant[e.card];
    if (named) return named;
    const attacks = (e.view as { motionInfo?: () => { attacks: string[] } }).motionInfo?.().attacks ?? [];
    return attacks.length > 1 ? attacks[attacks.length - 1] : undefined;
  }

  /** The Lite and Reduce motion flags the combat recipes read from their options (track U), or null for neither. */
  private fxMotion(): { lite?: number; reduce?: number } | null {
    const lite = this.preset === 'lite';
    const reduce = this.settings.reduceMotion;
    if (!lite && !reduce) return null;
    return { ...(lite ? { lite: 1 } : {}), ...(reduce ? { reduce: 1 } : {}) };
  }

  /**
   * WP4 kill hop: where a knockback put the unit (lu): its sim x now, or, once a death in the same tick has compacted it
   * out of the sim, where it was drawn from plus the jump.
   */
  private knockToX(e: UnitEntry, dx: number): number {
    const u = this.sim.state.units.find((v) => v.id === e.id);
    return u ? u.x / MILLI_LU : e.x + dx;
  }

  /**
   * A4: a falling body touched the ground (U's `dieWith` `onLand`): the landing beat of its size from the feel
   * config (`death.land.s` / `.m` / `.l`: dust, the thud, a kick for heavy bodies), at its drawn feet.
   */
  private bodyLanded(id: number, size: BodySize, dir: 1 | -1): void {
    const e = this.units.get(id);
    if (!e || this.gone) return;
    const out: ViewAction[] = [];
    this.mapper.rule(`death.land.${size}`, { at: { k: 'unit', id, part: 'feet' }, dir: { x: dir, y: 0.35 }, x: e.drawX, opts: { dir, size: SIZE_CODE[size] } }, out);
    this.execOwn(out, e.side);
  }

  /**
   * Item 57 C11: a dead flyer hit the ground: it now lies among the ground units, and the crash beat of its size plays at
   * its drawn feet (`death.crash.s` / `.m` / `.l`: dust and debris, a thud or a bang, a shake for the big craft).
   */
  private crashLanded(id: number, size: BodySize, dir: 1 | -1): void {
    const e = this.units.get(id);
    if (!e || this.gone) return;
    e.crashed = true;
    const sl = e.slide;
    if (sl?.fall) e.y = sl.y0 + sl.dy;
    const out: ViewAction[] = [];
    this.mapper.rule(`death.crash.${size}`, { at: { k: 'unit', id, part: 'feet' }, dir: { x: dir, y: 0.6 }, x: e.drawX, opts: { dir, size: Math.min(SIZE_CODE.l, SIZE_CODE[size] + 1) } }, out);
    this.execOwn(out, e.side);
  }

  /**
   * A2, A8: a hop touched down (U's `airborne` `onLand`): the landing beat `key` at its drawn feet (`leap.land`: a
   * pounce's dust and thump; `knock.land.<size>`: a knocked-back body's dust, and its thump for heavy bodies).
   */
  private landed(id: number, key: string, dir: 1 | -1): void {
    const e = this.units.get(id);
    if (!e || this.gone || e.dying) return;
    const out: ViewAction[] = [];
    this.mapper.rule(key, { at: { k: 'unit', id, part: 'feet' }, x: e.drawX, opts: { dir, size: SIZE_CODE[bodySizeOf(e.def)] } }, out);
    this.execOwn(out, e.side);
  }

  /** Runs a view-made beat's actions; its sounds take the player's priority when the unit is theirs (A13, as the mapper does). */
  private execOwn(out: ViewAction[], side: Side): void {
    for (const a of out) this.exec(a.a === 'sound' && a.priority === undefined && side === this.mySide ? { ...a, priority: 1 } : a);
  }

  /**
   * A6: the clash moment's part on screen, when the player can see it: the shake and the camera punch, a short hit-stop
   * on the engaged units near the contact (a unit in its wind-up keeps its swing on the sim's beat), and on wide screens
   * the lean-in toward the fight.
   */
  private clashAt(a: Extract<ViewAction, { a: 'clash' }>): void {
    if (!this.camera.inView(a.x, CLASH_VIEW_MARGIN_LU)) return;
    if (a.trauma > 0) this.director.addTrauma(a.trauma);
    if (a.punchZoom > 0 && !this.settings.reduceMotion) this.camera.punch(a.punchZoom, a.punchMs);
    const ms = this.director.hitstopMs(a.freezeMs);
    if (ms > 0) {
      for (const e of this.units.values()) {
        if (!e.engaged || e.dying || Math.abs(e.drawX - a.x) > CLASH_FREEZE_LU || this.swingPending(e.id)) continue;
        e.view.freeze(ms);
      }
    }
    if (a.lean) this.leanIn(a.x);
  }

  /**
   * True while a living unit's attack 0 winds up in the sim (its impact tick still ahead): a hit-stop then would carry
   * its impact frame past the sim's impact tick (the timing contract), so no local freeze holds it. A unit the blow
   * killed keeps its hold (its swing never lands; the sim leaves the dead unit's last impact tick as it was).
   */
  private swingPending(id: number): boolean {
    const st = this.sim.state;
    const u = this.simById.get(id) ?? st.units.find((v) => v.id === id);
    return u !== undefined && u.hp > 0 && (u.attacks[0]?.impactTick ?? 0) > st.tick;
  }

  /**
   * A6: on a wide screen the camera leans in a little toward a big fight (about 1.08x for 3 s), by MR-80's rules: only
   * while it follows (never while the player works it: a drag, a held pointer or power, Manual input), ended by any
   * camera input, and never with Reduce motion (`Camera.lean`).
   */
  private leanIn(x: number): void {
    const lean = clashRules(this.feel).lean;
    if (this.settings.reduceMotion || this.camera.viewLu < lean.minViewLu) return;
    this.camera.lean({ x, y: CLASH_LEAN_FOCUS_Y, zoom: lean.zoom, inMs: lean.inMs, holdMs: lean.holdMs, outMs: lean.outMs });
  }

  /**
   * A13 (A17.7): where a world sound at x sits: its pan by its screen position (±`SOUND_PAN_EDGE` at the screen edges)
   * and its fade beyond the view (1 dB per 50 lu past the edge, at most 12 dB; `noFade`: none).
   */
  private soundPlace(x: number, noFade: boolean): { pan: number; db: number } {
    const L = this.camera.layout;
    const half = Math.max(1, L.width / 2);
    const sx = this.camera.worldToScreen(x, 0).x;
    const pan = Math.max(-1, Math.min(1, (sx - half) / half)) * SOUND_PAN_EDGE;
    let db = 0;
    if (!noFade) {
      const r = this.camera.viewRange();
      const beyond = Math.max(0, r.left - x, x - r.right);
      db = -Math.min(SOUND_FADE_MAX_DB, beyond / SOUND_FADE_LU_PER_DB);
    }
    return { pan: Math.round(pan * 100) / 100, db: Math.round(db * 10) / 10 };
  }

  /**
   * A7: the battle ambience bed follows the fight (track S's `setBattleAmbience`, duck-typed on the audio service):
   * about every 250 ms the engaged units' share (12 or more: full), 0 while paused, once the match ended and at
   * teardown. Sent every time, not only on change: a level sent before the audio unlocks is dropped.
   */
  private updateAmbience(): void {
    const amb = this.audio as AudioService & { setBattleAmbience?: (level: number) => void };
    if (typeof amb.setBattleAmbience !== 'function' || this.nowMs - this.ambienceAt < AMBIENCE_EVERY_MS) return;
    this.ambienceAt = this.nowMs;
    let n = 0;
    // nothing before the battle has run (the title screen's battlefield) or while it is paused or over
    if (this.started && !this.paused && !this.ended) for (const e of this.units.values()) if (e.engaged && !e.dying) n++;
    const level = Math.round(Math.min(1, n / AMBIENCE_FULL_UNITS) * 100) / 100;
    this.ambienceSent = level;
    amb.setBattleAmbience(level);
  }

  private hudTarget(to: 'gold' | 'xp'): Pt {
    const L = this.camera.layout;
    const set = to === 'gold' ? this.hudAnchors.gold : this.hudAnchors.xp;
    if (set) return set;
    return to === 'gold' ? { x: L.width * 0.07, y: L.trayY + L.trayH * 0.5 } : { x: L.width * 0.2, y: L.topBarH * 0.72 };
  }

  private addScreenFx(effectId: string): void {
    const L = this.camera.layout;
    const fx = this.art.createEffect(effectId, { width: L.width, height: L.height });
    this.playScreenFx(fx);
    this.layers.screenFx.addChild(fx.root);
    this.screenFx.push(fx);
  }

  /**
   * (Re)starts a screen-space effect over the whole canvas: placed by its top-left corner and fitted by
   * `width` / `height` in CSS px (the art's screen-effect convention, WP4 `screenFit` recipes).
   */
  private playScreenFx(fx: EffectView): void {
    const L = this.camera.layout;
    fx.playAt({ x: 0, y: 0 }, { width: L.width, height: L.height });
  }

  /** Keeps particles on unit `id` (offset kept from where they were emitted) until they end or it dies. */
  private follow(handles: readonly ParticleHandle[], id: number, part: Follower['part'], at: Pt): void {
    for (const h of handles) this.followers.push({ h, id, part, dx: h.view.root.x - at.x, dy: h.view.root.y - at.y });
  }

  private updateFollowers(): void {
    if (this.followers.length === 0) return;
    this.followers = this.followers.filter((f) => {
      if (!this.particles.isLive(f.h)) return false;
      const e = this.units.get(f.id);
      if (!e || e.dying) {
        // No effect outlasts its meaning (A12 checklist 10): a status ends with its unit.
        this.particles.stop(f.h);
        return false;
      }
      const p = this.anchor({ k: 'unit', id: f.id, part: f.part });
      f.h.view.root.position.set(p.x + f.dx, p.y + f.dy);
      return true;
    });
  }

  // ------------------------------------------------------------------------------------------
  // Units
  // ------------------------------------------------------------------------------------------

  private ensureUnit(u: Readonly<UnitState>): UnitEntry {
    return this.units.get(u.id) ?? this.createUnit(u.id, u.side, u.card, u.level, u.x / MILLI_LU);
  }

  private createUnit(id: number, side: Side, card: CardId, level: number, x: number): UnitEntry {
    const def = this.config.content.units[card];
    void this.askDamage(def?.age);
    const skin = this.config.sides[side].skins[card];
    // Walls, towers and camps (A16.14.8) draw through the fort view when the art provides one.
    const fortKind = def?.fort?.kind;
    const fort = fortKind && this.art.createFort ? new FortUnitView(this.art.createFort({ visualId: def.visualId, side, teamPreset: this.settings.teamPreset, kind: fortKind })) : undefined;
    if (fort) withMotion(fort.fort, this.viewMotion());
    const view: UnitView =
      fort ??
      this.art.createUnit({
        visualId: def?.visualId ?? `unit.${card}`,
        ...(skin ? { skin } : {}),
        side,
        teamPreset: this.settings.teamPreset,
      });
    // the damage spots are filed by the age that draws the unit: a card of the merged Future may be a Cosmic one (item 15)
    void this.askDamage((view as UnitView & { artAge?: AgeId | null }).artAge ?? undefined);
    const air = def?.tags.includes(AIR_TAGS) ?? false;
    const sizeLu = def ? this.config.content.economy.sizes[def.size] : 24;
    const e: UnitEntry = {
      id,
      side,
      card,
      def,
      view,
      air,
      sizeLu,
      level,
      x,
      y: 0,
      bar: newBar(),
      shieldBp: 0,
      stunned: false,
      frozen: false,
      gait: newGait(),
      refSpeed: ((def?.speed ?? 70) * (this.config.content.economy.marchSpeedBp ?? 10000)) / 10000,
      walkMs: 0,
      dying: false,
      dieLeftMs: 0,
      jitterLeftMs: 0,
      jitterPx: 0,
      loopClip: null,
      oneShotLeftMs: 0,
      aura: null,
      stage: { x: 0, v: 0 },
      drawX: x,
      engaged: false,
      engagedSent: false,
      spread: 0,
      rowV: 0,
      rowFrom: 0,
      rowTo: 0,
      crowded: false,
      stageMode: 'free',
      // A1: only a melee attack 0 (it stops the unit, A2.7) is staged against its target
      melee: !fort && !!def?.attacks[0] && def.attacks[0].projectile === undefined,
      reach: null,
      body: undefined,
      reachRetry: 0,
      offSent: 0,
      compSent: 0,
      impactTick: 0,
      kb: null,
      slide: null,
      dieWith: false,
      pose: {
        x,
        y: 0,
        facing: facingOf(side),
        hpBp: 10000,
        shieldBp: 0,
        stunned: false,
        frozen: false,
        alpha: 1,
        levelTrim: levelTrim(level),
        roleGlyph: def?.group ?? 'infantry',
      },
    };
    if (fort) {
      e.fort = fort;
      e.fortStart = this.sim.state.tick;
    } else {
      // R7: one seed per unit (idle phase, jitter, hover phase); the id offsets its attack variants (R4)
      (view as GaitView).setIdentity?.({ id, seed: (id ^ this.config.seed) >>> 0 });
      withMotion(view, this.viewMotion());
      this.councilMarks.unit(view, side, card, this.sim.state.sides[side].research);
    }
    // it starts on the row the staging gives it among the units on the field (A1; refined every frame), kept as its
    // sticky row so the next frame's staging does not move it at once (review A, N5)
    if (fort) e.y = FORT_ROW_LU;
    else {
      const input = this.stageInput(false);
      input.push({ id, side, x, air, fort: false, sizeLu, target: null, reach: null, body: null, impactTick: undefined, rangeLu: undefined, guardDown: false });
      e.y = stage(input, this.stageRows, this.feel.tuning.contact ?? CONTACT_DEFAULTS).row.get(id) ?? 0;
      this.stageRows.set(id, e.y);
    }
    this.layers.units.addChild(view.root);
    if ((def?.group === 'legendary' || (skin && this.config.content.skins[skin]?.rarity === 'legendary')) && PRESETS[this.preset].legendaryAuras) {
      // A white glow around the whole figure: centred on the hit centre, sized by the figure's height.
      const radius = auraRadius(view);
      const aura = this.art.createEffect('fx.legendary_aura', { radius, side });
      e.aura = aura;
      this.placeAura(e);
      aura.playAt({ x: aura.root.x, y: aura.root.y }, { radius, side });
      this.layers.units.addChild(aura.root);
    }
    this.units.set(id, e);
    // queue item 40: a damage step plays its burst and sound here (views without damage have no hook)
    if (!fort) (view as DamageView).onDamageStep?.((ev: DamageStepInfo) => this.damage.step(e, ev));
    this.writePose(e);
    return e;
  }

  private placeAura(e: UnitEntry): void {
    if (!e.aura) return;
    const c = e.view.anchors.hitCenter;
    e.aura.root.position.set(e.drawX + c.x * facingOf(e.side), e.y + c.y);
  }

  private dropAura(e: UnitEntry): void {
    if (!e.aura) return;
    e.aura.destroy();
    e.aura = null;
  }

  private destroyUnit(e: UnitEntry): void {
    this.dropAura(e);
    e.view.destroy();
  }

  private syncUnits(alpha: number, gameDt: number): void {
    const st = this.sim.state;
    this.simById.clear();
    // the whole field first: a unit created below (`ensureUnit`) takes its first row among all of it (review A, N5);
    // the map also says which units live this frame
    for (const u of st.units) this.simById.set(u.id, u);
    for (const u of st.units) {
      const e = this.ensureUnit(u);
      if (e.dying) continue;
      e.x = (u.prevX + (u.x - u.prevX) * Math.min(1, Math.max(0, alpha))) / MILLI_LU;
      // A2: during the knockback's own tick the unit is taken at its new sim x at once; the knockback's eased
      // offset then draws it from where it stood (`placeDrawn`), so the jump never shows as a one-tick slide
      if (e.kb && e.kb.tick === st.tick) e.x = u.x / MILLI_LU;
      // R1: the walk follows the measured velocity (toward the enemy; negative walks back), smoothed. S1: the velocity
      // as drawn (the sim's plus the staging offset's), so a walk that slows into its stand-off or speeds up out of one
      // keeps its feet planted
      const drawnV = tickVelocity(u.x, u.prevX, facingOf(u.side), MILLI_LU) + facingOf(u.side) * e.stage.v;
      stepGait(e.gait, u.mode === 'attack' ? 0 : drawnV, e.refSpeed, gameDt);
      if (!e.fort) {
        // one argument object for every unit and frame (the view reads it and keeps nothing; W1-head frame-time gate)
        this.gaitArg.speedLuPerS = e.gait.v;
        (e.view as GaitView).setGait?.(this.gaitArg);
      }
      e.stunned = false;
      e.frozen = false;
      for (const s of u.statuses) {
        if (s.kind === 'stun') {
          e.stunned = true;
          if (s.frozen) e.frozen = true;
        }
      }
      const hpBp = u.maxHp > 0 ? Math.floor((u.hp * 10000) / u.maxHp) : 0;
      e.shieldBp = u.maxHp > 0 ? Math.floor(((u.shield + u.innateShield) * 10000) / u.maxHp) : 0;
      if (e.fort && u.fort) {
        // The Siege switch moves the decay clock to the Siege start (A16.14.2): keep the cracks already shown.
        if (e.fortDecayFrom !== undefined && e.fortDecayFrom !== u.fort.decayFromTick && u.fort.done) e.fortDecayCarry = e.fortDecayShown ?? 0;
        e.fortDecayFrom = u.fort.decayFromTick;
        const scaffoldMs = scaffoldMsFor(this.config.content, st.sides[u.side]?.research.owned ?? []);
        const pose = fortPoseOf(u, st.tick, e.fortStart ?? st.tick, st.phase === 'siege', scaffoldMs, {
          decayCarryBp: e.fortDecayCarry ?? 0,
          targetAlive: (id) => st.units.some((x) => x.id === id && x.hp > 0),
          mintPayouts: this.config.content.forts[u.card]?.mint?.payouts,
        });
        e.fortDecayShown = pose.decayBp;
        e.fort.setFortState(pose);
        // A crumble stage breaks off with its own sound (A16.14.8: at 66%, 33% and 12%). A scaffold stands
        // at 50% HP by rule, so the stage counts only once the fort is complete, and the completion itself
        // sets it silently.
        const stage = u.fort.done ? fortCrumble(hpBp) : 0;
        if (u.fort.done && e.fortDone && stage > (e.fortStage ?? 0) && gameDt > 0) this.exec({ a: 'sound', id: FORT_SOUNDS.crumble, gap: { key: FORT_SOUNDS.crumble, gapMs: 200 } });
        e.fortStage = stage;
        e.fortDone = u.fort.done;
      }
      stepBar(e.bar, hpBp, e.shieldBp, gameDt, this.feel.tuning.ghostHoldMs, this.feel.tuning.ghostDrainMs);
    }
    const rows = this.stageUnits(gameDt);
    const rowSpeed = this.feel.tuning.rowEaseLuPerSec;
    for (const e of [...this.units.values()]) {
      if (!e.dying && !this.simById.has(e.id)) {
        // Removed without a death event (for example a replay seek): drop it quietly.
        this.destroyUnit(e);
        this.units.delete(e.id);
        continue;
      }
      if (e.dying) {
        e.dieLeftMs -= gameDt;
        // a view running its own death (A4 `dieWith`) says when the body has faded; the linger is the backstop
        const faded = e.dieWith && (e.view as UnitView & ExtentView).finished === true;
        if (e.dieLeftMs <= 0 || faded) {
          this.destroyUnit(e);
          this.units.delete(e.id);
          continue;
        }
      } else {
        const target = rows.get(e.id);
        if (target !== undefined) {
          // item 57 R5: a row change eases in and out (a spring at most as fast as the old constant slide)
          if (Math.abs(target - e.rowTo) > 0.5) {
            e.rowFrom = e.y;
            e.rowTo = target;
          }
          const st = this.rowScratch;
          st.x = e.y;
          st.v = e.rowV;
          springOffset(st, target, ROW_HALF_LIFE_MS, gameDt, rowSpeed);
          e.y = st.x;
          e.rowV = st.v;
        }
        this.updateLoopClip(e, gameDt);
      }
      if (e.jitterLeftMs > 0) e.jitterLeftMs -= gameDt;
      this.placeDrawn(e, gameDt);
      // items 51/52: a raider ducks and weaves past the shooter it runs by (200 ms, in the depth rows; view only)
      e.weave = e.dying ? null : this.sigOverlay.weaveOf(e, this.sim.state.tick, this.frameAlpha);
      this.writePose(e);
      // item 44: an aiming shooter leans toward its target as drawn this frame (a walking target, a knockback, its row)
      if (e.aim && !e.dying) {
        if (this.simById.get(e.id)?.mode !== 'attack') this.endAim(e);
        else this.updateAim(e);
      }
      e.view.update(gameDt);
      // R8: a Legendary's footfalls shake the camera a little (inside the A12 caps)
      const steps = (e.view as GaitView).drainFootfalls?.() ?? 0;
      if (steps > 0 && e.def?.group === 'legendary' && !e.dying) this.director.addTrauma(0.02 * steps, undefined, { key: `step${e.id}`, gapMs: 120 });
      if (e.aura) {
        this.placeAura(e);
        e.aura.root.zIndex = e.view.root.zIndex - 1;
        e.aura.update(gameDt);
        if (e.aura.done) {
          e.aura.playAt({ x: e.aura.root.x, y: e.aura.root.y }, { radius: auraRadius(e.view), side: e.side });
          this.placeAura(e);
        }
      }
    }
  }

  /**
   * A1 contact staging (`contact.ts`): where every unit is drawn this frame. Each melee attacker's target
   * comes from the sim (attack 0 in `attack` mode on a living unit), each unit's reach and body from its
   * view; the solver's offsets are eased (a spring: 90 ms half-life into contact, 75 ms out of it, at most
   * 170 lu/s) in game time, so a hit-stop, a pause or slow motion hold them too. Returns the target depth
   * rows. View-only: nothing reaches the sim, and the minimap and power zones keep the sim x.
   */
  private stageUnits(gameDt: number): Map<number, number> {
    const r = stage(this.stageInput(true), this.stageRows, this.feel.tuning.contact ?? CONTACT_DEFAULTS);
    // items 51/52: linked formation members in neighbouring rows, the Legion's shell in its two (drop-1 content only)
    this.sigOverlay.stage(r.row, r.pairs, gameDt, r.engaged);
    this.stageRows = r.row;
    for (const e of this.units.values()) {
      // a falling body stays where it was drawn (its slide along the blow is A4's)
      if (e.dying) continue;
      e.engaged = r.engaged.has(e.id);
      // item 57 C6: a melee unit in contact stands in its ready loop between swings (views with one)
      const inContact = e.engaged && e.melee;
      if (inContact !== e.engagedSent) {
        e.engagedSent = inContact;
        (e.view as CombatView).setEngaged?.(inContact);
      }
      const target = r.offset.get(e.id) ?? 0;
      e.stageMode = stageModeOf(e.stageMode, e.engaged, r.approach.has(e.id), e.stage.x, target);
      if (e.stageMode === 'engaged') springOffset(e.stage, target, STAGE_ENGAGE_HALF_LIFE_MS, gameDt, STAGE_MAX_SPEED);
      else if (e.stageMode === 'approach') springOffset(e.stage, target, STAGE_APPROACH_HALF_LIFE_MS, gameDt, STAGE_MAX_SPEED);
      else if (e.stageMode === 'release') {
        // S1: the stand-off of a fight that ended stays while the unit stands (its follow-through plays on the spot),
        // then eases out at half the unit's own walking speed as it walks on, so it walks on at no more than 1.5x its
        // pace for a moment (its walk retimes to match) instead of dashing back to its sim x
        if (e.gait.walking) springOffset(e.stage, target, STAGE_RELEASE_HALF_LIFE_MS, gameDt, Math.min(STAGE_MAX_SPEED, e.refSpeed * STAGE_RELEASE_SPEED_SHARE));
        else e.stage.v = 0;
      } else springOffset(e.stage, target, STAGE_RELEASE_HALF_LIFE_MS, gameDt, STAGE_MAX_SPEED);
      const comp = r.comp.get(e.id) ?? 0;
      if (Math.abs(comp - e.compSent) > 1e-3) {
        e.compSent = comp;
        (e.view as CombatView).setLungeComp?.(comp);
      }
    }
    this.spreadCrowd(gameDt);
    return r.row;
  }

  /** Item 57 R1: same-side units at one x are fanned out in the order the staging draws them (presentation only, `crowdSpread.ts`). */
  private spreadCrowd(gameDt: number): void {
    const list = this.crowdList;
    list.length = 0;
    for (const e of this.units.values()) {
      if (e.dying || e.fort) continue;
      const b = e.body;
      // who is crowded goes by the torso; how far apart they are drawn goes by the drawn body (REVIEW step 2 round 2),
      // its idle frame capped near its size so a held-out pike or lance does not fling the crowd wide
      const width = b && b.torsoFront !== undefined && b.torsoBack !== undefined ? b.torsoFront + b.torsoBack : e.sizeLu;
      const frame = b ? b.front + b.back : e.sizeLu;
      const widthLu = Math.max(e.sizeLu * 0.6, width);
      const spreadLu = Math.max(widthLu, e.sizeLu, Math.min(frame, e.sizeLu * CROWD_FRAME_CAP));
      list.push({ id: e.id, side: e.side, x: e.x, stagedX: e.x + e.stage.x, air: e.air, widthLu, spreadLu, free: e.stageMode === 'free', crowded: e.crowded });
    }
    const targets = crowdTargets(list);
    for (const e of this.units.values()) {
      if (e.dying) continue;
      const t = targets.get(e.id);
      e.crowded = t !== undefined;
      e.spread = stepSpread(e.spread, t ?? 0, gameDt);
    }
  }

  /**
   * What is drawn (A1, A2, A4): the interpolated sim x, plus the eased staging offset, minus what is left of a
   * knockback's jump (an ease-out over `knockMs`, so the unit lands where the sim put it about 170 ms later), plus
   * a falling body's slide along the killing blow.
   */
  private placeDrawn(e: UnitEntry, gameDt: number): void {
    let off = e.stage.x;
    const kb = e.kb;
    if (kb) {
      kb.t += gameDt;
      if (kb.t >= kb.ms) e.kb = null;
      else off -= kb.dx * (1 - easeOut3(kb.t / kb.ms));
    }
    const sl = e.slide;
    if (sl) {
      sl.t = Math.min(sl.ms, sl.t + gameDt);
      const k = easeOut3(sl.t / sl.ms);
      off += sl.lu * k;
      if (sl.fall) {
        // C11: the fall follows the view's own clock (gravity, the impact beat); a view without one drops on an ease-in
        const share = (e.view as FallView).fallShare?.() ?? (sl.t / sl.ms) ** 2;
        e.y = sl.y0 + sl.dy * Math.max(0, Math.min(1, e.crashed ? 1 : share));
      } else if (sl.dy !== 0) {
        // the settle back in depth waits for the body's fall (a view that says when it falls), so an upright troop does
        // not glide back through its stagger above its own landing dust (WP4 request death-fling-lift); a smoothstep,
        // so a quick fall still eases in and out (its peak is half an out-cubic's)
        const fallen = (e.view as FallView).settleShare?.();
        e.y = sl.y0 + sl.dy * (fallen === null || fallen === undefined ? k : smoothstep(fallen));
      }
    }
    // items 51/52: a closed legionary gathers toward its shell's middle (view only)
    e.drawX = e.x + off + e.spread + this.sigOverlay.gatherOf(e.id);
  }

  /**
   * The staging's view of the field: every living unit at its interpolated sim x, each melee attacker with its
   * target (attack 0 in `attack` mode on a living unit, as the sim has it). `ask`: refresh reaches and bodies.
   */
  private stageInput(ask: boolean): StageUnit[] {
    // reused every frame (the staging keeps nothing but its rows between frames): no allocation per unit
    const input = this.stageBuf;
    input.length = 0;
    for (const e of this.units.values()) {
      if (e.dying) continue;
      const u = this.simById.get(e.id);
      // a pouncer in its leap flies over the line (A8): no stand-off, no spread until it lands
      if (!u || u.mode === 'leap') continue;
      if (ask) this.refreshReach(e);
      let target: number | null = null;
      if (e.melee && !e.air && u.mode === 'attack') {
        const tid = u.attacks[0]?.targetId ?? -1;
        const t = tid > 0 ? this.units.get(tid) : undefined;
        if (t && !t.dying && (this.simById.get(tid)?.hp ?? 0) > 0) target = tid;
      }
      // the sim clears a swing's impact tick once it lands; the view keeps the last one, so a pair in lockstep
      // stays a mirror exchange between its swings (no breathing in and out)
      const it = u.attacks[0]?.impactTick ?? 0;
      if (it > 0) e.impactTick = it;
      // every field present from the start and never deleted (an object that loses a field turns slow in V8, and the
      // staging reads these objects many times a frame)
      const su = (e.su ??= { id: e.id, side: e.side, x: e.x, air: e.air, fort: !!e.fort, sizeLu: e.sizeLu, target: null, reach: null, body: null, impactTick: undefined, rangeLu: undefined, guardDown: false });
      su.x = e.x;
      su.air = e.air;
      su.target = target;
      su.reach = e.reach;
      su.body = e.body ?? null;
      // C6: a view with a ready loop lowers its guard between swings (no guard room in the staging)
      su.guardDown = e.melee && (e.view as CombatView).hasReadyLoop?.() === true;
      // S1: a melee unit walking up to a foe stages on its approach (the sim parks it at its range from the foe), for
      // the swing its view will show next (the attack variants reach differently), so the duel starts on that stand-off
      const range = e.melee && !e.air ? e.def?.attacks[0]?.range : undefined;
      if (range !== undefined && u.mode !== 'attack') {
        su.rangeLu = range;
        if (ask && e.reach !== null) {
          const next = readReach(e.view);
          if (next) su.reach = e.reach = next;
        }
      } else su.rangeLu = undefined;
      su.impactTick = e.impactTick > 0 ? e.impactTick : undefined;
      input.push(su);
    }
    return input;
  }

  /** Asks a view for its reach and body until its sheet answers (every `REACH_RETRY_FRAMES` while it loads). */
  private refreshReach(e: UnitEntry): void {
    if (e.fort) return;
    // item 38 B0: the view's contact data changed (its tracked torso and head came in): read the reach and body again
    const rev = (e.view as { contactRevision?: number }).contactRevision;
    if (rev !== undefined && rev !== e.contactRev) {
      e.contactRev = rev;
      if (e.body) e.body = undefined;
      if (e.reach) e.reach = null;
      e.reachRetry = 0;
    }
    const wantBody = e.body === undefined || e.body === null;
    const wantReach = e.melee && e.reach === null;
    if (!wantBody && !wantReach) return;
    if (e.reachRetry > 0) {
      e.reachRetry--;
      return;
    }
    if (wantBody) e.body = readBody(e.view);
    if (wantReach) e.reach = readReach(e.view);
    if (e.body === null || (e.melee && e.reach === null)) e.reachRetry = REACH_RETRY_FRAMES;
  }

  private updateLoopClip(e: UnitEntry, gameDt: number): void {
    if (e.oneShotLeftMs > 0) {
      e.oneShotLeftMs -= gameDt;
      // a unit the sim walks on (its target died, it spawned) gets its walk at once: the view lets
      // an attack's follow-through give way after the impact hold (ANIM_SPEC review M1)
      if (e.oneShotLeftMs > 0 && !e.gait.walking) return;
      e.oneShotLeftMs = 0;
    }
    const want: LoopClip | null = e.stunned ? null : e.gait.walking ? 'walk' : 'idle';
    if (want === null) {
      if (e.loopClip !== null) {
        e.view.play('stun', { loop: true });
        e.loopClip = null;
      }
      return;
    }
    const gaitView = typeof (e.view as GaitView).setGait === 'function';
    const walkMs = walkDurationForSpeed(e.gait.v || e.refSpeed);
    if (want !== e.loopClip) {
      e.view.play(want, want === 'walk' ? { loop: true, durationMs: walkMs } : { loop: true });
      e.loopClip = want;
      e.walkMs = want === 'walk' ? walkMs : 0;
    } else if (want === 'walk' && !gaitView && Math.abs(walkMs - e.walkMs) > e.walkMs * 0.12) {
      // views without `setGait` (procedural) re-size their walk when the speed changes (no restart)
      e.view.play('walk', { loop: true, durationMs: walkMs });
      e.walkMs = walkMs;
    }
  }

  private writePose(e: UnitEntry): void {
    const p = e.pose;
    const jitter = e.jitterLeftMs > 0 ? ((this.rng.next() * 2 - 1) * e.jitterPx) / Math.max(0.0001, this.camera.scale) : 0;
    // A1: a view with the hook keeps its root on the sim x (the R2 frame lock plants the feet against it) and
    // adds the presentation offset after the lock; any other view simply draws at the drawn x
    const off = e.drawX - e.x;
    const cv = e.view as CombatView;
    if (typeof cv.setOffsetX === 'function') {
      p.x = e.x + jitter;
      if (Math.abs(off - e.offSent) > 1e-3) {
        e.offSent = off;
        cv.setOffsetX(off);
      }
    } else {
      p.x = e.drawX + jitter;
    }
    const w = e.weave;
    p.y = e.y + (w ? w.dy : 0) - rowStepLift(e);
    if (w || e.view.root.scale.y !== 1) e.view.root.scale.set(w ? 1 + 0.05 * w.duck : 1, w ? 1 - 0.09 * w.duck : 1);
    p.hpBp = e.bar.hpBp;
    p.shieldBp = e.shieldBp;
    p.stunned = e.stunned;
    p.frozen = e.frozen;
    p.alpha = e.dying ? Math.min(1, e.dieLeftMs / 300) : 1;
    if (this.config.lead) {
      const led = this.ledId(e.side) === e.id;
      if (led) p.led = true;
      else if (p.led) delete p.led;
    }
    e.view.setPose(p);
    // forts stand behind every unit row, so the troops at a wall read in front of it; a unit in melee contact
    // draws in front of idle units in (nearly) the same row (A1); a fallen body behind the living near its row, so
    // the winner walking on passes in front of it instead of standing in it (review A, N7)
    // a drop-3 Overrun rig passes in front of the troops it runs down
    const zBias = e.dying ? -LYING_Z_LU : this.sigOverlay.ridesOver(e) ? RIDE_Z_LU : e.engaged ? ENGAGED_Z_LU : 0;
    // a crashed flyer's wreck sorts among the ground units (C11); a falling one stays in front of them
    e.view.root.zIndex = e.fort ? FORT_Z + (e.id % 1000) : depthZ(e.y + (w ? w.dy : 0) + zBias, e.air && !e.crashed, e.id);
  }

  /** `setGait`'s argument, reused (`syncUnits`). */
  private readonly gaitArg = { speedLuPerS: 0 };
  /** `frontInputs`' list and the objects it reuses. */
  private readonly frontBuf: { side: Side; x: number; air: boolean }[] = [];
  private readonly frontPool: { side: Side; x: number; air: boolean }[] = [];

  /**
   * The living troops' sides and x, for the front lines (a list reused on every call, several a frame: read it before
   * the next call; W1-head frame-time gate: no allocation per unit per call).
   */
  private frontInputs(): readonly { side: Side; x: number; air: boolean }[] {
    const out = this.frontBuf;
    out.length = 0;
    // forts are never the front (A16.14.2: the camera follows the troops)
    for (const e of this.units.values()) {
      if (e.dying || e.fort) continue;
      const o = (this.frontPool[out.length] ??= { side: 0, x: 0, air: false });
      o.side = e.side;
      o.x = e.x;
      o.air = e.air;
      out.push(o);
    }
    return out;
  }

  private drawBars(scale: number): void {
    // In a crowd only the bars that matter show (audit #18): each side's front units, and any unit
    // hit a moment ago (its ghost is still up). Small fights show every damaged bar.
    const front = this.frontIds(BAR_FRONT_UNITS);
    const crowd = this.units.size > BAR_CROWD_UNITS;
    // the frame's bars in reused objects (W1-head frame-time gate: no allocation per bar per frame)
    const draws = this.barDraws;
    const pool = this.barPool;
    draws.length = 0;
    const put = (x: number, y: number, widthLu: number, bar: BarState, color: number, alpha: number): void => {
      const i = draws.length;
      const d = (pool[i] ??= { x: 0, y: 0, widthLu: 0, bar, color: 0, alpha: 1 });
      d.x = x;
      d.y = y;
      d.widthLu = widthLu;
      d.bar = bar;
      d.color = color;
      d.alpha = alpha;
      draws.push(d);
    };
    for (const e of this.units.values()) {
      if (e.dying || !e.bar.shown || !e.view.root.visible) continue;
      const recent = e.bar.holdMs > 0 || e.bar.ghostBp > e.bar.hpBp || e.shieldBp > 0;
      if (crowd && !recent && !front.has(e.id)) continue;
      put(e.drawX, e.y + e.view.anchors.head.y - 12 - overheadLift(e.view), barWidthLu(e.sizeLu), e.bar, teamColor(this.settings.teamPreset, e.side), 1);
    }
    // the first-contact warm-up: one bar a speck wide, nearly transparent, below the ground line, for one frame, so the
    // bars' Graphics sets up its GPU data before the first hit instead of on it
    if (this.barWarm) put((this.viewL + this.viewR) / 2, WARMUP_Y_LU, 1, WARM_BAR, teamColor(this.settings.teamPreset, this.mySide), 0.012);
    this.bars.draw(draws, scale);
  }

  /** The frame's bars and the objects they reuse (`drawBars`). */
  private readonly barDraws: BarDraw[] = [];
  private readonly barPool: BarDraw[] = [];
  /** `frontIds`' lists and set, reused every frame. */
  private readonly frontLists: [UnitEntry[], UnitEntry[]] = [[], []];
  private readonly frontSet = new Set<number>();

  /** Ids of the `n` frontmost ground units of each side (a set reused every frame: read it before the next call). */
  private frontIds(n: number): Set<number> {
    const bySide = this.frontLists;
    bySide[0].length = 0;
    bySide[1].length = 0;
    for (const e of this.units.values()) if (!e.dying && !e.air) bySide[e.side].push(e);
    const out = this.frontSet;
    out.clear();
    bySide[0].sort((a, b) => b.x - a.x);
    bySide[1].sort((a, b) => a.x - b.x);
    for (const list of bySide) for (let i = 0; i < n && i < list.length; i++) out.add((list[i] as UnitEntry).id);
    return out;
  }

  private drawShadows(): void {
    const g = this.shadows;
    g.clear();
    if (!g.visible) return;
    for (const e of this.units.values()) {
      // a body lying after `dieWith` keeps the view's own contact shadow; its ring went at death (A4)
      const falling = e.dying && e.air && e.slide?.fall === true && !e.crashed;
      if (!e.view.root.visible || e.fort || (e.dying && e.dieWith && !falling)) continue;
      const a = e.dying && !falling ? 0.2 * Math.min(1, e.dieLeftMs / 300) : 0.24;
      const w = e.sizeLu * 0.62 + 6;
      const x = e.drawX;
      if (falling && e.slide) {
        // C11: the shadow of a falling craft grows and darkens on the road where it will hit
        const s = e.slide.dy !== 0 ? Math.max(0, Math.min(1, (e.y - e.slide.y0) / e.slide.dy)) : 1;
        const ground = e.slide.y0 + e.slide.dy;
        g.ellipse(x, ground + 2, w * (0.7 + 0.35 * s), 4 + 2 * s).fill({ color: 0x000000, alpha: a * (0.5 + 0.9 * s) });
        continue;
      }
      if (e.air) {
        g.ellipse(x, 4, w * 0.7, 4).fill({ color: 0x000000, alpha: a * 0.5 });
        continue;
      }
      // A team-coloured ground disc under every unit, so the two armies read apart in a crowd.
      const team = teamColor(this.settings.teamPreset, e.side);
      const fade = e.dying ? Math.min(1, e.dieLeftMs / 300) : 1;
      g.ellipse(x, e.y + 1, w * 1.08, 7).fill({ color: team, alpha: 0.34 * fade });
      g.ellipse(x, e.y + 1, w * 1.08, 7).stroke({ color: team, width: 1.6, alpha: 0.7 * fade });
      g.ellipse(x, e.y + 1, w * 0.8, 4.5).fill({ color: 0x000000, alpha: a });
    }
  }

  // ------------------------------------------------------------------------------------------
  // Projectiles
  // ------------------------------------------------------------------------------------------

  /**
   * Queue item 44: a ranged attack 0 aims at its target (`aim.ts`). The aim lasts while the unit keeps attacking that
   * target, so the view holds its lean from shot to shot (a new target re-aims from the lean it has; `endAim` stands it
   * up). Returns the attack variant to play when the one the view would play next cannot start this shot (a level pose
   * for an arc, a raised staff at a unit in front); undefined keeps the view's own cycle. Views without the aim hooks
   * (procedural stand-ins, forts) never aim.
   */
  private startAim(e: UnitEntry, targetId: number): string | undefined {
    const kind = shotKindOf(e.def?.attacks[0]);
    const v = e.view as AimView;
    const info = kind && !e.fort && targetId !== 0 && typeof v.aimInfo === 'function' && typeof v.aimLean === 'function' ? v.aimInfo() : null;
    if (!kind || !info) {
      if (e.aim) this.endAim(e);
      return undefined;
    }
    if (e.aim && e.aim.targetId === targetId) e.aim.maxLean = info.maxLeanDeg;
    else e.aim = { targetId, kind, maxLean: info.maxLeanDeg };
    const now = v.aimNow?.(0);
    const to = this.aimPoint(targetId, e.side);
    if (!now || !to) return undefined;
    const lineAt = lineDeg({ x: e.view.root.x + now.x, y: e.view.root.y + now.y }, to, facingOf(e.side));
    if (lineAt === null) return undefined;
    return pickAimVariant(info.variants, info.next, kind, lineAt, info.maxLeanDeg) ?? undefined;
  }

  /**
   * Queue item 44: leans an aiming shooter toward its target as drawn now (`aim.ts` `leanFor`; no allocation per frame),
   * every frame while it aims: in the wind-up, at the shot and between shots. A target that is gone stands it up.
   */
  private updateAim(e: UnitEntry): void {
    const aim = e.aim;
    if (!aim) return;
    const v = e.view as AimView;
    const now = v.aimNow?.(0);
    let lean = 0;
    if (now && !now.omni) {
      let tx: number;
      let ty: number;
      const t = aim.targetId > 0 ? this.units.get(aim.targetId) : undefined;
      if (t && !t.dying) {
        tx = t.drawX;
        ty = t.y + t.view.anchors.hitCenter.y;
      } else if (aim.targetId === -1) {
        tx = gateX(e.side === 0 ? 1 : 0);
        ty = BASE_AIM_Y_LU;
      } else {
        tx = Number.NaN;
        ty = Number.NaN;
      }
      const lineAt = lineDegXY(e.view.root.x + now.x, e.view.root.y + now.y, tx, ty, facingOf(e.side));
      // the clip's drawn weapon, which is what this decides: the body's own turns (the aim lean, a hit reaction's tilt,
      // a knockback) are left out, so the lean never chases a passing reaction
      if (lineAt !== null) lean = leanFor(aim.kind, lineAt, now.drawnDeg, aim.maxLean);
    }
    v.aimLean?.(lean);
  }

  /** Queue item 44: the aim ends (a stun, a hit clip, an ability, the unit walks on or retargets to nothing): the view stands up again. */
  private endAim(e: UnitEntry): void {
    e.aim = null;
    (e.view as AimView).aimLean?.(0);
  }

  /**
   * Art round W0 (contract C2): the launch angle a shot of `attackIndex` at `targetId` asks of the shooter's weapon
   * (`aim.ts` `aimWantDeg`, degrees above the facing direction), from where the weapon is drawn now to where the shot is
   * aimed. The view plays the aimed clip of its attack variant drawn closest to it, and the lean covers the rest. Null
   * (the base clip, as before) for a view without the aim hooks, a fort, a melee or emitting attack, or a target not in
   * front. Called once per attack, never per frame.
   */
  private shotAim(e: UnitEntry, targetId: number, attackIndex: number): number | null {
    if (e.fort || targetId === 0) return null;
    const kind = shotKindOf(attackAt(e.def, attackIndex));
    const now = kind ? (e.view as AimView).aimNow?.(attackIndex) : null;
    const to = now && !now.omni ? this.aimPoint(targetId, e.side) : null;
    if (!kind || !now || !to) return null;
    const lineAt = lineDeg({ x: e.view.root.x + now.x, y: e.view.root.y + now.y }, to, facingOf(e.side));
    return lineAt === null ? null : aimWantDeg(kind, lineAt);
  }

  /** Where a shot at `targetId` is aimed as drawn: a unit's hit centre, the base's aim point (-1); null when gone. */
  private aimPoint(targetId: number, side: Side): Pt | null {
    if (targetId > 0) {
      const t = this.units.get(targetId);
      return t && !t.dying ? { x: t.drawX, y: t.y + t.view.anchors.hitCenter.y } : null;
    }
    return targetId === -1 ? { x: gateX(side === 0 ? 1 : 0), y: BASE_AIM_Y_LU } : null;
  }

  private fireProjectile(a: Extract<ViewAction, { a: 'projectile' }>): void {
    let toY = -30;
    let toX = a.toX;
    if (a.targetId > 0) {
      const t = this.units.get(a.targetId);
      if (t) {
        toY = t.y + t.view.anchors.hitCenter.y;
        // the shot flies to the body as drawn (A1): the sim's aim point plus the target's drawn offset
        toX += t.drawX - t.x;
      }
    } else if (a.targetId === -1 && a.side !== null) {
      toY = BASE_AIM_Y_LU;
    }
    const to = { x: toX, y: toY };
    // item 44: where the shot leaves and which way, from the shooter's drawn weapon
    const shot = this.shotStart(a, to);
    const from = shot.from;
    if (a.visualId.startsWith('fx.')) {
      this.particles.emit(a.visualId, 1, 2, from, { opts: { toX: to.x, toY: to.y, ms: a.travelMs, side: a.side ?? 0 } });
      return;
    }
    if (!a.visualId) return;
    const side = a.side ?? 0;
    const key = `${a.visualId}|${side}`;
    const view = this.projectilePool.get(key)?.pop() ?? this.art.createProjectile(a.visualId, side);
    const aimed = view as EffectView & AimedFlight;
    if (shot.path && typeof aimed.flyAimed === 'function') aimed.flyAimed(from, to, a.travelMs, shot.path);
    else view.fly(from, to, a.travelMs, a.arc);
    this.layers.projectiles.addChild(view.root);
    const old = this.projectiles.get(a.pid);
    if (old) this.releaseProjectile(old);
    // A8: the shot homes to its target as drawn (a walking target, its staging, a knockback), see `updateProjectiles`
    const t = a.targetId > 0 ? this.units.get(a.targetId) : undefined;
    this.projectiles.set(a.pid, { key, view, ...(t ? { home: { t: 0, ms: Math.max(1, a.travelMs), target: a.targetId, x0: t.drawX, y0: t.y, ax: 0, ay: 0 } } : {}) });
  }

  /**
   * Queue item 44: where a shot leaves and how it flies. From a unit view with the aim hooks: the weapon as drawn
   * this frame (its body's offsets, frame lock, lean, reaction) and a path that leaves along the drawn weapon
   * (`aim.ts` `pathFor`; null keeps the view's own straight line or classic arc). A call strike comes in from the
   * sky on the caller's side instead of out of the caller. Everything else: `projectileOrigin`.
   */
  private shotStart(a: Extract<ViewAction, { a: 'projectile' }>, to: Pt): { from: Pt; path: { launchDeg: number; path: ShotPath } | null } {
    const index = a.attackIndex ?? 0;
    const e = a.from > 0 ? this.units.get(a.from) : undefined;
    if (e) {
      const atk = attackAt(e.def, index);
      const own = firesVisual(atk, a.visualId);
      // (the aim carries on after the shot while the unit keeps attacking this target: the lean holds, no rocking)
      if (!own && e.def?.abilities.some((ab) => ab.kind === 'callStrike')) {
        const f = facingOf(e.side);
        return { from: { x: to.x - f * STRIKE_FROM_DX_LU, y: STRIKE_FROM_Y_LU }, path: { launchDeg: STRIKE_LAUNCH_DEG, path: 'ballistic' } };
      }
      // drop 3: a deck drone's shot leaves the drone
      const drone = index > 0 ? this.sigOverlay.deckMuzzle(e.id) : null;
      if (drone) return { from: drone, path: null };
      const now = (e.view as AimView).aimNow?.(index);
      if (now) {
        const from = { x: e.view.root.x + now.x, y: e.view.root.y + now.y };
        return { from, path: aimedPath(e.view, atk, a.visualId, index, from, to, facingOf(e.side)) };
      }
    }
    return { from: this.projectileOrigin(a.from, a.side, index), path: null };
  }

  private projectileOrigin(from: number, side: Side | null, attackIndex = 0): Pt {
    if (from > 0) {
      const e = this.units.get(from);
      if (e) {
        // R4: the playing variant's impact-frame muzzle (or the rider / MG anchor); the static anchor otherwise
        const m = (e.view as GaitView).muzzleNow?.(attackIndex) ?? e.view.anchors.muzzle;
        return { x: e.drawX + m.x * facingOf(e.side), y: e.y + m.y };
      }
    }
    const turret = decodeTurretSource(from);
    if (turret) {
      // item 44: the turret's live muzzle where its view has one (the barrel's tip, turned with the aim and its kick;
      // docs/requests/done/wp5-turret-muzzle-anchor.md), else a point near the mount
      const mp = (this.turrets.get(`${turret.side}:${turret.mount}`)?.view as (TurretView & TurretMuzzle) | undefined)?.muzzlePoint?.();
      if (mp) return { x: mp.x, y: mp.y };
      const p = this.mountPoints(turret.side)[turret.mount];
      if (p) return { x: p.x + facingOf(turret.side) * 10, y: p.y - 6 };
    }
    return { x: side === null ? SEAM_START_LU : gateX(side), y: -40 };
  }

  /**
   * Flies the shots. A8: a shot at a unit homes to it as drawn: the view flies its own path from the muzzle to where
   * the target was drawn at the shot, and the root takes the target's drawn move since then, in proportion to the
   * flight (none at the muzzle, all of it at the impact), so the shot lands on the body the sim's hit lands on.
   */
  private updateProjectiles(gameDt: number): void {
    for (const [pid, p] of this.projectiles) {
      const h = p.home;
      // views that place their root every update overwrite it; the others keep it: take last frame's share off first
      if (h) {
        p.view.root.x -= h.ax;
        p.view.root.y -= h.ay;
      }
      p.view.update(gameDt);
      if (h) {
        h.t += gameDt;
        const t = this.units.get(h.target);
        if (t) {
          const k = Math.min(1, h.t / h.ms);
          h.ax = (t.drawX - h.x0) * k;
          h.ay = (t.y - h.y0) * k;
        }
        p.view.root.x += h.ax;
        p.view.root.y += h.ay;
      }
      if (p.view.done) {
        this.releaseProjectile(p);
        this.projectiles.delete(pid);
      }
    }
  }

  private releaseProjectile(p: ProjectileEntry): void {
    p.view.root.parent?.removeChild(p.view.root);
    let list = this.projectilePool.get(p.key);
    if (!list) this.projectilePool.set(p.key, (list = []));
    if (list.length < 48) list.push(p.view);
    else p.view.destroy();
  }

  // ------------------------------------------------------------------------------------------
  // Turrets and bases
  // ------------------------------------------------------------------------------------------

  /**
   * A destroyed base (A11, A12): the art collapses with a seed from match data and reports its beats
   * (the break, the biggest landing); the feel follows on those beats in game time, so a global freeze,
   * slow motion or a 2x speed keeps sound, camera and pieces together. Art without the hooks collapses
   * its own way and the tuning's default beats drive the feel.
   */
  private startCollapse(b: BaseEntry): void {
    if (b.collapse) return;
    const bc = this.feel.tuning.baseCollapse;
    const material = bc.materials[b.age] ?? 'stone';
    const view = b.view as BaseView & Partial<CollapseBaseView>;
    let beats: CollapseBeats = { breakMs: bc.breakMs, landMs: bc.landMs, material };
    if (typeof view.collapseWith === 'function') {
      const st = this.sim.state;
      const r = view.collapseWith({ seed: collapseSeed(this.config.seed, b.side, st.outcome?.tick ?? st.tick) });
      // kept by reference: the art may refine its landing beat during the build-up
      beats = r.material ? r : { ...r, material };
    } else {
      view.collapse();
    }
    b.collapse = { t: 0, beats, fired: new Set() };
    const d = b.dressing as (BaseDressingView & Partial<CollapseDressing>) | undefined;
    if (d && typeof d.collapseAt === 'function') d.collapseAt(beats.breakMs);
    else d?.collapse();
  }

  /** Fires the collapse beats that are due (game time: frozen during the hit-stop, slowed by slow motion). */
  private updateCollapses(gameDt: number): void {
    for (const b of this.bases) {
      const c = b.collapse;
      if (!c) continue;
      c.t += gameDt;
      const due: ['break' | 'stinger' | 'land', number][] = [
        ['break', c.beats.breakMs],
        ['stinger', c.beats.breakMs + this.feel.tuning.baseCollapse.stingerDelayMs],
        ['land', c.beats.landMs],
      ];
      for (const [beat, at] of due) {
        if (c.fired.has(beat) || c.t < at) continue;
        c.fired.add(beat);
        const reduce = this.settings.reduceMotion;
        for (const a of this.mapper.collapseBeat(beat, b.side, c.beats.material)) {
          // Reduce motion: no hit-stop, slow motion, shake, flash or camera punch; the calm collapse
          // keeps its dust and its sounds.
          if (reduce && (a.a === 'freeze' || a.a === 'slowMo' || a.a === 'trauma' || a.a === 'screenFlash' || a.a === 'baseFlash' || a.a === 'cameraPunch')) continue;
          this.exec(a);
        }
      }
    }
  }

  private createBase(side: Side): BaseEntry {
    const age = this.ageOf(side);
    // The base skin of every age (save v14, PLAN 2c): the base's troop-system skin (`base.future@crystal_spire`,
    // A5.8) or else the side's cosmetic base skin of that age; the provider resolves each age's own, so the
    // base morphs between them on an evolve (an age whose skin has no model draws its plain base).
    const view = this.art.createBase({ age, skins: baseSkinsOf(this.config.sides[side]), side, teamPreset: this.settings.teamPreset });
    // The art contract (WP4 base views): the root sits on the gate at ground level and the art
    // mirrors itself for side 1; `mountPoints()` are already in the root's parent (world) space.
    // Mirroring the root here as well flipped side 1 back and pushed side 0 half off screen.
    view.root.position.set(gateX(side), 0);
    this.layers.structures.addChild(view.root);
    withMotion(view, this.viewMotion());
    const s = this.sim.state.sides[side];
    const crumble = crumbleStage(s.baseHp, s.baseMaxHp);
    if (crumble > 0) view.setCrumble(crumble);
    if (s.treasury > 0) view.setTreasury(s.treasury);
    const glow = s.lastStand === 'armed' || s.lastStand === 'charging';
    if (glow) view.lastStandGlow(true);
    // A18.9.4: the side's flags, decorations and base skin, attached to the base (both sides see them)
    const look = this.config.sides[side].look;
    const dressing = look ? this.art.createBaseDressing?.({ age, side, look, teamPreset: this.settings.teamPreset, base: view }) : undefined;
    if (dressing) withMotion(dressing, this.viewMotion());
    return { side, view, age, crumble, treasury: s.treasury, glow, flashLeftMs: 0, mountsLocal: view.mountPoints(), ...(dressing ? { dressing } : {}) };
  }

  private syncBases(gameDt: number): void {
    // a base still waiting for its opening sheet once the battle runs (the app's art wait gave up, or a host runs the
    // sim at once) is drawn now, by its stand-in while the sheet loads, and made again from the sheet when it lands
    if (this.started || this.sim.state.tick > 0) {
      for (const side of [0, 1] as const) if (this.bases[side].pending) this.swapBase(side, this.bases[side].age);
    }
    for (const b of this.bases) {
      const s = this.sim.state.sides[b.side];
      const crumble = crumbleStage(s.baseHp, s.baseMaxHp);
      if (crumble !== b.crumble) {
        b.crumble = crumble;
        b.view.setCrumble(crumble);
      }
      if (s.treasury !== b.treasury) {
        b.treasury = s.treasury;
        b.view.setTreasury(s.treasury);
      }
      const glow = s.lastStand === 'armed' || s.lastStand === 'charging';
      if (glow !== b.glow) {
        b.glow = glow;
        b.view.lastStandGlow(glow);
      }
      // War Council III wall courses (queue item 12; inert on live content)
      this.councilMarks.base(b.view, b.side, s.research, b.age, gameDt, s.baseHp > 0 && !b.collapse);
      if (b.flashLeftMs > 0) {
        b.flashLeftMs -= this.paused ? 0 : Math.max(gameDt, 16);
        const f = this.flashFilter();
        if (f) b.view.root.filters = b.flashLeftMs > 0 ? [f] : [];
      }
      b.view.update(gameDt);
      b.dressing?.update(gameDt);
    }
  }

  /** The brightening filter for base flashes, or null where filters are unavailable (tests). */
  private flashFilter(): ColorMatrixFilter | null {
    if (this.baseFlashFilter === undefined) {
      try {
        const f = new ColorMatrixFilter();
        f.brightness(1.9, false);
        this.baseFlashFilter = f;
      } catch {
        this.baseFlashFilter = null;
      }
    }
    return this.baseFlashFilter;
  }

  private turretAction(a: Extract<ViewAction, { a: 'turret' }>): void {
    const key = `${a.side}:${a.mount}`;
    switch (a.op) {
      case 'buildStart': {
        const e = this.turretEntry(a.side, a.mount, a.card);
        e.view.play('build');
        return;
      }
      case 'built': {
        const prev = this.turrets.get(key);
        const e = this.turretEntry(a.side, a.mount, a.card);
        if (prev !== e) e.view.play('build');
        else e.view.play('idle');
        return;
      }
      case 'sell': {
        const e = this.turrets.get(key);
        if (!e || e.selling) return;
        e.selling = true;
        e.view.play('sell');
        return;
      }
      case 'replace': {
        const prev = this.turrets.get(key);
        if (prev && prev.card !== a.card) {
          prev.view.play('modernise');
          this.leavingTurrets.push({ view: prev.view, leftMs: 600 });
          this.turrets.delete(key);
        }
        const e = this.turretEntry(a.side, a.mount, a.card);
        // the new turret grows out of the old one's light (A2.8 Modernise); plain build otherwise
        const up = e.view as Partial<UpgradeTurretView>;
        if (prev && prev.card !== a.card && up.modernisedIn) up.modernisedIn();
        else e.view.play('build');
        return;
      }
      case 'fire': {
        const e = this.turrets.get(key);
        if (!e) return;
        if (a.targetId !== undefined) {
          this.trackTurretTarget(e, a.targetId, true);
          // the sim names a turret's target only when it fires: a new target's first shot turns the barrel at once in
          // the views that can (`snapAim`, docs/requests/done/item44-turret-aim-point.md); later shots find it there
          if (a.targetId !== e.lastTarget) (e.view as TurretView & TurretMuzzle).snapAim?.();
          e.lastTarget = a.targetId;
        }
        e.view.play('fire');
        return;
      }
    }
  }

  /**
   * Queue item 44: turns a turret's barrel toward its target as drawn, every frame, so its repeat shots leave a barrel
   * that already points there. `aimAt(x)` aims at the ground under x, which points the barrel down at a flyer above the
   * mount, so a flyer is aimed at only by a view that takes a point (`aimAtPoint`, docs/requests/done/item44-turret-aim-point.md).
   * `atShot` reads the live muzzle's height again (at a shot; otherwise the last reading, so tracking allocates nothing).
   */
  private trackTurretTarget(e: TurretEntry, targetId: number, atShot = false): void {
    if (targetId <= 0) return;
    const u = this.units.get(targetId);
    if (!u || u.dying) return;
    const v = e.view as TurretView & TurretMuzzle;
    const tx = u.drawX;
    const ty = u.y + u.view.anchors.hitCenter.y;
    if (typeof v.aimAtPoint === 'function') {
      v.aimAtPoint(tx, ty);
      return;
    }
    const x0 = e.view.root.x;
    if (atShot || e.muzzleDy === undefined) {
      const mp = v.muzzlePoint?.();
      e.muzzleDy = mp ? mp.y - e.view.root.y : Number.NaN;
    }
    const my = e.view.root.y + e.muzzleDy;
    if (u.air || ty <= my + 1) {
      // `aimAt` can only aim at the ground (a barrel turned down at a flyer's shadow): level is the closest it comes
      v.aimAt(x0 + facingOf(e.side) * TURRET_LEVEL_AIM_LU);
      return;
    }
    // `aimAt` aims from the barrel's pivot at the ground under x: aim through the ground point on the line from the
    // muzzle's height to the target's body, so the barrel points at the body the shot flies to (about 4 degrees higher
    // on the top mounts than aiming at the feet); a view without a live muzzle aims at the feet
    v.aimAt(Number.isFinite(my) ? x0 + ((tx - x0) * -my) / (ty - my) : tx);
  }

  private turretEntry(side: Side, mount: number, card: CardId): TurretEntry {
    const key = `${side}:${mount}`;
    const cur = this.turrets.get(key);
    if (cur && cur.card === card) return cur;
    if (cur) {
      cur.view.destroy();
      this.turrets.delete(key);
    }
    const def = this.config.content.turrets[card];
    const skin = this.config.sides[side].skins[card];
    const look = { visualId: def?.visualId ?? `turret.${card}`, ...(skin ? { skin } : {}) };
    const view = this.art.createTurret({ ...look, side, teamPreset: this.settings.teamPreset });
    const p = this.mountPoints(side)[mount] ?? { x: baseCenterX(side), y: -80 };
    view.root.position.set(p.x, p.y);
    view.root.scale.x = side === 1 ? -1 : 1;
    this.layers.structures.addChild(view.root);
    withMotion(view, this.viewMotion());
    const e: TurretEntry = { side, mount, card, view, selling: false, outdated: false };
    this.turrets.set(key, e);
    this.mapper.setTurretCard(side, mount, card);
    this.watchTurret(e, look);
    return e;
  }

  private syncTurrets(gameDt: number): void {
    const st = this.sim.state;
    for (const side of [0, 1] as const) {
      const s = st.sides[side];
      const pts = this.mountPoints(side);
      for (let m = 0; m < 4; m++) {
        const t = s.turrets[m] ?? null;
        const key = `${side}:${m}`;
        let e = this.turrets.get(key);
        if (t) {
          if (!e || e.card !== t.card) e = this.turretEntry(side, m, t.card);
          const outdated = side === this.mySide && (this.config.content.ages[t.age]?.index ?? 0) < (this.config.content.ages[this.ages[s.ageIndex] ?? 'stone']?.index ?? 0);
          if (outdated !== e.outdated) {
            e.outdated = outdated;
            e.view.setOutdated(outdated);
          }
          if (t.state === 'selling' && !e.selling) {
            e.selling = true;
            e.view.play('sell');
          }
          const p = pts[m];
          const fall = this.bases[side].collapse ? (this.bases[side].view as Partial<CollapseBaseView>).mountPose?.(m) : undefined;
          if (fall) {
            // the turret rides its piece of the collapsing base and breaks where it lands
            e.view.root.position.set(fall.x, fall.y);
            e.view.root.rotation = fall.rotation;
            if (fall.landed && !e.wrecked) {
              e.wrecked = true;
              e.view.play('sell');
            }
          } else if (p) {
            e.view.root.position.set(p.x, p.y);
          }
          if (!fall && this.bases[side].collapse && !e.wrecked && this.bases[side].collapse!.t >= this.bases[side].collapse!.beats.breakMs) {
            e.wrecked = true;
            e.view.play('sell');
          }
        } else if (e) {
          e.view.destroy();
          this.turrets.delete(key);
          this.mapper.setTurretCard(side, m, null);
          e = undefined;
        }
        // item 44: the barrel follows the turret's target as drawn, so it already points there when it fires
        if (e && t && !e.selling && !e.wrecked) this.trackTurretTarget(e, t.attack.targetId);
        e?.view.update(gameDt);
        if (e && t) this.councilMarks.turret(e.view, side, t, gameDt);
      }
    }
    if (this.leavingTurrets.length > 0) {
      for (const l of this.leavingTurrets) {
        l.leftMs -= gameDt;
        l.view.update(gameDt);
        if (l.leftMs <= 0) l.view.destroy();
      }
      this.leavingTurrets = this.leavingTurrets.filter((l) => l.leftMs > 0);
    }
  }

  private updateMarkers(realDt: number, scale: number): void {
    const s = this.sim.state.sides[this.mySide];
    // No markers on the title backdrop (the battle waits behind Play) or after the end.
    if (this.ended || !this.started) {
      this.markers.update(realDt, scale, null);
      return;
    }
    this.markers.update(realDt, scale, {
      gold: Math.floor(s.gold / 1000),
      points: this.mountPoints(this.mySide),
      mountsOwned: s.mountsOwned,
      occupied: [0, 1, 2, 3].map((m) => (s.turrets[m] ?? null) !== null),
      // The training match teaches the first mount only; the "New slot" offer waits for match 2, which
      // teaches it (FTUE audit 2026-10-01 #6: it showed from the first second of match 1).
      nextCost: s.mountsOwned < 4 && this.config.format !== 'tutorial' ? (this.config.content.economy.mountCosts[s.mountsOwned] ?? null) : null,
      color: teamColor(this.settings.teamPreset, this.mySide),
    });
  }

  /** Game-time delta of the last frame (tests). */
  get lastGameDt(): number {
    return this.frameGameDt;
  }
}

/**
 * Optional unit view hooks (WP4 atlas views, ANIM_SPEC R1-R8; duck-typed, so the art contract stays
 * unchanged and views without them keep working).
 */
/** Item 57 C11 (atlas unit views): how far a crashing flyer has fallen (0 in the air, 1 on the ground). */
interface FallView {
  fallShare?(): number;
  /**
   * WP4 request death-fling-lift (atlas unit views): how far a dying ground body has settled back in depth (0 while its
   * die clip still stands, rising over its fall to 1), or null to settle from the blow.
   */
  settleShare?(): number | null;
}

interface GaitView {
  setGait?(o: { speedLuPerS: number }): void;
  setIdentity?(o: { id: number; seed: number }): void;
  playAlt?(o: { impactAtMs?: number; aimAt?: number }): void;
  muzzleNow?(attackIndex?: number): Pt | null;
  drainFootfalls?(): number;
}

/**
 * Queue item 44 (duck-typed, the atlas unit view; the art contract stays unchanged): the drawn aim of the attack
 * variants, the lean toward a target, and where a shot leaves as drawn (root space) with the angle the weapon points.
 */
interface AimView {
  aimInfo?(): { variants: { anim: string; deg: number; omni: boolean }[]; next: string | null; maxLeanDeg: number } | null;
  aimLean?(deg: number): void;
  aimNow?(attackIndex?: number): { x: number; y: number; deg: number; drawnDeg: number; leanDeg: number; omni: boolean } | null;
}

/** Queue item 44 (duck-typed, both projectile views): a flight that leaves along the shooter's weapon. */
interface AimedFlight {
  flyAimed?(from: Pt, to: Pt, travelMs: number, o: { launchDeg: number; path: ShotPath }): void;
}

/**
 * The atlas turret views' live muzzle (docs/requests/done/wp5-turret-muzzle-anchor.md) and, once a turret view has them
 * (docs/requests/done/item44-turret-aim-point.md), an aim at a point and a barrel that turns to its aim at once.
 */
interface TurretMuzzle {
  muzzlePoint?(): Pt;
  aimAtPoint?(x: number, y: number): void;
  snapAim?(): void;
}

/** A shot at a base flies to this height over its gate (lu, y down). */
const BASE_AIM_Y_LU = -44;
/**
 * Queue item 44: a call strike's shell comes in from the sky on the caller's side, this far back and this high (lu),
 * diving at this angle (deg) and steepening onto its mark, over the sim's travel time.
 */
const STRIKE_FROM_DX_LU = 320;
const STRIKE_FROM_Y_LU = -560;
const STRIKE_LAUNCH_DEG = -32;
/** A turret view without `aimAtPoint` aims at a flyer through a ground point this far ahead (lu): nearly level. */
const TURRET_LEVEL_AIM_LU = 5000;

export type { HitTier } from './combatFeel';

/**
 * Optional combat hooks of the atlas unit view (queue item 38 INTERFACE, track U; duck-typed like
 * `GaitView`, so procedural views, forts and a sheet still loading keep working without them). Every call
 * goes through `?.`.
 */
export interface CombatView {
  /** Item 57 C6: the unit is in melee contact (its view plays its `ready` loop between swings, when it has one). */
  setEngaged?(on: boolean): void;
  /** Item 57 C6: does the view have a `ready` loop (a lowered guard: the staging gives it no guard room)? */
  hasReadyLoop?(): boolean;
  /** A1: an attack clip's reach at its impact frame, facing +x, lu from the feet; null until the sheet is in. */
  reach?(clip?: string): Reach | null;
  /** A1: a world-x offset added after the R2 frame lock (stand-off, spread, knockback smoothing, a dying slide). */
  setOffsetX?(lu: number): void;
  /** A1: the share 0..1 of the clip's authored lunge taken back during each impact window. */
  setLungeComp?(share: number): void;
  /**
   * A2: an additive hit reaction on top of whatever plays; `dir` is the world direction of the push. Queue item 40: `kind`
   * (the damage type) and `effective` key the damage mark of a step the blow crosses.
   */
  react?(tier: HitTier, dir: 1 | -1, kind?: string, effective?: boolean): void;
  /** A2/A8: a lift arc of the body over `ms` (x is the battle view's); `onLand` fires on touch-down. */
  airborne?(o: { ms: number; liftLu: number; kind: 'knockback' | 'pounce' | 'leap'; tumble: boolean; onLand?: () => void }): void;
  /**
   * F1 (items 51/52): a shove's stagger: a reel back on the feet along `dir` (world), the pending swing cut short;
   * `spoiled`: the swing broke off (the sim cancelled a windup).
   */
  stagger?(dir: 1 | -1, spoiled: boolean): void;
  /** A4: a death with weight: the fall along `dir`, a landing beat, then the body lies `lieMs` and fades over `fadeMs`. */
  dieWith?(o: { dir: 1 | -1; tier: HitTier; heavy: boolean; lieMs: number; fadeMs: number; onLand?: () => void; fallLu?: number }): void;
}

/** Older duck-typed atlas hooks the staging falls back on while `reach()` is missing (the card showcase uses them). */
interface ExtentView {
  impactReachLu?(): number | null;
  extentLu?(o?: { clips?: readonly string[] }): { front: number; back: number; top: number } | null;
  setGroundMarks?(on: boolean): void;
  readonly finished?: boolean;
}

/**
 * The reach of a unit's melee attack (A1): the view's own `reach()` (the sheet's tip tracker and measured
 * lunge), else the impact frame's front extent and the idle frame's extents (no lunge known), else null.
 */
function readReach(view: UnitView): Reach | null {
  const v = view as UnitView & CombatView & ExtentView;
  const r = v.reach?.();
  if (r && Number.isFinite(r.tipLu)) return r;
  const tip = v.impactReachLu?.();
  const ext = v.extentLu?.({ clips: ['idle'] });
  if (tip === null || tip === undefined || !ext) return null;
  return { tipLu: tip, lungeLu: 0, frontLu: ext.front, backLu: ext.back };
}

/** A unit's idle extents (lu from the feet: its frame and, from `reach()`, its torso) from its view, or null. */
function readBody(view: UnitView): StageBody | null {
  const v = view as UnitView & CombatView & ExtentView & { motionInfo?: () => { gait: string | null } };
  const r = v.reach?.();
  if (r && r.frontLu > 0 && r.backLu > 0) {
    // S6: a beast's, a mount's or a cart's frame front is its own head or prow; a biped's is the weapon it holds out
    const headLead = HEAD_LEAD_GAITS.has(v.motionInfo?.().gait ?? '');
    return {
      front: r.frontLu,
      back: r.backLu,
      ...(r.torsoFrontLu !== undefined ? { torsoFront: r.torsoFrontLu } : {}),
      ...(r.torsoBackLu !== undefined ? { torsoBack: r.torsoBackLu } : {}),
      ...(headLead ? { headLead } : {}),
      // item 38 B0: the tracked torso's height and head at idle, where the art pipeline measured them
      ...(r.torsoBottomLu !== undefined && r.torsoTopLu !== undefined ? { torsoBottom: r.torsoBottomLu, torsoTop: r.torsoTopLu } : {}),
      ...(r.headIdleLu !== undefined && r.headIdleYLu !== undefined ? { headX: r.headIdleLu, headY: r.headIdleYLu } : {}),
    };
  }
  const ext = v.extentLu?.({ clips: ['idle'] });
  return ext && ext.front > 0 && ext.back > 0 ? { front: ext.front, back: ext.back } : null;
}

/** Walk body types whose frame in front of the torso is body, not a weapon: beasts, mounts and carts (S6). */
const HEAD_LEAD_GAITS: ReadonlySet<string> = new Set(['quad', 'rider', 'wheeled']);
/** Engaged units sort this much (lu of depth) in front of idle ones at the same row (A1). */
const ENGAGED_Z_LU = 5;
/** A troop running others down draws in front of every ground row (they span about 54 lu). */
const RIDE_Z_LU = 60;
/** A falling or lying body sorts this much (lu of depth) behind the living (review A, N7). */
const LYING_Z_LU = 8;
/**
 * And it settles this far back in depth as it falls (lu: over its fall when the view says when that is, `settleShare`,
 * else over its slide), so a winner walking on in the duel's row passes in front of the body instead of standing in it
 * (review A, N7).
 */
const LYING_BACK_LU = 8;
/** Item 57 C11: a falling flyer drifts along the killing blow this much longer and further than a falling body. */
const CRASH_SLIDE_SHARE = 1.6;
/** The road rows a crashed flyer lands on (lu, + toward the viewer), picked by its id. */
const CRASH_ROWS_LU = [-6, 4, -2, 8, 0, -8, 6] as const;
function crashRowOf(id: number): number {
  return CRASH_ROWS_LU[Math.abs(id) % CRASH_ROWS_LU.length] ?? 0;
}
/** Spring half-lives of the drawn offset (ms of game time): easing into contact, and out of it (A1). */
const STAGE_ENGAGE_HALF_LIFE_MS = 90;
const STAGE_RELEASE_HALF_LIFE_MS = 75;
/** Item 57 R5: a row change shorter than this (lu) is a drift, not a step. */
const ROW_STEP_MIN_LU = 2;

/**
 * Item 57 R5: a standing ground unit crossing to another depth row takes a little step (a lift over the move, light
 * bodies more than heavy ones) instead of gliding sideways. A walking unit already steps; a flyer has no feet; a unit
 * in melee contact shuffles rows mid-swing, where a hop would fight the attack. The lift is drawn only (the depth sort
 * and the row stay on the unit's own y).
 */
export function rowStepLift(e: { y: number; rowFrom: number; rowTo: number; sizeLu: number; air: boolean; dying: boolean; engaged?: boolean; gait: { walking: boolean } }): number {
  const span = e.rowTo - e.rowFrom;
  if (e.air || e.dying || e.engaged || e.gait.walking || Math.abs(span) < ROW_STEP_MIN_LU) return 0;
  const u = (e.y - e.rowFrom) / span;
  if (!(u > 0 && u < 1)) return 0;
  const amp = e.sizeLu < 40 ? 1.6 : e.sizeLu < 80 ? 1 : 0.5;
  return Math.sin(Math.PI * u) * amp;
}

/** Item 57 R5: the half-life of a row change's spring (ms); its speed is capped at the tuning's `rowEaseLuPerSec`. */
export const ROW_HALF_LIFE_MS = 70;
/** S1: the approach's target is already smooth (it follows the closing), so its spring only filters it (ms). */
const STAGE_APPROACH_HALF_LIFE_MS = 12;
/** The drawn offset never moves faster than this (lu/s): a target swap eases instead of snapping. */
const STAGE_MAX_SPEED = 170;
/** S1: a stand-off is released at this share of the unit's walking speed while it walks on. */
const STAGE_RELEASE_SPEED_SHARE = 0.5;
/** A released stand-off counts as eased out once this close to its target (lu). */
const STAGE_RELEASED_LU = 0.5;

/**
 * How a unit's staging offset eases this frame (S1): engaged and approach as the staging says; a unit that just left a
 * stand-off or an approach releases it (held while it stands, then at its walking speed) until it is eased out; else
 * free (the spread).
 */
export function stageModeOf(prev: UnitEntry['stageMode'], engaged: boolean, approach: boolean, offset: number, target: number): UnitEntry['stageMode'] {
  if (engaged) return 'engaged';
  if (approach) return 'approach';
  const settled = Math.abs(offset - target) < STAGE_RELEASED_LU;
  if (prev === 'engaged' || prev === 'approach') return settled ? 'free' : 'release';
  if (prev === 'release') return settled ? 'free' : 'release';
  return 'free';
}
/** Frames between asks for the reach of a view whose sheet is not in yet. */
const REACH_RETRY_FRAMES = 10;
/** Effects that lie on the ground (A4, A5): drawn under the units, in the ground decals. */
const GROUND_FX: ReadonlySet<string> = new Set(['fx.bits', 'fx.ground_glow', 'fx.clash_ring']);
/**
 * The first-contact warm-up (`stepWarmup`): it starts this many frames after the battle starts, draws below the ground
 * line (lu, y down) and plays one of each of these effects there, invisibly, for a frame: the contact spark, the dust
 * of a heavy hit and a death, the glow under a heavy hit.
 */
const WARMUP_AFTER_FRAMES = 12;
const WARMUP_Y_LU = 26;
const WARMUP_FX: readonly string[] = ['fx.contact_spark', 'fx.dust_poof', 'fx.ground_glow'];
const WARMUP_FX_OPTS: Record<string, number> = { kind: 0, tier: 1, dir: 1, size: 0 };
/** The warm-up's health bar: hit a moment ago, so every part of a bar (frame, ghost, fill) is drawn. */
const WARM_BAR: BarState = { hpBp: 5000, ghostBp: 8000, holdMs: 0, shieldBp: 0, shown: true };
/** A knockback the R2 frame lock lets go of at once (its `FRAME_LOCK_MAX_LU`, lu): views without `airborne`. */
const KNOCK_LOCK_LU = 16;
/** Items 51/52: a shoved body slides on its feet: the knockback's hop is this low (lu). */
const SHOVE_SLIDE_LIFT_LU = 2.5;
/** A6: a clash plays its screen part when it is this close to the view (lu); engaged units this near it hold a moment. */
const CLASH_VIEW_MARGIN_LU = 40;
const CLASH_FREEZE_LU = 150;
/** A6: the lean-in's focus height (lu above the ground: the fighters' chests). */
const CLASH_LEAN_FOCUS_Y = -36;
/** A13 (A17.7): world sounds pan up to this at the screen edges, and fade 1 dB per 50 lu past the view, at most 12 dB. */
export const SOUND_PAN_EDGE = 0.6;
const SOUND_FADE_LU_PER_DB = 50;
const SOUND_FADE_MAX_DB = 12;
/** A7: how often the battle ambience level is sent (real ms) and how many engaged units make it full. */
const AMBIENCE_EVERY_MS = 250;
const AMBIENCE_FULL_UNITS = 12;

/** Ease-out cubic (0..1): fast start, soft landing (knockback travel, the dying slide). */
function easeOut3(t: number): number {
  const c = t <= 0 ? 0 : t >= 1 ? 1 : t;
  return 1 - (1 - c) * (1 - c) * (1 - c);
}

/** Smoothstep (0..1): soft start and soft landing (a falling body's settle back in depth). */
function smoothstep(t: number): number {
  const c = t <= 0 ? 0 : t >= 1 ? 1 : t;
  return c * c * (3 - 2 * c);
}

/** Optional motion hooks of the world views (WP4 atlas views; the art contract stays unchanged). */
interface ViewMotion {
  reduce: boolean;
  lite: boolean;
}
interface UpgradeBaseView {
  ascend(ms: number): void;
  mountBuilt(mount: number): void;
}
interface UpgradeTurretView {
  modernisedIn(): void;
}

function withMotion(view: object, m: ViewMotion): void {
  (view as { setMotion?: (m: ViewMotion) => void }).setMotion?.(m);
}
