import { describe, expect, it } from 'vitest';
import { BRIGHT_CUT_HZ, BRIGHT_LIMIT_DB, HALF_BAND_PAIRS, HALF_BAND_TAPS, HALVE_CHUNK, halveRate, halveRateSync, highShareDb, highShareDbSync } from '../halfRate';

const sine = (n: number, cyclesPerSample: number, amp = 1): Float32Array => Float32Array.from({ length: n }, (_, i) => amp * Math.sin(2 * Math.PI * cyclesPerSample * i));
const rms = (a: Float32Array, from = 0, to = a.length): number => {
  let s = 0;
  for (let i = from; i < to; i++) s += (a[i] ?? 0) ** 2;
  return Math.sqrt(s / (to - from));
};
const db = (x: number): number => 20 * Math.log10(x);

describe('halving a sample rate (POLISH-PERF D12)', () => {
  it('is a half-band filter with unit gain at DC', () => {
    expect(HALF_BAND_TAPS).toHaveLength(HALF_BAND_PAIRS);
    expect(0.5 + 2 * HALF_BAND_TAPS.reduce((a, b) => a + b, 0)).toBeCloseTo(1, 12);
    const out = halveRateSync(new Float32Array(1000).fill(0.25));
    expect(out).toHaveLength(500);
    // away from the edges (which read silence past the ends) DC passes unchanged
    for (let j = 50; j < 450; j++) expect(out[j]).toBeCloseTo(0.25, 6);
  });

  it('matches a plain convolution with the half-band filter, ends included', () => {
    let seed = 7;
    const noise = (n: number): Float32Array => Float32Array.from({ length: n }, () => ((seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648) * 2 - 1);
    const taps = (k: number): number => (k === 0 ? 0.5 : k % 2 === 0 ? 0 : (HALF_BAND_TAPS[(Math.abs(k) - 1) / 2] ?? 0));
    for (const n of [1, 2, 47, 48, 1000, 1001]) {
      const src = noise(n);
      const out = halveRateSync(src);
      expect(out).toHaveLength(Math.ceil(n / 2));
      out.forEach((y, j) => {
        let ref = 0;
        for (let k = -(2 * HALF_BAND_PAIRS - 1); k <= 2 * HALF_BAND_PAIRS - 1; k++) ref += taps(k) * (src[2 * j + k] ?? 0);
        expect(y).toBeCloseTo(ref, 6);
      });
    }
  });

  it('keeps what the era beds hold (to a fifth of the input rate) and removes what would fold back', () => {
    const n = 48_000;
    const edge = 200;
    // 2 kHz and 9.6 kHz at 48 kHz: within 0.05 dB
    for (const f of [2000 / 48000, 0.2]) {
      const out = halveRateSync(sine(n, f, 0.5));
      expect(Math.abs(db(rms(out, edge, out.length - edge) / (0.5 / Math.SQRT2)))).toBeLessThan(0.05);
    }
    // 16.8 kHz and above (past the new Nyquist, 12 kHz): at least 50 dB down
    for (const f of [0.35, 0.4, 0.45]) {
      const out = halveRateSync(sine(n, f, 0.5));
      expect(db(rms(out, edge, out.length - edge) / (0.5 / Math.SQRT2))).toBeLessThan(-50);
    }
  });

  it('gives the same samples when it yields between chunks, and stops when cancelled', async () => {
    const src = sine(40_001, 0.013, 0.8);
    const whole = halveRateSync(src);
    const out = new Float32Array(whole.length);
    let pauses = 0;
    // a clock that moves 1 ms a look and a 2 ms budget: a pause every second chunk
    let t = 0;
    expect(await halveRate(src, out, async () => void pauses++, () => false, 2, () => t++)).toBe(true);
    expect(pauses).toBe(Math.floor((Math.ceil(whole.length / HALVE_CHUNK) - 1) / 2));
    expect(out.every((x, i) => x === whole[i])).toBe(true);
    // a fast clock never pauses
    pauses = 0;
    expect(await halveRate(src, new Float32Array(whole.length), async () => void pauses++, () => false, 4, () => 0)).toBe(true);
    expect(pauses).toBe(0);
    let left = 1;
    const cut = new Float32Array(whole.length);
    expect(await halveRate(src, cut, async () => void left--, () => left <= 0, 0)).toBe(false);
    expect(cut[cut.length - 1]).toBe(0);
  });

  it('measures the share of energy above 4 kHz: dark under 2 kHz however loud, bright with a layer above 4 kHz', async () => {
    const tone = (hz: number, amp: number, rate = 48000, n = 48000): Float32Array => Float32Array.from({ length: n }, (_, i) => amp * Math.sin((2 * Math.PI * hz * i) / rate));
    const mix = (...a: Float32Array[]): Float32Array => a[0]!.map((_, i) => a.reduce((s, x) => s + x[i]!, 0));
    // a full-scale 1 kHz or 2 kHz body reads far under the limit; 8 kHz reads as all of the energy
    expect(highShareDbSync(tone(1000, 0.9), 48000)).toBeLessThan(-70);
    expect(highShareDbSync(tone(2000, 0.9), 48000)).toBeLessThan(-40);
    expect(highShareDbSync(tone(8000, 0.2), 48000)).toBeGreaterThan(-0.5);
    // a layer 20 dB under the body reads about -20 dB, one 40 dB under about -40 dB; at 44.1 kHz too
    expect(highShareDbSync(mix(tone(300, 0.5), tone(8000, 0.05)), 48000)).toBeCloseTo(-20, 0);
    expect(highShareDbSync(mix(tone(300, 0.5, 44100, 44100), tone(6000, 0.005, 44100, 44100)), 44100)).toBeCloseTo(-40, 0);
    expect(highShareDbSync(new Float32Array(100), 48000)).toBe(-Infinity);
    expect(BRIGHT_CUT_HZ).toBe(4000);
    expect(BRIGHT_LIMIT_DB).toBe(-30);
    // the sliced measure gives the same number, yields with no budget, and stops when cancelled
    const x = mix(tone(300, 0.5, 48000, 100_000), tone(9000, 0.02, 48000, 100_000));
    let pauses = 0;
    expect(await highShareDb(x, 48000, async () => void pauses++, () => false, 0)).toBeCloseTo(highShareDbSync(x, 48000), 9);
    expect(pauses).toBe(6);
    expect(await highShareDb(x, 48000, async () => undefined, () => true, 0)).toBeNull();
  });
});
