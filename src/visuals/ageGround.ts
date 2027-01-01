/**
 * The lane's ground follows the age (DESIGN A11, amended 2026-12-25; item 55 audit 2, art-1). Each half of the lane
 * stands on the ground of the age it shows, picked to suit that age's classic scene, and the two fade across the seam
 * like the backdrop. The arena keeps its identity as weather (`backdrops/ground.ts` `groundAmbient`) and a strip of
 * props along the lane's back verge, never in the walking lane; a verge strip shows only on grounds whose kind takes it
 * (tar seeps belong to soil, beacons to a deck or the Moon).
 *
 * Grounds are pre-rendered by the 3D pipeline (`art/blender/world/scenes/grounds.py`, `public/art/ground/<id>.webp`),
 * the verge strips likewise (`public/art/ground/verge/<arena>.webp`). Six of the grounds are the former arena grounds
 * that suit an age (their file names stay); four were made for the ages that had none.
 *
 * Presentation only: the sim never sees a ground, and the hashes skip it (as backdrops).
 */
import type { AgeId, PendingAgeId } from '@/contracts/ids';

/** Every ground an age half can stand on. */
export const GROUNDS = [
  'stone_trail',
  'bronze_road',
  'kingsmoat',
  'powder_bay',
  'iron_front',
  'neon_harbor',
  'desert_apron',
  'future_promenade',
  'orbital_ring',
  'chrono_rift',
] as const;
export type GroundId = (typeof GROUNDS)[number];

/**
 * What a ground is underfoot: which arena verge strips sit on it, and whether the arena's weather falls on it. `deck`
 * is a station's floor in open space: no weather, and only the space arenas' strip.
 */
export type GroundKind = 'soil' | 'paved' | 'moon' | 'deck';

export const GROUND_KIND: Readonly<Record<GroundId, GroundKind>> = {
  stone_trail: 'soil',
  bronze_road: 'soil',
  kingsmoat: 'soil',
  powder_bay: 'soil',
  iron_front: 'soil',
  neon_harbor: 'paved',
  desert_apron: 'paved',
  future_promenade: 'paved',
  orbital_ring: 'deck',
  chrono_rift: 'moon',
};

/**
 * The ground each age's half stands on: the one that suits its classic scene (Stone's steppe trail, Bronze's road
 * under a Cyclopean wall, Medieval's moat bank, Gunpowder's harbour quay, Industrial's front, Modern's harbour quay,
 * the Future's World's Fair promenade, the Moon's basalt dust). Keyed by art family: in the merged Future (item 15)
 * a half drawn in the Cosmic family's scenes takes its ground through {@link SCENE_GROUND}.
 */
export const AGE_GROUND: Readonly<Record<AgeId | PendingAgeId, GroundId>> = {
  stone: 'stone_trail',
  bronze: 'bronze_road',
  medieval: 'kingsmoat',
  gunpowder: 'powder_bay',
  industrial: 'iron_front',
  modern: 'neon_harbor',
  future: 'future_promenade',
  cosmic: 'chrono_rift',
  // Samurai: a stand-in (Medieval's moat bank, a castle's ground) until the scene kit gives the age its own (6.8)
  shogun: 'kingsmoat',
};

/**
 * Scenes whose place is not their age's classic ground, by scene id (ids are unique across ages and stay the same
 * through the Future and Cosmic merge, so the merged Future's `basalt_moon`, `ringed_giant` and `nebula_shipyard`
 * keep the Moon's grounds): an airbase stands on its apron, a shipyard on its deck.
 */
export const SCENE_GROUND: Readonly<Record<string, GroundId>> = {
  desert_airbase: 'desert_apron',
  nebula_shipyard: 'orbital_ring',
  basalt_moon: 'chrono_rift',
  ringed_giant: 'chrono_rift',
};

/** The ground a half shows for an age and its drawn scene (`classic` or a scene id). */
export function groundOf(age: AgeId, scene?: string | null): GroundId {
  return (scene ? SCENE_GROUND[scene] : undefined) ?? AGE_GROUND[age];
}

/** True for a known ground id. */
export function isGround(id: string): id is GroundId {
  return (GROUNDS as readonly string[]).includes(id);
}

/** The ground kinds each arena's verge strip sits on (the arena ids of `backdrops/ground.ts` ARENAS). */
export const VERGE_ON: Readonly<Record<string, readonly GroundKind[]>> = {
  tar_pits: ['soil'],
  frostfang: ['soil', 'paved'],
  kingsmoat: ['soil'],
  powder_bay: ['soil'],
  iron_front: ['soil', 'paved'],
  neon_harbor: ['soil', 'paved'],
  orbital_ring: ['paved', 'moon', 'deck'],
  chrono_rift: ['paved', 'moon'],
};

/** True when the arena's verge strip shows on this ground. */
export function vergeShows(arena: string, ground: GroundId): boolean {
  return VERGE_ON[arena]?.includes(GROUND_KIND[ground]) ?? false;
}

/** True when the arena's weather (snow, rain, ash) falls on this ground: everywhere but airless space (the Moon, a deck). */
export function weatherFalls(ground: GroundId): boolean {
  return GROUND_KIND[ground] !== 'moon' && GROUND_KIND[ground] !== 'deck';
}

/** The verge strip's frame (lu, y down from the ground line): `grounds.py` VERGE_FRAME, at the ground's px per lu. */
export const VERGE_FRAME = { yTop: -84, height: 64 } as const;
