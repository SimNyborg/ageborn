/**
 * Item 58's change 7 on item 12's tree (ECON-MEASURE): the fall-back lever with ranked turrets, its gate row, and the
 * A8 hint line it would ship with.
 */
import { describe, expect, it } from 'vitest';
import type { CompiledContent } from '../../src/contracts';
import { content } from '../../src/content';
import { withUpgradePaths } from '../../src/content/upgradePaths';
import type { Content } from '../../src/content/types';
import { flattenStrings } from '../../src/i18n';
import pathsStrings from '../../src/i18n/paths.en.json';
import { rankGoalOf, STRATEGIES } from '../proxies';
import { LEVERS, SKILL_TARGETS, skillCells, skillDefaults, type SkillOptions } from '../skill';

const paths = withUpgradePaths(content as Content) as unknown as CompiledContent;
const opts = (on: boolean): SkillOptions => ({ ...skillDefaults('smoke'), rows: ['SK3'], levers: ['fall_back', 'fall_back_ranked'], workers: 1, paths: on });

describe('change 7 with ranked turrets', () => {
  it('ranks the turret only on the upgrade paths, and the two scripts differ only in the fall-back habit', () => {
    expect(rankGoalOf(STRATEGIES.ctrbank_ranked, paths)).toBe(3);
    expect(rankGoalOf(STRATEGIES.ranked_fall_back, paths)).toBe(3);
    expect(rankGoalOf(STRATEGIES.ctrbank_ranked, content)).toBe(0);
    // the plain pair ranks nothing, even on the paths (its picks hold no Arsenal)
    expect(rankGoalOf(STRATEGIES.steady_ctrbank, paths)).toBe(0);
    expect(rankGoalOf(STRATEGIES.ctrbank_fall_back, paths)).toBe(0);
    const { id: _a, title: _b, fallBack, ...ranked } = STRATEGIES.ranked_fall_back;
    const { id: _c, title: _d, ...ref } = STRATEGIES.ctrbank_ranked;
    expect(fallBack).toBe(true);
    expect(ranked).toEqual(ref);
    expect(STRATEGIES.ctrbank_ranked.rankBranch).toBe(1);
  });

  it('plays the ranked lever against its own reference, and only with the paths on', () => {
    const on = skillCells(opts(true)).map((c) => c.tag);
    const off = skillCells(opts(false)).map((c) => c.tag);
    expect(on).toEqual(['sk3.fall_back.short', 'sk3.fall_back_ranked.short']);
    expect(off).toEqual(['sk3.fall_back.short']);
    const cell = skillCells(opts(true)).find((c) => c.tag === 'sk3.fall_back_ranked.short');
    expect(cell?.a).toEqual({ kind: 'proxy', proxy: 'ranked_fall_back' });
    expect(cell?.b).toEqual({ kind: 'proxy', proxy: 'ctrbank_ranked' });
    expect(LEVERS.find((l) => l.id === 'fall_back_ranked')?.change).toBe('7');
    expect(SKILL_TARGETS.change7).toBe(50);
  });

  it('has its A8 hint line in the paths strings, written to the copy guide', () => {
    const line = flattenStrings(pathsStrings)['paths.hint.fallBack'];
    expect(line).toBe('Outnumbered? Fall back and fight under your turrets.');
    expect(line).not.toMatch(/[—–]/);
  });
});
