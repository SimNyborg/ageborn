/**
 * The match-story switch (queue item 58, change 6, "The match story"; `docs/design-history/item58-strategic-depth.md`
 * 3.3): the battle records the war ledger (army lead, base HP gap, the turning point, idle gold, what each economy pick
 * returned) for the Result. Off for players until the owner turns it on (`MATCH_STORY_RELEASED`); `?dev=1&story=1`
 * turns it on to try it, in a dev build and on the Pages build alike (like `?dev=1&stakes=1`).
 *
 * Part a (this switch's first use) only records: nothing shows yet, and the Result card follows in part b. It is a
 * reading of the public state and the events: no sim, contract or save change, so it never touches balance.
 */

/** The release switch: true records the match story and shows the war's ledger on the Result for every player. */
export const MATCH_STORY_RELEASED = false;

/** The URL flag (with `dev=1`). */
export const MATCH_STORY_PARAM = 'story';

/**
 * Is the match story on for this page? Released, or `?dev=1&story=1` (`?dev=1&story=0` turns it off). `released` is
 * the switch (a parameter only so the tests can cover both of its values).
 */
export function matchStoryOn(search: string, released: boolean = MATCH_STORY_RELEASED): boolean {
  const q = new URLSearchParams(search);
  if (q.get('dev') === '1') {
    const v = q.get(MATCH_STORY_PARAM);
    if (v === '1') return true;
    if (v === '0') return false;
  }
  return released;
}

/** `matchStoryOn` for this page's URL (false where there is no page, as in tests and headless tools). */
export function matchStoryHere(): boolean {
  const loc = (globalThis as { location?: { search?: string } }).location;
  return matchStoryOn(loc?.search ?? '');
}
