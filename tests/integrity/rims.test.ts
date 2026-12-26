/**
 * One drawn edge (queue item 59; docs/research/ai-tells.md UI-1, UI-2, UI-5): the UI's frames are the game's ink rim
 * (`--ui-rim`), not the stock dark-web look the owner called "strange AI-coloured edges". So that it stays fixed, the
 * game's stylesheets (dev pages aside) may not bring back:
 * - the slate hairline: `#6b7890` (as a literal, `rgba(107, 120, 144, ...)` or inside a `color-mix()`), `--ui-edge` or
 *   any custom property that holds it, used as a solid border, outline or ring; the dashed empty slot keeps its
 *   `--ui-edge` line, which is an affordance, not a frame;
 * - a thin translucent frame: a 1 px border, outline or ring in a see-through colour that is not ink-dark (a light or
 *   tinted hairline such as `1px solid rgba(195, 188, 174, 0.35)`); a frame is the ink rim, and a coloured rim that
 *   marks a state is opaque;
 * - a gradient border (`border-image`), the rainbow foil rim;
 * - a hue-cycling filter on a foil (`hue-rotate` in an animation);
 * - a focus ring that shows without keyboard navigation: every `:focus` or `:focus-visible` rule that draws one (a
 *   `box-shadow` or an `outline` that is not `none`; each is judged on its own) is scoped to `:root[data-kbd]`
 *   (components/keyboardFocus.ts), apart from the text fields, which show focus as browsers do.
 */
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { rel, SRC, walk } from './helpers/source';

const sheets = walk(SRC, ['.css']).filter((f) => !rel(f).startsWith('src/dev/'));
const css = new Map(sheets.map((f) => [f, readFileSync(f, 'utf8')] as const));

interface Rule {
  sel: string;
  body: string;
  line: number;
}

/** The rules of a stylesheet, flat (selector, body, line), nested at-rules opened. */
function rules(text: string): Rule[] {
  const out: Rule[] = [];
  const re = /([^{}]+)\{([^{}]*)\}/g;
  const clean = text.replace(/\/\*[\s\S]*?\*\//g, (c) => c.replace(/[^\n]/g, ' '));
  for (const m of clean.matchAll(re)) {
    const sel = m[1]!.trim();
    if (sel.startsWith('@')) continue;
    out.push({ sel, body: m[2]!, line: clean.slice(0, m.index).split('\n').length });
  }
  return out;
}

/** A rule body's declarations, property lower-cased, value trimmed (`!important` kept). */
function decls(body: string): { prop: string; value: string }[] {
  const out: { prop: string; value: string }[] = [];
  for (const d of body.split(';')) {
    const i = d.indexOf(':');
    if (i < 0) continue;
    out.push({ prop: d.slice(0, i).trim().toLowerCase(), value: d.slice(i + 1).trim() });
  }
  return out;
}

/** A list split at its top-level commas (not the ones inside `:is()`, `rgba()` or `color-mix()`). */
function topLevel(list: string): string[] {
  const out: string[] = [];
  let depth = 0;
  let cur = '';
  for (const ch of list) {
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

const SLATE = /#6b7890\b|rgba?\(\s*107\s*,\s*120\s*,\s*144\b/i;
/** Custom properties that hold the slate edge (`--ui-edge` and any alias of it), across every sheet. */
function slateVars(texts: Iterable<string>): Set<string> {
  const defs: { name: string; value: string }[] = [];
  for (const t of texts) for (const r of rules(t)) for (const d of decls(r.body)) if (d.prop.startsWith('--')) defs.push({ name: d.prop, value: d.value });
  const found = new Set<string>();
  for (let grew = true; grew; ) {
    grew = false;
    for (const d of defs) {
      if (found.has(d.name)) continue;
      if (SLATE.test(d.value) || [...found].some((v) => usesVar(d.value, v))) {
        found.add(d.name);
        grew = true;
      }
    }
  }
  return found;
}
const usesVar = (value: string, name: string): boolean => new RegExp(`var\\(\\s*${name.replace(/-/g, '\\-')}\\s*[,)]`).test(value);

/** Declarations that draw an edge: borders (not their radius, width or style), outlines (not the offset) and shadows. */
const EDGE = /^(border(?!-(radius|width|style|spacing|collapse|image))|outline(?!-(offset|width|style))|box-shadow)/;
const DASHED = /\b(dashed|dotted)\b/;

/** The slate edge used as a solid border, outline or ring. */
function slateEdges(rule: Rule, vars: ReadonlySet<string>): string[] {
  const bad: string[] = [];
  const dashedRule = decls(rule.body).some((d) => /^border/.test(d.prop) && DASHED.test(d.value));
  for (const d of decls(rule.body)) {
    if (!EDGE.test(d.prop)) continue;
    if (!SLATE.test(d.value) && ![...vars].some((v) => usesVar(d.value, v))) continue;
    if (DASHED.test(d.value) || (/-color$/.test(d.prop) && dashedRule)) continue;
    bad.push(`${d.prop}: ${d.value}`);
  }
  return bad;
}

/** True when a colour is see-through: an `rgba()`/`hsla()` alpha under 1, `transparent` in a `color-mix()`, or a 4/8-digit hex alpha. */
function translucent(colour: string): boolean {
  const a = /^(?:rgba|hsla|rgb|hsl)\(([^)]*)\)/i.exec(colour);
  if (a) {
    const parts = a[1]!.split(/[\s,/]+/).filter(Boolean);
    if (parts.length < 4) return false;
    const alpha = parts[3]!.endsWith('%') ? parseFloat(parts[3]!) / 100 : parseFloat(parts[3]!);
    return alpha < 1;
  }
  if (/^color-mix\(/i.test(colour)) return /\btransparent\b/i.test(colour);
  const hex = /^#([0-9a-f]{4}|[0-9a-f]{8})$/i.exec(colour);
  return !!hex && !/f$|ff$/i.test(hex[1]!);
}

/** Ink-dark: every channel of an `rgb()`/`rgba()` at most 56 (the inks `#1d1405` and `#1b1330`, black, the near-black scrims). */
function inkDark(colour: string): boolean {
  const a = /^rgba?\(([^)]*)\)/i.exec(colour);
  if (!a) return /var\(\s*--(ui-ink|ui-rim|hud-ink)\b/.test(colour) || /\bblack\b|#000\b/i.test(colour);
  const [r, g, b] = a[1]!.split(/[\s,/]+/).filter(Boolean).map(Number);
  return r! <= 56 && g! <= 56 && b! <= 56;
}

/** The colour of one border or shadow value: the `rgb()`, `hsl()`, `color-mix()`, hex or `var()` part. */
function colourOf(value: string): string | null {
  const m = /(rgba?\([^)]*\)|hsla?\([^)]*\)|color-mix\((?:[^()]|\([^()]*\))*\)|#[0-9a-f]{3,8}\b|var\([^)]*\))/i.exec(value);
  return m ? m[1]! : null;
}

/** 1 px frames in a translucent colour that is not ink-dark: a `1px solid` border or outline, or a `0 0 0 1px` ring. */
function thinTranslucent(rule: Rule): string[] {
  const bad: string[] = [];
  for (const d of decls(rule.body)) {
    if (!EDGE.test(d.prop)) continue;
    const parts = d.prop === 'box-shadow' ? topLevel(d.value) : [d.value];
    for (const p of parts) {
      const thin = d.prop === 'box-shadow' ? /^(inset\s+)?0(px)?\s+0(px)?\s+0(px)?\s+1px\b/.test(p) || /\b0(px)?\s+0(px)?\s+0(px)?\s+1px\s+.*\binset$/.test(p) : /(^|\s)1px\b/.test(p) && !DASHED.test(p);
      if (!thin) continue;
      const c = colourOf(p);
      if (c && translucent(c) && !inkDark(c)) bad.push(`${d.prop}: ${p}`);
    }
  }
  return bad;
}

/**
 * Light inner lines that stay, with the reason. Each entry is `file selector`.
 * - An empty pip's socket: a faint light ring inside a pip that fills (council and escalation pips in the HUD); it
 *   shows a slot waiting to light up, not a frame round a panel.
 * - A metal bezel's bevel: the light catching the inner edge of the gold medallion ring round an Age Power reward, as
 *   on the card frame's metal; it is part of the material, inside the gold, not an outline.
 */
const THIN_ALLOWED = new Set(['src/ui/hud/paths.css .council-pip', 'src/ui/hud/hud.css .hud-esc-pip', 'src/ui/screens/shared/shared.css .road-rw__medal']);

/** Whether a `:focus` or `:focus-visible` rule draws a ring: a box-shadow or an outline that is not none, each on its own. */
function drawsFocus(body: string): boolean {
  return decls(body).some((d) => {
    const v = d.value.replace(/!important/, '').trim();
    if (d.prop === 'box-shadow') return v !== 'none';
    if (d.prop === 'outline') return !/^(none|0(px)?)(\s|$)/.test(v) && !/\bnone\b/.test(v);
    if (d.prop === 'outline-style') return v !== 'none';
    return false;
  });
}

describe('one drawn edge (item 59)', () => {
  it('finds the stylesheets', () => {
    expect(sheets.length).toBeGreaterThan(30);
  });

  it('knows the slate edge by every name', () => {
    const vars = slateVars(css.values());
    expect(vars.has('--ui-edge')).toBe(true);
    const r = (body: string) => slateEdges({ sel: '.x', body, line: 1 }, vars);
    expect(r('border: 1px solid #6B7890')).toHaveLength(1);
    expect(r('box-shadow: 0 0 0 2px var(--ui-edge)')).toHaveLength(1);
    expect(r('border: 1px solid color-mix(in srgb, var(--cls-main) 60%, #6b7890)')).toHaveLength(1);
    expect(r('box-shadow: inset 0 0 0 1px rgba(107, 120, 144, 0.4)')).toHaveLength(1);
    expect(r('outline: 2px solid var(--ui-edge, #000)')).toHaveLength(1);
    expect(r('border: 2px dashed var(--ui-edge)')).toEqual([]);
    expect(r('border-style: dashed; border-color: var(--ui-edge)')).toEqual([]);
    expect(r('background: linear-gradient(90deg, rgba(107, 120, 144, 0.5), transparent)')).toEqual([]);
    const alias = slateVars([':root { --a: #6b7890; --b: var(--a); }']);
    expect([...alias].sort()).toEqual(['--a', '--b']);
  });

  it('no slate hairline as a solid border, outline or ring', () => {
    const vars = slateVars(css.values());
    const bad: string[] = [];
    for (const [f, text] of css) for (const r of rules(text)) for (const d of slateEdges(r, vars)) bad.push(`${rel(f)}:${r.line} ${r.sel}: ${d}`);
    expect(bad).toEqual([]);
  });

  it('knows a thin translucent frame', () => {
    const r = (body: string) => thinTranslucent({ sel: '.x', body, line: 1 });
    expect(r('border: 1px solid rgba(195, 188, 174, 0.35)')).toHaveLength(1);
    expect(r('box-shadow: inset 0 0 0 1px rgba(170, 178, 194, 0.55)')).toHaveLength(1);
    expect(r('box-shadow: 0 2px 4px #000, 0 0 0 1px rgba(95, 208, 138, 0.7)')).toHaveLength(1);
    expect(r('border: 1px solid color-mix(in srgb, var(--ui-gold) 40%, transparent)')).toHaveLength(1);
    expect(r('border: 1px solid rgba(0, 0, 0, 0.6)')).toEqual([]);
    expect(r('box-shadow: 0 0 0 1px rgba(8, 10, 14, 0.9)')).toEqual([]);
    expect(r('border: 2px solid rgba(242, 193, 78, 0.35)')).toEqual([]);
    expect(r('border: var(--ui-rim-w) solid var(--ui-rim)')).toEqual([]);
    expect(r('box-shadow: 0 2px 0 1px rgba(255, 255, 255, 0.3)')).toEqual([]);
    expect(r('border: 1px dashed rgba(255, 255, 255, 0.3)')).toEqual([]);
  });

  it('no thin translucent frame (a frame is the ink rim; a state rim is opaque)', () => {
    const bad: string[] = [];
    const used = new Set<string>();
    for (const [f, text] of css) {
      for (const r of rules(text)) {
        const found = thinTranslucent(r);
        if (!found.length) continue;
        const key = `${rel(f)} ${r.sel}`;
        if (THIN_ALLOWED.has(key)) {
          used.add(key);
          continue;
        }
        for (const d of found) bad.push(`${rel(f)}:${r.line} ${r.sel}: ${d}`);
      }
    }
    expect(bad).toEqual([]);
    // the list stays honest: an entry that no longer matches anything goes
    expect([...THIN_ALLOWED].filter((k) => !used.has(k))).toEqual([]);
  });

  it('no gradient border and no hue-cycling foil', () => {
    const bad: string[] = [];
    for (const [f, text] of css) {
      for (const r of rules(text)) {
        if (/border-image\s*:\s*(?!none)[^;]*gradient/.test(r.body)) bad.push(`${rel(f)}:${r.line} ${r.sel}: border-image`);
      }
      for (const m of text.matchAll(/@keyframes\s+([\w-]+)\s*\{([\s\S]*?)\n\}/g)) {
        if (/hue-rotate/.test(m[2]!)) {
          const name = m[1]!;
          // a hue-cycling keyframe is only allowed while nothing plays it
          if ([...css.values()].some((s) => new RegExp(`animation[^;]*\\b${name}\\b`).test(s))) bad.push(`${rel(f)}: @keyframes ${name} cycles the hue`);
        }
      }
    }
    expect(bad).toEqual([]);
  });

  it('judges a focus rule by its box-shadow and its outline, each on its own', () => {
    expect(drawsFocus('outline: none; box-shadow: 0 0 0 3px #fff')).toBe(true);
    expect(drawsFocus('outline: 3px solid gold; box-shadow: none')).toBe(true);
    expect(drawsFocus('outline-style: solid')).toBe(true);
    expect(drawsFocus('outline: none; box-shadow: none')).toBe(false);
    expect(drawsFocus('outline: 0')).toBe(false);
    expect(drawsFocus('outline: none !important')).toBe(false);
    expect(drawsFocus('outline-offset: 3px; color: red')).toBe(false);
  });

  it('a focus ring shows only during keyboard navigation', () => {
    const bad: string[] = [];
    for (const [f, text] of css) {
      for (const r of rules(text)) {
        if (!/:focus(?![-\w])|:focus-visible/.test(r.sel)) continue;
        if (!drawsFocus(r.body)) continue;
        const parts = topLevel(r.sel).filter((s) => /:focus(?![-\w])|:focus-visible/.test(s));
        for (const p of parts) {
          if (p.includes('[data-kbd]') || /\.(ui-input|ui-textarea|fa-search__input)\b/.test(p)) continue;
          bad.push(`${rel(f)}:${r.line} ${p}`);
        }
      }
    }
    expect(bad).toEqual([]);
  });
});
