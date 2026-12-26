/**
 * The stand-in General looks' release gate (CLAUDE.md "no AI tells": placeholders are tagged and blocked from a
 * release). Lady Angler's portrait is a tagged stand-in while the Samurai Age is a preview (item 15, 7.1); the moment
 * `SHOGUN_LIVE` turns on, this test fails until the art round has drawn her and her stand-in is gone.
 */
import { describe, expect, it } from 'vitest';
import { avatar } from '@/content/raw/avatar';
import { SHOGUN_LIVE } from '@/content/raw/shogun';
import { generalLook, PLACEHOLDER_GENERAL_LOOKS, randomStarterLook } from '../look';

describe('stand-in General looks', () => {
  it('blocks SHOGUN_LIVE while any General wears a placeholder look', () => {
    const open = Object.entries(PLACEHOLDER_GENERAL_LOOKS)
      .filter(([, v]) => v.placeholder)
      .map(([id]) => id);
    expect(SHOGUN_LIVE ? open : [], 'placeholder General looks still stand while SHOGUN_LIVE is on').toEqual([]);
  });

  it('gives Lady Angler her stand-in, the same for every seed, and never a random Commander face', () => {
    const a = generalLook('angler', 1);
    expect(generalLook('angler', 99)).toEqual(a);
    expect(a).toEqual(PLACEHOLDER_GENERAL_LOOKS['angler']!.look);
    expect(a).not.toEqual(randomStarterLook(1));
  });

  it('keeps Lady Angler to 7.1\'s hair guard: long hair, no bun and no topknot (Edo looks, the geisha cliché)', () => {
    const hair = PLACEHOLDER_GENERAL_LOOKS['angler']!.look.parts.hair;
    expect(['hair_bun', 'hair_topknot']).not.toContain(hair);
    expect(hair).toBe('hair_long');
  });

  it('draws each stand-in from starter parts that exist, with tints in range, and no sun field', () => {
    const parts = new Map(avatar.parts.map((p) => [p.id, p]));
    for (const [id, v] of Object.entries(PLACEHOLDER_GENERAL_LOOKS)) {
      expect(avatar.generals[id], `${id} has a drawn look; drop its stand-in`).toBeUndefined();
      for (const [slot, part] of Object.entries(v.look.parts)) {
        expect(parts.get(part!)?.slot, `${id} ${slot} ${part}`).toBe(slot);
        expect(parts.get(part!)?.rarity, `${id} ${part}`).toBe('starter');
      }
      expect(v.look.parts.background).not.toBe('bg_sun');
      const t = avatar.tints;
      expect(v.look.tints.skin).toBeLessThan(t.skin);
      expect(v.look.tints.hair).toBeLessThan(t.hair);
      expect(v.look.tints.eyes).toBeLessThan(t.eyes);
      expect(v.look.tints.cloth).toBeLessThan(t.cloth);
    }
  });
});
