/**
 * Item 15 (design 3.7): the art family of a card. Live, every card is drawn in its content age; in the merged build
 * the ex-Cosmic cards keep their Cosmic art while their content age is the Future, and every card of the merged
 * Future has a manifest entry.
 */
import { describe, expect, it } from 'vitest';
import type { AgeId, CardId } from '@/contracts';
import { content, type Content } from '@/content';
import { contentFor } from '@/content/drops';
import { artAgeOf, artAgesFor } from '../artAge';
import { MANIFEST } from '../manifest';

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
