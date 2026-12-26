/**
 * Halving a decoded sound's sample rate (POLISH-PERF D12): the era ambience beds hold almost all their energy under
 * 2 kHz (more than 99%; under 4 kHz everything is at least 36 dB down), so they are kept at half the context's rate,
 * which halves their decoded memory, and the context resamples them back as they play (`files.ts`, `compactSheet`).
 *
 * The filter is a half-band low-pass (a Blackman-windowed sinc cut at the new Nyquist): every second tap but the
 * middle one is zero, so each output sample costs `HALF_BAND_PAIRS` multiply-adds. `halveRate` yields to the page
 * every few milliseconds, so a 30 s bed never holds the main thread for longer than that.
 */

/** Nonzero tap pairs either side of the middle tap (taps at odd distances 1, 3, ..., 2n-1). */
export const HALF_BAND_PAIRS = 12;

/** Output samples filtered between two looks at the clock. */
export const HALVE_CHUNK = 8192;
/** Main-thread time (ms) the filtering takes before it yields to the page (a quarter of a 60 Hz frame). */
export const HALVE_BUDGET_MS = 4;

/** The filter's taps at odd distances from the middle (the middle tap is 0.5, even distances are 0); sums to 1. */
export const HALF_BAND_TAPS: readonly number[] = (() => {
  const n = 2 * HALF_BAND_PAIRS - 1;
  const span = n + 1;
  const raw: number[] = [];
  for (let i = 0; i < HALF_BAND_PAIRS; i++) {
    const k = 2 * i + 1;
    const sinc = Math.sin((Math.PI * k) / 2) / ((Math.PI * k) / 2);
    const x = (k + span) / (2 * span);
    const blackman = 0.42 - 0.5 * Math.cos(2 * Math.PI * x) + 0.08 * Math.cos(4 * Math.PI * x);
    raw.push(0.5 * sinc * blackman);
  }
  // DC gain exactly 1: the middle tap is 0.5, so the pairs share the other half
  const sum = raw.reduce((a, b) => a + 2 * b, 0);
  return raw.map((t) => (t * 0.5) / sum);
})();

/**
 * Output sample `j` of `src` at half its rate: the filter centred on input sample `2j` (samples past either end read
 * as silence).
 */
function at(src: Float32Array, j: number): number {
  const c = 2 * j;
  const n = src.length;
  let acc = 0.5 * (src[c] ?? 0);
  for (let i = 0; i < HALF_BAND_PAIRS; i++) {
    const k = 2 * i + 1;
    const a = c - k;
    const b = c + k;
    acc += (HALF_BAND_TAPS[i] as number) * ((a >= 0 ? (src[a] as number) : 0) + (b < n ? (src[b] as number) : 0));
  }
  return acc;
}

/**
 * Writes output samples `from` to `to` (exclusive) of `src` at half its rate into `out`: the interior with the taps
 * unrolled (the hot loop: a 30 s bed is over 600,000 samples), the few samples near either end through `at`.
 */
function fill(src: Float32Array, out: Float32Array, from: number, to: number): void {
  const reach = 2 * HALF_BAND_PAIRS - 1;
  // output samples whose taps all fall inside `src`
  const lo = Math.max(from, Math.ceil(reach / 2));
  const hi = Math.min(to, Math.floor((src.length - 1 - reach) / 2) + 1);
  for (let j = from; j < Math.min(to, lo); j++) out[j] = at(src, j);
  const [t0, t1, t2, t3, t4, t5, t6, t7, t8, t9, t10, t11] = HALF_BAND_TAPS as [number, number, number, number, number, number, number, number, number, number, number, number];
  for (let j = lo; j < hi; j++) {
    const c = 2 * j;
    out[j] =
      0.5 * src[c]! +
      t0 * (src[c - 1]! + src[c + 1]!) +
      t1 * (src[c - 3]! + src[c + 3]!) +
      t2 * (src[c - 5]! + src[c + 5]!) +
      t3 * (src[c - 7]! + src[c + 7]!) +
      t4 * (src[c - 9]! + src[c + 9]!) +
      t5 * (src[c - 11]! + src[c + 11]!) +
      t6 * (src[c - 13]! + src[c + 13]!) +
      t7 * (src[c - 15]! + src[c + 15]!) +
      t8 * (src[c - 17]! + src[c + 17]!) +
      t9 * (src[c - 19]! + src[c + 19]!) +
      t10 * (src[c - 21]! + src[c + 21]!) +
      t11 * (src[c - 23]! + src[c + 23]!);
  }
  for (let j = Math.max(from, lo, hi); j < to; j++) out[j] = at(src, j);
}

/** `src` at half its sample rate, all at once (tests, and short buffers). */
export function halveRateSync(src: Float32Array): Float32Array<ArrayBuffer> {
  const out = new Float32Array(Math.ceil(src.length / 2));
  fill(src, out, 0, out.length);
  return out;
}

/**
 * `src` at half its sample rate, written into `out` (length `ceil(src.length / 2)`) in chunks, awaiting `pause()`
 * whenever the work since the last pause has taken `budgetMs` (a whole 30 s bed takes a few milliseconds on a desktop,
 * so it yields once or twice there and more often on a slow phone). Resolves false, leaving `out` unfinished, as soon
 * as `cancelled()` says so after a pause.
 */
export async function halveRate(
  src: Float32Array,
  out: Float32Array,
  pause: () => Promise<void>,
  cancelled: () => boolean = () => false,
  budgetMs: number = HALVE_BUDGET_MS,
  now: () => number = defaultNow,
): Promise<boolean> {
  let since = now();
  for (let from = 0; from < out.length; from += HALVE_CHUNK) {
    if (from > 0 && now() - since >= budgetMs) {
      await pause();
      if (cancelled()) return false;
      since = now();
    }
    fill(src, out, from, Math.min(out.length, from + HALVE_CHUNK));
  }
  return true;
}

function defaultNow(): number {
  return typeof performance !== 'undefined' ? performance.now() : 0;
}
