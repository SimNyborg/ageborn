/**
 * Test content for SIM-A3's drop-3 kinds (DESIGN A18.17.18): the frozen fixture plus Fuse and Dive rows typed in from
 * their starting values, with no drop-3 overlay. `sticky_bomber` and `dive_bomber` join the fixture's Modern age with
 * their A18.17.18 rows (the Sticky Bomber's 124 swing with its Fuse, the Dive Bomber's 66 → 44 drop with its bomb dive
 * and escort); `star_fighter` joins Future at the merged Future numbers (the live Cosmic row × 33,200 / 44,800: HP 926,
 * lasers 36 → 30 to pay for the strafe). Test data only; the drop's real rows live in the content overlay.
 */
import type { AbilityDef, AgeId, CompiledContent, Loadout, PowerSlot, Side, Sim, SimEvent, UnitDef } from '@/contracts';
import { PPM } from '@/core';
import { raw as fixtureRaw } from '../../../tests/fixtures/content';
import { devSetGold, devSetPower, simCtx } from '../debug';
import { compileForSim } from '../shim';
import type { Ctx } from '../state';
import { baselineLoadout } from './helpers';

export const FUSE = { delayMs: 2000, nowBp: 3000, blastBp: 7000, radius: 40, needsPlanter: true };

export const BOMB_DIVE: AbilityDef = {
  kind: 'dive',
  everyMs: 6000,
  searchLu: 300,
  minTargets: 2,
  telegraphMs: 2000,
  shape: 'bomb',
  halfLu: 50,
  damage: 170,
  dmgType: 'blast',
  maxTargets: 6,
  sideLockoutMs: 2000,
  escortLu: 60,
};

export const STRAFE_DIVE: AbilityDef = {
  kind: 'dive',
  everyMs: 8000,
  searchLu: 200,
  minTargets: 2,
  telegraphMs: 2000,
  shape: 'strafe',
  halfLu: 60,
  damage: 70,
  dmgType: 'laser',
  maxTargets: 4,
  sideLockoutMs: 2000,
};

export const STICKY_BOMBER: UnitDef = {
  id: 'sticky_bomber', kind: 'unit', age: 'modern', rarity: 'rare', role: 'antiArmor', group: 'antiArmor',
  cost: 100, trainMs: 2500, pop: 4, hp: 580, speed: 70, size: 'medium',
  tags: ['light', 'bio', 'melee', 'ground'],
  attacks: [
    {
      damage: 124, intervalMs: 2000, windupPct: 40, range: 16, hitsGround: true, hitsAir: false, dmgType: 'blast', sfx: 'sticky_thunk',
      mods: [{ vs: 'legendary', bp: 20000 }, { vs: 'armored', bp: 30000 }, { vs: 'mech', bp: 30000 }, { vs: 'light', bp: 7500 }], priority: 'armored', fuse: FUSE,
    },
  ],
  abilities: [{ kind: 'brace' }],
  visualId: 'unit.sticky_bomber', sfx: { spawn: 'spawn_pop', die: 'die_bio' },
  nameKey: 'card.sticky_bomber.name', descKey: 'card.sticky_bomber.desc', strongVs: [], weakVs: [],
};

export const DIVE_BOMBER: UnitDef = {
  id: 'dive_bomber', kind: 'unit', age: 'modern', rarity: 'epic', role: 'airBomber', group: 'epic',
  cost: 200, trainMs: 4000, pop: 8, hp: 800, speed: 80, size: 'medium',
  tags: ['air', 'mech'],
  attacks: [
    {
      damage: 44, vsBaseDamage: 80, intervalMs: 2000, windupPct: 50, range: 40, hitsGround: true, hitsAir: false,
      projectile: { speed: 450, visualId: 'proj.bomb' }, dmgType: 'blast', sfx: 'dive_whistle', splashRadius: 40,
    },
  ],
  abilities: [{ kind: 'bomber', dropWindow: 40 }, BOMB_DIVE],
  visualId: 'unit.dive_bomber', sfx: { spawn: 'spawn_heavy', die: 'die_mech' },
  nameKey: 'card.dive_bomber.name', descKey: 'card.dive_bomber.desc', strongVs: [], weakVs: [],
};

export const STAR_FIGHTER: UnitDef = {
  id: 'star_fighter', kind: 'unit', age: 'future', rarity: 'epic', role: 'airGunship', group: 'epic',
  cost: 200, trainMs: 4000, pop: 8, hp: 926, speed: 85, size: 'medium',
  tags: ['air', 'mech'],
  attacks: [
    {
      damage: 30, intervalMs: 500, windupPct: 50, range: 170, hitsGround: true, hitsAir: true,
      projectile: { speed: 2000, visualId: 'proj.twin_laser' }, dmgType: 'laser', sfx: 'shot_twin_laser',
    },
  ],
  abilities: [STRAFE_DIVE],
  visualId: 'unit.star_fighter', sfx: { spawn: 'spawn_heavy', die: 'die_mech' },
  nameKey: 'card.star_fighter.name', descKey: 'card.star_fighter.desc', strongVs: [], weakVs: [],
};

/** The rows' price in Stone with `inStone` (a Stone troop's), so a scripted player can afford them there. */
const STONE_COST = 40;

export interface Sig3aOpts {
  /** Per card id, a function from the row to the test row (the drop-3 rows included). */
  units?: Readonly<Record<string, (u: UnitDef) => UnitDef>>;
  /** Leave the Fuse and Dive rows out (the fixture as it is, for hash-identity checks). */
  without?: boolean;
  /** Put the three rows in the Stone age instead (same numbers, a Stone price), for scripted wars. */
  inStone?: boolean;
}

/** The frozen fixture with the drop-3 Fuse and Dive rows in their ages, compiled by the sim's shim. */
export function sig3aFixture(o: Sig3aOpts = {}): CompiledContent {
  const patch = o.units ?? {};
  const rows = [STICKY_BOMBER, DIVE_BOMBER, STAR_FIGHTER];
  const extra: Partial<Record<AgeId, UnitDef[]>> = o.without
    ? {}
    : o.inStone
      ? { stone: rows.map((u) => ({ ...u, age: 'stone' as const, cost: STONE_COST })) }
      : { modern: [STICKY_BOMBER, DIVE_BOMBER], future: [STAR_FIGHTER] };
  const ages = fixtureRaw.ages.map((a) => ({
    ...a,
    units: [...a.units, ...(extra[a.age] ?? [])].map((u) => {
      const f = patch[u.id];
      return f ? f(structuredClone(u)) : u;
    }),
  }));
  return compileForSim({ ...fixtureRaw, ages });
}

/**
 * A plan that fields the drop-3 rows in slots 6 and 7 of the War Plan: Modern (the Sticky and Dive Bombers) and
 * Future (the Star Fighter); or, with `inStone` content, all three in Stone slots 2 to 4 (the scripted players weigh the
 * first five slots only).
 */
export function sig3aLoadouts(c: CompiledContent, at: 'modern' | 'stone' = 'modern'): Partial<Record<AgeId, Loadout>> {
  if (at === 'stone') {
    const stone = baselineLoadout(c, 'stone');
    // the scripted players weigh the first five slots only
    return { stone: { ...stone, units: [stone.units[0] ?? null, 'sticky_bomber', 'dive_bomber', 'star_fighter', stone.units[4] ?? null, null, null] } };
  }
  const modern = baselineLoadout(c, 'modern');
  const future = baselineLoadout(c, 'future');
  return {
    modern: { ...modern, units: [...modern.units.slice(0, 5), 'sticky_bomber', 'dive_bomber'] },
    future: { ...future, units: [...future.units.slice(0, 5), 'star_fighter', null] },
  };
}

/** The sim's context (tests only). */
export function ctxOf(sim: Sim): Ctx {
  return simCtx(sim);
}

/**
 * Casts `side`'s power in `slot` as a command on the next tick (it starts in that tick's step 1, as in play), charged
 * and paid for; returns that tick's events. `p` is the aim in the caster's frame.
 */
export function castOnNextTick(sim: Sim, side: Side, slot: PowerSlot, p?: number): readonly SimEvent[] {
  devSetGold(sim, side, 1000);
  devSetPower(sim, side, PPM, slot);
  const tick = sim.state.tick + 1;
  return sim.step([{ t: 'power', side, slot, ...(p === undefined ? {} : { p }), tick, seq: 1 }]);
}
