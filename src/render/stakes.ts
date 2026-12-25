/**
 * Show the stakes (queue item 58, change 2; `docs/design-history/item58-strategic-depth.md` 3.3): what the lane
 * draws so the rules that decide a match can be seen before they fire. Pure over the sim's public state and the
 * content numbers; it changes nothing in the sim (B5) and reads nothing a player cannot see.
 *
 * - Last Stand's reach: from `warnBp` above the arming threshold (35% with today's 25%) a dashed band marks
 *   `lastStand.radius` (450 lu) in front of that side's gate; armed or charging, the band is solid.
 * - The falling gate: from Overdrive, a faint cracked band `gateFall.lu` (300 lu) in front of each gate. A side
 *   shows one band at a time: its Last Stand band wins.
 * - The Siege call: `SIEGE_CALL_MS` before a timed war's Siege rope starts, a line at mid-lane and each side's
 *   rope front; who the rope would take now uses the sim's own rule (`sim/escalation.ts ropeTargets`): the side
 *   whose front is not more than the dead band ahead of the other's crumbles. `crack` is your side behind by
 *   more than the dead band in the last `SIEGE_CRACK_MS`.
 */
import type { MatchConfig, Side, SimState } from '@/contracts';
import { LANE_LU, MILLI_LU, pToX } from './layout';

/** The Siege call shows this long before Siege (design: Siege − 30 s). */
export const SIEGE_CALL_MS = 30_000;
/** Your HP bar's edge cracks this long before Siege when your front is behind (design: Siege − 10 s). */
export const SIEGE_CRACK_MS = 10_000;
/** The rope line and fronts stay on through Siege; they fade to this share once Siege has run `SIEGE_CALM_MS`. */
export const SIEGE_CALM_MS = 10_000;
/** The dashed Last Stand band shows from this far above its arming threshold, bp of base HP (35% today). */
export const LAST_STAND_WARN_BP = 1000;
/** Fallback dead band when old content has none (A2.10.1: 40 lu). */
const DEFAULT_DEAD_BAND_LU = 40;
const TICK_MS = 50;

export type StakesBandKind = 'lastStand' | 'gateFall';
/** `warn` (dashed, base near the threshold), `armed` (solid), `charging` (the 1 s charge), `on` (gate band). */
export type StakesBandStage = 'warn' | 'armed' | 'charging' | 'on';

export interface StakesBand {
  side: Side;
  kind: StakesBandKind;
  stage: StakesBandStage;
  /** Its length from the gate into the lane, lu. */
  lengthLu: number;
}

export interface StakesSiege {
  /** Ms until Siege starts (negative once it runs). */
  inMs: number;
  /** World x of each side's rope front (lu), null with no ground troop that counts. */
  fronts: [number | null, number | null];
  /** Who the rope would take now (by Side), the sim's rule. */
  wouldCrumble: [boolean, boolean];
  /** World x of mid-lane (lu). */
  midX: number;
  /** The dead band, lu. */
  deadBandLu: number;
}

export interface StakesSnapshot {
  bands: StakesBand[];
  siege: StakesSiege | null;
}

type ConfigLike = Pick<MatchConfig, 'content' | 'format'>;
type StateLike = Pick<SimState, 'tick' | 'phase' | 'sides' | 'units'>;

/** Ms when the format's Siege rope starts (its first Crumble step), null when it has none. */
export function ropeStartMs(config: ConfigLike): number | null {
  const f = config.content.formats[config.format];
  if (!f || f.finalBellMs === null || f.siegeMs === null) return null;
  const crumble = (f.escalation ?? []).find((s) => s.crumbleBpPerSec > 0);
  return crumble ? crumble.atMs : null;
}

function baseBp(s: StateLike['sides'][number]): number {
  return s.baseMaxHp > 0 ? Math.floor((s.baseHp * 10000) / s.baseMaxHp) : 0;
}

/** The band a side shows now (one at most): Last Stand first, then the falling gate. */
export function bandOf(state: StateLike, config: ConfigLike, side: Side): StakesBand | null {
  const econ = config.content.economy;
  const s = state.sides[side];
  if (state.phase === 'ended') return null;
  const ls = econ.lastStand;
  if (s.lastStand === 'armed') return { side, kind: 'lastStand', stage: 'armed', lengthLu: ls.radius };
  if (s.lastStand === 'charging') return { side, kind: 'lastStand', stage: 'charging', lengthLu: ls.radius };
  if (s.lastStand === 'locked' && s.baseHp > 0 && baseBp(s) <= ls.thresholdBp + LAST_STAND_WARN_BP) return { side, kind: 'lastStand', stage: 'warn', lengthLu: ls.radius };
  const gate = econ.gateFall;
  if (gate && gate.lu > 0 && (state.phase === 'overdrive' || state.phase === 'siege')) return { side, kind: 'gateFall', stage: 'on', lengthLu: gate.lu };
  return null;
}

/** A side's rope front, own-frame mlu, as `sim/escalation.ts ropeFront` counts it; null when none (the sim's 0). */
export function ropeFrontMlu(state: StateLike, config: ConfigLike, side: Side): number | null {
  let best: number | null = null;
  for (const u of state.units) {
    if (u.side !== side || u.hp <= 0 || u.mode === 'dying' || u.air || u.summoned || u.fort) continue;
    if (config.content.units[u.card]?.levy) continue;
    const p = side === 0 ? u.x : LANE_LU * MILLI_LU - u.x;
    if (best === null || p > best) best = p;
  }
  return best;
}

/** The Siege call's state, null outside its window (and in formats without a Siege rope). */
export function siegeOf(state: StateLike, config: ConfigLike): StakesSiege | null {
  const start = ropeStartMs(config);
  if (start === null || state.phase === 'ended') return null;
  const inMs = start - state.tick * TICK_MS;
  if (inMs > SIEGE_CALL_MS) return null;
  const band = config.content.economy.siege.ropeDeadBandLu ?? DEFAULT_DEAD_BAND_LU;
  const p0 = ropeFrontMlu(state, config, 0);
  const p1 = ropeFrontMlu(state, config, 1);
  // the sim's comparison, in its own integer units (mlu)
  const f0 = p0 ?? 0;
  const f1 = p1 ?? 0;
  const bandMlu = Math.round(band * MILLI_LU);
  return {
    inMs,
    fronts: [p0 === null ? null : pToX(p0 / MILLI_LU, 0), p1 === null ? null : pToX(p1 / MILLI_LU, 1)],
    wouldCrumble: [f0 <= f1 + bandMlu, f1 <= f0 + bandMlu],
    midX: LANE_LU / 2,
    deadBandLu: band,
  };
}

export function stakesOf(state: StateLike, config: ConfigLike): StakesSnapshot {
  const bands: StakesBand[] = [];
  for (const side of [0, 1] as const) {
    const b = bandOf(state, config, side);
    if (b) bands.push(b);
  }
  return { bands, siege: siegeOf(state, config) };
}

/** Your HP bar's edge cracks: Siege is near (or running) and the rope would take only you. */
export function siegeCrack(siege: StakesSiege | null, mySide: Side): boolean {
  if (!siege || siege.inMs > SIEGE_CRACK_MS) return false;
  const foe: Side = mySide === 0 ? 1 : 0;
  return siege.wouldCrumble[mySide] && !siege.wouldCrumble[foe];
}
