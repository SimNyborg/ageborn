/**
 * `AtlasAnimView` tier (DESIGN B5 "Later tiers"): pre-rendered sprite sheets, e.g. from the
 * `art/blender` pipeline or AssetPack, loaded as Pixi spritesheets.
 *
 * A unit moves to sprite sheets by editing its manifest entry only (`OVERRIDES` in manifest.ts);
 * `atlasVisualDef()` builds that entry from the sheet's JSON:
 *
 *   'unit.bonker': {
 *     kind: 'atlas', source: 'art/units/bonker.json',      // URL, relative to the app base
 *     anchors, heightLu,                                    // from meta.ageborn (same pivots)
 *     team: { kind: 'mask', maskTextures: ['_team'] },      // `<frame>_team` tint underlay
 *     clips: { idle: { kind: 'atlas', ref: 'idle', durationMs: 1000, loop: true }, ... },
 *     events: { attack: { impactAt: 0.5 } },                // start of the contact frame
 *   }
 *
 * Sheet format (PixiJS spritesheet JSON): frames anchored at the feet, `animations[<clip>]` and
 * `animations[<clip>_team]` (grey team surfaces, drawn tinted UNDER the base frame, whose team
 * surfaces are holes), `meta.scale`, and `meta.ageborn` with `pxPerLu`, `anchorsLu` (x right, y up)
 * and per-clip `durationsMs` / `loop` / `impactAt` (art/blender/README.md).
 *
 * Timing follows the same contract as the procedural tier: `play('attack', { impactAtMs })` warps
 * the clip so the contact frame starts exactly at the sim's impact tick (B5). Clips a sheet lacks
 * fall back (spawn, stun, victory → idle frames with code motion; ability → attack). Ground rings,
 * role glyphs, trims and status overlays come from the shared procedural parts, so every tier shows
 * the same team cues. Units and one-shot effects are supported; turrets, bases and backdrops in an
 * atlas entry draw as placeholders until needed.
 */
import { Assets, Container, Sprite, Texture, type Spritesheet, type TextureSource } from 'pixi.js';
import type { Anchors, BackdropView, BaseView, ClipName, ClipRef, EffectView, TurretView, UnitPose, UnitView, VisualDef } from '@/contracts/art';
import type { AgeId, Pt, RoleGroup, Side } from '@/contracts/ids';
import { clipU } from '../animator';
import type { PartBaker } from '../bake';
import { FX_AGES, warmBits } from '../effects/combat';
import { FX_ZONES } from '../effects/sprites';
import { teamColor, TRIM_COLORS } from '../palette';
import { mulberry32, type CosmeticRng } from '@/core/rng';
import { CLIP_TIMING, STYLE } from '../style';
import { BLOCKING_UNIT_SHEET_AGES, unitSheetAge } from '../unitSheetPaths';
import { SheetReleaser, type GpuHooks } from '../gpuUpload';
import { trackSource } from '../textureMemory';
import type { ClipDef } from '../types';
import { puppetById } from '../library';
import { renderPortrait } from '../portraits';
import { portraitStillBase, renderStillPortrait } from './atlasPortrait';
import { previewSheets, renderPreviewPortrait, renderPreviewWorldPortrait } from './portraitPreview';
import { partSprite, PuffList, tintPartSprite } from './procedural/shared';
import { aimedBulge, classicBulge } from '../effects/flight';
import { leanPolicyOf, unitAimFor, type ClipAim, type LeanPolicy, type UnitAim } from '../unitAim';
import { aimedBaseOf, aimedNamesOf, aimLevelOf, clipAimOf, pickAimedClip, type AimCandidate, type ClipRelease } from './atlasAim';
import { AIMED_LEAN_RETURN_MS, AIMED_LEAN_RETURN_REDUCED_MS, aimedLean, aimLeanGoal, angleThroughBody, clampLean, holdOwnWay, LEAN_MAX_RATE_DEG_S, LEAN_REDUCED_SHARE, stepLeanSpring, throughBody, type BodyXform, type LeanTiming, type SpringState } from './atlasAim';
import { damageSlug } from '../damage/families';
import type { BlowKind, DamageEmitter, DamageStepEvent } from '../damage/types';
import { UnitDamage } from '../damage/unitDamage';
import { trackerReach } from '../damage/trackers';
import { isMarksSource, marksAgeOf } from '../levelMarks/store';
import { levelMarksEnabled } from '../levelMarks/switch';
import { markTierOf } from '../levelMarks/types';
import { braceSquash, MARK_BRACE_MS, TRIM_SWEEP_MS, trimSweep, UnitLevelMarks } from '../levelMarks/unitMarks';
import { LEVY_KEYS } from '../forts';
import { MARK_ARRIVE_SOUND, markSoundId } from '../levelMarks/sounds';
import { AtlasBaseView } from './world/atlasBaseView';
import { AtlasTurretView } from './world/atlasTurretView';
import { isWorldSource, WorldAtlas, worldSourceAge, type LoadGate } from './worldAtlas';
import { renderWorldPortrait } from './worldPortrait';
import {
  ALT_ATTACK,
  ALT_LATE_MIN_MS,
  ATTACK_VARIANTS,
  attackCycleOf,
  attackTimeline,
  poseTimeline,
  CROSS_HOLD_MS,
  crossHoldAlpha,
  easeExp,
  EXTRA_CLIPS,
  extrasSheetUrl,
  FRAME_LOCK_CATCH_UP_TAU_MS,
  FRAME_LOCK_MAX_LU,
  FRAME_LOCK_RELEASE_TAU_MS,
  FRAME_LOCK_SETTLE_TAU_MS,
  frameLockOffset,
  gaitWalkDurationMs,
  hitSquash,
  hoverBob,
  hovers,
  HOVER_TILT_RAD,
  HOVER_TILT_TAU_MS,
  impactStepOf,
  LEAN_TAU_MS,
  leanTarget,
  legacyGait,
  loopPhase,
  cheerDelayMs,
  cheerKind,
  cheerPose,
  type CheerKind,
  loopStepAt,
  stepStopLagLu,
  stepStopSpeed,
  STEP_STOP_EXIT_SHARE,
  walkContactSteps,
  mergeExtras,
  pickAttackVariant,
  plantsFeet,
  RETREAT_TURN_MS,
  RETREAT_UNTURN_MS,
  spawnPop,
  SPAWN_POP,
  timelineImpactMs,
  timelineStepAt,
  TURN_MS,
  turnHop,
  turnScale,
  hoverMotion,
  UNIT_GAITS,
  walkDirection,
  type TimelineSeg,
  type UnitGait,
} from './atlasMotion';
import {
  airShape,
  clipImpactStep,
  compFromStep,
  computeReach,
  CRASH_ROCK_RAD,
  CRASH_TIP_RAD,
  crashRock,
  crashTip,
  deathFade,
  deathFallMs,
  deathGroundMs,
  DEATH_SETTLE_MIN_MS,
  deathOwnAir,
  deathThrowLift,
  deathLanding,
  killHopDrop,
  killHopFold,
  deathStyle,
  fallShape,
  flyerFall,
  HIT_INSERT_GAP_MS,
  HIT_INSERT_MS,
  jitterRecovery,
  idleBody,
  landSquash,
  LAND_SQUASH_MS,
  lungeCompLu,
  lungeCurve,
  REACTION,
  REACT_REDUCE,
  reactionShape,
  recoveryScale,
  STAGGER,
  STAGGER_HOLD_MS,
  staggerShape,
  standsOnEnd,
  endsNoseDown,
  textureBox,
  type AirKind,
  type DeathStyle,
  type FlyerFall,
  type HitTier,
  type Reach,
} from './atlasCombat';

/** Fort sheets (`art/forts/<age>/<slug>.json`, A16.14.8) are not unit sheets. */
function isFortSource(source: string): boolean {
  return /art\/forts\//.test(source);
}
import type { BackdropRequest, BaseRequest, EffectRequest, PortraitRequest, ViewKind, ViewRequest, VisualAdapter } from './types';

/** The performance clock (ms), 0 where there is none. */
const nowMs = (): number => (typeof performance !== 'undefined' ? performance.now() : 0);

/** What the adapter needs from a loaded sheet (a Pixi Spritesheet, or a fake in tests). */
export interface AtlasData {
  animations: Readonly<Record<string, readonly Texture[]>>;
  /** Scale of the sheet (texture units per lu = `meta.scale / meta.ageborn.pxPerLu`). */
  luPerUnit: number;
  clips: Readonly<Record<string, AtlasClipMeta>>;
  /** The sheet's own `heightLu`: an entry drawing it at another height (a levy at 0.85) scales the sprite. */
  heightLu?: number;
  /** Body type of the walk (ANIM_SPEC 2.1, `meta.ageborn.gait`); absent on sheets made before the spec. */
  gait?: UnitGait;
  /** Frame name -> texture, and animation -> frame names (extras sheets reuse core frames by name, P3/P4). */
  textures?: Readonly<Record<string, Texture>>;
  frameNames?: Readonly<Record<string, readonly string[]>>;
  /** The sheet image's texture source (Pixi's loader); its CPU copy is released once on the GPU (G7). */
  source?: TextureSource;
}

export interface AtlasClipMeta {
  durationsMs?: readonly number[];
  durationMs?: number;
  loop?: boolean;
  impactAt?: number;
  /** Frame index per step (steps may repeat frames); per-frame anchors are indexed by frame. */
  sequence?: readonly number[];
  /**
   * Attack clips: the unique frame of the impact (an index into the frames `sequence` plays, not a
   * step). The runtime finds the impact step from `impactAt`, then `impactStep`, then this frame
   * mapped through `sequence` (`impactStepOf`).
   */
  impactFrame?: number;
  /** Attack clips: the step of the impact (its start is `impactAt`); written by the pipeline since review B2. */
  impactStep?: number;
  /** Attack clips (R5): the held anticipation step that absorbs any extra sim wind-up. */
  holdStep?: number;
  /** Attack clips (R5): two steps that alternate while a long hold lasts (fuse fizz, aim wobble). */
  holdLoop?: readonly [number, number];
  /** Attack clips (R4): where the projectile leaves on the impact frame (lu from the feet, x forward, y up). */
  muzzle?: readonly [number, number];
  /**
   * Attack clips (queue item 44, optional): the angle the weapon points when the shot leaves (degrees above the facing
   * direction on screen). Wins over the `unitAim.ts` table, so a pipeline that measures it on the rig needs no code.
   */
  aimDeg?: number;
  /**
   * Attack clips (queue item 44, optional): where the shot leaves (contract C2: `{ frame, atLu }`, lu from the feet,
   * x forward, y up; item 44's first data wrote the point alone).
   */
  release?: ClipRelease;
  /** Aimed variants (contract C2): the shot clip this one aims, with exactly its timing (`atlasAim.ts`). */
  aimOf?: string;
  /** Attack clips that emit rather than aim (contract C2): no lean and no aimed path. */
  omni?: boolean;
  /** Per-frame anchors (lu from the feet, y up): `muzzle`, `riderMuzzle`, `mgMuzzle`, ... */
  anchorsLu?: Readonly<Record<string, readonly (readonly [number, number] | null)[]>>;
  /** Walk only: ground speed at the authored timing (feet do not slide at this speed). */
  naturalSpeedLuPerS?: number;
  /** A moving pose (items 51/52: `charge`): its ground speed at the authored timing, like the walk's natural speed. */
  gaitSpeedLuPerS?: number;
  /**
   * A looping pose that locks before it holds (items 51/52, track SIG-ART: the W1 `shield_lock` and `spear_set`): the
   * first step of the held loop. The steps before it (the lock, the slam) play once when the pose starts; the loop then
   * wraps to this step, not to step 0.
   */
  loopFrom?: number;
  /**
   * With `loopFrom`: the troop's actions leave this stance (an attack from cover stands him up and lifts the sandbag),
   * so it locks again once an action ends, as the kneel and the Square do (ART-3, REV-MOTION d3-art nit 2).
   */
  relock?: boolean;
  /** Walk only (P2): the steps where a foot plants, and where (x lu from the feet anchor, or [x, y]). */
  contacts?: readonly { step: number; foot?: string; atLu?: number | readonly [number, number] }[];
  /** Die only: shared effects to spawn (the death hand-off) and when the body disappears. */
  fx?: readonly { id: string; atMs: number; offsetLu?: readonly [number, number]; scale?: number; loops?: number }[];
  hideUnitAtMs?: number;
  /** Die only (optional, a later art pass): when the body meets the ground (ms); else `deathGroundMs` estimates it. */
  groundAtMs?: number;
  /** Die only (motion v2): the step that meets the ground (its start is `groundAtMs`). */
  contactStep?: number;
  /** Die only (the D8 flyer table, optional elsewhere): the first falling step and its start (ms); `deathFallMs` reads them. */
  fallFromStep?: number;
  fallFromMs?: number;
}

/** The `meta.ageborn` block written by the art pipeline. */
export interface AtlasMeta {
  visualId?: string;
  heightLu: number;
  pxPerLu: number;
  anchorsLu?: Partial<Record<'head' | 'hitCenter' | 'muzzle', readonly [number, number]>>;
  clips: Record<string, AtlasClipMeta>;
  team?: { mode: string; frameSuffix: string };
  gait?: string;
}

/** A known gait name, or undefined. */
export function asGait(g: unknown): UnitGait | undefined {
  return typeof g === 'string' && (UNIT_GAITS as readonly string[]).includes(g) ? (g as UnitGait) : undefined;
}

/** Atlas units move in the cartoon style (A11, owner decision 2026-09-30); 'realistic' keeps MR-100/103/105. */
export type AtlasMotionStyle = 'cartoon' | 'realistic';

export interface AtlasJson {
  animations?: Record<string, string[]>;
  meta: { scale?: string | number; ageborn?: AtlasMeta };
}

const UNIT_CLIPS: readonly ClipName[] = ['spawn', 'idle', 'walk', 'attack', 'hit', 'stun', 'die', 'victory', 'ability'];
/**
 * Items 51/52: the pose loops a battle view may ask for in place of the guard or the walk (`setPoses`): the stances
 * and the charge of the signatures, the Firing Line's kneel and the Square, and the Legion's `hold_<role>` and
 * `walk_<role>`.
 */
const POSE_ANIMS: ReadonlySet<string> = new Set(['charge', 'shield_lock', 'spear_set', 'pike_set', 'aim', 'kneel_fire', 'square']);
function isPoseAnim(anim: string): boolean {
  return POSE_ANIMS.has(anim) || anim.startsWith('hold_') || anim.startsWith('walk_');
}
/**
 * Drop 2's Firing Line (items 51/52, A18.17.5): the front member's kneel (`kneel_fire`: it kneels in once, then holds a
 * kneeling aim) and the shot it fires from it (`kneel_shot`: the attack's timing, starting and ending in that aim and
 * never rising; aimed up at flyers by its own aimed variants). While a unit kneels, its shots play the kneeling shot and
 * a hit shows as the reaction alone (the standing hit clip would stand it up), so it kneels for its whole time in the
 * line.
 */
const KNEEL_STANCE = 'kneel_fire';
const KNEEL_SHOT = 'kneel_shot';
/** The Firing Line's kneeling shot or one of its aimed variants (`kneel_shot_up45`, ...). */
function isKneelShot(anim: string): boolean {
  return anim === KNEEL_SHOT || aimedBaseOf(anim) === KNEEL_SHOT;
}
/**
 * Drop 2's Square (A18.17.5): the line's brace against a charger. A unit standing in it takes its hits braced, as the
 * kneel does (`braced()`: the hit clip would stand it up into the guard and the brace would lock in again after).
 */
const SQUARE_STANCE = 'square';
/**
 * Stances whose lock is the move into them from the guard (the kneel, the Square's brace): one asked for under an
 * action, or covered by an action that starts from the guard (a standing shot, the Square's shots among them), locks
 * once that action ends instead of cutting into its held part.
 */
const RELOCK_STANCES: ReadonlySet<string> = new Set([KNEEL_STANCE, SQUARE_STANCE]);
/**
 * Drop 2's one-shot poses that start their own motion (the tunneler's dig and breakout, the skirmisher's hop back):
 * they cut straight in, as an attack does. A dissolve from the walk showed the last walk frame as a ghost over them
 * (a tunneler surfacing from its hidden walk underground stood up for a frame before it burst out).
 */
const CUT_IN_POSES: ReadonlySet<string> = new Set(['burrow', 'surface', 'hop_back', 'board_hop', 'detonate']);

/** The length of a looping pose's lock (the steps before `loopFrom`) at the track's length, ms; 0 without one. */
function lockMs(tr: Pick<Track, 'durationMs' | 'steps' | 'loopFrom'>): number {
  const total = tr.steps.reduce((a, b) => a + b, 0);
  return tr.loopFrom > 0 && total > 0 ? (tr.steps.slice(0, tr.loopFrom).reduce((a, b) => a + b, 0) / total) * tr.durationMs : 0;
}

/** Clips that loop; every other clip plays once (and never inherits the loop of the clip it falls back to). */
const LOOP_CLIPS: ReadonlySet<string> = new Set(['idle', 'walk', 'victory', 'stun']);

/**
 * Weight of the rendered (atlas) units by mass class: light (infantry, ranged, support), medium
 * (anti-armor, taller than 90 lu), heavy (the Heavy class, or taller than 150 lu). The hit flinch
 * (MR-103) applies in both motion styles. The drop-in spawn (MR-100) and the lie-and-sink death
 * (MR-105) belong to the parked 'realistic' style only; the default 'cartoon' style pops, squashes
 * and hands its KO pose to the poof (`AtlasMotionStyle`, ANIM_SPEC R6, docs/requests/wp4-cartoon-runtime-motion.md).
 */
export type UnitMass = 'light' | 'medium' | 'heavy';
export const UNIT_WEIGHT: Readonly<
  Record<UnitMass, { spawnMs: number; dropLu: number; settleLu: number; flinchLu: number; flinchMs: number }>
> = {
  // MR-100: drop the last lu into the stance and settle (heavier: longer, lower).
  // MR-103: light units flinch back 4-6 px, medium 2-3 px, heavy 1 px; back over 120-200 ms.
  light: { spawnMs: 200, dropLu: 10, settleLu: 0.8, flinchLu: 5, flinchMs: 140 },
  medium: { spawnMs: 240, dropLu: 12, settleLu: 1.4, flinchLu: 2.5, flinchMs: 170 },
  heavy: { spawnMs: 300, dropLu: 14, settleLu: 2.4, flinchLu: 1, flinchMs: 200 },
};
/** MR-105: after the fall the body lies this long, then sinks and fades. */
export const DEATH_LIE_MS = 600;
export const DEATH_FADE_MS = 300;
const DEATH_SINK_LU = 3;
/**
 * A fading body is one picture of itself (review A, N10), but each picture costs a render pass, a texture and a render
 * group. So the bodies past this many at once, a fade the frames would show in fewer than `PICTURE_FADE_MIN_FRAMES`
 * steps (a slow device, a catch-up, a dev fast-forward) and Graphics Lite fade as layers: in software-rendered WebKit
 * the pictures of a fast-forwarded war's many bodies made each step 77% slower (2026-10-25, the memory spec's war).
 */
const MAX_PICTURE_FADES = 4;
const PICTURE_FADE_MIN_FRAMES = 8;

/** The mass class of a unit from its role and height. */
export function unitMass(group: RoleGroup | null, heightLu: number): UnitMass {
  if (group === 'heavy' || heightLu > 150) return 'heavy';
  if (group === 'antiArmor' || heightLu > 90) return 'medium';
  return 'light';
}

/**
 * Owner feedback 2026-10-02 ("they float"): code motion layered on the walk sheet, so every unit
 * steps. Two bounces per walk cycle (one per foot), lowest at contact, plus a small side-to-side
 * sway; heavier units bounce less and barely sway. `phase` is the walk clip's progress, 0..1.
 * Returns the y offset (lu, + is down) and the rotation (radians).
 */
export const WALK_STEP: Readonly<Record<UnitMass, { bobLu: number; swayRad: number }>> = {
  light: { bobLu: 4, swayRad: 0.06 },
  medium: { bobLu: 3, swayRad: 0.035 },
  heavy: { bobLu: 2, swayRad: 0.012 },
};
export function walkStep(mass: UnitMass, phase: number): { y: number; rot: number } {
  const w = WALK_STEP[mass];
  const a = (((phase % 1) + 1) % 1) * Math.PI * 2;
  return { y: -Math.abs(Math.sin(a)) * w.bobLu, rot: Math.sin(a) * w.swayRad };
}

/** MR-100 spawn arrival: y offset (lu, + is down) and alpha at `t` ms. */
export function spawnArrival(mass: UnitMass, t: number): { y: number; alpha: number } {
  const w = UNIT_WEIGHT[mass];
  const u = Math.max(0, Math.min(1, t / w.spawnMs));
  const alpha = Math.min(1, u / 0.3);
  if (u < 0.5) {
    // the last few lu of a drop, accelerating (gravity)
    const f = u / 0.5;
    return { y: -w.dropLu * (1 - f * f), alpha };
  }
  // the landing: knees take the weight, one small settle below the stance, then back (no squash)
  const g = (u - 0.5) / 0.5;
  return { y: w.settleLu * Math.sin(g * Math.PI) * (1 - 0.35 * g), alpha };
}

/** MR-103 hit reaction: the flinch offset (lu, backwards) at `t` ms: out fast, back with one overshoot. */
export function flinchOffset(mass: UnitMass, t: number): number {
  const w = UNIT_WEIGHT[mass];
  const u = t / w.flinchMs;
  if (u <= 0 || u >= 1) return 0;
  if (u < 0.2) return w.flinchLu * Math.sin((u / 0.2) * (Math.PI / 2));
  if (u < 0.75) return w.flinchLu * (1 - 1.15 * (1 - Math.cos(((u - 0.2) / 0.55) * Math.PI)) / 2);
  return -0.15 * w.flinchLu * (1 - (u - 0.75) / 0.25);
}
const FALLBACK: Readonly<Record<string, readonly string[]>> = {
  spawn: ['spawn', 'idle'],
  idle: ['idle'],
  walk: ['walk', 'idle'],
  attack: ['attack', 'idle'],
  hit: ['hit', 'idle'],
  stun: ['stun', 'hit', 'idle'],
  die: ['die', 'hit', 'idle'],
  victory: ['victory', 'idle'],
  ability: ['ability', 'attack', 'idle'],
};

/** The gait of a sheet without `meta.ageborn.gait`, from the unit's procedural puppet (its rig family). */
export function inferGait(key: string, def: VisualDef): UnitGait | null {
  const p = puppetById(key) ?? puppetById(key.split('@')[0] ?? key);
  const slug = /([a-z0-9_]+)\.json$/.exec(def.source)?.[1];
  const wheels = p?.bones.some((b) => /^wheel/.test(b.id)) ?? false;
  return legacyGait(p?.motion.family, def.heightLu, { ...(p?.motion.air ? { air: true } : {}), ...(slug ? { slug } : {}), ...(wheels ? { wheels } : {}) });
}

/** Builds a manifest entry from a sheet's JSON (see the header). */
export function atlasVisualDef(json: AtlasJson, url: string): VisualDef {
  const m = json.meta.ageborn;
  if (!m) throw new Error(`Atlas "${url}" has no meta.ageborn block`);
  const a = (k: 'head' | 'hitCenter' | 'muzzle', fb: [number, number]): Pt => {
    const v = m.anchorsLu?.[k] ?? fb;
    return { x: v[0], y: -v[1] };
  };
  const clips: Record<string, ClipRef> = {};
  for (const name of UNIT_CLIPS) {
    const src = (FALLBACK[name] ?? [name]).find((c) => json.animations?.[c] || m.clips[c]);
    if (!src) continue;
    const c = m.clips[src] ?? {};
    const summed = (c.durationsMs ?? []).reduce((x, y) => x + y, 0);
    // a one-shot clip that falls back to a loop (spawn -> idle) never loops itself (review B1)
    const loop = LOOP_CLIPS.has(name) ? (c.loop ?? (name === 'idle' || name === 'walk')) : src === name && c.loop === true;
    clips[name] = { kind: 'atlas', ref: src, durationMs: c.durationMs ?? (summed > 0 ? summed : 600), loop };
  }
  // Attack variants B and C and the second attacker's clip (ANIM_SPEC R3/R4): listed only when the
  // sheet (or its extras sheet) has them; the view falls back to A for anything that has not loaded.
  for (const name of EXTRA_CLIPS) {
    if (!json.animations?.[name] && !m.clips[name]) continue;
    const c = m.clips[name] ?? {};
    const summed = (c.durationsMs ?? []).reduce((x, y) => x + y, 0);
    clips[name] = { kind: 'atlas', ref: name, durationMs: c.durationMs ?? (summed > 0 ? summed : (clips['attack']?.durationMs ?? 600)), loop: false };
  }
  return {
    kind: 'atlas',
    source: url,
    anchors: { feet: { x: 0, y: 0 }, head: a('head', [0, m.heightLu]), muzzle: a('muzzle', [10, m.heightLu * 0.55]), hitCenter: a('hitCenter', [0, m.heightLu * 0.5]) },
    heightLu: m.heightLu,
    team: { kind: 'mask', maskTextures: [m.team?.frameSuffix ?? '_team'] },
    clips,
    events: { attack: { impactAt: m.clips['attack']?.impactAt ?? 0.5 } },
  };
}

/**
 * The Pixi Assets request for a sheet file. Pixi's spritesheet parser puts every frame into the global texture
 * cache under `cachePrefix + frame name`; a unit's 1x and `.hd` sheets (and its extras) share frame names, so with
 * no prefix the second sheet of a unit logged "[Cache] already has key" for every frame. Each file gets its own
 * prefix (its URL); nothing looks frames up in that cache (a set draws from its sheet's own `textures`).
 */
export function sheetLoadRequest(url: string): { src: string; data: { cachePrefix: string } } {
  return { src: url, data: { cachePrefix: `${url}#` } };
}

/** Loads a sheet with Pixi Assets (the texture resolution follows `meta.scale`). */
async function loadWithAssets(url: string): Promise<AtlasData> {
  const sheet = (await Assets.load(sheetLoadRequest(url))) as Spritesheet;
  const data = sheet.data as unknown as AtlasJson;
  const m = data.meta.ageborn;
  const scale = Number(data.meta.scale ?? 1) || 1;
  const gait = asGait(m?.gait ?? (m?.clips['walk'] as { gait?: string } | undefined)?.gait);
  return {
    // a copy: extras sheets merge their animations into it later (P4)
    animations: { ...sheet.animations },
    luPerUnit: m ? scale / m.pxPerLu : 1,
    clips: { ...(m?.clips ?? {}) },
    ...(m?.heightLu ? { heightLu: m.heightLu } : {}),
    ...(gait ? { gait } : {}),
    textures: sheet.textures,
    ...(data.animations ? { frameNames: data.animations } : {}),
    source: sheet.textureSource,
  };
}

export interface AtlasOptions {
  /** Every manifest entry of kind 'atlas' is loaded by `preload`. */
  entries: () => readonly VisualDef[];
  /** Shared baker for ground rings, glyphs, trims and overlays (the procedural tier's). */
  decor: PartBaker;
  /** Loader (tests pass a fake). */
  load?: (url: string) => Promise<AtlasData>;
  /** Base URL for relative sources (default the app base). */
  baseUrl?: string;
  /** Graphics preset (B6): Lite drops the ground shadow. */
  quality?: 'high' | 'lite';
  /**
   * Load the high-density unit sheets (`<slug>.hd.json`, 2.46 px/lu instead of 1.23) when the screen
   * draws more than about 1.3 device px per lu, so units stay as crisp as the code-drawn world
   * (see `wantsHdSheets`). Falls back to the plain sheet when an HD sheet is missing.
   */
  hd?: boolean;
  /** Runtime motion of atlas units (default 'cartoon': spawn pop, hit squash, KO hand-off; R6). */
  motionStyle?: AtlasMotionStyle;
  /** Unloads a sheet URL (tests pass a fake; default Pixi `Assets.unload`). */
  unload?: (url: string) => Promise<void> | void;
  /** How long a showcase-only sheet stays after its last lease ends, ms (default `LEASE_LINGER_MS`). */
  leaseLingerMs?: number;
  /**
   * Unit sheets load per match (G7, Safari memory): `preload(ages)` loads only the ages' turret and base
   * sheets, and a unit sheet stays while a lease (a battle's hold, a showcase) or a drawn view keeps it;
   * the last one to let go unloads it `leaseLingerMs` later. Default false: `preload` loads every unit
   * sheet of the ages and keeps it (dev pages, the gallery).
   */
  lazyUnits?: boolean;
  /** The app's renderer: each loaded unit sheet is uploaded and its decoded CPU copy released (G7). */
  gpu?: GpuHooks;
  /**
   * The art provider's opening gate (W4 review S2-b): while a match's opening bases load, every sheet file asked for
   * here (and every world sheet but those bases, `WorldAtlas`) waits for them, at most the gate's bound.
   */
  gate?: LoadGate;
  /**
   * The world HD tier (`../worldHd.ts`): the battle's bases and turrets draw their HD sheets. The provider turns it on
   * where it applies (`wantsWorldHd`: an HD screen outside Lite, unless the device reports little memory); default off.
   */
  worldHd?: boolean;
  /**
   * The signature drop the game's content carries (0, the default: none; the app passes `LIVE_SIGNATURE_DROP`, or a
   * preview's drop). A unit sheet's pose sheets owned by this drop or an earlier one load with its extras sheet; the
   * rest only on a pose's first use (`poseSheets`).
   */
  signatureDrop?: number;
  /**
   * The drop-only pose sheets of a unit sheet (`<slug>.sig<N>.x.json`: the signature and formation poses only a drop
   * plays, kept out of the extras sheet live battles load; `manifest.units.ts` `poseSheetsOf`). Default: none.
   */
  poseSheets?: (source: string) => readonly PoseSheet[];
}

/**
 * A unit sheet's drop-only pose sheet (`<slug>.<sheet>.x.json` and `.x.hd.json`, next to its extras sheet): the poses
 * of the signature drop that owns them (the pipeline's `pose_drops.gen.json`), which only a battle on that drop's
 * content (or a later one) loads. Its frames may name the core or extras sheet's frames (merged first).
 */
export interface PoseSheet {
  /** The file infix: `sig<N>` for the poses drop N owns, `sig` for poses no drop owns yet (loaded on first use only). */
  readonly sheet: string;
  /** The drop that owns the sheet's poses, or null for none yet. */
  readonly drop: number | null;
  /** The clips it holds (the poses and their aimed variants). */
  readonly clips: readonly string[];
}

/** `.../<slug>.json` → `.../<slug>.<sheet>.x.json`, and `.hd.json` → `.<sheet>.x.hd.json` (a pose sheet's file). */
export function poseSheetUrl(url: string, sheet: string): string {
  return url.replace(/(\.hd)?\.json$/, (_m, hd: string | undefined) => `.${sheet}.x${hd ?? ''}.json`);
}

/**
 * The longest a world HD sheet waits for the unit sheets on their way (ms; `AtlasAdapter.unitLoadsSettled`): the HD
 * sheets never take the line from the opening's or a hand-over's unit sheets, but a war that keeps loading does not
 * hold them back for ever.
 */
export const WORLD_HD_WAIT_MS = 8000;

/**
 * A showcase-only sheet stays this long after its last lease ends (ms), so going back and forth
 * between two cards, or a skin change that re-creates the stage, does not load it twice.
 */
export const LEASE_LINGER_MS = 4000;

/** A sheet held for a card detail showcase or a battle (`AtlasAdapter.lease`). */
export interface SheetLease {
  /** Resolves once the sheet (and its extras sheet, if any) has loaded or failed. */
  readonly ready: Promise<void>;
  /** Resolves once the core sheet has loaded or failed (its views can draw; extras may still stream). */
  readonly core: Promise<void>;
  /** True when the views must come from the showcase's HD copy (`createUnit` with `hd`). */
  readonly hd: boolean;
  /** Ends the lease; a sheet only showcases used is unloaded `leaseLingerMs` later. Idempotent. */
  release(): void;
}

/** One density of loaded unit sheets: the battle's (`main`), or the showcase's HD copies. */
interface SheetSet {
  readonly hd: boolean;
  readonly sheets: Map<string, AtlasData>;
  readonly failed: Set<string>;
  readonly pending: Map<string, Promise<void>>;
  readonly extrasPending: Map<string, Promise<void>>;
  /** The URLs a loaded sheet came from (core, then extras), for unloading. */
  readonly urls: Map<string, string[]>;
  /** The texture sources a loaded sheet holds (core, then extras), to free their decoded copies. */
  readonly sources: Map<string, TextureSource[]>;
  /** Atlas views drawing from each sheet right now: a sheet is never unloaded under a live view. */
  readonly views: Map<string, number>;
  /** Unloads in flight: a new load of the same sheet waits for them (Pixi's loader would hand back the asset it is destroying). */
  readonly unloading: Map<string, Promise<void>>;
  /** Pose sheets loaded or loading into a loaded sheet, by `<source>|<sheet>` (settles once merged or failed). */
  readonly poses: Map<string, Promise<void>>;
}

function sheetSet(hd: boolean): SheetSet {
  return { hd, sheets: new Map(), failed: new Set(), pending: new Map(), extrasPending: new Map(), urls: new Map(), sources: new Map(), views: new Map(), unloading: new Map(), poses: new Map() };
}

/** Device px per lu above which the HD unit sheets are worth their download (1x sheets are 1.23 px/lu). */
export const HD_SHEET_THRESHOLD_PX_PER_LU = 1.3;

/** True when units drawn at `worldPxPerLu` CSS px per lu on a `dpr` screen would upscale the 1x sheets. */
export function wantsHdSheets(worldPxPerLu: number, dpr: number): boolean {
  return worldPxPerLu * dpr > HD_SHEET_THRESHOLD_PX_PER_LU;
}

/** `art/units/<age>/<slug>.json` → `art/units/<age>/<slug>.hd.json` (other sources are unchanged). */
export function hdSheetUrl(url: string): string {
  return /art\/units\/[^?#]+(?<!\.hd)\.json$/.test(url) ? url.replace(/\.json$/, '.hd.json') : url;
}

function baseUrl(): string {
  const env = (import.meta as unknown as { env?: { BASE_URL?: string } }).env;
  return env?.BASE_URL ?? '/';
}

function mixColor(a: number, b: number, t: number): number {
  const ch = (sh: number): number => Math.round(((a >> sh) & 255) * (1 - t) + ((b >> sh) & 255) * t) << sh;
  return ch(16) | ch(8) | ch(0);
}

/** Ground ring shape (art director review fix 12). */
const RING_WIDEN = 1.2;
const RING_FLATTEN = 0.8;
const RING_ALPHA = 0.6;

export class AtlasAdapter implements VisualAdapter {
  readonly kind = 'atlas' as const;
  readonly available = true;
  /** The sheets the battle draws (at its density, `hd`). */
  private readonly main: SheetSet;
  /** Showcase-only HD copies, used while the battle draws the 1x sheets (`lease` with `hd`). */
  private readonly hdOnly: SheetSet;
  /**
   * 1x copies the battle draws on an HD screen while the memory governor keeps a sheet off HD (`lease` with
   * `density: 'sd'`, `sheetBudget.ts`); empty on a 1x screen, where `main` is the 1x set.
   */
  private readonly sd: SheetSet;
  /** Live unit views drawing a 1x copy (`sd`), per source: they switch to HD once it has loaded (`upgradeViews`). */
  private readonly sdViews = new Map<string, Set<AtlasUnitView>>();
  private readonly sheets: Map<string, AtlasData>;
  private readonly failed: Set<string>;
  private readonly pending: Map<string, Promise<void>>;
  /** Sources the game itself asked for (`ensure`): shared with showcases, never unloaded by them. */
  private readonly pinned = new Set<string>();
  /** Live showcase leases per set and source, and the delayed unloads of their last release. */
  private readonly leases = new Map<SheetSet, Map<string, number>>();
  private readonly unloads = new Map<SheetSet, Map<string, ReturnType<typeof setTimeout>>>();
  /**
   * The sets that hold or are loading each sheet file (review 2 B, 2026-10-19). Pixi's loader keeps one asset per
   * URL, so two sets that load the same file draw the same textures: an HD sheet whose file failed falls back to its
   * 1x file, which the governor's 1x copy (or, on a 1x screen, the battle's own copy) loads too, and an HD extras
   * sheet falls back to the plain one. Unloading the file for one set destroyed the textures under the other set's
   * views, and the next frame threw inside Pixi's ticker: the battle froze. A set letting go of a file another set
   * holds or loads now drops only its own references (`dropUrl`).
   */
  private readonly urlHolders = new Map<string, Set<SheetSet>>();
  /** Sheet files loaded and not unloaded since, with the texture sources they gave (one with Pixi's loader). */
  private readonly urlLoaded = new Map<string, Set<TextureSource>>();
  /** Unloads of sheet files in flight: a new load of the same URL waits for them (Pixi would hand back the asset it is destroying). */
  private readonly urlUnloads = new Map<string, Promise<void>>();

  /** Turret and base sheets (3D world art), loaded per age. */
  readonly world: WorldAtlas;
  /** Uploads loaded unit sheets and releases their CPU copies (G7); null without the app's renderer. */
  private readonly releaser: SheetReleaser | null;

  constructor(private readonly o: AtlasOptions) {
    this.releaser = o.gpu ? new SheetReleaser(o.gpu) : null;
    if (this.releaser) this.releaser.onDequeued = (ts) => this.uploaded(ts);
    this.world = new WorldAtlas((s) => this.url(s));
    this.world.gate = o.gate ?? null;
    // the world HD tier: HD sheets load once the unit sheets on their way are in, and go to the GPU through the
    // releaser, which then closes their decoded copies (as the unit sheets')
    this.world.hd = o.worldHd === true;
    this.world.hdGate = () => this.unitLoadsSettled(WORLD_HD_WAIT_MS);
    const r = this.releaser;
    if (r) this.world.uploader = { add: (ts) => r.add(ts), isQueued: (ts) => r.isQueued(ts), forget: (ts) => r.forget(ts) };
    this.main = sheetSet(o.hd === true);
    this.hdOnly = sheetSet(true);
    this.sd = sheetSet(false);
    this.sheets = this.main.sheets;
    this.failed = this.main.failed;
    this.pending = this.main.pending;
    this.extrasPending = this.main.extrasPending;
  }

  private url(source: string): string {
    if (/^(https?:|data:|\/)/.test(source)) return source;
    return `${this.o.baseUrl ?? baseUrl()}${source}`;
  }

  /** Registers an already loaded sheet (tests, or sheets bundled some other way). */
  register(source: string, data: AtlasData): void {
    this.sheets.set(source, data);
  }

  canDraw(what: ViewKind, def: VisualDef): boolean {
    if (def.kind === 'atlas' && isWorldSource(def.source)) {
      // menu and card portraits composite the sheet's resting frames (worldPortrait.ts, audit #1/#2)
      if (what === 'portrait') return true;
      if (what !== 'turret' && what !== 'base') return false;
      if (this.world.get(def.source)) return true;
      void this.world.ensure(def.source);
      return false;
    }
    if (def.kind !== 'atlas') return false;
    // forts draw through `createFort` (fortViews/atlasFortView.ts); here only their card still
    if (isFortSource(def.source)) return what === 'portrait' && portraitStillBase(def.source) !== null;
    // units with a sheet also get a rendered card still (falls back to the procedural portrait)
    if (what === 'portrait') return portraitStillBase(def.source) !== null;
    if (!this.sheets.has(def.source)) {
      // the governor's 1x copy draws the unit as well (`sheetBudget.ts`)
      if (what === 'unit' && this.sd.sheets.has(def.source)) return true;
      // a unit whose sheet is not in yet (a battle's hold loads the decks ahead; this is the last resort):
      // load it now, draw the fallback meanwhile. Not pinned: a battle's hold or a view keeps it.
      if (what === 'unit' && unitSheetAge(def.source)) this.loadLoose(def.source);
      return false;
    }
    return what === 'unit' || what === 'effect' || what === 'projectile';
  }

  /**
   * Settles once no unit sheet (core or extras, the battle's copy or the governor's 1x copy) is on its way, or after
   * `maxMs`: the world HD sheets wait for it (`WorldAtlas.hdGate`), so they never slow the opening or a hand-over.
   */
  async unitLoadsSettled(maxMs: number): Promise<void> {
    const until = Date.now() + maxMs;
    const bound = new Promise<void>((resolve) => setTimeout(resolve, maxMs));
    for (let i = 0; i < 50 && Date.now() < until; i++) {
      const loads = [this.main, this.sd].flatMap((set) => [...set.pending.values(), ...set.extrasPending.values()]);
      if (loads.length === 0) return;
      await Promise.race([Promise.allSettled(loads), bound]);
    }
  }

  /** True when the battle's views of this unit sheet are HD (an HD screen; the governor's 1x set is not). */
  get hdScreen(): boolean {
    return this.main.hd;
  }

  /**
   * Loads one unit or effect sheet (once) because the game draws it; failures are remembered and
   * warned about. An ensured sheet is never unloaded by a showcase lease.
   */
  ensure(source: string): Promise<void> {
    this.pinned.add(source);
    this.cancelUnload(this.main, source);
    return this.load(this.main, source);
  }

  /**
   * Loads a unit sheet nothing holds yet (a unit drawn before its sheet: the fallback path, or a fort's
   * crew). With `lazyUnits` it is not pinned: once loaded it unloads `leaseLingerMs` later unless a lease
   * or a view keeps it by then. Without, it is pinned as `ensure` does (dev pages).
   */
  private loadLoose(source: string): void {
    if (!this.o.lazyUnits) {
      void this.ensure(source);
      return;
    }
    this.cancelUnload(this.main, source);
    void this.load(this.main, source).then(() => {
      if (!this.held(this.main, source)) this.scheduleUnload(this.main, source);
    });
  }

  /** True while something keeps a set's sheet: a lease, a live view, or (battle set) a pin. */
  private held(set: SheetSet, source: string): boolean {
    return (this.leases.get(set)?.get(source) ?? 0) > 0 || (set.views.get(source) ?? 0) > 0 || (set === this.main && this.pinned.has(source));
  }

  /**
   * A loaded sheet's texture source joins its set (memory hook) and, with a renderer, the release queue:
   * the battle's sheets only (HD and the governor's 1x copies). A showcase-only HD copy is drawn by the
   * showcase's own WebGL app, which needs its decoded copy, and unloads a few seconds after the stage goes.
   */
  private adopt(set: SheetSet, source: string, d: AtlasData): void {
    const ts = d.source;
    if (!ts) return;
    set.sources.set(source, [...(set.sources.get(source) ?? []), ts]);
    trackSource(ts);
    if (set === this.main) this.mainSourceOf.set(ts, source);
    if (set === this.main || set === this.sd) this.releaser?.add(ts);
  }

  /** The battle set's texture sources by their sheet (`uploaded`). */
  private readonly mainSourceOf = new WeakMap<TextureSource, string>();

  /**
   * Told when a battle sheet's HD copy is on the GPU (the provider switches the units on its 1x copy then,
   * `VisualsArtProvider.settle`).
   */
  onHdUploaded: ((source: string) => void) | null = null;

  /**
   * A texture source left the releaser's queue: its sheet's HD copy may be all on the GPU now. The provider hears
   * of it after the current task's work (a view being made can flush its sheet, `retainView`).
   */
  private uploaded(ts: TextureSource): void {
    const source = this.mainSourceOf.get(ts);
    if (source === undefined || !this.main.hd) return;
    queueMicrotask(() => {
      if (this.hdOnGpu(source)) this.onHdUploaded?.(source);
    });
  }

  /**
   * True when none of a battle sheet's HD textures (core and extras) still waits in the upload queue (review
   * S1): until then units keep drawing its 1x copy where there is one, so no draw uploads a big sheet early and
   * the releaser alone decides when it goes (spaced out, and never in an evolve's quiet window).
   */
  hdOnGpu(source: string): boolean {
    const r = this.releaser;
    if (!r) return true;
    return (this.main.sources.get(source) ?? []).every((ts) => !r.isQueued(ts));
  }

  /**
   * Counts a view drawing from a set's sheet until the returned release runs (idempotent): the sheet is
   * never unloaded under it, and when the last view goes and nothing else holds it, it unloads
   * `leaseLingerMs` later (G7).
   */
  private retainView(set: SheetSet, source: string): () => void {
    set.views.set(source, (set.views.get(source) ?? 0) + 1);
    this.cancelUnload(set, source);
    // a view draws the sheet from this frame on: a core texture still waiting for its upload goes now (Pixi would
    // upload it on the draw anyway; through the releaser its decoded copy is let go of at once)
    const core = set === this.main || set === this.sd ? set.sources.get(source)?.[0] : undefined;
    if (core && this.releaser?.isQueued(core)) this.releaser.flush(core);
    let done = false;
    return () => {
      if (done) return;
      done = true;
      const n = (set.views.get(source) ?? 1) - 1;
      if (n > 0) set.views.set(source, n);
      else {
        set.views.delete(source);
        if (set === this.main) this.lastDrawn.set(source, nowMs());
        if (!this.held(set, source)) this.scheduleUnload(set, source);
      }
    };
  }

  /** When the battle set's last view of each source went (`hdDrawnAt`, the memory governor's hysteresis). */
  private readonly lastDrawn = new Map<string, number>();

  /**
   * The last time (performance clock, ms) battle views drew the HD copy of a source: now while they do, else
   * when the last of them went; -Infinity when none ever did (or on a 1x screen). The memory governor keeps a
   * sheet in HD for a while after its last unit left the lane (`sheetBudget.ts` `HD_HOLD_MS`).
   */
  hdDrawnAt(source: string): number {
    if (!this.main.hd) return -Infinity;
    if ((this.main.views.get(source) ?? 0) > 0) return nowMs();
    return this.lastDrawn.get(source) ?? -Infinity;
  }

  /** True while the battle set's (HD on an HD screen) load of a source is in flight. */
  hdLoading(source: string): boolean {
    return this.main.hd && this.main.pending.has(source);
  }

  /**
   * True when the battle's copy of a unit sheet on an HD screen is its 1x file: the HD file failed to load (a
   * network drop, a decode failure) and the plain one stood in. That copy costs what the 1x copy costs, and the
   * governor's 1x copy would be the same file (review 2 B: the governor plans it so, `VisualsArtProvider.replan`).
   */
  hdFellBack(source: string): boolean {
    return this.main.hd && this.main.urls.get(source)?.[0] === this.url(source);
  }

  /**
   * Keeps a battle-set sheet for a non-unit drawer (a fort's crew) until the returned release runs: the copy
   * it draws (`sheetFor`), HD or the governor's 1x one.
   */
  holdSheet(source: string): () => void {
    return this.retainView(!this.main.sheets.has(source) && this.sd.sheets.has(source) ? this.sd : this.main, source);
  }

  /**
   * Loads one sheet file for a set, which holds its URL from now on (until `dropUrl`), once any unload of that URL
   * in flight is done, and once a match's opening bases are in (the provider's opening gate, W4 review S2-b: a
   * battle's decks are 6-7 MB, its bases about 50 KB each, and on a slow link the bases landed last).
   */
  private loadFile(set: SheetSet, url: string): Promise<AtlasData> {
    const load = this.o.load ?? loadWithAssets;
    const holders = this.urlHolders.get(url) ?? new Set<SheetSet>();
    holders.add(set);
    this.urlHolders.set(url, holders);
    const go = (): Promise<AtlasData> => {
      const prior = this.urlUnloads.get(url);
      return prior ? prior.then(() => load(url)) : load(url);
    };
    return (this.o.gate ? this.o.gate.after(go) : go()).then(
      (d) => {
        const got = this.urlLoaded.get(url) ?? new Set<TextureSource>();
        if (d.source) got.add(d.source);
        this.urlLoaded.set(url, got);
        return d;
      },
      (e: unknown) => {
        void this.dropUrl(set, url);
        throw e;
      },
    );
  }

  /**
   * A set lets go of a sheet file. While another set holds or loads it, only this set's hold goes; the last one
   * closes the file's decoded copies at once and unloads the URL (resolves once that is done). A file that never
   * loaded has nothing to unload.
   */
  private dropUrl(set: SheetSet, url: string): Promise<void> {
    const holders = this.urlHolders.get(url);
    if (holders) {
      holders.delete(set);
      if (holders.size > 0) return Promise.resolve();
      this.urlHolders.delete(url);
    }
    const sources = this.urlLoaded.get(url);
    if (!sources) return Promise.resolve();
    this.urlLoaded.delete(url);
    for (const ts of sources) {
      if (this.releaser) this.releaser.forget(ts);
      else if (typeof ImageBitmap !== 'undefined' && ts.resource instanceof ImageBitmap) ts.resource.close();
    }
    const unload = this.o.unload ?? ((u: string) => Assets.unload(u));
    const done: Promise<void> = (async () => {
      try {
        await unload(url);
      } catch (e: unknown) {
        console.warn(`[visuals] unloading "${url}" failed`, e);
      }
    })().then(() => {
      if (this.urlUnloads.get(url) === done) this.urlUnloads.delete(url);
    });
    this.urlUnloads.set(url, done);
    return done;
  }

  /** Loads a sheet into a set (once): the HD sheet where the set wants it, else (or on failure) the 1x one. */
  private load(set: SheetSet, source: string): Promise<void> {
    if (set.sheets.has(source) || set.failed.has(source)) return Promise.resolve();
    let p = set.pending.get(source);
    if (!p) {
      const url = this.url(source);
      const hd = set.hd ? hdSheetUrl(url) : url;
      const from = { url: hd };
      // (an HD file that fails falls back to the 1x file, which another set may hold too: `urlHolders`)
      const first = (): Promise<AtlasData> =>
        hd === url
          ? this.loadFile(set, url)
          : this.loadFile(set, hd).catch(() => {
              from.url = url;
              return this.loadFile(set, url);
            });
      // a sheet still being unloaded loads again only once that is done
      const prior = set.unloading.get(source);
      p = (prior ? prior.then(first) : first())
        .then((d) => {
          set.sheets.set(source, d);
          set.urls.set(source, [from.url]);
          this.adopt(set, source, d);
          // B, C and attack_alt stream in after the core sheet; they never block a boot or a battle (P4)
          this.loadExtras(set, source, d, from.url);
        })
        .catch((e: unknown) => {
          set.failed.add(source);
          console.warn(`[visuals] atlas "${source}" failed to load; the procedural art is drawn instead`, e);
        })
        .finally(() => set.pending.delete(source));
      set.pending.set(source, p);
    }
    return p;
  }

  /** Extras sheets in flight (ANIM_SPEC P4), by source. */
  private readonly extrasPending: Map<string, Promise<void>>;

  /**
   * Loads `<slug>.x.json` (or `.x.hd.json`) when the manifest lists variant clips the core sheet does
   * not have, and merges its animations into the loaded sheet. Views pick variants only from what has
   * loaded, so a missing or failed extras sheet just keeps attack A. The sheet's pose sheets owned by the content's
   * signature drop or an earlier one (`signatureDrop`, `poseSheets`) load with it and merge after it (their frames
   * may name its frames); the others wait for a pose's first use (`wantPose`), so a live battle loads none.
   */
  private loadExtras(set: SheetSet, source: string, core: AtlasData, coreUrl: string): void {
    const def = this.o.entries().find((d) => d.kind === 'atlas' && d.source === source);
    if (!def) return;
    const poses = this.o.poseSheets?.(source) ?? [];
    const inPoseSheet = new Set(poses.flatMap((p) => p.clips));
    // (aimed variants, contract C2, live in the extras sheet too: the manifest lists them; a pose sheet's clips, an
    // aimed kneeling shot among them, are not the extras sheet's)
    const missing = Object.keys(def.clips).filter((c) => !inPoseSheet.has(c) && (EXTRA_CLIPS.includes(c) || aimedBaseOf(c) !== null) && !core.animations[def.clips[c]?.ref ?? c]);
    const drop = this.o.signatureDrop ?? 0;
    const owned = poses.filter((p) => p.drop !== null && p.drop <= drop);
    if (missing.length === 0 && owned.length === 0) return;
    // every file starts loading now; the merges go in order (the extras sheet first)
    const x = missing.length > 0 ? this.fetchSheet(set, extrasSheetUrl(coreUrl), extrasSheetUrl(this.url(source))) : null;
    const loads = owned.map((p) => ({ p, file: this.fetchSheet(set, poseSheetUrl(coreUrl, p.sheet), poseSheetUrl(this.url(source), p.sheet)) }));
    const xDone = (async () => {
      if (!x) return;
      try {
        this.mergeLoaded(set, source, core, await x, 'extras sheet');
      } catch (e: unknown) {
        console.warn(`[visuals] extras sheet for "${source}" failed to load; attack A is used`, e);
      }
    })();
    for (const { p, file } of loads) {
      set.poses.set(
        `${source}|${p.sheet}`,
        xDone.then(async () => {
          try {
            this.mergeLoaded(set, source, core, await file, `pose sheet ${p.sheet}`);
          } catch (e: unknown) {
            console.warn(`[visuals] pose sheet ${p.sheet} of "${source}" failed to load; its poses fall back`, e);
          }
        }),
      );
    }
    this.trackExtras(set, source, Promise.all([xDone, ...loads.map(({ p }) => set.poses.get(`${source}|${p.sheet}`))]).then(() => undefined));
  }

  /** Loads one sheet file for a set: the HD file where asked, falling back to the plain one (another set may hold it too). */
  private fetchSheet(set: SheetSet, url: string, plain: string): Promise<{ data: AtlasData; url: string }> {
    const first = this.loadFile(set, url).then((data) => ({ data, url }));
    // (an HD extras or pose file that fails falls back to the plain one, which another set may hold too: `urlHolders`)
    return url === plain ? first : first.catch(() => this.loadFile(set, plain).then((data) => ({ data, url: plain })));
  }

  /**
   * Merges a loaded extras or pose sheet into its core sheet: the set holds its URL (unloaded with the sheet) and its
   * texture source, and its frames join the names later sheets may reuse.
   */
  private mergeLoaded(set: SheetSet, source: string, core: AtlasData, got: { data: AtlasData; url: string }, what: string): void {
    set.urls.set(source, [...(set.urls.get(source) ?? []), got.url]);
    this.adopt(set, source, got.data);
    const added = mergeExtras(core, got.data);
    if (got.data.textures) (core as { textures?: Readonly<Record<string, Texture>> }).textures = { ...core.textures, ...got.data.textures };
    if (added.length === 0) console.warn(`[visuals] ${what} "${got.url}" added no clips (scale mismatch or missing frames)`);
  }

  /** An extras or pose load of a sheet in flight: unloads, leases and the HD switch wait for every one. */
  private trackExtras(set: SheetSet, source: string, p: Promise<void>): void {
    const prev = set.extrasPending.get(source);
    const all = prev ? Promise.all([prev, p]).then(() => undefined) : p;
    set.extrasPending.set(source, all);
    void all.finally(() => {
      if (set.extrasPending.get(source) === all) set.extrasPending.delete(source);
    });
  }

  /**
   * A pose's first use (`AtlasUnitView.hasPose`, `setPoses`): loads the pose sheet that holds `pose` into the set
   * whose copy `sheet` is, once its extras sheet has merged, unless it is loaded or on its way. Resolves once it has
   * merged or failed; null when no pose sheet of the source holds the pose, or no set holds that copy.
   */
  private wantPose(source: string, sheet: AtlasData, pose: string): Promise<void> | null {
    const p = (this.o.poseSheets?.(source) ?? []).find((s) => s.clips.includes(pose));
    const set = [this.main, this.sd, this.hdOnly].find((s) => s.sheets.get(source) === sheet);
    if (!p || !set) return null;
    const key = `${source}|${p.sheet}`;
    const had = set.poses.get(key);
    if (had) return had;
    const coreUrl = set.urls.get(source)?.[0] ?? this.url(source);
    const file = this.fetchSheet(set, poseSheetUrl(coreUrl, p.sheet), poseSheetUrl(this.url(source), p.sheet));
    const done = (async () => {
      await set.extrasPending.get(source);
      try {
        const got = await file;
        // the sheet may have gone while the file loaded
        if (set.sheets.get(source) === sheet) this.mergeLoaded(set, source, sheet, got, `pose sheet ${p.sheet}`);
        else void this.dropUrl(set, got.url);
      } catch (e: unknown) {
        console.warn(`[visuals] pose sheet ${p.sheet} of "${source}" failed to load; its poses fall back`, e);
      }
    })();
    set.poses.set(key, done);
    this.trackExtras(set, source, done);
    return done;
  }

  /** Resolves once the source's extras sheet (if any) has loaded or failed (tests, screenshots). */
  async extrasReady(source: string): Promise<void> {
    await this.ensure(source);
    await this.extrasPending.get(source);
  }

  /**
   * Holds a unit sheet for a card detail showcase (docs/decisions.md, "card showcase"): loads it
   * (and its extras sheet) and keeps it until `release`. A sheet the game asked for (`ensure`) is
   * shared and stays; a sheet loaded only for showcases is unloaded `leaseLingerMs` after its last
   * lease ends, so browsing cards does not pile up decoded sheets. `hd` asks for the 2.46 px/lu sheet
   * where the battle draws the 1x one (a large stage on a 1x screen): such copies are showcase-only.
   * `cpu`: a renderer other than the app's draws the sheet (the card showcase's own WebGL app), so its
   * decoded copy is kept while leased (decoded again first if it was released: `core` and `ready` wait
   * for that); a closed copy would draw nothing there (G7). `linger`: how long the sheet stays after this
   * lease, the last thing holding it, ends (default `leaseLingerMs`; a battle's hold lets go at once).
   * `density: 'sd'` (the memory governor, `sheetBudget.ts`): the 1x copy on an HD screen, which the battle
   * draws while no HD copy is held (the same as the default on a 1x screen).
   */
  lease(source: string, o: { hd?: boolean; cpu?: boolean; linger?: number; density?: 'hd' | 'sd' } = {}): SheetLease {
    const set = o.density === 'sd' && this.main.hd && unitSheetAge(source) ? this.sd : o.hd && !this.main.hd && unitSheetAge(source) ? this.hdOnly : this.main;
    const counts = this.leases.get(set) ?? new Map<string, number>();
    this.leases.set(set, counts);
    counts.set(source, (counts.get(source) ?? 0) + 1);
    this.cancelUnload(set, source);
    let done = false;
    const kept = new Map<TextureSource, { release(): void }>();
    // keeps the CPU copies the sheet has now (core, then extras): never after the lease ended
    const keepCopies = (): Promise<void> => {
      const r = this.releaser;
      if (o.cpu !== true || !r || done) return Promise.resolve();
      const waits: Promise<void>[] = [];
      for (const ts of set.sources.get(source) ?? []) {
        if (kept.has(ts)) continue;
        const k = r.keep(ts);
        kept.set(ts, k);
        waits.push(k.ready);
      }
      return Promise.all(waits).then(() => undefined);
    };
    const core = this.load(set, source).then(keepCopies);
    const ready = (async () => {
      await core;
      await set.extrasPending.get(source);
      await keepCopies();
    })();
    return {
      ready,
      core,
      hd: set === this.hdOnly,
      release: () => {
        if (done) return;
        done = true;
        for (const k of kept.values()) k.release();
        kept.clear();
        const n = (counts.get(source) ?? 1) - 1;
        if (n > 0) {
          counts.set(source, n);
          return;
        }
        counts.delete(source);
        if (!this.held(set, source)) this.scheduleUnload(set, source, o.linger);
      },
    };
  }

  /** Live showcase leases on a source (tests, the dev overlay); `density: 'sd'` counts the governor's 1x leases. */
  leaseCount(source: string, o: { hd?: boolean; density?: 'hd' | 'sd' } = {}): number {
    const set = o.density === 'sd' && this.main.hd ? this.sd : o.hd && !this.main.hd ? this.hdOnly : this.main;
    return this.leases.get(set)?.get(source) ?? 0;
  }

  /**
   * Unit sheets loaded now (the memory hook): the battle's set (`loaded`, HD on an HD screen), the governor's
   * 1x copies on an HD screen (`sd`), the showcase's HD copies, loads in flight, sheets with live views, live
   * views drawing a 1x copy, and the release queue (uploads waiting, CPU copies released).
   */
  sheetStats(): { loaded: number; sd: number; hdCopies: number; pending: number; viewed: number; sdViews: number; queued: number; released: number; sources: string[]; sdSources: string[] } {
    const r = this.releaser?.stats ?? { queued: 0, released: 0 };
    let sdViews = 0;
    for (const v of this.sdViews.values()) sdViews += v.size;
    return {
      loaded: this.main.sheets.size,
      sd: this.sd.sheets.size,
      hdCopies: this.hdOnly.sheets.size,
      pending: this.main.pending.size + this.hdOnly.pending.size + this.sd.pending.size,
      viewed: this.main.views.size + this.hdOnly.views.size + this.sd.views.size,
      sdViews,
      queued: r.queued,
      released: r.released,
      sources: [...this.main.sheets.keys()].sort(),
      sdSources: [...this.sd.sheets.keys()].sort(),
    };
  }

  /** Holds the big GPU uploads of loaded sheets for `ms` (the battle's evolve moment; `SheetReleaser.quietFor`). */
  quietUploads(ms: number): void {
    this.releaser?.quietFor(ms);
  }

  /** True when the showcase's HD copy of a source is loaded (tests). */
  hasHdCopy(source: string): boolean {
    return this.hdOnly.sheets.has(source);
  }

  /** True when the governor's 1x copy of a source is loaded (an HD screen; tests, the provider). */
  hasSdSheet(source: string): boolean {
    return this.sd.sheets.has(source);
  }

  /** True when live battle views draw the battle's copy of a source (on an HD screen, its HD copy). */
  hdDrawn(source: string): boolean {
    return this.main.hd && (this.main.views.get(source) ?? 0) > 0;
  }


  /** True when the battle can draw the unit sheet now: its battle copy or the governor's 1x copy is loaded. */
  canDrawSource(source: string): boolean {
    return this.main.sheets.has(source) || this.sd.sheets.has(source);
  }

  /**
   * The memory governor raised a sheet back to HD (`sheetBudget.ts`): once the HD copy has loaded with its
   * extras sheet (attack variants B, C and the alt), every live view drawing the 1x copy switches to it (same
   * frames and timing; the swap is not visible but for the sharper picture), so the 1x copy can unload. Until
   * the HD extras are in, the views stay on their 1x copy, which has every variant (review N1: the guard looked
   * at the core load, so swapped views fought with attack A only until the extras merged). A view whose
   * playing clip the HD copy lacks (its extras failed) stays as well. Returns how many views switched.
   */
  upgradeViews(source: string): number {
    const hd = this.main.sheets.get(source);
    const views = this.sdViews.get(source);
    if (!hd || !this.main.hd || !views || views.size === 0 || this.main.extrasPending.has(source) || !this.hdOnGpu(source)) return 0;
    let n = 0;
    for (const v of [...views]) {
      const release = this.retainView(this.main, source);
      // the view's old release (its 1x copy's count, and this registry) runs inside the swap
      if (v.swapSheet(hd, release)) n++;
      else release();
    }
    return n;
  }

  private cancelUnload(set: SheetSet, source: string): void {
    const timers = this.unloads.get(set);
    const t = timers?.get(source);
    if (t === undefined) return;
    clearTimeout(t);
    timers?.delete(source);
  }

  private scheduleUnload(set: SheetSet, source: string, lingerMs?: number): void {
    if (this.held(set, source)) return;
    const timers = this.unloads.get(set) ?? new Map<string, ReturnType<typeof setTimeout>>();
    this.unloads.set(set, timers);
    this.cancelUnload(set, source);
    const linger = Math.max(0, lingerMs ?? this.o.leaseLingerMs ?? LEASE_LINGER_MS);
    timers.set(
      source,
      setTimeout(() => {
        timers.delete(source);
        void this.unloadNow(set, source);
      }, linger),
    );
  }

  /**
   * Drops a sheet (its core and extras URLs) unless a lease, a live view or a pin wants it by now. Its
   * decoded CPU copies are closed at once (an ImageBitmap otherwise waits for the JS garbage collector). A file
   * another set holds or loads too stays loaded for that set: only this set's references go (`dropUrl`).
   */
  private async unloadNow(set: SheetSet, source: string): Promise<void> {
    if (this.held(set, source)) return;
    // never pull a sheet out from under a load or extras merge still in flight
    await set.pending.get(source);
    await set.extrasPending.get(source);
    if (this.held(set, source)) return;
    const urls = set.urls.get(source) ?? [];
    set.sources.delete(source);
    set.sheets.delete(source);
    set.urls.delete(source);
    set.failed.delete(source);
    for (const k of [...set.poses.keys()]) if (k.startsWith(`${source}|`)) set.poses.delete(k);
    const done = Promise.all(urls.map((url) => this.dropUrl(set, url))).then(() => undefined);
    set.unloading.set(source, done);
    await done;
    if (set.unloading.get(source) === done) set.unloading.delete(source);
  }

  /**
   * The page is going away (`VisualsArtProvider.releaseAll`): closes every decoded copy the unit sheet sets
   * still hold (sheets waiting for their upload, showcase copies), so they do not wait for the garbage
   * collector while the next page loads. Nothing draws from them afterwards.
   */
  releaseDecoded(): void {
    for (const set of [this.main, this.sd, this.hdOnly]) {
      for (const sources of set.sources.values()) {
        for (const ts of sources) {
          if (this.releaser) this.releaser.forget(ts);
          else if (typeof ImageBitmap !== 'undefined' && ts.resource instanceof ImageBitmap) ts.resource.close();
        }
      }
    }
  }

  /** Non-world sheet sources of the given ages (sheets outside `art/units/<age>/` count for every age). */
  private unitSources(ages: readonly AgeId[]): string[] {
    const set = new Set(ages);
    // fort sheets (art/forts/...) load through the provider's fort atlas, not as unit sheets
    // (and the level marks' kits, art/marks/..., load through the marks' store)
    return [...new Set(this.o.entries().filter((d) => d.kind === 'atlas' && !isWorldSource(d.source) && !isFortSource(d.source) && !isMarksSource(d.source)).map((d) => d.source))].filter((s) => {
      const a = unitSheetAge(s);
      return a === null || set.has(a);
    });
  }

  /**
   * Loads the sheets of `ages`. Unit sheets of the blocking ages (Stone, where every match starts)
   * and sheets without an age are awaited; the other ages stream in the background so the boot
   * download stays small (B16). `unitSheetsReady` waits for all of them. `turrets` (a match, 2026-10-18):
   * of the turret sheets only these (the decks'), not every turret of the ages; the bases all the same.
   */
  async preload(ages: AgeId[], o: { turrets?: readonly string[] } = {}): Promise<void> {
    const turrets = o.turrets ? new Set(o.turrets) : null;
    const world = this.world.preload(ages, this.o.entries(), turrets ? (s) => !/art\/turrets\//.test(s) || turrets.has(s) : undefined);
    // per match (G7): a battle's hold loads its decks' unit sheets (`lazyUnits`)
    if (this.o.lazyUnits) {
      await world;
      return;
    }
    const blocking = new Set<AgeId>(BLOCKING_UNIT_SHEET_AGES);
    const now: Promise<void>[] = [];
    for (const s of this.unitSources(ages)) {
      const p = this.ensure(s);
      const a = unitSheetAge(s);
      if (a === null || blocking.has(a)) now.push(p);
    }
    await Promise.all([world, ...now]);
  }

  /** Resolves once every unit sheet of `ages` has loaded (or failed). Dev pages and screenshots use it. */
  async unitSheetsReady(ages: readonly AgeId[]): Promise<void> {
    await Promise.all(this.unitSources(ages).map((s) => this.extrasReady(s)));
  }

  /**
   * A loaded unit sheet, or undefined (and starts loading it). Fort views draw a tower's crew from the
   * age's Ranged Common sheet this way (A16.14.8).
   */
  sheetFor(source: string): AtlasData | undefined {
    const s = this.sheets.get(source) ?? this.sd.sheets.get(source);
    if (!s) this.loadLoose(source);
    return s;
  }

  /** True when the sheet is loaded (tests, gallery). */
  hasSheet(source: string): boolean {
    return this.sheets.has(source);
  }

  private sheet(def: VisualDef): AtlasData {
    const s = this.sheets.get(def.source);
    if (!s) throw new Error(`Atlas "${def.source}" is not loaded`);
    return s;
  }

  /** True when the showcase's HD copy of the sheet is loaded (`createUnit` with `hd` then draws it). */
  canDrawHd(def: VisualDef): boolean {
    return def.kind === 'atlas' && this.hdOnly.sheets.has(def.source);
  }

  /**
   * The set a new battle view of a unit sheet draws from: the battle's copy, unless the memory governor holds
   * only the 1x copy (`lease` with `density: 'sd'`) and that has loaded, so an HD copy kept alive by its last
   * views is not handed to new ones and goes once they do. Null when neither copy is in.
   */
  private drawSet(source: string): SheetSet | null {
    const main = this.main.sheets.has(source);
    const sd = this.sd.sheets.has(source);
    // an HD copy still waiting for its upload is not drawn while the 1x copy can be (`hdOnGpu`)
    if (main && sd && !this.hdOnGpu(source)) return this.sd;
    if (main && sd) {
      // views alone do not count here: they are what keeps a demoted HD copy alive
      const mainLeased = (this.leases.get(this.main)?.get(source) ?? 0) > 0 || this.pinned.has(source);
      const sdLeased = (this.leases.get(this.sd)?.get(source) ?? 0) > 0;
      return mainLeased || !sdLeased ? this.main : this.sd;
    }
    return main ? this.main : sd ? this.sd : null;
  }

  createUnit(r: ViewRequest): UnitView {
    const src = r.def.source;
    const hd = r.hd ? this.hdOnly.sheets.get(src) : undefined;
    const set = hd ? this.hdOnly : (this.drawSet(src) ?? this.main);
    const sheet = hd ?? set.sheets.get(src) ?? this.sheet(r.def);
    const retained = this.retainView(set, src);
    let release = retained;
    let view: AtlasUnitView | null = null;
    if (set === this.sd) {
      // a 1x view switches to HD once the governor raises its sheet again (`upgradeViews`)
      const views = this.sdViews.get(src) ?? new Set<AtlasUnitView>();
      this.sdViews.set(src, views);
      release = () => {
        if (view) views.delete(view);
        if (views.size === 0 && this.sdViews.get(src) === views) this.sdViews.delete(src);
        retained();
      };
    }
    view = new AtlasUnitView(r.def, sheet, this.o.decor, r.side, teamColor(r.side, r.teamPreset), {
      seed: r.seed,
      gait: sheet.gait ?? inferGait(r.key, r.def),
      style: this.o.motionStyle ?? 'cartoon',
      ...(this.o.quality ? { quality: this.o.quality } : {}),
      onDestroy: release,
      aim: unitAimFor(r.def.source),
      noseDownWreck: endsNoseDown(r.key),
      ...(this.o.poseSheets ? { wantPose: (pose: string, s: AtlasData) => this.wantPose(src, s, pose) } : {}),
      ...(LEVY_KEYS.has(r.key) ? { marks: false } : {}),
    });
    if (set === this.sd) this.sdViews.get(src)?.add(view);
    return view;
  }

  createProjectile(r: EffectRequest): EffectView {
    return new AtlasEffectView(r.def, this.sheet(r.def), teamColor(r.side, r.teamPreset));
  }

  createEffect(r: EffectRequest): EffectView {
    return new AtlasEffectView(r.def, this.sheet(r.def), teamColor(r.side, r.teamPreset));
  }

  createTurret(r: ViewRequest): TurretView {
    const sheet = this.world.get(r.def.source);
    if (!sheet) throw new Error(`Atlas turret sheet "${r.def.source}" is not loaded (${r.key})`);
    // the sheet stays while this view draws it (a battle lets go of a passed age's turrets, `WorldAtlas.release`), and
    // its HD sheet loads for it once it draws outside Lite (the world HD tier)
    const onDestroy = this.world.retain(r.def.source);
    return new AtlasTurretView({ def: r.def, sheet, decor: this.o.decor, side: r.side, teamColor: teamColor(r.side, r.teamPreset), seed: r.seed, onDestroy, hd: this.world.hdFor(r.def.source) });
  }

  createBase(r: BaseRequest): BaseView {
    // the world HD tier, for the battle's bases (a menu stage's base draws on its own context: the 1x sheets); the view
    // takes its holds only outside Lite
    const hd = this.world.stageLive || !this.world.hd ? undefined : (source: string) => this.world.hdLink(source);
    return new AtlasBaseView({
      age: r.age,
      side: r.side,
      teamColor: teamColor(r.side, r.teamPreset),
      decor: this.o.decor,
      seed: r.seed,
      world: this.world,
      def: r.def,
      // skinned bases without a sheet morph into the plain sheet of that age
      sourceFor: (age) => {
        const e = r.resolveAge(age);
        if (e && e.def.kind === 'atlas' && isWorldSource(e.def.source)) return e.def.source;
        const plain = this.o.entries().find((d) => d.kind === 'atlas' && d.source === `art/bases/${age}.json`);
        return plain?.source;
      },
      // the age's collapse kit (manifest `clips.collapse`; a skin without one uses the plain base's)
      collapseKitFor: (age) => {
        const own = r.resolveAge(age)?.def.clips['collapse']?.ref;
        if (own) return own;
        return this.o.entries().find((d) => d.kind === 'atlas' && d.source === `art/bases/${age}.json`)?.clips['collapse']?.ref;
      },
      // the world HD tier: the HD sheet of whatever sheet the base draws
      ...(hd ? { hdLink: hd } : {}),
    });
  }

  createBackdrop(r: BackdropRequest): BackdropView {
    throw new Error(`Atlas backdrops are not supported yet (${r.left.def.source})`);
  }

  async portrait(r: PortraitRequest): Promise<string> {
    const still = portraitStillBase(r.def.source);
    const puppet = puppetById(r.key);
    const color = teamColor(r.side, r.teamPreset);
    if (isWorldSource(r.def.source)) {
      const wo = { age: worldSourceAge(r.def.source), size: r.size, foil: r.foil, teamColor: color, plate: r.plate };
      // a long list's preview of a turret card: from the preview sheets' cells of its frames (no sheet decode)
      const preview = r.preview === true ? await renderPreviewWorldPortrait(previewSheets((p) => this.url(p)), r.def.source, wo) : null;
      if (preview) return preview;
      const url = await renderWorldPortrait({ url: this.url(r.def.source), ...wo });
      if (url) return url;
    }
    if (still) {
      const o = { url: this.url(still), age: unitSheetAge(r.def.source) ?? (/art\/forts\/([a-z]+)\//.exec(r.def.source)?.[1] as AgeId | undefined) ?? puppet?.age ?? null, size: r.size, foil: r.foil, teamColor: color, plate: r.plate };
      // a long list's preview: from the preview sheets' cell (two decodes for every card), else from the stills
      const preview = r.preview === true ? await renderPreviewPortrait(previewSheets((p) => this.url(p)), still, o) : null;
      if (preview) return preview;
      const url = await renderStillPortrait(o);
      if (url) return url;
    }
    if (!puppet) return '';
    return renderPortrait({ puppet, size: r.size, foil: r.foil, teamColor: color, fit: puppet.legendary && !puppet.motion.air ? 'bust' : 'full', plate: r.plate });
  }
}

// ---------------------------------------------------------------------------------------------
// Frame playback

interface Track {
  name: string;
  anim: string;
  frames: readonly Texture[];
  team: readonly Texture[] | null;
  steps: readonly number[];
  durationMs: number;
  loop: boolean;
  impactAt: number | null;
  impactAtMs: number | null;
  t: number;
  hold: boolean;
  /** Attack clips re-timed onto the sim wind-up (R5); null plays through `frameAt`. */
  timeline: TimelineSeg[] | null;
  /** The impact step of an attack clip, or null. */
  impactStep: number | null;
  /** A looping pose's first held step (meta `loopFrom`): the steps before it play once; 0 loops the whole clip. */
  loopFrom: number;
  /** The stance locks again after an action (meta `relock`, or one of `RELOCK_STANCES`). */
  relock: boolean;
  /**
   * When a moving unit may drop this one-shot for its walk (ms into the track): an attack once its
   * impact hold has shown, a hit at once (review M1/M2). Infinity never drops it.
   */
  releaseMs: number;
}

function isAttackAnim(anim: string): boolean {
  // (an aimed variant, contract C2, is its shot clip with the weapon turned: the same timing and the same rules; so is
  // the Firing Line's kneeling shot)
  return (ATTACK_VARIANTS as readonly string[]).includes(anim) || anim === ALT_ATTACK || anim === KNEEL_SHOT || aimedBaseOf(anim) !== null;
}

function track(sheet: AtlasData, def: VisualDef, name: string, o: { durationMs?: number; impactAtMs?: number; loop?: boolean } = {}, animOverride?: string): Track | null {
  const anim = animOverride ?? def.clips[name]?.ref ?? (FALLBACK[name] ?? [name]).find((c) => sheet.animations[c]);
  if (!anim) return null;
  const frames = sheet.animations[anim];
  if (!frames || frames.length === 0) return null;
  const meta = sheet.clips[anim] ?? {};
  const own = meta.durationsMs !== undefined && meta.durationsMs.length === frames.length;
  const authored = own && meta.durationsMs ? meta.durationsMs : frames.map(() => (def.clips[name]?.durationMs ?? def.clips[anim]?.durationMs ?? 600) / frames.length);
  const total = authored.reduce((a, b) => a + b, 0);
  // A and its variants share the manifest's impact point (the timing contract, ANIM_SPEC 2.0)
  const impactAt = name === 'attack' ? (anim === 'attack' ? def.events.attack.impactAt : (meta.impactAt ?? def.events.attack.impactAt)) : (meta.impactAt ?? null);
  let durationMs = o.durationMs ?? total;
  let timeline: TimelineSeg[] | null = null;
  let impactStep: number | null = null;
  if (o.durationMs === undefined && o.impactAtMs !== undefined && impactAt !== null) {
    const attackLike = isAttackAnim(anim);
    // a timed pose with a held step (drop 3's `dive`) gets its own timeline: it starts later when it is played late
    const timedPose = !attackLike && own && meta.holdStep !== undefined;
    impactStep = attackLike || timedPose ? impactStepOf(authored, impactAt, own ? meta.impactFrame : undefined, own ? meta.sequence : undefined, own ? meta.impactStep : undefined) : null;
    if (impactStep !== null) {
      // R5: the held anticipation absorbs the extra wind-up (sheets without `holdStep` warp evenly)
      timeline = attackLike
        ? attackTimeline(authored, impactStep, o.impactAtMs, own ? meta.holdStep : undefined, own ? meta.holdLoop : undefined)
        : poseTimeline(authored, impactStep, o.impactAtMs, meta.holdStep);
      durationMs = timeline.reduce((a, s) => a + s.ms, 0);
    } else durationMs = o.impactAtMs + total * (1 - impactAt);
  }
  let releaseMs = Infinity;
  if (name === 'hit') releaseMs = 0;
  else if (isAttackAnim(anim) || name === 'attack' || name === 'ability') {
    // the impact frame and its hold always show; the follow-through gives way to the walk
    if (timeline && impactStep !== null) releaseMs = timelineImpactMs(timeline, impactStep) + (authored[impactStep] ?? 0);
    else if (o.impactAtMs !== undefined) releaseMs = o.impactAtMs + IMPACT_HOLD_FALLBACK_MS;
    else releaseMs = durationMs * 0.6;
  }
  const loop = o.loop ?? def.clips[name]?.loop ?? meta.loop ?? false;
  const lf = meta.loopFrom;
  return {
    name,
    anim,
    frames,
    team: sheet.animations[`${anim}_team`] ?? null,
    steps: authored,
    durationMs: Math.max(1, durationMs),
    loop,
    impactAt,
    impactAtMs: o.impactAtMs ?? null,
    t: 0,
    hold: name === 'die',
    timeline,
    impactStep,
    releaseMs,
    loopFrom: loop && own && lf !== undefined && Number.isInteger(lf) && lf > 0 && lf < authored.length ? lf : 0,
    relock: RELOCK_STANCES.has(anim) || meta.relock === true,
  };
}

/**
 * Where a looping track stands in its clip (ms, in [0, durationMs)): `t` wrapped to the clip, and for a pose that
 * locks before it holds (`loopFrom`) the lock plays once and the wrap goes back to the held part only.
 */
export function loopTime(tr: Pick<Track, 't' | 'durationMs' | 'steps'> & { loopFrom?: number }): number {
  const d = tr.durationMs;
  if (!(d > 0)) return 0;
  const lf = tr.loopFrom ?? 0;
  if (lf > 0 && lf < tr.steps.length && tr.t >= 0) {
    const total = tr.steps.reduce((a, b) => a + b, 0);
    const intro = total > 0 ? (tr.steps.slice(0, lf).reduce((a, b) => a + b, 0) / total) * d : 0;
    if (tr.t < intro) return tr.t;
    const held = d - intro;
    return held > 0 ? intro + ((tr.t - intro) % held) : intro;
  }
  return ((tr.t % d) + d) % d;
}

/** The impact hold assumed for a clip without an impact step (A12: 110-150 ms for small units). */
const IMPACT_HOLD_FALLBACK_MS = 120;

/**
 * Frame index for a track at its current time (impact-warped like the keyframe tier). A looping pose with `loopFrom`
 * plays its lock once and then loops its held part (items 51/52).
 */
export function frameAt(tr: Pick<Track, 't' | 'durationMs' | 'impactAtMs' | 'loop' | 'impactAt' | 'steps'> & { loopFrom?: number }): number {
  const clip = { id: '', durationMs: tr.durationMs, loop: tr.loop, tracks: {}, ...(tr.impactAt !== null ? { impactAt: tr.impactAt } : {}) } as ClipDef;
  const t = tr.loop && (tr.loopFrom ?? 0) > 0 ? loopTime(tr) : tr.t;
  const u = clipU({ t, durationMs: tr.durationMs, impactAtMs: tr.impactAtMs, loop: tr.loop, clip });
  const total = tr.steps.reduce((a, b) => a + b, 0);
  let acc = 0;
  const at = u * total;
  for (let i = 0; i < tr.steps.length; i++) {
    acc += tr.steps[i] ?? 0;
    if (at < acc - 1e-9) return i;
  }
  return tr.steps.length - 1;
}

function stepOf(tr: Track): number {
  return tr.timeline ? timelineStepAt(tr.timeline, tr.t) : frameAt(tr);
}


const UI_ZONES = { ...FX_ZONES, trim_bronze: TRIM_COLORS.bronze, trim_silver: TRIM_COLORS.silver, trim_gold: TRIM_COLORS.gold };

/** Swaps a sprite's frame and keeps it pinned at the frame's anchor (the feet, set by the sheet). */
function setFrame(s: Sprite, tex: Texture): void {
  if (s.texture === tex) return;
  s.texture = tex;
  const a = tex.defaultAnchor;
  if (a) s.anchor.set(a.x, a.y);
}

/** The unit speed (lu/s) a walk request stands for: the battle view sizes walk clips by the procedural convention (A11). */
export function walkSpeedFromDuration(durationMs: number): number {
  return (CLIP_TIMING.walkCycleMs * CLIP_TIMING.walkRefSpeedLuPerSec) / Math.max(1, durationMs);
}

/**
 * Walk clip length for a sheet so the feet do not slide: the authored cycle scaled by
 * `naturalSpeedLuPerS / unit speed` (art/blender README). Sheets without a natural speed (flyers)
 * keep their authored cycle; the result is clamped to 0.5x-2x of it so odd speeds never look broken.
 */
export function atlasWalkDurationMs(authoredMs: number, naturalLuPerS: number | undefined, requestedMs: number | undefined): number {
  if (requestedMs === undefined || !naturalLuPerS || !(naturalLuPerS > 0)) return authoredMs;
  const d = (authoredMs * naturalLuPerS) / walkSpeedFromDuration(requestedMs);
  return Math.min(authoredMs * 2, Math.max(authoredMs * 0.5, d));
}

/** Options of an atlas unit view (all visual only). */
interface AtlasUnitOptions {
  quality?: 'high' | 'lite';
  seed?: number;
  /** The walk's body type (sheet meta, or inferred from the puppet for older sheets). */
  gait?: UnitGait | null;
  style?: AtlasMotionStyle;
  /** Runs once when the view is destroyed (the adapter's view count on its sheet, G7). */
  onDestroy?: () => void;
  /** Queue item 44: the sheet's drawn aim per attack clip and its lean policy (`unitAim.ts`); null aims level. */
  aim?: UnitAim | null;
  /** Item 57 C11: the death clip ends with the craft nose-down on end (`endsNoseDown`): the wreck tips after the crash. */
  noseDownWreck?: boolean;
  /**
   * A pose asked for that the sheet `sheet` (the view's copy) has not loaded: loads the pose sheet holding it, if one
   * does (`AtlasAdapter.wantPose`); resolves once that has merged or failed. Null: no pose sheet holds it.
   */
  wantPose?: (pose: string, sheet: AtlasData) => Promise<void> | null;
  /** P3: false for a view that never wears level marks (a levy, `LEVY_KEYS`). Default true. */
  marks?: boolean;
}

/** Sheets this tall (lu) or taller put dust at the foot on each contact step (R8). */
const FOOTFALL_MIN_HEIGHT_LU = 95;
/** A walk faster than this share of the natural speed counts as moving (hover tilt, attack_alt). */
const MOVING_SHARE = 0.3;
/** Natural speed assumed for sheets without one (flyers) when judging "moving". */
const FALLBACK_NATURAL_LU_PER_S = 60;
/** A1: how fast the lunge compensation follows a clip switch (ms; within an attack it follows the steps exactly). */
const LUNGE_COMP_EASE_MS = 45;
/** A2: a knockback's backward tilt at its peak (degrees) by mass, and a pounce or leap's pitch. */
const KNOCK_TILT_DEG: Readonly<Record<UnitMass, number>> = { light: 14, medium: 9, heavy: 5 };
const POUNCE_PITCH_DEG = 10;
/** A2/A8: the take-off stretch (share) and the landing squash depth by mass. */
const AIR_STRETCH = 0.12;
/** Item 57 C11: a crashing flyer pitches nose-down by up to this on top of its die clip, and lands this hard. */
const CRASH_PITCH_RAD = (14 * Math.PI) / 180;
const CRASH_SQUASH = 0.22;
const CRASH_BOUNCE_LU = 2.5;
/** R6: how fast a cheer fades when the unit is busy again (an attack, a walk, a hit), ms. */
const CHEER_FADE_MS = 120;
/** R4: the spread of the turn for home over a line falling back together, ms. */
const TURN_SPREAD_MS = 180;
/** C6: the melee guard loop a sheet may carry, played in place of the idle while the unit is in contact. */
const READY_CLIP = 'ready';
/** R6: how long a cheer waits for a unit that is still stopping before it lets the cheer go, ms. */
const CHEER_WAIT_MS = 600;
/** A4: a thrown body leans along the throw by up to this (radians) on its way to the ground. */
const DEATH_THROW_TILT_RAD = (7 * Math.PI) / 180;
const LAND_SQUASH_DEPTH: Readonly<Record<UnitMass, number>> = { light: 0.16, medium: 0.12, heavy: 0.08 };

/** Queue item 40: an energy body's damage flicker tints the flash sprite pale mint. */
const DAMAGE_FLICKER_TINT = 0xbff5e0;

/** `stepAir`'s answer for a unit on the ground (shared: it runs every frame for every unit, read only). */
const AIR_NONE: { readonly rot: number; readonly y: number; readonly stretch: number } = Object.freeze({ rot: 0, y: 0, stretch: 0 });

class AtlasUnitView implements UnitView {
  /** The views whose fading body is drawn as one picture now, across views (`MAX_PICTURE_FADES`). */
  private static readonly pictureFades = new Set<AtlasUnitView>();

  /** Whether one more fading body may be drawn as a picture; views that finished their fade or went free their place. */
  private static pictureFadeFree(): boolean {
    for (const v of AtlasUnitView.pictureFades) if (v.destroyed || v.root.destroyed || v.finished) AtlasUnitView.pictureFades.delete(v);
    return AtlasUnitView.pictureFades.size < MAX_PICTURE_FADES;
  }

  readonly root = new Container();
  readonly anchors: Anchors;
  private readonly body = new Container();
  private readonly teamSprite: Sprite;
  private readonly baseSprite: Sprite;
  private readonly flashSprite: Sprite;
  /** The outgoing frame of a walk <-> other clip switch, dissolving over `CROSS_HOLD_MS` (review M4). */
  private readonly ghostTeam: Sprite;
  private readonly ghostBase: Sprite;
  private ghostT = -1;
  private shownTrack: Track | null = null;
  private readonly ground = new Container();
  private readonly overlay = new Container();
  private readonly puffs: PuffList;
  private rng: CosmeticRng;
  private readonly facing0: 1 | -1;
  /** The drawn facing (mirrored while a retreat walks home forward, review N4). */
  private facing: 1 | -1;
  /** The facing the battle view poses (toward the enemy): world velocity and the frame lock use it. */
  private poseFacing: 1 | -1;
  /** Walking home forward on a long retreat (review N4), and the turn animation's time (-1 when none). */
  private turned = false;
  private retreatMs = 0;
  private calmMs = 0;
  /** Led by its player (queue item 28): a backing led troop backpedals, it never turns for home. */
  private led = false;
  private turnT = -1;
  /** A rider shot that started during a body attack (clock ms of its impact): it may still play `attack_alt` (review N2). */
  private pendingAlt: number | null = null;
  /** Sprite scale: the sheet's density, times `heightLu / sheet heightLu` for an entry drawn smaller (levies). */
  private k: number;
  /** `k` over the sheet density: lu in the sheet -> lu on screen (1 except for levies). */
  private hk: number;
  private readonly shadow: Container | null = null;
  private readonly shadowScaleX: number = 1;
  /** The lift share and death fade the contact shadow was last set for (`place`; NaN: not yet). */
  private shadowLift = Number.NaN;
  private shadowFade = Number.NaN;
  private readonly gait: UnitGait | null;
  private readonly style: AtlasMotionStyle;
  private lite: boolean;
  private reduceMotion = false;
  private glyph: Container | null = null;
  private glyphGroup: RoleGroup | null = null;
  private ring: Container | null = null;
  /** Team ring, role glyph and level trim on the ground (off on the card detail showcase). */
  private marks = true;
  private trim: Container | null = null;
  private trimName: UnitPose['levelTrim'] = 'none';
  private stars: Container | null = null;
  private clock: Container | null = null;
  private bubble: Container | null = null;
  private base: Track | null;
  private action: Track | null = null;
  private frozenMs = 0;
  private flashMs = 0;
  private flashDur = 1;
  private stunned = false;
  private frozenPose = false;
  private requested = 'idle';
  /** Item 57 C6: the battle view says the unit is in melee contact (`setEngaged`). */
  private engagedNow = false;
  /** Items 51/52: the pose loops asked for in place of the idle and the walk (`setPoses`). */
  private poseStand: string | null = null;
  private poseMove: string | null = null;
  /** Item 57 R6: the running cheer (its own clock, so it ends on its own beat, not when the battle view moves on). */
  private cheer: { kind: CheerKind; t: number; delay: number; amp: number; wait: number } | null = null;
  /** R6: a rear's or a rev's turn about the hind feet (lu from the feet along the facing). */
  private cheerRot = 0;
  private cheerPivotX = 0;
  private clockMs = 0;
  /** Spawn arrival or pop time, -1 when done. */
  private spawnT = -1;
  /** Hit flinch time (MR-103), -1 when done. */
  private flinchT = -1;
  /** Hit squash time (cartoon, R6), -1 when done. */
  private squashT = -1;
  private dead = false;
  /** Death hand-off (sheet `die.fx`): effects still to spawn, and when the body hides. */
  private deathFx: { id: string; atMs: number; offsetLu?: readonly [number, number]; scale?: number; loops?: number }[] = [];
  private hideAtMs = -1;
  private sinkDust = false;
  private destroyed = false;
  /** The adapter's view count on this sheet (G7); runs once on destroy. */
  private onDestroy: (() => void) | null;
  /** Loads a drop-only pose sheet on a pose's first use (`AtlasUnitOptions.wantPose`). */
  private readonly wantPoseSheet: ((pose: string, sheet: AtlasData) => Promise<void> | null) | null;
  /** Poses this copy of the sheet was asked for that it had not loaded (each asks for its pose sheet once). */
  private readonly askedPoses = new Set<string>();
  // ANIM_SPEC R1-R8 state
  private unitId = 0;
  private attackPlays = 0;
  /** Where the playing attack's projectile leaves (impact-frame muzzle, local lu, y down), or null. */
  private actionMuzzle: Pt | null = null;
  /** Measured ground velocity toward the enemy (lu/s), from the battle view (R1); null until it reports. */
  private gaitV: number | null = null;
  private prevGaitV = 0;
  private walkDir: 1 | -1 = 1;
  private lean = 0;
  private tilt = 0;
  private hoverPeriod: number;
  /** R3: the hover bob's height by size (lu). */
  private hoverAmp: number;
  private hoverPhase: number;
  private rootX = 0;
  private lockX = 0;
  private lockStep = -1;
  private lockShift = 0;
  private lockLag = 0;
  /** Item 57 R2: below the slowest cycle the walk steps and stops (`ssOn`); `ssStepping` while a step plays. */
  private ssOn = false;
  private ssStepping = false;
  /** The step the current step-and-stop step started on (it stops on the next contact frame after it). */
  private ssFrom = -1;
  private lastRootX = 0;
  private lastWalkStep = -1;
  private footfalls = 0;
  /** Second-attacker accents waiting for their impact time (clock ms). */
  private accents: number[] = [];
  /** Offsets kept through a hitstop (the animation clock is paused then). */
  private offY = 0;
  private rot = 0;
  private pop = 1;
  // Queue item 38 (combat staging, `CombatView` in atlasCombat.ts)
  /** A1: the battle view's presentation offset along world x (lu), added after the R2 frame lock. */
  private offsetX = 0;
  /** A1: share of an attack's authored lunge taken back on its strike and recovery steps, and the offset now (lu). */
  private lungeShare = 0;
  private compLu = 0;
  private compTrack: Track | null = null;
  /**
   * A1: reach and lunge per attack clip, read once from the loaded sheet. Both densities of a sheet (1x and HD)
   * have the same geometry in texture units (`meta.scale` follows the density), so a swap keeps them.
   */
  private reachCache = new Map<string, Reach | null>();
  /** The damage trackers' revision the cached reaches were taken with (item 38 B0). */
  private reachRev = 0;
  private lungeCache = new Map<string, { curve: number[]; from: number }>();
  /** A2: once `react()` has run, `flash()` only flashes (the reaction owns the recoil; views without it keep the flinch). */
  private reacted = false;
  /**
   * A2: the additive recoil (animation ms, paused by a hitstop), or null. `dir` is the world push direction; `stagger`
   * draws a shove's stagger (F1) in place of a hit's recoil.
   */
  private rx: { t: number; ms: number; dir: 1 | -1; push: number; tilt: number; squash: number; stagger?: true } | null = null;
  /** A2: the hit-pose insert over a walk or a cut recovery (animation ms; -1 when none) and the clip it draws. */
  private insertT = -1;
  private insertAnim = 'hit';
  /** How long the insert holds the hit pose's extreme (a stagger holds it longer, F1). */
  private insertHoldMs = HIT_INSERT_MS[1];
  private insertAt = -Infinity;
  /** A2/A8: the lift arc (game ms, never paused by a hitstop: the battle view moves x on the same clock), the landing squash. */
  private air: {
    t: number;
    ms: number;
    lift: number;
    kind: AirKind;
    tumble: boolean;
    onLand?: () => void;
    /** WP4 kill hop (`foldAir`): the body died under the arc before it left the ground: no lift, stretch or landing squash. */
    skid?: boolean;
    /** WP4 kill hop: it died while rising: from `at` it falls from `fromLu` over `ms`, turning from `rot0` to `rot1`. */
    drop?: { at: number; fromLu: number; ms: number; rot0: number; rot1: number };
  } | null = null;
  private landT = -1;
  /** The extra rotation (radians, world) of the reaction and the lift arc, and whether it turns about the hit centre (a tumble). */
  private extraRot = 0;
  private tumbling = false;
  /**
   * A4: the weighted death (`dieWith`), or null on the old path (`play('die')`: the cartoon poof hides the body).
   * Times are the die track's (animation ms); `sq` and `alpha` persist through a hitstop like the other offsets.
   * `fallAt`: where the body leaves its stand (`deathFallMs`); a throw's arc and the depth settle run from it to `landAt`.
   */
  private death: { dir: 1 | -1; style: DeathStyle; fallAt: number; landAt: number; lieMs: number; fadeMs: number; onLand?: () => void; landed: boolean; sinkDust: boolean; sq: number; alpha: number; cached: boolean; layered: boolean; fall: FlyerFall | null; tip: boolean } | null = null;
  /** Item 57 C11: a crashed wreck's tip about its nose (radians, world; about the feet, after the other rotations). */
  private feetRot = 0;
  /** C11: the death clip ends nose-down (by the list, `endsNoseDown`). */
  private readonly noseDownWreck: boolean;
  /** The game time of the frame being drawn (ms), for the fade's picture-or-layers choice. */
  private frameDt = 0;
  // Queue item 44 (`atlasAim.ts`): the shooter leans toward its target and its shot leaves the weapon as drawn
  /** The sheet's drawn aim per attack clip and its lean policy (`unitAim.ts`), or null (level, the body type's lean). */
  private readonly aim: UnitAim | null;
  private readonly leanPolicy: LeanPolicy;
  /** The lean the battle view asks for (deg, aim up positive), before the clamp: set every frame while it aims, 0 when the aim ends. */
  private aimWant = 0;
  /** The aim lean as drawn (deg): a spring on the animation clock that holds the lean while the unit aims. */
  private readonly aimTilt: SpringState = { x: 0, v: 0 };
  /** Did the attack playing now start from upright? Only then does it open with the counter-lean (anticipation). */
  private aimFromUpright = true;
  /** The attack variant that played last and its muzzle: between attacks the weapon is aimed as in that shot (the lean holds still). */
  private lastAttackAnim: string | null = null;
  private lastAttackMuzzle: Pt | null = null;
  /** Scratch for `aimNow` (no allocation per frame; the answer is valid until the next call). */
  private readonly aimXf: BodyXform = { x: 0, y: 0, rotation: 0, sx: 1, sy: 1 };
  private readonly aimOut = { x: 0, y: 0, deg: 0, drawnDeg: 0, leanDeg: 0, omni: false };
  private readonly leanTm: LeanTiming = { t: 0, impactAtMs: 0 };
  /** Queue item 40: visible battle damage (stage, marks and strip on the body, tint, weary motion, emitters). */
  private readonly dmg: UnitDamage;
  /** P3: the level marks of the troop's tier (null while the marks are off: `levelMarksEnabled`). */
  private readonly lvl: UnitLevelMarks | null;
  /** P3: the level-up moment's clock (ms since `levelMoment`, -1 at rest): the brace, then the trim's sweep. */
  private momentT = -1;
  /** An energy body's mint pulse is on the flash sprite (item 40). */
  private flickering = false;
  /** The stage tint on the base frame (item 40). */
  private dmgTint = 0xffffff;

  constructor(
    private readonly def: VisualDef,
    private sheet: AtlasData,
    private readonly decor: PartBaker,
    side: Side,
    private readonly team: number,
    o: AtlasUnitOptions = {},
  ) {
    this.anchors = def.anchors;
    this.root.label = def.source;
    this.facing0 = side === 0 ? 1 : -1;
    this.facing = this.facing0;
    this.poseFacing = this.facing0;
    this.rng = mulberry32(o.seed ?? 1);
    this.gait = o.gait ?? null;
    this.style = o.style ?? 'cartoon';
    this.onDestroy = o.onDestroy ?? null;
    this.wantPoseSheet = o.wantPose ?? null;
    this.aim = o.aim ?? null;
    this.noseDownWreck = o.noseDownWreck === true;
    this.leanPolicy = leanPolicyOf(this.aim, this.gait);
    this.lite = o.quality === 'lite';
    ({ ampLu: this.hoverAmp, periodMs: this.hoverPeriod } = hoverMotion(def.heightLu, this.rng.next()));
    this.hoverPhase = this.rng.next();
    const size = def.heightLu > 150 ? 3.1 : def.heightLu > 90 ? 1.85 : 1;
    // Team ring (A11 redundant cue) behind the contact shadow: flatter and a little wider than the
    // body, at 60% alpha, so it reads as a ground marker and does not clutter the feet of a crowd.
    const ring = partSprite(decor, side === 0 ? 'shared.ring.circle' : 'shared.ring.diamond', UI_ZONES, team);
    this.ring = ring;
    ring.scale.set(size * RING_WIDEN, RING_FLATTEN);
    ring.alpha = RING_ALPHA;
    this.ground.addChild(ring);
    if (o.quality !== 'lite') {
      // R8: a lighter, narrower contact shadow, so the feet (and the gap between them) read
      const sh = partSprite(decor, 'shared.shadow', UI_ZONES);
      this.shadowScaleX = size * 0.88;
      sh.scale.set(this.shadowScaleX, 0.9);
      sh.alpha = 0.72;
      this.ground.addChild(sh);
      this.shadow = sh;
    }
    this.teamSprite = new Sprite(Texture.EMPTY);
    this.teamSprite.tint = team;
    this.baseSprite = new Sprite(Texture.EMPTY);
    this.flashSprite = new Sprite(Texture.EMPTY);
    this.flashSprite.blendMode = 'add';
    this.flashSprite.visible = false;
    this.ghostTeam = new Sprite(Texture.EMPTY);
    this.ghostTeam.tint = team;
    this.ghostTeam.visible = false;
    this.ghostBase = new Sprite(Texture.EMPTY);
    this.ghostBase.visible = false;
    this.body.addChild(this.teamSprite, this.baseSprite, this.ghostTeam, this.ghostBase, this.flashSprite);
    // item 40: the damage marks go right after the base frame (the ghost and the flash cover them); the battle view asks
    // for its ages' bundles (the provider's `damageBundleReady`), so a menu view never fetches one
    this.dmg = new UnitDamage({ body: this.body, after: this.baseSprite, baker: decor, slug: damageSlug(def.source), heightLu: def.heightLu, anchors: def.anchors, team, seed: o.seed ?? 1, air: hovers(this.gait) });
    // P3: the level marks (behind the body, and right over the base frame under the damage marks), made on first use
    this.lvl = o.marks !== false && levelMarksEnabled()
      ? new UnitLevelMarks({
          body: this.body,
          after: this.baseSprite,
          slug: damageSlug(def.source),
          age: marksAgeOf(def.source),
          seed: o.seed ?? 1,
          onFront: (c) => this.dmg.setAfter(c),
          onArrive: (x, y, bits) => this.shedBits(x, y, bits),
        })
      : null;
    const hk = sheet.heightLu && def.heightLu > 0 ? def.heightLu / sheet.heightLu : 1;
    this.k = sheet.luPerUnit * (Math.abs(hk - 1) > 0.02 ? hk : 1);
    this.hk = this.k / (sheet.luPerUnit || 1);
    this.body.scale.set(this.k * this.facing, this.k);
    if (def.filters?.alpha !== undefined) this.body.alpha = def.filters.alpha;
    this.root.addChild(this.ground, this.body, this.overlay);
    this.puffs = new PuffList(this.overlay);
    this.base = track(sheet, def, 'idle', { loop: true });
    if (this.base) this.base.t = this.rng.next() * this.base.durationMs; // crowds do not breathe in step
    this.show(0);
  }

  /**
   * R7 (duck-typed, called by the battle view right after creation): the sim unit id and a per-unit
   * seed. The seed de-syncs the idle phase, the hitstop jitter and the hover phase; the id offsets
   * the attack variant cycle (R4).
   */
  setIdentity(o: { id: number; seed: number }): void {
    this.unitId = o.id;
    this.rng = mulberry32(o.seed >>> 0 || 1);
    this.dmg.setSeed(o.seed);
    ({ ampLu: this.hoverAmp, periodMs: this.hoverPeriod } = hoverMotion(this.def.heightLu, this.rng.next()));
    this.hoverPhase = this.rng.next();
    if (this.base && this.base.name === 'idle') this.base.t = this.rng.next() * this.base.durationMs;
  }

  /** R1 (duck-typed): the measured ground velocity toward the enemy, lu/s (negative walks back). */
  setGait(o: { speedLuPerS: number }): void {
    this.gaitV = Number.isFinite(o.speedLuPerS) ? o.speedLuPerS : 0;
    this.retimeWalk();
  }

  /**
   * Items 51/52 (duck-typed, track SIG-VIEW): the pose loops the battle view asks for in place of the idle (`stand`, a
   * held stance: `shield_lock`, `spear_set`, `pike_set`, `aim`) and of the walk (`move`, a moving pose: `charge`), or
   * null for the base clips. A pose the sheet has not loaded plays the base clip; a moving pose keeps the walk's R1
   * retiming and R2 frame lock at its own natural speed (`gaitSpeedLuPerS`). Live content asks for none.
   */
  setPoses(o: { stand: string | null; move: string | null }): void {
    if (o.stand === this.poseStand && o.move === this.poseMove) return;
    this.poseStand = o.stand;
    this.poseMove = o.move;
    // a drop-only pose this copy has not loaded starts its pose sheet's load (its first use)
    for (const p of [o.stand, o.move]) if (p !== null) this.hasPose(p);
    // the base loop swaps at once (a held stance from the guard, a charge from the walk, and back); the same clip keeps
    // its phase
    const b = this.base;
    if (b && (b.name === 'idle' || b.name === 'walk') && !this.stunned && !this.dead) this.play(b.name, { loop: true });
  }

  /**
   * Item 57 C6 (duck-typed, the battle view): the unit is in melee contact, or no longer. Between swings its idle gives
   * way to the sheet's `ready` loop (weight forward, the weapon lowered into a guard) when it has one; without one the
   * idle stays and the battle view's staging stands the pair a little further apart (the guard room, `contact.ts`).
   */
  setEngaged(on: boolean): void {
    if (on === this.engagedNow) return;
    this.engagedNow = on;
    const b = this.base;
    if (b && b.name === 'idle' && !this.stunned && !this.dead && this.hasReadyLoop()) this.play('idle', { loop: true });
  }

  /** C6 (duck-typed): does the sheet have the `ready` loop? */
  hasReadyLoop(): boolean {
    return (this.sheet.animations[READY_CLIP]?.length ?? 0) > 0;
  }

  /**
   * Items 51/52 (duck-typed): has the sheet (its extras and pose sheets included) loaded this pose clip? A pose not
   * loaded that a drop-only pose sheet holds starts that sheet's load (its first use: a battle on the drop's content
   * loads it with the extras sheet); once it has merged, a pose asked for in place of the base clip takes over.
   */
  hasPose(name: string): boolean {
    if ((this.sheet.animations[name]?.length ?? 0) > 0) return true;
    if (this.wantPoseSheet && !this.destroyed && !this.askedPoses.has(name)) {
      this.askedPoses.add(name);
      const sheet = this.sheet;
      void this.wantPoseSheet(name, sheet)?.then(() => {
        if (!this.destroyed && this.sheet === sheet) this.posesArrived();
      });
    }
    return false;
  }

  /** A pose sheet merged: a pose asked for in place of the playing base clip takes over (as `setPoses` swaps). */
  private posesArrived(): void {
    const b = this.base;
    if (!b || (b.name !== 'idle' && b.name !== 'walk') || this.stunned || this.dead) return;
    const pose = this.poseFor(b.name);
    if (pose !== undefined && b.anim !== pose) this.play(b.name, { loop: true });
  }

  /** The pose standing in for the base clip `name` (idle or walk), when one is asked for and loaded. */
  private poseFor(name: string): string | undefined {
    const p = name === 'idle' ? this.poseStand : name === 'walk' ? this.poseMove : null;
    if (p !== null && this.hasPose(p)) return p;
    // C6: a stance asked for wins; else a unit in contact stands in its ready loop between swings
    return name === 'idle' && this.engagedNow && this.hasReadyLoop() ? READY_CLIP : undefined;
  }

  /** Drop 2's Firing Line: does the unit kneel in the line (asked for `kneel_fire`, with the kneeling shot loaded)? */
  private kneels(): boolean {
    return this.poseStand === KNEEL_STANCE && this.hasPose(KNEEL_STANCE) && this.hasPose(KNEEL_SHOT);
  }

  /**
   * Drop 2: does the unit hold a stance that takes its hits as the reaction alone? The Firing Line's kneel, and the
   * Square's brace while the unit stands in it (its base is the brace; a member walking on takes the walk's hit insert).
   */
  private braced(): boolean {
    return this.kneels() || (this.poseStand === SQUARE_STANCE && this.base?.anim === SQUARE_STANCE);
  }

  /**
   * How far the frame on screen reaches from the feet (duck-typed, the card detail showcase): `front`
   * toward where the unit faces, `back` behind it and `top` above the feet, in lu, from the visible
   * (trimmed) part of the frame. With `clips`, the furthest any frame of those loaded clips reaches
   * (an attack's wind-up behind the back). Null before a frame shows, or when none of the clips loaded.
   */
  extentLu(o: { clips?: readonly string[] } = {}): { front: number; back: number; top: number } | null {
    if (!o.clips) return this.frameExtent(this.baseSprite.texture);
    let out: { front: number; back: number; top: number } | null = null;
    for (const name of o.clips) {
      for (const tex of this.sheet.animations[name] ?? []) {
        const e = this.frameExtent(tex);
        if (e) out = out ? { front: Math.max(out.front, e.front), back: Math.max(out.back, e.back), top: Math.max(out.top, e.top) } : e;
      }
    }
    return out;
  }

  /**
   * Where the unit's attack lands (duck-typed, the card detail showcase): how far attack A's impact
   * frame reaches in front of the feet, lu. Null without an attack clip.
   */
  impactReachLu(): number | null {
    const tr = track(this.sheet, this.def, 'attack', { loop: false }, 'attack');
    if (!tr || tr.impactAt === null) return null;
    const meta = this.sheet.clips[tr.anim];
    const step = impactStepOf(tr.steps, tr.impactAt, meta?.impactFrame, meta?.sequence, meta?.impactStep);
    if (step === null) return null;
    return this.frameExtent(tr.frames[step])?.front ?? null;
  }

  private frameExtent(tex: Texture | undefined): { front: number; back: number; top: number } | null {
    if (!tex || tex === Texture.EMPTY) return null;
    const o = tex.orig;
    const tr = tex.trim ?? { x: 0, y: 0, width: o.width, height: o.height };
    const a = tex.defaultAnchor ?? { x: 0.5, y: 1 };
    const ax = a.x * o.width;
    const ay = a.y * o.height;
    return { front: (tr.x + tr.width - ax) * this.k, back: (ax - tr.x) * this.k, top: (ay - tr.y) * this.k };
  }

  /**
   * Shows or hides the battle's ground marks (team ring, role glyph, level trim; duck-typed). The card
   * detail showcase draws a unit alone on its stage, with its contact shadow only.
   */
  setGroundMarks(on: boolean): void {
    this.marks = on;
    for (const c of [this.ring, this.glyph, this.trim]) if (c) c.visible = on;
  }

  /** Reduce motion and Lite (duck-typed, like the world views): no lean and no footfall dust. */
  setMotion(m: { reduce: boolean; lite: boolean }): void {
    this.reduceMotion = m.reduce;
    this.lite = m.lite;
    this.dmg.setMotion(m);
    this.lvl?.setMotion(m);
  }

  /**
   * P3 (duck-typed for the battle view and the showcase): how far the over-head stack (the health bar, the stun stars)
   * lifts so it clears the troop's crest (root lu; 0 without a crest above the head, and while the marks are off).
   */
  get overheadLiftLu(): number {
    if (!this.lvl || this.lvl.shownTier < 7) return 0;
    const top = this.lvl.topLu() * this.hk;
    // the bar sits 12 lu over the head point and is about 4 lu tall: it clears the crest's top by 2 lu
    return Math.max(0, Math.round((this.anchors.head.y + top - 6) * 10) / 10);
  }

  /**
   * P3 (duck-typed, design 4.4 "the moment"): the next level rise is a moment. The troop braces (120 ms), then the new
   * mark pops on with its bits and the level trim sweeps in; the tassel sways and settles. Call it before the pose's
   * new level arrives. Reduce motion skips the brace and the sweep: the mark fades in. False without level marks.
   */
  levelMoment(): boolean {
    if (!this.lvl?.hasMarks()) return false;
    this.momentT = 0;
    this.lvl.arm(this.reduceMotion ? 0 : MARK_BRACE_MS);
    return true;
  }

  /**
   * P3 (duck-typed): the sound of the moment `levelMoment` just started and when it plays (ms from now): on the pop,
   * after the brace (at once under Reduce motion). A borrowed stand-in while the real sound is a placeholder
   * (`levelMarks/sounds.ts`). Null at rest.
   */
  levelMomentSound(): { id: string; delayMs: number } | null {
    if (this.momentT < 0 || !this.lvl) return null;
    return { id: markSoundId(MARK_ARRIVE_SOUND), delayMs: this.reduceMotion ? 0 : MARK_BRACE_MS };
  }

  /** P3: the few bits a mark's material sheds as it pops on (clay flakes, ivory chips, hide), from its spot. */
  private shedBits(x: number, y: number, bits: number | null): void {
    if (this.reduceMotion || this.lite || !this.root.visible) return;
    const at = this.overlay.toLocal({ x, y }, this.body);
    const k = Math.max(0.6, Math.min(1.6, this.hk));
    for (let i = 0; i < 5; i++) {
      const s = partSprite(this.decor, 'fx.p.chunk', UI_ZONES);
      if (bits !== null) s.tint = bits;
      s.position.set(at.x, at.y);
      const a = -Math.PI / 2 + (i - 2) * 0.55 + (this.rng.next() - 0.5) * 0.3;
      const v = (34 + this.rng.next() * 26) * k;
      this.puffs.add(s, { vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: 260, life: 380 + this.rng.next() * 160, s0: 0.32 * k, s1: 0.22 * k, a0: 1, spin: (this.rng.next() - 0.5) * 10 });
    }
  }

  /** The age folder of the sheet this unit is drawn from (duck-typed): the merged Future's ex-Cosmic units keep `cosmic`. */
  get artAge(): AgeId | null {
    return unitSheetAge(this.def.source);
  }

  /** Queue item 40 (duck-typed): the damage stage shown (0 unhurt, 1-3 at 75%, 50% and 25% HP). */
  get damageStage(): number {
    return this.dmg.stage;
  }

  /** Queue item 40 (duck-typed): `cb` hears every step (and mend) the frame it happens, with where its burst plays. */
  onDamageStep(cb: (e: DamageStepEvent) => void): void {
    this.dmg.onStep(cb);
  }

  /** Queue item 40 (duck-typed): the live emitters (root space, lu, y down; reused array, valid until the next call). */
  damageFx(): readonly DamageEmitter[] {
    return this.dmg.emitters(this.bodyXform(), this.hk);
  }

  /** Drop 3 (duck-typed, the Crystal Guard's cracks): a damage spot on the frame on screen, in the body's space (`spotNow`). */
  damageSpot(id: string): { x: number; y: number; r: number } | null | undefined {
    return this.dmg.spotNow(id, this.hk);
  }

  /** Contact steps of a big unit since the last call (the battle view adds a little trauma for Legendaries). */
  drainFootfalls(): number {
    const n = this.footfalls;
    this.footfalls = 0;
    return n;
  }

  /**
   * R4 (duck-typed): where a projectile of `attackIndex` leaves right now (local lu from the feet,
   * x forward, y down), or null for the static muzzle anchor. Index 0 gives the playing variant's
   * impact-frame muzzle; a second attacker gives its `attack_alt` muzzle or the current frame's
   * `riderMuzzle` / `mgMuzzle`.
   */
  muzzleNow(attackIndex = 0): Pt | null {
    if (attackIndex <= 0) return this.action && this.action.name === 'attack' ? this.actionMuzzle : null;
    if (this.action && this.action.name === ALT_ATTACK && this.actionMuzzle) return this.actionMuzzle;
    return this.frameAnchor('riderMuzzle') ?? this.frameAnchor('mgMuzzle');
  }

  /**
   * Queue item 44 (duck-typed): the drawn aim of the attack variants that have loaded (degrees above the facing
   * direction; `omni` for an emitter without a direction), the variant the next attack will play, and the most this
   * unit leans toward a target now (its body type's policy, halved under Reduce motion). Null without an attack clip.
   */
  aimInfo(): { variants: { anim: string; deg: number; omni: boolean; aimed?: number[] }[]; next: string | null; maxLeanDeg: number } | null {
    if (this.destroyed) return null;
    const variants: { anim: string; deg: number; omni: boolean; aimed?: number[] }[] = [];
    for (const anim of ATTACK_VARIANTS) {
      if ((this.sheet.animations[anim]?.length ?? 0) === 0) continue;
      const c = this.clipAim(anim);
      // the drawn angles of its loaded aimed clips (contract C2): the variant can start a shot with any of them
      const aimed = c.omni ? [] : this.aimedOf(anim).map((x) => x.deg);
      variants.push({ anim, deg: c.deg, omni: c.omni === true, ...(aimed.length > 0 ? { aimed } : {}) });
    }
    if (variants.length === 0) return null;
    return { variants, next: this.nextVariant(), maxLeanDeg: this.leanPolicy.maxDeg * (this.reduceMotion ? LEAN_REDUCED_SHARE : 1) };
  }

  /**
   * Queue item 44 (duck-typed): lean toward the target by `deg` (aim up positive; clamped by the body type, halved
   * under Reduce motion). The battle view sets it every frame while the unit aims at one target, from its first
   * wind-up through every shot and the gaps between them, so the body holds the lean (an attack that starts upright
   * opens with a small counter-lean); 0 ends the aim, and the body stands up with a little follow-through. A stun
   * stands it up too; a death keeps the lean in the fall.
   */
  aimLean(deg: number): void {
    this.aimWant = Number.isFinite(deg) ? deg : 0;
  }

  /**
   * Queue item 44 (duck-typed): where the shot of `attackIndex` leaves as drawn now (lu in the root's space, x along the
   * world, y down: the impact-frame muzzle or the clip's release point, through the body's offsets, frame lock, lean,
   * squash and reaction) and the angle the drawn weapon points (degrees above the facing direction, every rotation of
   * the body included); `drawnDeg` is the clip's own aim and `leanDeg` the aim lean in it. Null once destroyed.
   */
  aimNow(attackIndex = 0): { x: number; y: number; deg: number; drawnDeg: number; leanDeg: number; omni: boolean } | null {
    if (this.destroyed) return null;
    // between attacks the weapon counts as aimed and held as in the last shot, so a held lean stays still until the next one
    const attacking = this.action !== null && this.action.name === 'attack';
    const m = this.muzzleNow(attackIndex) ?? (attackIndex <= 0 && !attacking ? this.lastAttackMuzzle : null) ?? this.anchors.muzzle;
    const alt = this.action !== null && this.action.name === ALT_ATTACK ? this.action.anim : ALT_ATTACK;
    const anim = attackIndex >= 1 ? alt : attacking && this.action ? this.action.anim : (this.lastAttackAnim ?? this.nextVariant());
    const c = this.clipAim(anim);
    const b = this.bodyXform();
    const out = throughBody(b, m, this.aimOut);
    out.deg = angleThroughBody(b, c.deg, this.facing);
    out.drawnDeg = c.deg;
    out.leanDeg = this.aimTilt.x;
    out.omni = c.omni === true;
    return out;
  }

  /** An attack clip's drawn aim: the sheet's own meta (contract C2), else the `unitAim.ts` table, else level (`clipAimOf`). */
  private clipAim(anim: string): ClipAim {
    return clipAimOf(this.sheet.clips[anim], this.aim?.clips[anim]);
  }

  /**
   * The aimed variants of a shot clip that can play now (contract C2): loaded (an extras sheet still on its way adds
   * none), with their own drawn angle, and not emitters. In level order (up45, up70, down).
   */
  private aimedOf(base: string): AimCandidate[] {
    const out: AimCandidate[] = [];
    for (const name of aimedNamesOf(base)) {
      const meta = this.sheet.clips[name];
      if ((this.sheet.animations[name]?.length ?? 0) === 0 || meta?.aimDeg === undefined || meta.omni === true) continue;
      out.push({ anim: name, deg: meta.aimDeg });
    }
    return out;
  }

  /**
   * The clip a shot of the attack variant `base` plays (contract C2): the aimed variant drawn closest to the launch angle
   * the battle view asks for (`aimAt`, degrees above the facing direction; `atlasAim.ts` `pickAimedClip`), with the same
   * timing; the base clip when nothing is asked, the clip emits rather than aims, or no aimed variant has loaded (a first
   * shot before the extras sheet). `prev`: the clip the last such shot played (its level holds near a midpoint).
   */
  private aimedFor(base: string, aimAt: number | undefined, prev: string | null): string {
    if (aimAt === undefined || !Number.isFinite(aimAt)) return base;
    const own = this.clipAim(base);
    if (own.omni) return base;
    const aimed = this.aimedOf(base);
    if (aimed.length === 0) return base;
    const candidates = [{ anim: base, deg: own.deg }, ...aimed];
    const maxLean = this.leanPolicy.maxDeg * (this.reduceMotion ? LEAN_REDUCED_SHARE : 1);
    return candidates[pickAimedClip(candidates, aimAt, prev === null ? null : aimLevelOf(prev), maxLean)]?.anim ?? base;
  }

  /**
   * Drop 3 (duck-typed, the hardlight Cover's dead screen; `docs/requests/d3-view-atlas-body-xform.md`): the body's
   * transform as last placed, in the root's space: offset (lu, y down), rotation (radians) and scale per lu. `sx` carries
   * the drawn facing (mirrored while a long retreat walks home) and the turn's narrowing; `sx` and `sy` carry the squash,
   * the pop and the cheer. Valid until the next call; null once destroyed.
   */
  bodyXformNow(): Readonly<BodyXform> | null {
    return this.destroyed ? null : this.bodyXform();
  }

  /** The body's transform as last placed: offset in the root's space, rotation, and scale per lu (x carries the facing). */
  private bodyXform(): BodyXform {
    const b = this.aimXf;
    b.x = this.body.x;
    b.y = this.body.y;
    b.rotation = this.body.rotation;
    b.sx = this.body.scale.x / this.k;
    b.sy = this.body.scale.y / this.k;
    return b;
  }

  /**
   * Whether step `i` of the aimed attack `shot` shows one of its own aimed frames (contract C2; W4 review S2), not a
   * frame of its base clip: an aimed variant reuses the base clip's frames where its weapon is not turned (the start of
   * its wind-up, the end of its recovery), and those draw the base clip's pose.
   */
  private aimedFrame(shot: Track, i: number): boolean {
    const base = aimedBaseOf(shot.anim);
    if (base === null) return false;
    const frames = this.sheet.animations[base];
    return frames === undefined || shot.frames[i] !== frames[i];
  }

  /**
   * Whether the attack `a` is an aimed clip whose lean as drawn still goes against its way by more than a degree (W4
   * review S2: leaned into its shot). Its recovery then stays until the lean is back (no hit pose or walk cuts it, so its
   * base pose never shows leaned the other way); the sim's next attack, a stun or a death still take over at once.
   */
  private leaningAgainst(a: Track): boolean {
    const lvl = aimLevelOf(a.anim);
    const x = this.aimTilt.x;
    return lvl !== '' && Math.abs(x) > 1 && aimedLean(lvl, x) !== x;
  }

  /** An attack's release step: its impact step (the clip's own when it plays without the sim's timing), else none. */
  private releaseStep(shot: Track): number {
    const meta = this.sheet.clips[shot.anim];
    return shot.impactStep ?? meta?.impactStep ?? meta?.impactFrame ?? Infinity;
  }

  /** The aimed shot `aimedLeanEnd` last worked out, and its answer. */
  private leanEndOf: Track | null = null;
  private leanEndMs = 0;

  /**
   * Until when (ms into the track) the aimed shot `shot` may lean against its own way (W4 review S2): its release and
   * the frames after it while its weapon is still up, until the spring's time to stand up again
   * (`AIMED_LEAN_RETURN_MS`) before the base clip's first frame after the release (or the clip's end), so the base pose
   * never shows leaned the other way. Worked out once per shot (its timeline is fixed when it starts).
   */
  private aimedLeanEnd(shot: Track): number {
    if (this.leanEndOf === shot) return this.leanEndMs;
    const base = aimedBaseOf(shot.anim);
    const own = base !== null ? this.sheet.animations[base] : undefined;
    const release = this.releaseStep(shot);
    const total = shot.steps.reduce((a, b) => a + b, 0);
    const segs = shot.timeline ?? shot.steps.map((ms, step) => ({ step, ms: total > 0 ? (ms * shot.durationMs) / total : ms }));
    let at = 0;
    let end = shot.durationMs;
    for (const s of segs) {
      if (s.step > release && own !== undefined && shot.frames[s.step] === own[s.step]) {
        end = at;
        break;
      }
      at += s.ms;
    }
    this.leanEndOf = shot;
    this.leanEndMs = end - (this.reduceMotion ? AIMED_LEAN_RETURN_REDUCED_MS : AIMED_LEAN_RETURN_MS);
    return this.leanEndMs;
  }

  /** Where the attack playing now is in its timeline, for the lean's anticipation; null between attacks. */
  private leanTiming(): LeanTiming | null {
    const a = this.action;
    if (!a || a.name !== 'attack' || a.impactAtMs === null) return null;
    const tm = this.leanTm;
    tm.t = a.t;
    tm.impactAtMs = a.impactAtMs;
    return tm;
  }

  /**
   * R3 (duck-typed): a second sim attack (`attackIndex >= 1`: riders, sponsons, an MG). It never
   * replaces the body's attack: while the unit stands and no attack plays, the sheet's `attack_alt`
   * plays (warped to its own wind-up); otherwise a small accent shows at the rider or MG anchor on
   * the impact beat and the gait keeps running.
   */
  playAlt(o: { impactAtMs?: number; aimAt?: number } = {}): void {
    if (this.destroyed || this.dead) return;
    const busy = this.action !== null && (this.action.name === 'attack' || this.action.name === 'ability' || this.action.name === 'spawn' || this.action.hold);
    if (!busy && !this.stunned && !this.isMoving() && (this.sheet.animations[ALT_ATTACK]?.length ?? 0) > 0) {
      // contract C2: the second attacker's aimed variant drawn closest to its shot (`aimAt`), else attack_alt itself
      const t = track(this.sheet, this.def, ALT_ATTACK, o.impactAtMs !== undefined ? { impactAtMs: o.impactAtMs } : {}, this.aimedFor(ALT_ATTACK, o.aimAt, null));
      if (t) {
        this.action = t;
        this.actionMuzzle = this.muzzleOf(t);
        return;
      }
    }
    const at = this.clockMs + Math.max(0, o.impactAtMs ?? 0);
    this.accents.push(at);
    // review N2: the riders' wind-up usually starts during the body's gore; if enough of it is left
    // when the gore ends (and the unit still stands), the throw itself plays then
    if (busy && this.action?.name === 'attack' && o.impactAtMs !== undefined && !this.isMoving() && (this.sheet.animations[ALT_ATTACK]?.length ?? 0) > 0) this.pendingAlt = at;
  }

  /** Starts a pending rider shot as `attack_alt` once the body is free (review N2). */
  private startLateAlt(): void {
    if (this.pendingAlt === null) return;
    const left = this.pendingAlt - this.clockMs;
    if (left < ALT_LATE_MIN_MS || this.dead || this.stunned || this.isMoving()) {
      if (left < ALT_LATE_MIN_MS || this.dead) this.pendingAlt = null;
      return;
    }
    if (this.action) return;
    const t = track(this.sheet, this.def, ALT_ATTACK, { impactAtMs: left }, ALT_ATTACK);
    if (!t) {
      this.pendingAlt = null;
      return;
    }
    const at = this.pendingAlt;
    this.accents = this.accents.filter((x) => x !== at);
    this.pendingAlt = null;
    this.action = t;
    this.actionMuzzle = this.muzzleOf(t);
  }

  /**
   * A1 (duck-typed, `CombatView`): the reach of an attack clip at its impact frame, facing +x, in lu from the
   * feet (the tip tracker the sheet writes per frame, the body's lunge from the team-colour layer, the idle
   * extents; see `computeReach`). `clip` defaults to the attack playing, else the variant the next attack will
   * play (so a unit walking into a fight stages for the swing it will show, review A S1); a variant whose extras
   * sheet has not loaded answers for the main attack (the one that plays). Null without an attack clip.
   */
  reach(clip?: string): Reach | null {
    if (this.destroyed) return null;
    const main = this.def.clips['attack']?.ref ?? 'attack';
    const want = clip ?? (this.action && isAttackAnim(this.action.anim) ? this.action.anim : this.nextVariant());
    let anim = want === undefined || want === 'attack' ? main : want;
    if (!(this.sheet.animations[anim]?.length ?? 0)) anim = main;
    if (!(this.sheet.animations[anim]?.length ?? 0)) return null;
    // item 38 B0: the bundle's trackers arrived after a reach was taken: take it again
    if (this.reachRev !== this.dmg.trackersRev) {
      this.reachRev = this.dmg.trackersRev;
      this.reachCache.clear();
    }
    const hit = this.reachCache.get(anim);
    if (hit !== undefined) return hit;
    const r = computeReach(this.sheet, anim, this.def.clips['idle']?.ref ?? 'idle', this.impactAtOf(anim), this.k, this.hk);
    const out = r ? this.withTrackers(r, anim) : r;
    this.reachCache.set(anim, out);
    return out;
  }

  /**
   * Item 38 B0 (duck-typed): changes when the view's contact data does (its damage bundle's torso and head trackers
   * arrived after the battle view took its reach and body), so the battle view asks again.
   */
  get contactRevision(): number {
    return this.dmg.trackersRev;
  }

  /**
   * Item 38 B0: the torso from the bundle's tracked torso box instead of the team-colour layer's (which spans barding,
   * pennants, shields and capes), and the head on the impact frame and at idle; the estimate stays where the unit has
   * no trackers.
   */
  private withTrackers(r: Reach, anim: string): Reach {
    const meta = this.sheet.clips[anim];
    const step = clipImpactStep(meta, this.sheet.animations[anim]?.length ?? 0, this.impactAtOf(anim));
    const frame = step === null ? null : (meta?.sequence?.[step] ?? step);
    const t = trackerReach(this.dmg.data, anim, this.def.clips['idle']?.ref ?? 'idle', frame, this.hk);
    return t ? { ...r, ...t } : r;
  }

  /** A1 (duck-typed): a presentation offset along world x (lu) on top of the pose, outside the R2 frame lock. */
  setOffsetX(lu: number): void {
    this.offsetX = Number.isFinite(lu) ? lu : 0;
    if (!this.destroyed) this.root.x = this.rootX + this.offsetX;
  }

  /** A1 (duck-typed): the share 0..1 of each attack's authored lunge taken back on its strike and recovery. */
  setLungeComp(share: number): void {
    this.lungeShare = Number.isFinite(share) ? Math.max(0, Math.min(1, share)) : 0;
  }

  /**
   * A2 (duck-typed): an additive hit reaction on top of whatever plays: a push along `dir` (world), a tilt about the
   * feet with the head snapping back, a squash, all by `tier` and the unit's mass (`REACTION`). The pose: the full hit
   * clip when idle; a short hit-pose insert while walking (the walk runs on underneath); a recovery after the impact
   * hold is cut short and bridged by the insert; a wind-up and its impact hold always show (the recoil only). A hit
   * during a reaction restarts it at the stronger of the two. A frozen (time-stopped) unit does not react.
   */
  react(tier: HitTier, dir: 1 | -1, kind?: string, effective?: boolean): void {
    if (this.destroyed) return;
    // item 40: the blow's kind keys the mark of the step it crosses (a frozen unit takes its marks silently)
    if (kind !== undefined) this.dmg.noteBlow(kind as BlowKind, effective === true);
    if (this.frozenPose) return;
    if (!this.reacted) {
      // A4: the first hit in a battle bakes the bits this age's fallen leave, in idle time, so no death frame bakes
      // a part (menus, which never hit, bake none)
      warmBits(this.decor, Math.max(0, FX_AGES.indexOf(unitSheetAge(this.def.source) ?? 'stone')));
    }
    this.reacted = true;
    // a flash earlier this frame started the old flinch and squash: the reaction replaces them
    this.flinchT = -1;
    this.squashT = -1;
    if (this.dead) return;
    const m = (REACTION[tier] ?? REACTION.light)[this.mass()];
    const k = this.reduceMotion ? REACT_REDUCE : 1;
    const cur = this.rx;
    const left = cur ? Math.max(0, 1 - cur.t / cur.ms) : 0;
    const keep = (fresh: number, old: number | undefined): number => Math.max(fresh, (old ?? 0) * left);
    this.rx = {
      t: 0,
      ms: m.ms,
      dir: dir < 0 ? -1 : 1,
      push: keep(m.pushLu * k, cur?.push),
      tilt: keep(((m.tiltDeg * Math.PI) / 180) * k, cur?.tilt),
      squash: keep(m.squash * k, cur?.squash),
    };
    if (this.stunned) return;
    // drop 2: the Firing Line's kneeling front member takes its hits on its knee and a Square's member in its brace, the
    // reaction alone (the hit clip and its insert start from the standing guard)
    if (this.braced()) return;
    const hitAnim = this.def.clips['hit']?.ref ?? 'hit';
    const hasHit = (this.sheet.animations[hitAnim]?.length ?? 0) >= 2;
    const a = this.action;
    if (a && (isAttackAnim(a.anim) || a.name === 'attack' || a.name === 'ability')) {
      // (an aimed shot leaning against its clip's way keeps its recovery until the lean is back: W4 review S2)
      if (a.t < a.releaseMs || this.leaningAgainst(a)) return;
      // the recovery gives way to the hit: the attack ends here and the hit pose bridges to the idle
      this.action = null;
      this.actionMuzzle = null;
      if (hasHit) this.startInsert(hitAnim);
      return;
    }
    if (a && (a.name === 'spawn' || a.hold)) return;
    if (this.isMoving() || (a && a.name !== 'hit')) {
      if (hasHit) this.startInsert(hitAnim);
      return;
    }
    // under sustained blows (three Bonkers on one Rhino) the running hit clip plays on and the recoil answers each
    // blow; only a nearly finished one restarts, so an idle victim never locks on the clip's first frames
    if (a && a.name === 'hit' && a.t < HIT_INSERT_GAP_MS) return;
    this.insertT = -1;
    this.play('hit');
  }

  /**
   * F1 (items 51/52, A18.17.3; duck-typed): a shove that pushed nobody staggers this troop. It reels back along `dir`
   * (world) on its feet, the head snapped back and held a beat, then recovers (`STAGGER` by its mass, 150-200 ms;
   * Reduce motion keeps the shape at `REACT_REDUCE`). The sim cancelled its pending windup with it: a swing short of
   * its impact frame ends here, as under a knockback, and the hit pose shows (held `STAGGER_HOLD_MS` over a walk). A
   * pose, not particles, so it reads in Lite and with Reduce motion; a spoiled swing's fizzle is the mapper's effect.
   */
  stagger(dir: 1 | -1): void {
    if (this.destroyed || this.dead || this.frozenPose) return;
    this.cancelSwing();
    const m = STAGGER[this.mass()];
    const k = this.reduceMotion ? REACT_REDUCE : 1;
    this.reacted = true;
    this.flinchT = -1;
    this.squashT = -1;
    this.rx = { t: 0, ms: m.ms, dir: dir < 0 ? -1 : 1, push: m.pushLu * k, tilt: ((m.tiltDeg * Math.PI) / 180) * k, squash: m.squash * k, stagger: true };
    if (this.stunned) return;
    const hitAnim = this.def.clips['hit']?.ref ?? 'hit';
    if ((this.sheet.animations[hitAnim]?.length ?? 0) < 2) return;
    const a = this.action;
    // a hit clip (the cut swing's, or one playing) carries the reel; a spawn or a held pose keeps its frames; a swing
    // that already landed keeps its follow-through (the recoil alone)
    if (a && (a.name === 'hit' || a.name === 'spawn' || a.hold || isAttackAnim(a.anim) || a.name === 'attack' || a.name === 'ability')) return;
    if (this.isMoving() || a) {
      if (this.insertT < 0) this.startInsert(hitAnim);
      if (this.insertT >= 0) this.insertHoldMs = Math.max(this.insertHoldMs, STAGGER_HOLD_MS);
      return;
    }
    this.insertT = -1;
    this.play('hit');
  }

  /**
   * A2/A8 (duck-typed): a lift arc of the body over `ms` (the battle view moves x): a sim knockback (a hop with a
   * backward tilt; with `tumble`, a backflip about the hit centre), or a pounce or leap (a stretched take-off nose up,
   * the nose dipping toward the landing). The R2 frame lock lets go for the arc and re-plants on landing, where the
   * body squashes and `onLand` fires. Reduce motion: half the lift and tilt, no tumble. A new arc replaces one in flight.
   * A knockback also ends the swing the sim cancelled with it (`cancelSwing`).
   */
  airborne(o: { ms: number; liftLu: number; kind: AirKind; tumble: boolean; onLand?: () => void }): void {
    if (this.destroyed) return;
    const reduce = this.reduceMotion;
    if (o.kind === 'knockback') this.cancelSwing();
    this.air = {
      t: 0,
      ms: Math.max(60, Number.isFinite(o.ms) ? o.ms : 220),
      lift: Math.max(0, Number.isFinite(o.liftLu) ? o.liftLu : 0) * (reduce ? 0.5 : 1),
      kind: o.kind,
      tumble: o.tumble && !reduce && !hovers(this.gait),
      ...(o.onLand ? { onLand: o.onLand } : {}),
    };
  }

  /**
   * A sim knockback cancels every pending swing of the unit (A2.7; `airborne` with `kind: 'knockback'` is called on
   * exactly that event): an attack still short of its impact frame ends, and the hop shows the hit pose instead, so
   * no impact frame lands on nothing (review A, S7). A blow already landed keeps its follow-through. The riders' and
   * gunners' pending shots went with it (their accents never fire).
   */
  private cancelSwing(): void {
    if (this.dead) return;
    this.accents = [];
    this.pendingAlt = null;
    const a = this.action;
    if (!a || !isAttackAnim(a.anim) || a.t >= (a.impactAtMs ?? a.releaseMs)) return;
    this.action = null;
    this.actionMuzzle = null;
    const hit = track(this.sheet, this.def, 'hit', { loop: false });
    if (hit && hit.frames.length >= 2) this.action = hit;
  }

  /**
   * A4 (duck-typed): death with weight. The die clip plays (a thrown body a little faster, a heavy one slower); a light
   * or medium body under a heavy blow is thrown up along the fall before it lands, everything else crumples. The throw
   * starts where the clip's body leaves its stand (`deathFallMs`, from its contact and step times), not at the blow, so
   * the troop is not lifted upright through its stagger and the arc lands on the sheet's own contact; a short arc lifts
   * less (`deathThrowLift`: one gravity), and a clip that draws its own air (`deathOwnAir`: the blast, the back fall's
   * launch) keeps the arc's lean but gets no lift on top. On the
   * ground frame (`deathGroundMs`) the body squashes, bounces a little (heavy bodies thud instead) and `onLand` fires;
   * then it lies `lieMs` and sinks and fades over `fadeMs`, and `finished` turns true. Ring, glyph and trim go at
   * once; the contact shadow stays under the body and fades with it. The x travel is the battle view's
   * (`setOffsetX`). The KO stars of the sheet's hand-off still pop; its poof, which hid the body, does not. Reduce
   * motion: no throw, no bounce, half the squash. `play('die')` keeps the old cartoon path.
   *
   * Item 57 C11: `fallLu` (a flyer's height above the ground it lands on) makes the death a crash: the craft keeps its
   * place for a beat, then falls with gravity while its die clip noses it over (`fallShare` says how far it has
   * dropped; the battle view moves the body down by it), pitches further nose-down as it gains speed, and lands on
   * the ground with a hard squash and a rocking settle; `onLand` fires on the impact.
   */
  dieWith(o: { dir: 1 | -1; tier: HitTier; heavy: boolean; lieMs: number; fadeMs: number; onLand?: () => void; fallLu?: number }): void {
    if (this.destroyed || this.dead) return;
    this.dmg.die();
    this.play('die');
    const tr = this.action;
    if (!this.dead || !tr) return;
    const falls = o.fallLu !== undefined && Number.isFinite(o.fallLu) && o.fallLu > 0;
    const fall = falls ? flyerFall(o.fallLu ?? 0, this.def.heightLu, this.reduceMotion) : null;
    let style = deathStyle(o.tier, o.heavy, this.mass(), this.reduceMotion);
    // a crash is no throw (the fall is its arc) and lands hard: a deeper squash, a short bounce
    if (fall) style = { ...style, fling: false, liftLu: 0, speed: 1, bounceLu: this.reduceMotion ? 0 : CRASH_BOUNCE_LU, squash: CRASH_SQUASH * (this.reduceMotion ? 0.5 : 1) };
    const authored = tr.steps.reduce((a, b) => a + b, 0);
    tr.durationMs = Math.max(1, authored / style.speed);
    const meta = this.sheet.clips[tr.anim];
    const groundMs = deathGroundMs(tr.steps, meta?.groundAtMs, meta?.contactStep);
    const landAt = fall ? fall.delayMs + fall.ms : groundMs / style.speed;
    // WP4 request death-fling-lift: the throw and the depth settle wait for the clip's fall (a crash keeps its own timing);
    // the throw lifts by its airtime (one gravity) and not at all where the clip draws its own air
    const fallMs = fall ? 0 : deathFallMs(tr.steps, groundMs, meta);
    const fallAt = Math.min(landAt, fallMs / style.speed);
    if (style.fling && style.liftLu > 0) {
      const heightUnits = (this.sheet.heightLu ?? this.def.heightLu) / (this.sheet.luPerUnit || 1);
      const own = deathOwnAir(tr.frames.map((f) => textureBox(f)), tr.steps, groundMs, heightUnits);
      style = { ...style, liftLu: own ? 0 : deathThrowLift(style.liftLu, groundMs - fallMs) };
    }
    this.deathFx = this.deathFx.filter((f) => f.id === 'fx.ko_stars').map((f) => ({ ...f, atMs: f.atMs / style.speed }));
    this.hideAtMs = -1;
    this.death = {
      dir: o.dir < 0 ? -1 : 1,
      style,
      fallAt,
      landAt,
      lieMs: Math.max(0, Number.isFinite(o.lieMs) ? o.lieMs : 0),
      fadeMs: Math.max(1, Number.isFinite(o.fadeMs) ? o.fadeMs : 300),
      ...(o.onLand ? { onLand: o.onLand } : {}),
      landed: false,
      sinkDust: false,
      sq: 0,
      alpha: 1,
      cached: false,
      layered: false,
      fall,
      tip: fall !== null && this.endsOnEnd(tr),
    };
    this.setGroundMarks(false);
    // WP4 kill hop: a body that dies under a lift arc (a killing blow's knockback) does not ride it up upright
    if (!fall) this.foldAir();
    // the craft's own contact shadow shows once it is on the ground (the battle view draws the one on the ground below)
    if (fall && this.shadow) this.shadow.visible = false;
  }

  /**
   * WP4 kill hop: a lift arc in flight when the body dies (`killHopFold`). A killing blow's knockback arrives in the same
   * tick as the death, so its hop has not left the ground: it becomes a skid along the blow (the battle view still
   * carries the push), keeping the knockback's lean but no lift, backflip or landing squash, and the die clip plays from
   * the ground. A body already rising (a hop from an earlier blow) stops rising and falls from where it is with the
   * arc's gravity, turning upright (or on through its backflip) as it comes down; one past the top falls on as it was.
   * Without this the corpse rode the hop 10-15 lu up, standing in its die clip's stagger, for about 200 ms.
   */
  private foldAir(): void {
    const a = this.air;
    if (!a || a.skid || a.drop) return;
    const f = killHopFold(a.t / a.ms, a.lift, a.ms);
    if (f.mode === 'keep') return;
    if (f.mode === 'skid') {
      a.lift = 0;
      a.tumble = false;
      a.skid = true;
      return;
    }
    const s = airShape(a.kind, a.t / a.ms, a.tumble);
    const rot0 = -this.facing * (s.backTilt * this.airTilt(a.kind) + s.spin * Math.PI * 2);
    // a backflip past a quarter turn carries on round to upright; one that has barely started turns back
    const rot1 = a.tumble && s.spin >= 0.25 ? -this.facing * Math.PI * 2 : 0;
    a.drop = { at: a.t, fromLu: f.fromLu, ms: f.ms, rot0, rot1 };
  }

  /** C11: does the die clip end with the craft standing on its nose (`standsOnEnd`, against its idle frame)? */
  private endsOnEnd(die: Track): boolean {
    if (this.noseDownWreck) return true;
    const idle = this.sheet.animations[this.def.clips['idle']?.ref ?? 'idle'] ?? this.sheet.animations['idle'];
    return standsOnEnd(textureBox(die.frames[die.frames.length - 1]), textureBox(idle?.[0]));
  }

  /**
   * Item 57 C11 (duck-typed, the battle view): how far a crashing flyer has fallen, as a share of its height above the
   * ground (0 in the air, 1 on the ground; 0 for any other death). On the view's animation clock, so the impact the
   * battle view draws and the view's own landing beat happen on the same frame.
   */
  fallShare(): number {
    const d = this.death;
    const tr = this.action;
    if (!d?.fall || !tr) return 0;
    if (d.landed) return 1;
    return fallShape((tr.t - d.fall.delayMs) / Math.max(1, d.fall.ms));
  }

  /**
   * WP4 request death-fling-lift (duck-typed, the battle view): how far a dying ground body has settled back in depth,
   * 0..1 on the view's animation clock: 0 while the die clip still stands (its stagger), rising to 1 from the clip's
   * fall step (`deathFallMs`) over its fall to the contact, but over at least `DEATH_SETTLE_MIN_MS` (a quick fall
   * finishes its settle as a short skid after the contact). The battle view settles the body back by it (eased), so a
   * troop does not glide back upright before it falls. Null without a weighted ground death, or for one that falls at
   * once (a clip that does not say when it lands): the battle view then eases the settle from the blow, as before.
   */
  settleShare(): number | null {
    const d = this.death;
    const tr = this.action;
    if (!d || d.fall || !tr || !(d.fallAt > 0)) return null;
    return Math.max(0, Math.min(1, (tr.t - d.fallAt) / Math.max(DEATH_SETTLE_MIN_MS, d.landAt - d.fallAt)));
  }

  /** A4: the weighted death at track time `t`: lift and lean of a throw, the landing beat, then lie, sink and fade. */
  private stepDeath(t: number): { y: number; rot: number } {
    const d = this.death;
    if (!d) return { y: 0, rot: 0 };
    if (!d.landed && t >= d.landAt) {
      d.landed = true;
      d.onLand?.();
    }
    let y = 0;
    let rot = 0;
    d.sq = 0;
    if (t < d.landAt) {
      // the throw's arc runs from the clip's fall step to its contact (from the blow when the clip falls at once)
      const span = d.landAt - d.fallAt;
      const u = span > 0 ? Math.max(0, (t - d.fallAt) / span) : 1;
      if (d.fall) {
        // C11: the nose drops further as the craft gains speed (on top of the die clip's nose-over)
        const f = Math.max(0, Math.min(1, (t - d.fall.delayMs) / Math.max(1, d.fall.ms)));
        rot = this.facing * CRASH_PITCH_RAD * f * f * (this.reduceMotion ? 0.5 : 1);
      } else if (d.style.fling) {
        y = -d.style.liftLu * 4 * u * (1 - u);
        rot = d.dir * DEATH_THROW_TILT_RAD * Math.sin(u * Math.PI);
      }
    } else {
      const since = t - d.landAt;
      const land = deathLanding(since);
      d.sq = land.squash * d.style.squash;
      y = -d.style.bounceLu * land.bounce;
      if (d.fall) {
        // C11: the wreck keeps the pitch it hit with and rocks to rest; one that came down standing on its nose tips over
        // onto it (the tail falls back toward the ground), about its nose
        rot = this.facing * (CRASH_PITCH_RAD * (this.reduceMotion ? 0.5 : 1) + (this.reduceMotion ? 0 : CRASH_ROCK_RAD * crashRock(since, this.def.heightLu)));
        this.feetRot = d.tip ? -this.facing * CRASH_TIP_RAD * (this.reduceMotion ? 1 : crashTip(since)) : 0;
        if (this.shadow && !this.shadow.visible) this.shadow.visible = true;
      }
      const fade = deathFade(since, d.lieMs, d.fadeMs);
      d.alpha = fade.alpha;
      // the fading body is one picture, not see-through layers (legs, harness and team colour showed through each
      // other, review A N10): its lying pose no longer changes, so it fades as a texture of itself (one small texture a
      // fading body, at the sheet's own density, returned when the view goes). Chosen once, when the fade starts: a
      // fade shown in a few steps, Lite and the bodies past the cap fade as layers (`MAX_PICTURE_FADES`).
      if (fade.alpha < 1 && !d.cached && !d.layered) {
        if (!this.lite && this.frameDt * PICTURE_FADE_MIN_FRAMES <= d.fadeMs && AtlasUnitView.pictureFadeFree()) {
          d.cached = true;
          AtlasUnitView.pictureFades.add(this);
          this.body.cacheAsTexture({ resolution: 1 });
        } else d.layered = true;
      }
      y += DEATH_SINK_LU * fade.sink;
      if (fade.sink > 0 && !d.sinkDust) {
        d.sinkDust = true;
        if (!this.lite && !this.reduceMotion) this.dustPoof(0, -2, 0.45 * Math.max(1, this.def.heightLu / 68));
      }
    }
    const a = (this.def.filters?.alpha ?? 1) * d.alpha;
    this.body.alpha = a;
    this.overlay.alpha = d.alpha;
    // (the contact shadow fades with it in `place`)
    return { y, rot };
  }

  private startInsert(anim: string): void {
    // under sustained fire the walk still shows between hit poses (the recoil answers every hit)
    if (this.clockMs - this.insertAt < HIT_INSERT_GAP_MS) return;
    this.insertAnim = anim;
    this.insertT = 0;
    this.insertAt = this.clockMs;
    this.insertHoldMs = HIT_INSERT_MS[1];
  }

  /** The impact point of an attack clip (A shares the manifest's; a variant may carry its own, ANIM_SPEC 2.0). */
  private impactAtOf(anim: string): number | null {
    const main = this.def.clips['attack']?.ref ?? 'attack';
    if (anim === main) return this.def.events.attack.impactAt;
    return this.sheet.clips[anim]?.impactAt ?? this.def.events.attack.impactAt;
  }

  /** The per-step lunge of an attack clip (texture units) and the step its compensation starts on. */
  private lungeData(anim: string): { curve: number[]; from: number } | null {
    const hit = this.lungeCache.get(anim);
    if (hit) return hit;
    const frames = this.sheet.animations[anim];
    if (!frames || frames.length === 0) return null;
    const idle = idleBody(this.sheet, this.def.clips['idle']?.ref ?? 'idle') ?? idleBody(this.sheet, anim);
    if (!idle) return null;
    const meta = this.sheet.clips[anim];
    const d = { curve: lungeCurve(this.sheet, anim, idle), from: compFromStep(meta, clipImpactStep(meta, frames.length, this.impactAtOf(anim))) };
    this.lungeCache.set(anim, d);
    return d;
  }

  /** A1: the lunge compensation of the step on screen; a clip switch eases it instead of popping. */
  private updateLungeComp(tr: Track, step: number, dtMs: number): void {
    let target = 0;
    if (this.lungeShare > 0 && !this.dead && isAttackAnim(tr.anim)) {
      const d = this.lungeData(tr.anim);
      if (d) target = lungeCompLu(d.curve, step, d.from, this.lungeShare, this.k);
    }
    if (tr === this.compTrack) {
      this.compLu = target;
      return;
    }
    this.compLu = Math.abs(target - this.compLu) < 0.05 ? target : easeExp(this.compLu, target, dtMs, LUNGE_COMP_EASE_MS);
    if (Math.abs(target - this.compLu) < 0.05) this.compTrack = tr;
  }

  setPose(p: UnitPose): void {
    if (this.destroyed) return;
    this.root.position.set(p.x + this.offsetX, p.y);
    this.rootX = p.x;
    this.poseFacing = p.facing;
    this.led = p.led === true;
    if (this.turnT < 0 && this.drawnFacing() !== this.facing) this.applyFacing(this.drawnFacing());
    this.root.alpha = p.alpha;
    if (p.roleGlyph !== this.glyphGroup) {
      this.glyphGroup = p.roleGlyph;
      this.glyph?.destroy({ children: true });
      this.glyph = partSprite(this.decor, `icon.role.${p.roleGlyph}`, UI_ZONES, this.team);
      this.glyph.visible = this.marks;
      this.glyph.position.set(0, 5.2);
      this.glyph.scale.set(STYLE.roleGlyphLu / 17.2, (STYLE.roleGlyphLu / 17.2) * 0.72);
      this.glyph.alpha = 0.85;
      this.ground.addChild(this.glyph);
    }
    this.lvl?.setTier(markTierOf(p.levelTrim));
    if (p.levelTrim !== this.trimName) {
      this.trimName = p.levelTrim;
      this.trim?.destroy({ children: true });
      this.trim = p.levelTrim === 'none' ? null : partSprite(this.decor, `trim.${p.levelTrim}`, UI_ZONES);
      if (this.trim) this.trim.visible = this.marks;
      if (this.trim) {
        this.trim.position.set(9.6, 5.4);
        this.trim.scale.set(STYLE.levelTrimScale);
        this.ground.addChild(this.trim);
      }
    }
    if (p.stunned !== this.stunned) {
      this.stunned = p.stunned;
      this.showStars(p.stunned);
      this.play(p.stunned ? 'stun' : this.requested);
    }
    if (p.frozen !== this.frozenPose) {
      this.frozenPose = p.frozen;
      this.showClock(p.frozen);
      this.body.tint = p.frozen ? 0xd9d2f2 : 0xffffff;
    }
    this.showBubble(p.shieldBp);
    // item 40: the damage stage from the HP drawn (a step's burst is placed through the body as placed last)
    this.dmg.xformOf ??= () => this.bodyXform();
    this.dmg.hk = this.hk;
    this.dmg.setHp(p.hpBp);
    const tint = this.dmg.tint;
    if (tint !== this.dmgTint) {
      this.dmgTint = tint;
      this.baseSprite.tint = tint;
      this.ghostBase.tint = tint;
    }
  }

  /**
   * `variant` (duck-typed, the card detail showcase): plays that attack variant instead of the next one
   * of the per-unit cycle (R4), when it has loaded. `aimAt` (duck-typed, the battle view; contract C2): the launch
   * angle the shot asks for, which picks the variant's aimed clip drawn closest to it (`aimedFor`).
   */
  play(clip: ClipName | string, o?: { durationMs?: number; impactAtMs?: number; loop?: boolean; variant?: string; aimAt?: number }): void {
    if (this.destroyed || this.dead) return;
    if (clip === ALT_ATTACK) {
      this.playAlt({ ...(o?.impactAtMs !== undefined ? { impactAtMs: o.impactAtMs } : {}), ...(o?.aimAt !== undefined ? { aimAt: o.aimAt } : {}) });
      return;
    }
    if (clip === 'idle' || clip === 'walk' || clip === 'victory') this.requested = clip;
    if (this.stunned && (clip === 'idle' || clip === 'walk')) return;
    if (clip === 'spawn' && !(this.sheet.animations['spawn']?.length)) {
      // review B1: no spawn frames: the pop and the dust are code motion, and no action holds the
      // body (the idle fallback used to loop forever, so units glided down the lane in their guard)
      this.startSpawn();
      return;
    }
    // review M2: a hit taken on the move squashes and flashes (R6) but keeps the walk running
    if (clip === 'hit' && this.isMoving()) return;
    // a hit never cuts an attack (or the riders' attack_alt) before its impact hold has shown; the
    // battle view guards the body attack, this guards attack_alt too (it sets no one-shot timer there)
    if (clip === 'hit' && this.action && isAttackAnim(this.action.anim) && (this.action.t < this.action.releaseMs || this.leaningAgainst(this.action))) return;
    const loops = LOOP_CLIPS.has(clip);
    let opts = o;
    const pose = this.poseFor(clip);
    if (clip === 'walk') {
      // play the walk at the sim's speed so the feet stay planted (sheet `naturalSpeedLuPerS`; a charge its own)
      const t0 = track(this.sheet, this.def, 'walk', {}, pose);
      if (t0 && t0.name === 'walk' && (t0.anim === 'walk' || t0.anim === pose)) {
        const authored = t0.steps.reduce((a, b) => a + b, 0);
        const natural = this.naturalSpeed(t0.anim);
        // R1: the measured velocity wins over the requested length once the battle view reports it
        opts = { ...o, durationMs: this.gaitV !== null ? gaitWalkDurationMs(authored, natural, this.gaitV) : atlasWalkDurationMs(authored, natural, o?.durationMs) };
        if (this.gaitV !== null) this.walkDir = this.dirNow();
      }
    }
    // R4: the attack variant comes from a fixed per-unit cycle over the variants that have loaded; C2: its aimed clip
    let anim = clip === 'attack' ? this.aimedFor(this.variantFor(o?.variant), o?.aimAt, this.lastAttackAnim) : pose;
    // drop 2's Firing Line: a shot from the kneel is the kneeling shot, aimed like any shot (C2: its aimed clip drawn
    // closest to the launch angle). A shot aimed up that it has no aimed clip for (a sheet without them) keeps its
    // standing aimed clip, so it leaves along the drawn musket (item 44), and the kneel locks again after it.
    if (clip === 'attack' && anim !== undefined && this.kneels()) {
      const kneeling = this.aimedFor(KNEEL_SHOT, o?.aimAt, this.lastAttackAnim);
      if (aimedBaseOf(anim) === null || aimedBaseOf(kneeling) !== null) anim = kneeling;
    }
    // a one-shot never loops, whatever the clip it falls back to (review B1)
    const t = track(this.sheet, this.def, clip, loops ? { loop: true, ...opts } : { ...opts, loop: false }, anim);
    if (!t) return;
    // A8: the recovery after the impact at a per-unit, per-swing speed (the impact step and its hold unchanged)
    if (clip === 'attack' && t.timeline && t.impactStep !== null) {
      t.timeline = jitterRecovery(t.timeline, t.impactStep, recoveryScale(this.unitId, this.attackPlays));
      t.durationMs = Math.max(1, t.timeline.reduce((a, seg) => a + seg.ms, 0));
    }
    if (clip === 'spawn') this.startSpawn();
    if (clip === 'attack' || clip === 'ability') this.setTurned(false, true);
    // item 44: an attack keeps the lean the unit holds (the battle view sets it again right after); only one that
    // starts from upright opens with the counter-lean
    if (clip === 'attack' && t.anim) {
      this.aimFromUpright = Math.abs(this.aimTilt.x) < 1;
      this.lastAttackAnim = t.anim;
    }
    // a body attack takes over from the riders' attack_alt: their throw still shows as the accent
    const alt = this.action;
    if (!loops && alt && alt.name === ALT_ATTACK && alt.impactAtMs !== null && alt.t < alt.impactAtMs) this.accents.push(this.clockMs + alt.impactAtMs - alt.t);
    if (clip === 'victory' && !this.cheer && !this.dead) this.cheer = { kind: cheerKind(this.gait, this.mass()), t: 0, delay: cheerDelayMs(this.unitId), amp: 1, wait: 0 };
    if (clip === 'die') this.die();
    if (loops && opts?.loop !== false) {
      // keep the phase when a loop restarts at a new speed (no foot pop; a pose that has locked stays in its held part)
      if (this.base && this.base.anim === t.anim && this.base.durationMs > 0) t.t = (this.base.loopFrom > 0 ? loopTime(this.base) : this.base.t % this.base.durationMs) * (t.durationMs / this.base.durationMs);
      // item 57 R1: a new loop starts at the unit's own phase, never at 0, so units that switch together (a line that
      // stops, a queue that walks on) do not move in step; a pose that locks first still plays its lock from the start
      else if (t.loopFrom === 0) t.t = this.loopStart(t.anim) * t.durationMs;
      this.base = t;
    } else {
      this.action = t;
      this.actionMuzzle = clip === 'attack' ? this.muzzleOf(t) : null;
      if (clip === 'attack') this.lastAttackMuzzle = this.actionMuzzle;
      // a stance locked from the guard locks again after an action that starts from the guard; the kneeling shot
      // starts and ends in the kneel, so under it the kneel counts as in
      const b = this.base;
      if (b && b.loopFrom > 0 && b.relock) b.t = isKneelShot(t.anim) ? Math.max(b.t, lockMs(b)) : 0;
    }
  }

  /**
   * R1: where a loop this unit switches to starts (share of its cycle): per unit and clip in a battle (the battle view
   * gives every unit its id); a view alone on a stage without one (the card detail, the menus) starts at the top.
   */
  private loopStart(anim: string): number {
    return this.unitId > 0 ? loopPhase(this.unitId, anim) : 0;
  }

  private startSpawn(): void {
    this.spawnT = 0;
    if (this.style === 'cartoon') this.pop = 0;
    this.spawnDust();
  }

  /** The facing to draw: toward the enemy, or toward home while a long retreat walks forward (N4). */
  private drawnFacing(): 1 | -1 {
    return this.turned ? (-this.poseFacing as 1 | -1) : this.poseFacing;
  }

  private applyFacing(f: 1 | -1): void {
    this.facing = f;
    this.body.scale.x = this.k * f;
    for (const o of [this.stars, this.clock, this.bubble]) if (o) o.x = this.anchors.hitCenter.x * f;
  }

  /** Turns to walk home forward (or back to face the enemy); `instant` skips the turn animation. */
  private setTurned(on: boolean, instant = false): void {
    if (this.turned === on) return;
    this.turned = on;
    this.retreatMs = 0;
    this.calmMs = 0;
    if (instant || this.reduceMotion) {
      this.turnT = -1;
      this.applyFacing(this.drawnFacing());
    } else this.turnT = 0;
    if (this.gaitV !== null) this.walkDir = this.dirNow();
  }

  /** The walk's play direction: backward on a backpedal, forward once turned for home. */
  private dirNow(): 1 | -1 {
    return this.turned ? 1 : walkDirection(this.gaitV ?? 0);
  }

  /** Review N4: a retreat longer than `RETREAT_TURN_MS` turns round; standing or advancing turns back. */
  private updateRetreat(dt: number): void {
    if (this.dead || this.gaitV === null) return;
    const retreating = !this.led && this.gaitV < -MOVING_SHARE * (this.naturalSpeed() ?? FALLBACK_NATURAL_LU_PER_S) && !this.action && !this.stunned;
    if (retreating) {
      this.retreatMs += dt;
      this.calmMs = 0;
      // item 57 R4: each unit on its own beat (0-180 ms later by its id), so a line falling back does not flip as one
      if (!this.turned && this.retreatMs >= RETREAT_TURN_MS + (this.unitId > 0 ? Math.floor(loopPhase(this.unitId, 'turn') * TURN_SPREAD_MS) : 0)) this.setTurned(true);
    } else {
      this.calmMs += dt;
      if (this.calmMs >= RETREAT_UNTURN_MS) this.retreatMs = 0;
      if (this.turned && this.calmMs >= RETREAT_UNTURN_MS) this.setTurned(false);
    }
    if (this.turnT >= 0) {
      this.turnT += dt;
      if (this.turnT >= TURN_MS / 2 && this.facing !== this.drawnFacing()) this.applyFacing(this.drawnFacing());
      if (this.turnT >= TURN_MS) this.turnT = -1;
    }
  }

  private pickVariant(): string {
    return pickAttackVariant(attackCycleOf(this.sheet.animations), this.unitId, this.attackPlays++);
  }

  /** The variant the next attack will play: `pickVariant`'s choice, without counting it as a play (no allocation). */
  private nextVariant(): string {
    return pickAttackVariant(attackCycleOf(this.sheet.animations), this.unitId, this.attackPlays);
  }

  /** The asked variant when it has loaded (it still counts as a play of the cycle), else the cycle's next. */
  private variantFor(want: string | undefined): string {
    if (want && (ATTACK_VARIANTS as readonly string[]).includes(want) && (this.sheet.animations[want]?.length ?? 0) > 0) {
      this.attackPlays++;
      return want;
    }
    return this.pickVariant();
  }

  /**
   * What this unit's art can show (duck-typed, the card detail showcase): the attack variants that have
   * loaded (A first), whether a second attacker has its own `attack_alt` clip, the walk's body type and
   * its natural ground speed (lu/s on screen; null for sheets without one, such as flyers).
   */
  motionInfo(): { attacks: string[]; alt: boolean; gait: UnitGait | null; naturalSpeedLuPerS: number | null } {
    const has = (a: string): boolean => (this.sheet.animations[a]?.length ?? 0) > 0;
    return {
      attacks: ATTACK_VARIANTS.filter((a) => has(a)),
      alt: has(ALT_ATTACK),
      gait: this.gait,
      naturalSpeedLuPerS: this.naturalSpeed() ?? null,
    };
  }

  /** The walk's natural speed in screen lu/s (a smaller entry, a levy, strides shorter). */
  private naturalSpeed(anim = 'walk'): number | undefined {
    const walk = this.sheet.clips['walk']?.naturalSpeedLuPerS;
    const n = anim === 'walk' ? walk : (this.sheet.clips[anim]?.gaitSpeedLuPerS ?? walk);
    return n !== undefined ? n * this.hk : undefined;
  }

  private isMoving(): boolean {
    if (this.gaitV === null) return this.requested === 'walk';
    return Math.abs(this.gaitV) > MOVING_SHARE * (this.naturalSpeed() ?? FALLBACK_NATURAL_LU_PER_S);
  }

  /** R1: resize the walk to the measured velocity, keeping the phase; a negative velocity plays it backward. */
  private retimeWalk(): void {
    const b = this.base;
    if (!b || b.name !== 'walk' || (b.anim !== 'walk' && b.anim !== this.poseMove) || this.gaitV === null) return;
    const authored = b.steps.reduce((a, s) => a + s, 0);
    const d = gaitWalkDurationMs(authored, this.naturalSpeed(b.anim), this.gaitV);
    this.walkDir = this.dirNow();
    if (Math.abs(d - b.durationMs) > 0.25 && b.durationMs > 0) {
      b.t = (b.t / b.durationMs) * d;
      b.durationMs = d;
    }
  }

  /** A clip's impact-frame muzzle (meta `muzzle`, else its per-frame `muzzle`/`beam` anchor), local lu, y down. */
  private muzzleOf(tr: Track): Pt | null {
    // item 44: a clip whose impact frame shows the follow-through releases where the weapon was last drawn
    const rel = this.clipAim(tr.anim).release;
    if (rel) return { x: rel[0] * this.hk, y: -rel[1] * this.hk };
    const meta = this.sheet.clips[tr.anim];
    if (!meta) return null;
    let v: readonly [number, number] | null | undefined = meta.muzzle;
    if (!v && tr.impactStep !== null) {
      const frame = meta.sequence?.[tr.impactStep] ?? tr.impactStep;
      v = meta.anchorsLu?.['muzzle']?.[frame] ?? meta.anchorsLu?.['beam']?.[frame];
    } else if (!v) {
      const s = impactStepOf(tr.steps, tr.impactAt, meta.impactFrame, meta.sequence, meta.impactStep);
      if (s !== null) {
        const frame = meta.sequence?.[s] ?? s;
        v = meta.anchorsLu?.['muzzle']?.[frame] ?? meta.anchorsLu?.['beam']?.[frame];
      }
    }
    return v ? { x: v[0] * this.hk, y: -v[1] * this.hk } : null;
  }

  /** A per-frame anchor of the frame on screen (local lu, y down), or null. */
  private frameAnchor(name: string): Pt | null {
    const tr = this.action ?? this.base;
    if (!tr) return null;
    const meta = this.sheet.clips[tr.anim];
    const list = meta?.anchorsLu?.[name];
    if (!list) return null;
    const step = stepOf(tr);
    const v = list[meta.sequence?.[step] ?? step];
    return v ? { x: v[0] * this.hk, y: -v[1] * this.hk } : null;
  }

  private die(): void {
    this.dead = true;
    this.dmg.die();
    this.insertT = -1;
    this.showStars(false);
    if (this.bubble) this.bubble.visible = false;
    const meta = this.sheet.clips['die'];
    this.deathFx = [...(meta?.fx ?? [])].sort((a, b) => a.atMs - b.atMs);
    this.hideAtMs = meta?.hideUnitAtMs ?? -1;
    if (!meta?.fx) {
      // sheets without a hand-off still leave a poof
      this.deathFx = [{ id: 'fx.dust_poof', atMs: 160, offsetLu: [0, this.def.heightLu * 0.35], scale: 0.6 }];
    }
  }

  freeze(ms: number): void {
    this.frozenMs = Math.max(this.frozenMs, ms);
  }

  flash(ms: number, color = 0xffffff): void {
    this.flashMs = ms;
    this.flashDur = Math.max(1, ms);
    this.flashSprite.tint = color;
    // A victim flash is a hit: the body flinches back by its mass (MR-103) and, in the cartoon
    // style, squashes for a beat (R6). A view the battle drives with `react()` takes its recoil from there.
    if (!this.dead && !this.reacted) {
      this.flinchT = 0;
      if (this.style === 'cartoon') this.squashT = 0;
    }
  }

  /**
   * R6: where the hind feet are, lu from the feet along the ground (behind the unit: against its facing). From the idle
   * frame's drawn box, a little inside its back edge; a quarter of the height without one.
   */
  private hindFeetLu(): number {
    const idle = this.sheet.animations[this.def.clips['idle']?.ref ?? 'idle'] ?? this.sheet.animations['idle'];
    const box = textureBox(idle?.[0]);
    const back = box ? Math.max(0, -box.x0) * this.k * 0.8 : this.def.heightLu * 0.25;
    return -this.facing * back;
  }

  private mass(): UnitMass {
    return unitMass(this.glyphGroup, this.def.heightLu);
  }

  update(dtMs: number): void {
    if (this.destroyed) return;
    this.clockMs += dtMs;
    this.frameDt = dtMs;
    let animDt = dtMs;
    // Code motion on top of the frames: x = hitstop jitter + flinch (+ the R2 frame lock), y = spawn,
    // hop, hover, sink; rotation = lean, tilt, the legacy walk sway; scale = spawn pop and hit squash.
    let ox = 0;
    if (this.frozenMs > 0) {
      const used = Math.min(this.frozenMs, animDt);
      this.frozenMs -= used;
      animDt -= used;
      // local hitstop jitter (A12: 1-2 px)
      ox = (this.rng.next() - 0.5) * 2.4;
    }
    let sx = 1;
    let sy = 1;
    let cheerSx = 1;
    let cheerSy = 1;
    // item 40: weary motion at the last stage (presentation only: the idle's rate, dips, a judder, a pitch, a flicker)
    const weary = this.dmg.update(this.frozenPose ? 0 : animDt, this.isMoving());
    // P3: the tassel's springs (trailing while the troop walks)
    this.lvl?.update(this.frozenPose ? 0 : animDt, this.isMoving() ? (this.gaitV ?? 0) : 0);
    if (animDt > 0 && !this.frozenPose) {
      // (a stance locked from the guard holds its lock's start while an action covers it: it locks once that ends)
      const held = this.action !== null && this.base !== null && this.base.t === 0 && this.base.loopFrom > 0 && this.base.relock;
      // item 57 R2: a step-and-stop stands on its contact frame between steps (the walk's clock waits)
      const standing = this.ssOn && !this.ssStepping && this.base?.name === 'walk';
      if (this.base && !held && !standing) this.base.t += animDt * (this.base.name === 'walk' ? this.walkDir : this.base.name === 'idle' ? weary.idleRate : 1);
      if (this.action) {
        this.action.t += animDt;
        // attack_alt plays only while the unit stands (R3)
        if (this.action.name === ALT_ATTACK && this.isMoving()) this.action = null;
        else if (!this.action.hold && !this.action.loop && this.action.t >= this.action.durationMs) this.action = null;
        // review M1: once a target dies the sim walks the unit on; the follow-through gives way to
        // the walk after the impact hold instead of sliding down the lane (an aimed shot once its lean is back its own
        // way, W4 review S2: `leaningAgainst`)
        else if (!this.dead && this.action.t >= this.action.releaseMs && this.isMoving() && !this.leaningAgainst(this.action)) this.action = null;
      }
      this.startLateAlt();
      this.updateRetreat(animDt);
      let oy = 0;
      const mass = this.mass();
      if (this.spawnT >= 0) {
        this.spawnT += animDt;
        if (this.style === 'cartoon') {
          // R6: the cartoon pop, 0 -> 1.15 -> 1 (heavies slower, 1.08)
          this.pop = spawnPop(mass, this.spawnT);
          if (this.spawnT >= SPAWN_POP[mass].ms) {
            this.spawnT = -1;
            this.pop = 1;
          }
        } else {
          const a = spawnArrival(mass, this.spawnT);
          oy += a.y;
          this.body.alpha = (this.def.filters?.alpha ?? 1) * a.alpha;
          if (this.spawnT >= UNIT_WEIGHT[mass].spawnMs) {
            this.spawnT = -1;
            this.body.alpha = this.def.filters?.alpha ?? 1;
          }
        }
      }
      if (this.flinchT >= 0) {
        this.flinchT += animDt;
        if (this.flinchT >= UNIT_WEIGHT[mass].flinchMs) this.flinchT = -1;
      }
      if (this.squashT >= 0) {
        this.squashT += animDt;
        if (this.squashT >= 210) this.squashT = -1;
      }
      // A2: the reaction and the hit-pose insert run on the animation clock (a hitstop holds the moment of contact)
      if (this.rx) {
        this.rx.t += animDt;
        if (this.rx.t >= this.rx.ms) this.rx = null;
      }
      if (this.insertT >= 0) {
        this.insertT += animDt;
        if (this.insertT >= HIT_INSERT_MS[0] + this.insertHoldMs) this.insertT = -1;
      }
      // R8: lean against acceleration (ground) or pitch with it (flyers), at most 3 degrees, eased
      const v = this.gaitV ?? 0;
      const accel = ((v - this.prevGaitV) * 1000) / animDt;
      this.prevGaitV = v;
      const flyer = hovers(this.gait);
      const leanTo = this.reduceMotion || this.dead || this.stunned ? 0 : leanTarget(accel, flyer);
      this.lean = easeExp(this.lean, leanTo, animDt, LEAN_TAU_MS);
      // item 44: the aim lean toward the target (a turn of the front up is counter-clockwise for a right-facing unit),
      // held while the battle view aims; a stun stands the body up, a death keeps the lean in the fall
      if (this.dead) {
        // a death keeps the lean in the fall; one against the last aimed clip's way (the body leaned into an up- or
        // down-aimed shot) eases back to that way instead, as the clip's recovery would have (W4 review S2)
        const lvl = this.lastAttackAnim ? aimLevelOf(this.lastAttackAnim) : '';
        const back = aimedLean(lvl, this.aimTilt.x);
        if (back !== this.aimTilt.x) stepLeanSpring(this.aimTilt, back, animDt, this.reduceMotion, LEAN_MAX_RATE_DEG_S);
        else this.aimTilt.v = 0;
      } else {
        // an aimed clip (the clip playing, else the last shot's, whose hold the gap between shots keeps) leans either
        // way on its aimed frames, through its release while its weapon is up (`aimedLeanEnd`), so the shot leaves
        // along the drawn weapon, and only its own way (`aimedLean`) where it draws the base clip's pose, late in its
        // recovery and between shots (W4 review S2; the rifle dip): the spring eases between them, so the body settles
        // into the aim while the weapon swings up and stands up again in the recovery. A lean against the clip's way
        // turns at most `LEAN_MAX_RATE_DEG_S`.
        const shot = this.action !== null && this.action.name === 'attack' ? this.action : null;
        const leanClip = shot ? shot.anim : this.lastAttackAnim;
        const level = leanClip ? aimLevelOf(leanClip) : '';
        const want = this.stunned ? 0 : clampLean(this.aimWant, this.leanPolicy.maxDeg, this.reduceMotion);
        const own = aimedLean(level, want);
        let aimWant = own;
        // on its base clip's frames after its release the lean as drawn holds its way (`holdOwnWay`: what a recovery
        // too short for the spring would leave over); a shot cut short (a stun, a walk on) eases back instead
        let hold = false;
        if (shot && level !== '') {
          const i = stepOf(shot);
          const aimed = this.aimedFrame(shot, i);
          if (aimed && shot.t <= this.aimedLeanEnd(shot)) aimWant = want;
          else if (!aimed && i > this.releaseStep(shot)) hold = true;
        }
        const rate = shot && own !== want ? LEAN_MAX_RATE_DEG_S : Infinity;
        stepLeanSpring(this.aimTilt, aimLeanGoal(aimWant, this.aimFromUpright, this.leanTiming(), this.reduceMotion), animDt, this.reduceMotion, rate);
        if (hold) holdOwnWay(this.aimTilt, level);
      }
      let rot = this.lean - (this.aimTilt.x * Math.PI) / 180;
      // item 40: a sputtering flyer flies nose down (clockwise for a unit facing right)
      if (weary.pitchDeg !== 0 && !this.dead) rot += (weary.pitchDeg * Math.PI) / 180;
      const walking = this.base?.name === 'walk' && !this.action && !this.dead && (this.base.durationMs ?? 0) > 0;
      if (flyer) {
        // G8: nose down while moving, level at rest; a hover bob that never steps
        this.tilt = easeExp(this.tilt, !this.dead && this.isMoving() ? HOVER_TILT_RAD : 0, animDt, HOVER_TILT_TAU_MS);
        rot += this.tilt;
        if (!this.dead) {
          const bob = hoverBob(this.clockMs, this.hoverPeriod, this.hoverPhase, this.hoverAmp) * (this.reduceMotion ? 0.5 : 1);
          oy -= bob;
          // the contact shadow stays on the ground and shrinks at the top of the bob
          if (this.shadow) this.shadow.scale.x = this.shadowScaleX * (1 - 0.08 * (bob / (2 * this.hoverAmp)) - 0.04);
        }
      }
      rot *= this.facing;
      if (walking && this.base && !this.sheet.gait && !flyer) {
        // sheets made before the walk standard: the code step bounce (owner feedback 2026-10-02)
        const st = walkStep(mass, this.base.t / this.base.durationMs);
        oy += st.y;
        rot += st.rot;
      }
      // item 57 R4: the turn for home is a little hop (its thin middle happens in the air)
      if (this.turnT >= 0 && !this.dead) oy -= turnHop(this.turnT, mass);
      // item 57 R6: the cheer (a per-unit delay, then a motion by kind and size); an action, a walk or death fades it out
      this.cheerRot = 0;
      if (this.cheer) {
        const c = this.cheer;
        // a unit still coming to a stop (a win stops the march) waits a little before it starts; one that keeps
        // walking, attacks, is hit or dies lets the cheer go
        const moving = this.isMoving();
        if (moving && c.t < c.delay && c.wait < CHEER_WAIT_MS) c.wait += animDt;
        else c.t += animDt;
        if (this.action !== null || this.dead || (moving && c.t >= c.delay)) c.amp = Math.max(0, c.amp - animDt / CHEER_FADE_MS);
        const p = cheerPose(c.kind, c.t - c.delay, this.def.heightLu, mass, this.reduceMotion);
        if (p.done || c.amp <= 0) this.cheer = null;
        else {
          const a = c.amp;
          oy += p.y * a;
          ox += p.x * a * this.facing;
          cheerSx = 1 + (p.sx - 1) * a;
          cheerSy = 1 + (p.sy - 1) * a;
          // + lifts the front: for a unit facing right that is a counter-clockwise (negative) screen rotation
          const r = -this.facing * p.rot * a;
          if (p.pivot === 'hind') {
            this.cheerRot = r;
            this.cheerPivotX = this.hindFeetLu();
          } else rot += r;
        }
      }
      if (this.dead && this.action && this.death) {
        this.deathHandoff(this.action.t);
        const dw = this.stepDeath(this.action.t);
        oy += dw.y;
        rot += dw.rot;
      } else if (this.dead && this.action) {
        this.deathHandoff(this.action.t);
        if (this.style === 'realistic') {
          // MR-105: the body lies, then sinks a little as the render fades it out.
          const sinkT = this.action.t - this.action.durationMs - DEATH_LIE_MS;
          if (sinkT > 0) oy += DEATH_SINK_LU * Math.min(1, sinkT / DEATH_FADE_MS);
        }
      }
      this.fireAccents();
      // item 40: a tired walker's dip, a flyer's sputter dip
      if (!this.dead) oy += weary.dipLu;
      this.offY = oy;
      this.rot = rot;
    }
    if (this.squashT >= 0) {
      const s = hitSquash(this.mass(), this.squashT);
      sx = s.sx;
      sy = s.sy;
    }
    sx *= cheerSx;
    sy *= cheerSy;
    // A4: the landing beat of a weighted death flattens the body toward the ground
    if (this.death && this.death.sq !== 0) {
      sx *= 1 + 0.8 * this.death.sq;
      sy *= 1 - this.death.sq;
    }
    // the flinch pushes the body back, away from what it faces
    if (this.flinchT >= 0) ox -= this.facing * flinchOffset(this.mass(), this.flinchT);
    // item 40: a machine's judder, an energy body's glitch shift, a tired body's breath
    if (!this.dead) {
      ox += weary.shiftLu;
      if (weary.squash !== 0) {
        sy *= 1 - weary.squash;
        sx *= 1 + 0.6 * weary.squash;
      }
    }
    // A2: the additive recoil (push along the blow, the head snapping back about the feet, the squash)
    let xr = 0;
    if (this.rx) {
      const s = this.rx.stagger ? staggerShape(this.rx.t / this.rx.ms) : reactionShape(this.rx.t / this.rx.ms);
      ox += this.rx.dir * this.rx.push * s.push;
      xr += this.rx.dir * this.rx.tilt * s.tilt;
      const q = this.rx.squash * s.squash;
      sx *= 1 + 0.8 * q;
      sy *= 1 - q;
    }
    // A2/A8: the lift arc and the landing squash, on the game clock
    if (this.landT >= 0) this.landT += dtMs;
    const air = this.stepAir(dtMs);
    xr += air.rot;
    this.airY = air.y;
    sy *= 1 + air.stretch;
    sx *= 1 - 0.7 * air.stretch;
    if (this.landT >= LAND_SQUASH_MS) this.landT = -1;
    // P3: the level-up moment's brace (crouch, then the release as the mark pops on) and the trim's sweep
    if (this.momentT >= 0) {
      this.momentT += dtMs;
      if (!this.reduceMotion) {
        const q = braceSquash(this.momentT);
        sx *= 1 + 0.8 * q;
        sy *= 1 - q;
        if (this.trim) this.trim.scale.set(STYLE.levelTrimScale * trimSweep(this.momentT - MARK_BRACE_MS));
      }
      if (this.momentT > MARK_BRACE_MS + TRIM_SWEEP_MS) {
        this.momentT = -1;
        this.trim?.scale.set(STYLE.levelTrimScale);
      }
    }
    if (this.landT >= 0) {
      const q = landSquash(this.landT) * LAND_SQUASH_DEPTH[this.mass()] * (this.reduceMotion ? 0.5 : 1);
      sx *= 1 + 0.8 * q;
      sy *= 1 - q;
    }
    this.extraRot = xr;
    if (this.flashMs > 0) {
      // full for 60%, then fades (same curve as the procedural tier)
      this.flashMs = Math.max(0, this.flashMs - dtMs);
      const t = 1 - this.flashMs / this.flashDur;
      this.flashSprite.visible = this.flashMs > 0;
      this.flashSprite.alpha = t < 0.6 ? 0.95 : 0.95 * (1 - (t - 0.6) / 0.4);
    } else if (weary.flicker > 0 && !this.dead) {
      // item 40: an energy body's mint pulse (never faster than about 1.5 Hz, WCAG 2.3.1)
      this.flashSprite.tint = DAMAGE_FLICKER_TINT;
      this.flashSprite.visible = true;
      this.flashSprite.alpha = weary.flicker;
      this.flickering = true;
    } else if (this.flickering) {
      this.flickering = false;
      this.flashSprite.visible = false;
    }
    if (this.stars?.visible) {
      const n = this.stars.children.length;
      this.stars.children.forEach((s, i) => {
        const a = (this.clockMs / 520) * Math.PI + (i * Math.PI * 2) / n;
        s.position.set(Math.cos(a) * 9, Math.sin(a) * 3);
        s.scale.set(0.8 + 0.2 * Math.sin(a));
      });
    }
    if (this.clock?.visible) this.clock.rotation = Math.sin(this.clockMs / 180) * 0.04;
    if (this.bubble?.visible) this.bubble.scale.set(((this.def.heightLu * 0.62) / 10) * (1 + 0.03 * Math.sin(this.clockMs / 160)));
    this.puffs.update(dtMs);
    this.show(dtMs);
    this.place(ox, sx, sy);
  }

  /** The lift arc this frame: the world rotation it adds, its height (lu, + is down) and its stretch; fires `onLand`. */
  private stepAir(dtMs: number): { rot: number; y: number; stretch: number } {
    this.tumbling = false;
    const a = this.air;
    if (!a) return AIR_NONE;
    a.t += dtMs;
    const d = a.drop;
    const end = d ? d.at + d.ms : a.ms;
    if (a.t >= end) {
      this.air = null;
      // the landing squash counts from the touch-down inside this frame (a skid never left the ground: no squash)
      if (!a.skid) this.landT = a.t - end;
      a.onLand?.();
      return AIR_NONE;
    }
    if (d) {
      // WP4 kill hop: the dead body falls from where it stopped rising, turning upright as it comes down
      const p = killHopDrop((a.t - d.at) / d.ms);
      this.tumbling = a.tumble;
      return { rot: d.rot0 + (d.rot1 - d.rot0) * p.turn, y: -d.fromLu * p.lift, stretch: 0 };
    }
    const s = airShape(a.kind, a.t / a.ms, a.tumble);
    const k = this.reduceMotion ? 0.5 : 1;
    // a knockback throws the unit toward its back; a pounce leans along its facing (backTilt < 0 dips the nose)
    const back = -this.facing;
    this.tumbling = a.tumble;
    return { rot: back * (s.backTilt * this.airTilt(a.kind) + s.spin * Math.PI * 2), y: -a.lift * s.lift, stretch: a.skid ? 0 : s.stretch * AIR_STRETCH * k };
  }

  /** A2/A8: the arc's tilt at its peak (radians): a knockback's back tilt by mass, a pounce or leap's pitch; half with Reduce motion. */
  private airTilt(kind: AirKind): number {
    return (((kind === 'knockback' ? KNOCK_TILT_DEG[this.mass()] : POUNCE_PITCH_DEG) * Math.PI) / 180) * (this.reduceMotion ? 0.5 : 1);
  }

  /** The lift arc's height this frame (lu, + is down). */
  private airY = 0;

  /** The last `place` offset and squash, so a sheet swap can re-place the body at once (`swapSheet`). */
  private placedOx = 0;
  private placedSx = 1;
  private placedSy = 1;

  /**
   * Draws from another density of the same sheet from now on (the memory governor raising a unit from its 1x
   * copy to HD, `sheetBudget.ts`). Both copies come from one render with the same frames, clips and timing,
   * so the playing tracks keep their place and only the textures and the sprite scale change. False (and
   * nothing changes) when the new copy lacks a clip a playing track uses (its extras failed). `onDestroy`
   * replaces the view's release; the old one runs now.
   */
  swapSheet(sheet: AtlasData, onDestroy: () => void): boolean {
    if (this.destroyed || sheet === this.sheet) return false;
    const tracks = [this.base, this.action, this.shownTrack].filter((t): t is Track => t !== null);
    for (const t of tracks) if ((sheet.animations[t.anim]?.length ?? 0) !== t.frames.length) return false;
    for (const t of tracks) {
      t.frames = sheet.animations[t.anim] ?? t.frames;
      t.team = sheet.animations[`${t.anim}_team`] ?? null;
    }
    this.sheet = sheet;
    // a pose the new copy has not loaded asks for its pose sheet again
    this.askedPoses.clear();
    const hk = sheet.heightLu && this.def.heightLu > 0 ? this.def.heightLu / sheet.heightLu : 1;
    this.k = sheet.luPerUnit * (Math.abs(hk - 1) > 0.02 ? hk : 1);
    this.hk = this.k / (sheet.luPerUnit || 1);
    // the walk cross-dissolve's ghost still shows a frame of the old copy
    this.ghostT = -1;
    for (const g of [this.ghostBase, this.ghostTeam]) {
      setFrame(g, Texture.EMPTY);
      g.visible = false;
    }
    // the new textures and scale show at once, also on a paused battle that runs no update
    this.show(0);
    this.place(this.placedOx, this.placedSx, this.placedSy);
    const old = this.onDestroy;
    this.onDestroy = onDestroy;
    old?.();
    return true;
  }

  /** Puts the body: offsets, the R2 frame lock, rotation about the feet (flyers: the hit centre), scale. */
  private place(ox: number, sx: number, sy: number): void {
    this.placedOx = ox;
    this.placedSx = sx;
    this.placedSy = sy;
    // the clip's lean and tilt, plus the hit reaction and the lift arc (world radians)
    const r = this.rot + this.extraRot;
    // flyers pitch and a tumbling body turns about the middle; everything else leans from the feet
    const mid = hovers(this.gait) || this.tumbling;
    const cx = mid ? this.anchors.hitCenter.x * this.facing : 0;
    const cy = mid ? this.anchors.hitCenter.y : 0;
    const cos = Math.cos(r);
    const sin = Math.sin(r);
    // A1: the lunge compensation steps the whole figure back along its facing (feet and shadow with it)
    const comp = -this.facing * this.compLu;
    // C11: a crashed wreck's tip turns the whole posed body once more, about its feet (its nose in the ground)
    let px = cx - (cx * cos - cy * sin);
    let py = cy - (cx * sin + cy * cos);
    // R6: a rear or a rev turns it about the hind feet (`ax` along the ground from the feet)
    const f = this.feetRot + this.cheerRot;
    if (f !== 0) {
      const ax = this.feetRot !== 0 ? 0 : this.cheerPivotX;
      const fc = Math.cos(f);
      const fs = Math.sin(f);
      const qx = ax + (px - ax) * fc - py * fs;
      py = (px - ax) * fs + py * fc;
      px = qx;
    }
    this.body.rotation = r + f;
    this.body.x = ox + this.lockShift + comp + px;
    this.body.y = this.offY + this.airY + py;
    const turn = this.turnT >= 0 ? turnScale(this.turnT) : 1;
    this.body.scale.set(this.k * this.facing * sx * this.pop * turn, this.k * sy * this.pop);
    if (this.shadow) {
      this.shadow.x = this.lockShift + comp;
      // the contact shadow stays on the ground under a lifted body, smaller and lighter (a crashed flyer's under its
      // wreck, fading with it)
      if (!hovers(this.gait) || this.death?.fall) {
        const s = 1 - Math.min(0.45, Math.max(0, -this.airY) / 50);
        const fade = this.death?.alpha ?? 1;
        // only when the lift or the fade moved (every frame for every unit otherwise)
        if (s !== this.shadowLift || fade !== this.shadowFade) {
          this.shadowLift = s;
          this.shadowFade = fade;
          this.shadow.scale.set(this.shadowScaleX * s, 0.9 * s);
          this.shadow.alpha = 0.72 * (0.55 + 0.45 * s) * fade;
        }
      }
    }
  }

  /** Second-attacker accents due now: a throw puff at the rider, or a muzzle flash at the MG (R3). */
  private fireAccents(): void {
    if (this.accents.length === 0) return;
    const due = this.accents.filter((t) => t <= this.clockMs);
    if (due.length === 0) return;
    this.accents = this.accents.filter((t) => t > this.clockMs);
    if (this.dead) return;
    const mg = this.frameAnchor('mgMuzzle');
    const rider = mg ? null : this.frameAnchor('riderMuzzle');
    const at = mg ?? rider;
    if (!at) return;
    const x = at.x * this.facing;
    const y = at.y;
    if (mg) {
      const s = partSprite(this.decor, 'fx.p.spark', UI_ZONES);
      s.position.set(x, y);
      this.puffs.add(s, { life: 70, s0: 1.1, s1: 0.8, a0: 1 });
    } else {
      const s = partSprite(this.decor, 'fx.p.dust', UI_ZONES);
      s.position.set(x, y);
      this.puffs.add(s, { vx: this.facing * 30, vy: -10, life: 260, s0: 0.4, s1: 0.8, a0: 0.5 });
    }
  }

  /** Spawns the sheet's death effects on time and hides the body at `hideUnitAtMs` (art/blender README). */
  private deathHandoff(t: number): void {
    while (this.deathFx.length > 0 && (this.deathFx[0]?.atMs ?? 0) <= t) {
      const fx = this.deathFx.shift();
      if (!fx) break;
      const x = (fx.offsetLu?.[0] ?? 0) * this.facing;
      const y = -(fx.offsetLu?.[1] ?? this.def.heightLu * 0.4);
      const k = (fx.scale ?? 1) * Math.max(1, this.def.heightLu / 68);
      // Owner decision 2026-09-30: the cartoon style is back, so KO stars pop again.
      if (fx.id === 'fx.ko_stars') this.koStars(x, y, k, fx.loops ?? 1);
      else this.dustPoof(x, y, k);
    }
    // A4: the weighted death lies and fades instead of hiding (stepDeath)
    if (this.death) return;
    const dur = this.action?.durationMs ?? 0;
    if (this.style === 'cartoon') {
      // R6: the KO pose hands off to the poof and the stars; the body ends at `hideUnitAtMs` (no lie, sink or fade)
      const hideAt = this.hideAtMs >= 0 ? this.hideAtMs : dur;
      if (t >= hideAt && this.body.visible) {
        this.body.visible = false;
        this.ground.visible = false;
      }
      return;
    }
    // Realistic style: a sheet's hide at the end of its fall is not honoured: the body lies for
    // DEATH_LIE_MS and then sinks and fades (MR-105); an earlier hide (a body that bursts) still is.
    if (this.hideAtMs >= 0 && this.hideAtMs < dur - 1 && t >= this.hideAtMs && this.body.visible) {
      this.body.visible = false;
      this.ground.alpha = 0.5;
    }
    if (!this.sinkDust && t >= dur + DEATH_LIE_MS && this.body.visible) {
      this.sinkDust = true;
      this.ground.alpha = 0.5;
      this.dustPoof(0, -2, 0.5 * Math.max(1, this.def.heightLu / 68));
    }
  }

  private dustPoof(x: number, y: number, k: number): void {
    for (let i = 0; i < 9; i++) {
      const s = partSprite(this.decor, 'fx.p.dust', UI_ZONES);
      const a = (i / 9) * Math.PI * 2 + this.rng.next() * 0.5;
      s.position.set(x + Math.cos(a) * 6 * k, y + Math.sin(a) * 4 * k);
      this.puffs.add(s, { vx: Math.cos(a) * (26 + this.rng.next() * 30) * k, vy: Math.sin(a) * (14 + this.rng.next() * 16) * k - 10, life: 420 + this.rng.next() * 220, s0: 0.7 * k, s1: 1.35 * k, a0: 0.6, g: 20 });
    }
  }

  private koStars(x: number, y: number, k: number, loops: number): void {
    for (let i = 0; i < 3; i++) {
      const s = partSprite(this.decor, 'fx.p.star', UI_ZONES);
      s.position.set(x, y);
      const a = -Math.PI / 2 + (i - 1) * 0.7;
      this.puffs.add(s, { vx: Math.cos(a) * 34 * k, vy: Math.sin(a) * 40 * k, life: 360 + 180 * loops, s0: 1 * k, s1: 0.6 * k, a0: 1, spin: (this.rng.next() - 0.5) * 8, g: 30 });
    }
  }

  private spawnDust(): void {
    // MR-100 / A11: a dust ring at the feet as the body takes its weight (ground-toned, 5.8).
    const k = UNIT_WEIGHT[this.mass()].settleLu / UNIT_WEIGHT.light.settleLu;
    for (let i = 0; i < 5; i++) {
      const s = partSprite(this.decor, 'fx.p.dust', UI_ZONES);
      const dir = i < 2 ? -1 : 1;
      s.position.set((this.rng.next() - 0.5) * 16, -2);
      this.puffs.add(s, { vx: dir * (30 + this.rng.next() * 50), vy: -12 - this.rng.next() * 18, life: 380 + this.rng.next() * 160, s0: 0.5, s1: Math.min(2, 1.1 * Math.sqrt(k)), a0: 0.55 });
    }
  }

  /** R8: a small ground-toned puff at a big unit's foot on a contact step (off in Lite and Reduce motion). */
  private footDust(atLu: number | readonly [number, number] | undefined): void {
    const x = (typeof atLu === 'number' ? atLu : (atLu?.[0] ?? 0)) * this.hk * this.facing + this.lockShift;
    const k = Math.max(1, this.def.heightLu / 120);
    for (let i = 0; i < 3; i++) {
      const s = partSprite(this.decor, 'fx.p.dust', UI_ZONES);
      const dir = i === 0 ? -1 : 1;
      s.position.set(x + (this.rng.next() - 0.5) * 6 * k, -1.5);
      this.puffs.add(s, { vx: dir * (14 + this.rng.next() * 18) * k, vy: -6 - this.rng.next() * 8, life: 300 + this.rng.next() * 120, s0: 0.35 * k, s1: 0.8 * k, a0: 0.4 });
    }
  }

  private showStars(on: boolean): void {
    if (on && !this.stars) {
      this.stars = new Container();
      for (let i = 0; i < 3; i++) this.stars.addChild(partSprite(this.decor, 'fx.p.star', UI_ZONES));
      this.stars.position.set(this.anchors.head.x * this.facing, this.anchors.head.y - 6 - this.overheadLiftLu);
      this.overlay.addChild(this.stars);
    }
    if (this.stars) this.stars.visible = on;
  }

  private showClock(on: boolean): void {
    if (on && !this.clock) {
      this.clock = partSprite(this.decor, 'fx.p.clock', UI_ZONES);
      this.clock.position.set(this.anchors.hitCenter.x * this.facing, this.anchors.hitCenter.y);
      this.clock.scale.set(this.def.heightLu / 34);
      this.clock.alpha = 0.75;
      this.overlay.addChildAt(this.clock, 0);
    }
    if (this.clock) this.clock.visible = on;
  }

  private showBubble(shieldBp: number): void {
    if (shieldBp > 0 && !this.bubble) {
      this.bubble = partSprite(this.decor, 'fx.p.bubble', UI_ZONES);
      this.bubble.position.set(this.anchors.hitCenter.x * this.facing, this.anchors.hitCenter.y);
      this.bubble.scale.set((this.def.heightLu * 0.62) / 10);
      // a filled bubble in a light team tint with a solid rim (reads at 56 px; review fix 11)
      this.bubble.tint = mixColor(this.team, 0xffffff, 0.35);
      this.overlay.addChildAt(this.bubble, 0);
    }
    if (this.bubble) {
      this.bubble.visible = shieldBp > 0 && !this.dead;
      this.bubble.alpha = 0.45 + 0.55 * Math.min(1, shieldBp / 10000);
    }
  }

  private show(dtMs: number): void {
    const tr = this.action ?? this.base;
    if (!tr) return;
    const i = stepOf(tr);
    const tex = tr.frames[i] ?? Texture.EMPTY;
    // review M4: a switch between the walk (carry pose) and the guard cross-dissolves. A8: an attack cuts straight
    // into its first key (a dissolve turned the anticipation of every first swing into a double exposure)
    const prev = this.shownTrack;
    // (only a track change can start or cut a dissolve: the attack test runs then, not every frame)
    const changed = prev !== tr;
    // a pose that locks before it holds cuts in while its lock plays: a dissolve laid the last frame over the dip and
    // the slam for about four frames (REV-MOTION, d3-art nit 1); taking a hold back after an action still dissolves
    const cutIn = changed && (isAttackAnim(tr.anim) || tr.name === 'attack' || tr.name === 'ability' || CUT_IN_POSES.has(tr.anim) || (tr.loopFrom > 0 && tr.t < lockMs(tr)));
    // items 51/52: a pose taking over the guard or the walk (or giving it back) dissolves the same way, and so does a
    // kneeling shot that ends after the line has broken (the kneel gives the guard back)
    const poseSwap = prev !== null && ((prev.name === tr.name && (isPoseAnim(prev.anim) || isPoseAnim(tr.anim))) || (isKneelShot(prev.anim) && tr === this.base && tr.anim !== KNEEL_STANCE));
    if (prev && changed && prev.anim !== tr.anim && (prev.anim === 'walk' || tr.anim === 'walk' || poseSwap) && !cutIn && !this.dead && this.baseSprite.texture !== Texture.EMPTY) {
      setFrame(this.ghostBase, this.baseSprite.texture);
      setFrame(this.ghostTeam, this.teamSprite.texture);
      this.ghostT = 0;
    } else if (cutIn) this.ghostT = -1;
    else if (this.ghostT >= 0) this.ghostT += dtMs;
    this.shownTrack = tr;
    if (this.ghostT >= CROSS_HOLD_MS || this.dead) this.ghostT = -1;
    const ghost = this.ghostT >= 0;
    this.ghostBase.visible = ghost;
    this.ghostTeam.visible = ghost && this.ghostTeam.texture !== Texture.EMPTY;
    if (ghost) {
      const a = crossHoldAlpha(this.ghostT);
      this.ghostBase.alpha = a;
      this.ghostTeam.alpha = a;
    }
    // A2: a hit-pose insert shows over the walk or a cut recovery (the track keeps its time underneath)
    const ins = this.insertT >= 0 && !this.dead ? this.sheet.animations[this.insertAnim] : undefined;
    const insStep = this.insertT < HIT_INSERT_MS[0] ? 0 : 1;
    const shownTex = ins && ins.length >= 2 ? (ins[insStep] ?? tex) : tex;
    setFrame(this.baseSprite, shownTex);
    setFrame(this.flashSprite, shownTex);
    setFrame(this.teamSprite, (ins && ins.length >= 2 ? this.sheet.animations[`${this.insertAnim}_team`]?.[insStep] : tr.team?.[i]) ?? Texture.EMPTY);
    // item 40: the marks follow the frame on screen (the bundle's frames are the sheet's unique frames)
    {
      const dAnim = ins && ins.length >= 2 ? this.insertAnim : tr.anim;
      const dStep = ins && ins.length >= 2 ? insStep : i;
      const uf = this.sheet.clips[dAnim]?.sequence?.[dStep] ?? dStep;
      this.dmg.setFrame(dAnim, uf);
      this.dmg.layout(this.sheet.luPerUnit);
      // P3: the level marks follow it the same way
      if (this.lvl) {
        this.lvl.setFrame(dAnim, uf);
        this.lvl.layout(this.sheet.luPerUnit);
      }
    }
    this.updateLungeComp(tr, i, dtMs);
    const walking = tr === this.base && tr.name === 'walk' && (tr.anim === 'walk' || tr.anim === this.poseMove) && !this.dead;
    // R2: legged units hold their body where it stood when the frame began, so the planted foot stays put.
    // `lockShift` = the frame lock (0 at a frame start, then -v x dt) + `lockLag`, the offset carried in
    // from a clip that held the body still (review M1/M3: no jump at a walk start or end). A lift arc
    // (`airborne`) has no planted feet: the lock lets go and re-plants on landing.
    const legged = plantsFeet(this.gait) && this.gaitV !== null && !this.frozenPose && !this.dead && !this.air;
    const rootMoved = Math.abs(this.rootX - this.lastRootX) > 1e-3;
    this.lastRootX = this.rootX;
    if (walking && legged) {
      // the walk plants its feet against where the unit is drawn (the sim x plus the battle view's offset), so a walk
      // that slows into its stand-off or out of one never skates (review A, S1; the battle view retimes the walk to the
      // drawn speed through `setGait`)
      const drawnRoot = this.rootX + this.offsetX;
      // item 57 R2: slower than the slowest cycle can follow, the walk steps and stops instead of skating
      const clamp = tr.anim === 'walk' ? stepStopSpeed(this.naturalSpeed('walk')) : 0;
      const speed = Math.abs(this.gaitV ?? 0);
      const ssWas = this.ssOn;
      this.ssOn = clamp > 0 && speed > 1e-3 && speed < (this.ssOn ? clamp * STEP_STOP_EXIT_SHARE : clamp);
      if (!ssWas && this.ssOn) {
        // slowing into it mid-stride: the step under way finishes on the next contact frame, then the unit stands
        this.ssStepping = true;
        this.ssFrom = -1;
      } else if (ssWas && !this.ssOn) {
        // back to a plain walk: the body's lag melts away instead of jumping onto the sim x
        this.lockLag += this.lockX - drawnRoot;
        this.lockX = drawnRoot;
        this.ssStepping = false;
      }
      const worldDir = this.poseFacing * (this.gaitV !== null && this.gaitV < 0 ? -1 : 1);
      const ssLagMax = Math.max(FRAME_LOCK_MAX_LU, stepStopLagLu(clamp, 0, tr.durationMs) + 4);
      if (this.lockStep < 0) {
        // the walk starts from where the body is drawn; the carried offset melts away while walking
        this.lockLag = this.lockShift;
        this.lockX = drawnRoot;
        this.lockStep = i;
        this.ssStepping = false;
      } else if (i !== this.lockStep) {
        if (this.ssOn) {
          // a step at the slowest cycle: the body moves with the feet, frame by frame, never past where it is drawn
          const k = tr.durationMs / Math.max(1e-6, tr.steps.reduce((a, b) => a + b, 0));
          const frameMs = (tr.steps[this.lockStep] ?? 0) * k;
          const next = this.lockX + (worldDir * clamp * frameMs) / 1000;
          this.lockX = (drawnRoot - next) * worldDir < 0 ? drawnRoot : next;
          if (this.ssStepping && i !== this.ssFrom && walkContactSteps(tr.steps.length, this.sheet.clips['walk']?.contacts).includes(i)) this.ssStepping = false;
        } else {
          const { sinceMs } = loopStepAt(tr.steps, tr.durationMs, tr.t, this.walkDir);
          this.lockX = drawnRoot + frameLockOffset(this.poseFacing * (this.gaitV ?? 0), sinceMs);
        }
        this.lockStep = i;
      }
      if (this.ssOn && !this.ssStepping && (drawnRoot - this.lockX) * worldDir >= stepStopLagLu(clamp, speed, tr.durationMs)) {
        this.ssStepping = true;
        this.ssFrom = i;
      }
      this.lockLag = Math.abs(this.lockLag) < 0.05 ? 0 : easeExp(this.lockLag, 0, dtMs, FRAME_LOCK_CATCH_UP_TAU_MS);
      let off = this.lockX - drawnRoot;
      if (Math.abs(off) > (this.ssOn ? ssLagMax : FRAME_LOCK_MAX_LU)) {
        this.lockX = drawnRoot;
        off = 0;
      }
      this.lockShift = off + this.lockLag;
    } else if (legged) {
      // an attack, a hit or the idle: the feet stay planted, so the body holds where it stands while
      // the sim already moves the unit (the walk clip takes over within a few frames); standing
      // still, it settles slowly onto the sim position. A knockback (too far) lets go at once.
      if (this.lockStep !== -2) {
        this.lockX = this.rootX + this.lockShift;
        this.lockStep = -2;
      }
      if (!rootMoved) this.lockX = this.rootX + easeExp(this.lockX - this.rootX, 0, dtMs, FRAME_LOCK_SETTLE_TAU_MS);
      if (Math.abs(this.lockX - this.rootX) > FRAME_LOCK_MAX_LU || Math.abs(this.lockX - this.rootX) < 0.02) this.lockX = this.rootX;
      this.lockShift = this.lockX - this.rootX;
    } else {
      // no planted feet (wheels, hover, the KO): ease back onto the sim position (about 100 ms)
      this.lockStep = -1;
      this.lockShift = Math.abs(this.lockShift) < 0.05 ? 0 : easeExp(this.lockShift, 0, dtMs, FRAME_LOCK_RELEASE_TAU_MS);
    }
    // R8: footfalls of big units (contact steps from the sheet's walk meta)
    if (walking) {
      if (i !== this.lastWalkStep) {
        this.lastWalkStep = i;
        const c = this.sheet.clips['walk']?.contacts?.find((x) => x.step === i);
        // item 40: a tired walker dips on every second contact
        if (c) this.dmg.contact();
        if (c && this.def.heightLu >= FOOTFALL_MIN_HEIGHT_LU) {
          this.footfalls++;
          if (!this.lite && !this.reduceMotion) this.footDust(c.atLu);
        }
      }
    } else this.lastWalkStep = -1;
  }

  /** True once the die clip has played out (cartoon: hidden and the poof spent; realistic: lain and faded). */
  get finished(): boolean {
    if (!this.dead || this.action === null) return false;
    if (this.death) return this.action.t >= this.death.landAt + this.death.lieMs + this.death.fadeMs;
    if (this.style === 'cartoon') return this.action.t >= Math.max(this.hideAtMs, this.action.durationMs) + 500;
    return this.action.t >= this.action.durationMs + DEATH_LIE_MS + DEATH_FADE_MS;
  }

  setTeamColor(color: number): void {
    this.teamSprite.tint = color;
    this.dmg.setTeam(color);
    for (const c of this.ground.children) tintPartSprite(c as Container, color);
  }

  destroy(): void {
    if (this.destroyed) return;
    this.destroyed = true;
    this.dmg.destroy();
    this.lvl?.destroy();
    AtlasUnitView.pictureFades.delete(this);
    this.root.destroy({ children: true });
    this.onDestroy?.();
  }
}


/**
 * A one-shot sheet effect (`play` or the first animation), or a projectile that flies along. In flight the sprite
 * turns along its path (queue item 44: projectiles point where they go in every view), on the classic arc or, through
 * `flyAimed`, on a path that leaves along the shooter's weapon (`effects/flight.ts`).
 */
class AtlasEffectView implements EffectView {
  readonly root = new Container();
  private readonly sprite = new Sprite(Texture.EMPTY);
  private readonly teamSprite = new Sprite(Texture.EMPTY);
  private readonly body = new Container();
  private tr: Track | null = null;
  private from: Pt = { x: 0, y: 0 };
  private to: Pt | null = null;
  private travel = 1;
  /** The path's bulge over the straight line at mid flight (lu); 0 flies straight. */
  private bulge = 0;
  private started = false;
  private elapsed = 0;

  constructor(
    private readonly def: VisualDef,
    private readonly sheet: AtlasData,
    team: number,
  ) {
    this.root.label = def.source;
    this.teamSprite.tint = team;
    this.body.scale.set(sheet.luPerUnit);
    this.body.addChild(this.teamSprite, this.sprite);
    this.root.addChild(this.body);
  }

  get done(): boolean {
    if (!this.started) return false;
    if (this.to) return this.elapsed >= this.travel;
    return this.tr === null || this.elapsed >= this.tr.durationMs;
  }

  private begin(): void {
    const name = Object.keys(this.sheet.animations).find((k) => !k.endsWith('_team')) ?? 'play';
    this.tr = track(this.sheet, { ...this.def, clips: { play: { kind: 'atlas', ref: this.sheet.animations['play'] ? 'play' : name, durationMs: 600, loop: false } } }, 'play', { loop: this.to !== null });
    this.started = true;
    this.elapsed = 0;
  }

  fly(from: Pt, to: Pt, travelMs: number, arc: boolean): void {
    this.from = from;
    this.to = to;
    this.travel = Math.max(1, travelMs);
    this.bulge = arc ? classicBulge(Math.hypot(to.x - from.x, to.y - from.y)) : 0;
    this.root.position.set(from.x, from.y);
    this.body.rotation = 0;
    this.begin();
    this.place();
  }

  /**
   * Queue item 44 (duck-typed, as the procedural view's): flies from `from` to `to` in `travelMs` and, on a ballistic
   * path, leaves at `launchDeg` above the horizontal toward the target (a parabola that never curves upward, landing
   * where and when `fly` would); a straight path flies straight.
   */
  flyAimed(from: Pt, to: Pt, travelMs: number, o: { launchDeg: number; path: 'ballistic' | 'straight' }): void {
    this.fly(from, to, travelMs, false);
    if (o.path === 'ballistic') this.bulge = aimedBulge(to.x - from.x, from.y - to.y, o.launchDeg, Math.max(-from.y, -to.y));
    this.place();
  }

  playAt(at: Pt): void {
    this.to = null;
    this.body.rotation = 0;
    this.body.scale.set(this.sheet.luPerUnit);
    this.root.position.set(at.x, at.y);
    this.begin();
  }

  update(dtMs: number): void {
    if (!this.started) return;
    this.elapsed += dtMs;
    if (this.tr) {
      this.tr.t += dtMs;
      const i = frameAt(this.tr);
      setFrame(this.sprite, this.tr.frames[i] ?? Texture.EMPTY);
      setFrame(this.teamSprite, this.tr.team?.[i] ?? Texture.EMPTY);
    }
    this.place();
  }

  /**
   * In flight: the point on the path, and the sprite turned along it. The sheet draws the projectile facing right: a
   * leftward flight mirrors it and turns it from there, so it never flies upside down.
   */
  private place(): void {
    const to = this.to;
    if (!to) return;
    const u = Math.min(1, this.elapsed / this.travel);
    const dx = to.x - this.from.x;
    const dy = to.y - this.from.y;
    this.root.position.set(this.from.x + dx * u, this.from.y + dy * u - 4 * this.bulge * u * (1 - u));
    const vy = dy - 4 * this.bulge * (1 - 2 * u);
    const left = dx < 0;
    this.body.scale.set(left ? -this.sheet.luPerUnit : this.sheet.luPerUnit, this.sheet.luPerUnit);
    this.body.rotation = left ? Math.atan2(-vy, -dx) : Math.atan2(vy, dx || 1e-6);
  }

  destroy(): void {
    this.root.destroy({ children: true });
  }
}
