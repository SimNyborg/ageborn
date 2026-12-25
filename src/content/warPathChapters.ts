/**
 * War Path chapters (queue item 15, design 5.6): reading a level's or a card's chapter.
 *
 * A level id names its chapter (`wp.<chapter>.lNN`, `wp.<chapter>.sN`), and ids are stable forever. In live content
 * every region is one chapter, so a level's chapter is its region and its chapter number is its `index` (sides:
 * `side.n`). In the merged build (`contentFor({ merge15: true })`) the Future region holds two chapters, the City
 * (`wp.future.*`) and the Moon (`wp.cosmic.*`): the Moon's levels carry `region: 'future'` and indices 11 to 20, but
 * their ids, and the War Path grants of the ex-Cosmic cards (`warPathLevel` 4, 6, 8 ...), still count within the
 * chapter. These helpers are the one place that maps between the two, so meta and the UI model read both shapes the
 * same way. Pure; for live content every helper returns what the region-based code did before.
 */
import type { AgeId, CardId } from '@/contracts';
import type { WarPathLevel, WarPathTables } from './types';

interface WithWarPath {
  warPath: WarPathTables;
}

/** The chapter a level id names (`wp.cosmic.l05` → `cosmic`). */
export function levelChapter(id: string): AgeId {
  return id.split('.')[1] as AgeId;
}

/** A level's number within its chapter (`wp.cosmic.l05` → 5, `wp.cosmic.s2` → 2). */
export function levelNumber(id: string): number {
  return Number(id.slice(id.lastIndexOf('.') + 2));
}

/** A chapter's level id (`chapterLevelId('cosmic', 5)` → `wp.cosmic.l05`). */
export function chapterLevelId(chapter: AgeId, n: number): string {
  return `wp.${chapter}.l${String(n).padStart(2, '0')}`;
}

/** A chapter's side-node id (`wp.cosmic.s1`). */
export function chapterSideId(chapter: AgeId, n: 1 | 2): string {
  return `wp.${chapter}.s${n}`;
}

/** The chapter whose levels grant this card on the War Path: `cardChapter` in a merged build, else the card's age. */
export function cardChapter(t: WithWarPath, id: CardId, age: AgeId): AgeId {
  return t.warPath.cardChapter?.[id] ?? age;
}

/** A chapter's main levels and side nodes (a region without chapters is one chapter, named by its age). */
export function chapterLevels(t: WithWarPath, chapter: AgeId): { levels: string[]; sides: string[] } {
  for (const r of t.warPath.regions) {
    const c = r.chapters?.find((x) => x.id === chapter);
    if (c) return { levels: c.levels, sides: c.sides ?? [] };
  }
  const r = t.warPath.regions.find((x) => x.age === chapter && !x.chapters);
  return r ? { levels: r.levels, sides: r.sides ?? [] } : { levels: [], sides: [] };
}

/** The main level a side node hangs off (`side.after` counts in the region, as `index` does). */
export function sideParentId(t: WithWarPath, level: WarPathLevel): string | null {
  if (!level.side) return null;
  const r = t.warPath.regions.find((x) => x.age === level.region);
  return r?.levels[level.side.after - 1] ?? null;
}

/**
 * Where a War Path card's level sits on the map: its region and its index there, as the map shows it (the Moon's
 * L7 of the merged build is Future 17). Null for a card with no War Path level or a level the content lacks.
 */
export function cardWarPathPlace(t: WithWarPath, card: { id: CardId; age: AgeId; warPathLevel?: number }): { region: AgeId; index: number } | null {
  if (card.warPathLevel === undefined) return null;
  const level = t.warPath.levels[chapterLevelId(cardChapter(t, card.id, card.age), card.warPathLevel)];
  return level ? { region: level.region, index: level.index } : null;
}
