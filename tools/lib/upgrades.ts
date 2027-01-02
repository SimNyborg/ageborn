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
 *
 * `--upgrades-bot calm|gap` (env `AGEBORN_UPGRADES_BOT`, only with `--upgrades 1`) adds one of the gate 2 bot options
 * of addendum A.7 to the overlay; the title and params name it.
 *
 * The overlay plays its default pace step (`DEFAULT_UPGRADE_PACE`, `fullWar`: Full War's Overdrive and Siege 30 s
 * earlier; ITEM12-SWITCH-PREP). The env `AGEBORN_UPGRADES_PACE` (only with the switch on; `sim-cli --upgrades-pace`)
 * picks another step or `none`, the overlay before the ruling, for measuring. The params always name the step
 * (`upgradesPace`, `none` for none); the title names it when it is not the default.
 */
import path from 'node:path';
import type { CompiledContent } from '../../src/contracts';
import {
  DEFAULT_UPGRADE_PACE,
  UPGRADE_BOT_OPTION_IDS,
  UPGRADE_PACE_IDS,
  withUpgradePaths,
  type UpgradeBotOption,
  type UpgradePace,
} from '../../src/content/upgradePaths';
import type { Content } from '../../src/content/types';

export const UPGRADES_ENV = 'AGEBORN_UPGRADES';
export const UPGRADES_BOT_ENV = 'AGEBORN_UPGRADES_BOT';
export const UPGRADES_PACE_ENV = 'AGEBORN_UPGRADES_PACE';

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

/** `--upgrades-bot` text: one of the gate 2 bot options (`calm`, `gap`), or `none`. Throws otherwise. */
export function parseUpgradesBot(text: string): UpgradeBotOption | null {
  if (text === 'none' || text === '') return null;
  const id = UPGRADE_BOT_OPTION_IDS.find((x) => x === text);
  if (id === undefined) throw new Error(`--upgrades-bot wants ${[...UPGRADE_BOT_OPTION_IDS, 'none'].join(', ')}, got "${text}"`);
  return id;
}

/** The bot option the tools play (the env; null when unset or when the switch is off). */
export function upgradesBot(env: NodeJS.ProcessEnv = process.env): UpgradeBotOption | null {
  return upgradesOn(env) ? parseUpgradesBot(env[UPGRADES_BOT_ENV] ?? '') : null;
}

/** Sets the bot option for this process and its worker threads (null clears the env). */
export function setUpgradesBot(bot: UpgradeBotOption | null): void {
  if (bot !== null) process.env[UPGRADES_BOT_ENV] = bot;
  else delete process.env[UPGRADES_BOT_ENV];
}

/**
 * A pace step's name (`fullWar`), `none` (no step), or empty (the default step). Throws otherwise (`what` names the
 * source in the message).
 */
export function parseUpgradesPace(text: string, what: string = UPGRADES_PACE_ENV): UpgradePace | null {
  if (text === 'none') return null;
  if (text === '') return DEFAULT_UPGRADE_PACE;
  const id = UPGRADE_PACE_IDS.find((x) => x === text);
  if (id === undefined) throw new Error(`${what} wants ${[...UPGRADE_PACE_IDS, 'none'].join(', ')}, got "${text}"`);
  return id;
}

/** The pace step the tools play (the env, else the default; null for `none` or when the switch is off). */
export function upgradesPace(env: NodeJS.ProcessEnv = process.env): UpgradePace | null {
  return upgradesOn(env) ? parseUpgradesPace(env[UPGRADES_PACE_ENV] ?? '') : null;
}

/** Sets the pace step for this process and its worker threads (null: none; undefined clears the env: the default). */
export function setUpgradesPace(pace: UpgradePace | null | undefined): void {
  if (pace === undefined) delete process.env[UPGRADES_PACE_ENV];
  else process.env[UPGRADES_PACE_ENV] = pace ?? 'none';
}

/** The content with the switch applied (`base` itself when off), with the env's bot option and pace step when on. */
export function withUpgrades(
  base: CompiledContent,
  on: boolean = upgradesOn(),
  bot: UpgradeBotOption | null = on ? upgradesBot() : null,
  pace: UpgradePace | null = on ? upgradesPace() : null,
): CompiledContent {
  return on ? (withUpgradePaths(base as Content, bot, pace) as CompiledContent) : base;
}

/** The reports folder of an upgrade-paths run: `<base>/paths` (`base` when off). */
export function upgradesReportDir(base: string, on: boolean = upgradesOn()): string {
  return on ? path.join(base, 'paths') : base;
}

/** What an upgrade-paths run's report adds to its params (nothing when off). */
export function upgradesParams(content: CompiledContent, on: boolean = upgradesOn()): Record<string, unknown> {
  // with `on` given, read the options as if the switch were on (the env may not say so)
  const bot = on ? parseUpgradesBot(process.env[UPGRADES_BOT_ENV] ?? '') : null;
  const pace = on ? parseUpgradesPace(process.env[UPGRADES_PACE_ENV] ?? '') : null;
  return on
    ? { upgradePaths: true, ...(bot !== null ? { upgradesBot: bot } : {}), upgradesPace: pace ?? 'none', contentHash: content.hash }
    : {};
}

/** A report title with the switch (unchanged when off). */
export function upgradesTitle(title: string, on: boolean = upgradesOn()): string {
  const bot = on ? parseUpgradesBot(process.env[UPGRADES_BOT_ENV] ?? '') : null;
  const pace = on ? parseUpgradesPace(process.env[UPGRADES_PACE_ENV] ?? '') : null;
  const extra = [bot !== null ? `bot option ${bot}` : null, pace !== DEFAULT_UPGRADE_PACE ? `pace ${pace ?? 'none'}` : null].filter((x) => x !== null);
  return on ? `${title}, upgrade paths${extra.length > 0 ? ` (${extra.join(', ')})` : ''}` : title;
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
