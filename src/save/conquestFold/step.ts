/**
 * The save step of the Conquest fold (item 55, audit 2, design-8; owner decision D5), planned as version 19
 * (`CONQUEST_FOLD_SAVE_VERSION`, the one place the number lives; the orchestrator assigns the real one when it
 * registers the step, so renumbering is a one-line change). **Not registered**: it joins `migrations/index.ts` at the
 * merge. Until then it is tested on frozen v18 fixtures (`test/conquestFoldMigration.test.ts`); nothing in it depends
 * on the number but `v`.
 *
 * - **Carried stars:** each Conquest General's stars (the count of `conquest.stars[general]`, 1-3) are written to
 *   `warPath.carried` under that General's War Path node (`CONQUEROR_LEVEL_OF`). They are not a clear:
 *   `warPath.stars` is untouched, so the node's first-clear rewards still wait.
 * - **Conquest stays:** `conquest.stars` and `conquest.milestonesClaimed` are kept as they are. The claimed
 *   milestones are what keeps a chest Conquest already paid from paying twice on the Conqueror track.
 * - **Idempotent:** a doc that already has `warPath.carried` passes through unchanged but for `v`. A doc with no
 *   Conquest stars gets an empty `carried`.
 *
 * The save package may not read the content (B2), so the General-to-level table is frozen here; a test holds it equal
 * to `conquerorLevels(content)`, with and without the Future and Cosmic merge.
 *
 * Never edit this step once registered; a later change needs a new version.
 */
import type { SaveVersion } from '../migrations/types';

/** The planned version number (after v18, the leaderboard client's). */
export const CONQUEST_FOLD_SAVE_VERSION = 19;

/** Each Conquest General's War Path node: the region boss they are, else their first Lieutenant node. Frozen. */
export const CONQUEROR_LEVEL_OF: Readonly<Record<string, string>> = Object.freeze({
  pip: 'wp.stone.l10',
  kettle: 'wp.bronze.l10',
  ledger: 'wp.bronze.l05',
  moss: 'wp.medieval.l10',
  boomsworth: 'wp.gunpowder.l10',
  twins: 'wp.industrial.l10',
  rook: 'wp.modern.l10',
  tempest: 'wp.future.l10',
  warden: 'wp.cosmic.l10',
});

type Rec = Record<string, unknown>;

const isRecord = (x: unknown): x is Rec => x !== null && typeof x === 'object' && !Array.isArray(x);

/** The carried stars a v18 Conquest record gives, per War Path level. */
export function carriedFrom(conquest: unknown): Record<string, number> {
  const out: Record<string, number> = {};
  const stars = isRecord(conquest) ? conquest['stars'] : undefined;
  if (!isRecord(stars)) return out;
  for (const [general, level] of Object.entries(CONQUEROR_LEVEL_OF)) {
    const row = stars[general];
    const n = Array.isArray(row) ? row.filter((x) => x === true).length : 0;
    if (n > 0) out[level] = Math.min(3, n);
  }
  return out;
}

export const conquestFoldStep: SaveVersion = {
  v: CONQUEST_FOLD_SAVE_VERSION,
  summary: 'Conquest folds into the War Path: each General’s Conquest stars are carried to their War Path node',
  up: (input) => {
    // Builds a new object, as the sibling steps do (round 3 nit 3); the input is left as it is.
    const doc = input as Rec & { v: number };
    const wp = doc['warPath'];
    const warPath = isRecord(wp) && !isRecord(wp['carried']) ? { ...wp, carried: carriedFrom(doc['conquest']) } : wp;
    return warPath === wp ? { ...doc, v: CONQUEST_FOLD_SAVE_VERSION } : { ...doc, warPath, v: CONQUEST_FOLD_SAVE_VERSION };
  },
};
