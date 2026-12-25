/**
 * The game versions this Worker accepts runs from (design 5.9): the release it ships with and, when the deploy job
 * bundled one, the previous release. `ageborn-prev-engine` is an alias: `board/prev.ts` (none) by default, or the
 * bundle `scripts/prev-engine.mjs` builds from the last deployed commit (`wrangler deploy --alias
 * ageborn-prev-engine:<bundle>`).
 */
import { version } from '../shared/engine';
import type { VersionEngine } from '../shared/engine';
import { prevVersion } from 'ageborn-prev-engine';

export const VERSIONS: ReadonlyMap<string, VersionEngine> = new Map(
  // the current version wins when both name the same game (its runs replay identically by the sim's versioning rule)
  [prevVersion, version].filter((v): v is VersionEngine => v !== null).map((v) => [v.id, v]),
);
