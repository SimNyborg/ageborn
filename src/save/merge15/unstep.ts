/**
 * The way back from the Future and Cosmic merge (MERGE15 push 57; the lead's ruling on push 56: a fix-forward build,
 * never a revert). **Prepared, not registered:** it is appended to `migrations/index.ts` only in a build that turns the
 * merge off again after the merge's step went live (`MERGE15_LIVE` back to false). Such a build keeps the merge's step
 * and adds this one after it, so a save that was merged comes back to eight ages and keeps playing and saving, where a
 * plain revert would read it as too new and save nothing.
 *
 * Per preset:
 *
 * - **The Future loadout** gives back every ex-Cosmic card the merge put into it (their slots become empty); the Future
 *   cards stay where the player put them.
 * - **The Cosmic loadout** is the merge's note (`legacyCosmic`) where there is one: the deck the player built. Else it
 *   is rebuilt from the Cosmic cards the Future gave back, then the Cosmic starter cards the player owns, each in its own
 *   kind of slot and never twice (the Fort slot, where open, takes a given-back fort, else the Cosmic wall). The note
 *   goes.
 *
 * Equips: a Cosmic scene or Cosmic base skin the merge moved onto the Future goes back to the Cosmic Age where that age
 * wears its classic, else it is dropped and stays owned. Unopened capsules keep `age: 'future'` (a Future Age Capsule
 * is valid in eight ages too); owned cards, skins and War Path stars are untouched.
 *
 * The save package may not read the content (B2), so the Cosmic ids are frozen here; a test holds them equal to the
 * eight-age content. Idempotent: a doc whose presets have a Cosmic loadout and no note passes through but for `v`.
 */
import type { SaveVersion } from '../migrations/types';
import { FORT_SLOT_FLAG } from '../migrations/v11';
import { COSMIC_STARTER_LOADOUT, MERGED_FUTURE_TROOP_ORDER } from './step';

/** The Cosmic Age's troops: the merged Future's rows after the Future's own twenty. Frozen. */
export const COSMIC_TROOPS: readonly string[] = Object.freeze(MERGED_FUTURE_TROOP_ORDER.slice(20));
/** The Cosmic Age's turrets, powers and forts in the eight-age content. Frozen. */
export const COSMIC_TURRETS: readonly string[] = Object.freeze(['ion_turret', 'starburst_gun', 'starfall_battery', 'tachyon_lance', 'shard_spitter', 'event_horizon']);
export const COSMIC_POWERS: readonly string[] = Object.freeze(['starfall', 'comet_run', 'singularity', 'solar_flare', 'pulsar_pulse', 'warp_strike', 'meteor_drizzle', 'ion_cannon']);
export const COSMIC_FORTS: readonly string[] = Object.freeze(['void_rampart', 'ion_spire', 'warp_barracks', 'void_mine', 'star_bulwark', 'stardust_snare']);
/** The Cosmic Age's scenes and cosmetic base skins (equip keys). Frozen. */
export const COSMIC_EQUIPS: readonly string[] = Object.freeze(['scene.ringed_giant', 'scene.nebula_shipyard', 'baseSkin.nebula_ark', 'baseSkin.asteroid_citadel', 'baseSkin.solar_sail_ark']);

type Rec = Record<string, unknown>;

const isRecord = (x: unknown): x is Rec => x !== null && typeof x === 'object' && !Array.isArray(x);
const isId = (x: unknown): x is string => typeof x === 'string' && x.length > 0;
const ids = (x: unknown): (string | null)[] => (Array.isArray(x) ? x.map((v) => (isId(v) ? v : null)) : []);
const cosmicCard = (id: string): boolean => COSMIC_TROOPS.includes(id) || COSMIC_TURRETS.includes(id) || COSMIC_POWERS.includes(id) || COSMIC_FORTS.includes(id);

function ownsCard(doc: Rec, id: string): boolean {
  const c = isRecord(doc['collection']) ? doc['collection'][id] : undefined;
  return isRecord(c) && typeof c['level'] === 'number' && c['level'] >= 1;
}
const ownsIn = (doc: Rec, list: string, id: string): boolean => Array.isArray(doc[list]) && (doc[list] as unknown[]).includes(id);
const fortOpen = (doc: Rec): boolean => isRecord(doc['flags']) && doc['flags'][FORT_SLOT_FLAG] === true;

/** `n` slots: `first` in order, then `fill` where owned, never twice. */
function slots(n: number, first: string[], fill: readonly string[], owned: (id: string) => boolean): (string | null)[] {
  const out: string[] = [];
  for (const id of [...first, ...fill.filter(owned)]) if (out.length < n && !out.includes(id)) out.push(id);
  return Array.from({ length: n }, (_, i) => out[i] ?? null);
}

/** One preset: the Future gives its Cosmic cards back, the Cosmic loadout comes back, the note goes. */
function unmergePreset(doc: Rec, preset: Rec): Rec {
  const loadouts = preset['loadouts'];
  if (!isRecord(loadouts)) return preset;
  const note = preset['legacyCosmic'];
  if (isRecord(loadouts['cosmic']) && note === undefined) return preset;
  const future = isRecord(loadouts['future']) ? loadouts['future'] : null;
  const back = { units: [] as string[], turrets: [] as string[], home: null as string | null, field: null as string | null, fort: null as string | null };
  let nextFuture: Rec | null = null;
  if (future) {
    const units = ids(future['units']).map((id) => (id !== null && cosmicCard(id) ? (back.units.push(id), null) : id));
    const turrets = ids(future['turrets']).map((id) => (id !== null && cosmicCard(id) ? (back.turrets.push(id), null) : id));
    const fp = isRecord(future['powers']) ? future['powers'] : {};
    const powers: Rec = { ...fp };
    for (const k of ['home', 'field'] as const) {
      const id = fp[k];
      if (isId(id) && cosmicCard(id)) {
        back[k] = id;
        powers[k] = null;
      }
    }
    const fort = isId(future['fort']) && cosmicCard(future['fort']) ? ((back.fort = future['fort']), null) : (future['fort'] ?? null);
    nextFuture = { ...future, units, turrets, powers, fort };
  }
  const st = COSMIC_STARTER_LOADOUT;
  const unitCount = future ? ids(future['units']).length || 7 : 7;
  const cosmic: Rec = isRecord(note)
    ? note
    : {
        units: slots(unitCount, back.units, st.units, (id) => ownsCard(doc, id)),
        turrets: slots(2, back.turrets, st.turrets, (id) => ownsCard(doc, id)),
        powers: {
          home: back.home ?? (ownsIn(doc, 'powersOwned', st.powers.home) ? st.powers.home : null),
          field: back.field ?? (ownsIn(doc, 'powersOwned', st.powers.field) ? st.powers.field : null),
        },
        // The Fort slot, where it is open, takes the given-back fort, else the age's wall (save v11's rule).
        fort: back.fort ?? (fortOpen(doc) && ownsIn(doc, 'fortsOwned', st.fort) ? st.fort : null),
      };
  const { legacyCosmic: _note, ...rest } = preset;
  void _note;
  return { ...rest, loadouts: { ...loadouts, ...(nextFuture ? { future: nextFuture } : {}), cosmic } };
}

/** An age-keyed equip map: a Cosmic item on the Future goes back to the Cosmic Age where it wears its classic. */
function moveBack(m: Rec): Rec {
  const f = m['future'];
  if (!isId(f) || !COSMIC_EQUIPS.includes(f)) return m;
  const { future: _f, ...rest } = m;
  void _f;
  if (rest['cosmic'] === undefined) rest['cosmic'] = f;
  return rest;
}

/** The step back at version `v` (its place in the chain). */
export function unmerge15Step(v: number): SaveVersion {
  return {
    v,
    summary: 'The way back from the Future and Cosmic merge: the Cosmic loadout returns per preset, Cosmic equips go back',
    up: (input) => {
      const doc = input as Rec & { v: number };
      if (Array.isArray(doc['warPlans'])) doc['warPlans'] = doc['warPlans'].map((p) => (isRecord(p) ? unmergePreset(doc, p) : p));
      const cos = doc['cosmetics'];
      if (isRecord(cos) && isRecord(cos['equipped'])) {
        const eq: Rec = { ...cos['equipped'] };
        if (isRecord(eq['scenes'])) eq['scenes'] = moveBack(eq['scenes']);
        if (isRecord(eq['baseSkins'])) eq['baseSkins'] = moveBack(eq['baseSkins']);
        doc['cosmetics'] = { ...cos, equipped: eq };
      }
      return { ...doc, v };
    },
  };
}
