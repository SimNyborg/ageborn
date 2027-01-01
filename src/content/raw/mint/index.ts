/**
 * The release switch of the Mint (queue item 42, `docs/design-history/item42-gold-building.md` addendum A2).
 *
 * The Mint is a fifth fort kind that pays gold while it stands. Its rows live here, as an overlay applied only when
 * asked: the live game compiles without it ({@link LIVE_MINT} false), so the live content, its hash, stored replays
 * and the goldens cannot move. Tools, tests and dev pages compile `mintContentFor()` (`src/content/mint.ts`, a
 * separate entry; the tools' `--mint`, the app's `?dev=1&mint=1`).
 *
 * Types and pure functions only: {@link applyMint} returns patched copies and never mutates its inputs.
 */
import type { AgeId, CardId } from '@/contracts/ids';
import type { AgeRosterShape, MetaTables } from '../../types';
import { mint } from '../fortKit';
import type { FortSpec, RawContent } from '../types';

/** Whether the live game plays the Mint (false until the switch-on: art, sources and the owner check first). */
export const LIVE_MINT = false;

/** One Mint per age (addendum A6): the period's own coin-making job or object. */
export const MINT_ROWS: Readonly<Record<AgeId, FortSpec>> = {
  stone: mint('stone', 'gold_sluice'),
  bronze: mint('bronze', 'coin_press'),
  medieval: mint('medieval', 'penny_forge'),
  gunpowder: mint('gunpowder', 'assay_house'),
  industrial: mint('industrial', 'stamp_mill'),
  modern: mint('modern', 'bank_vault'),
  future: mint('future', 'gold_printer'),
  cosmic: mint('cosmic', 'ore_crane'),
};

/** Every Mint's card id, in age order. */
export const MINT_IDS: readonly CardId[] = Object.values(MINT_ROWS).map((m) => m.id);

/** An age's roster shape with one Mint; where its Album has headings (item 15's merged Future) the Mint joins the first, the age's own. */
function withMint(shape: AgeRosterShape, id: CardId): AgeRosterShape {
  const groups = shape.albumGroups?.map((g, i) => (i === 0 ? { ...g, cards: [...g.cards, id] } : g));
  return { ...shape, forts: { ...shape.forts, mint: 1 }, ...(groups ? { albumGroups: groups } : {}) };
}

/**
 * The raw and meta tables with the Mint: each age's fort table gains its Mint (appended, so every other fort keeps
 * its place) and its roster shape counts one Mint. Ages without a row (a raw copy of fewer ages) are left alone.
 */
export function applyMint(raw: RawContent, meta: MetaTables): { raw: RawContent; meta: MetaTables } {
  const ages = raw.ages.map((t) => {
    const row = MINT_ROWS[t.age];
    return row ? { ...t, forts: [...(t.forts ?? []), row] } : t;
  });
  const rosterShape = Object.fromEntries(
    Object.entries(meta.rosterShape).map(([age, shape]) => [age, MINT_ROWS[age as AgeId] ? withMint(shape, MINT_ROWS[age as AgeId].id) : shape]),
  ) as MetaTables['rosterShape'];
  return { raw: { ...raw, ages }, meta: { ...meta, rosterShape } };
}
