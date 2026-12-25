/**
 * Item 57 R1 (REVIEW fix): units of one side that share an x (a queue behind a blocker, a squad trained in a burst)
 * are drawn on top of each other even with their own loop phases. Each such unit is drawn a little to one side of its
 * sim x by its id: a share of its body width, eased in, then held constant while the crowd lasts, so a marching unit
 * walks at its sim speed (no foot slide) and the spread never reaches the sim, the staging or the minimap.
 */

/** A unit this close to a same-side neighbour (share of the wider body) counts as crowded... */
export const CROWD_ENTER_SHARE = 0.5;
/** ...and stays crowded until the nearest neighbour is this far (hysteresis, so the offset does not flicker). */
export const CROWD_LEAVE_SHARE = 0.8;
/** The largest drawn offset, as a share of the unit's own body width (either way). */
export const CROWD_SPREAD_SHARE = 0.35;
/** Easing in (ms, time constant): about 300 ms to settle. */
export const CROWD_IN_TAU_MS = 100;
/** Easing out once the crowd parts (ms, time constant): slower, so the unit drifts back rather than snaps. */
export const CROWD_OUT_TAU_MS = 220;

const GOLDEN = 0.6180339887498949;

/** A unit's own side of the spread, -1..1 by its id: neighbouring ids land far apart (golden-ratio steps). */
export function spreadShare(id: number): number {
  const f = (id * GOLDEN) % 1;
  return 2 * f - 1;
}

export interface CrowdUnit {
  id: number;
  side: number;
  /** The sim x (lu). */
  x: number;
  air: boolean;
  /** The body's width (lu). */
  widthLu: number;
  /** Only a free unit is spread (not one the contact staging is placing in a duel or an approach). */
  free: boolean;
  /** Was it crowded last frame (for the hysteresis)? */
  crowded: boolean;
}

/**
 * Which free units are crowded this frame, and the offset each should ease to (lu). A unit not in the map has
 * target 0. O(n log n) per side and layer: sorted by x, only the nearest neighbours on either side are compared.
 */
export function crowdTargets(units: readonly CrowdUnit[]): Map<number, number> {
  const out = new Map<number, number>();
  const groups = new Map<string, CrowdUnit[]>();
  for (const u of units) {
    const k = `${u.side}:${u.air ? 1 : 0}`;
    const g = groups.get(k);
    if (g) g.push(u);
    else groups.set(k, [u]);
  }
  for (const g of groups.values()) {
    if (g.length < 2) continue;
    g.sort((a, b) => a.x - b.x || a.id - b.id);
    for (let i = 0; i < g.length; i++) {
      const u = g[i] as CrowdUnit;
      if (!u.free) continue;
      const share = u.crowded ? CROWD_LEAVE_SHARE : CROWD_ENTER_SHARE;
      const near = (v: CrowdUnit | undefined): boolean => v !== undefined && Math.abs(v.x - u.x) < share * Math.max(u.widthLu, v.widthLu);
      if (near(g[i - 1]) || near(g[i + 1])) out.set(u.id, spreadShare(u.id) * CROWD_SPREAD_SHARE * u.widthLu);
    }
  }
  return out;
}

/** One frame of the eased offset toward its target (an exponential ease; faster in than out). */
export function stepSpread(cur: number, target: number, dtMs: number): number {
  if (dtMs <= 0) return cur;
  const tau = Math.abs(target) > Math.abs(cur) || Math.sign(target) !== Math.sign(cur) ? CROWD_IN_TAU_MS : CROWD_OUT_TAU_MS;
  const next = target + (cur - target) * Math.exp(-dtMs / tau);
  // within a tenth of a lu it sits on the target (and stays there, constant)
  return Math.abs(next - target) < 0.1 ? target : next;
}
