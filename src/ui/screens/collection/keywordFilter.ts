/**
 * The Card Album's keyword filter (DESIGN A18.17.9: "a Collection filter by keyword"). Pure: it narrows the album's
 * entries to the cards of one signature family; an age's completion still counts all of its cards. Content without
 * signatures (live content until the switch-on, A18.17.13) has no families, so the filter never shows.
 */
import type { CardClass } from '@/core/cardClass';
import { unitClass } from '@/core/cardClass';
import type { CompiledContent } from '@/contracts';
import { keywordKey, keywordsIn, kwName, parseKeywordKey, type KeywordKey } from '../../components/keyword';
import type { Dex } from '../model/dex';

/** A chip of the filter (a family, or `<family>.<variant>` for a drop-3 variant chip), or every card. */
export type KeywordPick = KeywordKey | 'all';

/** The album with only the cards whose chip is `pick` (all of them for `'all'`): a variant chip finds its variant only. */
export function filterByKeyword(dex: Dex, content: Pick<CompiledContent, 'units'>, pick: KeywordPick): Dex {
  if (pick === 'all') return dex;
  let shown = 0;
  const ages = dex.ages.map((a) => {
    const entries = a.entries.filter((e) => keywordKey(content.units[e.id]?.signature) === pick);
    shown += entries.length;
    return { ...a, entries };
  });
  return { ...dex, ages, shown };
}

/**
 * The keyword chips of the filter sheet, sorted by name (review 9: thirty chips in card order were long to scan). A
 * keyword that reads like one of the sheet's class chips and whose cards all belong to that class is left to the
 * class chip, so the sheet says "Siege" once (the class finds the same cards). A variant chip (drop 3's Repair, Mend,
 * Decoys and Brood) is its own entry, beside the plain family's.
 */
export function keywordChips(
  content: Pick<CompiledContent, 'units'> & { order?: { units?: readonly string[] } },
  classes: readonly { cls: CardClass; name: string }[],
  t: (key: string) => string,
  locale: string,
): KeywordKey[] {
  const named = (k: KeywordKey): string => {
    const p = parseKeywordKey(k);
    return t(kwName(p.family, p.variant));
  };
  const cardsOf = (k: KeywordKey) => Object.values(content.units).filter((u) => keywordKey(u?.signature) === k);
  return keywordsIn(content)
    .filter((f) => !classes.some((c) => c.name === named(f) && cardsOf(f).every((u) => u !== undefined && unitClass(u) === c.cls)))
    .sort((a, b) => named(a).localeCompare(named(b), locale));
}
