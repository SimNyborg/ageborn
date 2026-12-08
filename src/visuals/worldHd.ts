/**
 * The world HD tier (Track HD, owner approved 2026-12-08).
 *
 * At DPR 2 the world sheets were drawn upscaled: bases at about 1.79x (1x sheets at 1.025 px/lu), turrets and
 * decorations at about 1.49x (1.23 px/lu). Each of them now ships an HD sheet next to its 1x sheet (`<slug>.hd.json`):
 * the same render at twice the density (bases and skins 2.05 px/lu, turrets and decorations 2.46), with the same
 * frames, clips, anchors and meta (`art/blender/world/render_hd.py`, `look_world.check_hd`).
 *
 * Where it applies: dense screens (the sheet tiers' rule, `wantsHdSheets`) outside Lite, and not on a device that says
 * it has little memory (`navigator.deviceMemory` under 4 GB). Lite and such devices keep the 1x sheets.
 *
 * How the battle draws them (`WorldAtlas.hdLink`): a base, a turret on its mount and a decoration ask for their HD
 * sheet when they are made; it loads once the screen's unit sheets are in (never ahead of the opening's bases or the
 * decks' sheets), is uploaded, and then cross-fades in over the 1x sheet. A view that leaves its sheet (a base that
 * evolves past its age, a turret sold or modernised) or goes Lite lets go of it, and the last one to let go releases
 * its texture: passed ages drop back to their 1x copies. The memory governor counts the HD sheets held
 * (`sheetBudget.ts`), so the 600 MB decoded budget at DPR 2 holds.
 *
 * Presentation only: nothing here reaches the sim.
 */
import { WORLD_HD_PIXELS } from './worldHdSheets.gen';

/** The HD sheet of a world sheet (`<slug>.json` -> `<slug>.hd.json`), or null when it has none. */
export function worldHdSource(source: string): string | null {
  return WORLD_HD_PIXELS[source] ? source.replace(/\.json$/, '.hd.json') : null;
}

/** Decoded bytes of a world sheet's HD sheet (0 when it has none). */
export function worldHdBytes(source: string): number {
  const p = WORLD_HD_PIXELS[source];
  return p ? p[0] * 4 : 0;
}

/** Below this much device memory (GB, `navigator.deviceMemory` where the browser tells) the world keeps its 1x sheets. */
export const WORLD_HD_MIN_DEVICE_GB = 4;

/**
 * Whether a screen draws the world's HD sheets: a dense screen (`hdScreen`, the sheet tiers' rule) outside Lite, on a
 * device that does not report less than {@link WORLD_HD_MIN_DEVICE_GB} of memory.
 */
export function wantsWorldHd(o: { hdScreen: boolean; quality: 'high' | 'lite'; deviceMemoryGb?: number | undefined }): boolean {
  if (!o.hdScreen || o.quality === 'lite') return false;
  return !(typeof o.deviceMemoryGb === 'number' && o.deviceMemoryGb > 0 && o.deviceMemoryGb < WORLD_HD_MIN_DEVICE_GB);
}

/** The device's memory in GB where the browser reports it (Chromium), else undefined (Safari, Firefox, tests). */
export function deviceMemoryGb(): number | undefined {
  const n = (globalThis as { navigator?: { deviceMemory?: unknown } }).navigator?.deviceMemory;
  return typeof n === 'number' && Number.isFinite(n) ? n : undefined;
}
