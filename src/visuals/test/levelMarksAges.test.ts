/**
 * The shipped level marks of the ages after Stone (P3, one age per round): every troop of a marked age has its three
 * marks, every spot has its kit piece, every mark shows in at least 70% of its idle and walk frames (the visibility
 * floor, crests included), the crests and the moving pieces are large enough to read at 1x, and the age's levies wear
 * none, though they draw with a marked Common's sheet. Each age is a row of AGES; Stone has its own tests.
 */
import { Texture } from 'pixi.js';
import { PAUSED_WAVE_IDS } from '../../../tests/fixtures/pausedWave';
import { describe, expect, it } from 'vitest';
import { unmergedContent } from '@/content/drops';
import type { AgeId } from '@/contracts/ids';
import { MARKED_AGES } from '@/ui/screens/cardDetail/levelMarks';
import { AtlasAdapter } from '../adapters/atlas';
import { damageSlug } from '../damage/families';
import { LEVY_KEYS, LEVY_VISUALS } from '../forts';
import { MARKS_AGES, parseMarksBundle } from '../levelMarks/store';
import { frameAt, type MarksBundle } from '../levelMarks/types';
import { UnitLevelMarks } from '../levelMarks/unitMarks';
import { MANIFEST } from '../manifest';
import { createArtProvider } from '../provider';

// Eight ages by name (MERGE15 push 57): this test reads the tables as DESIGN lists them, the Cosmic Age's included;
// once the merge is live, `unmergedContent()` keeps them readable.
const content = unmergedContent();

interface AgeRow {
  age: AgeId;
  /** Every piece on the age's kit page. */
  pieces: string[];
  /** The pieces each tier may use (its main form and its second forms). */
  tiers: Record<4 | 7 | 10, string[]>;
  /** Cards that wear a second form (a card that already wears the tier's main form): [slug, tier, piece]. */
  second: [string, 4 | 7 | 10, string][];
  /** The smallest crest and moving piece (lu) that read at 1x. */
  crestMin: number;
  motionMin: number;
  /** The shortest a moving piece's chain may be at its smallest size class (lu, the sum of its segments' lengths). */
  chainMin: number;
}

const AGES: AgeRow[] = [
  {
    age: 'bronze',
    pieces: ['palm', 'palm_bronze', 'ribbons', 'sprig', 'wreath', 'wreath_long'],
    tiers: { 4: ['wreath', 'wreath_long', 'sprig'], 7: ['palm', 'palm_bronze'], 10: ['ribbons'] },
    // the Aulos Piper already wears a laurel wreath; the Scorpion's palm is cast in bronze
    second: [['aulos_piper', 4, 'sprig'], ['scorpion', 7, 'palm_bronze']],
    crestMin: 14,
    motionMin: 16,
    chainMin: 16,
  },
  {
    age: 'medieval',
    pieces: ['crest', 'favour', 'favour_long', 'mantling'],
    tiers: { 4: ['favour', 'favour_long'], 7: ['crest'], 10: ['mantling'] },
    second: [],
    crestMin: 16,
    motionMin: 18,
    // the mantling is one long, narrow cloth (review FIX: a short wide lobe read as a pine cone)
    chainMin: 20,
  },
  {
    age: 'gunpowder',
    pieces: ['aiguillette', 'anchor', 'belt_plate', 'gorget', 'hackle', 'sash'],
    tiers: { 4: ['gorget', 'belt_plate'], 7: ['hackle', 'anchor'], 10: ['sash', 'aiguillette'] },
    // the Wall Gunner already wears a gorget; the Voltigeurs', the Grenadier's and the Mesmerist's hats already carry a
    // feather; the Corsair, the Voltigeurs and the Grand Marshal already wear a sash
    second: [
      ['wall_gunner', 4, 'belt_plate'],
      ['voltigeurs', 7, 'anchor'],
      ['grenadier', 7, 'anchor'],
      ['mesmerist', 7, 'anchor'],
      ['corsair', 10, 'aiguillette'],
      ['voltigeurs', 10, 'aiguillette'],
      ['grand_marshal', 10, 'aiguillette'],
    ],
    crestMin: 14,
    motionMin: 18,
    chainMin: 16,
  },
  {
    age: 'industrial',
    pieces: ['cog', 'goggles', 'medal', 'scarf'],
    tiers: { 4: ['medal'], 7: ['goggles', 'cog'], 10: ['scarf'] },
    // goggles or spectacles already: the cog; a machine: the cog as its finial (a troop with its own neckerchief wears
    // the ace's scarf round its hat instead of at the collar: same piece, another spot)
    second: [
      ['harpoon_gunner', 7, 'cog'],
      ['sapper', 7, 'cog'],
      ['dispatch_rider', 7, 'cog'],
      ['steam_driller', 7, 'cog'],
      ['spark_scientist', 7, 'cog'],
      ['clockwork_tinker', 7, 'cog'],
      ['land_dreadnought', 7, 'cog'],
      ['armoured_car', 7, 'cog'],
      ['armoured_train', 7, 'cog'],
      ['steam_golem', 7, 'cog'],
      ['steam_tractor', 7, 'cog'],
    ],
    crestMin: 14,
    motionMin: 18,
    chainMin: 16,
  },
  {
    age: 'modern',
    pieces: ['cape', 'foliage', 'patch', 'scrim'],
    tiers: { 4: ['patch'], 7: ['scrim', 'foliage'], 10: ['cape'] },
    // a machine or a plane takes the lashed foliage as its crest, and so does the Ghillie Sniper, who already wears
    // foliage on his hood
    second: [
      ['ghillie_sniper', 7, 'foliage'],
      ['tankette', 7, 'foliage'],
      ['assault_gun', 7, 'foliage'],
      ['behemoth_tank', 7, 'foliage'],
      ['bulldozer', 7, 'foliage'],
      ['gyrocopter', 7, 'foliage'],
      ['dive_bomber', 7, 'foliage'],
      ['sky_fortress', 7, 'foliage'],
    ],
    crestMin: 14,
    motionMin: 18,
    chainMin: 20,
  },
  {
    age: 'future',
    pieces: ['fin', 'hardlight', 'stripe', 'vane'],
    tiers: { 4: ['stripe'], 7: ['fin', 'vane'], 10: ['hardlight'] },
    // the machines take the hardlight vane as their finial, and so does the Photon Knight, who already wears a crest
    second: [
      ['photon_knight', 7, 'vane'],
      ['repair_drone', 7, 'vane'],
      ['walker_mech', 7, 'vane'],
      ['crab_mech', 7, 'vane'],
      ['particle_cannon', 7, 'vane'],
      ['drone_carrier', 7, 'vane'],
    ],
    crestMin: 14,
    motionMin: 18,
    chainMin: 18,
  },
  {
    age: 'cosmic',
    pieces: ['chimes', 'shards', 'spire', 'stud'],
    tiers: { 4: ['stud'], 7: ['shards', 'spire'], 10: ['chimes'] },
    // a troop whose head already grows crystal or wears a crest takes the crystal spire, and so do the machines
    second: [
      ['star_legionnaire', 7, 'spire'],
      ['crystal_guard', 7, 'spire'],
      ['asteroid_golem', 7, 'spire'],
      ['hover_tank', 7, 'spire'],
      ['star_fighter', 7, 'spire'],
    ],
    crestMin: 14,
    motionMin: 18,
    chainMin: 18,
  },
];

// read at test time (never bundled into the game)
const files = import.meta.glob<unknown>('/public/art/marks/*.json', { eager: true, import: 'default' });
type KitJson = {
  frames: Record<string, unknown>;
  meta: { ageborn: { pieces: Record<string, { piece: string; tier: number; lu: number; seg?: number; len?: number }> } };
};
const slugOf = (id: string): string => damageSlug(MANIFEST[`unit.${id}`]?.source ?? '');

/** The share of a spot's idle and walk frames it shows in (visibility >= 70: the runtime draws it at least 78% opaque). */
function seenShare(b: MarksBundle | null, slug: string, tier: number): number {
  const e = b?.units[slug];
  const spot = e?.spots.find((s) => s.tier === tier);
  let seen = 0;
  let all = 0;
  for (const clip of ['idle', 'walk']) {
    const p = e?.clips[clip]?.[spot?.id ?? ''];
    for (let i = 0; i < (p?.n ?? 0); i++) {
      all++;
      if ((frameAt(p, i)?.[4] ?? 0) >= 70) seen++;
    }
  }
  return all > 0 ? seen / all : 0;
}

for (const row of AGES) {
  const { age } = row;
  const bundle = parseMarksBundle(files[`/public/art/marks/${age}.json`]);
  const kitJson = files[`/public/art/marks/${age}.kit.hd.json`] as KitJson | undefined;
  const lowJson = files[`/public/art/marks/${age}.kit.json`] as { frames: Record<string, unknown> } | undefined;
  const kitPieces = new Set(Object.values(kitJson?.meta.ageborn.pieces ?? {}).map((p) => p.piece));
  // the 20 cards (summons, levies, forts and the dummy are hidden: they wear no marks)
  // a card the release gate holds back has no marks yet (the Legion once drop 1 is live; tests/fixtures/pausedWave.ts)
  const troops = Object.values(content.units).filter((u) => u.age === age && !('hidden' in u && u.hidden) && !PAUSED_WAVE_IDS.has(u.id));

  describe(`the shipped ${age} marks`, () => {
    it('is one of the marked ages, in the store and on the card alike', () => {
      expect(MARKS_AGES).toContain(age);
      expect(MARKED_AGES).toContain(age);
    });

    it('has a bundle and both kit pages with the same pieces', () => {
      expect(bundle).not.toBeNull();
      expect(Object.keys(lowJson?.frames ?? {}).sort()).toEqual(Object.keys(kitJson?.frames ?? { x: 1 }).sort());
      expect([...kitPieces].sort()).toEqual(row.pieces);
    });

    it('has all 20 troops, each with a token, a crest and a moving piece the kit has', () => {
      expect(troops.length).toBe(20);
      for (const u of troops) {
        const slug = slugOf(u.id);
        const e = bundle?.units[slug];
        expect(e, slug).toBeDefined();
        expect([...new Set(e?.spots.map((s) => s.tier))].sort((a, b) => a - b), slug).toEqual([4, 7, 10]);
        for (const s of e?.spots ?? []) expect(kitPieces.has(s.piece), `${slug} ${s.piece}`).toBe(true);
        // every spot is placed in the idle, walk and attack clips
        for (const clip of ['idle', 'walk', 'attack']) for (const s of e?.spots ?? []) expect(e?.clips[clip]?.[s.id]?.n ?? 0, `${slug} ${clip} ${s.id}`).toBeGreaterThan(0);
      }
      expect(Object.keys(bundle?.units ?? {}).length).toBe(20);
    });

    it('wears the age\'s vocabulary, with its second forms where a card already wears the main one', () => {
      for (const [slug, e] of Object.entries(bundle?.units ?? {})) {
        for (const tier of [4, 7, 10] as const) expect(row.tiers[tier], `${slug} L${tier}`).toContain(e.spots.find((s) => s.tier === tier)?.piece);
      }
      for (const [slug, tier, piece] of row.second) expect(bundle?.units[slug]?.spots.find((s) => s.tier === tier)?.piece, slug).toBe(piece);
    });

    it(`keeps each crest one piece of at least ${row.crestMin} lu and each moving piece at least ${row.motionMin} lu, so they read at 1x`, () => {
      for (const [slug, e] of Object.entries(bundle?.units ?? {})) {
        const crest = e.spots.filter((s) => s.tier === 7);
        expect(crest.length, slug).toBe(1);
        expect(crest[0]?.size ?? 0, slug).toBeGreaterThanOrEqual(row.crestMin);
        expect(Math.max(...e.spots.filter((s) => s.tier === 10).map((s) => s.size)), slug).toBeGreaterThanOrEqual(row.motionMin);
        // a token big enough for its shape to read at DPR 2
        expect(e.spots.find((s) => s.tier === 4)?.size ?? 0, slug).toBeGreaterThanOrEqual(7.5);
      }
    });

    it('keeps every token inside the Lv 4 rule: 7.5 to 14 lu, and well under its crest', () => {
      // the rule (review, phase 2 round 1): 7.5-10 lu on a troop, 12-14 on a beast or machine, its drawn area at most
      // half its crest's (measured on the DPR 2 sheets; here the sizes' bound: under 0.72 of the crest's long side)
      for (const [slug, e] of Object.entries(bundle?.units ?? {})) {
        const tok = e.spots.find((s) => s.tier === 4)?.size ?? 0;
        const crest = e.spots.find((s) => s.tier === 7)?.size ?? 1;
        expect(tok, slug).toBeLessThanOrEqual(14);
        expect(tok / crest, slug).toBeLessThan(0.72);
      }
    });

    it(`hangs every moving piece on a chain of at least ${row.chainMin} lu`, () => {
      const pieces = Object.values(kitJson?.meta.ageborn.pieces ?? {}).filter((p) => p.tier === 10);
      const byPiece = new Map<string, Map<number, number>>();
      for (const p of pieces) {
        const m = byPiece.get(p.piece) ?? new Map<number, number>();
        m.set(p.lu, (m.get(p.lu) ?? 0) + (p.len ?? 0));
        byPiece.set(p.piece, m);
      }
      expect(byPiece.size).toBeGreaterThan(0);
      for (const [piece, m] of byPiece) {
        const smallest = Math.min(...m.keys());
        expect(m.get(smallest) ?? 0, piece).toBeGreaterThanOrEqual(row.chainMin);
      }
    });

    it('shows every crest in at least 70% of its idle and walk frames (the visibility floor)', () => {
      for (const u of troops) expect(seenShare(bundle, slugOf(u.id), 7), u.id).toBeGreaterThanOrEqual(0.7);
    });

    it('shows every token and every moving piece in at least 70% of its idle and walk frames', () => {
      for (const u of troops) {
        expect(seenShare(bundle, slugOf(u.id), 4), `${u.id} token`).toBeGreaterThanOrEqual(0.7);
        expect(seenShare(bundle, slugOf(u.id), 10), `${u.id} moving piece`).toBeGreaterThanOrEqual(0.7);
      }
    });
  });

  const levies = LEVY_VISUALS.filter((l) => l.age === age);
  describe(`the ${age} levies`, () => {
    it('are levies, and the bundle has no entry of their own', () => {
      expect(levies.length).toBeGreaterThan(0);
      for (const { id } of levies) {
        expect(LEVY_KEYS.has(`unit.${id}`), id).toBe(true);
        expect(bundle?.units[id], id).toBeUndefined();
      }
    });

    it('wear no marks with the marks on, though they draw with a marked Common\'s sheet', () => {
      const g = globalThis as { location?: unknown };
      const saved = g.location;
      g.location = { search: '?dev=1&marks=1' };
      try {
        for (const { id: levy, infantry: common } of levies) {
          const def = MANIFEST[`unit.${common}`];
          if (!def) throw new Error(common);
          const art = createArtProvider({ warn: () => {} });
          const a = new AtlasAdapter({ entries: () => [def], decor: art.procedural.baker });
          const frames = (n: number): Texture[] => Array.from({ length: n }, () => new Texture());
          a.register(def.source, {
            luPerUnit: 1,
            heightLu: def.heightLu,
            animations: { idle: frames(2), walk: frames(2), attack: frames(2), hit: frames(1), die: frames(1) },
            clips: {
              idle: { durationsMs: [100, 100], loop: true },
              walk: { durationsMs: [100, 100], loop: true, naturalSpeedLuPerS: 60 },
              attack: { durationsMs: [100, 100], impactAt: 0.5 },
              hit: { durationsMs: [100] },
              die: { durationsMs: [100], hideUnitAtMs: 100 },
            },
          });
          const marksOf = (key: string): unknown =>
            (a.createUnit({ key, def, side: 0, teamPreset: 'default', seed: 3 }) as unknown as { lvl: unknown }).lvl;
          expect(marksOf(`unit.${common}`), common).toBeInstanceOf(UnitLevelMarks);
          expect(marksOf(`unit.${levy}`), levy).toBeNull();
        }
      } finally {
        g.location = saved;
      }
    });
  });
}
