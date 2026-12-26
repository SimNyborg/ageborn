/**
 * One power scale for the merged Future Age (queue item 15, `docs/design-history/item15-merge-future-cosmic.md` 3.4).
 *
 * An age's P is baked into every stat its cards have, and prices are flat across ages (DESIGN A2.2, A5.1). A Cosmic
 * card that joined the Future unchanged would be 35% stronger than its Future neighbour at the same cost, so every
 * number P scales moves from the Cosmic power scale to the Future's: new = round(old × 33,200 / 44,800), one integer
 * step in the raw table, like the level multiplier (half up; never below 1 for a number that was at least 1).
 *
 * What scales: HP, damage (with `vsBaseDamage`), heals, shields and shield regen, rider attacks, death blasts, called
 * strikes and dives, Hardened's flat block, status pools (`amount`), trap damage and power damage. What does not: cost,
 * train time, pop, speed, range, intervals, durations, radii, counts and bp values (A5.1). Summons and paradrops are
 * their own rows (the Swarmling scales as a Cosmic row; Drop Pods drop the Deckhand, already rescaled).
 *
 * Pure data functions: every function returns a fresh copy and never mutates its input.
 */
import type { AbilityDef, AttackDef, PowerDef, PowerEffect, StatusApply, TurretDef, UnitDef } from '@/contracts/content';
import type { FortSpec } from '@/core/forts';
import { cloneData } from '../../util';

/** The Future's P in bp (A17.8), the numerator of the rescale. */
export const MERGE15_P_TO = 33200;
/** The Cosmic Age's P in bp, the denominator. */
export const MERGE15_P_FROM = 44800;

/** One number moved from the Cosmic scale to the Future's (half up; a positive number stays at least 1). */
export function rescale(n: number): number {
  if (n === 0) return 0;
  const sign = n < 0 ? -1 : 1;
  const a = Math.abs(n);
  const v = Math.floor((a * MERGE15_P_TO * 2 + MERGE15_P_FROM) / (MERGE15_P_FROM * 2));
  return sign * Math.max(1, v);
}

function statuses(list: readonly StatusApply[] | undefined): StatusApply[] | undefined {
  return list?.map((s) => (s.amount === undefined ? { ...s } : { ...s, amount: rescale(s.amount) }));
}

/** An attack on the Future's scale: its damage, base damage and the pools of the statuses it applies. */
export function rescaleAttack(a: AttackDef): AttackDef {
  const out: AttackDef = { ...cloneData(a), damage: rescale(a.damage) };
  if (a.vsBaseDamage !== undefined) out.vsBaseDamage = rescale(a.vsBaseDamage);
  const onHit = statuses(a.onHit);
  if (onHit) out.onHit = onHit;
  return out;
}

/** An ability on the Future's scale (only the numbers P scales; see the module doc). */
export function rescaleAbility(ab: AbilityDef): AbilityDef {
  const a = cloneData(ab);
  switch (a.kind) {
    case 'heal':
      return { ...a, hpPerSec: rescale(a.hpPerSec) };
    case 'riders':
      return { ...a, attack: rescaleAttack(a.attack) };
    case 'onDeathExplode':
      return { ...a, damage: rescale(a.damage) };
    case 'periodicShieldAura': {
      const st = statuses(a.statuses);
      return { ...a, shield: rescale(a.shield), ...(st ? { statuses: st } : {}) };
    }
    case 'callStrike':
      return { ...a, damage: rescale(a.damage) };
    case 'innateShield':
      return { ...a, amount: rescale(a.amount), regenPerSec: rescale(a.regenPerSec) };
    case 'hardened':
      return { ...a, perHit: rescale(a.perHit) };
    case 'dive':
      return { ...a, damage: rescale(a.damage) };
    case 'aura':
      return { ...a, status: statuses([a.status])?.[0] ?? a.status };
    case 'timeStop': {
      const st = statuses(a.statuses);
      return st ? { ...a, statuses: st } : a;
    }
    default:
      return a;
  }
}

/** A unit row of the Cosmic table as a Future row: `age` is the Future's and every number P scales is rescaled. */
export function rescaleUnit(u: UnitDef): UnitDef {
  return {
    ...cloneData(u),
    age: 'future',
    hp: rescale(u.hp),
    attacks: u.attacks.map(rescaleAttack),
    abilities: u.abilities.map(rescaleAbility),
  };
}

/** A Cosmic turret as a Future turret. */
export function rescaleTurret(t: TurretDef): TurretDef {
  return { ...cloneData(t), age: 'future', attack: rescaleAttack(t.attack) };
}

function rescaleEffect(e: PowerEffect): PowerEffect {
  const x = cloneData(e);
  switch (x.kind) {
    case 'barrage':
    case 'sweep':
    case 'stampede':
    case 'strike':
      return { ...x, damage: rescale(x.damage) };
    case 'field': {
      const st = statuses(x.statuses);
      return { ...x, ...(x.damagePerPulse !== undefined ? { damagePerPulse: rescale(x.damagePerPulse) } : {}), ...(st ? { statuses: st } : {}) };
    }
    case 'buffAll':
      return { ...x, statuses: statuses(x.statuses) ?? [] };
    default:
      return x;
  }
}

/** A Cosmic power as a Future power: its damage and pools rescaled; cost, reload, zones and durations kept. */
export function rescalePower(p: PowerDef): PowerDef {
  return { ...cloneData(p), age: 'future', effect: rescaleEffect(p.effect) };
}

/**
 * A Cosmic fort as a Future fort. Walls, towers and camps take their HP and attack from the age's baselines when the
 * content compiles (`core/forts.ts`), so they land on the Future's numbers by themselves; a trap's damage and status
 * pools are stated in the row and are rescaled here.
 */
export function rescaleFort(f: FortSpec): FortSpec {
  const out: FortSpec = { ...cloneData(f), age: 'future' };
  if (f.trap) out.trap = { ...cloneData(f.trap), damage: rescale(f.trap.damage), statuses: statuses(f.trap.statuses) ?? [] };
  return out;
}
