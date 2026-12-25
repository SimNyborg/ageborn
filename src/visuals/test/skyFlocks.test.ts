/**
 * The code ambient's air life (`extraAmbient`, backdrops/lighting.ts): flocks and mist banks over the ages with air,
 * and none over the Cosmic age's scenes, which are all in space (REVIEW, item 56: a V of star-mantas read as birds, or
 * kites, over Basalt Moon, Ringed Giant and Nebula Shipyard, removed in 89f6c92; drifting mist in a vacuum is a logic
 * tell, removed in POLISH job 12). The scenes draw their own sky traffic and Nebula Shipyard its own nebula.
 */
import { describe, expect, it } from 'vitest';
import type { AgeId } from '@/contracts/ids';
import { extraAmbient } from '../backdrops/lighting';
import { SCENE_ART, SPACE_SCENES } from '../backdrops/scenes';

/** The flapping flock members of an age's code ambient (the mist banks drift without frames). */
const flocks = (age: AgeId) => extraAmbient(age).filter((s) => s.kind === 'drift' && (s.frames?.length ?? 0) > 0);
/** The mist banks of an age's code ambient. */
const mist = (age: AgeId) => extraAmbient(age).filter((s) => s.part === 'bd.mist');
/** The ages whose every scene is in space (`SPACE_SCENES`). */
const allSpace = (): AgeId[] =>
  (Object.entries(SPACE_SCENES) as [AgeId, readonly string[]][]).filter(([age, space]) => Object.keys(SCENE_ART[age]).every((s) => space.includes(s))).map(([age]) => age);

describe("the code ambient's air life (extraAmbient)", () => {
  it('fly over no age whose scenes are all in space', () => {
    for (const [age, space] of Object.entries(SPACE_SCENES) as [AgeId, readonly string[]][]) {
      const all = Object.keys(SCENE_ART[age]);
      if (!all.every((s) => space.includes(s))) continue;
      expect(flocks(age), `${age}: every scene is in space`).toEqual([]);
    }
    expect(flocks('cosmic')).toEqual([]);
  });

  it('lays no mist banks over an age whose scenes are all in space', () => {
    expect(allSpace()).toContain('cosmic');
    for (const age of allSpace()) expect(mist(age), `${age}: every scene is in space`).toEqual([]);
  });

  it('keeps the mist banks over the ages with air', () => {
    for (const age of Object.keys(SCENE_ART) as AgeId[]) {
      if (allSpace().includes(age)) continue;
      expect(mist(age).length, age).toBeGreaterThan(0);
    }
  });

  it('still fly over the ages with air', () => {
    for (const age of Object.keys(SCENE_ART) as AgeId[]) {
      if (age === 'cosmic') continue;
      expect(flocks(age).length, age).toBeGreaterThan(0);
    }
  });
});
