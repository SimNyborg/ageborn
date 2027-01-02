/**
 * The live content with the release gate open (`released: false` dropped from every card, fort, power
 * and skin), as it will compile once every held-back card's art ships. Tests of a content wave's own
 * rules (its roster, pools, side nodes, skins) run on this, so they keep checking the wave while the
 * game itself hides it (docs/decisions.md, release gate). Test data only; nothing in the game reads it.
 */
import { compileContent } from '@/content/compile';
import { baseMetaTables, counterFile, metaTables, type Content } from '@/content';
import { raw as baseRaw } from '@/content/raw';
import { LIVE_OVERLAYS, LIVE_SIGNATURE_DROP, applyOverlays } from '@/content/raw/signatures';
import { applyMerge15, MERGE15_LIVE } from '@/content/raw/merge15';
import type { RawContent } from '@/content/raw/types';
import { skinList } from '@/content/skins';

function open<T extends { released?: boolean }>(x: T): T {
  const { released, ...rest } = x;
  void released;
  return rest as T;
}

/** The raw tables with every `released` flag removed. */
/**
 * The live raw tables: the drops the live game plays applied, then item 15's merge once it is live, as
 * `src/content/index.ts` builds them (none of either at drop 0).
 */
const overlaid = applyOverlays(baseRaw, baseMetaTables, LIVE_SIGNATURE_DROP, LIVE_OVERLAYS);
const raw: RawContent = (MERGE15_LIVE ? applyMerge15(overlaid.raw, overlaid.meta) : overlaid).raw;

export const rawAllReleased: RawContent = {
  ...raw,
  ages: raw.ages.map((t) => ({ ...t, units: t.units.map(open), turrets: t.turrets.map(open), ...(t.forts ? { forts: t.forts.map(open) } : {}) })),
  powers: raw.powers.map(open),
};

/** The compiled content with the release gate open. */
export const contentAllReleased: Content = compileContent({ raw: rawAllReleased, meta: metaTables, skins: skinList.map(open), counters: counterFile });

/**
 * The game before the signature drops (drop 0) with every card released: the A5 tables' own rows, whatever is live
 * (eight ages, also once item 15's merge is live).
 */
export const contentAllReleasedBeforeDrops: Content = (LIVE_SIGNATURE_DROP as number) === 0 && !MERGE15_LIVE
  ? contentAllReleased
  : compileContent({
    raw: { ...baseRaw, ages: baseRaw.ages.map((t) => ({ ...t, units: t.units.map(open), turrets: t.turrets.map(open), ...(t.forts ? { forts: t.forts.map(open) } : {}) })), powers: baseRaw.powers.map(open) },
    meta: baseMetaTables,
    skins: skinList.map(open),
    counters: counterFile,
  });
