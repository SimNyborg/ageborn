/**
 * Halving a decoded sound's sample rate (POLISH-PERF D12): a dark era ambience bed holds almost all its energy under
 * 2 kHz (the Ancient and Machine beds: 97 to 99%, and -32 to -36 dB of it above 4 kHz), so it is kept at half the
 * context's rate, which halves its decoded memory, and the context resamples it back as it plays (`files.ts`,
 * `compactSheet`). A bed is halved only when it measures that dark (`highShareDb` under `BRIGHT_LIMIT_DB`): a bed with
 * a bright layer (the Gunpowder and Future beds) stays whole.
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

// ---------------------------------------------------------------------------------------------
// Which beds may be halved (review of D12, FIX 1): only a dark one. Played at half the rate, a bed loses up to 1-1.6 dB
// at 4-8 kHz, 3-4 dB at 8-10 kHz, 5-8 dB at 10-12 kHz and everything above 12 kHz (mostly the browser's linear
// interpolation of the half-rate buffer, not this filter). That is inaudible while those bands sit far under the bed,
// and audible on a bed with a bright layer, so each bed's energy above `BRIGHT_CUT_HZ` is measured first.

/** Where a bed's "bright" energy starts (Hz). */
export const BRIGHT_CUT_HZ = 4000;
/**
 * The most energy above `BRIGHT_CUT_HZ` (dB, of the bed's whole energy, as `highShareDb` measures it) a bed may hold
 * and still be halved. Measured in Chromium at 48 and 44.1 kHz on the shipped beds: -32.2 dB (Ancient, AAC) to
 * -50.9 dB; on POLISH-ART's re-masters (polish-art 0b9cebe9 and 89dc0b67) the Machine bed -35 dB, the Gunpowder bed
 * with its high-passed crackle grains -27.5 to -28.9 dB and the Future bed with its bright crackle layer -17.1 to
 * -17.4 dB. -30 dB halves every dark bed and keeps the two with a bright layer whole.
 */
export const BRIGHT_LIMIT_DB = -30;

/** One biquad section's coefficients (normalised: a0 = 1). */
interface Biquad {
  b0: number;
  b1: number;
  b2: number;
  a1: number;
  a2: number;
}

/**
 * An 8th-order Butterworth high-pass at `cutHz` for `rate` as four biquads (bilinear transform). 48 dB per octave: a
 * 2 kHz component counts 48 dB down and a 1 kHz one 96 dB, so a bed whose energy sits under 2 kHz reads dark however
 * loud it is.
 */
function highPass8(cutHz: number, rate: number): Biquad[] {
  const w = (2 * Math.PI * cutHz) / rate;
  const cos = Math.cos(w);
  const sin = Math.sin(w);
  const out: Biquad[] = [];
  for (let k = 1; k <= 4; k++) {
    const q = 1 / (2 * Math.cos(((2 * k - 1) * Math.PI) / 16));
    const alpha = sin / (2 * q);
    const a0 = 1 + alpha;
    out.push({ b0: (1 + cos) / 2 / a0, b1: -(1 + cos) / a0, b2: (1 + cos) / 2 / a0, a1: (-2 * cos) / a0, a2: (1 - alpha) / a0 });
  }
  return out;
}

/** Running state of the high-pass and the two energy sums, so the measure can be split into slices. */
interface ShareRun {
  f: Biquad[];
  z: Float64Array;
  all: number;
  high: number;
  /** Samples still to run through the filter before counting: its start-up ring (a cut mid-sound reads as a click). */
  settle: number;
}

/** The high-pass's start-up (s): its ring after a cut has died away by then. */
const SETTLE_S = 0.01;

function shareRun(cutHz: number, rate: number): ShareRun {
  return { f: highPass8(cutHz, rate), z: new Float64Array(8), all: 0, high: 0, settle: Math.round(rate * SETTLE_S) };
}

function shareStep(r: ShareRun, src: Float32Array, from: number, to: number): void {
  // the four sections unrolled with their coefficients and states in locals (the hot loop: a bed is 1.4 M samples)
  const [q0, q1, q2, q3] = r.f as [Biquad, Biquad, Biquad, Biquad];
  const z = r.z;
  let [z0, z1, z2, z3, z4, z5, z6, z7] = z as unknown as [number, number, number, number, number, number, number, number];
  let all = r.all;
  let high = r.high;
  let settle = r.settle;
  for (let i = from; i < to; i++) {
    const x0 = src[i] as number;
    // transposed direct form II, section by section
    const y0 = q0.b0 * x0 + z0;
    z0 = q0.b1 * x0 - q0.a1 * y0 + z1;
    z1 = q0.b2 * x0 - q0.a2 * y0;
    const y1 = q1.b0 * y0 + z2;
    z2 = q1.b1 * y0 - q1.a1 * y1 + z3;
    z3 = q1.b2 * y0 - q1.a2 * y1;
    const y2 = q2.b0 * y1 + z4;
    z4 = q2.b1 * y1 - q2.a1 * y2 + z5;
    z5 = q2.b2 * y1 - q2.a2 * y2;
    const y3 = q3.b0 * y2 + z6;
    z6 = q3.b1 * y2 - q3.a1 * y3 + z7;
    z7 = q3.b2 * y2 - q3.a2 * y3;
    if (settle > 0) {
      settle--;
      continue;
    }
    all += x0 * x0;
    high += y3 * y3;
  }
  z.set([z0, z1, z2, z3, z4, z5, z6, z7]);
  r.all = all;
  r.high = high;
  r.settle = settle;
}

function shareDb(r: ShareRun): number {
  return r.all > 0 && r.high > 0 ? 10 * Math.log10(r.high / r.all) : -Infinity;
}

/** The share of `src`'s energy above `cutHz` (dB; -Infinity for silence), all at once (tests). */
export function highShareDbSync(src: Float32Array, rate: number, cutHz: number = BRIGHT_CUT_HZ): number {
  const r = shareRun(cutHz, rate);
  shareStep(r, src, 0, src.length);
  return shareDb(r);
}

/**
 * The share of `src`'s energy above `cutHz` (dB), measured in chunks that yield like `halveRate`'s; null as soon as
 * `cancelled()` says so after a pause.
 */
export async function highShareDb(
  src: Float32Array,
  rate: number,
  pause: () => Promise<void>,
  cancelled: () => boolean = () => false,
  budgetMs: number = HALVE_BUDGET_MS,
  now: () => number = defaultNow,
  cutHz: number = BRIGHT_CUT_HZ,
): Promise<number | null> {
  const r = shareRun(cutHz, rate);
  const chunk = 2 * HALVE_CHUNK;
  let since = now();
  for (let from = 0; from < src.length; from += chunk) {
    if (from > 0 && now() - since >= budgetMs) {
      await pause();
      if (cancelled()) return null;
      since = now();
    }
    shareStep(r, src, from, Math.min(src.length, from + chunk));
  }
  return shareDb(r);
}
