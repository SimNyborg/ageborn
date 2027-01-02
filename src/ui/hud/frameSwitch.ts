/**
 * The HUD's copy of the battle framing's two release switches (item 38): `ui` may not import `render` (DESIGN B2), so this
 * mirrors `src/render/frameSwitch.ts`, and `src/render/test/framing.test.ts` holds the two together. Flip both.
 *
 * On, the tray marks the HUD root with `data-frame="2"`; every rule of the new framing in the HUD stylesheet hangs on it
 * (from 1,280 px on `data-frame-desktop="2"`).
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
