/**
 * The sky's code flocks (`extraAmbient`, backdrops/lighting.ts): birds over the ages with air, and none over the
 * Cosmic age's scenes, which are all airless (REVIEW, item 56: a V of star-mantas read as birds, or kites, over Basalt
 * Moon, Ringed Giant and Nebula Shipyard; removed in 89f6c92). The scenes draw their own sky traffic.
 */
import { describe, expect, it } from 'vitest';
import type { AgeId } from '@/contracts/ids';
import { extraAmbient } from '../backdrops/lighting';
import { SCENE_ART, SPACE_SCENES } from '../backdrops/scenes';

/** The flapping flock members of an age's code ambient (the mist banks drift without frames). */
const flocks = (age: AgeId) => extraAmbient(age).filter((s) => s.kind === 'drift' && (s.frames?.length ?? 0) > 0);

describe('the sky flocks (extraAmbient)', () => {
  it('fly over no age whose scenes are all in space', () => {
    for (const [age, space] of Object.entries(SPACE_SCENES) as [AgeId, readonly string[]][]) {
      const all = Object.keys(SCENE_ART[age]);
      if (!all.every((s) => space.includes(s))) continue;
      expect(flocks(age), `${age}: every scene is in space`).toEqual([]);
    }
    expect(flocks('cosmic')).toEqual([]);
  });

  it('still fly over the ages with air', () => {
    for (const age of Object.keys(SCENE_ART) as AgeId[]) {
      if (age === 'cosmic') continue;
      expect(flocks(age).length, age).toBeGreaterThan(0);
    }
  });
});
