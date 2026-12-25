/**
 * The `upgradePaths` switch (queue item 12 prototype; `docs/design-history/item12-upgrade-paths.md` addendum A.2):
 * `import { withUpgradePaths } from '@/content/upgradePaths'`.
 *
 * A content overlay, like a signature drop: it replaces the War Council with War Council III and adds the turret path
 * table. It is **off in the live game** (`LIVE_UPGRADE_PATHS`): `src/content/index.ts` neither imports nor re-exports
 * this module, so the live content, its hash, stored replays and goldens do not change. Tools (`--upgrades 1`), tests
 * and the dev preview (`?dev=1&paths=1`) turn it on. Every sim rule it needs acts only when the content carries its
 * field, so content without the overlay plays exactly as before.
 *
 * The overlaid content gets its own 8-hex hash (of the base hash and the overlay's tables), so a replay on one never
 * plays on the other, and the overlay validates like any content.
 */
import { hashCanonical } from '@/core/hash';
import { councilThree, turretPaths, UPGRADE_BOT_OPTIONS, type UpgradeBotOption } from './raw/upgradePaths';
import type { Content } from './types';
import { cloneData, deepFreeze } from './util';

export type { UpgradeBotOption } from './raw/upgradePaths';

/** The live game plays without upgrade paths until the switch-on commit (addendum A.2). */
export const LIVE_UPGRADE_PATHS = false;

/** The gate 2 bot options (addendum A.7), by name. */
export const UPGRADE_BOT_OPTION_IDS = Object.keys(UPGRADE_BOT_OPTIONS) as UpgradeBotOption[];

const cache = new WeakMap<Content, Map<string, Content>>();

/** Is this content the `upgradePaths` overlay (it carries the turret path table)? */
export function hasUpgradePaths(c: { turretPaths?: unknown }): boolean {
  return c.turretPaths !== undefined;
}

/**
 * `base` with War Council III and the turret paths (compiled once per base content and bot option, then frozen).
 * Works on any compiled content (the live content or a signature drop's); applying it to an overlaid content returns
 * that content. `bot` adds one of the gate 2 bot options (A.7) to the turret path table, which only the AI reads; the
 * option is part of the hash, so a replay recorded with one never plays with another.
 */
export function withUpgradePaths(base: Content, bot: UpgradeBotOption | null = null): Content {
  if (hasUpgradePaths(base)) return base;
  const key = bot ?? '';
  let byBot = cache.get(base);
  const hit = byBot?.get(key);
  if (hit) return hit;
  const research = cloneData(councilThree);
  const paths = bot === null ? cloneData(turretPaths) : { ...cloneData(turretPaths), bot: cloneData(UPGRADE_BOT_OPTIONS[bot]) };
  const hash = hashCanonical({ base: base.hash, overlay: 'upgradePaths', research, turretPaths: paths });
  const c = deepFreeze({ ...base, hash, research, turretPaths: paths }) as Content;
  if (!byBot) {
    byBot = new Map();
    cache.set(base, byBot);
  }
  byBot.set(key, c);
  return c;
}
