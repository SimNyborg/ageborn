/**
 * Lady Angler, the Samurai region's boss (`docs/design-history/item15-samurai-age.md` 7.1; owner decision 2026-12-25):
 * an AI General of the age's build only. Her id is `PendingGeneralId` until the age's switch-on commit folds it into
 * `GeneralId` (4.9), so this file holds the one cast, as `content/ages.ts` does for the age.
 *
 * Her personality, `ambush`, is content's; the AI plays it with the Balanced rules until her own rules land (the lure,
 * the ambush and the counter-timed evolve, phase 3d). She stays off the Ladder pool until she is tuned (9.4 cut 3), so
 * she plays her region's boss level, Quick Battle and Skirmish.
 */
import type { CardId, PendingGeneralId } from '@/contracts/ids';
import type { Loadout } from '@/contracts/sim';
import type { GeneralDef, GeneralId } from '../../types';
import type { RawContent } from '../types';
import { SHOGUN } from './table';

/** Lady Angler's id: the one cast of the pending General (folds into `GeneralId` at the switch-on). */
export const ANGLER = ('angler' satisfies PendingGeneralId) as unknown as GeneralId;

interface PlanRow {
  units: readonly CardId[];
  turrets: readonly [CardId, CardId];
  /** The named power(s); the age's starter fills a slot none of them takes. */
  powers: readonly CardId[];
}

/**
 * Her War Plan for all eight ages (7.1's table, 7.3's Samurai row). One rule makes them: chaff or a squad in front, both
 * Anti-heavies, a slow (or the age's snare or pull power), the control power at Home and the drop power where the age
 * has one, no Legendaries. The Future row is the merged Future's (she exists only in builds with the merge).
 */
export const ANGLER_PLANS: Readonly<Record<string, PlanRow>> = {
  stone: { units: ['hunting_wolves', 'bonker', 'pebbler', 'spear_hunter', 'boulder_hurler', 'bolas_thrower', 'herbalist'], turrets: ['rock_tosser', 'log_roller'], powers: ['sticky_tar'] },
  bronze: { units: ['rhodian_slingers', 'hoplite', 'javelineer', 'phalangite', 'belly_bowman', 'tragic_chorus', 'shield_bearer'], turrets: ['archer_tower', 'net_caster'], powers: ['charybdis'] },
  medieval: { units: ['squire_pair', 'longbowman', 'greatsword_knight', 'pikeman', 'warhammer_sergeant', 'crossbowman', 'footman'], turrets: ['grapple_crane', 'crossbow_nest'], powers: ['caltrops'] },
  [SHOGUN]: { units: ['pike_pair', 'foot_samurai', 'whistle_archer', 'teppo_gunner', 'naginata_sweeper', 'rice_steward', 'taketaba_bearer'], turrets: ['arrow_slit', 'long_gallery'], powers: ['flooded_paddies', 'tall_grass'] },
  gunpowder: { units: ['voltigeurs', 'corsair', 'dragoon', 'grenadier', 'wall_gunner', 'bagpiper', 'fusilier'], turrets: ['swivel_gun', 'carronade'], powers: ['boarding_nets'] },
  industrial: { units: ['coal_miners', 'riveter', 'carbineer', 'harpoon_gunner', 'steam_driller', 'iron_mantlet', 'flare_spotter'], turrets: ['gatling_gun', 'mortar_pit'], powers: ['barbed_wire'] },
  modern: { units: ['smg_squad', 'trench_raider', 'rifleman', 'bazooka_trooper', 'sticky_bomber', 'sandbag_carrier', 'combat_medic'], turrets: ['mg_nest', 'anti_tank_gun'], powers: ['concussion_shells', 'paratroopers'] },
  future: { units: ['android_pair', 'photon_knight', 'pulse_trooper', 'rail_gunner', 'plasma_lancer', 'void_whisperer', 'barrier_trooper'], turrets: ['pulse_laser', 'cryo_pod'], powers: ['nano_mesh', 'warp_strike'] },
};

/** A plan row as a loadout: each named power in its slot, the age's starter in a slot left empty. */
function loadout(r: RawContent, age: string, row: PlanRow): Loadout {
  const slotOf = (id: CardId) => r.powers.find((p) => p.id === id)?.slot;
  const pick = (slot: 'home' | 'field'): CardId | null =>
    row.powers.find((id) => slotOf(id) === slot) ?? r.powers.find((p) => p.age === age && p.slot === slot && p.source === 'starter')?.id ?? null;
  return { units: [...row.units], turrets: [...row.turrets], powers: { home: pick('home'), field: pick('field') } };
}

/**
 * Her `GeneralDef` (7.1): tiers V-VIII, the weights of the profile, no hidden bonus (D7), off the Ladder pool. `r` is the
 * raw table with the age (for each age's starter power).
 */
export function anglerGeneral(r: RawContent): GeneralDef {
  const warPlan: GeneralDef['warPlan'] = {};
  for (const t of r.ages) {
    const row = ANGLER_PLANS[t.age];
    if (!row) throw new Error(`shogun: Lady Angler has no plan for ${t.age}`);
    warPlan[t.age] = loadout(r, t.age, row);
  }
  return {
    id: ANGLER,
    personality: 'ambush',
    tiers: [5, 8],
    weights: { aggr: 40, turret: 60, economy: 50, greed: 50, patience: 90, legendary: 40, hold: 85 },
    scripted: false,
    mirror: false,
    warPlan,
    legendaryLevel: null,
    counterWeightBp: 10000,
    baseStartBp: 10000,
    neverEvolves: false,
    signatureCards: ['pike_pair', 'teppo_gunner'],
    portraits: 1,
    offLadder: true,
    disclosureKeys: [],
    nameKey: `general.${ANGLER}.name`,
    personalityKey: `general.${ANGLER}.personality`,
    signatureKey: `general.${ANGLER}.signature`,
    lineKey: `general.${ANGLER}.line`,
    quoteKey: `general.${ANGLER}.quote`,
  };
}
