/**
 * The battle framing's release switch (item 38). The new framing (room over the bases, the 1,200 lu desktop view and
 * the HUD's share: the narrow tray, the research chip, the Twins' face) ships behind {@link FRAME_V2_LIVE} until the
 * owner has seen it; `?dev=1&frame=2` turns it on for one page, as `visuals/levelMarks/switch.ts` does for the marks.
 *
 * The HUD may not import this layer (DESIGN B2), so `ui/hud/frameSwitch.ts` keeps its own copy of the switch;
 * `test/framing.test.ts` holds the two together. Flip both.
 */

/** The release switch: false until the owner passes the framing. */
export const FRAME_V2_LIVE = false;

/** The page's query (empty outside a browser). */
function pageSearch(): string {
  const s = (globalThis as { location?: { search?: unknown } }).location?.search;
  return typeof s === 'string' ? s : '';
}

/** Whether this page shows the new framing: released (`live`), or the dev override `?dev=1&frame=2`. */
export function frameV2Enabled(search: string = pageSearch(), live: boolean = FRAME_V2_LIVE): boolean {
  if (live) return true;
  const q = new URLSearchParams(search);
  return q.get('dev') === '1' && q.get('frame') === '2';
}
