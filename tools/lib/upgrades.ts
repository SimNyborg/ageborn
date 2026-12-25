/**
 * The `upgradePaths` switch of the tools (queue item 12 prototype; `docs/design-history/item12-upgrade-paths.md`
 * addendum A.2 and A.7).
 *
 * `sim-cli --upgrades 1` sets the env `AGEBORN_UPGRADES=1` before any content loads, so the main thread and every
 * worker thread play the content with War Council III and the turret paths (`withUpgradePaths`, on top of the
 * signature drop the tools play). Unset or `0`, the tools play exactly as before.
 *
 * An upgrade-paths run names itself in every report (title, `params.upgradePaths`, `params.contentHash`) and writes to
 * `<reports>/paths/` unless `--out` says otherwise, so its reports never pass for live ones.
 */
import path from 'node:path';
import type { CompiledContent } from '../../src/contracts';
import { withUpgradePaths } from '../../src/content/upgradePaths';
import type { Content } from '../../src/content/types';

export const UPGRADES_ENV = 'AGEBORN_UPGRADES';

/** `--upgrades` text: 1 (on) or 0 (off). Throws otherwise. */
export function parseUpgrades(text: string): boolean {
  if (text === '1' || text === 'true') return true;
  if (text === '0' || text === 'false') return false;
  throw new Error(`--upgrades wants 1 or 0, got "${text}"`);
}

/** Do the tools play the upgrade paths (the env)? */
export function upgradesOn(env: NodeJS.ProcessEnv = process.env): boolean {
  const t = env[UPGRADES_ENV];
  return t !== undefined && t !== '' && parseUpgrades(t);
}

/** Sets the switch for this process and the worker threads it starts (off clears the env). */
export function setUpgrades(on: boolean): void {
  if (on) process.env[UPGRADES_ENV] = '1';
  else delete process.env[UPGRADES_ENV];
}

/** The content with the switch applied (`base` itself when off). */
export function withUpgrades(base: CompiledContent, on: boolean = upgradesOn()): CompiledContent {
  return on ? (withUpgradePaths(base as Content) as CompiledContent) : base;
}

/** The reports folder of an upgrade-paths run: `<base>/paths` (`base` when off). */
export function upgradesReportDir(base: string, on: boolean = upgradesOn()): string {
  return on ? path.join(base, 'paths') : base;
}

/** What an upgrade-paths run's report adds to its params (nothing when off). */
export function upgradesParams(content: CompiledContent, on: boolean = upgradesOn()): Record<string, unknown> {
  return on ? { upgradePaths: true, contentHash: content.hash } : {};
}

/** A report title with the switch (unchanged when off). */
export function upgradesTitle(title: string, on: boolean = upgradesOn()): string {
  return on ? `${title}, upgrade paths` : title;
}

/** One choice of two (a Council pair or the turret fork) and how often tier V took each side of it (A.7 gate 5). */
export interface PickPair {
  /** `troops.infantry.3`, `economy.2`, ..., or `turret.fork`. */
  key: string;
  /** The two sides' pick ids (`heavy_shot` and `tar_shot` for the fork). */
  ids: [string, string];
  counts: [number, number];
  /** A pair the overlay added or changed (every rank III, Ranged II, the new Defences, Economy and Command picks). */
  isNew: boolean;
}

/** Gate 5: each side of a new pair taken at least this share of the times its rank is bought, percent. */
export const PICK_SIDE_MIN_PCT = 25;
/** A pair bought fewer times than this is reported but not judged (too few to read). */
export const PICK_PAIR_MIN_BUYS = 40;

/**
 * Tallies the pairs over a run's sides: every pick started and not cancelled (`MatchSummary.research`), and every
 * rank III turret fork (`rankBranches`). `live` is the content without the overlay: a pair is new when either side's
 * pick is missing there or differs.
 */
export function pickPairs(
  sides: readonly { research?: readonly string[]; rankBranches?: readonly [number, number] }[],
  content: CompiledContent,
  live: CompiledContent,
): PickPair[] {
  const liveById = new Map(live.research.picks.map((p) => [p.id, JSON.stringify(p)]));
  const pairs = new Map<string, PickPair>();
  const where = new Map<string, [PickPair, 0 | 1]>();
  for (const p of content.research.picks) {
    const key = `${p.track}.${p.group ? `${p.group}.` : ''}${p.rank}`;
    const pair = pairs.get(key) ?? { key, ids: ['', ''], counts: [0, 0], isNew: false };
    pair.ids[p.pick] = p.id;
    if (liveById.get(p.id) !== JSON.stringify(p)) pair.isNew = true;
    pairs.set(key, pair);
    where.set(p.id, [pair, p.pick]);
  }
  const fork: PickPair = { key: 'turret.fork', ids: ['heavy_shot', 'tar_shot'], counts: [0, 0], isNew: true };
  for (const s of sides) {
    for (const id of s.research ?? []) {
      const w = where.get(id);
      if (w) w[0].counts[w[1]] += 1;
    }
    if (s.rankBranches) {
      fork.counts[0] += s.rankBranches[0];
      fork.counts[1] += s.rankBranches[1];
    }
  }
  const out = [...pairs.values()].filter((p) => p.ids[0] !== '' && p.ids[1] !== '');
  if (content.turretPaths !== undefined) out.push(fork);
  return out;
}

/** The smaller side's share of a pair's buys, percent (NaN when never bought). */
export function minorSharePct(p: PickPair): number {
  const n = p.counts[0] + p.counts[1];
  return n > 0 ? (Math.min(p.counts[0], p.counts[1]) * 100) / n : Number.NaN;
}
