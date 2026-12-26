/**
 * The Mint for bots (queue item 42, `docs/design-history/item42-gold-building.md` addendum A4). A Mint is a
 * quiet-lane investment: 150 gold now for 25 gold every 10 s, ten times, on a Home pad the enemy can reach.
 * Bots build it under the player's rules only (the same `fort` command, pads, recharge, caps, pop and price),
 * from the delayed public observation, and attack the enemy's.
 *
 * | Rule | |
 * |---|---|
 * | Who | tier III and up (`tiers.ts`), Baroness Ledger first (`fortPrefer: ['mint']`) |
 * | When | slot ready; gold ≥ price + the tier's gold float; no enemy trained ground unit in the bot's half and no enemy wave worth 300+ within 900 lu of mid-lane; the bot's army worth ≥ 0.8 × the enemy's; the Mint pays back before Siege (now + scaffold + payback + 10 s); VII+ never while banking for a wave |
 * | Pad | the most rearward safe Home pad (a wall's is the most forward) |
 * | Ledger | a `mint` saving goal after the Treasury goal, so trains wait for it on a quiet lane |
 * | Attack | a standing enemy Mint counts in push gate D at 1 × its price (`fortDefence`); from tier V a standing enemy Mint with payouts left lowers the push threshold 10% (Rook 15%), from VII only while the bot's army is at least D |
 * | Mistake | "builds a Mint with a wave coming": the Mint when only the quiet-lane rule held it back |
 *
 * Without Mint content (the live game) no fort slot holds a Mint and no enemy fort is one, so nothing here runs.
 */
import { BP, msToTicks } from '@/core';
import type { CardBook } from './book';
import type { FortPlanInput } from './forts';
import type { SeenFort, View } from './view';

/** An enemy wave worth this much (whole gold) near mid-lane makes the lane loud (A16.14.7's wall rule). */
export const MINT_WAVE_MIN = 300;
/** The bot's army is worth at least this much of the enemy's (bp). */
export const MINT_ARMY_BP = 8000;
/** The Mint must pay back this long before Siege begins (ticks, 10 s). */
export const MINT_MARGIN_TICKS = 200;
/** A Mint is a spare-gold move, as a camp is (forts.ts CAMP_SCORE). */
export const MINT_SCORE = 12000;
/** The push threshold against a standing enemy Mint: 10% lower (V+), 15% for Rook (`fortAnswer`). */
export const MINT_RAID_BP = 1000;
export const MINT_RAID_ANSWER_BP = 1500;

/** Ticks from placement until a Mint of this slot has paid back its price, or null without Mint data. */
export function mintPaybackTicks(book: CardBook, card: string): number | null {
  const m = book.content.forts[card]?.mint;
  const r = book.econ.fort;
  const f = book.forts[card];
  if (!m || !r || !f || m.goldPerPayout <= 0) return null;
  const payouts = Math.trunc((f.value + m.goldPerPayout - 1) / m.goldPerPayout);
  return r.scaffoldTicks + payouts * msToTicks(m.everyMs);
}

/** Is the lane quiet enough for a Mint: no enemy trained ground unit in the bot's half, no wave near mid-lane? */
export function mintQuiet(v: View, mid: number, approach: number): boolean {
  let near = 0;
  for (const u of v.foes) {
    if (u.air) continue;
    if (u.p < mid && !u.summoned && !u.levy) return false;
    if (u.p < mid + approach) near += u.value;
  }
  return near < MINT_WAVE_MIN;
}

/** The most rearward safe Home pad (index), else `fallback()` (forts.ts's rear-pad reading), or null. */
export function rearSafeHomePad(v: View, fallback: () => number | null): number | null {
  const slot = v.fort;
  if (!slot) return null;
  let best: number | null = null;
  slot.pads.forEach((p, i) => {
    if (!p.safe || !p.legal || p.kind !== 'home') return;
    if (best === null || p.p < (slot.pads[best]?.p ?? 0)) best = i;
  });
  return best ?? fallback();
}

export interface MintReading {
  /** Every rule holds. */
  ok: boolean;
  /** Every rule but the quiet lane holds: the "Mint with a wave coming" mistake. */
  onlyWave: boolean;
}

const NO: MintReading = { ok: false, onlyWave: false };

/**
 * Is a Mint due (A4 "When", without the slot, gold and pad checks the callers make)? The army rule, the
 * payback before Siege and VII+'s no-Mint-while-banking, then the quiet lane.
 */
export function mintDue(v: View, i: FortPlanInput, mid: number, approach: number): MintReading {
  const slot = v.fort;
  if (!slot || slot.def.kind !== 'mint') return NO;
  if (i.tier.fortNoBank && i.banking) return NO;
  if (v.myArmy * BP < MINT_ARMY_BP * v.foeArmy) return NO;
  const payback = mintPaybackTicks(i.book, slot.card);
  if (payback === null) return NO;
  const siege = i.siegeTick ?? null;
  if (siege !== null && v.now + slot.readyIn + payback + MINT_MARGIN_TICKS > siege) return NO;
  const quiet = mintQuiet(v, mid, approach);
  return { ok: quiet, onlyWave: !quiet };
}

/** A standing enemy Mint with payouts left (scaffolds and closing Mints are not worth a raid yet). */
export function standingFoeMint(foeForts: readonly SeenFort[]): boolean {
  return foeForts.some((f) => f.kind === 'mint' && !f.scaffold && (f.mintLeft ?? 0) > 0);
}

/**
 * The push threshold against a standing enemy Mint (A4 "Attack"): lowered by 10% (Rook 15%) from tier V; from VII
 * only while the bot's army is worth at least D. Unchanged otherwise (and always without Mints).
 */
export function mintRaidGate(gateBp: number, o: { raid: boolean; parity: boolean; answer: boolean; foeForts: readonly SeenFort[]; myArmy: number; defence: number; floorBp: number }): number {
  if (!o.raid || !standingFoeMint(o.foeForts)) return gateBp;
  if (o.parity && o.myArmy < o.defence) return gateBp;
  const cut = o.answer ? MINT_RAID_ANSWER_BP : MINT_RAID_BP;
  // Never above the gate it was given (a ball reading may already have set it below the floor).
  return Math.min(gateBp, Math.max(o.floorBp, Math.trunc((gateBp * (BP - cut)) / BP)));
}
