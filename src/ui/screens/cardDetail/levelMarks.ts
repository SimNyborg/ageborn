/**
 * P3 phase 1 (design 4.4 "Before paying"): the first tap of the two-tap upgrade names the mark the next level brings,
 * at L3 -> L4 (the age's L4 token) and L9 -> L10 (its moving piece): "Lv 4: white clay war paint". Only while the
 * level marks show (the app sets {@link levelMarksUi} from the visuals' switch at boot) and only for troops of an age
 * that has marks. L6 -> L7 names the trick in phase 2 (the crest arrives with it).
 */
import { signal } from '@preact/signals';
import type { AgeId } from '@/contracts';

/** Whether the level marks show on this page (set once by the app at boot; off in the live game until released). */
export const levelMarksUi = signal(false);

/** The ages whose troops wear marks (as the visuals' kit list, `MARKS_AGES`; a test holds the two together). */
export const MARKED_AGES: readonly AgeId[] = ['stone', 'bronze', 'medieval', 'gunpowder', 'industrial', 'modern', 'future', 'cosmic'];

/** The level whose first tap names a mark, by the level before it: L3 -> L4, L9 -> L10. */
const NAMED: Readonly<Record<number, 'lv4' | 'lv10'>> = { 3: 'lv4', 9: 'lv10' };

/**
 * The i18n key of the mark the next level brings and that level, or null (no mark on this step, not a troop, an age
 * without marks, or the marks off).
 */
export function nextMarkKey(o: { kind: string; age: AgeId; level: number; on?: boolean }): { key: string; level: number } | null {
  if (!(o.on ?? levelMarksUi.value) || o.kind !== 'unit' || !MARKED_AGES.includes(o.age)) return null;
  const tier = NAMED[o.level];
  return tier ? { key: `marks.${o.age}.${tier}`, level: o.level + 1 } : null;
}
