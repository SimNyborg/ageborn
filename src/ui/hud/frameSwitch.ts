/**
 * The HUD's copy of the battle framing's release switch (item 38): `ui` may not import `render` (DESIGN B2), so this
 * mirrors `src/render/frameSwitch.ts`, and `src/render/test/framing.test.ts` holds the two together. Flip both.
 *
 * On, the tray marks the HUD root with `data-frame="2"`; every rule of the new framing in the HUD stylesheet hangs on it.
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
