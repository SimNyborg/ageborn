/**
 * Depth rows (DESIGN A2.1 Depth). The sim is 1D; the view spreads units over three depth rows by
 * their rank in their side's order, and depth-sorts by y. The sim spacing is unaffected.
 *
 * - A side's ground units are ordered like the sim's single file: p descending, then id ascending.
 * - The three front-rank units get y = -12, 0 and +12 lu (the three-wide front, SIM_VERSION 2).
 * - Every other unit gets y = -16, 0 or +16 lu by (rank index mod 3).
 * - In Siege a whole army may pile up at the enemy gate (the siege crowd, `economy.siege.gateCrowdLu`):
 *   units that close to the gate spread over seven depth rows, the later ones a little further back,
 *   so the pile reads as a crowd storming the base rather than figures drawn on top of each other.
 * - Air units fly at a fixed altitude above the lane (decision WP5 "air altitude").
 */
import type { Side } from '@/contracts';
import { LANE_LU } from './layout';

export const FRONT_ROWS_LU = [-12, 0, 12] as const;
/** Rows of the siege crowd at the enemy gate, in fill order (lu). */
export const CROWD_ROWS_LU = [-20, 8, -6, 20, -26, 14, 0] as const;
/** Units within this much of the enemy gate (own p ≥ L - 90) count as the crowd. */
export const CROWD_ZONE_LU = 90;
export const BACK_ROWS_LU = [-16, 0, 16] as const;
/** Height of air units' feet above the ground line (lu, negative = up). */
export const AIR_ALTITUDE_LU = -118;
/** z-order offset that keeps air units above every ground unit. */
export const AIR_Z = 10_000_000;

export interface DepthInput {
  id: number;
  side: Side;
  /** World x (lu). */
  x: number;
  air: boolean;
}

/** The y row (lu) of rank `r` (0-based) in a side's order. */
export function rowForRank(r: number): number {
  if (r < FRONT_ROWS_LU.length) return FRONT_ROWS_LU[r] ?? 0;
  return BACK_ROWS_LU[r % 3] ?? 0;
}

/** The y row (lu) of the k-th crowd unit (0-based, after the front rank) at the enemy gate. */
export function crowdRow(k: number): number {
  const n = CROWD_ROWS_LU.length;
  return Math.max(-34, (CROWD_ROWS_LU[k % n] ?? 0) - 4 * Math.floor(k / n));
}

/**
 * Target depth y (lu) per unit id. Ground units get their row; air units get the flight altitude with
 * a small alternating offset so stacked fliers stay readable.
 */
export function depthRows(units: readonly DepthInput[]): Map<number, number> {
  const out = new Map<number, number>();
  for (const side of [0, 1] as const) {
    const dir = side === 0 ? 1 : -1;
    const ground = units.filter((u) => u.side === side && !u.air);
    // p descending: side 0 has p = x, side 1 has p = lane - x.
    ground.sort((a, b) => dir * (b.x - a.x) || a.id - b.id);
    let crowd = 0;
    ground.forEach((u, r) => {
      const p = side === 0 ? u.x : LANE_LU - u.x;
      if (r >= FRONT_ROWS_LU.length && p >= LANE_LU - CROWD_ZONE_LU) out.set(u.id, crowdRow(crowd++));
      else out.set(u.id, rowForRank(r));
    });
    const air = units.filter((u) => u.side === side && u.air).sort((a, b) => a.id - b.id);
    air.forEach((u, r) => out.set(u.id, AIR_ALTITUDE_LU + (r % 2 === 0 ? 0 : -14)));
  }
  return out;
}

/** Draw order for a unit at depth y: larger y (nearer the viewer) on top, air above ground. */
export function depthZ(y: number, air: boolean, id: number): number {
  if (air) return AIR_Z + (id % 1000);
  // Ground rows span about -34..20 lu; 1/16 lu steps, shifted positive, id breaks ties.
  return (Math.round(y * 16) + 4096) * 1000 + (id % 1000);
}

// ------------------------------------------------------------------------------------------
// Formations (DESIGN A18.17.5-6, items 51/52, drop 1): only drop-1 content forms them, so live staging is unchanged.

/** Linked formation members stand this far apart in depth (lu): neighbouring rows, never the same one. */
export const FORMATION_ROW_STEP_LU = 10;
/** The range of the ground rows the staging uses (lu, `contact.ts`): a formation's rows stay inside it. */
export const GROUND_ROW_MIN_LU = -30;
export const GROUND_ROW_MAX_LU = 28;

/**
 * A linked formation in neighbouring depth rows (A18.17.5 "the staging keeps linked members in neighbouring depth
 * rows"): `ids` front first, `rows` the staging's target rows (changed in place). The front member keeps its row; each
 * member behind it stands one row further from the viewer, so the one ahead is drawn over it and the shields overlap
 * like scales (one row nearer instead when the back has no room). A `pinned` member (a duel's shared row) keeps its
 * row, and the members behind it step on from there. Members without a row (in a leap, not staged) are skipped.
 */
export function formationRows(rows: Map<number, number>, ids: readonly number[], pinned: (id: number) => boolean): void {
  const n = ids.length;
  if (n < 2) return;
  const first = ids[0] as number;
  let y = rows.get(first);
  if (y === undefined) return;
  const step = Math.min(FORMATION_ROW_STEP_LU, (GROUND_ROW_MAX_LU - GROUND_ROW_MIN_LU) / (n - 1));
  const span = step * (n - 1);
  let dir: 1 | -1 = -1;
  if (y - span >= GROUND_ROW_MIN_LU) dir = -1;
  else if (y + span <= GROUND_ROW_MAX_LU) dir = 1;
  else if (!pinned(first)) {
    // a long formation fits neither way from the front's row: the front moves to the nearer row that lets it fit
    const up = GROUND_ROW_MIN_LU + span - y;
    const down = y - (GROUND_ROW_MAX_LU - span);
    y = up <= down ? GROUND_ROW_MIN_LU + span : GROUND_ROW_MAX_LU - span;
    dir = up <= down ? -1 : 1;
    rows.set(first, y);
  }
  for (let k = 1; k < n; k++) {
    const id = ids[k] as number;
    const own = rows.get(id);
    if (own === undefined) continue;
    if (pinned(id)) {
      y = own;
      continue;
    }
    y = Math.max(GROUND_ROW_MIN_LU, Math.min(GROUND_ROW_MAX_LU, y + dir * step));
    rows.set(id, y);
  }
}

/** The testudo's shell (item 45 4.1): its near and far rows lie this far either side of the group's row (lu). */
export const SHELL_ROW_HALF_LU = 6;
/** The gather: a closed legionary's drawn x moves up to this far toward its group's centre (lu). */
export const SHELL_GATHER_LU = 12;
/**
 * The shell's tiling (SIG-ART's art spike, condition 3): two legionaries of one row stand at least this far apart in
 * drawn x, so the shields tile instead of covering each other (a squad trains its four on one spot and marches as a
 * clump until something stops it); and how far such a spread may move a legionary from its sim x (lu).
 */
export const SHELL_MIN_GAP_LU = 9.6;
export const SHELL_SPREAD_MAX_LU = 18;

/** A legionary's place in the shell: the front shield, a side shield or the roof (item 45 4.1). */
export type ShellRole = 'front' | 'side' | 'roof';

export interface ShellPlace {
  id: number;
  role: ShellRole;
  /** Its row (lu). */
  row: number;
  /** Its drawn x offset toward the group's centre when fully closed (lu, at most `SHELL_GATHER_LU` either way). */
  gather: number;
}

/**
 * A testudo group's shell (item 45 4.1, view only): `ids` front first, `xs` their x (lu), `row` the group's row,
 * `facing` the side's (+1 toward +x). The members fill two depth rows in turn, the near row first: the frontmost of the
 * near row holds the front shield, the rest of the near row the side shields, the far row the roof. Each closed
 * member's drawn x gathers up to 12 lu toward the group's centre, so the shields tile into one shell; members standing
 * (nearly) on one spot spread to {@link SHELL_MIN_GAP_LU} apart in each row, front first, around where they stood. The
 * sim's x is untouched: minimap, camera and powers keep it.
 */
export function shellLayout(ids: readonly number[], xs: readonly number[], row: number, facing: 1 | -1 = 1): ShellPlace[] {
  const n = ids.length;
  if (n === 0) return [];
  let lo = Infinity;
  let hi = -Infinity;
  for (const x of xs) {
    lo = Math.min(lo, x);
    hi = Math.max(hi, x);
  }
  const centre = (lo + hi) / 2;
  const mid = Math.max(GROUND_ROW_MIN_LU + SHELL_ROW_HALF_LU, Math.min(GROUND_ROW_MAX_LU - SHELL_ROW_HALF_LU, row));
  const places: ShellPlace[] = ids.map((id, k) => {
    const near = k % 2 === 0 || n === 1;
    const x = xs[k] ?? centre;
    return {
      id,
      role: !near ? 'roof' : k === 0 ? 'front' : 'side',
      row: near ? mid + SHELL_ROW_HALF_LU : mid - SHELL_ROW_HALF_LU,
      gather: Math.max(-SHELL_GATHER_LU, Math.min(SHELL_GATHER_LU, centre - x)),
    };
  });
  // the tiling: in each row, every member at least SHELL_MIN_GAP_LU behind the one before it (front first, in the
  // facing's direction), the row then centred where its members were drawn
  for (const near of [true, false]) {
    const idx = places.map((_, k) => k).filter((k) => (k % 2 === 0 || n === 1) === near);
    if (idx.length < 2) continue;
    const drawn = idx.map((k) => ((xs[k] ?? centre) + (places[k] as ShellPlace).gather) * facing);
    const spread = [...drawn];
    let moved = false;
    for (let j = 1; j < spread.length; j++) {
      const most = (spread[j - 1] as number) - SHELL_MIN_GAP_LU;
      if ((spread[j] as number) > most + 1e-9) {
        spread[j] = most;
        moved = true;
      }
    }
    if (!moved) continue;
    const shift = (drawn.reduce((a, b) => a + b, 0) - spread.reduce((a, b) => a + b, 0)) / spread.length;
    idx.forEach((k, j) => {
      const p = places[k] as ShellPlace;
      const want = ((spread[j] as number) + shift) * facing - (xs[k] ?? centre);
      p.gather = Math.max(-SHELL_SPREAD_MAX_LU, Math.min(SHELL_SPREAD_MAX_LU, want));
    });
  }
  return places;
}

/** Moves `current` toward `target` by at most `maxStep` (row changes ease instead of jumping). */
export function easeToward(current: number, target: number, maxStep: number): number {
  const d = target - current;
  if (Math.abs(d) <= maxStep) return target;
  return current + Math.sign(d) * maxStep;
}
