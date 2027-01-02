/**
 * The save step of the Future and Cosmic merge (queue item 15, design 5.9). Its number is its place in the chain
 * (MERGE15 push 57, ruling 1): {@link merge15Step} builds the step for a number, and `migrations/planned.ts` gives the
 * planned one. **Not registered**: it joins `migrations/index.ts` only in the switch-on commit, after whatever is
 * registered by then. Until then it is tested on frozen fixtures (`test/merge15Migration.test.ts`: `pre-merge.v18.json`
 * and `post-merge.json`); nothing in it depends on the number but `v`.
 *
 * - **Owned cards and troop skins:** nothing to do. Ids are unchanged, so levels, copies, foils and NEW marks stay.
 * - **Loadouts, per preset:** the Future loadout stays as the player built it; each empty Future slot (troop, turret,
 *   power or fort) is filled from the Cosmic loadout, troops by level (highest first, ties in the merged table order),
 *   never a card the Future loadout already holds; then `loadouts.cosmic` goes.
 * - **The note:** when a preset's Cosmic loadout had a card that did not make it into the Future loadout, and the
 *   player built that loadout (it holds more than the frozen starter cards, push 57 ruling 2), the whole
 *   Cosmic loadout is kept once in the preset's optional `legacyCosmic` (the Army's "Your Cosmic deck" card offers
 *   Use and Keep mine; either clears it). A note already on a preset that still has its Cosmic loadout is replaced;
 *   a re-run (no Cosmic loadout left) keeps the one it wrote.
 * - **Equips:** `cosmetics.equipped.scenes.cosmic` and `baseSkins.cosmic` move to the Future only where the Future
 *   wears its classic (no entry), else they are dropped and stay owned. A troop-system base skin on `base.cosmic` moves
 *   to `base.future` the same way. The v14 rule holds afterwards: when the Future wears a troop-system base skin
 *   (Crystal Spire, `skins.equipped['base.future']`), its cosmetic base skin is dropped.
 * - **Unopened capsules:** a pending capsule with `age: 'cosmic'` gets `'future'`; its rolled contents are card ids
 *   and stay.
 * - **War Path:** stars and crowns are keyed by level id (`wp.cosmic.*` stays the Moon chapter's id), so nothing
 *   changes. A saved match in progress is dropped by its content hash, as after any content update.
 *
 * The save package may not read the content (B2), so the one table the step needs, the merged Future's troop order,
 * is frozen here; a test holds it equal to `contentFor({ merge15: true })`. Idempotent: a doc without a Cosmic
 * loadout, Cosmic equip or Cosmic capsule passes through unchanged but for `v`.
 *
 * Never edit this step once registered; a later change needs a new version.
 */
import type { SaveVersion } from '../migrations/types';

/** The merged Future's troops in table order (the Future's rows, then the ex-Cosmic ones), frozen for the step. */
export const MERGED_FUTURE_TROOP_ORDER: readonly string[] = Object.freeze([
  'photon_knight', 'pulse_trooper', 'walker_mech', 'rail_gunner', 'repair_drone', 'emp_saboteur', 'chrono_titan',
  'android_pair', 'barrier_trooper', 'hover_bike', 'needle_gunner', 'crab_mech', 'arc_lobber', 'plasma_lancer',
  'overclock_engineer', 'holo_projector', 'jetpack_trooper', 'particle_cannon', 'overload_android', 'drone_carrier',
  'star_legionnaire', 'ion_ranger', 'hover_tank', 'graviton_halberdier', 'starwarden', 'warp_stalker', 'mothership',
  'crystal_guard', 'void_skimmer', 'moonlings', 'nova_thrower', 'asteroid_golem', 'star_mortar', 'antimatter_rifler',
  'bio_weaver', 'void_whisperer', 'star_fighter', 'swarm_matron', 'gravity_sage', 'star_leviathan',
]);

/**
 * The Cosmic starter loadout (MERGE15 push 57, ruling 2), frozen as the troop order is: a Cosmic loadout that holds
 * nothing beyond these cards (in any slot order, older starters with fewer cards included, the Fort slot empty or the
 * starter wall) was never built by the player, so it leaves no note. A test holds it equal to the content's starter.
 */
export const COSMIC_STARTER_LOADOUT = Object.freeze({
  units: Object.freeze(['star_legionnaire', 'ion_ranger', 'hover_tank', 'graviton_halberdier']),
  turrets: Object.freeze(['ion_turret', 'starburst_gun']),
  powers: Object.freeze({ home: 'starfall', field: 'comet_run' }),
  fort: 'void_rampart',
});

type Rec = Record<string, unknown>;

const isRecord = (x: unknown): x is Rec => x !== null && typeof x === 'object' && !Array.isArray(x);
const isId = (x: unknown): x is string => typeof x === 'string' && x.length > 0;
const ids = (x: unknown): (string | null)[] => (Array.isArray(x) ? x.map((v) => (isId(v) ? v : null)) : []);

/** Every card id a loadout holds. */
function cardsOf(l: Rec): Set<string> {
  const out = new Set<string>();
  for (const id of [...ids(l['units']), ...ids(l['turrets'])]) if (id) out.add(id);
  const p = l['powers'];
  if (isRecord(p)) for (const k of ['home', 'field']) if (isId(p[k])) out.add(p[k]);
  if (isId(l['fort'])) out.add(l['fort']);
  return out;
}

/** A card's level in the collection (0 when not owned or unreadable). */
function levelOf(doc: Rec, id: string): number {
  const c = isRecord(doc['collection']) ? doc['collection'][id] : undefined;
  return isRecord(c) && typeof c['level'] === 'number' ? c['level'] : 0;
}

/** The merged Future loadout: the Future's as built, each empty slot filled from the Cosmic loadout. */
function mergeLoadouts(doc: Rec, future: Rec, cosmic: Rec): Rec {
  const used = cardsOf(future);
  const rank = (id: string): number => {
    const i = MERGED_FUTURE_TROOP_ORDER.indexOf(id);
    return i < 0 ? MERGED_FUTURE_TROOP_ORDER.length : i;
  };
  const troops = ids(cosmic['units'])
    .filter((id): id is string => id !== null && !used.has(id))
    .sort((a, b) => levelOf(doc, b) - levelOf(doc, a) || rank(a) - rank(b));
  const units = ids(future['units']).map((id) => {
    if (id !== null) return id;
    const next = troops.shift();
    if (next === undefined) return null;
    used.add(next);
    return next;
  });
  const spare = ids(cosmic['turrets']).filter((id): id is string => id !== null && !used.has(id));
  const turrets = ids(future['turrets']).map((id) => {
    if (id !== null) return id;
    const next = spare.shift();
    if (next === undefined) return null;
    used.add(next);
    return next;
  });
  const out: Rec = { ...future, units, turrets };
  const fp = isRecord(future['powers']) ? future['powers'] : null;
  const cp = isRecord(cosmic['powers']) ? cosmic['powers'] : null;
  if (fp) {
    const powers: Rec = { ...fp };
    for (const k of ['home', 'field']) {
      const pick = cp?.[k];
      if (!isId(powers[k]) && isId(pick) && !used.has(pick)) {
        powers[k] = pick;
        used.add(pick);
      }
    }
    out['powers'] = powers;
  }
  if (!isId(future['fort']) && isId(cosmic['fort']) && !used.has(cosmic['fort'])) out['fort'] = cosmic['fort'];
  return out;
}

/** A Cosmic loadout the player never built: nothing in it beyond the frozen starter cards, each in its own kind of slot. */
function starterOnly(l: Rec): boolean {
  const s = COSMIC_STARTER_LOADOUT;
  const within = (xs: (string | null)[], allowed: readonly string[]): boolean => xs.every((id) => id === null || allowed.includes(id));
  if (!within(ids(l['units']), s.units) || !within(ids(l['turrets']), s.turrets)) return false;
  const p = isRecord(l['powers']) ? l['powers'] : {};
  if ((isId(p['home']) && p['home'] !== s.powers.home) || (isId(p['field']) && p['field'] !== s.powers.field)) return false;
  return !isId(l['fort']) || l['fort'] === s.fort;
}

/** One preset: merged loadouts, no Cosmic loadout, and the note when a Cosmic card the player chose was left out. */
function mergePreset(doc: Rec, preset: Rec): Rec {
  const loadouts = preset['loadouts'];
  if (!isRecord(loadouts) || !isRecord(loadouts['cosmic'])) return preset;
  const cosmic = loadouts['cosmic'];
  const { cosmic: _gone, ...rest } = loadouts;
  void _gone;
  const next: Rec = { ...preset, loadouts: rest };
  if (!isRecord(loadouts['future'])) return next;
  const future = mergeLoadouts(doc, loadouts['future'], cosmic);
  next['loadouts'] = { ...rest, future };
  const kept = cardsOf(future);
  const left = [...cardsOf(cosmic)].some((id) => !kept.has(id));
  // The step writes the note from the Cosmic loadout it folds; a note already there can only be a hand edit or a broken
  // field (no save before this step has one), so it is replaced, or dropped when no note is due (push 58, S1).
  if (left && !starterOnly(cosmic)) next['legacyCosmic'] = cosmic;
  else delete next['legacyCosmic'];
  return next;
}

/** Moves an age-keyed equip from `cosmic` to `future` where the Future has none, else drops it. */
function moveEquip(m: Rec): Rec {
  if (!('cosmic' in m)) return m;
  const { cosmic, ...rest } = m;
  if (rest['future'] === undefined && cosmic !== undefined && cosmic !== null) rest['future'] = cosmic;
  return rest;
}

/** The step's one line; `planned.ts` finds the registered step by it. */
export const MERGE15_SUMMARY = 'Future and Cosmic merge: one Future loadout per preset, Cosmic equips and capsules move to the Future';

/** The merge's step at version `v` (its place in the chain). */
export function merge15Step(v: number): SaveVersion {
  return {
  v,
  summary: MERGE15_SUMMARY,
  up: (input) => {
    const doc = input as Rec & { v: number };
    if (Array.isArray(doc['warPlans'])) doc['warPlans'] = doc['warPlans'].map((p) => (isRecord(p) ? mergePreset(doc, p) : p));
    // Troop-system base skins first, so the v14 rule reads the result.
    const skins = doc['skins'];
    if (isRecord(skins) && isRecord(skins['equipped']) && 'base.cosmic' in skins['equipped']) {
      const { ['base.cosmic']: moved, ...eq } = skins['equipped'];
      if (eq['base.future'] === undefined && isId(moved)) eq['base.future'] = moved;
      doc['skins'] = { ...skins, equipped: eq };
    }
    const cos = doc['cosmetics'];
    if (isRecord(cos) && isRecord(cos['equipped'])) {
      const eq: Rec = { ...cos['equipped'] };
      if (isRecord(eq['scenes'])) eq['scenes'] = moveEquip(eq['scenes']);
      if (isRecord(eq['baseSkins'])) {
        let bs = moveEquip(eq['baseSkins']);
        const troop = isRecord(doc['skins']) && isRecord((doc['skins'] as Rec)['equipped']) ? ((doc['skins'] as Rec)['equipped'] as Rec)['base.future'] : undefined;
        if (isId(troop) && 'future' in bs) {
          const { future: _dropped, ...kept } = bs;
          void _dropped;
          bs = kept;
        }
        eq['baseSkins'] = bs;
      }
      doc['cosmetics'] = { ...cos, equipped: eq };
    }
    const caps = doc['capsules'];
    if (isRecord(caps) && Array.isArray(caps['pending'])) {
      doc['capsules'] = { ...caps, pending: caps['pending'].map((c) => (isRecord(c) && c['age'] === 'cosmic' ? { ...c, age: 'future' } : c)) };
    }
    return { ...doc, v };
  },
  };
}
