/**
 * The founder reward's save version (queue item 35, design item35 7.2). PREPARED, NOT REGISTERED: this step is not in
 * `SAVE_VERSIONS` yet. The orchestrator registers it when the owner approves the window, in the same change that turns
 * `content.founder.phase` on (a test fails if the two disagree).
 *
 * Registering it:
 * 1. Set {@link FOUNDER_SAVE_VERSION} to the next free version (planned as 19; item 15 also planned a 19, so the
 *    number is provisional and lives only here).
 * 2. Append {@link founderVersion} to `SAVE_VERSIONS` in `index.ts`.
 * 3. Freeze `test/fixtures/v<N>.json` from `test/fixtures/founder/founder-two-hands.json` with `"v": N` added (the
 *    founder fixtures carry no `v`: the tests set it from the constant, so the number is named once).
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

/** The founder reward's save version: the one place its number is written. */
export const FOUNDER_SAVE_VERSION = 19;

const isRecord = (x: unknown): x is Record<string, unknown> => x !== null && typeof x === 'object' && !Array.isArray(x);

export const founderVersion: SaveVersion = {
  v: FOUNDER_SAVE_VERSION,
  summary: 'Founder reward: optional founder (absent unless the save is a Founder)',
  up: (input) => {
    const { founder, ...doc } = input as Record<string, unknown> & { founder?: unknown };
    return isRecord(founder) ? { ...doc, founder, v: FOUNDER_SAVE_VERSION } : { ...doc, v: FOUNDER_SAVE_VERSION };
  },
};
