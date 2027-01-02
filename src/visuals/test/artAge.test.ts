/**
 * Item 15 (design 3.7): the art family of a card. Live, every card is drawn in its content age; in the merged build
 * the ex-Cosmic cards keep their Cosmic art while their content age is the Future, and every card of the merged
 * Future has a manifest entry.
 */
import { describe, expect, it } from 'vitest';
import type { AgeId, CardId } from '@/contracts';
import { type Content } from '@/content';
import { unmergedContent } from '@/content/drops';
import { contentFor } from '@/content/drops';
import { artAgeOf, artAgesFor } from '../artAge';
import { BASE_ALIASES, MANIFEST } from '../manifest';
import { drawnScene, isSpaceScene, sceneArtAge, sceneDir } from '../backdrops/scenes';

// Eight ages by name (MERGE15 push 57): this test reads the tables as DESIGN lists them, the Cosmic Age's included;
// once the merge is live, `unmergedContent()` keeps them readable.
const content = unmergedContent();

const merged = contentFor({ signatures: 0, merge15: true });
const cards = (c: Content): { id: CardId; age: AgeId; visualId: string }[] => [...Object.values(c.units), ...Object.values(c.turrets), ...Object.values(c.forts)];

describe('artAgeOf (item 15)', () => {
  it('live: every card is drawn in its content age', () => {
    for (const d of cards(content)) expect(artAgeOf(d), d.id).toBe(d.age);
    expect(artAgesFor(['future'], cards(content))).toEqual(['future']);
  });

  it('merged: exactly the cards live content lists as Cosmic (and the Ride-Along, the Lens Ranger\'s clone) keep the Cosmic art', () => {
    const wasCosmic = new Set([...cards(content).filter((d) => d.age === 'cosmic').map((d) => d.id), 'ride_along']);
    for (const d of cards(merged)) {
      expect(d.age, d.id).not.toBe('cosmic');
      expect(artAgeOf(d), d.id).toBe(wasCosmic.has(d.id) ? 'cosmic' : d.age);
    }
    expect(artAgesFor(['future'], cards(merged))).toEqual(['future', 'cosmic']);
    expect(artAgesFor(['stone'], cards(merged))).toEqual(['stone']);
  });

  it('merged: every Future card has a manifest entry', () => {
    for (const d of cards(merged)) if (d.age === 'future') expect(MANIFEST[d.visualId], d.visualId).toBeDefined();
  });
});

describe('the merged Future\'s looks drawn from the Cosmic art (3.7)', () => {
  it('every free scene and every scene item of the merged Future has art, the Cosmic ones from the Cosmic folders', () => {
    const ids = [
      ...(merged.cosmetics.freeLooks?.scenes.future ?? []).map((l) => l.id),
      ...merged.cosmetics.collections.items.filter((x) => x.collection === 'scene' && x.age === 'future').map((x) => x.id),
    ];
    expect(ids).toContain('basalt_moon');
    for (const id of ids) expect(sceneDir('future', id), id).not.toBeNull();
    expect(sceneDir('future', 'basalt_moon')).toBe(sceneDir('cosmic', 'classic'));
    expect(sceneDir('future', 'ringed_giant')).toBe(sceneDir('cosmic', 'ringed_giant'));
    expect(drawnScene('future', 'basalt_moon')).toBe('basalt_moon');
    expect(isSpaceScene('future', 'scene.basalt_moon')).toBe(true);
    expect(isSpaceScene('future', null)).toBe(false);
    // the stand-in painted while its layers load is the Cosmic's, not the City's
    expect(sceneArtAge('future', 'basalt_moon')).toBe('cosmic');
    expect(sceneArtAge('future', 'classic')).toBe('future');
    expect(sceneArtAge('cosmic', 'classic')).toBe('cosmic');
    // the live ages keep their own scenes
    expect(sceneDir('future', 'skyway_metropolis')).toBe('art/backdrops/future/skyway_metropolis/');
  });

  it('every free base and base skin of the merged Future has a manifest entry, the Cosmic ones drawing the Cosmic\'s', () => {
    const ids = [
      ...(merged.cosmetics.freeLooks?.bases.future ?? []).map((l) => l.id),
      ...merged.cosmetics.collections.items.filter((x) => x.collection === 'baseSkin' && x.age === 'future').map((x) => x.id),
    ];
    expect(ids).toContain('star_ark');
    for (const id of ids) expect(MANIFEST[`base.future@${id}`], id).toBeDefined();
    // the Cosmic art at the Future base's size and anchors
    for (const [to, from] of Object.entries(BASE_ALIASES)) {
      const d = MANIFEST[to]!;
      expect({ ...d, anchors: null, heightLu: 0, team: null }, to).toEqual({ ...MANIFEST[from], anchors: null, heightLu: 0, team: null });
      expect(d.anchors, to).toEqual(MANIFEST['base.future']?.anchors);
      expect(d.heightLu, to).toBe(MANIFEST['base.future']?.heightLu);
    }
  });
});
