/**
 * The A2.7 reach retarget on the frozen fixture (SIM_VERSION 10.1.0, `battle.reachRetarget`; golden 19,
 * `src/sim/test/golden/19-reach-retarget.json`): the fixture as it is, with the battle switch on. Goldens 01-18 play the
 * fixture with the switch off (absent), so they keep their files and hashes; this copy has its own content hash.
 * Shared by the golden test (`src/sim/test/helpers.ts`) and the cross-engine determinism spec
 * (`tests/e2e/determinism/entry.ts`). Test data only.
 */
import { raw } from './content';
import type { RawContent } from './content/types';

/** The frozen fixture with `battle.reachRetarget` on. */
export const rawReachRetarget: RawContent = { ...raw, battle: { ...raw.battle, reachRetarget: 1 } as RawContent['battle'] };
