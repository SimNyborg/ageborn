/**
 * The stakes switch (queue item 58, change 2, "Show the stakes"; `docs/design-history/item58-strategic-depth.md`
 * 3.3): the lane bands for Last Stand's reach and the falling gate, the Siege call, and the defeat's real cause on
 * the Result. Off for players until the owner turns it on (`STAKES_RELEASED`); `?dev=1&stakes=1` turns it on to try
 * it, in a dev build and on the Pages build alike (like `?dev=1&autopilot=1`), so the owner can play it on a phone.
 * It is presentation only: no sim, contract or save change, so it never touches balance, and a player who never
 * types the flag never sees it.
 */

/** The release switch: true shows the stakes to every player. */
export const STAKES_RELEASED = false;

/** The URL flag (with `dev=1`). */
export const STAKES_PARAM = 'stakes';

/** Is the stakes view on for this page? Released, or `?dev=1&stakes=1` (`?dev=1&stakes=0` turns it off). */
export function stakesOn(search: string): boolean {
  const q = new URLSearchParams(search);
  if (q.get('dev') === '1') {
    const v = q.get(STAKES_PARAM);
    if (v === '1') return true;
    if (v === '0') return false;
  }
  return STAKES_RELEASED;
}

/** `stakesOn` for this page's URL (false where there is no page, as in tests and headless tools). */
export function stakesHere(): boolean {
  const loc = (globalThis as { location?: { search?: string } }).location;
  return stakesOn(loc?.search ?? '');
}
