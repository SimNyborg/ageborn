/**
 * WAR-PATH-WALLS (docs/reports/cloud-war-path-walls.md, orchestrator ruling 2027-01-02): four levels sit one tier
 * below their role's offset, on every map that has them (live, the drops, the merged and the Samurai map), and no
 * other level moves. Stars, rewards and the role stay as they were.
 */
import { describe, expect, it } from 'vitest';
import type { CompiledContent } from '@/contracts';
import { levelTier } from '@/meta/warPath';
import { content, type Content } from '../index';
import { contentFor, unmergedContent } from '../drops';
import { LEVEL_TIER_SHIFT } from '../raw/warPath';

type Level = { id: string; role: string; tierOffset: number; region: string; reward: unknown; goal2: unknown };
const levelsOf = (c: CompiledContent): Record<string, Level> => (c as unknown as { warPath: { levels: Record<string, Level> } }).warPath.levels;

/** The role's own offset (A18.7.2) for the main-path roles; side nodes 0 (s1) or +1 (s2). */
const ROLE_OFFSET: Record<string, number> = { intro: -1, practice: 0, mix: 0, feature: 0, lieutenant: 1, relief: -1, ramp: 0, puzzle: 1, spike: 1, boss: 2 };

describe('War Path levels moved a tier down', () => {
  it('pins exactly the four levels, and Pip on the Gunpowder intro', () => {
    expect(LEVEL_TIER_SHIFT).toEqual({ 'wp.bronze.l03': -1, 'wp.bronze.l07': -1, 'wp.gunpowder.l01': -1, 'wp.gunpowder.l03': -1 });
    expect((levelsOf(content)['wp.gunpowder.l01'] as unknown as { general: string }).general).toBe('pip');
    expect(levelTier(content as unknown as Content, levelsOf(content)['wp.gunpowder.l01'] as never, 'normal')).toBe(1);
  });

  const maps: [string, CompiledContent][] = [
    ['live', content],
    ['drop 1', contentFor({ signatures: 1 })],
    ['drop 2', contentFor({ signatures: 2 })],
    ['merged', contentFor({ signatures: 2, merge15: true })],
    ['Samurai', contentFor({ signatures: 2, merge15: true, shogun: true })],
  ];
  it.each(maps)('on %s: the four sit at their role offset -1 and every other live-region level at its role offset', (_name, c) => {
    const levels = levelsOf(c);
    for (const [id, shift] of Object.entries(LEVEL_TIER_SHIFT)) {
      const l = levels[id];
      expect(l, id).toBeDefined();
      expect(l?.tierOffset, id).toBe((ROLE_OFFSET[l?.role ?? ''] ?? 0) + shift);
    }
    // the regions of the live table (no chapter shift) keep the sawtooth everywhere else: the eight-age table by name,
    // whose Cosmic region has no chapter shift (MERGE15 push 57)
    for (const l of Object.values(levelsOf(unmergedContent()))) {
      if (l.role === 'side' || Object.hasOwn(LEVEL_TIER_SHIFT, l.id)) continue;
      expect(l.tierOffset, l.id).toBe(ROLE_OFFSET[l.role]);
    }
  });

  it('shows the moved tier on the level sheet, and keeps the role, goal and reward', () => {
    const t = content as unknown as Content;
    const levels = levelsOf(content);
    const gp3 = levels['wp.gunpowder.l03'] as Level;
    const br3 = levels['wp.bronze.l03'] as Level;
    expect(levelTier(t, gp3 as never, 'normal')).toBe(2);
    expect(levelTier(t, br3 as never, 'normal')).toBe(0);
    expect(levelTier(t, gp3 as never, 'hard')).toBe(3);
    expect(gp3.role).toBe('mix');
    expect(gp3.goal2).toEqual({ kind: 'noLastStand' });
    expect(gp3.reward).toMatchObject({ amber: 40 });
  });
});
