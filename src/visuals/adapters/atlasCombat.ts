/**
 * Combat staging for the atlas unit view (queue item 38, Phase A; DIAGNOSIS A1, A2, A4, A8). Pure helpers:
 * the reach of an attack read from the loaded sheet, the per-frame lunge of the body, and the curves of the
 * additive hit reaction, the lift arcs and the weighted death.
 *
 * Everything here is visual only. The sim owns all timing (DESIGN B5): impact frames stay on the sim's impact
 * tick, and nothing here reads or changes sim state. Randomness comes from the view's seeded cosmetic RNG
 * (unit id and match seed), never `Math.random`, so a replay draws the same thing.
 */
import type { Texture } from 'pixi.js';
import { impactStepOf, type TimelineSeg } from './atlasMotion';

// ---------------------------------------------------------------------------------------------
// Frame boxes

/** A frame's visible (trimmed) box relative to the feet anchor, in texture units: x right (forward), y up. */
export interface FrameBox {
  x0: number;
  x1: number;
  y0: number;
  y1: number;
}

/** The visible box of a sheet frame, or null for an empty texture. */
export function textureBox(tex: Texture | undefined): FrameBox | null {
  if (!tex) return null;
  const o = tex.orig;
  if (!o || !(o.width > 0) || !(o.height > 0)) return null;
  const tr = tex.trim ?? { x: 0, y: 0, width: o.width, height: o.height };
  if (!(tr.width > 0) || !(tr.height > 0)) return null;
  const a = tex.defaultAnchor ?? { x: 0.5, y: 1 };
  const ax = a.x * o.width;
  const ay = a.y * o.height;
  return { x0: tr.x - ax, x1: tr.x + tr.width - ax, y0: ay - (tr.y + tr.height), y1: ay - tr.y };
}

// ---------------------------------------------------------------------------------------------
// A1: reach

/**
 * Per-frame anchors that mark where a shot leaves or a prop sits rather than a striking tip (a muzzle, a
 * beam, a fuse, a pair of binoculars, a drummer's sticks). Every other per-frame anchor of an attack clip is
 * a tip tracker the art pipeline writes for melee (`clubHead`, `swordTip`, `lanceTip`, `fangTip`, `fist` ...).
 */
export const NON_TIP_ANCHOR = /muzzle|^beam$|^fuse$|^lens$|^binoculars$|^watchC$|^antenna$|^chanter$|^drone_top$|^stick_[lr]$/i;

/** The minimal clip meta the reach reads (a subset of the sheet's `meta.ageborn.clips.<clip>`). */
export interface ReachClipMeta {
  durationsMs?: readonly number[];
  impactAt?: number;
  impactFrame?: number;
  impactStep?: number;
  holdStep?: number;
  sequence?: readonly number[];
  muzzle?: readonly [number, number];
  anchorsLu?: Readonly<Record<string, readonly (readonly [number, number] | null)[]>>;
}

/** The furthest-forward melee tip tracker at a unique frame (sheet lu, y up), or null. */
export function meleeTipAt(anchors: ReachClipMeta['anchorsLu'], frame: number): { name: string; x: number; y: number } | null {
  let best: { name: string; x: number; y: number } | null = null;
  for (const [name, list] of Object.entries(anchors ?? {})) {
    if (NON_TIP_ANCHOR.test(name)) continue;
    const v = list[frame];
    if (!v) continue;
    if (!best || v[0] > best.x) best = { name, x: v[0], y: v[1] };
  }
  return best;
}

/** A shot's origin at a unique frame (the clip's `muzzle`, else a per-frame muzzle-like anchor), or null. */
export function muzzleAt(meta: ReachClipMeta, frame: number): { x: number; y: number } | null {
  if (meta.muzzle) return { x: meta.muzzle[0], y: meta.muzzle[1] };
  for (const [name, list] of Object.entries(meta.anchorsLu ?? {})) {
    if (!/muzzle|^beam$/i.test(name)) continue;
    const v = list[frame];
    if (v) return { x: v[0], y: v[1] };
  }
  return null;
}

/**
 * A strike that lands before its impact frame: some big clips (the Woolly Rhino's gore, the Elk Chieftain's
 * rack, the Bronze Colossus's chop) toss the head or weapon up on the impact frame, after the blow. When the
 * impact frame's tip sits this high (share of the sheet height) and the strike frames before it reached this
 * much further forward (lu), the strike frames' furthest tip is the contact.
 */
export const TOSS_TIP_HEIGHT_SHARE = 0.55;
export const TOSS_TIP_BEHIND_LU = 15;

/**
 * The striking tip of an attack clip at its impact (sheet lu from the feet, x forward, y up) and where it
 * came from: the impact frame's tip tracker, the strike frames' furthest tip (a toss on the impact frame,
 * see `TOSS_TIP_HEIGHT_SHARE`), the shot's muzzle (ranged clips), or null (no tracker at all).
 */
export function strikeTip(meta: ReachClipMeta, impactStep: number, sheetHeightLu: number): { x: number; y: number; from: 'impact' | 'strike' | 'muzzle' } | null {
  const frameOf = (step: number): number => meta.sequence?.[step] ?? step;
  const tip = meleeTipAt(meta.anchorsLu, frameOf(impactStep));
  if (tip) {
    if (tip.y > TOSS_TIP_HEIGHT_SHARE * sheetHeightLu) {
      const hold = meta.holdStep;
      const from = hold !== undefined && Number.isInteger(hold) && hold >= 0 && hold < impactStep ? hold + 1 : Math.max(0, impactStep - 2);
      let best: { x: number; y: number } | null = null;
      for (let s = from; s < impactStep; s++) {
        const t = meleeTipAt(meta.anchorsLu, frameOf(s));
        if (t && (!best || t.x > best.x)) best = { x: t.x, y: t.y };
      }
      if (best && best.x - tip.x > TOSS_TIP_BEHIND_LU) return { ...best, from: 'strike' };
    }
    return { x: tip.x, y: tip.y, from: 'impact' };
  }
  const m = muzzleAt(meta, frameOf(impactStep));
  return m ? { ...m, from: 'muzzle' } : null;
}

/** What `CombatView.reach()` returns: lu from the feet, facing +x (screen lu, so a levy drawn smaller reads smaller). */
export interface Reach {
  /** The weapon tip at the impact frame (see `strikeTip`), else the impact frame's front extent. */
  tipLu: number;
  /** How far the body (the team-colour layer) moves forward on the impact frame against the idle (may be negative). */
  lungeLu: number;
  /** The body's front and back extents at idle (the furthest any idle frame reaches). */
  frontLu: number;
  backLu: number;
  /** Additions: the tip's height above the feet (for a contact spark) and the impact frame's front extent. */
  tipYLu: number;
  impactFrontLu: number;
  /** Additions: the torso (team-colour layer) front and back at idle, the part that must not overlap a foe's. */
  torsoFrontLu: number;
  torsoBackLu: number;
  /** Additions: where the tip came from (`strike`: the impact frame tosses, the strike frames carry the tip). */
  tipFrom: 'impact' | 'strike' | 'muzzle' | 'extent';
}

/** The minimal sheet the reach reads (a loaded `AtlasData`). */
export interface ReachSheet {
  animations: Readonly<Record<string, readonly Texture[]>>;
  clips: Readonly<Record<string, ReachClipMeta | undefined>>;
  heightLu?: number;
}

const mean = (xs: readonly number[]): number => (xs.length > 0 ? xs.reduce((a, b) => a + b, 0) / xs.length : 0);

/** The centre x of each step's team-colour layer (texture units from the feet), null where a step has none. */
export function teamCentres(sheet: ReachSheet, anim: string): (number | null)[] {
  const team = sheet.animations[`${anim}_team`] ?? [];
  const n = sheet.animations[anim]?.length ?? 0;
  const out: (number | null)[] = [];
  for (let i = 0; i < n; i++) {
    const b = textureBox(team[i]);
    out.push(b ? (b.x0 + b.x1) / 2 : null);
  }
  return out;
}

/** The idle reference of the body: the mean team-layer centre and box over the idle frames, and the frame extents. */
export interface IdleBody {
  teamCentre: number | null;
  teamFront: number | null;
  teamBack: number | null;
  front: number;
  back: number;
  backMean: number;
}

export function idleBody(sheet: ReachSheet, idleAnim: string): IdleBody | null {
  const frames = sheet.animations[idleAnim] ?? [];
  const team = sheet.animations[`${idleAnim}_team`] ?? [];
  const boxes = frames.map((t) => textureBox(t)).filter((b): b is FrameBox => b !== null);
  if (boxes.length === 0) return null;
  const tb = team.map((t) => textureBox(t)).filter((b): b is FrameBox => b !== null);
  return {
    teamCentre: tb.length > 0 ? mean(tb.map((b) => (b.x0 + b.x1) / 2)) : null,
    teamFront: tb.length > 0 ? mean(tb.map((b) => b.x1)) : null,
    teamBack: tb.length > 0 ? mean(tb.map((b) => -b.x0)) : null,
    front: Math.max(...boxes.map((b) => b.x1)),
    back: Math.max(...boxes.map((b) => -b.x0)),
    backMean: mean(boxes.map((b) => -b.x0)),
  };
}

/**
 * The body's forward travel on each step of an attack clip against the idle, in texture units: the team-colour
 * layer's box centre (a torso proxy the runtime can read without pixels; against the alpha-weighted pixel
 * centroid it is within 1.6 lu at the median, 4.9 lu at p90, over every melee attack of the 167 sheets), else
 * the shift of the frame's back edge.
 */
export function lungeCurve(sheet: ReachSheet, anim: string, idle: IdleBody): number[] {
  const frames = sheet.animations[anim] ?? [];
  const centres = teamCentres(sheet, anim);
  return frames.map((t, i) => {
    const c = centres[i];
    if (c !== null && c !== undefined && idle.teamCentre !== null) return c - idle.teamCentre;
    const b = textureBox(t);
    return b ? idle.backMean - -b.x0 : 0;
  });
}

/** The impact step of an attack clip (the timing contract: `impactAt`, then `impactStep`, then `impactFrame`). */
export function clipImpactStep(meta: ReachClipMeta | undefined, frames: number, impactAt: number | null): number | null {
  const own = meta?.durationsMs !== undefined && meta.durationsMs.length === frames;
  const steps = own && meta?.durationsMs ? meta.durationsMs : Array.from({ length: frames }, () => 1);
  return impactStepOf(steps, impactAt, own ? meta?.impactFrame : undefined, own ? meta?.sequence : undefined, own ? meta?.impactStep : undefined);
}

/**
 * The reach of one attack clip. `k` converts texture units to screen lu (the view's sprite scale), `hk` sheet
 * lu to screen lu (1 except for an entry drawn smaller than its sheet, a levy). Null without frames.
 */
export function computeReach(sheet: ReachSheet, anim: string, idleAnim: string, impactAt: number | null, k: number, hk: number): Reach | null {
  const frames = sheet.animations[anim];
  if (!frames || frames.length === 0) return null;
  const idle = idleBody(sheet, idleAnim) ?? idleBody(sheet, anim);
  if (!idle) return null;
  const meta = sheet.clips[anim];
  const step = clipImpactStep(meta, frames.length, impactAt) ?? Math.floor(frames.length / 2);
  const box = textureBox(frames[step]) ?? { x0: -idle.back, x1: idle.front, y0: 0, y1: 0 };
  const tip = meta ? strikeTip(meta, step, sheet.heightLu ?? 68) : null;
  const lunge = lungeCurve(sheet, anim, idle)[step] ?? 0;
  return {
    tipLu: tip ? tip.x * hk : box.x1 * k,
    tipYLu: tip ? tip.y * hk : ((box.y0 + box.y1) / 2) * k,
    lungeLu: lunge * k,
    frontLu: idle.front * k,
    backLu: idle.back * k,
    impactFrontLu: box.x1 * k,
    torsoFrontLu: (idle.teamFront ?? idle.front * 0.5) * k,
    torsoBackLu: (idle.teamBack ?? idle.back * 0.5) * k,
    tipFrom: tip ? tip.from : 'extent',
  };
}

// ---------------------------------------------------------------------------------------------
// A1: lunge compensation

/**
 * The steps of an attack clip on which the lunge compensation applies: from the step after the held
 * anticipation (`holdStep`; else two steps before the impact) to the end. The wind-up's own pull-back is
 * never compensated, so the anticipation reads as authored; the recovery's lunge returns to zero by itself.
 */
export function compFromStep(meta: ReachClipMeta | undefined, impactStep: number | null): number {
  const hold = meta?.holdStep;
  if (impactStep === null) return Number.POSITIVE_INFINITY;
  if (hold !== undefined && Number.isInteger(hold) && hold >= 0 && hold < impactStep) return hold + 1;
  return Math.max(0, impactStep - 2);
}

/** The body offset (lu, backward along the facing) that takes back `share` of the lunge shown on a step. */
export function lungeCompLu(curve: readonly number[], step: number, fromStep: number, share: number, k: number): number {
  if (step < fromStep || !(share > 0)) return 0;
  return Math.max(0, curve[step] ?? 0) * Math.min(1, share) * k;
}

// ---------------------------------------------------------------------------------------------
// A2: hit reactions

/** Hit size tier: the hit's share of the victim's max HP (the battle view decides), or the killing blow. */
export type HitTier = 'light' | 'medium' | 'heavy' | 'kill';
export const HIT_TIERS: readonly HitTier[] = ['light', 'medium', 'heavy', 'kill'];

/** The mass classes of `unitMass` (atlas.ts): light infantry and ranged, medium anti-armour and tall, heavy. */
export type ReactMass = 'light' | 'medium' | 'heavy';

/**
 * The additive recoil per tier and mass: how far the body is pushed (lu), how far it tilts back about the feet
 * (degrees; the head snaps back first), how deep it squashes (share), and how long the whole reaction lasts (ms).
 * A light hit on infantry is visible but small (about 3 px of push and a 4.5 degree snap on a phone); the killing
 * blow is the strongest; a heavy body barely moves under a light hit. Replaces the flat 5 / 2.5 / 1 lu flinch.
 */
export const REACTION: Readonly<Record<HitTier, Readonly<Record<ReactMass, { pushLu: number; tiltDeg: number; squash: number; ms: number }>>>> = {
  light: { light: { pushLu: 3, tiltDeg: 4.5, squash: 0.06, ms: 210 }, medium: { pushLu: 1.7, tiltDeg: 2.8, squash: 0.04, ms: 230 }, heavy: { pushLu: 0.7, tiltDeg: 1.2, squash: 0.02, ms: 250 } },
  medium: { light: { pushLu: 5.5, tiltDeg: 7.5, squash: 0.09, ms: 260 }, medium: { pushLu: 3.2, tiltDeg: 4.8, squash: 0.06, ms: 280 }, heavy: { pushLu: 1.5, tiltDeg: 2.2, squash: 0.035, ms: 300 } },
  heavy: { light: { pushLu: 9, tiltDeg: 11, squash: 0.12, ms: 320 }, medium: { pushLu: 5.5, tiltDeg: 7, squash: 0.08, ms: 340 }, heavy: { pushLu: 2.8, tiltDeg: 3.5, squash: 0.05, ms: 360 } },
  kill: { light: { pushLu: 13, tiltDeg: 15, squash: 0.14, ms: 360 }, medium: { pushLu: 8, tiltDeg: 10, squash: 0.1, ms: 380 }, heavy: { pushLu: 4, tiltDeg: 5, squash: 0.06, ms: 400 } },
};

/** Reduce motion: the recoil keeps its shape at this share (the A12 preset softens motion; it never hides a hit). */
export const REACT_REDUCE = 0.6;

/** A settle after a peak: 1 at tau 0, crossing 0 at a third, a soft overshoot (about -17%), 0 at tau 1. */
function settle(tau: number, turns: number): number {
  const t = Math.max(0, Math.min(1, tau));
  return (1 - t) * (1 - t) * Math.cos(turns * Math.PI * t);
}

/**
 * The shape of a reaction at `u` (0..1 of its length), each 0..1 at its peak: the push (out in the first 16%,
 * back with a small rebound), the tilt (the head snaps back in the first 10%, comes forward past neutral, settles)
 * and the squash (the impact squash in the first 8%, a stretch on the rebound, gone by 60%).
 */
export function reactionShape(u: number): { push: number; tilt: number; squash: number } {
  if (!(u > 0) || u >= 1) return { push: 0, tilt: 0, squash: 0 };
  const push = u < 0.16 ? Math.sin((u / 0.16) * (Math.PI / 2)) : settle((u - 0.16) / 0.84, 1.25);
  const tilt = u < 0.1 ? Math.sin((u / 0.1) * (Math.PI / 2)) : settle((u - 0.1) / 0.9, 1.5);
  const squash = u < 0.08 ? Math.sin((u / 0.08) * (Math.PI / 2)) : u < 0.6 ? settle((u - 0.08) / 0.52, 1.5) : 0;
  return { push, tilt, squash };
}

/**
 * F1 (items 51/52, A18.17.3): a shove's stagger by mass: the reel back on the feet (lu of push, degrees of tilt about
 * the feet with the head snapped back, the impact squash) and its length (150-200 ms, the reviews' "a pose, not a
 * flicker"). A light troop reels clearly at phone size (about 9 px of head travel on a 40 px body); a heavy one sways.
 */
export const STAGGER: Readonly<Record<ReactMass, { pushLu: number; tiltDeg: number; squash: number; ms: number }>> = {
  light: { pushLu: 3.6, tiltDeg: 13, squash: 0.05, ms: 190 },
  medium: { pushLu: 2.4, tiltDeg: 9, squash: 0.04, ms: 200 },
  heavy: { pushLu: 1.1, tiltDeg: 4.5, squash: 0.03, ms: 200 },
};

/** How long a stagger holds the hit pose's extreme (ms; a plain hit's insert holds `HIT_INSERT_MS[1]`). */
export const STAGGER_HOLD_MS = 130;

/**
 * The shape of a stagger at `u` (0..1 of its length), each 0..1 at its peak: the head snaps back in the first 12% and
 * stays back, dazed, to 55% (easing off by 15%), then the body comes forward past upright and settles; the push goes
 * out with the snap, holds and walks back in without a rebound; a small squash on the blow, gone by 40%.
 */
export function staggerShape(u: number): { push: number; tilt: number; squash: number } {
  if (!(u > 0) || u >= 1) return { push: 0, tilt: 0, squash: 0 };
  const rise = (x: number): number => Math.sin(Math.min(1, x) * (Math.PI / 2));
  const tilt = u < 0.12 ? rise(u / 0.12) : u < 0.55 ? 1 - 0.15 * ((u - 0.12) / 0.43) : 0.85 * settle((u - 0.55) / 0.45, 1.3);
  const push = u < 0.15 ? rise(u / 0.15) : u < 0.55 ? 1 - 0.1 * ((u - 0.15) / 0.4) : 0.9 * (1 - smoothstep01((u - 0.55) / 0.45));
  const squash = u < 0.08 ? rise(u / 0.08) : u < 0.4 ? 1 - (u - 0.08) / 0.32 : 0;
  return { push, tilt, squash };
}

/** The hit-pose insert for a walking or recovering victim (ms): the hit clip's first step, then its extreme pose. */
export const HIT_INSERT_MS: readonly [number, number] = [30, 42];
/**
 * A new insert waits this long after the last one began (ms): under sustained fire (an MG's ten hits a second on a
 * walker) the walk still shows between the hit poses; the additive recoil answers every hit.
 */
export const HIT_INSERT_GAP_MS = 240;

// ---------------------------------------------------------------------------------------------
// A2 / A8: lift arcs (sim knockback, pounce, leap)

export type AirKind = 'knockback' | 'pounce' | 'leap';

/**
 * The body's lift, pitch and stretch at `u` (0..1 of the arc): a parabola of `liftLu`; a knockback tilts back
 * (positive = head back) and, with `tumble`, turns one full backflip about the hit centre; a pounce or leap takes off
 * stretched and nose up, then dips the nose toward the landing. `stretch` > 0 stretches (sy up, sx in).
 */
export function airShape(kind: AirKind, u: number, tumble: boolean): { lift: number; backTilt: number; spin: number; stretch: number } {
  const v = Math.max(0, Math.min(1, u));
  const lift = 4 * v * (1 - v);
  if (kind === 'knockback') {
    const backTilt = tumble ? 0 : Math.sin(Math.min(1, v / 0.35) * (Math.PI / 2)) * (1 - smoothstep01((v - 0.55) / 0.45));
    const spin = tumble ? smoothstep01(v) : 0;
    return { lift, backTilt, spin, stretch: v < 0.2 ? 0.6 * Math.sin((v / 0.2) * Math.PI) : 0 };
  }
  // pounce / leap: nose up at take-off (-1), level at the top, nose down before the landing (+1)
  const pitch = v < 0.5 ? -Math.sin((v / 0.5) * (Math.PI / 2)) * (1 - v / 0.5) * 1.6 : Math.sin(((v - 0.5) / 0.5) * (Math.PI / 2));
  return { lift, backTilt: -pitch, spin: 0, stretch: v < 0.25 ? Math.sin((v / 0.25) * Math.PI) : 0 };
}

/**
 * WP4 kill hop: a lift arc whose body dies under it at `u` (0..1 of the arc, `liftLu` high at its top, `ms` long) must
 * not carry the corpse up while its die clip still stands upright (a killing blow's knockback lifted the Herald and the
 * Friar 10-15 lu for about 200 ms before their die clip fell). Below this height the body is still on its feet: the hop
 * becomes a skid along the blow.
 */
export const KILL_HOP_SKID_LU = 0.5;

/**
 * What a lift arc in flight becomes when its body dies (`killHopFold`):
 * - `skid`: the body has not left the ground yet (a lethal knockback: the hop and the death arrive in one tick): no lift,
 *   no stretch, no backflip and no landing squash; the push along the blow and the knockback's lean stay;
 * - `drop`: it is still rising: it stops rising and falls from where it is with the arc's own gravity (zero vertical
 *   speed at `fromLu`, on the ground after `ms`), turning back upright (or on to the end of a backflip past a quarter
 *   turn) as it falls;
 * - `keep`: it is past the top, already falling with that gravity: the arc carries on unchanged.
 */
export type KillHopFold = { mode: 'skid' } | { mode: 'drop'; fromLu: number; ms: number } | { mode: 'keep' };

export function killHopFold(u: number, liftLu: number, ms: number): KillHopFold {
  const v = Number.isFinite(u) ? Math.max(0, Math.min(1, u)) : 0;
  const lift = Number.isFinite(liftLu) ? Math.max(0, liftLu) : 0;
  const h = lift * 4 * v * (1 - v);
  if (h <= KILL_HOP_SKID_LU) return { mode: 'skid' };
  if (v >= 0.5) return { mode: 'keep' };
  // the parabola's gravity is 8 lift / ms²; from rest at h it lands after sqrt(2h / g) = ms sqrt(h / (4 lift))
  return { mode: 'drop', fromLu: h, ms: Math.max(1, (Number.isFinite(ms) ? ms : 0) * Math.sqrt(h / (4 * lift))) };
}

/** A `drop` fold at `w` (0..1 of its fall): the share of its start height left (a gravity fall from rest) and of its turn. */
export function killHopDrop(w: number): { lift: number; turn: number } {
  const v = Number.isFinite(w) ? Math.max(0, Math.min(1, w)) : 1;
  return { lift: 1 - v * v, turn: smoothstep01(v) };
}

/** The landing squash at `t` ms after touch-down (0..1 at its peak, gone by `LAND_SQUASH_MS`). */
export const LAND_SQUASH_MS = 160;
export function landSquash(t: number): number {
  if (!(t >= 0) || t >= LAND_SQUASH_MS) return 0;
  const u = t / LAND_SQUASH_MS;
  return u < 0.2 ? Math.sin((u / 0.2) * (Math.PI / 2)) : settle((u - 0.2) / 0.8, 1.2);
}

// ---------------------------------------------------------------------------------------------
// A4: deaths with weight

/**
 * When the body meets the ground in a die clip (authored ms): the first step that starts at or after this. Both
 * shipped die timing tables (161 of 167 sheets: 695 ms in 10 steps, 990 ms in 12) land about here: step 5 at 285 ms
 * (Footman, Rifleman, Pikeman, Bonker a step earlier) and step 4 at 290 ms (Mammoth, Woolly Rhino, Elk; riders at
 * 350 ms). A sheet may say it exactly with `groundAtMs` on its die clip (a later art pass).
 */
export const DEATH_GROUND_MS = 280;

/** A valid step index of `steps` above 0 (a contact or fall step a sheet writes), else null. */
function stepIndex(steps: readonly number[], step: number | undefined): number | null {
  return step !== undefined && Number.isInteger(step) && step > 0 && step < steps.length ? step : null;
}

/** The authored start (ms) of step `i`. */
function stepStart(steps: readonly number[], i: number): number {
  let acc = 0;
  for (let k = 0; k < i && k < steps.length; k++) acc += steps[k] ?? 0;
  return acc;
}

/**
 * `groundAtMs` wins; a sheet that writes only its `contactStep` lands at the start of that step; a sheet that says
 * neither lands where the shipped tables do (`DEATH_GROUND_MS`).
 */
export function deathGroundMs(steps: readonly number[], groundAtMs?: number, contactStep?: number): number {
  const total = steps.reduce((a, b) => a + b, 0);
  if (groundAtMs !== undefined && Number.isFinite(groundAtMs) && groundAtMs > 0) return Math.min(total, groundAtMs);
  const contact = stepIndex(steps, contactStep);
  if (contact !== null) return stepStart(steps, contact);
  let acc = 0;
  for (const ms of steps) {
    if (acc >= DEATH_GROUND_MS) return acc;
    acc += ms;
  }
  return Math.min(total, DEATH_GROUND_MS);
}

/** The die clip meta that says when the body falls and lands (a subset of the sheet's `meta.ageborn.clips.die`). */
export interface DeathClipMeta {
  groundAtMs?: number;
  contactStep?: number;
  /** The art pipeline's own mark of the first falling step (the D8 flyer table writes it; any die clip may). */
  fallFromMs?: number;
  fallFromStep?: number;
  /** The unique frame each step shows (a step that repeats the one before holds its pose). */
  sequence?: readonly number[];
}

/**
 * The shortest throw arc (authored ms): the fall starts at the latest step that leaves at least this long before the
 * ground, moved on past a step that only holds the pose before it (`deathFallMs`). On the shipped v2 tables that is
 * the first step out of the upright stagger: the timber's, the fell's, the crumple's and the stagger's "going over"
 * (step 4), the kneel's fold and the heap's slump (5), the trip's, the back fall's and the blast's (3), the reel's
 * (6), the beasts' heavy fall (5) and the vehicles' (4); the steps after it fall faster each step (gravity), so the
 * arc lasts about 65-200 ms. Exceptions: the sit deaths fall from their own sit steps (rock 1-2, sag 2, slump 2-3,
 * wobble 4-5); the trip and the back fall start one step after their launch; the 37 sheets still on the old 695 ms
 * tables, and any clip whose contact comes sooner than this, fall from the blow as before.
 */
export const DEATH_THROW_MIN_MS = 75;

/**
 * WP4 request `wp4-death-fling-lift` (R5 review): when a die clip's body leaves its stand and starts to fall (authored
 * ms, before `groundMs`). A thrown death's arc and the lying body's settle back in depth start here instead of at the
 * blow, so the troop no longer floats upright above its own landing dust through the clip's stagger, and the arc lands
 * on the sheet's own contact. The sheet's `fallFromMs` / `fallFromStep` win; else, on a clip that says when it lands
 * (`groundAtMs` or `contactStep`), the latest step start at least `DEATH_THROW_MIN_MS` before the ground; a step there
 * that repeats the frame before it (`sequence`: the reel's held sway, a beast's held kneel, a vehicle's held hang) is
 * still the stand, so the fall moves on to the next step that still starts before the ground. A clip that says
 * neither falls from 0, as before (its ground is only the shipped tables' estimate).
 */
export function deathFallMs(steps: readonly number[], groundMs: number, meta?: DeathClipMeta): number {
  const ground = Number.isFinite(groundMs) ? Math.max(0, groundMs) : 0;
  const from = meta?.fallFromMs;
  if (from !== undefined && Number.isFinite(from) && from >= 0 && from < ground) return from;
  const fromStep = stepIndex(steps, meta?.fallFromStep);
  if (fromStep !== null && stepStart(steps, fromStep) < ground) return stepStart(steps, fromStep);
  const g = meta?.groundAtMs;
  const says = (g !== undefined && Number.isFinite(g) && g > 0) || stepIndex(steps, meta?.contactStep) !== null;
  if (!says) return 0;
  let fall = 0;
  let fi = 0;
  let acc = 0;
  for (let i = 0; i < steps.length; i++) {
    if (acc >= ground) break;
    if (ground - acc >= DEATH_THROW_MIN_MS) {
      fall = acc;
      fi = i;
    }
    acc += steps[i] ?? 0;
  }
  // a step that holds the previous step's pose (the reel's sway, a beast's kneel, a vehicle's hang) is still the stand
  const seq = meta?.sequence;
  while (seq && fi > 0 && seq[fi] !== undefined && seq[fi] === seq[fi - 1] && stepStart(steps, fi + 1) < ground) {
    fi++;
    fall = stepStart(steps, fi);
  }
  return fall;
}

/**
 * The arc (authored ms, from the fall step to the contact) that gets a throw's whole lift. A shorter arc lifts less, by
 * the square of its time (one gravity for every throw: h = g t^2 / 8), so a fall of one quick step does not jerk the body
 * 10 lu up and down in four frames. The timber, the fell, the crumple and the stagger (125-200 ms) keep the whole lift;
 * a reel's one step over (64-76 ms) rises about 3-4 lu of a light body's 10.
 */
export const DEATH_THROW_FULL_MS = 120;

/** The lift of a throw whose arc lasts `arcMs` (authored), out of `liftLu` (`DEATH_THROW_FULL_MS`). */
export function deathThrowLift(liftLu: number, arcMs: number): number {
  const k = Math.min(1, Math.max(0, Number.isFinite(arcMs) ? arcMs : 0) / DEATH_THROW_FULL_MS);
  return liftLu * k * k;
}

/**
 * The shortest settle back in depth (view ms, `settleShare`): it starts at the fall step and lasts the fall, but at
 * least this long, so a quick fall (a reel's one step, a wreck's slump) does not jump the body 8 lu in four frames; on
 * such a fall the lying body slides the last few lu after its contact, as a thrown body skids.
 */
export const DEATH_SETTLE_MIN_MS = 150;

/**
 * A die clip draws its own throw when its frames before the contact lift the body's lowest point off the ground by
 * more than this share of the troop's height (over the clip's first frame, the struck pose on the ground). Measured on
 * the shipped sheets: the blast (Alchemist, Sapper, Sticky Bomber: 0.48), the back fall's launch (0.33-0.53), the trip's
 * dive on the small bodies (0.15-0.26) and the old fling-and-spin sheets (0.14-0.41) draw it; the steps of a crumple or
 * a tumble that tip the toes up stay at or under 0.12.
 */
export const DEATH_OWN_AIR_SHARE = 0.135;

/**
 * Does the die clip carry its own airborne frames (`DEATH_OWN_AIR_SHARE`)? `boxes` are the frames per step
 * (`textureBox`, texture units), `heightUnits` the troop's height in the same units, `groundMs` the contact. Such a
 * clip gets no throw lift on top: its own arc is the throw (the Alchemist rose half his height on top of it).
 */
export function deathOwnAir(boxes: readonly (FrameBox | null)[], steps: readonly number[], groundMs: number, heightUnits: number): boolean {
  const rest = boxes[0];
  if (!rest || !(heightUnits > 0)) return false;
  let acc = 0;
  for (let i = 0; i < steps.length && acc < groundMs; i++) {
    const b = boxes[i];
    if (b && b.y0 - rest.y0 > DEATH_OWN_AIR_SHARE * heightUnits) return true;
    acc += steps[i] ?? 0;
  }
  return false;
}

/** How a body falls: a light or medium body under a heavy blow is thrown (lift); everything else crumples. */
export interface DeathStyle {
  fling: boolean;
  /** Playback speed of the die clip (thrown bodies fall a little faster, heavy ones slower). */
  speed: number;
  /** Lift of a thrown body before it lands (lu), the bounce after the landing (lu) and the landing squash depth. */
  liftLu: number;
  bounceLu: number;
  squash: number;
}

export function deathStyle(tier: HitTier, heavy: boolean, mass: ReactMass, reduce: boolean): DeathStyle {
  const big = heavy || mass === 'heavy';
  const fling = !big && (tier === 'heavy' || tier === 'kill');
  const r = reduce ? 0 : 1;
  return {
    fling: fling && !reduce,
    speed: big ? 0.85 : fling ? 1.15 : 0.92,
    liftLu: fling ? (mass === 'light' ? 10 : 6) * r : 0,
    bounceLu: big ? 0 : (mass === 'light' ? 3.5 : 2.5) * r,
    squash: (big ? 0.16 : mass === 'light' ? 0.14 : 0.12) * (reduce ? 0.5 : 1),
  };
}

/** The landing beat: a squash in the first 50 ms, the bounce over the next 150 ms (lift share 0..1), a settle. */
export const DEATH_BOUNCE_MS = 200;
export function deathLanding(since: number): { squash: number; bounce: number } {
  if (!(since >= 0) || since >= DEATH_BOUNCE_MS + 120) return { squash: 0, bounce: 0 };
  if (since < 50) return { squash: Math.sin((since / 50) * (Math.PI / 2)), bounce: 0 };
  if (since < DEATH_BOUNCE_MS) {
    const u = (since - 50) / (DEATH_BOUNCE_MS - 50);
    // out of the squash into a slight stretch on the way up
    return { squash: Math.max(0, 1 - u * 3) - Math.sin(u * Math.PI) * 0.25, bounce: Math.sin(u * Math.PI) };
  }
  // the second, smaller touch-down
  const v = (since - DEATH_BOUNCE_MS) / 120;
  return { squash: Math.sin(v * Math.PI) * 0.35, bounce: 0 };
}

/** The fade of a lying body after `lieMs`: alpha and how far it has sunk (share of the sink). */
export function deathFade(since: number, lieMs: number, fadeMs: number): { alpha: number; sink: number } {
  const t = since - lieMs;
  if (!(t > 0)) return { alpha: 1, sink: 0 };
  const f = Math.min(1, t / Math.max(1, fadeMs));
  return { alpha: 1 - f * f * (3 - 2 * f), sink: f };
}

// ---------------------------------------------------------------------------------------------
// Item 57 C11: a dead flyer falls to the ground

/**
 * The fall of a dead flyer from its altitude (`fallLu` above the ground it lands on): a short beat in the air while
 * the blow lands (`delayMs`, longer for a big craft), then the drop (`ms`). The time grows with the square root of
 * the height (gravity) and with the craft's size, so a drone drops like a stone and a mothership or a balloon sinks
 * for most of a second. The motion audit asks for about 400-600 ms on a fighter and slower falls on the big craft.
 * Reduce motion keeps the fall (the body must reach the ground) but drops the beat.
 */
export interface FlyerFall {
  delayMs: number;
  ms: number;
}

/** The altitude the fall's timing is tuned for (render `AIR_ALTITUDE_LU`). */
export const FALL_REF_LU = 118;

export function flyerFall(fallLu: number, heightLu: number, reduce: boolean): FlyerFall {
  const h = Math.max(0, Number.isFinite(fallLu) ? fallLu : 0);
  const size = Math.max(20, Math.min(220, Number.isFinite(heightLu) ? heightLu : 60));
  const ms = (430 + 2.4 * size) * Math.sqrt(h / FALL_REF_LU);
  return { delayMs: reduce ? 0 : 60 + 0.45 * size, ms: Math.max(h > 0 ? 160 : 0, ms) };
}

/**
 * The fall's drop at progress `u` (0..1 of `ms`), as a share of the height: a projectile thrown slightly up by the
 * blow (`FALL_KICK`: it rises about 1% of the height for the first tenth), then gravity, so it starts slow and
 * finishes fast (the speed at impact is about 2.2x the mean).
 */
export const FALL_KICK = 0.18;
export function fallShape(u: number): number {
  if (!(u > 0)) return 0;
  if (u >= 1) return 1;
  return u * ((1 + FALL_KICK) * u - FALL_KICK);
}

/**
 * The crash's settle after the impact (radians, a share of `CRASH_ROCK_RAD` either way): the wreck rocks forward and
 * back about its middle and comes to rest, heavier craft slower and less.
 */
export const CRASH_ROCK_RAD = (9 * Math.PI) / 180;
export function crashRock(since: number, heightLu: number): number {
  if (!(since > 0)) return 0;
  const big = Math.max(0, Math.min(1, (heightLu - 50) / 120));
  const period = 260 + 220 * big;
  const tau = 170 + 140 * big;
  if (since > tau * 6) return 0;
  return (1 - 0.5 * big) * Math.exp(-since / tau) * Math.sin((since / period) * Math.PI * 2);
}

/**
 * Does a crashed craft's last die frame stand on end? Some D8 clips end with the craft nose-down and upright, which on
 * the ground reads as a plane balanced on its nose; such a wreck tips over onto its nose instead (`crashTip`). True when
 * the last frame is clearly taller for its width than the craft at rest (`rest`, its idle frame).
 */
export function standsOnEnd(end: FrameBox | null, rest: FrameBox | null): boolean {
  if (!end || !rest) return false;
  const aspect = (b: FrameBox): number => (b.y1 - b.y0) / Math.max(1e-6, b.x1 - b.x0);
  return aspect(end) > 1.15 && aspect(end) > aspect(rest) * 1.6;
}

/**
 * Item 57 C11 (REVIEW fix 1): the flyers whose shipped D8 clip ends nose-down, standing on end (by eye on their sheets:
 * the craft points at the ground). Their box does not always show it (the Gyrocopter's detached rotor keeps its last
 * frame as wide as its idle), so the tip goes by this list, plus the box rule (`standsOnEnd`) for sheets not in it.
 * The Jetpack Trooper, Repair Drone, Mothership and Balloon Admiral end rolled over or lying, so they do not tip. When
 * MOTION-LIB's new D8 clips end on the ground, empty this list.
 */
export const NOSE_DOWN_WRECKS: ReadonlySet<string> = new Set(['dive_bomber', 'sky_fortress', 'gyrocopter', 'star_fighter', 'attack_drone']);

/** Does this unit visual (`unit.gyrocopter`, a skin `unit.gyrocopter@shark_mouth`) end its death nose-down? */
export function endsNoseDown(visualKey: string): boolean {
  const slug = (visualKey.split('@')[0] ?? '').replace(/^unit\./, '');
  return NOSE_DOWN_WRECKS.has(slug);
}

/**
 * A wreck standing on end tips over about its nose after the impact (a share of `CRASH_TIP_RAD`, 0..about 1.06): the
 * tail falls under gravity for `CRASH_TIP_MS`, overshoots a little and settles.
 */
export const CRASH_TIP_RAD = (42 * Math.PI) / 180;
export const CRASH_TIP_MS = 230;
export function crashTip(since: number): number {
  if (!(since > 0)) return 0;
  if (since < CRASH_TIP_MS) {
    const u = since / CRASH_TIP_MS;
    return u * u;
  }
  const v = since - CRASH_TIP_MS;
  return 1 + 0.08 * Math.exp(-v / 90) * Math.sin((v / 200) * Math.PI * 2);
}

function smoothstep01(x: number): number {
  const t = Math.max(0, Math.min(1, x));
  return t * t * (3 - 2 * t);
}

// ---------------------------------------------------------------------------------------------
// A8: staging details

/**
 * The recovery after an attack's impact plays at 85-115% of its authored speed, per unit and per swing, so a front
 * of the same card does not settle in unison. The impact step keeps its start (the sim's impact tick) and its length
 * (the impact hold); only the steps after it stretch or shrink. A hash of the unit id and the view's attack count,
 * not the view's random stream, so a replay at another frame rate draws the same swings.
 */
export const RECOVERY_JITTER = 0.15;

export function recoveryScale(unitId: number, plays: number): number {
  let h = Math.imul((unitId | 0) ^ 0x9e3779b9, 0x85ebca6b) ^ Math.imul(((plays | 0) + 0x632be5ab) | 0, 0xc2b2ae35);
  h ^= h >>> 15;
  h = Math.imul(h, 0x2c1b3c6d);
  h ^= h >>> 12;
  h = Math.imul(h, 0x297a2d39);
  h ^= h >>> 15;
  return 1 - RECOVERY_JITTER + 2 * RECOVERY_JITTER * ((h >>> 0) / 4294967296);
}

/** A timeline with the steps after `impactStep` scaled by `f` (the impact and everything before it unchanged). */
export function jitterRecovery(tl: readonly TimelineSeg[], impactStep: number, f: number): TimelineSeg[] {
  let seen = false;
  return tl.map((seg) => {
    if (seg.step === impactStep) seen = true;
    return seen && seg.step > impactStep ? { step: seg.step, ms: seg.ms * f } : seg;
  });
}
