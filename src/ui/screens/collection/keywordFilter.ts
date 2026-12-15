/**
 * The Card Album's keyword filter (DESIGN A18.17.9: "a Collection filter by keyword"). Pure: it narrows the album's
 * entries to the cards of one signature family; an age's completion still counts all of its cards. Content without
 * signatures (live content until the switch-on, A18.17.13) has no families, so the filter never shows.
 */
import type { CompiledContent, SignatureFamily } from '@/contracts';
import type { Dex } from '../model/dex';

export type KeywordPick = SignatureFamily | 'all';

/** The album with only the cards of `family` (all of them for `'all'`). */
export function filterByKeyword(dex: Dex, content: Pick<CompiledContent, 'units'>, family: KeywordPick): Dex {
  if (family === 'all') return dex;
  let shown = 0;
  const ages = dex.ages.map((a) => {
    const entries = a.entries.filter((e) => content.units[e.id]?.signature?.family === family);
    shown += entries.length;
    return { ...a, entries };
  });
  return { ...dex, ages, shown };
}
