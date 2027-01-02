/**
 * Age Power cards drawn from their in-battle effects, and the troops' look they are painted in (queue item 55, T-R4:
 * one art family).
 */
import { describe, expect, it } from 'vitest';
import { unmergedContent } from '@/content/drops';
import { troopLine, troopLit, troopShade } from '../iconLook';
import { hexToRgb } from '../palette';
import { POWER_VIGNETTES, powerVignette } from '../parts/powerVignettes';
import { getPart } from '../parts/registry';

// Eight ages by name (MERGE15 push 57): this test reads the tables as DESIGN lists them, the Cosmic Age's included;
// once the merge is live, `unmergedContent()` keeps them readable.
const content = unmergedContent();

function hsv(c: number): { h: number; s: number; v: number } {
  const [r, g, b] = hexToRgb(c).map((x) => x / 255) as [number, number, number];
  const max = Math.max(r, g, b);
  const d = max - Math.min(r, g, b);
  let h = 0;
  if (d > 0) {
    if (max === r) h = 60 * (((g - b) / d + 6) % 6);
    else if (max === g) h = 60 * ((b - r) / d + 2);
    else h = 60 * ((r - g) / d + 4);
  }
  return { h, s: max > 0 ? d / max : 0, v: max };
}

const hueGap = (a: number, b: number): number => Math.min(Math.abs(a - b), 360 - Math.abs(a - b));

describe('power vignettes', () => {
  const powers = Object.values(content.powers);

  it('gives every content power a vignette in its own age, so no card falls back to the medallion', () => {
    for (const p of powers) {
      const v = powerVignette(p.visualId);
      expect(v, p.id).not.toBeNull();
      expect(v?.age, p.id).toBe(p.age);
    }
    expect(Object.keys(POWER_VIGNETTES).length).toBe(powers.length);
  });

  it('builds every vignette from parts the registry has, inside its box', () => {
    for (const [id, v] of Object.entries(POWER_VIGNETTES)) {
      expect(v.items.length, id).toBeGreaterThan(0);
      for (const item of v.items) {
        expect(getPart(item.p), `${id}: ${item.p}`).toBeDefined();
        expect(item.x, `${id}: ${item.p} x`).toBeGreaterThanOrEqual(-20);
        expect(item.x, `${id}: ${item.p} x`).toBeLessThanOrEqual(120);
        expect(item.y, `${id}: ${item.p} y`).toBeGreaterThanOrEqual(-20);
        expect(item.y, `${id}: ${item.p} y`).toBeLessThanOrEqual(100);
      }
    }
  });

  it('never shows the same scene on two cards', () => {
    const seen = new Map<string, string>();
    for (const [id, v] of Object.entries(POWER_VIGNETTES)) {
      const key = JSON.stringify(v.items);
      expect(seen.get(key), `${id} repeats ${seen.get(key) ?? ''}`).toBeUndefined();
      seen.set(key, id);
    }
  });
});

describe("the troops' look on code-drawn art", () => {
  const fills = [0xd9a441, 0x6b8f3a, 0x3f6fb0, 0xb8432f, 0xf2efe6, 0x8a8f99, 0x5a3a24, 0xffd84a];

  it("outlines in the fill's own dark: value at most 0.42, never black, hue kept", () => {
    for (const c of fills) {
      const f = hsv(c);
      const l = hsv(troopLine(c));
      expect(l.v, c.toString(16)).toBeLessThanOrEqual(0.421);
      expect(l.v, c.toString(16)).toBeGreaterThan(0.05);
      if (f.s > 0.15) expect(hueGap(l.h, f.h), c.toString(16)).toBeLessThan(4);
    }
  });

  it("lights the rim in the fill's own hue, never a white overlay", () => {
    for (const c of fills) {
      const f = hsv(c);
      const r = hsv(troopLit(c));
      expect(r.v, c.toString(16)).toBeGreaterThanOrEqual(f.v - 0.001);
      if (f.s > 0.3) {
        expect(hueGap(r.h, f.h), c.toString(16)).toBeLessThan(8);
        expect(r.s, c.toString(16)).toBeGreaterThan(f.s * 0.6);
      }
    }
  });

  it('darkens the shadow band without leaving the fill', () => {
    for (const c of fills) {
      const f = hsv(c);
      const d = hsv(troopShade(c));
      expect(d.v, c.toString(16)).toBeLessThan(f.v);
      expect(d.v, c.toString(16)).toBeGreaterThan(f.v * 0.6);
    }
  });
});
