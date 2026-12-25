/**
 * Call signs (item 41 design 5.7): a first word, a thing of one of the eight ages; a second word, a creature or a
 * trade; and a number 10-99 the server picks from the pair's free numbers. Only ids travel and are stored, so each
 * viewer reads a call sign in their own language (item 6).
 *
 * PROTOTYPE NOTE: the design puts the word lists in `content/raw/callSigns.ts` (phase L2, with the copy pass and the
 * native-reader vetting). These are the design's starting lists; once content has them, this module imports them.
 * The ids are the English words in lower case.
 */

/** First words by age (five each); the age gives the row's emblem. */
export const FIRST_WORDS: Readonly<Record<string, string>> = Object.fromEntries(
  (
    [
      ['stone', ['flint', 'ochre', 'antler', 'tusk', 'hearth']],
      ['bronze', ['olive', 'amphora', 'laurel', 'trireme', 'copper']],
      ['medieval', ['anvil', 'quill', 'drawbridge', 'gauntlet', 'candle']],
      ['gunpowder', ['musket', 'tricorn', 'fuse', 'galleon', 'cannonball']],
      ['industrial', ['piston', 'rivet', 'cog', 'boiler', 'gaslamp']],
      ['modern', ['radar', 'jeep', 'morse', 'periscope', 'sonar']],
      ['future', ['rover', 'circuit', 'magnet', 'monorail', 'jetpack']],
      ['cosmic', ['comet', 'crater', 'orbit', 'satellite', 'telescope']],
    ] as const
  ).flatMap(([age, words]) => words.map((w) => [w, age])),
);

export const SECOND_WORDS: readonly string[] = [
  'bison',
  'hare',
  'marmot',
  'mole',
  'newt',
  'magpie',
  'pelican',
  'wombat',
  'ibex',
  'tapir',
  'stork',
  'lark',
  'kestrel',
  'osprey',
  'plover',
  'dormouse',
  'pika',
  'okapi',
  'gazelle',
  'hoopoe',
  'quail',
  'curlew',
  'ermine',
  'miller',
  'potter',
  'cobbler',
  'weaver',
  'mapmaker',
  'lamplighter',
  'beekeeper',
  'bugler',
  'farrier',
  'cooper',
  'gardener',
  'saddler',
  'clockmaker',
  'bookbinder',
  'locksmith',
  'tailor',
  'juggler',
  'shepherd',
  'thatcher',
  'wheelwright',
  'tinsmith',
  'signaller',
  'boatwright',
  'stonemason',
];
const SECOND = new Set(SECOND_WORDS);

/** Numbers used as hate or sexual codes are never assigned (the copy pass completes the list). */
export const BLOCKED_NUMBERS: ReadonlySet<number> = new Set([14, 18, 28, 69, 88]);
export const NUMBERS: readonly number[] = Array.from({ length: 90 }, (_, i) => i + 10).filter((n) => !BLOCKED_NUMBERS.has(n));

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
