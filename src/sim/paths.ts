/**
 * Turret paths and War Council III at run time (queue item 12 prototype; `docs/design-history/item12-upgrade-paths.md`
 * addendum A.3-A.4). Every function here is inert for content without the `upgradePaths` overlay: no turret path
 * table means no `turretRank` command is accepted, and no War Council III pick means no `path` effect on any unit or
 * side, so every hook below returns its input unchanged and creates no state.
 *
 * - **Turret ranks** (`turretRank`): rank I Reinforced (damage), rank II Drilled Crew (fire rate), rank III Heavy Shot
 *   (a type mod against armored and mech) or Tar Shot (a snare on hit). Paid at once, the underdog discount as for
 *   research, ranks open on the Council's window table, then a refit with no firing. Modernise keeps the path; Sell
 *   refunds a share of the ranks too. Never range, never bases, never field towers or the boss's fixed turret.
 * - **War Council III** effects that are not plain stats: Veterans, Phalanx, Juggernaut, Fire Arrows, Pierce, Breaker,
 *   Miracle, Banners, the base HP picks, Sally Port, Bastion, Guildhall, Levy, Standing Orders, Master Gunners and Last
 *   Stand Drill.
 */
import type { Command, ObservedTurret, Side } from '@/contracts';
import { BP, MILLI } from '@/core';
import { emit } from './events';
import { centreDist } from './geometry';
import type { ShotPath } from './pathRules';
import { isUnderdog } from './research';
import { RARITY_INDEX, type UnitFx } from './researchRules';
import type { AttackRules, StatusRules, UnitRules } from './rules';
import { baseHpBp, other, type Ctx, type Impact, type SideRt, type TurretRt, type UnitRt } from './state';

type RankCmd = Extract<Command, { t: 'turretRank' }>;

// ---------------------------------------------------------------------------------------------------------------
// Turret ranks
// ---------------------------------------------------------------------------------------------------------------

/** Is turret rank `rank` (1-3) open for the side: the Council's rank `rank` has opened in this window (A18.5.1)? */
export function turretRankOpen(ctx: Ctx, side: Side, rank: number): boolean {
  const at = ctx.rankUnlock[rank - 1];
  return at !== undefined && ctx.s.sides[side].ageIndex >= at;
}

/** The price of turret rank `rank` for the side now, milli-gold (−20% while behind, rounded down), or 0 for none. */
export function turretRankPrice(ctx: Ctx, side: Side, rank: number): number {
  const p = ctx.rules.turretPaths;
  const base = p?.cost[rank - 1] ?? 0;
  if (base <= 0 || !isUnderdog(ctx, side) || ctx.rules.research.discountBp <= 0) return base;
  return Math.trunc((base * (BP - ctx.rules.research.discountBp)) / BP);
}

/** The turret's rank (0 when unranked). */
export function turretRank(t: TurretRt): number {
  return t.path ? t.path.rank : 0;
}

/** Is the turret refitting after a rank (it fires no shot before `refitUntil`)? */
export function isRefitting(ctx: Ctx, t: TurretRt): boolean {
  return t.path !== undefined && ctx.tick < t.path.refitUntil;
}

/** Why the side cannot rank the turret on `mount` now (ignoring gold), or null. */
export function turretRankBlock(ctx: Ctx, side: Side, mount: number, branch: number | undefined): string | null {
  const p = ctx.rules.turretPaths;
  const s = ctx.s.sides[side];
  const t = s.turrets[mount];
  if (!p || !t) return 'noTurret';
  if (s.markMount >= 0 && s.markMount === mount && s.markHp !== 0) return 'mountLocked';
  if (t.state !== 'active' || isRefitting(ctx, t)) return 'turretBusy';
  const next = turretRank(t) + 1;
  if (next > p.cost.length) return 'rankMax';
  if (!turretRankOpen(ctx, side, next)) return 'rankLocked';
  if (next === 3 && branch !== 0 && branch !== 1) return 'branchNeeded';
  return null;
}

/** The `turretRank` command. */
export function rankTurret(ctx: Ctx, side: Side, c: RankCmd): string | null {
  if (!Number.isInteger(c.mount) || c.mount < 0 || c.mount >= ctx.econ.mountCount) return 'badCommand';
  if (c.branch !== undefined && c.branch !== 0 && c.branch !== 1) return 'badCommand';
  const block = turretRankBlock(ctx, side, c.mount, c.branch);
  if (block) return block;
  const s = ctx.s.sides[side];
  const t = s.turrets[c.mount] as TurretRt;
  const p = ctx.rules.turretPaths;
  if (!p) return 'noTurret';
  const rank = turretRank(t) + 1;
  const price = turretRankPrice(ctx, side, rank);
  if (s.gold < price) return 'noGold';
  s.gold -= price;
  const branch = rank === 3 ? (c.branch as 0 | 1) : -1;
  const path = t.path ?? { rank: 0, branch: -1, rankPaid: 0, refitUntil: 0 };
  path.rank = rank;
  path.branch = branch;
  path.rankPaid += price;
  path.refitUntil = ctx.tick + p.refitTicks;
  t.path = path;
  emit(ctx, { e: 'turretRanked', side, mount: c.mount, rank, branch, cost: price });
  return null;
}

/** The turret path's damage and fire-rate bonus, bp (before the caps; 0 for an unranked turret). */
export function turretPathBuffs(ctx: Ctx, t: TurretRt): { damageBp: number; attackSpeedBp: number } {
  const p = ctx.rules.turretPaths;
  const rank = turretRank(t);
  if (!p || rank <= 0) return { damageBp: 0, attackSpeedBp: 0 };
  return { damageBp: p.damageBp, attackSpeedBp: rank >= 2 ? p.attackSpeedBp : 0 };
}

/** What a ranked turret's shot carries (its rank III branch), or undefined. */
export function turretShotPath(ctx: Ctx, t: TurretRt): ShotPath | undefined {
  const p = ctx.rules.turretPaths;
  if (!p || !t.path || t.path.rank < 3 || t.path.branch < 0) return undefined;
  const b = p.branches[t.path.branch];
  if (!b) return undefined;
  const sp = emptyShot();
  sp.typeTags = b.vsTags;
  sp.typeBp = b.vsModBp;
  sp.snare = b.snare;
  sp.snareLegendaryBp = b.legendaryBp;
  return sp;
}

/** Sell: the share of the ranks' price refunded with the turret, milli-gold (0 for an unranked turret). */
export function turretRankRefund(ctx: Ctx, t: TurretRt): number {
  const p = ctx.rules.turretPaths;
  if (!p || !t.path) return 0;
  return Math.trunc((t.path.rankPaid * p.sellRefundBp) / BP);
}

/** The observation of a turret: rank and branch only on a ranked one (public, as the turret itself). */
export function observedTurret(ctx: Ctx, t: TurretRt): ObservedTurret {
  if (!t.path) return { card: t.card, age: t.age };
  const o: ObservedTurret = { card: t.card, age: t.age, rank: t.path.rank, branch: t.path.branch };
  if (isRefitting(ctx, t)) o.refitting = true;
  return o;
}

// ---------------------------------------------------------------------------------------------------------------
// Shots and hits
// ---------------------------------------------------------------------------------------------------------------

function emptyShot(): ShotPath {
  return { vs2Tags: 0, vs2Bp: 0, typeTags: 0, typeBp: 0, snare: null, snareLegendaryBp: 0, burn: null, pierceRadius: 0, pierceBp: 0, structBp: 0 };
}

/** What a unit's attack carries from its War Council III picks, or undefined (no such pick). */
export function unitShotPath(u: UnitRt, a: AttackRules): ShotPath | undefined {
  const f = u.fx?.path;
  if (!f) return undefined;
  const ranged = !a.melee;
  const burn = ranged && f.burnBp > 0 && f.burnTicks > 0;
  const pierce = ranged && f.pierceBp > 0;
  if (f.vs2Bp <= 0 && !burn && !pierce && f.structBp <= 0) return undefined;
  const sp = emptyShot();
  sp.vs2Tags = f.vs2Tags;
  sp.vs2Bp = f.vs2Bp;
  if (burn) sp.burn = { kind: 'burn', magnitudeBp: f.burnBp, ticks: f.burnTicks, amount: 0, frozen: false };
  if (pierce) {
    sp.pierceRadius = f.pierceRadius;
    sp.pierceBp = f.pierceBp;
  }
  sp.structBp = f.structBp;
  return sp;
}

/** Heavy Shot (pipeline step 2): the branch's type mod when the attack's own mods named none of the target's tags. */
export function pathTypeModBp(imp: Impact, tr: UnitRules, modBp: number): number {
  const sp = imp.path;
  if (!sp || sp.typeBp <= 0 || modBp !== BP || (tr.tags & sp.typeTags) === 0) return modBp;
  return sp.typeBp;
}

/** Tank Killers (pipeline step 5): the second tag bonus joins the buff inside the cap. */
export function pathVsBuff(imp: Impact, tr: UnitRules): number {
  const sp = imp.path;
  return sp && sp.vs2Bp > 0 && (tr.tags & sp.vs2Tags) !== 0 ? sp.vs2Bp : 0;
}

/** Breaker: a hit on a base or a fort × (1 + bp), a structure type mod. */
export function pathStructure(imp: Impact | null, v: number): number {
  const bp = imp?.path?.structBp ?? 0;
  return bp > 0 ? Math.trunc((v * (BP + bp)) / BP) : v;
}

/** Tar Shot's snare for a target (Legendaries keep their share of the duration), or null. */
export function tarSnareFor(imp: Impact, tr: UnitRules): StatusRules | null {
  const sp = imp.path;
  if (!sp?.snare) return null;
  if (!tr.legendary) return sp.snare;
  const ticks = Math.trunc((sp.snare.ticks * sp.snareLegendaryBp) / BP);
  return ticks > 0 ? { ...sp.snare, ticks } : null;
}

/**
 * Pierce: the nearest hittable enemy ground troop behind `t` (away from the shooter, centre to centre within the
 * radius), or null. `hittable` is the impact resolver's own target filter.
 */
export function pierceTarget(ctx: Ctx, imp: Impact, t: UnitRt, hittable: (e: UnitRt) => boolean): UnitRt | null {
  const sp = imp.path;
  if (!sp || sp.pierceBp <= 0) return null;
  const away = t.x > imp.srcX ? 1 : t.x < imp.srcX ? -1 : imp.side === 0 ? 1 : -1;
  let best: UnitRt | null = null;
  let bd = 0;
  for (const e of ctx.s.units) {
    if (e === t || e.fort || e.air || !hittable(e)) continue;
    if (away > 0 ? e.x < t.x : e.x > t.x) continue;
    const d = centreDist(t.x, e.x);
    if (d > sp.pierceRadius) continue;
    if (!best || d < bd || (d === bd && e.id < best.id)) {
      best = e;
      bd = d;
    }
  }
  return best;
}

/** The impact of Pierce's follow-on hit: `bp` of the hit, no knockback, no further pierce. */
export function pierceImpact(imp: Impact, e: UnitRt): Impact {
  const sp = imp.path as ShotPath;
  const second: Impact = { ...imp, dmg: Math.trunc((imp.dmg * sp.pierceBp) / BP), targetId: e.id, x: e.x, bonusKb: 0, bonusBp: BP, shove: false, shoveKb: 0, wedgeBp: 0 };
  second.path = { ...sp, pierceBp: 0, pierceRadius: 0 };
  return second;
}

// ---------------------------------------------------------------------------------------------------------------
// Units: Veterans, Phalanx, Juggernaut, Miracle, Banners, Bastion
// ---------------------------------------------------------------------------------------------------------------

/** Veterans: the damage of the unit's kills so far, bp (inside the cap; 0 without the pick). */
export function veteranBp(u: UnitRt): number {
  const f = u.fx?.path;
  if (!f || f.veteranBp <= 0 || u.kills === undefined) return 0;
  return (u.kills < f.veteranMax ? u.kills : f.veteranMax) * f.veteranBp;
}

/** Phalanx: the unit braces from research. */
export function pathBraced(u: UnitRt): boolean {
  return u.fx?.path?.brace === true;
}

/** The knockback resist of a unit, bp: Phalanx braces and Juggernaut is immune (both full resist). */
export function pathKbResist(u: UnitRt, resist: number): number {
  const f = u.fx?.path;
  if (!f) return resist;
  return f.kbImmune || f.brace ? BP : resist;
}

/** Juggernaut: knockback never moves the unit, a drag neither. */
export function pathKbImmune(u: UnitRt): boolean {
  return u.fx?.path?.kbImmune === true;
}

/**
 * The spawn-time touches of War Council III on a unit's effects (`research.unitFxAtSpawn`): Banners widens the
 * research aura, Bastion adds its damage while the base is low. Returns the effects to keep (possibly new).
 */
export function pathSpawnFx(ctx: Ctx, side: Side, fx: UnitFx | null, make: () => UnitFx): UnitFx | null {
  let out = fx;
  const f = out?.path;
  if (out && f && f.auraRadiusBp > 0 && out.aura) out.aura = { ...out.aura, radius: Math.trunc((out.aura.radius * (BP + f.auraRadiusBp)) / BP) };
  const sp = ctx.s.sides[side].fx.path;
  if (sp && sp.bastionDamageBp > 0 && baseHpBp(ctx.s.sides[side]) <= sp.bastionBelowBp) {
    out ??= make();
    out.damageBp += sp.bastionDamageBp;
  }
  return out;
}

/** Does a new unit keep a kill count (Veterans)? */
export function countsKills(fx: UnitFx | null): boolean {
  return (fx?.path?.veteranBp ?? 0) > 0;
}

/**
 * Miracle (B3 step 14, before a death is processed): once per age per side, the first own non-summoned troop to fall
 * within the radius of a living own carrier stands up at the carrier's HP share, its statuses cleared and its
 * Veterans stacks reset. Returns true when `u` was revived (its death does not happen: no bounty, no XP, no event).
 */
export function tryMiracle(ctx: Ctx, u: UnitRt): boolean {
  if (u.fort || u.summoned) return false;
  const s = ctx.s.sides[u.side];
  if (s.miracleAge === s.ageIndex) return false;
  let carrier: UnitRt | null = null;
  for (const e of ctx.s.units) {
    const f = e.fx?.path;
    if (e === u || e.side !== u.side || e.hp <= 0 || e.mode === 'dying' || !f || f.reviveHpBp <= 0) continue;
    if (centreDist(e.x, u.x) > f.reviveRadius) continue;
    if (!carrier || e.id < carrier.id) carrier = e;
  }
  const f = carrier?.fx?.path;
  if (!carrier || !f) return false;
  s.miracleAge = s.ageIndex;
  const hp = Math.trunc((u.maxHp * f.reviveHpBp) / BP);
  u.hp = hp > 0 ? hp : 1;
  u.statuses.length = 0;
  u.shield = 0;
  delete u.burnBy;
  if (u.kills !== undefined) u.kills = 0;
  emit(ctx, { e: 'revived', id: u.id, hp: u.hp });
  return true;
}

// ---------------------------------------------------------------------------------------------------------------
// Sides: base HP, Sally Port, Guildhall, Levy, powers, Last Stand
// ---------------------------------------------------------------------------------------------------------------

/** Thick and Keep Walls: the base max HP with the side's research (`max` without it). */
export function pathBaseMax(s: SideRt, max: number): number {
  const bp = s.fx.path?.baseHpBp ?? 0;
  return bp > 0 ? Math.trunc((max * (BP + bp)) / BP) : max;
}

/**
 * A pick completed (after `refreshSideFx`): a wall pick raises max and current base HP by the same amount, Sally Port
 * moves a Hold flag that now sits behind its near end. `rawMax` is the base max HP without research.
 */
export function pathPickDone(ctx: Ctx, side: Side, rawMax: number): void {
  const s = ctx.s.sides[side];
  const sp = s.fx.path;
  if (!sp) return;
  const max = pathBaseMax(s, rawMax);
  if (max > s.baseMaxHp && s.baseHp > 0) {
    s.baseHp += max - s.baseMaxHp;
    s.baseMaxHp = max;
  }
  if (sp.holdMin > 0 && s.holdP < sp.holdMin) s.holdP = sp.holdMin;
}

/** Sally Port: how much further forward trained units spawn, mlu. */
export function spawnForward(s: SideRt): number {
  return s.fx.path?.spawnForward ?? 0;
}

/** The Hold flag's near end for the side, mlu (Sally Port raises it). */
export function holdMinFor(s: SideRt, holdMin: number): number {
  const m = s.fx.path?.holdMin ?? 0;
  return m > holdMin ? m : holdMin;
}

/** Guildhall: the side's training queue size. */
export function queueMaxFor(s: SideRt, queueMax: number): number {
  const n = queueMax + (s.fx.path?.queueDelta ?? 0);
  return n < 1 ? 1 : n;
}

/** Levy: a unit's price for the side, milli-gold (`cost` without research). */
export function trainPrice(s: SideRt, r: UnitRules, cost: number): number {
  const sp = s.fx.path;
  if (!sp) return cost;
  const bp = sp.unitCostBp[RARITY_INDEX[r.def.rarity] ?? 0] ?? 0;
  return bp > 0 ? Math.trunc((cost * (BP - bp)) / BP) : cost;
}

/** Standing Orders: a control status's ticks from the caster's powers. */
export function powerControlTicks(ctx: Ctx, target: UnitRt, ticks: number): number {
  const bp = ctx.s.sides[other(target.side)].fx.path?.powerControlBp ?? 0;
  return bp > 0 ? Math.trunc((ticks * (BP + bp)) / BP) : ticks;
}

/** Master Gunners: a power impact's damage, or a power's shield or heal pool, for the caster, centi. */
export function powerDamageFor(ctx: Ctx, side: Side, dmg: number): number {
  const bp = ctx.s.sides[side].fx.path?.powerDamageBp ?? 0;
  return bp > 0 ? Math.trunc((dmg * (BP + bp)) / BP) : dmg;
}

/** Last Stand Drill: the base HP at which Last Stand arms, bp. */
export function lastStandThresholdFor(s: SideRt, thresholdBp: number): number {
  const t = s.fx.path?.lastStandThresholdBp ?? 0;
  return t > thresholdBp ? t : thresholdBp;
}

/** Last Stand Drill: Last Stand's damage, centi. */
export function lastStandDamageFor(s: SideRt, dmg: number): number {
  const bp = s.fx.path?.lastStandDamageBp ?? 0;
  return bp > 0 ? Math.trunc((dmg * (BP + bp)) / BP) : dmg;
}

/** Milli-gold, whole gold: for messages. */
export function wholeGold(milli: number): number {
  return Math.trunc(milli / MILLI);
}

/** Does any carrier of Miracle stand on the side's lane (a cheap gate before `tryMiracle`)? */
export function miracleOn(ctx: Ctx, side: Side): boolean {
  const s = ctx.s.sides[side];
  if (s.miracleAge === s.ageIndex) return false;
  for (const e of ctx.s.units) if (e.side === side && e.fx?.path && e.fx.path.reviveHpBp > 0) return true;
  return false;
}
