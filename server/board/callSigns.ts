/**
 * Call signs (item 41 design 5.7): a first word, a thing of one of the eight ages; a second word, a creature or a
 * trade; and a number 10-99 the server picks from the pair's free numbers. Only ids travel and are stored, so each
 * viewer reads a call sign in their own language (item 6).
 *
 * The word lists live in the game's content (`src/content/callSigns.ts`, phase L2), so the game and the server share
 * one copy. The ids are the English words in lower case.
 */

import { CALL_SIGN_BLOCKED_NUMBERS, CALL_SIGN_FIRST, CALL_SIGN_NUMBERS, CALL_SIGN_SECOND } from '@/content/callSigns';

/** First words with their age (the age gives the row's emblem). */
export const FIRST_WORDS: Readonly<Record<string, string>> = CALL_SIGN_FIRST;

export const SECOND_WORDS: readonly string[] = CALL_SIGN_SECOND;
const SECOND = new Set(SECOND_WORDS);

/** Numbers used as hate or sexual codes are never assigned. */
export const BLOCKED_NUMBERS: ReadonlySet<number> = new Set(CALL_SIGN_BLOCKED_NUMBERS);
export const NUMBERS: readonly number[] = CALL_SIGN_NUMBERS;

export interface CallSign {
  a: string;
  b: string;
  n: number;
}

/** Pairs retired by commit (moderation.ts adds to it); checked across the join as well as per word. */
export function pairAllowed(a: string, b: string, retired: ReadonlySet<string>): boolean {
  return Object.hasOwn(FIRST_WORDS, a) && SECOND.has(b) && !retired.has(`${a}:${b}`);
}

export function ageOf(a: string): string | null {
  return Object.hasOwn(FIRST_WORDS, a) ? (FIRST_WORDS[a] as string) : null;
}

/** The free numbers of a pair, given the taken ones. */
export function freeNumbers(taken: readonly number[]): number[] {
  const t = new Set(taken);
  return NUMBERS.filter((n) => !t.has(n));
}
