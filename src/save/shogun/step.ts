/**
 * The save step of the Samurai Age (queue item 15 phase 3, `docs/design-history/item15-samurai-age.md` 3.5 and the B8
 * text), planned as the version after the merge's (`SHOGUN_SAVE_VERSION`, the one place the number lives; the
 * orchestrator assigns the real one at the switch-on). **Not registered**: it joins `migrations/index.ts` in the age's
 * switch-on commit, after the merge's step, together with `AGE_IDS` gaining `shogun`. Until then it is tested on the
 * merge's frozen fixture brought through the merge's step (`test/shogunMigration.test.ts`).
 *
 * Additive and idempotent, nothing owned is lost (A15.1):
 *
 * - **The starter kit at L1** (save v2's pattern): the Foot Samurai, Whistle Archer, Stirrup Spear and Teppo Gunner,
 *   the Arrow Slit and Stone Drop, Powder Pots and Tall Grass, and the Earthen Wall where the Fort slot is open.
 * - **The starter loadout in every preset**: a preset that has no Samurai loadout gets the age's starter loadout, its
 *   Fort slot holding the Earthen Wall where the slot is open (save v11's pattern). A preset that has one keeps it.
 * - **The Road catch-up** (save v7's pattern): `trophies.roadClaimed` stores whole node values, so a node already
 *   claimed would never offer its new item. Each new item on a claimed node is granted: the War Fan at 300, Flooded
 *   Paddies, Morning Fog and Pikes Down at 1,100, 1,150 and 1,200, First Arrows at 3,600, and the 2,400 fort set
 *   (Barracks Row, Water Chestnuts, Corner Tower) where the Fort slot is open (`unlockFortSlot` catches claimed Road
 *   forts up only at the unlock itself). An item already owned pays 60 Amber instead, once. The new node at 4,350
 *   needs nothing: no save has claimed it.
 * - **War Path:** the region's levels are new ids and every other level keeps its id (the neighbour's shift moves
 *   windows, not ids), so stars and crowns stay where they are.
 *
 * The save package may not read the content (B2), so the ids are frozen here; a test holds them equal to
 * `contentFor({ shogun: true })`. A doc already at this version passes through unchanged, so a second run neither
 * grants nor pays twice. Never edit this step once registered; a later change needs a new version.
 */
import { MERGE15_SAVE_VERSION } from '../merge15/step';
import { FORT_SLOT_FLAG } from '../migrations/v11';
import type { SaveVersion } from '../migrations/types';

/** The planned version number: the one after the merge's step. */
export const SHOGUN_SAVE_VERSION = MERGE15_SAVE_VERSION + 1;

/** The age's id in saves (`AGE_IDS` gains it in the same version). */
export const SHOGUN_SAVE_AGE = 'shogun';

/** The starter kit (3.5): troops and turrets into the collection, powers and the wall into their owned lists. */
export const SHOGUN_STARTER_CARDS: readonly string[] = Object.freeze(['foot_samurai', 'whistle_archer', 'stirrup_spear', 'teppo_gunner', 'arrow_slit', 'stone_drop']);
export const SHOGUN_STARTER_POWERS: readonly string[] = Object.freeze(['powder_pots', 'tall_grass']);
export const SHOGUN_STARTER_WALL = 'earthen_wall';

/** The age's starter loadout (meta's `starterLoadout`: the starter Commons, then the Anti-heavy Rare), frozen. */
export const SHOGUN_STARTER_LOADOUT = Object.freeze({
  units: Object.freeze(['foot_samurai', 'whistle_archer', 'stirrup_spear', 'teppo_gunner', null, null, null]),
  turrets: Object.freeze(['arrow_slit', 'stone_drop']),
  powers: Object.freeze({ home: 'powder_pots', field: 'tall_grass' }),
});

/** New Road items on nodes saves may have claimed: [node, card, kind] (7.4). */
export const SHOGUN_ROAD_CATCH_UP: readonly (readonly [number, string, 'power' | 'fort'])[] = Object.freeze([
  [300, 'war_fan', 'power'],
  [1100, 'flooded_paddies', 'power'],
  [1150, 'morning_fog', 'power'],
  [1200, 'pikes_down', 'power'],
  [2400, 'barracks_row', 'fort'],
  [2400, 'water_chestnuts', 'fort'],
  [2400, 'corner_tower', 'fort'],
  [3600, 'first_arrows', 'power'],
]);

/** Amber paid instead of a Road item the save already owns (A2.9.8, save v7's rule). */
const OWNED_ITEM_AMBER = 60;

type Rec = Record<string, unknown>;
const isRecord = (x: unknown): x is Rec => x !== null && typeof x === 'object' && !Array.isArray(x);
const strings = (x: unknown): string[] => (Array.isArray(x) ? x.filter((v): v is string => typeof v === 'string') : []);

/** The starter loadout as a fresh object, the Fort slot holding the wall where it is open. */
function starterLoadout(fortOpen: boolean): Rec {
  const l = SHOGUN_STARTER_LOADOUT;
  return { units: [...l.units], turrets: [...l.turrets], powers: { ...l.powers }, fort: fortOpen ? SHOGUN_STARTER_WALL : null };
}

export const shogunStep: SaveVersion = {
  v: SHOGUN_SAVE_VERSION,
  summary: 'The Samurai Age: the starter kit at L1, its starter loadout in every preset, and the new Road items on claimed nodes',
  up: (input) => {
    const doc = input as Rec & { v: number };
    if (typeof doc.v === 'number' && doc.v >= SHOGUN_SAVE_VERSION) return doc;
    const flags = isRecord(doc['flags']) ? doc['flags'] : {};
    const fortOpen = flags[FORT_SLOT_FLAG] === true;

    // The starter kit
    const collection: Rec = isRecord(doc['collection']) ? { ...doc['collection'] } : {};
    for (const id of SHOGUN_STARTER_CARDS) if (collection[id] === undefined) collection[id] = { level: 1, copies: 0, isNew: false, foil: 'none' };
    doc['collection'] = collection;
    const powers = strings(doc['powersOwned']);
    const forts = strings(doc['fortsOwned']);
    // What the save owned before this step: the Road catch-up pays Amber for these only.
    const hadPowers = new Set(powers);
    const hadForts = new Set(forts);
    for (const id of SHOGUN_STARTER_POWERS) if (!powers.includes(id)) powers.push(id);
    if (fortOpen && !forts.includes(SHOGUN_STARTER_WALL)) forts.push(SHOGUN_STARTER_WALL);

    // The Road catch-up
    const trophies = isRecord(doc['trophies']) ? doc['trophies'] : {};
    const claimed = new Set((Array.isArray(trophies['roadClaimed']) ? trophies['roadClaimed'] : []).filter((x): x is number => typeof x === 'number'));
    let amber = 0;
    for (const [node, card, kind] of SHOGUN_ROAD_CATCH_UP) {
      if (!claimed.has(node)) continue;
      if (kind === 'fort' && !fortOpen) continue;
      const list = kind === 'power' ? powers : forts;
      const had = kind === 'power' ? hadPowers : hadForts;
      if (had.has(card)) amber += OWNED_ITEM_AMBER;
      else if (!list.includes(card)) list.push(card);
    }
    doc['powersOwned'] = powers;
    doc['fortsOwned'] = forts;
    if (amber > 0) {
      const cur = isRecord(doc['currencies']) ? doc['currencies'] : {};
      doc['currencies'] = { ...cur, amber: (typeof cur['amber'] === 'number' ? cur['amber'] : 0) + amber };
    }

    // The starter loadout in every preset that has none
    if (Array.isArray(doc['warPlans'])) {
      doc['warPlans'] = doc['warPlans'].map((plan: unknown) => {
        if (!isRecord(plan)) return plan;
        const loadouts = isRecord(plan['loadouts']) ? plan['loadouts'] : {};
        if (loadouts[SHOGUN_SAVE_AGE] !== undefined) return plan;
        return { ...plan, loadouts: { ...loadouts, [SHOGUN_SAVE_AGE]: starterLoadout(fortOpen) } };
      });
    }
    doc.v = SHOGUN_SAVE_VERSION;
    return doc;
  },
};
