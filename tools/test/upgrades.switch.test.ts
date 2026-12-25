/**
 * The `upgradePaths` switch in the tools (queue item 12 prototype; `docs/design-history/item12-upgrade-paths.md`
 * addendum A.2 and A.7): `--upgrades 1` plays War Council III and the turret paths in the main thread and in every
 * worker thread, its reports name themselves, and without it every tool plays exactly as before.
 */
import path from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { content } from '../../src/content';
import { withUpgradePaths } from '../../src/content/upgradePaths';
import type { MatchJob } from '../lib/jobs';
import { PATCH_ENV, patchedGameContent } from '../lib/patch';
import { baselinePlan } from '../lib/plans';
import { runJobs } from '../lib/runner';
import { SIGNATURES_ENV } from '../lib/signatures';
import { UPGRADES_ENV, parseUpgrades, setUpgrades, upgradesOn, upgradesParams, upgradesReportDir, upgradesTitle } from '../lib/upgrades';
import { COMMAND_FLAGS, main } from '../sim-cli';
import { STRATEGIES, rankGoalOf } from '../proxies';
import { TURTLES } from '../exploits';
import type { CompiledContent } from '../../src/contracts';

const saved = { up: process.env[UPGRADES_ENV], sig: process.env[SIGNATURES_ENV], patch: process.env[PATCH_ENV] };
afterEach(() => {
  for (const [k, v] of [
    [UPGRADES_ENV, saved.up],
    [SIGNATURES_ENV, saved.sig],
    [PATCH_ENV, saved.patch],
  ] as const) {
    if (v === undefined) delete process.env[k];
    else process.env[k] = v;
  }
});

/** Two Short wars between tier VII bots: they rank turrets and research rank III on the overlay. */
function jobs(): MatchJob[] {
  const plan = baselinePlan(content);
  return [21, 22].map((seed, i) => ({
    id: i,
    tag: `u${i}`,
    seed,
    format: 'short',
    level: 7,
    plans: [plan, plan],
    seats: [
      { kind: 'bot', generalId: 'pip', tier: 7 },
      { kind: 'bot', generalId: 'moss', tier: 7 },
    ],
    subject: 0,
    maxTicks: 6000,
  }));
}

describe('the upgrades switch', () => {
  it('reads AGEBORN_UPGRADES; unset or 0 is off', () => {
    delete process.env[UPGRADES_ENV];
    expect(upgradesOn()).toBe(false);
    setUpgrades(true);
    expect(process.env[UPGRADES_ENV]).toBe('1');
    expect(upgradesOn()).toBe(true);
    setUpgrades(false);
    expect(process.env[UPGRADES_ENV]).toBeUndefined();
    expect(upgradesOn({ [UPGRADES_ENV]: '0' })).toBe(false);
    expect(() => parseUpgrades('yes')).toThrow(/--upgrades wants 1 or 0/);
  });

  it('plays the overlay on top of the drop; off, the live content itself', () => {
    delete process.env[SIGNATURES_ENV];
    delete process.env[PATCH_ENV];
    delete process.env[UPGRADES_ENV];
    expect(patchedGameContent()).toBe(content);
    setUpgrades(true);
    expect(patchedGameContent()).toBe(withUpgradePaths(content));
  });

  it('names its reports and keeps them apart', () => {
    const c = withUpgradePaths(content);
    expect(upgradesParams(c, true)).toEqual({ upgradePaths: true, contentHash: c.hash });
    expect(upgradesParams(content, false)).toEqual({});
    expect(upgradesTitle('Ageborn balance', true)).toBe('Ageborn balance, upgrade paths');
    expect(upgradesReportDir('/r', true)).toBe(path.join('/r', 'paths'));
    expect(upgradesReportDir('/r', false)).toBe('/r');
  });

  it('worker threads play the same overlay as the main thread', async () => {
    delete process.env[SIGNATURES_ENV];
    delete process.env[PATCH_ENV];
    delete process.env[UPGRADES_ENV];
    const live = await runJobs(jobs(), { workers: 0 });
    setUpgrades(true);
    const inline = await runJobs(jobs(), { workers: 0 });
    const pooled = await runJobs(jobs(), { workers: 2 });
    expect(pooled.results.map((r) => r.summary)).toEqual(inline.results.map((r) => r.summary));
    expect(inline.results.map((r) => r.summary.hash)).not.toEqual(live.results.map((r) => r.summary.hash));
  }, 120_000);

  it('is a common sim-cli flag and refuses a bad value before it plays anything', async () => {
    expect(Object.keys(COMMAND_FLAGS).length).toBeGreaterThan(0);
    await expect(main(['match', '--upgrades', 'maybe'])).rejects.toThrow(/--upgrades wants 1 or 0/);
  });
});

describe('phase 4 rows on the overlay (addendum A.7)', () => {
  const paths = withUpgradePaths(content) as CompiledContent;

  it('maps the old Defences picks to turret ranks, only on the overlay', () => {
    expect(rankGoalOf(STRATEGIES.tech_turtle, paths)).toBe(1);
    expect(rankGoalOf(STRATEGIES.fallback_turtle, paths)).toBe(2);
    expect(rankGoalOf(STRATEGIES.turret_turtle, paths)).toBe(1);
    expect(rankGoalOf(STRATEGIES.balanced, paths)).toBe(1);
    expect(rankGoalOf(STRATEGIES.no_upgrades, paths)).toBe(0);
    expect(rankGoalOf(STRATEGIES.turret_rank_turtle, paths)).toBe(3);
    for (const id of ['tech_turtle', 'fallback_turtle', 'turret_rank_turtle', 'balanced'] as const) expect(rankGoalOf(STRATEGIES[id], content)).toBe(0);
  });

  it('holds the new turtles to the turtle band', () => {
    expect(TURTLES).toContain('turret_rank_turtle');
    expect(TURTLES).toContain('keep_turtle');
  });

  it('the turret rank turtle ranks its turrets and the metrics count them', async () => {
    delete process.env[SIGNATURES_ENV];
    delete process.env[PATCH_ENV];
    setUpgrades(true);
    const plan = baselinePlan(content);
    const job: MatchJob = {
      id: 0,
      tag: 'rank_turtle',
      seed: 31,
      format: 'short',
      level: 7,
      plans: [STRATEGIES.turret_rank_turtle.plan(paths), plan],
      seats: [
        { kind: 'proxy', proxy: 'turret_rank_turtle' },
        { kind: 'bot', generalId: 'pip', tier: 7 },
      ],
      subject: 0,
      maxTicks: 6000,
    };
    const r = await runJobs([job], { workers: 0 });
    const s = r.results[0]!.summary.sides;
    expect(s[0].ranks ?? 0).toBeGreaterThan(0);
    expect(s[0].rankGold ?? 0).toBeGreaterThan(0);
    expect(s[0].rejected['rankLocked'] ?? 0).toBe(0);
  }, 120_000);
});

