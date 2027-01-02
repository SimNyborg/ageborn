/**
 * World and screen layout (DESIGN A2.1, A17.3, A17.7).
 *
 * World units are lu. The lane runs from the left gate (x = 0) to the right gate (x = L, the lane from
 * core: 2,000 lu since A17); each base occupies 140 lu behind its gate and a 40 lu margin follows, so
 * the world is L + 360 lu wide, from x = -180 to x = L + 180. World y is in lu with 0 on the ground
 * line and negative values up (the same convention as the art: y points down, feet at 0).
 *
 * Screen layout (landscape) by device class (A17.7):
 *
 * | Class | Test (CSS px) | Top bar / lane band / tray | World scale s (px per lu) |
 * |---|---|---|---|
 * | Phone | height < 500 | 10% (min 36 px) / 68% / rest | lane band / 290 |
 * | Tablet, small laptop | width < 1,280 | 12% / 64% / 24% | min(width / 1,100, band / 330) |
 * | Desktop | width ≥ 1,280 | 12% / 64% / 24% | min(width / 1,400, band / 330) |
 *
 * The camera shows a window of the world at that scale (times an optional zoom) and scrolls.
 *
 * The new framing (item 38, `frameSwitch.ts`: live on every screen) gives the layout a second, smaller
 * scale for where a base stands (`baseScale`), so its top shows under the HUD's corners, and a desktop `FRAME2_DESKTOP_VIEW_LU`.
 */
import type { Side } from '@/contracts';
import { LANE_MLU } from '@/core';
import { frameV2DesktopEnabled, frameV2Enabled } from './frameSwitch';

/** The lane from core (A17.15: 2,000 lu); the world width and the gates follow it. */
export const LANE_LU = LANE_MLU / 1000;
export const BASE_DEPTH_LU = 140;
export const WORLD_MARGIN_LU = 40;
/** 2,360 lu: lane, both bases and both margins (A17.3). */
export const WORLD_WIDTH_LU = LANE_LU + 2 * (BASE_DEPTH_LU + WORLD_MARGIN_LU);
/** World x of the far left edge (behind the left base). */
export const WORLD_LEFT_LU = -(BASE_DEPTH_LU + WORLD_MARGIN_LU);
export const WORLD_RIGHT_LU = WORLD_LEFT_LU + WORLD_WIDTH_LU;
/** Sim positions are milli-lu (B3). */
export const MILLI_LU = 1000;

/** The 12 / 64 / 24 split of tablets and desktops (A9.2). Phones use `PHONE_SPLIT`. */
export const SCREEN_SPLIT = { topBar: 0.12, laneBand: 0.64, tray: 0.24 } as const;
/** Phones (A17.7): a slimmer top bar (at least 36 px) and a taller lane band. */
export const PHONE_SPLIT = { topBar: 0.1, topBarMinPx: 36, laneBand: 0.68 } as const;

/** Screens shorter than this (CSS px, landscape) are phones (A17.7). */
export const PHONE_MAX_HEIGHT_PX = 500;
/** Screens at least this wide are desktops (A17.7). */
export const DESKTOP_MIN_WIDTH_PX = 1280;

/** World height (lu) a phone's lane band shows: enough for Legendaries above the ground line (A17.7). */
export const PHONE_BAND_LU = 290;
/** Tablets and desktops show at least this much world height in the lane band. */
export const MIN_WORLD_HEIGHT_LU = 330;
/** Target visible widths at zoom 1 (A17.7). */
export const TABLET_VIEW_LU = 1100;
export const DESKTOP_VIEW_LU = 1400;

/** The new framing's desktop part (item 38, the owner's answer of 2027-01-02): troops 17% larger than at 1,400 lu. */
export const FRAME2_DESKTOP_VIEW_LU = 1200;

/** The ground line sits this far down the lane band. */
export const GROUND_IN_BAND = 0.8;

/**
 * World framing under the HUD (docs/ui-plan.md 3.1, 4.7): the world height (lu) above the ground line
 * that must stay clear of the top band and minimap: the tallest Legendary (220 lu, A11) plus its HP
 * pips.
 */
export const TALLEST_LU = 240;
/** The ground line sits at least this far (CSS px) above the tray's top edge. */
export const GROUND_ABOVE_TRAY_PX = 12;

/**
 * The new framing (item 38): the world height (lu) above the ground line that shows clear of the HUD's corner panels
 * where a base stands: the Colossus Lighthouse's torch with its aura (about 333 lu), the tallest signature a base has.
 * Only a flag's tip may reach higher. The minimap is no limit there: it hangs between the corners, beside the bases.
 * A taller base brings its own height (`Camera.setBaseTops`); this is the least room a base gets.
 */
export const BASE_TOP_LU = 335;
/**
 * The tallest base with its flags: the Clocktower Works' pole (394 lu; the tallest without flags is 369). On a desktop an
 * evolve's push-in keeps this much clear of the corner panels, or as much as the resting view shows (`Camera.frameMoment`).
 */
export const BASE_FLAG_TOP_LU = 395;
/** The corner panels' lower edge (CSS px): `--hud-top-h` in hud.css, on phones and on larger screens. */
export const CORNER_PHONE_PX = 44;
export const CORNER_PX = 56;

/** The HUD chrome's insets in CSS px: the top band with the minimap, and the tray (with the safe area). */
export interface HudInsets {
  top: number;
  bottom: number;
  /**
   * The war bar's drawn bottom edge (CSS px from the top): the minimap strip, the base medallions at its ends and
   * their ink rings, which reach a few px below the strip's box. The backdrop's far and mid strips fit under it (owner
   * item 56); unit framing keeps `top`. Defaults to `top`.
   */
  bar?: number;
}

export type DeviceClass = 'phone' | 'tablet' | 'desktop';

/** The A17.7 device class of a landscape screen of `width` × `height` CSS px. */
export function deviceClass(width: number, height: number): DeviceClass {
  if (height < PHONE_MAX_HEIGHT_PX) return 'phone';
  return width >= DESKTOP_MIN_WIDTH_PX ? 'desktop' : 'tablet';
}

export interface ScreenLayout {
  width: number;
  height: number;
  device: DeviceClass;
  topBarH: number;
  /**
   * Screen y of the HUD's lowest drawn edge at the top (the war bar's bottom, `HudInsets.bar`): the backdrop's far and
   * mid strips keep their skyline under it. `topBarH` when the HUD has not measured itself.
   */
  hudEdge: number;
  bandY: number;
  bandH: number;
  trayY: number;
  trayH: number;
  /** Screen y of the ground line. */
  groundY: number;
  /** World scale s: px per lu at zoom 1. */
  scale: number;
  /** World scale where a base stands in view (item 38): at most `scale`, and equal to it with the new framing off. */
  baseScale: number;
  /** Visible world width (lu) at zoom 1. */
  viewLu: number;
}

/**
 * Computes the landscape layout for a screen of `width` × `height` CSS px (A17.7). With the HUD's
 * `insets` (ui-plan 3.1 world framing) the lane band becomes the space between the HUD chrome: the
 * ground line sits at most 12 px above the tray (phones use that space: the ground moves down to it),
 * and the scale shrinks when needed so the tallest unit and its HP pips stay under the top band; unit
 * feet and pips never sit under HUD chrome. At 844 × 340 that zooms out rather than cropping units.
 */
export function screenLayout(width: number, height: number, insets?: HudInsets | null, phones2: boolean = frameV2Enabled(), desktops2: boolean = frameV2DesktopEnabled()): ScreenLayout {
  const w = Math.max(1, width);
  const h = Math.max(1, height);
  const device = deviceClass(w, h);
  const frame2 = device === 'desktop' ? desktops2 : phones2;
  let topBarH: number;
  let bandH: number;
  let scale: number;
  if (device === 'phone') {
    topBarH = Math.max(PHONE_SPLIT.topBarMinPx, h * PHONE_SPLIT.topBar);
    bandH = h * PHONE_SPLIT.laneBand;
    scale = bandH / PHONE_BAND_LU;
  } else {
    topBarH = h * SCREEN_SPLIT.topBar;
    bandH = h * SCREEN_SPLIT.laneBand;
    scale = Math.min(w / (device !== 'desktop' ? TABLET_VIEW_LU : frame2 ? FRAME2_DESKTOP_VIEW_LU : DESKTOP_VIEW_LU), bandH / MIN_WORLD_HEIGHT_LU);
  }
  const bandY = topBarH;
  const trayY = bandY + bandH;
  const base: ScreenLayout = {
    width: w,
    height: h,
    device,
    topBarH,
    hudEdge: topBarH,
    bandY,
    bandH,
    trayY,
    trayH: Math.max(0, h - trayY),
    groundY: bandY + bandH * GROUND_IN_BAND,
    scale,
    baseScale: scale,
    viewLu: w / scale,
  };
  const L = insets ? framed(base, insets) : base;
  return frame2 ? { ...L, baseScale: baseScaleFor(L, BASE_TOP_LU) } : L;
}

/** The scale that keeps `topLu` above the ground line clear of the corner panels; never above the layout's. */
export function baseScaleFor(L: Pick<ScreenLayout, 'device' | 'groundY' | 'scale'>, topLu: number): number {
  const corner = L.device === 'phone' ? CORNER_PHONE_PX : CORNER_PX;
  return Math.max(0.01, Math.min(L.scale, (L.groundY - corner) / topLu));
}

/** The layout fitted between the HUD's insets (see `screenLayout`). */
function framed(L: ScreenLayout, insets: HudInsets): ScreenLayout {
  const top = Math.max(0, Math.min(L.height, insets.top));
  const trayY = Math.max(top + 1, L.height - Math.max(0, insets.bottom));
  const floor = trayY - GROUND_ABOVE_TRAY_PX;
  // Phones move the ground down to the tray (more room for units); larger screens keep their framing
  // unless the tray would cover the ground.
  const wanted = L.device === 'phone' ? Math.max(L.groundY, top + TALLEST_LU * L.scale) : L.groundY;
  const groundY = Math.max(top + 1, Math.min(floor, wanted));
  const scale = Math.max(0.01, Math.min(L.scale, (groundY - top) / TALLEST_LU));
  const bandH = trayY - top;
  const hudEdge = Math.max(top, Math.min(L.height, insets.bar ?? top));
  return { ...L, topBarH: top, hudEdge, bandY: top, bandH, trayY, trayH: L.height - trayY, groundY, scale, baseScale: scale, viewLu: L.width / scale };
}

/** World x of a base's centre: 70 lu behind its gate. */
export function baseCenterX(side: Side): number {
  return side === 0 ? -BASE_DEPTH_LU / 2 : LANE_LU + BASE_DEPTH_LU / 2;
}

/** World x of a side's gate line. */
export function gateX(side: Side): number {
  return side === 0 ? 0 : LANE_LU;
}

/** Own-side progress p (lu) to world x (lu). */
export function pToX(p: number, side: Side): number {
  return side === 0 ? p : LANE_LU - p;
}

/** World x (lu) to own-side progress p (lu). */
export function xToP(x: number, side: Side): number {
  return side === 0 ? x : LANE_LU - x;
}

/** +1 for side 0 (faces right), -1 for side 1 (A2.1). */
export function facingOf(side: Side): 1 | -1 {
  return side === 0 ? 1 : -1;
}
