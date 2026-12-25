/**
 * The shipped Bronze level marks (P3, the second age): every Bronze troop has its three marks, every spot has its kit
 * piece, every mark shows in at least 70% of its idle and walk frames (the visibility floor, crests included), the
 * crests and the ribbons are large enough to read at 1x, and the two Bronze levies wear none, though they draw with the
 * Hoplite's and the Javelineer's sheets.
 */
import { Texture } from 'pixi.js';
import { describe, expect, it } from 'vitest';
import { content } from '@/content';
import { MARKED_AGES } from '@/ui/screens/cardDetail/levelMarks';
import { AtlasAdapter } from '../adapters/atlas';
import { damageSlug } from '../damage/families';
import { LEVY_KEYS } from '../forts';
import { MARKS_AGES, parseMarksBundle } from '../levelMarks/store';
import { frameAt, type MarksBundle } from '../levelMarks/types';
import { UnitLevelMarks } from '../levelMarks/unitMarks';
import { MANIFEST } from '../manifest';
import { createArtProvider } from '../provider';

// read at test time (never bundled into the game)
const files = import.meta.glob<unknown>('/public/art/marks/bronze*.json', { eager: true, import: 'default' });
const bundle = parseMarksBundle(files['/public/art/marks/bronze.json']);
const kitJson = files['/public/art/marks/bronze.kit.hd.json'] as { frames: Record<string, unknown>; meta: { ageborn: { pieces: Record<string, { piece: string }> } } };
const lowJson = files['/public/art/marks/bronze.kit.json'] as { frames: Record<string, unknown> };
// the 20 cards (summons, levies, forts and the dummy are hidden: they wear no marks)
const bronze = Object.values(content.units).filter((u) => u.age === 'bronze' && !('hidden' in u && u.hidden));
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

describe('the shipped Bronze marks', () => {
  it('is one of the marked ages, in the store and on the card alike', () => {
    expect(MARKS_AGES).toContain('bronze');
    expect(MARKED_AGES).toContain('bronze');
  });

  it('has a bundle and both kit pages with the same pieces', () => {
    expect(bundle).not.toBeNull();
    expect(Object.keys(lowJson.frames).sort()).toEqual(Object.keys(kitJson.frames).sort());
    const pieces = new Set(Object.values(kitJson.meta.ageborn.pieces).map((p) => p.piece));
    expect([...pieces].sort()).toEqual(['palm', 'palm_bronze', 'ribbons', 'sprig', 'wreath', 'wreath_long']);
  });

  it('has all 20 Bronze troops, each with a token, a crest and a moving piece the kit has', () => {
    expect(bronze.length).toBe(20);
    const pieces = new Set(Object.values(kitJson.meta.ageborn.pieces).map((p) => p.piece));
    for (const u of bronze) {
      const slug = slugOf(u.id);
      const e = bundle?.units[slug];
      expect(e, slug).toBeDefined();
      expect([...new Set(e?.spots.map((s) => s.tier))].sort((a, b) => a - b), slug).toEqual([4, 7, 10]);
      for (const s of e?.spots ?? []) expect(pieces.has(s.piece), `${slug} ${s.piece}`).toBe(true);
      // every spot is placed in the idle, walk and attack clips
      for (const clip of ['idle', 'walk', 'attack']) for (const s of e?.spots ?? []) expect(e?.clips[clip]?.[s.id]?.n ?? 0, `${slug} ${clip} ${s.id}`).toBeGreaterThan(0);
    }
    expect(Object.keys(bundle?.units ?? {}).length).toBe(20);
  });

  it('wears the age\'s vocabulary: a wreath (or the sprig, or a garland), a palm and the ribbons', () => {
    for (const [slug, e] of Object.entries(bundle?.units ?? {})) {
      expect(['wreath', 'wreath_long', 'sprig'], slug).toContain(e.spots.find((s) => s.tier === 4)?.piece);
      expect(['palm', 'palm_bronze'], slug).toContain(e.spots.find((s) => s.tier === 7)?.piece);
      expect(e.spots.find((s) => s.tier === 10)?.piece, slug).toBe('ribbons');
    }
    // the second forms: the Aulos Piper already wears a laurel wreath; the Scorpion's palm is cast in bronze
    expect(bundle?.units.aulos_piper?.spots.find((s) => s.tier === 4)?.piece).toBe('sprig');
    expect(bundle?.units.scorpion?.spots.find((s) => s.tier === 7)?.piece).toBe('palm_bronze');
  });

  it('keeps each crest one piece of at least 14 lu and each moving piece at least 16 lu, so they read at 1x', () => {
    for (const [slug, e] of Object.entries(bundle?.units ?? {})) {
      const crest = e.spots.filter((s) => s.tier === 7);
      expect(crest.length, slug).toBe(1);
      expect(crest[0]?.size ?? 0, slug).toBeGreaterThanOrEqual(14);
      expect(Math.max(...e.spots.filter((s) => s.tier === 10).map((s) => s.size)), slug).toBeGreaterThanOrEqual(16);
      // a token big enough for its wreath's ring to read at DPR 2
      expect(e.spots.find((s) => s.tier === 4)?.size ?? 0, slug).toBeGreaterThanOrEqual(7.5);
    }
  });

  it('shows every crest in at least 70% of its idle and walk frames (the visibility floor)', () => {
    for (const u of bronze) expect(seenShare(bundle, slugOf(u.id), 7), u.id).toBeGreaterThanOrEqual(0.7);
  });

  it('shows every token and every moving piece in at least 70% of its idle and walk frames', () => {
    for (const u of bronze) {
      expect(seenShare(bundle, slugOf(u.id), 4), `${u.id} token`).toBeGreaterThanOrEqual(0.7);
      expect(seenShare(bundle, slugOf(u.id), 10), `${u.id} ribbons`).toBeGreaterThanOrEqual(0.7);
    }
  });
});

describe('the Bronze levies', () => {
  it('are levies, and the bundle has no entry of their own', () => {
    for (const id of ['citizen_levy', 'slinger_levy']) {
      expect(LEVY_KEYS.has(`unit.${id}`), id).toBe(true);
      expect(bundle?.units[id], id).toBeUndefined();
    }
  });

  it('wear no marks with the marks on, though they draw with a marked Common\'s sheet', () => {
    const g = globalThis as { location?: unknown };
    const saved = g.location;
    g.location = { search: '?dev=1&marks=1' };
    try {
      for (const [common, levy] of [['hoplite', 'citizen_levy'], ['javelineer', 'slinger_levy']] as const) {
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
