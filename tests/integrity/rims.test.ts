/**
 * One drawn edge (queue item 59; docs/research/ai-tells.md UI-1, UI-2, UI-5): the UI's frames are the game's ink rim
 * (`--ui-rim`), not the stock dark-web look the owner called "strange AI-coloured edges". So that it stays fixed, the
 * game's stylesheets (dev pages aside) may not bring back:
 * - the light slate hairline (`rgba(107, 120, 144, ...)` as a border or a ring); the dashed empty slot keeps its
 *   `--ui-edge` line, which is an affordance, not a frame;
 * - a gradient border (`border-image`), the rainbow foil rim;
 * - a hue-cycling filter on a foil (`hue-rotate` in an animation);
 * - a focus ring that shows without keyboard navigation: every `:focus-visible` rule that draws one is scoped to
 *   `:root[data-kbd]` (components/keyboardFocus.ts), apart from the text fields, which show focus as browsers do.
 */
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { rel, SRC, walk } from './helpers/source';

const sheets = walk(SRC, ['.css']).filter((f) => !rel(f).startsWith('src/dev/'));

/** The rules of a stylesheet, flat (selector, body, line), nested at-rules opened. */
function rules(css: string): { sel: string; body: string; line: number }[] {
  const out: { sel: string; body: string; line: number }[] = [];
  const re = /([^{}]+)\{([^{}]*)\}/g;
  const clean = css.replace(/\/\*[\s\S]*?\*\//g, (c) => c.replace(/[^\n]/g, ' '));
  for (const m of clean.matchAll(re)) {
    const sel = m[1]!.trim();
    if (sel.startsWith('@')) continue;
    out.push({ sel, body: m[2]!, line: clean.slice(0, m.index).split('\n').length });
  }
  return out;
}

/** A selector list split at its top-level commas (not the ones inside `:is()` or `:not()`). */
function topLevel(sel: string): string[] {
  const out: string[] = [];
  let depth = 0;
  let cur = '';
  for (const ch of sel) {
    if (ch === '(') depth += 1;
    else if (ch === ')') depth -= 1;
    if (ch === ',' && depth === 0) {
      out.push(cur.trim());
      cur = '';
    } else cur += ch;
  }
  out.push(cur.trim());
  return out;
}

describe('one drawn edge (item 59)', () => {
  it('finds the stylesheets', () => {
    expect(sheets.length).toBeGreaterThan(30);
  });

  it('no light slate hairline as a border or a ring', () => {
    const bad: string[] = [];
    for (const f of sheets) {
      for (const r of rules(readFileSync(f, 'utf8'))) {
        for (const decl of r.body.split(';')) {
          if (!/rgba\(107,\s*120,\s*144/.test(decl)) continue;
          if (/^\s*(border|box-shadow|outline)/.test(decl) && !/dashed/.test(decl)) bad.push(`${rel(f)}:${r.line} ${r.sel}: ${decl.trim()}`);
        }
      }
    }
    expect(bad).toEqual([]);
  });

  it('no gradient border and no hue-cycling foil', () => {
    const bad: string[] = [];
    for (const f of sheets) {
      const css = readFileSync(f, 'utf8');
      for (const r of rules(css)) {
        if (/border-image\s*:\s*(?!none)[^;]*gradient/.test(r.body)) bad.push(`${rel(f)}:${r.line} ${r.sel}: border-image`);
      }
      for (const m of css.matchAll(/@keyframes\s+([\w-]+)\s*\{([\s\S]*?)\n\}/g)) {
        if (/hue-rotate/.test(m[2]!)) {
          const name = m[1]!;
          // a hue-cycling keyframe is only allowed while nothing plays it
          if (sheets.some((s) => new RegExp(`animation[^;]*\\b${name}\\b`).test(readFileSync(s, 'utf8')))) bad.push(`${rel(f)}: @keyframes ${name} cycles the hue`);
        }
      }
    }
    expect(bad).toEqual([]);
  });

  it('a focus ring shows only during keyboard navigation', () => {
    const bad: string[] = [];
    for (const f of sheets) {
      for (const r of rules(readFileSync(f, 'utf8'))) {
        if (!r.sel.includes(':focus-visible')) continue;
        const draws = /(outline|box-shadow)\s*:\s*(?!none)/.test(r.body) && !/outline\s*:\s*none/.test(r.body);
        if (!draws) continue;
        const parts = topLevel(r.sel).filter((s) => s.includes(':focus-visible'));
        for (const p of parts) {
          if (p.includes('[data-kbd]') || /\.(ui-input|ui-textarea|fa-search__input)\b/.test(p)) continue;
          bad.push(`${rel(f)}:${r.line} ${p}`);
        }
      }
    }
    expect(bad).toEqual([]);
  });
});
