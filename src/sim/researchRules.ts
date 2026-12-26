/**
 * The War Council tables in sim units (DESIGN A18.5): picks with their precompiled per-unit, turret,
 * economy and command effects, prices in milli-gold and times in ticks. Compiled once per content
 * object by `rules.ts`. `content.research` is read with a shape check, so content that predates the
 * War Council (the contract fakes) simply has no picks and every `research` command is rejected.
 */
import type { AgeId, CardId, CompiledContent, ResearchClass, ResearchPickDef, ResearchRole, ResearchRules, ResearchTrack, Role, Tag } from '@/contracts';
import { BP, MILLI, TICKS_PER_SECOND, msToTicks } from '@/core';
import type { UnitRules } from './rules';

/** Troops class lines in a fixed order; a unit's `cls` indexes this list (A18.5.2). */
export const CLASSES: readonly ResearchClass[] = ['infantry', 'ranged', 'heavy', 'antiArmor', 'support'];
export const TRACKS: readonly ResearchTrack[] = ['troops', 'defences', 'economy', 'command'];

/** What one pick does to an own unit of its class spawned after it completes (sums; caps apply at use). */
export interface UnitFx {
  damageBp: number;
  hpBp: number;
  speedBp: number;
  attackSpeedBp: number;
  healBp: number;
  /** mlu, ranged attacks only. */
  range: number;
  vsTags: number;
  vsBp: number;
  /** Mail: bp of the age's Infantry Common L1 damage taken off each hit. */
  mailBp: number;
  resistMin: number;
  resistBp: number;
  /** Less damage taken from units of class index `takenFrom` (−1 none). */
  takenFrom: number;
  takenBp: number;
  firstHitBp: number;
  firstHitKb: number;
  firstHitHoldBp: number;
  aura: { radius: number; stat: 'attackSpeed' | 'guard'; bp: number; behindOnly: boolean } | null;
  horns: { chargeSpeedBp: number; holdDamageBp: number; flagMaxP: number; near: number } | null;
  /** War Council III (queue item 12 prototype, `paths.ts`); every field 0 / false / null unless a pick sets it. */
  path: UnitPathFx | null;
}

/** War Council III unit effects (queue item 12 prototype, addendum A.4). */
export interface UnitPathFx {
  /** Tank Killers: a second tag bonus, kept apart from `vsTags`. */
  vs2Tags: number;
  vs2Bp: number;
  /** Veterans: bp per kill and the stack cap. */
  veteranBp: number;
  veteranMax: number;
  /** Phalanx: Brace. Juggernaut: knockback never moves the unit. */
  brace: boolean;
  kbImmune: boolean;
  /** Fire Arrows: burn bp of the hit per second and its duration in ticks (ranged attacks). */
  burnBp: number;
  burnTicks: number;
  /** Pierce: the follow-on hit's radius (mlu) and share (bp) (ranged attacks). */
  pierceRadius: number;
  pierceBp: number;
  /** Breaker: damage to bases and forts +bp. */
  structBp: number;
  /** Miracle: carriers revive the first own unit to fall within `radius` (mlu) at `hpBp`, once per age per side. */
  reviveRadius: number;
  reviveHpBp: number;
  /** Banners: research aura radius +bp. */
  auraRadiusBp: number;
}

/** What one pick does to its side at once (turrets, income, bounty, powers). */
export interface SideFx {
  turretRange: number;
  turretAttackSpeedBp: number;
  turretDamageBp: number;
  /** Modernise price multiplier (BP when none) and build ticks (0 = the normal build time). */
  moderniseBp: number;
  moderniseTicks: number;
  incomePerTick: number;
  bountyAddBp: number;
  forageBp: number;
  /** Power reload rate bonus, bp (Signal Fires; A2.9.3). */
  powerReloadBp: number;
  /** Power price discount, bp (Quartermasters, v1.1; A2.9.2). */
  powerCostBp: number;
  /** Fort scaffold time in ticks (Engineers, A16.14.5); 0 = the economy's scaffold time. */
  fortScaffoldTicks: number;
  /** War Council III (queue item 12 prototype, `paths.ts`): null unless a pick sets one of its fields. */
  path: SidePathFx | null;
}

/** War Council III side effects (queue item 12 prototype, addendum A.4). */
export interface SidePathFx {
  /** Thick and Keep Walls: base max HP +bp. */
  baseHpBp: number;
  /** Sally Port: spawn further forward (mlu) and the Hold flag's near end (mlu, 0 = the economy's). */
  spawnForward: number;
  holdMin: number;
  /** Bastion: base HP at or below `bastionBelowBp` gives trained units +`bastionDamageBp`. */
  bastionBelowBp: number;
  bastionDamageBp: number;
  /** Guildhall: queue size change. */
  queueDelta: number;
  /** Levy: unit price −bp by rarity index (common, rare, epic, legendary). */
  unitCostBp: [number, number, number, number];
  /** Standing Orders and Master Gunners. */
  powerControlBp: number;
  powerDamageBp: number;
  /** Last Stand Drill: arms at this base HP (bp, 0 = the economy's) and hits +bp. */
  lastStandThresholdBp: number;
  lastStandDamageBp: number;
}

export function emptySidePathFx(): SidePathFx {
  return {
    baseHpBp: 0,
    spawnForward: 0,
    holdMin: 0,
    bastionBelowBp: 0,
    bastionDamageBp: 0,
    queueDelta: 0,
    unitCostBp: [0, 0, 0, 0],
    powerControlBp: 0,
    powerDamageBp: 0,
    lastStandThresholdBp: 0,
    lastStandDamageBp: 0,
  };
}

export function emptyUnitPathFx(): UnitPathFx {
  return {
    vs2Tags: 0,
    vs2Bp: 0,
    veteranBp: 0,
    veteranMax: 0,
    brace: false,
    kbImmune: false,
    burnBp: 0,
    burnTicks: 0,
    pierceRadius: 0,
    pierceBp: 0,
    structBp: 0,
    reviveRadius: 0,
    reviveHpBp: 0,
    auraRadiusBp: 0,
  };
}

/** Rarity index of {@link SidePathFx.unitCostBp}. */
export const RARITY_INDEX: Readonly<Record<string, number>> = { common: 0, rare: 1, epic: 2, legendary: 3 };

export interface PickRules {
  idx: number;
  id: string;
  track: ResearchTrack;
  /** Class index for Troops picks, −1 otherwise. */
  cls: number;
  rank: 1 | 2 | 3;
  pick: 0 | 1;
  def: ResearchPickDef;
  /** Null for picks with no unit effect. */
  unit: UnitFx | null;
  side: SideFx | null;
}

export interface ResearchSimRules {
  picks: readonly PickRules[];
  /** Milli-gold per rank (index 0 = rank I) per track. */
  cost: Readonly<Record<ResearchTrack, readonly number[]>>;
  ticks: readonly number[];
  cancelRefundBp: number;
  discountBp: number;
  baseGapBp: number;
  /** Unlock positions per rank by window length (A18.5.1); see {@link unlockPositions}. */
  unlockAt: Readonly<Record<string, readonly number[]>>;
  /** Class index per card role. */
  classOfRole: Readonly<Record<Role, number>>;
  /** Mail base per age: the age's Infantry Common L1 damage, centi (A18.5.2). */
  infantryDamage: Readonly<Partial<Record<AgeId, number>>>;
}

const TAG_BITS: Readonly<Record<Tag, number>> = {
  light: 1,
  armored: 2,
  bio: 4,
  mech: 8,
  ground: 16,
  air: 32,
  legendary: 64,
  support: 128,
  ranged: 256,
  melee: 512,
  structure: 1024,
};

export function emptyUnitFx(): UnitFx {
  return {
    damageBp: 0,
    hpBp: 0,
    speedBp: 0,
    attackSpeedBp: 0,
    healBp: 0,
    range: 0,
    vsTags: 0,
    vsBp: 0,
    mailBp: 0,
    resistMin: 0,
    resistBp: 0,
    takenFrom: -1,
    takenBp: 0,
    firstHitBp: 0,
    firstHitKb: 0,
    firstHitHoldBp: 0,
    aura: null,
    horns: null,
    path: null,
  };
}

export function emptySideFx(): SideFx {
  return {
    turretRange: 0,
    turretAttackSpeedBp: 0,
    turretDamageBp: 0,
    moderniseBp: BP,
    moderniseTicks: 0,
    incomePerTick: 0,
    bountyAddBp: 0,
    forageBp: 0,
    powerReloadBp: 0,
    powerCostBp: 0,
    fortScaffoldTicks: 0,
    path: null,
  };
}

const mlu = (lu: number): number => Math.round(lu * MILLI);

function compilePick(def: ResearchPickDef, idx: number, clsIndex: (c: ResearchClass) => number): PickRules {
  let unit: UnitFx | null = null;
  let side: SideFx | null = null;
  const u = (): UnitFx => (unit ??= emptyUnitFx());
  const sd = (): SideFx => (side ??= emptySideFx());
  const up = (): UnitPathFx => (u().path ??= emptyUnitPathFx());
  const sp = (): SidePathFx => (sd().path ??= emptySidePathFx());
  for (const fx of def.effects) {
    switch (fx.kind) {
      case 'unitStat':
        if (fx.stat === 'damage') u().damageBp += fx.bp;
        else if (fx.stat === 'hp') u().hpBp += fx.bp;
        else if (fx.stat === 'speed') u().speedBp += fx.bp;
        else if (fx.stat === 'attackSpeed') u().attackSpeedBp += fx.bp;
        else u().healBp += fx.bp;
        break;
      case 'unitRange':
        u().range += mlu(fx.lu);
        break;
      case 'damageVs':
        for (const t of fx.tags) u().vsTags |= TAG_BITS[t];
        u().vsBp += fx.bp;
        break;
      case 'mail':
        u().mailBp += fx.ofInfantryDamageBp;
        break;
      case 'resist':
        u().resistMin = mlu(fx.minSourceRange);
        u().resistBp += fx.bp;
        break;
      case 'takenFrom':
        u().takenFrom = clsIndex(fx.from);
        u().takenBp += fx.bp;
        break;
      case 'firstHit':
        if (fx.whileHolding) u().firstHitHoldBp += fx.bp;
        else u().firstHitBp += fx.bp;
        u().firstHitKb += mlu(fx.knockback);
        break;
      case 'aura':
        u().aura = { radius: mlu(fx.radius), stat: fx.stat, bp: fx.bp, behindOnly: fx.behindOnly === true };
        break;
      case 'warHorns':
        u().horns = { chargeSpeedBp: fx.chargeSpeedBp, holdDamageBp: fx.holdDamageBp, flagMaxP: mlu(fx.flagMaxP), near: mlu(fx.nearLu) };
        break;
      case 'turret':
        if (fx.stat === 'range') sd().turretRange += mlu(fx.value);
        else if (fx.stat === 'attackSpeed') sd().turretAttackSpeedBp += fx.value;
        else sd().turretDamageBp += fx.value;
        break;
      case 'modernise':
        sd().moderniseBp = fx.priceBp;
        sd().moderniseTicks = msToTicks(fx.buildMs);
        break;
      case 'income':
        sd().incomePerTick += Math.trunc(fx.milliGoldPerSec / TICKS_PER_SECOND);
        break;
      case 'bounty':
        sd().bountyAddBp += fx.addBp;
        if (fx.ownHalfOnly) sd().forageBp += fx.bonusBp;
        break;
      case 'powerReload':
        sd().powerReloadBp += fx.bp;
        break;
      case 'powerCost':
        sd().powerCostBp += fx.bp;
        break;
      case 'fortScaffold':
        sd().fortScaffoldTicks = msToTicks(fx.ms);
        break;
      // War Council III (queue item 12 prototype)
      case 'damageVs2':
        for (const t of fx.tags) up().vs2Tags |= TAG_BITS[t];
        up().vs2Bp += fx.bp;
        break;
      case 'veteran':
        up().veteranBp += fx.perKillBp;
        up().veteranMax = fx.maxStacks;
        break;
      case 'brace':
        up().brace = true;
        break;
      case 'kbImmune':
        up().kbImmune = true;
        break;
      case 'burn':
        up().burnBp = fx.magnitudeBp;
        up().burnTicks = msToTicks(fx.durationMs);
        break;
      case 'pierce':
        up().pierceRadius = mlu(fx.radius);
        up().pierceBp = fx.bp;
        break;
      case 'vsStructures':
        up().structBp += fx.bp;
        break;
      case 'revive':
        up().reviveRadius = mlu(fx.radius);
        up().reviveHpBp = fx.hpBp;
        break;
      case 'auraRadius':
        up().auraRadiusBp += fx.bp;
        break;
      case 'baseHp':
        sp().baseHpBp += fx.bp;
        break;
      case 'sallyPort':
        sp().spawnForward += mlu(fx.spawnLu);
        sp().holdMin = mlu(fx.holdMinLu);
        break;
      case 'spawnBuffBelow':
        sp().bastionBelowBp = fx.belowBp;
        sp().bastionDamageBp += fx.damageBp;
        break;
      case 'queue':
        sp().queueDelta += fx.delta;
        break;
      case 'unitCost': {
        const i = RARITY_INDEX[fx.rarity] ?? 0;
        const costs = sp().unitCostBp;
        costs[i] = (costs[i] ?? 0) + fx.bp;
        break;
      }
      case 'upkeep':
        sd().incomePerTick += Math.trunc(fx.milliGoldPerSec / TICKS_PER_SECOND);
        break;
      case 'powerControl':
        sp().powerControlBp += fx.bp;
        break;
      case 'powerDamage':
        sp().powerDamageBp += fx.bp;
        break;
      case 'lastStandDrill':
        sp().lastStandThresholdBp = fx.thresholdBp;
        sp().lastStandDamageBp += fx.damageBp;
        break;
    }
  }
  return { idx, id: def.id, track: def.track, cls: def.group ? clsIndex(def.group) : -1, rank: def.rank, pick: def.pick, def, unit, side };
}

/** A research table shaped like `ResearchRules`, or null (content without the War Council). */
function tableOf(content: CompiledContent): ResearchRules | null {
  const r = (content as { research?: unknown }).research as Partial<ResearchRules> | undefined;
  if (!r || !Array.isArray(r.picks) || !r.cost || !Array.isArray(r.timeMs) || !r.classOfRole) return null;
  return r as ResearchRules;
}

const ROLES: readonly ResearchRole[] = [
  'infantry',
  'ranged',
  'heavy',
  'antiArmor',
  'support',
  'skirmisher',
  'siege',
  'artillery',
  'airBomber',
  'airGunship',
  'antiMech',
  'siegeHeavy',
];

/** Fallback class of each role when the content has no War Council table. */
const DEFAULT_CLASS: Readonly<Record<ResearchRole, ResearchClass>> = {
  infantry: 'infantry',
  skirmisher: 'infantry',
  ranged: 'ranged',
  artillery: 'ranged',
  airBomber: 'ranged',
  airGunship: 'ranged',
  heavy: 'heavy',
  siege: 'heavy',
  siegeHeavy: 'heavy',
  antiArmor: 'antiArmor',
  antiMech: 'antiArmor',
  support: 'support',
};

export function researchRules(
  content: CompiledContent,
  unitList: readonly UnitRules[],
  vanguard: Readonly<Record<AgeId, CardId | null>>,
): ResearchSimRules {
  const t = tableOf(content);
  const clsIndex = (c: ResearchClass): number => CLASSES.indexOf(c);
  const classOfRole = {} as Record<Role, number>;
  for (const role of ROLES) classOfRole[role] = clsIndex(t?.classOfRole[role] ?? DEFAULT_CLASS[role]);
  // A16.14.5: no research of any track touches forts or towers.
  classOfRole.fort = -1;
  const infantryDamage: Partial<Record<AgeId, number>> = {};
  for (const age of Object.keys(vanguard).sort() as AgeId[]) {
    const id = vanguard[age];
    const u = id ? unitList.find((x) => x.id === id) : undefined;
    if (u) infantryDamage[age] = (u.attacks[0]?.damage ?? 0) * 100;
  }
  if (!t) {
    return {
      picks: [],
      cost: { troops: [], defences: [], economy: [], command: [] },
      ticks: [],
      cancelRefundBp: 0,
      discountBp: 0,
      baseGapBp: 0,
      unlockAt: {},
      classOfRole,
      infantryDamage,
    };
  }
  const cost = {} as Record<ResearchTrack, number[]>;
  for (const track of TRACKS) cost[track] = (t.cost[track] ?? []).map((c) => c * MILLI);
  return {
    picks: t.picks.map((p, i) => compilePick(p, i, clsIndex)),
    cost,
    ticks: t.timeMs.map((ms) => msToTicks(ms)),
    cancelRefundBp: t.cancelRefundBp,
    discountBp: t.underdog?.discountBp ?? 0,
    baseGapBp: t.underdog?.baseGapBp ?? 0,
    unlockAt: t.unlockAt ?? {},
    classOfRole,
    infantryDamage,
  };
}

/**
 * The window position (0-based) at which each rank unlocks for a window of `length` ages (A18.5.1):
 * the row for that length, else the longest row not longer than it.
 */
export function unlockPositions(r: ResearchSimRules, length: number): readonly number[] {
  let best: readonly number[] = [];
  let bestLen = 0;
  for (const k of Object.keys(r.unlockAt)) {
    const n = Number(k);
    const row = r.unlockAt[k];
    if (!row || !Number.isInteger(n) || n > length || n < bestLen) continue;
    best = row;
    bestLen = n;
  }
  return best;
}

/** Sums a unit's pick effects into one {@link UnitFx}. */
export function addUnitFx(into: UnitFx, fx: UnitFx): void {
  into.damageBp += fx.damageBp;
  into.hpBp += fx.hpBp;
  into.speedBp += fx.speedBp;
  into.attackSpeedBp += fx.attackSpeedBp;
  into.healBp += fx.healBp;
  into.range += fx.range;
  into.vsTags |= fx.vsTags;
  into.vsBp += fx.vsBp;
  into.mailBp += fx.mailBp;
  if (fx.resistBp > 0) {
    into.resistMin = fx.resistMin;
    into.resistBp += fx.resistBp;
  }
  if (fx.takenFrom >= 0) {
    into.takenFrom = fx.takenFrom;
    into.takenBp += fx.takenBp;
  }
  into.firstHitBp += fx.firstHitBp;
  into.firstHitKb += fx.firstHitKb;
  into.firstHitHoldBp += fx.firstHitHoldBp;
  if (fx.aura) into.aura = fx.aura;
  if (fx.horns) into.horns = fx.horns;
  if (fx.path) addUnitPathFx((into.path ??= emptyUnitPathFx()), fx.path);
}

function addUnitPathFx(into: UnitPathFx, fx: UnitPathFx): void {
  into.vs2Tags |= fx.vs2Tags;
  into.vs2Bp += fx.vs2Bp;
  into.veteranBp += fx.veteranBp;
  if (fx.veteranMax > into.veteranMax) into.veteranMax = fx.veteranMax;
  into.brace = into.brace || fx.brace;
  into.kbImmune = into.kbImmune || fx.kbImmune;
  if (fx.burnBp > into.burnBp) into.burnBp = fx.burnBp;
  if (fx.burnTicks > into.burnTicks) into.burnTicks = fx.burnTicks;
  if (fx.pierceBp > 0) {
    into.pierceRadius = fx.pierceRadius;
    into.pierceBp = fx.pierceBp;
  }
  into.structBp += fx.structBp;
  if (fx.reviveHpBp > 0) {
    into.reviveRadius = fx.reviveRadius;
    into.reviveHpBp = fx.reviveHpBp;
  }
  into.auraRadiusBp += fx.auraRadiusBp;
}

function addSidePathFx(into: SidePathFx, fx: SidePathFx): void {
  into.baseHpBp += fx.baseHpBp;
  into.spawnForward += fx.spawnForward;
  if (fx.holdMin > into.holdMin) into.holdMin = fx.holdMin;
  if (fx.bastionBelowBp > into.bastionBelowBp) into.bastionBelowBp = fx.bastionBelowBp;
  into.bastionDamageBp += fx.bastionDamageBp;
  into.queueDelta += fx.queueDelta;
  for (let i = 0; i < 4; i += 1) into.unitCostBp[i] = (into.unitCostBp[i] ?? 0) + (fx.unitCostBp[i] ?? 0);
  into.powerControlBp += fx.powerControlBp;
  into.powerDamageBp += fx.powerDamageBp;
  if (fx.lastStandThresholdBp > into.lastStandThresholdBp) into.lastStandThresholdBp = fx.lastStandThresholdBp;
  into.lastStandDamageBp += fx.lastStandDamageBp;
}

/** Sums side effects. */
export function addSideFx(into: SideFx, fx: SideFx): void {
  into.turretRange += fx.turretRange;
  into.turretAttackSpeedBp += fx.turretAttackSpeedBp;
  into.turretDamageBp += fx.turretDamageBp;
  if (fx.moderniseBp !== BP) into.moderniseBp = fx.moderniseBp;
  if (fx.moderniseTicks > 0) into.moderniseTicks = fx.moderniseTicks;
  into.incomePerTick += fx.incomePerTick;
  into.bountyAddBp += fx.bountyAddBp;
  into.forageBp += fx.forageBp;
  into.powerReloadBp += fx.powerReloadBp;
  into.powerCostBp += fx.powerCostBp;
  if (fx.fortScaffoldTicks > 0 && (into.fortScaffoldTicks === 0 || fx.fortScaffoldTicks < into.fortScaffoldTicks)) into.fortScaffoldTicks = fx.fortScaffoldTicks;
  if (fx.path) addSidePathFx((into.path ??= emptySidePathFx()), fx.path);
}
