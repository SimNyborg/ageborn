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

/** A unit's entry in a marks bundle. */
export interface MarksUnitData {
  spots: readonly MarkSpot[];
  /** Per clip (the sheet's animation name), per spot id, one frame per unique frame (indexed like `anchorsLu`). */
  clips: Readonly<Record<string, Readonly<Record<string, readonly (MarkFrame | null)[]>>>>;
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
  texture: import('pixi.js').Texture;
}

/** An age's kit: its pieces by name and the page density (page px per lu). */
export interface MarksKit {
  age: string;
  pxPerLu: number;
  pieces: ReadonlyMap<string, KitPiece>;
}
