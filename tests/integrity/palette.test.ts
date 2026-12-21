/**
 * One palette (queue item 55, T-U3; docs/research/ai-tells.md UI-1): the meta screens sit on the game's slate, and
 * violet is kept for what it means (Epic, the Cosmic age, Dust, the Aeon capsule tier). These files hold no meaning
 * for it, so no violet or indigo colour may come back into them unseen:
 * - `src/app/ui/meta.css`: the Result's scrims over its dimmed battle (the gallery draws the Result without a battle
 *   behind it, which is how the old violet scrims of a Ladder win or draw went unseen);
 * - `src/ui/screens/result/result.css`: the Result itself;
 * - `src/ui/screens/home/lobby.css`: the lobby's plates, the mode switcher and the Friend Duel room.
 */
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { ROOT } from './helpers/source';

const FILES = ['src/app/ui/meta.css', 'src/ui/screens/result/result.css', 'src/ui/screens/home/lobby.css'];

/** Every hex and rgb()/rgba() colour of a stylesheet, with its line and its sRGB channels. */
function colours(css: string): { line: number; text: string; rgb: [number, number, number] }[] {
  const out: { line: number; text: string; rgb: [number, number, number] }[] = [];
  for (const m of css.matchAll(/#([0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{3,4})\b|rgba?\(\s*(\d+)[\s,]+(\d+)[\s,]+(\d+)/g)) {
    let rgb: [number, number, number];
    if (m[1] !== undefined) {
      const h = m[1].length <= 4 ? [...m[1].slice(0, 3)].map((c) => c + c).join('') : m[1].slice(0, 6);
      rgb = [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
    } else {
      rgb = [Number(m[2]), Number(m[3]), Number(m[4])];
    }
    out.push({ line: css.slice(0, m.index).split('\n').length, text: m[0], rgb });
  }
  return out;
}

/** Violet-indigo: a hue from 240° to 330° with a visible chroma (the slate's navy sits near 220°, Epic near 280°). */
function isViolet([r, g, b]: [number, number, number]): boolean {
  const max = Math.max(r, g, b);
  const chroma = max - Math.min(r, g, b);
  if (chroma < 16) return false;
  const h = max === r ? ((g - b) / chroma + 6) % 6 : max === g ? (b - r) / chroma + 2 : (r - g) / chroma + 4;
  return h * 60 >= 240 && h * 60 <= 330;
}

describe('one palette: no violet where it means nothing', () => {
  it('reads the colours it guards', () => {
    expect(colours('a { color: #1a1f29; background: rgba(40, 28, 72, 0.8); border-color: #9b6cf0cc; }').map((c) => isViolet(c.rgb))).toEqual([false, true, true]);
  });

  for (const file of FILES) {
    it(`${file} stays on the slate`, () => {
      const css = fs.readFileSync(path.join(ROOT, file), 'utf8');
      const violet = colours(css)
        .filter((c) => isViolet(c.rgb))
        .map((c) => `${file}:${c.line} ${c.text}`);
      expect(violet).toEqual([]);
    });
  }
});
