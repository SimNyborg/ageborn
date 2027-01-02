/**
 * The lists `tools/gates/run.sh` plays (tools/gates/lists.ts): read from the tree, so the batches follow CONTENT's
 * and SIG-AI's changes without editing the script.
 */
import { describe, expect, it } from 'vitest';
import { contentFor } from '../../src/content/drops';
import { gateList } from '../gates/lists';
import { baselinePlan } from '../lib/plans';
import { EXPLOIT_PROXIES, signatureProxies } from '../proxies';

describe('the gate run lists', () => {
  it('names the drop\'s ages, its G1 rows outside the baseline, its proxies and the live B12 set', () => {
    expect(gateList(['ages', '1'])).toEqual(['stone', 'bronze', 'medieval']);
    const base = baselinePlan(contentFor({ signatures: 1 }));
    for (const age of ['stone', 'bronze', 'medieval'] as const) {
      const rows = gateList(['g1', age, '1']);
      const changed = gateList(['changed', age, '1']);
      expect(rows.length).toBeGreaterThan(0);
      expect(rows.every((c) => changed.includes(c) && !(base[age]?.units ?? []).includes(c as never))).toBe(true);
    }
    expect(gateList(['g1', 'bronze', '1'])).toContain('legion');
    expect(gateList(['g5', '1'])).toEqual([...signatureProxies(1)]);
    // G7's B12 rows and drop 1's extra held ball (the held line ball), on the drop and in its live baseline alike
    expect(gateList(['b12'])).toEqual([...EXPLOIT_PROXIES, 'line_ball']);
    expect(gateList(['b12', '1'])).toEqual([...EXPLOIT_PROXIES, 'line_ball']);
    expect(gateList(['b12', '2'])).toEqual([...EXPLOIT_PROXIES]);
    expect(EXPLOIT_PROXIES).not.toContain('line_ball');
  });

  it('gives the probes with their ages, the live reads, the formations per age and a mirror anchor', () => {
    const probes = gateList(['probes', '1']);
    expect(probes).toContain('pelt_rager:stone');
    expect(probes).toContain('shield_bearer:bronze:today');
    // drop 2: the Carbineer read on itself (run.sh plays it with --today-self), the Bomb Bowler still measured
    const probes2 = gateList(['probes', '2']);
    expect(probes2).toContain('carbineer:industrial:self');
    expect(probes2).toContain('bomb_bowler:industrial');
    expect(probes2).toContain('dragoon:gunpowder:today');
    expect(gateList(['liveread', 'live', '1'])).toEqual(['legion_screen']);
    expect(gateList(['liveread', 'liveRules', '1'])).toEqual(['cover_ball']);
    expect(gateList(['formed', 'bronze', '1'])).toContain('testudo');
    expect(gateList(['formed', 'stone', '1'])).not.toContain('testudo');
    expect(gateList(['anchor', '1'])).toHaveLength(1);
    expect(() => gateList(['nothing'])).toThrow(/unknown list/);
  });

  it('measures a drop against the drop before it: own ages, the changed ages, extra G5 formats', () => {
    // drop 1 against the live game: its ages are all its own, and every one has changed cards
    // drop 1 changes one Modern number too (DROP1-MODERN-LANE: the Bazooka Trooper's damage), so Modern is a changed age
    expect(gateList(['changedages', '1'])).toEqual(['stone', 'bronze', 'medieval', 'modern']);
    expect(gateList(['g5formats', '1'])).toEqual([]);
    expect(gateList(['g5formats', '2'])).toEqual(['short.medieval']);
    // the live content against itself changes nothing
    expect(gateList(['changedages', '0'])).toEqual([]);
    expect(gateList(['ages', '0'])).toEqual([]);
  });
});
