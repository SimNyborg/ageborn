/**
 * The `upgradePaths` switch in the tools (queue item 12 prototype; `docs/design-history/item12-upgrade-paths.md`
 * addendum A.2 and A.7): `--upgrades 1` plays War Council III and the turret paths in the main thread and in every
 * worker thread, its reports name themselves, and without it every tool plays exactly as before.
 */
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { content } from '../../src/content';
import { DEFAULT_UPGRADE_PACE, withUpgradePaths } from '../../src/content/upgradePaths';
import type { MatchJob } from '../lib/jobs';
import { PATCH_ENV, patchedGameContent } from '../lib/patch';
import { baselinePlan } from '../lib/plans';
import { runJobs } from '../lib/runner';
import { SIGNATURES_ENV } from '../lib/signatures';
import { UPGRADES_BOT_ENV, UPGRADES_ENV, UPGRADES_PACE_ENV, minorSharePct, parseUpgrades, parseUpgradesBot, parseUpgradesPace, pickPairs, setUpgrades, setUpgradesBot, setUpgradesPace, upgradesBot, upgradesOn, upgradesPace, upgradesParams, upgradesReportDir, upgradesTitle } from '../lib/upgrades';
import { COMMAND_FLAGS, main } from '../sim-cli';
import { STRATEGIES, rankGoalOf } from '../proxies';
import { TURTLES } from '../exploits';
import type { CompiledContent } from '../../src/contracts';

const saved = { up: process.env[UPGRADES_ENV], bot: process.env[UPGRADES_BOT_ENV], sig: process.env[SIGNATURES_ENV], patch: process.env[PATCH_ENV], pace: process.env[UPGRADES_PACE_ENV] };
afterEach(() => {
  for (const [k, v] of [
    [UPGRADES_ENV, saved.up],
    [UPGRADES_BOT_ENV, saved.bot],
    [SIGNATURES_ENV, saved.sig],
    [PATCH_ENV, saved.patch],
    [UPGRADES_PACE_ENV, saved.pace],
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

  it('--upgrades-bot: a gate 2 bot option (A.7) on top of the overlay, named in the report; ignored while off', () => {
    delete process.env[SIGNATURES_ENV];
    delete process.env[PATCH_ENV];
    expect(parseUpgradesBot('calm')).toBe('calm');
    expect(parseUpgradesBot('none')).toBeNull();
    expect(() => parseUpgradesBot('fast')).toThrow(/--upgrades-bot wants calm, gap, none/);
    setUpgrades(true);
    setUpgradesBot('gap');
    expect(upgradesBot()).toBe('gap');
    const c = patchedGameContent();
    expect(c).toBe(withUpgradePaths(content, 'gap'));
    expect(upgradesParams(c)).toEqual({ upgradePaths: true, upgradesBot: 'gap', upgradesPace: 'fullWar', contentHash: c.hash });
    expect(upgradesTitle('Ageborn balance')).toBe('Ageborn balance, upgrade paths (bot option gap)');
    setUpgrades(false);
    expect(upgradesBot()).toBeNull();
    expect(patchedGameContent()).toBe(content);
    setUpgradesBot(null);
    expect(process.env[UPGRADES_BOT_ENV]).toBeUndefined();
  });

  it('AGEBORN_UPGRADES_PACE: the default step unless set; none is the pre-ruling overlay, named in the report; ignored while off', () => {
    delete process.env[SIGNATURES_ENV];
    delete process.env[PATCH_ENV];
    delete process.env[UPGRADES_PACE_ENV];
    expect(parseUpgradesPace('fullWar')).toBe('fullWar');
    expect(parseUpgradesPace('none')).toBeNull();
    expect(parseUpgradesPace('')).toBe(DEFAULT_UPGRADE_PACE);
    expect(() => parseUpgradesPace('fast')).toThrow(/AGEBORN_UPGRADES_PACE wants fullWar, none/);
    setUpgradesPace(null);
    expect(process.env[UPGRADES_PACE_ENV]).toBe('none');
    expect(upgradesPace()).toBeNull();
    expect(patchedGameContent()).toBe(content);
    setUpgrades(true);
    let c = patchedGameContent();
    expect(c).toBe(withUpgradePaths(content, null, null));
    expect(upgradesParams(c)).toEqual({ upgradePaths: true, upgradesPace: 'none', contentHash: c.hash });
    expect(upgradesTitle('Ageborn balance')).toBe('Ageborn balance, upgrade paths (pace none)');
    setUpgradesBot('gap');
    c = patchedGameContent();
    expect(c).toBe(withUpgradePaths(content, 'gap', null));
    expect(upgradesTitle('Ageborn balance')).toBe('Ageborn balance, upgrade paths (bot option gap, pace none)');
    setUpgradesBot(null);
    setUpgradesPace(undefined);
    expect(process.env[UPGRADES_PACE_ENV]).toBeUndefined();
    expect(upgradesPace()).toBe('fullWar');
    expect(patchedGameContent()).toBe(withUpgradePaths(content, null, 'fullWar'));
    expect(patchedGameContent()).toBe(withUpgradePaths(content));
    expect(upgradesTitle('Ageborn balance')).toBe('Ageborn balance, upgrade paths');
    setUpgrades(false);
  });

  it('the patch cache key names the pace step: a --patch run with the step gets its own content and hash', () => {
    delete process.env[SIGNATURES_ENV];
    delete process.env[UPGRADES_PACE_ENV];
    const dir = mkdtempSync(path.join(os.tmpdir(), 'ageborn-pace-'));
    try {
      const file = path.join(dir, 'probe.json');
      writeFileSync(file, JSON.stringify({ pacePatchProbe: 1 }));
      process.env[PATCH_ENV] = file;
      setUpgrades(true);
      setUpgradesPace(null);
      const plain = patchedGameContent();
      expect(patchedGameContent()).toBe(plain); // cached while nothing changes
      setUpgradesPace('fullWar');
      const paced = patchedGameContent();
      expect(paced).not.toBe(plain);
      expect(paced.hash).not.toBe(plain.hash);
      expect(paced.hash).toBe(`${withUpgradePaths(content, null, 'fullWar').hash}+probe`);
      expect(plain.hash).toBe(`${withUpgradePaths(content, null, null).hash}+probe`);
      setUpgradesPace(null);
      expect(patchedGameContent().hash).toBe(plain.hash);
    } finally {
      setUpgrades(false);
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it('--upgrades-pace: a common sim-cli flag that needs --upgrades 1 and refuses a bad value', async () => {
    delete process.env[UPGRADES_ENV];
    await expect(main(['match', '--upgrades-pace', 'fullWar'])).rejects.toThrow(/--upgrades-pace needs --upgrades 1/);
    await expect(main(['match', '--upgrades', '1', '--upgrades-pace', 'fast'])).rejects.toThrow(/--upgrades-pace wants fullWar, none/);
  });

  it('names its reports and keeps them apart', () => {
    delete process.env[UPGRADES_PACE_ENV];
    const c = withUpgradePaths(content);
    expect(upgradesParams(c, true)).toEqual({ upgradePaths: true, upgradesPace: 'fullWar', contentHash: c.hash });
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

describe('gate 5: the pick-pair tally (addendum A.7)', () => {
  const paths = withUpgradePaths(content as never) as unknown as CompiledContent;

  it('counts each side of every pair and the turret fork, and marks the pairs the overlay added', () => {
    const sides = [
      { research: ['troops.infantry.veterans', 'troops.infantry.weapons', 'troops.ranged.fire_arrows'], rankBranches: [2, 1] as [number, number] },
      { research: ['troops.infantry.phalanx', 'troops.infantry.veterans', 'troops.infantry.weapons'] },
    ];
    const pairs = pickPairs(sides, paths, content);
    const by = new Map(pairs.map((p) => [p.key, p]));
    const inf3 = by.get('troops.infantry.3')!;
    expect(inf3.ids).toEqual(['troops.infantry.veterans', 'troops.infantry.phalanx']);
    expect(inf3.counts).toEqual([2, 1]);
    expect(inf3.isNew).toBe(true);
    expect(minorSharePct(inf3)).toBeCloseTo(100 / 3);
    expect(by.get('troops.infantry.1')!.isNew).toBe(false);
    expect(by.get('troops.ranged.2')!).toMatchObject({ counts: [1, 0], isNew: true });
    expect(by.get('turret.fork')).toEqual({ key: 'turret.fork', ids: ['heavy_shot', 'tar_shot'], counts: [2, 1], isNew: true });
    // every pair has two sides; live content has no fork
    for (const p of pairs) expect(p.ids.every((id) => id !== '')).toBe(true);
    expect(pickPairs(sides, content, content).some((p) => p.key === 'turret.fork' || p.isNew)).toBe(false);
    expect(minorSharePct({ key: 'x', ids: ['a', 'b'], counts: [0, 0], isNew: true })).toBeNaN();
  });
});
