/**
 * Per-tick spatial index: each side's live units sorted by world x, so range queries scan only the
 * units near a point instead of the whole army (performance, DESIGN B16).
 *
 * Built at the end of B3 step 6, just before the formation pass, which reads each side's ground file in
 * its order (it moves and kills nothing). Nothing moves or dies between steps 7 and 9 (impacts are only
 * collected there), so targeting and abilities in steps 7-9 can use it; units spawned later in the
 * tick are picked up by the next tick's index, exactly as a full scan would see them next tick.
 */
import type { Side } from '@/contracts';
import type { Ctx, UnitRt } from './state';
import { isUnder } from './sig2bRules';
import { alive } from './units';

/** Largest half-width (huge, 40 lu) in mlu: widens queries so edge-distance checks see every body. */
export const MAX_HALF = 40000;

export interface SpatialIndex {
  bySide: [UnitRt[], UnitRt[]];
}

export function createSpatial(): SpatialIndex {
  return { bySide: [[], []] };
}

const byX = (a: UnitRt, b: UnitRt): number => a.x - b.x || a.id - b.id;

/** Shifts per item after which a file counts as unsorted and `Array.prototype.sort` finishes it. */
const MAX_SHIFTS_PER_ITEM = 4;

/**
 * Sorts in place by insertion (SIM-PERF). For the per-tick files, which arrive almost in order (units move a few mlu a
 * tick), this beats `Array.prototype.sort` and allocates nothing. `cmp` must be a total order (ties broken by id), so
 * the result is the one any correct sort gives; that is also why a file far from sorted, where insertion gets
 * quadratic, can be handed to the built-in sort half way.
 */
export function sortNearlySorted<T>(list: T[], cmp: (a: T, b: T) => number): void {
  let shifts = MAX_SHIFTS_PER_ITEM * list.length;
  for (let i = 1; i < list.length; i += 1) {
    const v = list[i] as T;
    let j = i - 1;
    while (j >= 0 && cmp(list[j] as T, v) > 0) {
      list[j + 1] = list[j] as T;
      j -= 1;
      shifts -= 1;
    }
    list[j + 1] = v;
    if (shifts < 0) {
      list.sort(cmp);
      return;
    }
  }
}

export function buildSpatial(ctx: Ctx): void {
  const [a, b] = ctx.spatial.bySide;
  a.length = 0;
  b.length = 0;
  // The units list runs oldest first, and the oldest troops are the furthest forward: side 1 walks toward x 0, so its
  // troops arrive in x order already, while side 0's arrive reversed. Collecting side 0 from the end hands both sorts
  // a nearly sorted file.
  const units = ctx.s.units;
  for (let i = units.length - 1; i >= 0; i -= 1) {
    const u = units[i] as UnitRt;
    // A tunneler underground (A18.17.17) is outside every range query and the formation file.
    if (u.side === 0 && alive(u) && !isUnder(u)) a.push(u);
  }
  for (const u of units) if (u.side === 1 && alive(u) && !isUnder(u)) b.push(u);
  sortNearlySorted(a, byX);
  sortNearlySorted(b, byX);
}

/** First index in a list sorted by x whose x ≥ lo. */
export function lowerBound(list: readonly UnitRt[], lo: number): number {
  let l = 0;
  let h = list.length;
  while (l < h) {
    const m = (l + h) >> 1;
    if ((list[m] as UnitRt).x < lo) l = m + 1;
    else h = m;
  }
  return l;
}

/** Units of `side` whose centre lies in [lo, hi], in x order (then id). */
export function unitsBetween(ctx: Ctx, side: Side, lo: number, hi: number, out: UnitRt[]): UnitRt[] {
  out.length = 0;
  const list = ctx.spatial.bySide[side];
  for (let i = lowerBound(list, lo); i < list.length; i += 1) {
    const u = list[i] as UnitRt;
    if (u.x > hi) break;
    if (alive(u)) out.push(u);
  }
  return out;
}
