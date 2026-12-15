/**
 * The keyword glyphs of the signature families (DESIGN A18.17.9; `icon.kw.<family>`, drawn by SIG-VIEW for the UI's
 * keyword chip): one glyph per family (the type makes the table complete), well-formed SVG path data on the 24 x 24
 * view box in the class-icon style (a cream glyph, ink outline, gold accents), and no two families alike.
 * (A render test may cross layers: it checks the art the chips name.)
 */
import { describe, expect, it } from 'vitest';
import { KEYWORD_GLYPHS, KEYWORD_GLYPH_COLORS } from '@/visuals/effects/keywordGlyphs';

/** The numbers of a path, as drawn (relative commands summed up is overkill: absolute ones and the extent of relative ones). */
function numbers(d: string): number[] {
  return (d.match(/-?\d*\.?\d+(?:e-?\d+)?/g) ?? []).map(Number);
}

describe('keyword glyphs (A18.17.9)', () => {
  const entries = Object.entries(KEYWORD_GLYPHS);

  it('has a glyph for every family, each with a light shape and an outline', () => {
    expect(entries.length).toBe(46);
    for (const [id, parts] of entries) {
      expect(parts.length, id).toBeGreaterThan(0);
      // the glyph reads on a dark chip and on a light one: a light fill or a light line, and an ink edge
      expect(
        parts.some((p) => p.fill === 'glyph' || p.fill === 'accent' || p.strokeFill !== undefined),
        id,
      ).toBe(true);
      expect(
        parts.some((p) => (p.stroke ?? 0) > 0 && p.strokeFill === undefined),
        id,
      ).toBe(true);
    }
  });

  it('draws well-formed paths inside the view box, with whole-tenth strokes', () => {
    for (const [id, parts] of entries) {
      for (const p of parts) {
        expect(p.d, id).toMatch(/^M-?[\d.]/);
        expect(p.d, id).toMatch(/^[MmLlHhVvCcSsQqTtAaZz\d\s.,-]+$/);
        expect(numbers(p.d).every((n) => Number.isFinite(n) && Math.abs(n) <= 24), id).toBe(true);
        if (p.stroke !== undefined) {
          expect(Number.isInteger(p.stroke), id).toBe(true);
          expect(p.stroke, id).toBeLessThanOrEqual(48);
        }
      }
    }
  });

  it('gives every family its own shape', () => {
    const shapes = new Map<string, string>();
    for (const [id, parts] of entries) {
      const key = parts.map((p) => `${p.d}|${p.fill ?? ''}|${p.transform ?? ''}`).join(';');
      expect(shapes.get(key), `${id} repeats ${shapes.get(key) ?? ''}`).toBeUndefined();
      shapes.set(key, id);
    }
  });

  it('uses the class icons\' cream and ink and one gold', () => {
    expect(KEYWORD_GLYPH_COLORS).toEqual({ glyph: '#FFF8E8', ink: '#1B1330', accent: '#F2C14E' });
  });
});
