/**
 * One drawn edge (queue item 59; docs/research/ai-tells.md UI-1, UI-2, UI-5): the UI's frames are the game's ink rim
 * (`--ui-rim`), not the stock dark-web look the owner called "strange AI-coloured edges". So that it stays fixed, the
 * game's stylesheets (dev pages aside) may not bring back:
 * - the slate hairline: `#6b7890` (as a literal, `rgba(107, 120, 144, ...)` or inside a `color-mix()`), `--ui-edge` or
 *   any custom property that holds it, used as a solid border, outline or ring; the dashed empty slot keeps its
 *   `--ui-edge` line, which is an affordance, not a frame;
 * - a thin translucent frame: a border, outline or ring under 2 px wide (0.5, 1 or 1.5 px, or `thin`) in a see-through
 *   colour that is not ink-dark (a light or tinted hairline such as `1.5px solid rgba(244, 236, 216, 0.28)`), or one of
 *   exactly 2 px whose colour shows at about 30 % or less (`2px solid rgba(255, 255, 255, 0.18)`), which draws as the
 *   same hairline. The colour may sit in the same value, in a `border-color` or `outline-color` beside the width (in the same rule or in
 *   a state rule over the base rule that sets the width), or in a custom property, which is resolved across every
 *   sheet. A frame is the ink rim, and a coloured rim that marks a state is opaque;
 * - a gradient border: `border-image`, or a gradient background layer clipped to the border box under a see-through
 *   border with a layer clipped to the padding or content box above it (`background: <fill> padding-box,
 *   conic-gradient(...)` with `border-color: transparent`), the rainbow foil rim. Each layer's clip is read as the
 *   browser reads it: its own box keyword in the shorthand (the second of two), else the matching entry of a later
 *   `background-clip`, else border-box; `background-clip: border-area` is the same rim. A state rule is read over its
 *   base rule;
 * - a hue-cycling filter on a foil (`hue-rotate` in an animation);
 * - a focus ring that shows without keyboard navigation: every `:focus` or `:focus-visible` rule that draws one (a
 *   `box-shadow`, an `outline` that is not `none`, a border colour, or a custom property such as `--ui-focus-frame`
 *   that a ring is built from; each is judged on its own) is scoped to `:root[data-kbd]`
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

/** The rules of a stylesheet, flat (selector, body, the line the selector starts on), nested at-rules opened. */
function rules(text: string): Rule[] {
  const out: Rule[] = [];
  const re = /([^{}]+)\{([^{}]*)\}/g;
  const clean = text.replace(/\/\*[\s\S]*?\*\//g, (c) => c.replace(/[^\n]/g, ' '));
  for (const m of clean.matchAll(re)) {
    const sel = m[1]!.trim();
    if (sel.startsWith('@')) continue;
    const start = m.index + (m[1]!.length - m[1]!.trimStart().length);
    out.push({ sel, body: m[2]!, line: clean.slice(0, start).split('\n').length });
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

/** Every custom property's values, across the given sheets (a property set in several rules has several values). */
type Defs = ReadonlyMap<string, readonly string[]>;
function customProps(texts: Iterable<string>): Defs {
  const defs = new Map<string, string[]>();
  for (const t of texts) {
    for (const r of rules(t)) {
      for (const d of decls(r.body)) {
        if (!d.prop.startsWith('--')) continue;
        const list = defs.get(d.prop) ?? [];
        if (!list.includes(d.value)) list.push(d.value);
        defs.set(d.prop, list);
      }
    }
  }
  return defs;
}
const DEFS = customProps(css.values());

/**
 * Every sheet's rules, parsed once, and all of them together: the stylesheets share one document, so a state rule in
 * one sheet restyles a base rule in another (`.chip.is-on` here over `.chip` there) and is judged against it.
 */
const RULES = new Map([...css].map(([f, text]) => [f, rules(text)] as const));
const ALL_RULES = [...RULES.values()].flat();

/** The innermost-first `var(--name)` or `var(--name, fallback)` in a value, with its span. */
function firstVar(value: string): { start: number; end: number; name: string; fallback: string | null } | null {
  const at = value.search(/var\(\s*--/);
  if (at < 0) return null;
  let depth = 0;
  for (let i = at + 3; i < value.length; i += 1) {
    if (value[i] === '(') depth += 1;
    else if (value[i] === ')') {
      depth -= 1;
      if (depth === 0) {
        const inner = value.slice(at + 4, i);
        const comma = topLevel(inner);
        return { start: at, end: i + 1, name: comma[0]!.trim(), fallback: comma.length > 1 ? comma.slice(1).join(', ').trim() : null };
      }
    }
  }
  return null;
}

/**
 * A value with its custom properties replaced by what they hold, one result per combination (a property set in several
 * rules gives several results). A property no sheet defines takes its fallback, or stays as it is when it has none.
 */
function expand(value: string, defs: Defs, depth = 0): string[] {
  const v = firstVar(value);
  if (!v || depth > 8) return [value];
  const held = defs.get(v.name) ?? (v.fallback !== null ? [v.fallback] : null);
  if (!held) {
    // unresolvable: keep it as a marker and go on with the rest of the value
    const rest = expand(value.slice(v.end), defs, depth + 1);
    return rest.map((r) => value.slice(0, v.end) + r).slice(0, 24);
  }
  const out: string[] = [];
  for (const h of held) for (const r of expand(value.slice(0, v.start) + h + value.slice(v.end), defs, depth + 1)) if (!out.includes(r)) out.push(r);
  return out.slice(0, 24);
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

/** The channels of a plain colour, `[r, g, b, alpha]` (0..255 and 0..1), or null for anything else. */
function channels(colour: string): [number, number, number, number] | null {
  const c = colour.trim().toLowerCase();
  if (c === 'transparent') return [0, 0, 0, 0];
  if (c === 'black') return [0, 0, 0, 1];
  if (c === 'white') return [255, 255, 255, 1];
  const hex = /^#([0-9a-f]{3,8})$/.exec(c);
  if (hex) {
    let h = hex[1]!;
    if (h.length === 3 || h.length === 4) h = [...h].map((x) => x + x).join('');
    if (h.length !== 6 && h.length !== 8) return null;
    const n = (i: number) => parseInt(h.slice(i, i + 2), 16);
    return [n(0), n(2), n(4), h.length === 8 ? n(6) / 255 : 1];
  }
  const fn = /^(rgba?|hsla?)\(([^()]*)\)$/.exec(c);
  if (!fn) return null;
  const parts = fn[2]!.split(/[\s,/]+/).filter(Boolean);
  if (parts.length < 3) return null;
  const num = (p: string, scale: number) => (p.endsWith('%') ? (parseFloat(p) / 100) * scale : parseFloat(p));
  const alpha = parts.length > 3 ? num(parts[3]!, 1) : 1;
  if (fn[1]!.startsWith('rgb')) return [num(parts[0]!, 255), num(parts[1]!, 255), num(parts[2]!, 255), alpha];
  // hsl: hue in degrees, saturation and lightness in percent
  const hue = parseFloat(parts[0]!);
  const s = parseFloat(parts[1]!) / 100;
  const l = parseFloat(parts[2]!) / 100;
  const k = (n: number) => (n + hue / 30) % 12;
  const f = (n: number) => l - s * Math.min(l, 1 - l) * Math.max(-1, Math.min(k(n) - 3, 9 - k(n), 1));
  return [f(0) * 255, f(8) * 255, f(4) * 255, alpha];
}

/**
 * A colour's alpha (0..1): a plain colour's own, or for a `color-mix()` the weighted alphas of its two parts (a missing
 * percentage is what the other leaves, or half). Null when it cannot be read (an unresolved `var()`).
 */
function alphaOf(colour: string): number | null {
  const ch = channels(colour);
  if (ch) return ch[3];
  const mix = /^color-mix\(\s*in\s+[\w-]+\s*,\s*(.*)\)$/i.exec(colour.trim());
  if (!mix) return null;
  const parts = topLevel(mix[1]!).map((part) => {
    const m = /^(.*?)\s+(\d+(?:\.\d+)?)%$/.exec(part.trim());
    return m ? { c: m[1]!.trim(), pct: parseFloat(m[2]!) / 100 } : { c: part.trim(), pct: null };
  });
  if (parts.length !== 2) return null;
  const [a, b] = parts as [{ c: string; pct: number | null }, { c: string; pct: number | null }];
  const pa = a.pct ?? (b.pct !== null ? 1 - b.pct : 0.5);
  const pb = b.pct ?? 1 - pa;
  const aa = alphaOf(a.c);
  const ab = alphaOf(b.c);
  if (aa === null || ab === null || pa + pb <= 0) return null;
  return (pa * aa + pb * ab) / (pa + pb);
}

/** The alpha at or under which a 2 px line draws as a hairline: about 30 % (`#ffffff4d` is 30.2 %). */
const FAINT_ALPHA = 0.31;
/** A colour that shows at about 30 % or less (but is drawn). */
function faint(colour: string | null): boolean {
  if (!colour) return false;
  const a = alphaOf(colour);
  return a !== null && a > 0 && a <= FAINT_ALPHA;
}

/** True when a colour is see-through but still drawn: an alpha between 0 and 1, or `transparent` in a `color-mix()`. */
function translucent(colour: string): boolean {
  if (/^color-mix\(/i.test(colour)) return /\btransparent\b/i.test(colour);
  const ch = channels(colour);
  return !!ch && ch[3] > 0 && ch[3] < 1;
}

/** Ink-dark: every channel at most 56 (the inks `#1d1405` and `#1b1330`, black, the near-black scrims). */
function inkDark(colour: string): boolean {
  const ch = channels(colour);
  if (ch) return ch[0] <= 56 && ch[1] <= 56 && ch[2] <= 56;
  // a mix with transparent is as dark as what it mixes
  const mix = /^color-mix\(\s*in\s+[\w-]+\s*,\s*(.*)\)$/i.exec(colour);
  if (mix) return topLevel(mix[1]!).every((part) => {
    const p = part.replace(/\s+\d+(\.\d+)?%$/, '').trim();
    return /^transparent$/i.test(p) || inkDark(p);
  });
  return /var\(\s*--(ui-ink|ui-rim|hud-ink)\b/.test(colour);
}

const COLOUR = /(rgba?\([^()]*\)|hsla?\([^()]*\)|color-mix\((?:[^()]|\([^()]*\))*\)|#[0-9a-f]{3,8}\b|\b(?:transparent|black|white)\b|var\((?:[^()]|\([^()]*\))*\))/i;
/** The colour of one border or shadow value: the `rgb()`, `hsl()`, `color-mix()`, hex, keyword or unresolved `var()` part. */
function colourOf(value: string): string | null {
  const m = COLOUR.exec(value);
  return m ? m[1]! : null;
}

/** A length in px (`0`, `1px`, `.5px`, `thin`), or null when the token is not one. */
function px(token: string): number | null {
  if (token === 'thin') return 1;
  if (token === '0') return 0;
  const m = /^(\d*\.?\d+)px$/.exec(token);
  return m ? parseFloat(m[1]!) : null;
}
/**
 * A hairline's width: drawn but under 2 px (0.5, 1 or 1.5 px), or exactly 2 px in a colour that shows at about 30 % or
 * less (`colour` is the line's colour, when known).
 */
const isThin = (n: number | null, colour: string | null = null): boolean => n !== null && n > 0 && (n < 2 || (n === 2 && faint(colour)));

/** A border or outline value whose width is a hairline's (judged with its own colour), and not dashed or dotted. */
function thinLine(value: string): boolean {
  if (DASHED.test(value)) return false;
  const colour = colourOf(value);
  const rest = value.replace(COLOUR, ' ');
  return rest.split(/\s+/).some((t) => isThin(px(t), colour));
}

/** A box-shadow part that is a ring: no offset, no blur, and a hairline's spread (`0 0 0 1.5px`, inset or not). */
function thinRing(part: string): boolean {
  const colour = colourOf(part);
  const lengths = part.replace(COLOUR, ' ').replace(/\binset\b/, ' ').trim().split(/\s+/).map(px);
  if (lengths.length !== 4 || lengths.some((n) => n === null)) return false;
  return lengths[0] === 0 && lengths[1] === 0 && lengths[2] === 0 && isThin(lengths[3]!, colour);
}

/** A light or tinted colour that shows through: some resolution of it is translucent and not ink-dark. */
function lightHairline(value: string, defs: Defs): string | null {
  for (const v of expand(value, defs)) {
    const c = colourOf(v);
    if (c && !/^var\(/i.test(c) && translucent(c) && !inkDark(c)) return v;
  }
  return null;
}

const SIDES = '(?:-(?:top|right|bottom|left|block|inline|block-start|block-end|inline-start|inline-end))?';
const BORDER_LINE = new RegExp(`^border${SIDES}$`);
const BORDER_WIDTH = new RegExp(`^border${SIDES}-width$`);
const BORDER_COLOUR = new RegExp(`^border${SIDES}-color$`);

/**
 * Whether a rule gives a border (or the outline) a hairline's width, in the shorthand or on its own, for a line drawn in
 * `colour` (the `border-color` or `outline-color` that restyles it, resolved).
 */
function thinWidth(body: string, kind: 'border' | 'outline', defs: Defs, colour: string | null): boolean {
  return decls(body).some((d) => {
    const line = kind === 'border' ? BORDER_LINE.test(d.prop) : d.prop === 'outline';
    const width = kind === 'border' ? BORDER_WIDTH.test(d.prop) : d.prop === 'outline-width';
    if (!line && !width) return false;
    return expand(d.value, defs).some((v) => !(line && DASHED.test(v)) && v.replace(COLOUR, ' ').split(/\s+/).some((t) => isThin(px(t), colour)));
  });
}

/** The class a compound selector is built on: `.hud-tempo-opt` for `.hud-tempo-opt.is-now:hover`. */
function baseClass(sel: string): string | null {
  const last = sel.trim().split(/\s+|>|\+|~/).filter(Boolean).pop() ?? '';
  const m = /^\.([\w-]+)/.exec(last.replace(/::?[\w-]+(\([^)]*\))?/g, ''));
  return m ? m[1]! : null;
}

/**
 * A rule list looked up by class: `base` holds the rules each class is the base of (`baseClass`), `plain` the rules
 * whose selector (one of its top-level parts) ends in that class alone (`.hud-card`). Built once per list, so judging
 * every rule against every sheet's rules stays linear.
 */
interface ByClass {
  base: Map<string, Rule[]>;
  plain: Map<string, Rule[]>;
}
const byClassCache = new WeakMap<readonly Rule[], ByClass>();
function byClass(list: readonly Rule[]): ByClass {
  let ix = byClassCache.get(list);
  if (ix) return ix;
  ix = { base: new Map(), plain: new Map() };
  const add = (m: Map<string, Rule[]>, k: string, r: Rule) => {
    const l = m.get(k);
    if (l) {
      if (l[l.length - 1] !== r) l.push(r);
    } else m.set(k, [r]);
  };
  for (const r of list) {
    const b = baseClass(r.sel);
    if (b) add(ix.base, b, r);
    for (const c of lastCompounds(r.sel)) if (/^\.[\w-]+$/.test(c)) add(ix.plain, c.slice(1), r);
  }
  byClassCache.set(list, ix);
  return ix;
}

/**
 * Thin frames in a translucent colour that is not ink-dark: a border, outline or ring under 2 px, or of exactly 2 px in
 * a colour at about 30 % alpha or less.
 * `siblings` are the other rules of every sheet: a `border-color` in a state rule is judged against the width its
 * base rule sets, wherever that rule is.
 */
function thinTranslucent(rule: Rule, defs: Defs = DEFS, siblings: readonly Rule[] = []): string[] {
  const bad: string[] = [];
  const all = decls(rule.body);
  for (const d of all) {
    if (d.prop === 'box-shadow') {
      for (const p of topLevel(d.value)) {
        for (const v of expand(p, defs)) {
          if (!thinRing(v)) continue;
          const hit = lightHairline(v, defs);
          if (hit) {
            bad.push(`${d.prop}: ${p}`);
            break;
          }
        }
      }
      continue;
    }
    if (BORDER_LINE.test(d.prop) || d.prop === 'outline') {
      if (expand(d.value, defs).some((v) => thinLine(v) && lightHairline(v, defs))) bad.push(`${d.prop}: ${d.value}`);
      continue;
    }
    const kind = BORDER_COLOUR.test(d.prop) ? 'border' : d.prop === 'outline-color' ? 'outline' : null;
    const hit = kind ? lightHairline(d.value, defs) : null;
    if (!kind || !hit) continue;
    const colour = colourOf(hit);
    if (all.some((o) => DASHED.test(o.value) && (kind === 'border' ? /^border/.test(o.prop) : /^outline/.test(o.prop)))) continue;
    // the width beside it, or (when this rule sets none) the width of the base rule it restyles
    const setsWidth = all.some((o) => (kind === 'border' ? BORDER_LINE.test(o.prop) || BORDER_WIDTH.test(o.prop) : o.prop === 'outline' || o.prop === 'outline-width'));
    const base = baseClass(rule.sel);
    const thin = setsWidth
      ? thinWidth(rule.body, kind, defs, colour)
      : !!base && (byClass(siblings).base.get(base) ?? []).some((s) => s !== rule && thinWidth(s.body, kind, defs, colour));
    if (thin) bad.push(`${d.prop}: ${d.value}`);
  }
  return bad;
}

/**
 * Light inner lines that stay, with the reason. Each entry is `file selector`.
 * - An empty pip's socket: a faint light ring inside a pip that fills (council and escalation pips in the HUD); it
 *   shows a slot waiting to light up, not a frame round a panel.
 * - A metal bezel's bevel: the light catching the inner edge of the gold medallion ring round an Age Power reward, as
 *   on the card frame's metal; it is part of the material, inside the gold, not an outline.
 * - A disc's bevel: the bone light inside the ink rim of a keyword badge, the class badge's twin; it is the shine on
 *   the charcoal disc's edge, inside the 2 px ink border, not a frame.
 */
const THIN_ALLOWED = new Set([
  'src/ui/hud/paths.css .council-pip',
  'src/ui/hud/hud.css .hud-esc-pip',
  'src/ui/screens/shared/shared.css .road-rw__medal',
  'src/ui/components/keywordChip.css .ui-kw-badge',
]);

const GRADIENT = /\b(?:repeating-)?(?:linear|radial|conic)-gradient\(/i;

/** A border colour that lets what is under it show: `transparent` or an alpha under 1 (resolved), or null when none is set. */
function seeThroughBorder(body: string, defs: Defs): boolean | null {
  let set: boolean | null = null;
  for (const d of decls(body)) {
    if (!BORDER_LINE.test(d.prop) && !BORDER_COLOUR.test(d.prop)) continue;
    for (const v of expand(d.value.replace(/!important/, ''), defs)) {
      if (BORDER_LINE.test(d.prop) && /^(none|0(px)?)$/.test(v.trim())) continue;
      const c = colourOf(v);
      if (!c) continue;
      const a = alphaOf(c);
      if (a !== null && a < 1) return true;
      set = false;
    }
  }
  return set;
}

/** A value with what its brackets hold blanked, so a word inside `url()` or a gradient's arguments is not read. */
function outsideBrackets(value: string): string {
  let depth = 0;
  let out = '';
  for (const ch of value) {
    if (ch === '(') depth += 1;
    out += depth > 0 ? ' ' : ch;
    if (ch === ')') depth -= 1;
  }
  return out;
}

const CLIP_BOX = /\b(?:border-box|padding-box|content-box|border-area|text)\b/g;
/**
 * The clip a layer of the `background` shorthand names itself: with one box keyword that one (it is origin and clip),
 * with two the second; null when it names none.
 */
function ownClip(layer: string): string | null {
  const boxes = outsideBrackets(layer).match(CLIP_BOX);
  return boxes ? boxes[boxes.length - 1]! : null;
}

const BG_CLIP = /^(?:-webkit-)?background-clip$/;
/** Background layers and the clip list they take: layer i is clipped to `clips[i % clips.length]`. */
interface Paint {
  layers: string[];
  clips: string[];
}

/**
 * What a run of declarations paints, read in cascade order: the `background` shorthand sets the layers and resets the
 * clip to each layer's own box keyword (border-box where it names none); a later `background-image` keeps the clip
 * list; a later `background-clip` (or `-webkit-background-clip`) replaces it. One result per resolution of the custom
 * properties.
 */
function paints(ds: readonly { prop: string; value: string }[], defs: Defs): Paint[] {
  let out: Paint[] = [{ layers: [], clips: ['border-box'] }];
  for (const d of ds) {
    const value = d.value.replace(/!important/, '').trim();
    if (d.prop === 'background') {
      out = expand(value, defs).map((v) => {
        const layers = topLevel(v);
        return { layers, clips: layers.map((l) => ownClip(l) ?? 'border-box') };
      });
    } else if (d.prop === 'background-image') {
      out = out.flatMap((p) => expand(value, defs).map((v) => ({ layers: topLevel(v), clips: p.clips })));
    } else if (BG_CLIP.test(d.prop)) {
      out = out.flatMap((p) => expand(value, defs).map((v) => ({ layers: p.layers, clips: topLevel(v) })));
    }
    out = out.slice(0, 24);
  }
  return out;
}

/**
 * Whether a paint draws a gradient as a frame: a gradient layer clipped to the border box under a drawn layer clipped
 * to the padding or content box (layers paint top first), or a gradient clipped to the border's own area.
 */
function paintsRim(p: Paint): boolean {
  const clip = (i: number): string => p.clips[i % p.clips.length]!.trim();
  return p.layers.some((l, i) => {
    if (!GRADIENT.test(l)) return false;
    if (clip(i) === 'border-area') return true;
    return clip(i) === 'border-box' && p.layers.slice(0, i).some((above, j) => above !== 'none' && (clip(j) === 'padding-box' || clip(j) === 'content-box'));
  });
}

/** The last compound of each selector in a list, its pseudo-classes kept: `.hud-card:hover` for `.ui-root .hud-card:hover`. */
const lastCompounds = (sel: string): string[] => topLevel(sel).map((s) => s.trim().split(/\s+|>|\+|~/).filter(Boolean).pop() ?? '');

/**
 * The gradient rim (R5 review R4): a gradient background layer that shows under a see-through border while a layer
 * above it is clipped inside the border, so the gradient draws as the frame (the rainbow foil rim item 59 removed).
 * Each layer's clip is worked out as the browser does (its own box keyword in the shorthand, or the matching entry of
 * a `background-clip` list, or border-box), with `background-clip: border-area` as the same rim. A state rule is read
 * over its base rule (`.hud-card.foil-holo` over `.hud-card`): the paint and the border may sit in either, and the
 * state rule is reported when it sets a background, a clip or a border.
 */
function gradientRim(rule: Rule, defs: Defs = DEFS, siblings: readonly Rule[] = []): string[] {
  const own = decls(rule.body);
  const set = own.filter((d) => d.prop === 'background' || d.prop === 'background-image' || BG_CLIP.test(d.prop) || BORDER_LINE.test(d.prop) || BORDER_COLOUR.test(d.prop));
  if (!set.length) return [];
  const base = baseClass(rule.sel);
  // the plain base rule paints the same element; a pseudo-element is an element of its own
  const onElement = !lastCompounds(rule.sel).some((c) => /::|:(?:before|after)\b/.test(c));
  const under = base && onElement ? (byClass(siblings).plain.get(base) ?? []).filter((o) => o !== rule) : [];
  if (!paints([...under.flatMap((o) => decls(o.body)), ...own], defs).some(paintsRim)) return [];
  const border = seeThroughBorder(rule.body, defs);
  const see = border ?? (!!base && (byClass(siblings).base.get(base) ?? []).some((o) => o !== rule && seeThroughBorder(o.body, defs) === true));
  return see ? [set.map((d) => `${d.prop}: ${d.value}`).join('; ')] : [];
}

/** Whether a `:focus` or `:focus-visible` rule draws a ring: a box-shadow, an outline that is not none, a border colour, or a ring's custom property, each on its own. */
function drawsFocus(body: string): boolean {
  return decls(body).some((d) => {
    const v = d.value.replace(/!important/, '').trim();
    if (d.prop === 'box-shadow') return v !== 'none';
    if (d.prop === 'outline') return !/^(none|0(px)?)(\s|$)/.test(v) && !/\bnone\b/.test(v);
    if (d.prop === 'outline-style') return v !== 'none';
    if (d.prop === 'outline-color') return true;
    if (BORDER_COLOUR.test(d.prop)) return !/^(transparent|inherit|initial|unset|currentcolor)$/i.test(v);
    if (BORDER_LINE.test(d.prop)) return !/^(none|0(px)?)$/.test(v);
    if (d.prop.startsWith('--') && /focus|ring/.test(d.prop)) return !/^(none|0 0 0 0 transparent|transparent)$/.test(v);
    return false;
  });
}

describe('one drawn edge (item 59)', () => {
  it('finds the stylesheets', () => {
    expect(sheets.length).toBeGreaterThan(30);
  });

  it('reports the line a rule starts on', () => {
    const r = rules('.a {\n  color: red;\n}\n\n/* note */\n.b,\n.c {\n  color: blue;\n}\n');
    expect(r.map((x) => [x.sel.replace(/\s+/g, ' '), x.line])).toEqual([
      ['.a', 1],
      ['.b, .c', 6],
    ]);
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

  it('reads an alpha', () => {
    expect(alphaOf('rgba(255, 255, 255, 0.18)')).toBeCloseTo(0.18);
    expect(alphaOf('#ffffff4d')).toBeCloseTo(0.302, 3);
    expect(alphaOf('color-mix(in srgb, white 25%, transparent)')).toBeCloseTo(0.25);
    expect(alphaOf('color-mix(in srgb, rgba(255, 255, 255, 0.5) 50%, transparent)')).toBeCloseTo(0.25);
    expect(alphaOf('color-mix(in srgb, white, transparent 70%)')).toBeCloseTo(0.3);
    expect(alphaOf('color-mix(in srgb, #1d1405 55%, #2c3443)')).toBe(1);
    expect(alphaOf('var(--x)')).toBeNull();
    expect(faint('rgba(255, 255, 255, 0.31)')).toBe(true);
    expect(faint('rgba(255, 255, 255, 0.35)')).toBe(false);
    expect(faint('transparent')).toBe(false);
  });

  it('reads a colour', () => {
    expect(translucent('#ffffff8f')).toBe(true);
    expect(translucent('#fff8')).toBe(true);
    expect(translucent('#ffff')).toBe(false);
    expect(translucent('#ffffffff')).toBe(false);
    expect(translucent('#1d1405')).toBe(false);
    expect(translucent('rgb(255 255 255 / 30%)')).toBe(true);
    expect(translucent('hsla(40, 50%, 90%, 0.3)')).toBe(true);
    expect(translucent('transparent')).toBe(false);
    expect(inkDark('#1d140580')).toBe(true);
    expect(inkDark('hsl(260 40% 10% / 0.5)')).toBe(true);
    expect(inkDark('color-mix(in srgb, #1b1330 60%, transparent)')).toBe(true);
    expect(inkDark('color-mix(in srgb, #f2c14e 60%, transparent)')).toBe(false);
  });

  it('resolves a custom property', () => {
    const defs = customProps([':root { --a: rgba(255, 255, 255, 0.3); --b: var(--a); --w: 1px; } .on { --a: #000; }']);
    expect(expand('0 0 0 1px var(--b)', defs).sort()).toEqual(['0 0 0 1px #000', '0 0 0 1px rgba(255, 255, 255, 0.3)']);
    expect(expand('var(--none, #fff)', defs)).toEqual(['#fff']);
    expect(expand('var(--none)', defs)).toEqual(['var(--none)']);
    expect(expand('var(--w) solid var(--none)', defs)).toEqual(['1px solid var(--none)']);
  });

  it('knows a thin translucent frame', () => {
    const defs = customProps([':root { --ring: rgba(255, 248, 232, 0.3); --ink-ring: rgba(0, 0, 0, 0.5); --thin: 1.5px; }']);
    const r = (body: string, siblings: string[] = []) => {
      const rule = { sel: '.x.is-on', body, line: 1 };
      return thinTranslucent(rule, defs, [rule, ...siblings.map((b) => ({ sel: '.x', body: b, line: 1 }))]);
    };
    expect(r('border: 1px solid rgba(195, 188, 174, 0.35)')).toHaveLength(1);
    expect(r('border: 1.5px solid rgba(244, 236, 216, 0.28)')).toHaveLength(1);
    expect(r('border-top: .5px solid rgba(255, 255, 255, 0.3)')).toHaveLength(1);
    expect(r('outline: thin solid rgba(255, 255, 255, 0.3)')).toHaveLength(1);
    expect(r('border: 1px solid #ffffff8f')).toHaveLength(1);
    expect(r('box-shadow: inset 0 0 0 1px rgba(170, 178, 194, 0.55)')).toHaveLength(1);
    expect(r('box-shadow: 0 0 0 0.5px rgba(255, 255, 255, 0.4)')).toHaveLength(1);
    expect(r('box-shadow: 0 0 0 1.5px rgba(255, 212, 102, 0.55)')).toHaveLength(1);
    expect(r('box-shadow: 0 2px 4px #000, 0 0 0 1px rgba(95, 208, 138, 0.7)')).toHaveLength(1);
    expect(r('border: 1px solid color-mix(in srgb, var(--ui-gold) 40%, transparent)')).toHaveLength(1);
    expect(r('box-shadow: inset 0 0 0 1px var(--ring)')).toHaveLength(1);
    expect(r('box-shadow: 0 0 0 var(--thin) rgba(255, 255, 255, 0.3)')).toHaveLength(1);
    expect(r('border: 1px solid; border-color: rgba(255, 255, 255, 0.3)')).toHaveLength(1);
    expect(r('border-width: 1.5px; border-style: solid; border-top-color: rgb(255 255 255 / 0.3)')).toHaveLength(1);
    expect(r('border-color: rgba(255, 255, 255, 0.3)', ['border: 1px solid #000'])).toHaveLength(1);
    expect(r('outline-color: rgba(255, 255, 255, 0.3)', ['outline: 1px solid #000'])).toHaveLength(1);
    // exactly 2 px at about 30 % or less draws as the same hairline
    expect(r('border: 2px solid rgba(255, 255, 255, 0.18)')).toHaveLength(1);
    expect(r('border-top: 2px solid rgb(255 255 255 / 0.08)')).toHaveLength(1);
    expect(r('border: 2px solid #ffffff4d')).toHaveLength(1);
    expect(r('box-shadow: inset 0 0 0 2px rgba(255, 255, 255, 0.06)')).toHaveLength(1);
    expect(r('box-shadow: 0 0 0 2px rgba(63, 194, 122, 0.3)')).toHaveLength(1);
    expect(r('border: 2px solid color-mix(in srgb, white 25%, transparent)')).toHaveLength(1);
    expect(r('border: 2px solid color-mix(in srgb, var(--ring) 80%, transparent)')).toHaveLength(1);
    expect(r('border-width: 2px; border-color: rgba(255, 255, 255, 0.3)')).toHaveLength(1);
    expect(r('border-color: rgba(255, 255, 255, 0.3)', ['border: 2px solid #000'])).toHaveLength(1);
    expect(r('outline-color: rgb(255 255 255 / 20%)', ['outline: 2px solid #000'])).toHaveLength(1);
    // not a thin light frame
    expect(r('border: 1px solid rgba(0, 0, 0, 0.6)')).toEqual([]);
    expect(r('border: 1px solid #1d140580')).toEqual([]);
    expect(r('box-shadow: 0 0 0 1px rgba(8, 10, 14, 0.9)')).toEqual([]);
    expect(r('box-shadow: inset 0 0 0 1px var(--ink-ring)')).toEqual([]);
    expect(r('border: 2px solid rgba(242, 193, 78, 0.35)')).toEqual([]);
    expect(r('box-shadow: inset 0 0 0 2px rgba(255, 229, 138, 0.55)')).toEqual([]);
    expect(r('border: 2px solid color-mix(in srgb, white 40%, transparent)')).toEqual([]);
    expect(r('border: 3px solid rgba(255, 255, 255, 0.12)')).toEqual([]);
    expect(r('border-top: 2px solid rgba(0, 0, 0, 0.2)')).toEqual([]);
    expect(r('box-shadow: inset 0 3px 0 rgba(255, 255, 255, 0.08)')).toEqual([]);
    expect(r('border: var(--ui-rim-w) solid var(--ui-rim)')).toEqual([]);
    expect(r('border: 1px solid transparent')).toEqual([]);
    expect(r('box-shadow: 0 2px 0 1px rgba(255, 255, 255, 0.3)')).toEqual([]);
    expect(r('box-shadow: 0 0 2px 1px rgba(255, 255, 255, 0.3)')).toEqual([]);
    expect(r('border: 1px dashed rgba(255, 255, 255, 0.3)')).toEqual([]);
    expect(r('border-width: 2px; border-color: rgba(255, 255, 255, 0.4)')).toEqual([]);
    expect(r('border-color: rgba(255, 255, 255, 0.4)', ['border: 2px solid #000'])).toEqual([]);
    expect(r('border-color: rgba(255, 255, 255, 0.3)', ['border: 1px dashed #000; border-style: dashed'])).toEqual([]);
  });

  it('no thin translucent frame (a frame is the ink rim; a state rim is opaque)', () => {
    const bad: string[] = [];
    const used = new Set<string>();
    for (const [f, all] of RULES) {
      for (const r of all) {
        const found = thinTranslucent(r, DEFS, ALL_RULES);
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

  it('reads a state rule over its base rule in another sheet', () => {
    const base = rules('.chip { border: 1px solid #0f131b; }');
    const state = rules('.chip.is-on { border-color: rgba(255, 255, 255, 0.4); }');
    // its own sheet says nothing of the width; with every sheet's rules it restyles a 1 px border
    expect(thinTranslucent(state[0]!, DEFS, state)).toEqual([]);
    expect(thinTranslucent(state[0]!, DEFS, [...base, ...state])).toEqual(['border-color: rgba(255, 255, 255, 0.4)']);
    // and a gradient rim whose see-through border is set in another sheet
    const tile = rules('.tile { border: 2px solid transparent; }');
    const foil = rules('.tile.is-foil { background: linear-gradient(#222, #222) padding-box, conic-gradient(red, blue) border-box; }');
    expect(gradientRim(foil[0]!, DEFS, foil)).toEqual([]);
    expect(gradientRim(foil[0]!, DEFS, [...tile, ...foil])).toHaveLength(1);
    // the gate runs over every sheet's rules at once
    expect(ALL_RULES.length).toBe([...RULES.values()].reduce((n, r) => n + r.length, 0));
  });

  it('reads each background layer\'s clip', () => {
    const clips = (body: string) => paints(decls(body), new Map()).map((p) => p.layers.map((_, i) => p.clips[i % p.clips.length]));
    expect(clips('background: linear-gradient(#000, #111) padding-box, conic-gradient(red, blue)')).toEqual([['padding-box', 'border-box']]);
    expect(clips('background: url(a-padding-box.png) border-box content-box, #000')).toEqual([['content-box', 'border-box']]);
    expect(clips('background: linear-gradient(#000, #111), conic-gradient(red, blue); background-clip: padding-box, border-box')).toEqual([['padding-box', 'border-box']]);
    expect(clips('background-clip: padding-box; background: linear-gradient(#000, #111), conic-gradient(red, blue)')).toEqual([['border-box', 'border-box']]);
    expect(clips('background: linear-gradient(#000, #111) padding-box, red; background-image: none, none, conic-gradient(red, blue)')).toEqual([['padding-box', 'border-box', 'padding-box']]);
    expect(clips('-webkit-background-clip: padding-box, border-box; background-image: linear-gradient(#000, #111), conic-gradient(red, blue)')).toEqual([['padding-box', 'border-box']]);
  });

  it('knows a gradient rim under a see-through border', () => {
    const defs = customProps([':root { --holo: conic-gradient(#ff7ad9, #7af0ff, #b3ff7a, #ffe07a, #ff7ad9); --none: transparent; }']);
    const r = (body: string, siblings: string[] = [], sel = '.hud-card.foil-holo') => {
      const rule = { sel, body, line: 1 };
      return gradientRim(rule, defs, [rule, ...siblings.map((b) => ({ sel: '.hud-card', body: b, line: 1 }))]);
    };
    const holo = 'conic-gradient(#ff7ad9, #7af0ff, #b3ff7a, #ffe07a, #ff7ad9)';
    const fill = 'linear-gradient(180deg, #3a4558, #1d2330)';
    // the foil-holo body item 59 removed from hud.css
    expect(r(`border-color: transparent; background: ${fill} padding-box, ${holo} border-box`)).toHaveLength(1);
    // (a) the gradient layer names no box, so it is clipped to the border box by default
    expect(r(`border-color: transparent; background: ${fill} padding-box, ${holo}`)).toHaveLength(1);
    // (b) the shorthand with a clip list after it, in either spelling
    expect(r(`border-color: transparent; background: linear-gradient(#1d2330, #1d2330), ${holo}; background-clip: padding-box, border-box`)).toHaveLength(1);
    expect(r(`border-color: transparent; background: linear-gradient(#1d2330, #1d2330), ${holo}; -webkit-background-clip: padding-box, border-box`)).toHaveLength(1);
    // two box keywords: the second is the clip
    expect(r(`border-color: transparent; background: ${fill} border-box padding-box, ${holo} padding-box border-box`)).toHaveLength(1);
    // a fill clipped to the content box, a clip list that repeats, the border's own area
    expect(r(`border: 2px solid transparent; background: linear-gradient(#222, #222) content-box, var(--holo)`)).toHaveLength(1);
    expect(r(`border: 2px solid transparent; background-image: linear-gradient(#222, #222), var(--holo), linear-gradient(#333, #333); background-clip: padding-box, border-box`)).toHaveLength(1);
    expect(r(`border: 2px solid transparent; background: ${holo}; background-clip: border-area`)).toHaveLength(1);
    expect(r(`border: 2px solid transparent; background: ${holo} padding-box border-area`)).toHaveLength(1);
    expect(r('border: 2px solid transparent; background: #1d2330 padding-box, var(--holo) border-box')).toHaveLength(1);
    expect(r('border-color: var(--none); background: linear-gradient(#000, #111) padding-box, linear-gradient(90deg, red, blue) border-box')).toHaveLength(1);
    expect(r('border-color: rgba(0, 0, 0, 0); background: #222 padding-box, repeating-linear-gradient(45deg, gold, red 4px) border-box')).toHaveLength(1);
    expect(r('background-image: linear-gradient(#222, #222), conic-gradient(red, blue); background-clip: padding-box, border-box; border-color: transparent')).toHaveLength(1);
    // the border, the clip or the paint set in the base rule it restyles
    expect(r('background: #1d2330 padding-box, var(--holo) border-box', ['border: 2px solid transparent'])).toHaveLength(1);
    expect(r(`background: ${fill} padding-box, ${holo}`, ['border: 2px solid transparent'])).toHaveLength(1);
    expect(r(`background-image: ${fill}, ${holo}`, ['border: 2px solid transparent; background-clip: padding-box, border-box'])).toHaveLength(1);
    expect(r('border-color: transparent', [`border: 2px solid #0f131b; background: ${fill} padding-box, ${holo}`])).toHaveLength(1);
    // near misses: the gradient layer is clipped inside the border itself
    expect(r(`border-color: transparent; background: ${fill} padding-box, ${holo} padding-box`)).toEqual([]);
    expect(r(`border-color: transparent; background: ${fill} padding-box, ${holo} border-box padding-box`)).toEqual([]);
    expect(r(`border-color: transparent; background: ${fill}, ${holo}; background-clip: padding-box`)).toEqual([]);
    // a clip list before the shorthand is reset by it, so both layers reach the border box and the fill covers the rim
    expect(r(`border-color: transparent; background-clip: padding-box, border-box; background: ${fill}, ${holo}`)).toEqual([]);
    // nothing drawn above the gradient
    expect(r(`border-color: transparent; background-image: none, ${holo}; background-clip: padding-box, border-box`)).toEqual([]);
    // not a gradient rim: an opaque border covers it, no padding-box fill above it, or no gradient
    expect(r(`border-color: #0f131b; background: ${fill} padding-box, ${holo}`)).toEqual([]);
    expect(r(`border: 2px solid #0f131b; background: ${holo}; background-clip: border-area`)).toEqual([]);
    expect(r('border-color: #0f131b; background: #1d2330 padding-box, var(--holo) border-box')).toEqual([]);
    expect(r('background: #1d2330 padding-box, var(--holo) border-box', ['border: 2px solid #0f131b'])).toEqual([]);
    expect(r('border-color: transparent; background: var(--holo) border-box')).toEqual([]);
    expect(r(`border-color: transparent; background: ${holo}`)).toEqual([]);
    expect(r('border-color: transparent; background: var(--hud-deny) border-box')).toEqual([]);
    expect(r('border-color: transparent; background: #1d2330 padding-box, #f00 border-box')).toEqual([]);
    expect(r('border-color: transparent; background: linear-gradient(180deg, #3a4558, #1d2330)')).toEqual([]);
    // a rule that sets no background, clip or border is judged in its base rule, not again here
    expect(r('color: red', [`border: 2px solid transparent; background: ${fill} padding-box, ${holo}`])).toEqual([]);
    // a pseudo-element paints an element of its own, not its host's background
    expect(r('border: 2px solid transparent', [`background: ${fill} padding-box, ${holo}`], '.hud-card.foil-holo::after')).toEqual([]);
  });

  it('no gradient border and no hue-cycling foil', () => {
    const bad: string[] = [];
    for (const [f, all] of RULES) {
      const text = css.get(f)!;
      for (const r of all) {
        if (/border-image\s*:\s*(?!none)[^;]*gradient/.test(r.body)) bad.push(`${rel(f)}:${r.line} ${r.sel}: border-image`);
        for (const d of gradientRim(r, DEFS, ALL_RULES)) bad.push(`${rel(f)}:${r.line} ${r.sel}: ${d}`);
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

  it('judges a focus rule by each thing that can draw a ring', () => {
    expect(drawsFocus('outline: none; box-shadow: 0 0 0 3px #fff')).toBe(true);
    expect(drawsFocus('outline: 3px solid gold; box-shadow: none')).toBe(true);
    expect(drawsFocus('outline-style: solid')).toBe(true);
    expect(drawsFocus('--ui-focus-frame: 0 0 0 9px var(--ui-ink)')).toBe(true);
    expect(drawsFocus('border-color: var(--ui-primary-light)')).toBe(true);
    expect(drawsFocus('border: 2px solid #fff')).toBe(true);
    expect(drawsFocus('outline: none; box-shadow: none')).toBe(false);
    expect(drawsFocus('outline: 0')).toBe(false);
    expect(drawsFocus('outline: none !important')).toBe(false);
    expect(drawsFocus('outline-offset: 3px; color: red')).toBe(false);
    expect(drawsFocus('border-color: transparent; --ui-focus-frame: none')).toBe(false);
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
