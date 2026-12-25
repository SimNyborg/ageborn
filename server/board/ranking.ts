/**
 * A board's standings in memory (item 41 design 4.3, 4.4): sorted by points, highest first, and by arrival among equal
 * points (a stable order for display); equal points share a place (1, 2, 2, 4). `top`, `around` and `placeOf` read
 * the sorted array, so they cost no storage rows.
 */
export interface Ranked {
  /** Public id. */
  p: string;
  /** The score the board sorts by. */
  pts: number;
  /** Arrival order (unique per board). */
  q: number;
}

function before(x: Ranked, y: Ranked): boolean {
  return x.pts > y.pts || (x.pts === y.pts && x.q < y.q);
}

export class Standings<T extends Ranked> {
  private readonly list: T[] = [];
  private readonly byId = new Map<string, T>();

  get size(): number {
    return this.list.length;
  }

  has(p: string): boolean {
    return this.byId.has(p);
  }

  get(p: string): T | undefined {
    return this.byId.get(p);
  }

  /** Index where `e` belongs (first index whose entry sorts after it). */
  private slot(e: Ranked): number {
    let lo = 0;
    let hi = this.list.length;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (before(this.list[mid] as T, e)) lo = mid + 1;
      else hi = mid;
    }
    return lo;
  }

  private indexOf(e: T): number {
    const i = this.slot(e);
    return this.list[i] === e ? i : this.list.indexOf(e);
  }

  /** Adds or replaces the entry of `e.p`. Returns its index. */
  upsert(e: T): number {
    this.remove(e.p);
    const i = this.slot(e);
    this.list.splice(i, 0, e);
    this.byId.set(e.p, e);
    return i;
  }

  remove(p: string): T | undefined {
    const old = this.byId.get(p);
    if (!old) return undefined;
    this.list.splice(this.indexOf(old), 1);
    this.byId.delete(p);
    return old;
  }

  /** The place a score would take: 1 + the number of entries with more points. */
  placeOfScore(pts: number): number {
    let lo = 0;
    let hi = this.list.length;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if ((this.list[mid] as T).pts > pts) lo = mid + 1;
      else hi = mid;
    }
    return lo + 1;
  }

  placeOf(p: string): number | null {
    const e = this.byId.get(p);
    return e ? this.placeOfScore(e.pts) : null;
  }

  /** 0-based index of `p` in the sorted list. */
  index(p: string): number | null {
    const e = this.byId.get(p);
    return e ? this.indexOf(e) : null;
  }

  top(n: number): T[] {
    return this.list.slice(0, n);
  }

  /** `k` entries above `p`, its own and `k` below. */
  around(p: string, k: number): T[] {
    const i = this.index(p);
    if (i === null) return [];
    return this.list.slice(Math.max(0, i - k), i + k + 1);
  }

  /** The entry at 0-based index `i`. */
  at(i: number): T | undefined {
    return this.list[i];
  }

  all(): readonly T[] {
    return this.list;
  }
}

/** Places for a run of sorted entries: equal points share a place. */
export function placesOf<T extends Ranked>(rows: readonly T[], s: Standings<T>): number[] {
  return rows.map((r) => s.placeOfScore(r.pts));
}
