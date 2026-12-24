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
