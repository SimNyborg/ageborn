/**
 * The control counter of item 61 (owner rule 2026-12-27: fewer buttons; build plan "How every package works").
 * It splits what a screen offers into three numbers:
 *
 * - `chrome`: visible, unblocked controls (`button`, `a[href]`, `[role=button|tab|switch|checkbox|radio|slider|
 *   menuitem|option]`, `input`, `select`, `textarea`, `summary`, `[data-hit]`) that are not content tiles. These are
 *   the buttons a player has to read and choose between; the item 61 targets cap them.
 * - `tiles`: the same controls when they carry `[data-tile]` or sit inside an element that does (a card, a slot, a
 *   capsule, a swatch, a shape, a skin, an album card, a match row, a General). They grow with the player's
 *   collection, so they are reported, not capped.
 * - `text`: visible text leaves outside controls (an element that owns a non-blank text node), for screens without
 *   controls such as VS.
 *
 * Visible means a box of at least 2 x 2 px inside the viewport, no `display: none`, `visibility: hidden`, opacity
 * under 0.05, `aria-hidden` or `inert` on the element or an ancestor. Unblocked means the element (or something it
 * contains, or contains it) is what the pointer hits at its centre or at 30 % or 70 % of its width, so a control under
 * a modal's scrim or behind another layer does not count. The same rules as the audit's `metricsInPage`
 * (`item61/scripts/lib.mjs`), so its numbers compare with the audit's `metrics.jsonl`.
 *
 * {@link countControls} runs in the page and is self-contained (Playwright serialises it), so the audit scripts can
 * import this file under Node's type stripping and pass the same function to `page.evaluate`.
 */
import type { Page } from '@playwright/test';

export interface ControlCount {
  chrome: number;
  tiles: number;
  text: number;
}

export interface ControlReport extends ControlCount {
  /** False when a root selector was given and nothing matches it (the counts are then 0). */
  found: boolean;
  /** One label per chrome control (aria-label, text or title, at most 40 characters), in document order. */
  chromeLabels: string[];
  /** One label per tile control. */
  tileLabels: string[];
}

export interface CountOptions {
  /** Count only inside the elements matching this selector (a component root); the whole page when absent. */
  root?: string | null;
}

/** Counts chrome controls, tile controls and text leaves (see the file comment). Runs in the page. */
export function countControls(opts?: CountOptions | null): ControlReport {
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const SELECTOR =
    'button, a[href], [role=button], [role=tab], [role=switch], [role=checkbox], [role=radio], [role=slider], [role=menuitem], [role=option], input, select, textarea, summary, [data-hit]';
  const rootSel = opts?.root ?? null;
  const roots: Element[] = rootSel ? Array.from(document.querySelectorAll(rootSel)) : [document.body];
  const empty: ControlReport = { chrome: 0, tiles: 0, text: 0, found: false, chromeLabels: [], tileLabels: [] };
  if (roots.length === 0) return empty;
  const shown = (e: Element): DOMRect | null => {
    const r = e.getBoundingClientRect();
    if (r.width < 2 || r.height < 2) return null;
    if (r.right <= 0 || r.bottom <= 0 || r.left >= vw || r.top >= vh) return null;
    for (let p: Element | null = e; p; p = p.parentElement) {
      const s = getComputedStyle(p);
      if (s.display === 'none' || s.visibility === 'hidden' || parseFloat(s.opacity) < 0.05) return null;
      if (p !== document.body && p.getAttribute('aria-hidden') === 'true') return null;
      if ((p as HTMLElement).inert) return null;
    }
    return r;
  };
  const unblocked = (e: Element, r: DOMRect): boolean => {
    for (const fx of [0.5, 0.3, 0.7]) {
      const x = Math.min(vw - 1, Math.max(0, r.left + r.width * fx));
      const y = Math.min(vh - 1, Math.max(0, r.top + r.height * 0.5));
      const hit = document.elementFromPoint(x, y);
      if (hit && (e.contains(hit) || hit.contains(e))) return true;
    }
    return false;
  };
  const label = (e: Element): string =>
    (e.getAttribute('aria-label') || (e as HTMLElement).innerText || e.getAttribute('title') || (e as HTMLInputElement).value || '')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, 40);
  const inRoots = (e: Element): boolean => roots.some((r) => r === e || r.contains(e));
  const seen = new Set<Element>();
  const out: ControlReport = { chrome: 0, tiles: 0, text: 0, found: true, chromeLabels: [], tileLabels: [] };
  for (const root of roots) {
    const candidates = root.matches(SELECTOR) ? [root, ...Array.from(root.querySelectorAll(SELECTOR))] : Array.from(root.querySelectorAll(SELECTOR));
    for (const e of candidates) {
      if (seen.has(e)) continue;
      seen.add(e);
      const r = shown(e);
      if (!r || !unblocked(e, r)) continue;
      if (e.closest('[data-tile]')) {
        out.tiles++;
        out.tileLabels.push(label(e));
      } else {
        out.chrome++;
        out.chromeLabels.push(label(e));
      }
    }
  }
  // text leaves: an element that owns a non-blank text node, visible and unblocked, outside every control
  const owners = new Set<Element>();
  for (const root of roots) {
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    for (let n = walker.nextNode(); n; n = walker.nextNode()) {
      const el = n.parentElement;
      if (!el || owners.has(el) || !(n.textContent ?? '').trim()) continue;
      owners.add(el);
      if (el.closest(SELECTOR) || !inRoots(el)) continue;
      const tag = el.localName;
      if (tag === 'script' || tag === 'style' || tag === 'noscript' || tag === 'title') continue;
      const r = shown(el);
      if (r && unblocked(el, r)) out.text++;
    }
  }
  return out;
}

/** {@link countControls} for a page (or one component root on it), for the Playwright specs. */
export async function controlsOf(page: Page, root?: string): Promise<ControlReport> {
  return page.evaluate(countControls, root ? { root } : null);
}
