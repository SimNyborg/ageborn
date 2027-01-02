/**
 * The founder reward's save step (queue item 35, design item35 7.2). PREPARED, NOT REGISTERED: this step is not in
 * `SAVE_VERSIONS` yet. The orchestrator registers it when the owner approves the window, in the same change that turns
 * `content.founder.phase` on (a test fails if the two disagree).
 *
 * Its number is its place in the chain (MERGE15 push 57, ruling 1): {@link founderVersion} builds the step for a
 * number, and `planned.ts` gives the planned one (the live chain's length plus one, plus the planned steps before it).
 * Registering it:
 * 1. Append `founderVersion(SAVE_VERSIONS_LENGTH + 1)` to `SAVE_VERSIONS` in `index.ts` (the line there says how).
 * 2. Freeze `test/fixtures/v<N>.json` from `test/fixtures/founder/founder-two-hands.json` with `"v": N` added (the
 *    founder fixtures carry no `v`: the tests set it from `plannedVersion('founder')`).
 * 4. Raise `SAVE_VERSION` in `src/meta/rules.ts` to the same number. Meta cannot import the save package, so it keeps
 *    its own copy (`meta/test/saveSchema.test.ts` checks the two agree). Without it a new save is written at the old
 *    version, the store rejects it, and the profile starts over on every reload.
 *
 * The step is additive and forward-safe. `founder` joins the doc, absent unless the save is a Founder: no save before
 * this version can be one, and the grant is meta's job (only the content knows the window), so an older doc gains
 * nothing and keeps every field as it was. A `founder` that is not an object (a hand-edited save) is dropped; a broken
 * one inside is left to the schema, which repairs it rather than erase the status. It reads and writes no field but
 * `founder` and `v`.
 *
 * Never edit this step once registered; a later change needs a new version.
 */
import type { SaveVersion } from './types';

const isRecord = (x: unknown): x is Record<string, unknown> => x !== null && typeof x === 'object' && !Array.isArray(x);

/** The step's one line; `planned.ts` finds the registered step by it. */
export const FOUNDER_SUMMARY = 'Founder reward: optional founder (absent unless the save is a Founder)';

/** The founder step at version `v` (its place in the chain). */
export function founderVersion(v: number): SaveVersion {
  return {
    v,
    summary: FOUNDER_SUMMARY,
    up: (input) => {
      const { founder, ...doc } = input as Record<string, unknown> & { founder?: unknown };
      return isRecord(founder) ? { ...doc, founder, v } : { ...doc, v };
    },
  };
}
