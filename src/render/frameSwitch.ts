/**
 * The battle framing's two release switches (item 38). The phone part (room over the bases, the narrow tray, the
 * research chip, the Twins' face) hangs on {@link FRAME_V2_LIVE}; the 1,200 lu desktop view on
 * {@link FRAME_V2_DESKTOP_LIVE}. Both are live. `?dev=1&frame=2` shows both parts and `?dev=1&frame=1` neither, to compare.
 *
 * The HUD may not import this layer (DESIGN B2), so `ui/hud/frameSwitch.ts` keeps its own copy of both;
 * `test/framing.test.ts` holds the two together. Flip both.
 */

/** Phones and windows under 1,280 px, and the Twins' face everywhere: live since 2027-01-01 (orchestrator; 15 px cards were a fault). */
export const FRAME_V2_LIVE = true;

/** The desktop part, from 1,280 px (1,200 lu instead of 1,400, troops 17% larger): live since 2027-01-02, the owner's answer. */
export const FRAME_V2_DESKTOP_LIVE = true;

/** The page's query (empty outside a browser). */
function pageSearch(): string {
  const s = (globalThis as { location?: { search?: unknown } }).location?.search;
  return typeof s === 'string' ? s : '';
}

/** The dev page's own choice (`?dev=1&frame=1` the framing before it, `&frame=2` all of the new one), or null. */
function asked(search: string): boolean | null {
  const q = new URLSearchParams(search);
  const frame = q.get('dev') === '1' ? q.get('frame') : null;
  return frame === '2' ? true : frame === '1' ? false : null;
}

/** Whether this page shows the new framing on phones and windows under 1,280 px: the release switch, or the dev page's choice. */
export function frameV2Enabled(search: string = pageSearch(), live: boolean = FRAME_V2_LIVE): boolean {
  return asked(search) ?? live;
}

/** Whether this page shows the new framing's desktop part. */
export function frameV2DesktopEnabled(search: string = pageSearch(), live: boolean = FRAME_V2_DESKTOP_LIVE): boolean {
  return asked(search) ?? live;
}
