/**
 * The turret path in sim units (queue item 12 prototype; `docs/design-history/item12-upgrade-paths.md` addendum
 * A.4): prices in milli-gold, the refit in ticks, branch tags as bits and Tar Shot as a status. Compiled once per
 * content by `rules.ts`; null for content without `turretPaths` (the live game), so no turret ever ranks there.
 */
import type { CompiledContent, Tag, TurretPathRules } from '@/contracts';
import { MILLI, msToTicks } from '@/core';
import type { StatusRules } from './rules';

export interface TurretBranchSim {
  /** Heavy Shot: a type mod against these tag bits (0 = none), appended after the attack's own mods. */
  vsTags: number;
  vsModBp: number;
  /** Tar Shot: the snare every hit applies, and the share of its duration a Legendary keeps. */
  snare: StatusRules | null;
  legendaryBp: number;
}

export interface TurretPathSim {
  /** Milli-gold per rank, index 0 = rank I. */
  cost: readonly number[];
  refitTicks: number;
  damageBp: number;
  attackSpeedBp: number;
  branches: readonly [TurretBranchSim, TurretBranchSim];
  sellRefundBp: number;
}

export function turretPathRules(content: CompiledContent, tagMask: (tags: readonly Tag[]) => number): TurretPathSim | null {
  const p = (content as { turretPaths?: TurretPathRules }).turretPaths;
  if (!p || !Array.isArray(p.cost) || !Array.isArray(p.branches) || p.branches.length !== 2) return null;
  const branch = (b: TurretPathRules['branches'][number]): TurretBranchSim => ({
    vsTags: b.vsTags ? tagMask(b.vsTags) : 0,
    vsModBp: b.vsModBp ?? 0,
    snare: b.snare ? { kind: 'snare', magnitudeBp: b.snare.bp, ticks: msToTicks(b.snare.durationMs), amount: 0, frozen: false } : null,
    legendaryBp: b.snare ? b.snare.legendaryBp : 0,
  });
  return {
    cost: p.cost.map((c) => c * MILLI),
    refitTicks: msToTicks(p.refitMs),
    damageBp: p.damageBp,
    attackSpeedBp: p.attackSpeedBp,
    branches: [branch(p.branches[0]), branch(p.branches[1])],
    sellRefundBp: p.sellRefundBp,
  };
}

/**
 * What a shot or swing carries from the turret path or War Council III (queue item 12 prototype). Set on an impact or
 * projectile only when one of its fields is in use, so content without the overlay never creates one.
 */
export interface ShotPath {
  /** Tank Killers: the second tag bonus (bits, bp; inside the cap). */
  vs2Tags: number;
  vs2Bp: number;
  /** Heavy Shot: a type mod against these bits, used when the attack's own mods name none of the target's tags. */
  typeTags: number;
  typeBp: number;
  /** Tar Shot: the snare each hit applies, and a Legendary's share of its duration. */
  snare: StatusRules | null;
  snareLegendaryBp: number;
  /** Fire Arrows: the burn each hit sets (magnitude of the hit per second, ticks). */
  burn: StatusRules | null;
  /** Pierce: the follow-on hit behind the target (mlu, bp of the hit). */
  pierceRadius: number;
  pierceBp: number;
  /** Breaker: damage to bases and forts +bp. */
  structBp: number;
}
