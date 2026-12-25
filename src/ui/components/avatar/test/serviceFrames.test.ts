/**
 * The service frames of the ranks (queue item 9, design 6.3 and 6.10): nine frames drawn in the Codex
 * frames' cel system, each with a crest and a seat, light, and kept to the colour rules (no team blue or
 * orange; violet only on the Star fleet's frame and the top frame).
 */
import { describe, expect, it } from 'vitest';
import { parsePath } from '../path';
import { FRAME_COLORS, frameStyle, frameSvg } from '../ProfileArt';
import { SERVICE_FRAME_COLORS, SERVICE_FRAME_IDS, SERVICE_FRAMES } from '../serviceFrames';

/** HSV of a hex colour. */
function hsv(hex: string): [number, number, number] {
  const n = parseInt(hex.slice(1), 16);
  const r = ((n >> 16) & 255) / 255;
  const g = ((n >> 8) & 255) / 255;
  const b = (n & 255) / 255;
  const max = Math.max(r, g, b);
  const d = max - Math.min(r, g, b);
  let h = 0;
  if (d > 0) h = max === r ? ((g - b) / d + 6) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return [h * 60, max === 0 ? 0 : d / max, max];
}

interface Box { x0: number; y0: number; x1: number; y1: number }

/** The bounding box of a path's end points (arcs by their end points too: close enough for layout checks). */
function bbox(d: string): Box {
  const b = { x0: Infinity, y0: Infinity, x1: -Infinity, y1: -Infinity };
  for (const c of parsePath(d)) {
    const v = c.v;
    const pts = c.c === 'A' ? [[v[5]!, v[6]!]] : Array.from({ length: v.length / 2 }, (_, i) => [v[2 * i]!, v[2 * i + 1]!]);
    for (const [x, y] of pts) {
      b.x0 = Math.min(b.x0, x!);
      b.x1 = Math.max(b.x1, x!);
      b.y0 = Math.min(b.y0, y!);
      b.y1 = Math.max(b.y1, y!);
    }
  }
  return b;
}

/** The fills and strokes of an SVG. */
function colours(svg: string): string[] {
  return [...svg.matchAll(/(?:fill|stroke|stop-color)="(#[0-9a-f]{6})"/gi)].map((m) => m[1]!.toLowerCase());
}

/** Every `data-part` group's highlight and shadow count, and its outline colour. */
function parts(svg: string): { hl: number; sh: number; outline: string | null }[] {
  const out: { hl: number; sh: number; outline: string | null }[] = [];
  const re = /<g[^>]*data-part=""[^>]*>([\s\S]*?)<\/g><\/g>|<g[^>]*data-part=""[^>]*>([\s\S]*?)<\/g>/g;
  for (const m of svg.matchAll(re)) {
    const body = m[1] ?? m[2] ?? '';
    out.push({
      hl: (body.match(/data-hl=""/g) ?? []).length,
      sh: (body.match(/data-sh=""/g) ?? []).length,
      outline: /stroke="(#[0-9a-f]{6})"[^>]*data-outline=""/.exec(m[0])?.[1] ?? null,
    });
  }
  return out;
}

describe('service frames (queue item 9, design 6.3)', () => {
  it('has the nine ids of design 6.8, each drawn, each distinct, each with its ring colour', () => {
    expect([...SERVICE_FRAME_IDS]).toEqual(['tusk', 'crest', 'helm', 'gorget', 'red_tab', 'wings', 'pennant', 'planet', 'admiralty']);
    const seen = new Set<string>();
    for (const id of SERVICE_FRAME_IDS) {
      const svg = frameSvg(id);
      expect(svg, id).toMatch(/^<svg xmlns="http:\/\/www\.w3\.org\/2000\/svg" viewBox="0 0 120 120">/);
      expect(svg, id).not.toMatch(/NaN|undefined|Infinity/);
      seen.add(svg!);
      expect(FRAME_COLORS[id], id).toBe(SERVICE_FRAME_COLORS[id]);
      expect(frameStyle(id)['--frame-art'], id).toMatch(/^url\("data:image\/svg\+xml/);
    }
    expect(seen.size).toBe(SERVICE_FRAME_IDS.length);
  });

  it('keeps the Codex frames as they were (a second set beside the ranks)', () => {
    for (const id of ['bark', 'bone', 'bronze', 'iron', 'brass', 'steel', 'chrome', 'aeon']) {
      expect(frameSvg(id), id).not.toBeNull();
      expect((SERVICE_FRAME_IDS as readonly string[]).includes(id), id).toBe(false);
    }
  });

  it('tone test: the ring carries one band and one highlight; outlines are the fill’s dark, never black', () => {
    for (const id of SERVICE_FRAME_IDS) {
      const svg = frameSvg(id)!;
      const ps = parts(svg);
      expect(ps.length, id).toBeGreaterThan(4);
      for (const p of ps) {
        expect(p.hl, `${id} highlights`).toBeLessThanOrEqual(1);
        expect(p.sh, `${id} shadow bands`).toBeLessThanOrEqual(1);
        if (p.outline) {
          expect(p.outline, id).not.toBe('#000000');
          expect(hsv(p.outline)[2], `${id} outline ${p.outline}`).toBeLessThanOrEqual(0.42);
        }
      }
      const ring = SERVICE_FRAMES[id].shapes[0]!;
      expect(ring.sh, `${id} ring band`).toBeGreaterThan(0);
      expect(ring.hl, `${id} ring highlight`).toBeGreaterThan(0);
    }
  });

  it('every frame has a crest over the top band and a seat across the middle of the bottom band', () => {
    for (const id of SERVICE_FRAME_IDS) {
      const boxes = SERVICE_FRAMES[id].shapes.slice(1).filter((s) => !s.st).map((s) => bbox(s.d));
      const centred = (b: Box) => Math.abs((b.x0 + b.x1) / 2 - 60) < 4;
      const crest = boxes.some((b) => centred(b) && b.y0 < 12 && b.y1 > 14 && b.x1 - b.x0 > 20);
      const seat = boxes.some((b) => b.x0 < 56 && b.x1 > 64 && b.y1 > 106 && b.y0 > 85 && b.x1 - b.x0 > 20);
      expect(crest, `${id} crest`).toBe(true);
      expect(seat, `${id} seat`).toBe(true);
    }
  });

  it('pulses (Pennant), twinkles (Planet) and shimmers (Admiralty) only in the live picture', () => {
    expect(SERVICE_FRAMES.pennant.fx).toBe('pulse');
    expect(SERVICE_FRAMES.planet.fx).toBe('twinkle');
    expect(SERVICE_FRAMES.admiralty.fx).toBe('shimmer');
    for (const id of ['pennant', 'planet', 'admiralty']) {
      expect(frameSvg(id, true), id).toMatch(/<animate/);
      expect(frameStyle(id)['--frame-art-live'], id).toMatch(/^url\("data:image\/svg\+xml/);
    }
    for (const id of SERVICE_FRAME_IDS) expect(frameSvg(id, false), id).not.toContain('<animate');
    for (const id of ['tusk', 'crest', 'helm', 'gorget', 'red_tab', 'wings']) expect(frameStyle(id)['--frame-art-live'], id).toBeUndefined();
  });

  it('never uses the reserved team blue or orange; violet only on the Star fleet and the top frame', () => {
    for (const id of SERVICE_FRAME_IDS) {
      const cs = colours(frameSvg(id, true)!);
      expect(cs, id).not.toContain('#2f7df6');
      expect(cs, id).not.toContain('#f28a1e');
      if (id === 'planet' || id === 'admiralty') continue;
      const violet = cs.filter((c) => {
        const [h, s, v] = hsv(c);
        return h >= 240 && h <= 330 && s > 0.25 && v > 0.2;
      });
      expect(violet, id).toEqual([]);
    }
  });

  it('stays as light as the Codex frames (the largest, Brass, is about 20 KB): under 28 KB each', () => {
    for (const id of SERVICE_FRAME_IDS) expect(frameSvg(id, true)!.length, id).toBeLessThan(28_000);
  });
});
