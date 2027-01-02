/**
 * Queue item 15, phase 1: the Future and Cosmic ages merged into one Future Age, behind its release switch
 * (`docs/design-history/item15-merge-future-cosmic.md` 3 and 5, 6.3). Owner decision 2026-12-24 ("Fremtiden og Kosmos
 * skal lægges sammen").
 *
 * This is item 15's own overlay kind, not a `SignatureOverlay`: it moves rows between ages and changes the age list,
 * which a unit patch cannot. `applyMerge15` takes the raw and meta tables (live, or with signature drops 1 and 2
 * applied) and returns the merged tables:
 *
 * - every Cosmic row (20 troops and the Swarmling, 6 turrets, 8 powers, 6 forts) joins the Future with its id, name,
 *   art and rarity, after the Future's own rows (so every "first card of the age" rule keeps today's answer), with
 *   every number P scales moved to the Future's scale (`rescale.ts`, 3.4), then the merge's own tuning
 *   ({@link MERGE15_TUNING}, empty until the tuning run after drop 2's release run);
 * - the two turret pairs and two fort pairs that the rescale makes identical get small variants of rules that already
 *   exist (3.5): the Ray Gun marks, the Shard Launcher fires a volley, the Bolt Buoy chains, the Shuttle Pad sends a
 *   gunner;
 * - the age list stops at the Future: no Cosmic scale row, the Future's fallback threshold is `null` (the last age),
 *   and every window is generated again over seven ages, so the windows that reached the Cosmic Age disappear and
 *   every window from Stone is unchanged (5.3);
 * - the meta tables follow (5.2-5.8): the roster shape, the Generals' Future War Plans, one Future region of the War
 *   Path in two chapters, the arenas' drop ages and Arena 3's one Future Age Unlock, the Future's scenes and base
 *   skins and the AI Commanders' names.
 *
 * The live game never imports this module: `src/content/drops.ts` (`contentFor({ merge15: true })`) does, for the
 * tools, tests and dev pages. {@link MERGE15_LIVE} is false until the switch-on commit, which folds these rows into
 * `raw/future.ts` with the save migration (`src/save/merge15`), the `AgeId` change and the new live content hash.
 *
 * Pure: `applyMerge15` returns patched copies; its inputs are never mutated and the rows it does not touch are shared.
 */
import type { PowerDef, TurretDef, UnitDef } from '@/contracts/content';
import type { AgeId, CardId } from '@/contracts/ids';
import type { Loadout } from '@/contracts/sim';
import type { FortSpec } from '@/core/forts';
import { formatsFor } from '../economy';
import { buildLevels, REGIONS, type RegionRow } from '../warPath';
import type { RawAgeScale, RawAgeTables, RawContent } from '../types';
import { cloneData } from '../../util';
import type { AgeRosterShape, AlbumGroup, FreeLooks, GeneralId, MetaTables, WarPathTables } from '../../types';
import { patchUnit, type DeepPatch, type UnitPatch } from '../signatures';
import { raw as liveRaw } from '../index';
import { rescaleFort, rescalePower, rescaleTurret, rescaleUnit } from './rescale';

export { MERGE15_P_FROM, MERGE15_P_TO, rescale, rescaleAttack, rescaleFort, rescalePower, rescaleTurret, rescaleUnit } from './rescale';

/**
 * The release switch, in its own small module (`live.ts`, push 58): false until the switch-on commit (item 15 6.3a step
 * 2). Once true, the live content is merged in `src/content/index.ts` and every merged build still applies the merge in
 * `buildTables`, since `raw` stays the unmerged table set (not a no-op, as this comment said before push 57).
 */
export { MERGE15_LIVE } from './live';

/** The age that leaves, and the age it joins. */
export const MERGE15_FROM: AgeId = 'cosmic';
export const MERGE15_INTO: AgeId = 'future';

/** The age list of the merged content, Stone to Future (7 ages). */
export const MERGE15_AGES: readonly AgeId[] = ['stone', 'bronze', 'medieval', 'gunpowder', 'industrial', 'modern', 'future'];

/** The merge's tuning rows, by kind of card (5.10: troops, turrets, forts and powers each have rows). */
export interface Merge15Tuning {
  readonly units: Readonly<Record<CardId, UnitPatch>>;
  readonly turrets: Readonly<Record<CardId, DeepPatch<TurretDef>>>;
  readonly forts: Readonly<Record<CardId, DeepPatch<FortSpec>>>;
  readonly powers: Readonly<Record<CardId, DeepPatch<PowerDef>>>;
}

/**
 * The merge's own tuning, by card, applied after the rescale and the variants (A2.14 per-card rows in `w1.future`,
 * 5.10). Empty until the tuning run, which waits for drop 2's release-size run (6.3). Numbers only: a patch never
 * sets `signature`, `formation`, a drop-3 kind field, or a field drop 3 sets on purpose ({@link MERGE15_DROP3_FIELDS},
 * guarded by a test; `docs/requests/sig3-item15-interface-answer.md` 4).
 */
export const MERGE15_TUNING: Merge15Tuning = { units: {}, turrets: {}, forts: {}, powers: {} };

/**
 * The fields of merged rows that drop 3 **sets** for a reason of shape, not budget (A18.17.18), and owns from C3b on:
 * the merge's tuning never writes them (test in `merge15.test.ts`), and C3b's patch-only test imports this list to
 * exempt exactly these paths. A path is `field`, `attacks.<i>.<field>`, `abilities[<kind>]` (the whole ability) or
 * `abilities[<kind>].<field>`.
 */
export const MERGE15_DROP3_FIELDS: Readonly<Record<CardId, readonly string[]>> = {
  void_skimmer: ['speed', 'attacks.0.vsBaseDamage'],
  walker_mech: ['attacks.0.intervalMs'],
  particle_cannon: ['attacks.0.windupPct'],
  star_mortar: ['attacks.0.splashRadius', 'attacks.0.volley', 'attacks.0.volleyStepLu'],
  gravity_sage: ['abilities[timeStop].freezeMs', 'abilities[timeStop].legendaryFreezeMs'],
  star_legionnaire: ['abilities[resist]'],
  crystal_guard: ['abilities[resist]'],
  barrier_trooper: ['abilities[resist]'],
  drone_carrier: ['abilities[summon]'],
  // D3-CONTENT's C3b gives the Crab Mech a cleave, which the merge carries
  crab_mech: ['attacks.0.cleave'],
};

/**
 * The paths a unit patch writes, in {@link MERGE15_DROP3_FIELDS}' form. A patch of `abilities` replaces the whole
 * list, so it writes every `abilities[<kind>]` of the row before and after (and every field under them).
 */
export function unitPatchPaths(before: UnitDef, patch: UnitPatch): string[] {
  const out: string[] = [];
  for (const [k, v] of Object.entries(patch)) {
    if (k === 'attackPatches') {
      for (const [i, ap] of Object.entries(v as Record<string, object>)) for (const f of Object.keys(ap)) out.push(`attacks.${i}.${f}`);
    } else if (k === 'abilities') {
      const kinds = new Set([...before.abilities, ...((v as UnitDef['abilities'] | undefined) ?? [])].map((a) => a.kind));
      for (const kind of kinds) out.push(`abilities[${kind}]`);
    } else out.push(k);
  }
  return out;
}

/** Does writing `written` touch the drop-3 path `owned`? (A whole ability covers its fields.) */
export function touchesPath(written: string, owned: string): boolean {
  return written === owned || owned.startsWith(`${written}.`) || written.startsWith(`${owned}.`);
}

/**
 * A turret variant (3.5): a patch of the rescaled attack; `damageSplit` divides the rescaled damage (rounded, integer
 * math) among the shots of a volley.
 */
export interface TurretVariant {
  readonly attack: DeepPatch<TurretDef['attack']>;
  readonly damageSplit?: number;
}

/**
 * The turret variants (3.5): the rescale makes two turret pairs the same turret, so the second of each gets a rule
 * that is already built. Applied after the rescale.
 */
export const MERGE15_TURRET_VARIANTS: Readonly<Record<CardId, TurretVariant>> = {
  // The Ray Gun paints: each hit marks the target for 2 s, +15% damage taken from every source (the Searchlight
  // Sniper's rule at a smaller size). The Laser Pointer (pulse_laser) sprays: 20 every 0.3 s at range 360.
  ion_turret: { attack: { onHit: [{ kind: 'mark', magnitudeBp: 1500, durationMs: 2000 }] } },
  // The Shard Launcher fires a volley of four shards (the Rocket Battery's shape): four splashes of r40 around the
  // aim point, a quarter of its rescaled 269 each; the Goo Mortar (plasma_mortar) keeps its one big blob of 270, r60.
  starfall_battery: { attack: { splashRadius: 40, volley: 4, scatter: 50 }, damageSplit: 4 },
};

/** The ex-Cosmic kit's Ranged Common, the Lens Ranger: the Fleet's look on the Bolt Buoy and the Shuttle Pad (3.7). */
export const MERGE15_FLEET_RANGED: CardId = 'ion_ranger';

/** The Shuttle Pad's levy in the merged build: a new hidden id with its own name and sheet (5.11, 3.7). */
export const MERGE15_LEVY: CardId = 'ride_along';

/**
 * The fort variants (3.5), deep patches of the rescaled spec: a default tower and a default camp take their numbers
 * from the age's baselines, so after the merge the Sentry Pylon and the Bolt Buoy are one tower and the Clone Bay and
 * the Shuttle Pad one camp. Each keeps the Fleet's look (3.7): the tower fires the Lens Ranger's ion bolt, and the
 * camp's gunner is the Lens Ranger's clone, drawn from its sheet.
 */
export const MERGE15_FORT_VARIANTS: Readonly<Record<CardId, DeepPatch<FortSpec>>> = {
  // The Bolt Buoy chains: its bolt jumps to a second foe within 80 lu, at 75% damage (the Tesla Pylon's rule)
  ion_spire: { towerMods: { damageBp: 7500, chain: { count: 2, hop: 80 }, lookFrom: MERGE15_FLEET_RANGED } },
  // The Shuttle Pad sends a gunner, the Ride-Along: its levy is cloned from the Lens Ranger at 35% (the Slinger Camp's
  // rule), one every 12 s, one at a time. "Space Cadet" is the Long Shot's skin too, hence the new name.
  warp_barracks: {
    levyFrom: { group: 'ranged', hpBp: 3500, damageBp: 3500, card: MERGE15_FLEET_RANGED },
    camp: { levy: MERGE15_LEVY, everyMs: 12000, maxAlive: 1 },
  },
};

/** The merged Future's flavour and mechanic lines (5.11), until the switch-on moves them to the plain keys. */
export const MERGE15_AGE_KEYS = { flavour: 'age.future.m15.flavour', mechanic: 'age.future.m15.mechanic' } as const;

/**
 * The merged Future's free looks (3.7): Basalt Moon, the Cosmic classic scene, is its second free classic scene, and
 * the Star Ark, the Cosmic classic base (crumble stages, collapse kit and evolve morph), its second free base
 * (`base.future@star_ark`), beside Spire City and the Spire. Both are drawn from the `cosmic` art family, unchanged.
 */
export const MERGE15_FREE_LOOKS: FreeLooks = {
  scenes: { future: [{ id: 'basalt_moon', artAge: 'cosmic', nameKey: 'cosmetic.sceneFree.basalt_moon.name' }] },
  bases: { future: [{ id: 'star_ark', artAge: 'cosmic', nameKey: 'cosmetic.baseFree.star_ark.name' }] },
};

/** The scene the AI side shows on a chapter's levels (3.7): Basalt Moon on the Moon's ten; the City keeps Spire City. */
export const MERGE15_CHAPTER_SCENES: Readonly<Partial<Record<AgeId, string>>> = { cosmic: 'basalt_moon' };

/** The War Path chapter names and the Album's crew headings (3.2, 5.4). */
export const MERGE15_CHAPTER_KEYS: Readonly<Partial<Record<AgeId, string>>> = { future: 'warPath.chapter.future', cosmic: 'warPath.chapter.cosmic' };
export const MERGE15_CREW_KEYS: Readonly<Record<keyof typeof MERGE15_CREWS, string>> = { city: 'ui.dex.crew.city', fleet: 'ui.dex.crew.fleet', moon: 'ui.dex.crew.moon' };

/**
 * The cards whose description changes with the merge (the four variants, 3.5): the merged build reads
 * `card.<id>.m15.desc`. At the switch-on these texts replace the live ones under the plain keys.
 */
export const MERGE15_DESC_KEYS: Readonly<Record<CardId, string>> = {
  ion_turret: 'card.ion_turret.m15.desc',
  starfall_battery: 'card.starfall_battery.m15.desc',
  ion_spire: 'card.ion_spire.m15.desc',
  warp_barracks: 'card.warp_barracks.m15.desc',
};

/** The merged age's roster shape (3.3): troops 16 / 12 / 8 / 4, turrets 6 / 4 / 2, powers 8 / 8, forts 3 / 3 / 3 / 3. */
export const MERGE15_ROSTER_SHAPE: AgeRosterShape = {
  units: { common: 16, rare: 12, epic: 8, legendary: 4 },
  turrets: { common: 6, rare: 4, epic: 2 },
  powers: { home: 8, field: 8 },
  forts: { wall: 3, tower: 3, camp: 3, trap: 3 },
  kits: 2,
};

/**
 * The three crews of the merged age (3.2): art direction and copy, not a rule (no tag the sim reads). The Album's
 * Future section shows them as three headings; the War Path's Future region runs from the City to the Moon.
 */
export const MERGE15_CREWS: Readonly<Record<'city' | 'fleet' | 'moon', readonly CardId[]>> = {
  city: [
    'photon_knight', 'android_pair', 'barrier_trooper', 'hover_bike', 'pulse_trooper', 'needle_gunner', 'arc_lobber', 'walker_mech',
    'crab_mech', 'rail_gunner', 'plasma_lancer', 'repair_drone', 'overclock_engineer', 'holo_projector', 'emp_saboteur', 'jetpack_trooper',
    'particle_cannon', 'overload_android', 'drone_carrier', 'chrono_titan',
  ],
  fleet: [
    'star_legionnaire', 'void_skimmer', 'ion_ranger', 'nova_thrower', 'star_mortar', 'hover_tank', 'graviton_halberdier', 'antimatter_rifler',
    'starwarden', 'warp_stalker', 'star_fighter', 'mothership',
  ],
  moon: ['moonlings', 'crystal_guard', 'asteroid_golem', 'bio_weaver', 'void_whisperer', 'gravity_sage', 'swarm_matron', 'star_leviathan'],
};

/**
 * The Support Rares one Future Age Unlock gives (3.6): today each age's Unlock gives its first Support Rare, and the
 * merged Arena 3 gate gives one Future Age Unlock with both halves' cards, the Repair Drone and the Beacon Keeper.
 */
export const MERGE15_UNLOCK_RARES: Readonly<Partial<Record<AgeId, readonly CardId[]>>> = { future: ['repair_drone', 'starwarden'] };

/** Seven troops, two turrets and both power slots (A18.9, A2.9.9). */
function plan(units: readonly CardId[], turrets: readonly [CardId, CardId], home: CardId, field: CardId): Loadout {
  if (units.length !== 7) throw new Error(`merge15: a War Plan needs 7 troops (${units.join(', ')})`);
  return { units: [...units], turrets: [...turrets], powers: { home, field } };
}

/**
 * Each General's one Future War Plan from the merged 40 troops, by its style (5.1): the City's levels, Conquest and
 * the ladder field it. The Moon's levels field {@link MERGE15_MOON_PLANS} instead.
 */
export const MERGE15_GENERAL_PLANS: Readonly<Partial<Record<GeneralId, Loadout>>> = {
  // Balanced, leans on Heavies, never an Anti-heavy card (A8 match 2's rule, kept in every age)
  pip: plan(['pulse_trooper', 'photon_knight', 'walker_mech', 'hover_tank', 'repair_drone', 'star_legionnaire', 'ion_ranger'], ['pulse_laser', 'arc_coil'], 'orbital_lance', 'drone_swarm'),
  // The raiders and chargers
  kettle: plan(['android_pair', 'hover_bike', 'void_skimmer', 'walker_mech', 'rail_gunner', 'jetpack_trooper', 'pulse_trooper'], ['pulse_laser', 'ion_turret'], 'orbital_lance', 'comet_run'),
  // The Barrier Trooper and the shooters behind it
  moss: plan(['barrier_trooper', 'photon_knight', 'pulse_trooper', 'ion_ranger', 'walker_mech', 'rail_gunner', 'needle_gunner'], ['cryo_pod', 'gravity_well'], 'orbital_lance', 'drone_swarm'),
  // The four Heavies
  ledger: plan(['photon_knight', 'pulse_trooper', 'walker_mech', 'crab_mech', 'hover_tank', 'asteroid_golem', 'rail_gunner'], ['pulse_laser', 'plasma_mortar'], 'orbital_lance', 'nanite_surge'),
  // The Arc Lobber, the Night Light (star_mortar) and the Dish Crawler
  boomsworth: plan(['photon_knight', 'arc_lobber', 'star_mortar', 'particle_cannon', 'walker_mech', 'rail_gunner', 'pulse_trooper'], ['plasma_mortar', 'starfall_battery'], 'orbital_lance', 'drone_swarm'),
  // The counter-pickers' answers: the EMP and the anti-tank pair
  twins: plan(['photon_knight', 'pulse_trooper', 'walker_mech', 'rail_gunner', 'emp_saboteur', 'antimatter_rifler', 'void_whisperer'], ['arc_coil', 'tachyon_lance'], 'orbital_lance', 'drone_swarm'),
  // The four Anti-heavies
  rook: plan(['photon_knight', 'pulse_trooper', 'crab_mech', 'rail_gunner', 'plasma_lancer', 'graviton_halberdier', 'antimatter_rifler'], ['tractor_beam', 'gravity_well'], 'orbital_lance', 'drone_swarm'),
  // The supports and her power timing
  tempest: plan(['photon_knight', 'pulse_trooper', 'walker_mech', 'rail_gunner', 'repair_drone', 'starwarden', 'gravity_sage'], ['pulse_laser', 'gravity_well'], 'nano_mesh', 'target_painter'),
  // The Clock Titan, the Mothership and two Epics (the only General with Legendaries, A6.8)
  warden: plan(['photon_knight', 'pulse_trooper', 'rail_gunner', 'chrono_titan', 'mothership', 'emp_saboteur', 'warp_stalker'], ['pulse_laser', 'tachyon_lance'], 'orbital_lance', 'warp_strike'),
};

/**
 * Each General's Fleet-and-Moon Future loadout, fielded on the War Path's Moon levels (5.1, 5.4; orchestrator's
 * decision 2026-12-25 not to take cut-list item 2). They start as the Generals' live Cosmic plans: those are built
 * from the Fleet and Moon crews only and already carry each General's style (Kettle's raiders, Ledger's heavies,
 * Boomsworth's Night Light (star_mortar), The Warden's Mothership), and they keep the Moon chapter playing as the Cosmic levels do.
 */
export const MERGE15_MOON_PLANS: Readonly<Partial<Record<GeneralId, Loadout>>> = {
  pip: plan(['ion_ranger', 'star_legionnaire', 'hover_tank', 'asteroid_golem', 'starwarden', 'crystal_guard', 'moonlings'], ['ion_turret', 'starburst_gun'], 'starfall', 'comet_run'),
  kettle: plan(['moonlings', 'ion_ranger', 'hover_tank', 'graviton_halberdier', 'star_fighter', 'void_skimmer', 'star_legionnaire'], ['ion_turret', 'starburst_gun'], 'starfall', 'comet_run'),
  moss: plan(['star_legionnaire', 'ion_ranger', 'hover_tank', 'graviton_halberdier', 'starwarden', 'crystal_guard', 'moonlings'], ['starfall_battery', 'event_horizon'], 'starfall', 'comet_run'),
  ledger: plan(['star_legionnaire', 'ion_ranger', 'hover_tank', 'graviton_halberdier', 'bio_weaver', 'swarm_matron', 'asteroid_golem'], ['ion_turret', 'tachyon_lance'], 'starfall', 'warp_strike'),
  boomsworth: plan(['star_legionnaire', 'star_mortar', 'hover_tank', 'graviton_halberdier', 'starwarden', 'nova_thrower', 'ion_ranger'], ['starfall_battery', 'ion_turret'], 'starfall', 'comet_run'),
  twins: plan(['star_legionnaire', 'ion_ranger', 'hover_tank', 'graviton_halberdier', 'void_whisperer', 'antimatter_rifler', 'moonlings'], ['starburst_gun', 'tachyon_lance'], 'starfall', 'comet_run'),
  rook: plan(['star_legionnaire', 'ion_ranger', 'asteroid_golem', 'graviton_halberdier', 'starwarden', 'moonlings', 'antimatter_rifler'], ['shard_spitter', 'starfall_battery'], 'starfall', 'comet_run'),
  tempest: plan(['star_legionnaire', 'ion_ranger', 'hover_tank', 'graviton_halberdier', 'starwarden', 'gravity_sage', 'bio_weaver'], ['ion_turret', 'tachyon_lance'], 'pulsar_pulse', 'meteor_drizzle'),
  warden: plan(['star_legionnaire', 'ion_ranger', 'hover_tank', 'graviton_halberdier', 'mothership', 'warp_stalker', 'star_fighter'], ['ion_turret', 'tachyon_lance'], 'starfall', 'warp_strike'),
};

/** The ex-Cosmic rows, from a raw table that still has the Cosmic Age (throws on one that does not). */
function cosmicTable(r: RawContent): RawAgeTables {
  const t = r.ages.find((a) => a.age === MERGE15_FROM);
  if (!t) throw new Error('merge15: these raw tables have no Cosmic table (merged already?)');
  return t;
}

const isPlain = (v: unknown): v is Record<string, unknown> => v !== null && typeof v === 'object' && !Array.isArray(v);

/** A deep patch (`DeepPatch`): objects merge key by key, arrays and numbers replace, `undefined` removes. */
function deepApply<T>(base: T, patch: unknown): T {
  if (!isPlain(patch) || !isPlain(base)) return cloneData(patch) as T;
  const out: Record<string, unknown> = { ...base };
  for (const [k, v] of Object.entries(patch)) {
    if (v === undefined) delete out[k];
    else out[k] = k in out ? deepApply(out[k], v) : cloneData(v);
  }
  return out as T;
}

function tuned(u: UnitDef): UnitDef {
  const p = MERGE15_TUNING.units[u.id];
  return p ? patchUnit(u, p) : u;
}

/** The ex-Cosmic units of `r` on the Future's scale, with the merge's tuning, in table order. */
function foldedUnits(r: RawContent): UnitDef[] {
  return cosmicTable(r).units.map((u) => tuned(rescaleUnit(u)));
}

function foldedTurrets(r: RawContent): TurretDef[] {
  return cosmicTable(r).turrets.map((t) => {
    let x = rescaleTurret(t);
    const v = MERGE15_TURRET_VARIANTS[t.id];
    if (v) {
      const n = v.damageSplit ?? 1;
      const attack = deepApply(x.attack, v.attack);
      x = { ...x, attack: { ...attack, damage: Math.max(1, Math.trunc((x.attack.damage * 2 + n) / (2 * n))) } };
    }
    const descKey = MERGE15_DESC_KEYS[t.id];
    if (descKey) x = { ...x, descKey };
    const p = MERGE15_TUNING.turrets[t.id];
    return p ? deepApply(x, p) : x;
  });
}

function foldedForts(r: RawContent): FortSpec[] {
  return (cosmicTable(r).forts ?? []).map((f) => {
    let x = rescaleFort(f);
    const v = MERGE15_FORT_VARIANTS[f.id];
    if (v) x = deepApply(x, v);
    const descKey = MERGE15_DESC_KEYS[f.id];
    if (descKey) x = { ...x, descKey };
    const p = MERGE15_TUNING.forts[f.id];
    return p ? deepApply(x, p) : x;
  });
}

/** The merged scale rows: Stone to Future, the Future the last age (no fallback threshold, 5.1). */
function mergedScale(scale: RawContent['ageScale']): Partial<Record<AgeId, RawAgeScale>> {
  const out: Partial<Record<AgeId, RawAgeScale>> = {};
  for (const id of MERGE15_AGES) {
    const s = scale[id];
    if (!s) throw new Error(`merge15: no scale row for ${id}`);
    out[id] = id === MERGE15_INTO ? { ...s, xpToNext: null } : { ...s };
  }
  return out;
}

/** The raw tables merged (see the module doc). */
export function mergeRaw(r: RawContent): RawContent {
  const units = foldedUnits(r);
  const turrets = foldedTurrets(r);
  const forts = foldedForts(r);
  const ages: RawAgeTables[] = r.ages
    .filter((t) => t.age !== MERGE15_FROM)
    .map((t) => (t.age === MERGE15_INTO ? { ...t, units: [...t.units, ...units], turrets: [...t.turrets, ...turrets], forts: [...(t.forts ?? []), ...forts] } : t));
  const powers: PowerDef[] = r.powers.map((p) => {
    if (p.age !== MERGE15_FROM) return p;
    const x = rescalePower(p);
    const t = MERGE15_TUNING.powers[p.id];
    return t ? deepApply(x, t) : x;
  });
  return { ...r, ages, powers, ageScale: mergedScale(r.ageScale), formats: formatsFor(MERGE15_AGES) };
}

/** The ex-Cosmic cards a War Path grant names by level, side node or stars, which the Moon chapter grants (5.4). */
function moonGrants(r: RawContent): Record<CardId, AgeId> {
  const out: Record<CardId, AgeId> = {};
  const t = cosmicTable(r);
  for (const f of t.forts ?? []) if (f.source === 'warPath') out[f.id] = MERGE15_FROM;
  for (const p of r.powers) if (p.age === MERGE15_FROM && p.source === 'warPath') out[p.id] = MERGE15_FROM;
  return out;
}

/** The region rows of the merged War Path: the Cosmic row becomes the Future region's second chapter (5.4). */
export function mergedRegionRows(): RegionRow[] {
  return REGIONS.map((x) => (x.age === MERGE15_FROM ? { ...x, chapterOf: MERGE15_INTO } : x));
}

/** The live tables' War Path levels, built once: the lesson each level has before any drop or merge. */
const LIVE_LEVELS = buildLevels(REGIONS).levels;

/**
 * The War Path with one Future region of two chapters: the City (L1-L10), then the Moon (L11-L20) (5.4). `rows` lets a
 * later overlay (the Samurai Age's region, `raw/shogun`) build on the merged rows.
 */
export function mergedWarPath(base: WarPathTables, grants: Record<CardId, AgeId>, rows: readonly RegionRow[] = mergedRegionRows()): WarPathTables {
  const built = buildLevels(rows);
  for (const region of built.regions) for (const ch of region.chapters ?? []) {
    const scene = MERGE15_CHAPTER_SCENES[ch.id];
    if (scene !== undefined) ch.scene = scene;
  }
  // A teaching node a signature drop set on the tables below (drop 1's run-up on Stone L2, drop 2's Firing Line and
  // Square on Gunpowder L2 and L8) survives the rebuild: where the merge leaves a level's lesson as the live tables have
  // it, the base's lesson is kept (UI-3's finding; the same rule `shogunWarPath` carried for the Samurai build).
  const live = LIVE_LEVELS;
  const same = (a: unknown, b: unknown): boolean => JSON.stringify(a ?? null) === JSON.stringify(b ?? null);
  for (const [id, l] of Object.entries(built.levels)) {
    const was = base.levels[id];
    const plain = live[id];
    if (!was || !plain) continue;
    if (same(l.teaches, plain.teaches) && !same(was.teaches, plain.teaches)) l.teaches = cloneData(was.teaches);
  }
  return { ...cloneData(base), ...built, cardChapter: grants };
}

/**
 * The merged Future's Album groups (3.2, 5.8): the troops by crew; the turrets, powers and forts with the crew that
 * fields them, the Future's own with the City and the Cosmic's with the Fleet (the Moon crew is the locals, who
 * brought no guns). `r` is the raw table before the merge.
 */
export function mergedAlbumGroups(r: RawContent): AlbumGroup[] {
  const kit = (age: AgeId): CardId[] => {
    const t = r.ages.find((a) => a.age === age);
    return [...(t?.turrets ?? []).map((x) => x.id), ...r.powers.filter((x) => x.age === age).map((x) => x.id), ...(t?.forts ?? []).map((x) => x.id)];
  };
  return [
    { key: MERGE15_CREW_KEYS.city, cards: [...MERGE15_CREWS.city, ...kit(MERGE15_INTO)] },
    { key: MERGE15_CREW_KEYS.fleet, cards: [...MERGE15_CREWS.fleet, ...kit(MERGE15_FROM)] },
    { key: MERGE15_CREW_KEYS.moon, cards: [...MERGE15_CREWS.moon] },
  ];
}

/** The meta tables merged (5.2-5.8). `r` is the raw table before the merge (for the Moon chapter's grants). */
export function mergeMeta(m: MetaTables, r: RawContent): MetaTables {
  const rosterShape = { ...m.rosterShape, [MERGE15_INTO]: { ...cloneData(MERGE15_ROSTER_SHAPE), albumGroups: mergedAlbumGroups(r) } } as MetaTables['rosterShape'];
  delete (rosterShape as Partial<MetaTables['rosterShape']>)[MERGE15_FROM];

  const generals = cloneData(m.generals);
  for (const g of Object.values(generals.list)) {
    const wp = g.warPlan;
    if (!wp) continue;
    delete wp[MERGE15_FROM];
    const p = MERGE15_GENERAL_PLANS[g.id];
    if (p && wp[MERGE15_INTO]) wp[MERGE15_INTO] = cloneData(p);
    const moon = MERGE15_MOON_PLANS[g.id];
    if (moon && wp[MERGE15_INTO]) g.chapterPlans = { [MERGE15_FROM]: { [MERGE15_INTO]: cloneData(moon) } };
  }

  const arenas = cloneData(m.arenas);
  for (const a of arenas.list) {
    a.dropAges = a.dropAges.filter((x) => x !== MERGE15_FROM);
    for (const g of a.gateRewards) if (g.kind === 'ageUnlock') g.ages = g.ages.filter((x) => x !== MERGE15_FROM);
  }

  const cosmetics = cloneData(m.cosmetics);
  // Cosmic items become the Future's; the Moon chapter's boss and star wearables (the Astro Helm, the Star Cloak) count
  // the Moon's levels inside the Future region.
  for (const x of [...cosmetics.collections.items, ...cosmetics.avatar.parts]) {
    if ('age' in x && x.age === MERGE15_FROM) x.age = MERGE15_INTO;
    const s = x.source;
    if ((s.kind === 'warPathBoss' || s.kind === 'warPathStars') && s.age === MERGE15_FROM) x.source = { kind: s.kind, age: MERGE15_INTO, chapter: MERGE15_FROM };
  }
  cosmetics.freeLooks = cloneData(MERGE15_FREE_LOOKS);

  const names = cloneData(m.names);
  const city = names.commanders[MERGE15_INTO];
  const fleet = names.commanders[MERGE15_FROM];
  if (city && fleet) {
    names.commanders[MERGE15_INTO] = { given: [...city.given, ...fleet.given], surnames: [...city.surnames, ...fleet.surnames] };
    delete names.commanders[MERGE15_FROM];
  }

  const ageUnlock = { ...m.capsules.ageUnlock, rares: { ...m.capsules.ageUnlock.rares, future: [...(MERGE15_UNLOCK_RARES.future ?? [])] } };
  const capsules = { ...m.capsules, ageUnlock };
  return { ...m, rosterShape, generals, arenas, cosmetics, names, capsules, warPath: mergedWarPath(m.warPath, moonGrants(r)) };
}

/**
 * The raw and meta tables with item 15's merge applied, as patched copies (inputs never mutated; untouched rows
 * shared). Pass tables that still have the Cosmic Age: the live tables, or the live tables with signature drops 1
 * and 2 applied (`src/content/drops.ts` applies drops 1-2, then this, then drop 3).
 */
export function applyMerge15(r: RawContent, m: MetaTables): { raw: RawContent; meta: MetaTables } {
  return { raw: mergeRaw(r), meta: mergeMeta(m, r) };
}

/**
 * Every unit row of the merged Future after the fold, the rescale and the merge's tuning, by id: the 40 troops and
 * the hidden summons (`holo_decoy`, `attack_drone`, `swarmling`). Built from the live raw tables at module load (no
 * signature drop touches a Future or Cosmic row before drop 3). Units only: a camp's levy is compiled from its fort
 * and is not here. Drop 3's Future patches are written as deltas over these rows (the interface answer, section 2).
 */
export const mergedFutureRows: Readonly<Record<CardId, UnitDef>> = Object.freeze(
  Object.fromEntries(
    (mergeRaw(liveRaw).ages.find((t) => t.age === MERGE15_INTO)?.units ?? []).map((u) => [u.id, Object.freeze(u)] as const),
  ),
);
