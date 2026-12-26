/**
 * The UI pieces of item 15's merge (design 3.2 and 5.9), behind its switch: the Album's three crew headings in the
 * merged Future section, and the Army's one-time "Your Cosmic deck" card (the save step's `legacyCosmic` note; the
 * first thing to cut if time is short, 6.8). The strings ship now; the screens use these keys from the switch-on.
 */

/** A crew of the merged Future (art direction and copy, not a rule). */
export type Merge15Crew = 'city' | 'fleet' | 'moon';

const CREW_KEYS: Readonly<Record<Merge15Crew, string>> = {
  city: 'ui.dex.crew.city',
  fleet: 'ui.dex.crew.fleet',
  moon: 'ui.dex.crew.moon',
};

/** The Album heading of a crew. */
export function crewHeadingKey(crew: Merge15Crew): string {
  return CREW_KEYS[crew];
}

/** The keys of the "Your Cosmic deck" card: title, body and its two choices. */
export const COSMIC_DECK_KEYS = {
  title: 'ui.army.cosmicDeck.title',
  body: 'ui.army.cosmicDeck.body',
  use: 'ui.army.cosmicDeck.use',
  keep: 'ui.army.cosmicDeck.keep',
} as const;
