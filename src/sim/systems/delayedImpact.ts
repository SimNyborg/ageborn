/**
 * The delayed impact (signatures drop 3, DESIGN A18.17.18; B3 step 10): Fuse's charges and Dive's landings, whose source
 * must still be alive, unstunned and outside a running enemy power's telegraph when they land.
 *
 * M0 stub (docs/signatures/PLAN-3.md 6.1 item 2): the lead landed only this empty step, reached from
 * `systems/projectiles.ts` by one dispatch hook, so the shared files are in place before the SIM tracks split. SIM-A3
 * owns this file and replaces the stub with the machinery (its record type, the carrier-follow, the source check, the
 * blast and the landing), compiled in `sig3aRules.ts` (PLAN-3 6.2). Until then nothing is pending on any content, so the
 * step does nothing and every golden keeps its hash.
 */
import type { Ctx } from '../state';

/** B3 step 10, after the projectiles: advances pending delayed impacts and collects those that land. M0: none exist. */
export function stepDelayed(ctx: Ctx): void {
  void ctx;
}
