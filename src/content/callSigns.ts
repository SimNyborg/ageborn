/**
 * Call signs for the Daily leaderboard (queue item 41, design 5.7): the public name a player who joins the board
 * carries there. A first word is a thing of one of the eight ages (five each; the age gives the row its emblem), a
 * second word is a creature or a trade, and the server adds a number 10-99 from the pair's free numbers: "Flint
 * Marmot 27". Only ids travel and are stored, so each viewer reads a call sign in their own language (item 6); the
 * words are `callSign.first.<id>` and `callSign.second.<id>` in i18n.
 *
 * Data only, and outside the compiled content: the lists never change a match, so they stay out of the content hash
 * the server checks runs against. The server (`server/board/callSigns.ts`) imports these lists, so the game and the
 * server share one copy. Every word was picked by hand: no card, General, title, rank, frame, banner, arena,
 * difficulty, AI Commander or found-player word (`content/test/callSigns.test.ts`), and no pair reads badly across
 * its join.
 */
import type { AgeId } from '@/contracts';

/** First words by age, in the order a picker shows them. */
export const CALL_SIGN_FIRST_BY_AGE: Readonly<Record<AgeId, readonly string[]>> = {
  stone: ['flint', 'ochre', 'antler', 'tusk', 'hearth'],
  bronze: ['olive', 'amphora', 'laurel', 'trireme', 'copper'],
  medieval: ['anvil', 'quill', 'drawbridge', 'gauntlet', 'candle'],
  gunpowder: ['powderhorn', 'tricorn', 'fuse', 'galleon', 'cannonball'],
  industrial: ['piston', 'rivet', 'cog', 'boiler', 'gaslamp'],
  modern: ['radar', 'jeep', 'morse', 'periscope', 'sonar'],
  future: ['rover', 'circuit', 'magnet', 'monorail', 'hologram'],
  cosmic: ['comet', 'nebula', 'orbit', 'satellite', 'telescope'],
};

/** Every first word with its age. */
export const CALL_SIGN_FIRST: Readonly<Record<string, AgeId>> = Object.fromEntries(
  (Object.entries(CALL_SIGN_FIRST_BY_AGE) as [AgeId, readonly string[]][]).flatMap(([age, words]) => words.map((w) => [w, age] as const)),
);

/** Second words: creatures, then trades. */
export const CALL_SIGN_SECOND: readonly string[] = [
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

/** Numbers never assigned: codes used for hate or sexual content. The server picks only from the rest. */
export const CALL_SIGN_BLOCKED_NUMBERS: readonly number[] = [14, 18, 28, 69, 83, 88];

/** The numbers a call sign can carry, lowest first. */
export const CALL_SIGN_NUMBERS: readonly number[] = Array.from({ length: 90 }, (_, i) => i + 10).filter((n) => !CALL_SIGN_BLOCKED_NUMBERS.includes(n));

/**
 * The leaderboard's contact address for questions and deletion requests (design 5.8, owner step 5: a separate
 * address made for the game, so the owner's own stays private). Null until the owner names it; a release that
 * switches the leaderboard on is blocked while it is null (tests/integrity/boardContact.test.ts).
 */
export const BOARD_CONTACT: string | null = null;
