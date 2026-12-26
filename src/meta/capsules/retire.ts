/**
 * Item 55 P1 (owner decision 2026-12, "fewer capsule kinds and tiers"): the ladder is Clay, Bronze, Silver,
 * Gold and Aeon; Jade and Platinum are retired (`capsules.retired`). No save step is needed:
 *
 * - a capsule of a retired tier that already waits in the tray opens as the tier `retired[t].holds` names
 *   (Jade as Silver, Platinum as Gold). Its cards were rolled when it was earned and stay exactly as they
 *   are; the content checks that they already meet that tier's promise, so the player loses nothing;
 * - a Sundial bag slot or a fixed reward of a retired tier is rolled as `retired[t].grants` (Jade as Silver,
 *   which makes Jade's guarantees since P1; Platinum as Aeon) (`bag.ts`, `grant.ts`);
 * - under the Conquest fold (item 55 design-8) an unopened Conquest Capsule is a War Path Capsule, the
 *   kind the War Path's Conqueror chests use now (both are fixed-tier and count for pity);
 * - pity counters are untouched, and the bag in progress keeps every slot.
 *
 * The first timer tick does this once (`capsule.tiers5`); the Capsules tab's ladder card (the
 * `notice.capsuleLadder` flag) then says so in one line when it changed something for this save.
 */
import type { PendingCapsule, SaveDoc } from '@/contracts';
import { bagSlotTier, heldTier, type Content } from '@/content';
import { CONQUEST_FOLD_LIVE } from '@/content/conquestFold';
import { CAPSULE_LADDER_NOTICE_FLAG } from '../legacyAeons';

/** Set once the first tick has moved this save to the five-tier ladder (item 55 P1). */
export const FIVE_TIERS_FLAG = 'capsule.tiers5';

/** A tray capsule as it opens on today's ladder: a retired tier as the live tier it holds (item 55 P1). */
export function heldCapsule(t: Pick<Content, 'capsules'>, c: PendingCapsule, folded = CONQUEST_FOLD_LIVE): PendingCapsule {
  const caps = t.capsules;
  const tier = heldTier(caps, c.tier);
  const startTier = heldTier(caps, c.startTier);
  const kind = folded && c.kind === 'conquest' ? 'warPath' : c.kind;
  return tier === c.tier && startTier === c.startTier && kind === c.kind ? c : { ...c, tier, startTier, kind };
}

/**
 * Moves the save to the five-tier ladder once (item 55 P1): relabels the tray (see {@link heldCapsule}) and
 * opens the ladder card when a retired tier was in the tray or the bag, or the old card was still open.
 * Returns the same object when there is nothing to do.
 */
export function retireTiers(s: SaveDoc, t: Pick<Content, 'capsules'>, folded = CONQUEST_FOLD_LIVE): SaveDoc {
  if (s.flags[FIVE_TIERS_FLAG] === true) return s;
  const caps = t.capsules;
  const retired = (tier: PendingCapsule['tier']): boolean => caps.retired[tier] !== undefined;
  let relabelled = false;
  const pending = s.capsules.pending.map((c) => {
    const live = heldCapsule(t, c, folded);
    if (retired(c.tier) || retired(c.startTier)) relabelled = true;
    return live;
  });
  const changed = pending.some((c, i) => c !== s.capsules.pending[i]);
  const retiredInBag = s.capsules.bag.some((code) => {
    const tier = caps.bagCodes[code];
    return tier !== undefined && retired(tier) && bagSlotTier(caps, code) !== null;
  });
  const notice = relabelled || retiredInBag || s.flags[CAPSULE_LADDER_NOTICE_FLAG] === true;
  return {
    ...s,
    capsules: changed ? { ...s.capsules, pending } : s.capsules,
    flags: { ...s.flags, [FIVE_TIERS_FLAG]: true, ...(notice ? { [CAPSULE_LADDER_NOTICE_FLAG]: true } : {}) },
  };
}
