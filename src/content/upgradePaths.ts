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
import { councilThree, turretPaths } from './raw/upgradePaths';
import type { Content } from './types';
import { cloneData, deepFreeze } from './util';

/** The live game plays without upgrade paths until the switch-on commit (addendum A.2). */
export const LIVE_UPGRADE_PATHS = false;

const cache = new WeakMap<Content, Content>();

/** Is this content the `upgradePaths` overlay (it carries the turret path table)? */
export function hasUpgradePaths(c: { turretPaths?: unknown }): boolean {
  return c.turretPaths !== undefined;
}

/**
 * `base` with War Council III and the turret paths (compiled once per base content, then frozen). Works on any
 * compiled content (the live content or a signature drop's); applying it twice returns the same object.
 */
export function withUpgradePaths(base: Content): Content {
  if (hasUpgradePaths(base)) return base;
  const hit = cache.get(base);
  if (hit) return hit;
  const research = cloneData(councilThree);
  const paths = cloneData(turretPaths);
  const hash = hashCanonical({ base: base.hash, overlay: 'upgradePaths', research, turretPaths: paths });
  const c = deepFreeze({ ...base, hash, research, turretPaths: paths }) as Content;
  cache.set(base, c);
  return c;
}
