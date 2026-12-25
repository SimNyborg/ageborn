/**
 * "Lead a troop" tuning (queue item 28 prototype; `docs/design-history/item28-unit-control.md` 6.1). Data only:
 * the match config carries a copy (`MatchConfig.lead`) when a match allows leading, so the compiled content and
 * its hash stay as they are while the feature is a prototype behind its dev switch.
 */
import type { LeadTuning } from '@/contracts';

export const LEAD_TUNING: Readonly<LeadTuning> = {
  ringMs: 15000,
  refillBp: 5000,
  startMinMs: 3000,
  strikeBp: 15000,
  strikeReloadMs: 6000,
  backBp: 7000,
};
