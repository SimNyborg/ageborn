/**
 * Level marks (P3 phase 1, `docs/design-history/p3-levels-you-can-see.md` 2.5 and 4.5): the shared vocabulary of the
 * runtime. A troop wears a new mark from its age at L4 (a token), L7 (a crest) and L10 (a piece that moves), drawn over
 * the shipped unit sheets at per-frame spots, the way item 40's damage marks are. Presentation only: the tier is read
 * from `UnitPose.levelTrim`; nothing here reaches the sim.
 */
import type { UnitPose } from '@/contracts/art';

/** The mark tier a level shows: none below L4, the token from L4, the crest from L7, the moving piece at L10. */
export type MarkTier = 0 | 4 | 7 | 10;
export const MARK_TIERS: readonly MarkTier[] = [4, 7, 10];

/** `UnitPose.levelTrim` (none, bronze L4-6, silver L7-9, gold L10) as the mark tier it shows. */
export function markTierOf(trim: UnitPose['levelTrim']): MarkTier {
  return trim === 'gold' ? 10 : trim === 'silver' ? 7 : trim === 'bronze' ? 4 : 0;
}

/** A mark spot of the marks bundle (`levelmarks.entry` in the art pipeline). */
export interface MarkSpot {
  id: string;
  tier: 4 | 7 | 10;
  /** The age kit's piece (`stripes`, `crescent`, `tassel`...). */
  piece: string;
  /** The piece's long side as drawn (lu). */
  size: number;
  /** Behind the body (a crest tucked behind the head) or in front of it. */
  layer: 'front' | 'behind';
  /** The piece's own turn at rest (deg, counter-clockwise on screen); a hanging piece's rest lean. */
  turn: number;
}

/** One frame of a spot: lu from the feet (x forward, y up), turn (deg, counter-clockwise), scale and visibility (%). */
export type MarkFrame = readonly [x: number, y: number, rotDeg: number, scalePct: number, visPct: number];

/**
 * A spot's frames in one clip, packed (memory: a war holds every age's bundle): five int16 per unique frame, x and y in
 * tenths of a lu, then turn, scale and visibility as in {@link MarkFrame}; a frame without the spot has x = NO_FRAME.
 */
export interface PackedFrames {
  readonly n: number;
  readonly data: Int16Array;
}

/** The packed x of a frame without its spot. */
export const NO_FRAME = -32768;

/** A unit's entry in a marks bundle. */
export interface MarksUnitData {
  spots: readonly MarkSpot[];
  /** Per clip (the sheet's animation name), per spot id, one frame per unique frame (indexed like `anchorsLu`). */
  clips: Readonly<Record<string, Readonly<Record<string, PackedFrames>>>>;
}

/** Packs a frame list (null: a frame without the spot); values are rounded and clamped to the int16 range. */
export function packFrames(list: readonly (MarkFrame | null)[]): PackedFrames {
  const data = new Int16Array(list.length * 5);
  const c = (v: number): number => Math.max(-32767, Math.min(32767, Math.round(v)));
  list.forEach((f, i) => {
    if (!f) {
      data[i * 5] = NO_FRAME;
      return;
    }
    data[i * 5] = c(f[0] * 10);
    data[i * 5 + 1] = c(f[1] * 10);
    data[i * 5 + 2] = c(f[2]);
    data[i * 5 + 3] = c(f[3]);
    data[i * 5 + 4] = c(f[4]);
  });
  return { n: list.length, data };
}

/** The frame `frame` of packed frames (the last one when there are fewer), or null without the spot there. */
export function frameAt(p: PackedFrames | undefined, frame: number): MarkFrame | null {
  if (!p || p.n === 0) return null;
  const i = Math.max(0, Math.min(p.n - 1, frame | 0)) * 5;
  const d = p.data;
  if (d[i] === NO_FRAME) return null;
  return [(d[i] as number) / 10, (d[i + 1] as number) / 10, d[i + 2] as number, d[i + 3] as number, d[i + 4] as number];
}

/** A per-age marks bundle, `public/art/marks/<age>.json`. */
export interface MarksBundle {
  v: 1;
  units: Readonly<Record<string, MarksUnitData>>;
}

/** A kit piece as the runtime draws it: its texture (anchored at the piece's anchor) and what it is. */
export interface KitPiece {
  name: string;
  tier: 4 | 7 | 10;
  piece: string;
  /** Native long side of this size class (lu). */
  lu: number;
  /** A segmented piece's segment index (a tassel's 0, 1, 2) and the lu from its top to the next segment's top. */
  seg?: number;
  len?: number;
  /** The colour of the bits the piece sheds as it pops on at a level-up (its material), 0xRRGGBB. */
  bits?: number;
  texture: import('pixi.js').Texture;
}

/** An age's kit: its pieces by name and the page density (page px per lu). */
export interface MarksKit {
  age: string;
  pxPerLu: number;
  pieces: ReadonlyMap<string, KitPiece>;
}
