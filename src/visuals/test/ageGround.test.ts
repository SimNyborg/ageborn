/**
 * The lane ground follows the age (art-1, item 55 audit 2): every age stands on a ground of its own family, the
 * scenes that are a different place keep theirs, the arena's verge strip sits only on grounds that take it, and the
 * per-half ground pieces cross-fade at the seam like the layers above.
 */
import { describe, expect, it } from 'vitest';
import type { AgeId } from '@/contracts/ids';
import { AGE_GROUND, GROUND_KIND, GROUNDS, groundOf, isGround, SCENE_GROUND, VERGE_ON, vergeShows, weatherFalls } from '../ageGround';
import { ARENAS } from '../backdrops/ground';
import { groundImageUrl, groundLookKey, groundPieces, vergeImageUrl } from '../adapters/procedural/backdropView';

const FILES = new Set(Object.keys(import.meta.glob('/public/art/ground/**/*.webp', { query: '?url', import: 'default' })));
const AGES: readonly AgeId[] = ['stone', 'bronze', 'medieval', 'gunpowder', 'industrial', 'modern', 'future', 'cosmic'];

describe('the age ground', () => {
  it('gives every age a ground of its own, eight in all', () => {
    const grounds = AGES.map((a) => AGE_GROUND[a]);
    expect(new Set(grounds).size).toBe(AGES.length);
    for (const g of grounds) expect(isGround(g)).toBe(true);
  });

  it('has a pre-rendered image for every ground and a verge strip for every arena', () => {
    for (const g of GROUNDS) expect(FILES.has(`/public/${groundImageUrl(g)}`), g).toBe(true);
    for (const a of ARENAS) expect(FILES.has(`/public/${vergeImageUrl(a)}`), a).toBe(true);
  });

  it('keeps the place of a scene that is not its age classic ground (airbase apron, shipyard deck, the Moon)', () => {
    expect(groundOf('modern', 'desert_airbase')).toBe('desert_apron');
    expect(groundOf('modern', 'monsoon_river')).toBe('neon_harbor');
    expect(groundOf('cosmic', 'nebula_shipyard')).toBe('orbital_ring');
    expect(groundOf('cosmic', 'classic')).toBe('chrono_rift');
    // the merged Future (item 15): the Moon's scenes keep the Moon's ground under the Future's age id
    expect(groundOf('future', 'basalt_moon')).toBe('chrono_rift');
    expect(groundOf('future', 'ringed_giant')).toBe('chrono_rift');
    expect(groundOf('future', null)).toBe('future_promenade');
    for (const g of Object.values(SCENE_GROUND)) expect(isGround(g)).toBe(true);
  });

  it('shows an arena verge strip only on the grounds that take it, and no weather in space', () => {
    for (const a of ARENAS) expect(VERGE_ON[a], a).toBeDefined();
    // tar seeps belong to soil, never a paved quay or the Moon's dust
    expect(vergeShows('tar_pits', 'stone_trail')).toBe(true);
    expect(vergeShows('tar_pits', 'neon_harbor')).toBe(false);
    expect(vergeShows('tar_pits', 'chrono_rift')).toBe(false);
    // beacons stand on a deck or the Moon, not in a meadow
    expect(vergeShows('orbital_ring', 'chrono_rift')).toBe(true);
    expect(vergeShows('orbital_ring', 'kingsmoat')).toBe(false);
    expect(vergeShows('orbital_ring', 'orbital_ring')).toBe(true);
    // a station's deck in open space: no snow drifts, no rain, no tar
    for (const a of ARENAS) if (a !== 'orbital_ring') expect(vergeShows(a, 'orbital_ring'), a).toBe(false);
    expect(vergeShows('nowhere', 'kingsmoat')).toBe(false);
    for (const g of GROUNDS) expect(weatherFalls(g)).toBe(GROUND_KIND[g] !== 'moon' && GROUND_KIND[g] !== 'deck');
    expect(weatherFalls('orbital_ring')).toBe(false);
  });
});

describe('the per-half ground pieces', () => {
  const regions = [
    { age: 'stone' as AgeId, x0: 0, x1: 600 },
    { age: 'bronze' as AgeId, x0: 600, x1: 1200 },
  ];

  it('cross-fades two grounds at the seam', () => {
    const pieces = groundPieces(regions, 600, (r) => ({ ground: AGE_GROUND[r.age] }));
    const keys = new Set(pieces.map((p) => p.key));
    expect(keys).toEqual(new Set(['stone_trail', 'bronze_road']));
    // the lane is covered end to end, with partial pieces only around the seam
    expect(Math.min(...pieces.map((p) => p.x0))).toBe(0);
    expect(Math.max(...pieces.map((p) => p.x1))).toBe(1200);
    for (const p of pieces.filter((q) => q.alpha < 1)) expect(p.x0 > 0 && p.x1 < 1200).toBe(true);
    expect(pieces.some((p) => p.alpha < 1)).toBe(true);
  });

  it('draws one piece where both halves stand on one ground, and none where a look is missing', () => {
    const one = groundPieces(regions, 600, () => ({ ground: 'kingsmoat' }));
    expect(one).toHaveLength(1);
    expect(one[0]).toMatchObject({ key: 'kingsmoat', x0: 0, x1: 1200, alpha: 1 });
    const verge = groundPieces(regions, 600, (r) => (r.age === 'stone' ? { ground: 'stone_trail' } : null));
    expect(verge.every((p) => p.key === 'stone_trail')).toBe(true);
    expect(Math.max(...verge.map((p) => p.x1))).toBeLessThan(1200);
  });

  it('keys a themed or space ground apart from the plain one', () => {
    expect(groundLookKey({ ground: 'chrono_rift' })).toBe('chrono_rift');
    expect(groundLookKey({ ground: 'chrono_rift', skin: 'backdrop.winterfall', space: true })).toBe('chrono_rift@backdrop.winterfall~space');
  });
});
