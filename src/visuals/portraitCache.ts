/**
 * The art provider's portrait cache (POLISH's request, docs/requests/polish-portrait-cache-bound.md): the data URLs
 * `portrait()` hands out, by request, within a byte bound, the least recently used going first. The provider used to
 * keep every portrait for the session, and a scroll through the whole Collection on a 3x phone draws about 22.9 MB of
 * them. The bound depends on the browser ({@link portraitCacheBytes}).
 *
 * Never evicted, and outside the bound: a portrait still drawing (a second ask joins it rather than drawing it twice)
 * and the menus' sprite strips with their layouts (`keep`), which Home keeps between visits. An evicted portrait is
 * drawn again when it is asked for again; a URL already handed out stays valid wherever it is shown. A portrait that
 * came back empty (it failed) is not kept, so the next ask tries again.
 *
 * A data URL is ASCII, which V8 and JavaScriptCore store one byte a character, so its length is its size.
 */

/** Bytes of portrait data URLs the provider keeps on WebKit (Safari, every iOS browser), whose tabs plan with 200 MB. */
export const WEBKIT_PORTRAIT_CACHE_BYTES = 8_000_000;

/** Bytes of portrait data URLs the provider keeps elsewhere. */
export const PORTRAIT_CACHE_BYTES = 24_000_000;

/** The portrait cache's bound for this browser (bytes): lower on WebKit ({@link WEBKIT_PORTRAIT_CACHE_BYTES}). */
export function portraitCacheBytes(webkit: boolean): number {
  return webkit ? WEBKIT_PORTRAIT_CACHE_BYTES : PORTRAIT_CACHE_BYTES;
}

/** What the cache holds now (the dev memory hook, tests). */
export interface PortraitCacheStats {
  /** Drawn portraits it may evict: how many, and their bytes. */
  entries: number;
  bytes: number;
  /** The bound those bytes stay within. */
  bound: number;
  /** The most bytes held since the bound was set, counted after each portrait came in. */
  peakBytes: number;
  /** Portraits evicted for the bound, and let go of by the UI (`drop`), since the cache was made. */
  evicted: number;
  dropped: number;
  /** Portraits that came back without a URL, since the cache was made: not kept, so the next ask draws again. */
  failed: number;
  /** Requests still drawing. */
  pending: number;
  /** Sprite strips and their layouts, outside the bound. */
  kept: { entries: number; bytes: number };
}

interface Entry {
  readonly url: Promise<string>;
  readonly keep: boolean;
  /** The URL's length once drawn, 0 while it draws. */
  bytes: number;
  settled: boolean;
  /** Let go of while it drew (`drop`): forgotten once drawn, unless asked for again first. */
  dropped: boolean;
}

export class PortraitCache {
  /** Least recently used first: an ask, and a portrait coming in, move its entry to the end. */
  private readonly entries = new Map<string, Entry>();
  /** Bytes of the drawn portraits it may evict. */
  private held = 0;
  private peak = 0;
  private evictions = 0;
  private drops = 0;
  private failures = 0;

  constructor(private limit: number) {}

  /** The bound (bytes of drawn portraits); a lower one evicts at once. */
  get bound(): number {
    return this.limit;
  }

  set bound(bytes: number) {
    this.limit = bytes;
    this.trim();
    this.peak = this.held;
  }

  /** The request held under `key` (drawn, or still drawing), now the most recently used; undefined when none is. */
  get(key: string): Promise<string> | undefined {
    const e = this.entries.get(key);
    if (!e) return undefined;
    e.dropped = false;
    this.touch(key, e);
    return e.url;
  }

  /** Whether it holds a request under `key` (not a use: the order stays). */
  has(key: string): boolean {
    return this.entries.has(key);
  }

  /** Holds a request under `key`. A `keep` entry (a sprite strip) is never evicted and stays outside the bound. */
  set(key: string, url: Promise<string>, o: { keep?: boolean } = {}): void {
    this.forget(key);
    const e: Entry = { url, keep: o.keep === true, bytes: 0, settled: false, dropped: false };
    this.entries.set(key, e);
    void url.then(
      (u) => this.settle(key, e, u.length),
      () => this.settle(key, e, 0),
    );
  }

  /**
   * Lets go of a portrait the UI no longer shows: at once when drawn, or once drawn when it is still drawing (unless
   * it is asked for again first). A kept entry stays. True when the cache held the key and lets it go.
   */
  drop(key: string): boolean {
    const e = this.entries.get(key);
    if (!e || e.keep) return false;
    if (!e.settled) {
      e.dropped = true;
      return true;
    }
    this.forget(key);
    this.drops++;
    return true;
  }

  stats(): PortraitCacheStats {
    let entries = 0;
    let pending = 0;
    const kept = { entries: 0, bytes: 0 };
    for (const e of this.entries.values()) {
      if (!e.settled) pending++;
      else if (e.keep) {
        kept.entries++;
        kept.bytes += e.bytes;
      } else entries++;
    }
    return { entries, bytes: this.held, bound: this.limit, peakBytes: this.peak, evicted: this.evictions, dropped: this.drops, failed: this.failures, pending, kept };
  }

  private settle(key: string, e: Entry, bytes: number): void {
    // replaced or forgotten while it drew
    if (this.entries.get(key) !== e) return;
    e.settled = true;
    e.bytes = bytes;
    if (e.keep) return;
    // a portrait that failed (no URL: a still that did not load, a draw that threw) is not kept, so the next ask
    // draws it again (REVIEW's nit on e48d388); its askers have their answer already
    if (bytes === 0) {
      this.entries.delete(key);
      this.failures++;
      return;
    }
    if (e.dropped) {
      this.entries.delete(key);
      this.drops++;
      return;
    }
    // just handed to its askers: the most recently used, so a portrait is never evicted as it comes in while older
    // ones could go
    this.touch(key, e);
    this.held += bytes;
    this.trim();
    this.peak = Math.max(this.peak, this.held);
  }

  private touch(key: string, e: Entry): void {
    this.entries.delete(key);
    this.entries.set(key, e);
  }

  private forget(key: string): void {
    const e = this.entries.get(key);
    if (!e) return;
    this.entries.delete(key);
    if (e.settled && !e.keep) this.held -= e.bytes;
  }

  /** Evicts drawn portraits, least recently used first, until the rest fit the bound. */
  private trim(): void {
    for (const [key, e] of this.entries) {
      if (this.held <= this.limit) return;
      if (!e.settled || e.keep) continue;
      this.entries.delete(key);
      this.held -= e.bytes;
      this.evictions++;
    }
  }
}
