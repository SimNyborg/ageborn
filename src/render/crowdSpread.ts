/**
 * Item 57 R1 (REVIEW fix): units of one side that share an x (a queue behind a blocker, a squad trained in a burst)
 * are drawn on top of each other even with their own loop phases. Such a cluster is fanned out across about 0.7 of
 * a drawn body (presentation only): each unit takes a slot in the order the contact staging already draws them
 * (its own same-side spread steps the unit ahead forward and the one behind back), so the two spreads add up
 * instead of cancelling. The offset is eased in, then held constant while the cluster lasts, so a marching unit
 * walks at its sim speed (no foot slide) and the spread never reaches the sim, the staging or the minimap.
 */

/** A unit this close to a same-side neighbour (share of the wider torso) counts as crowded... */
export const CROWD_ENTER_SHARE = 0.5;
/** ...and stays crowded until the nearest neighbour is this far (hysteresis, so the offset does not flicker). */
export const CROWD_LEAVE_SHARE = 0.8;
/** The outermost slot, as a share of the drawn body width either way: a cluster spans twice this. */
export const CROWD_SPREAD_SHARE = 0.35;
/** A small nudge per unit id (share of the drawn body), so a fanned-out cluster is not spaced like a ruler. */
export const CROWD_JITTER_SHARE = 0.05;
/** The drawn width that sizes the spread is the idle frame, capped at this many times the unit's size (a pike or a lance held out). */
export const CROWD_FRAME_CAP = 1.5;
/** Easing in (ms, time constant): about 300 ms to settle. */
export const CROWD_IN_TAU_MS = 100;
/** Easing out once the crowd parts (ms, time constant): slower, so the unit drifts back rather than snaps. */
export const CROWD_OUT_TAU_MS = 220;

const GOLDEN = 0.6180339887498949;

/** A unit's own value in -1..1 by its id: neighbouring ids land far apart (golden-ratio steps). */
export function spreadShare(id: number): number {
  const f = (id * GOLDEN) % 1;
  return 2 * f - 1;
}

export interface CrowdUnit {
  id: number;
  side: number;
  /** The sim x (lu): who is crowded goes by this. */
  x: number;
  /** Where the staging draws it before the spread (lu, the sim x plus its staging offset): orders the slots. Defaults to `x`. */
  stagedX?: number;
  air: boolean;
  /** The body's width for the "who is crowded" test (lu): the torso where known. */
  widthLu: number;
  /** The drawn body's width (lu, the idle frame), which sizes the spread; defaults to `widthLu`. */
  spreadLu?: number;
  /** Only a free unit is spread (not one the contact staging is placing in a duel or an approach). */
  free: boolean;
  /** Was it crowded last frame (for the hysteresis)? */
  crowded: boolean;
}

/**
 * Which free units are crowded this frame, and the offset each should ease to (lu). A unit not in the map has
 * target 0. Per side and layer, sorted by sim x, neighbours close enough chain into a cluster (O(n log n)). Every
 * member of a cluster takes a slot, evenly from -0.35 to +0.35 of its drawn body in its staged order; only the free
 * ones move to theirs (a unit in a duel keeps its place and its slot, so the free ones fan out around it).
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
  const near = (a: CrowdUnit, b: CrowdUnit): boolean => {
    const share = a.crowded && b.crowded ? CROWD_LEAVE_SHARE : CROWD_ENTER_SHARE;
    return Math.abs(b.x - a.x) < share * Math.max(a.widthLu, b.widthLu);
  };
  const staged = (u: CrowdUnit): number => u.stagedX ?? u.x;
  for (const g of groups.values()) {
    if (g.length < 2) continue;
    g.sort((a, b) => a.x - b.x || a.id - b.id);
    let i = 0;
    while (i < g.length) {
      let j = i + 1;
      while (j < g.length && near(g[j - 1] as CrowdUnit, g[j] as CrowdUnit)) j++;
      if (j - i >= 2) {
        const cluster = g.slice(i, j).sort((a, b) => staged(a) - staged(b) || a.id - b.id);
        const m = cluster.length;
        // the nudge never swaps two neighbouring slots (a long cluster has them close together)
        const jitter = Math.min(CROWD_JITTER_SHARE, (CROWD_SPREAD_SHARE * 0.4) / (m - 1));
        for (let k = 0; k < m; k++) {
          const u = cluster[k] as CrowdUnit;
          if (!u.free) continue;
          const w = u.spreadLu ?? u.widthLu;
          const slot = -1 + (2 * k) / (m - 1);
          out.set(u.id, (slot * (CROWD_SPREAD_SHARE - jitter) + spreadShare(u.id) * jitter) * w);
        }
      }
      i = j;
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
