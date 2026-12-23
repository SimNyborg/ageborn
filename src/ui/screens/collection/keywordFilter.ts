/**
 * The Card Album's keyword filter (DESIGN A18.17.9: "a Collection filter by keyword"). Pure: it narrows the album's
 * entries to the cards of one signature family; an age's completion still counts all of its cards. Content without
 * signatures (live content until the switch-on, A18.17.13) has no families, so the filter never shows.
 */
import type { CardClass } from '@/core/cardClass';
import { unitClass } from '@/core/cardClass';
import type { CompiledContent, SignatureFamily } from '@/contracts';
import { familiesIn, kwName } from '../../components/keyword';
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

/**
 * The keyword chips of the filter sheet, sorted by name (review 9: thirty chips in card order were long to scan). A
 * keyword that reads like one of the sheet's class chips and whose cards all belong to that class is left to the
 * class chip, so the sheet says "Siege" once (the class finds the same cards).
 */
export function keywordChips(
  content: Pick<CompiledContent, 'units'> & { order?: { units?: readonly string[] } },
  classes: readonly { cls: CardClass; name: string }[],
  t: (key: string) => string,
  locale: string,
): SignatureFamily[] {
  const named = (f: SignatureFamily): string => t(kwName(f));
  const cardsOf = (f: SignatureFamily) => Object.values(content.units).filter((u) => u?.signature?.family === f);
  return familiesIn(content)
    .filter((f) => !classes.some((c) => c.name === named(f) && cardsOf(f).every((u) => u !== undefined && unitClass(u) === c.cls)))
    .sort((a, b) => named(a).localeCompare(named(b), locale));
}
