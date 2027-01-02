/**
 * UI budget checks (docs/ui-plan.md 1.3; UI-0 and UI-1 acceptance in 6.2 and 6.3). Every screen is
 * measured in its **settled** state at the phone references 844 x 390, 844 x 340 (iOS Safari with
 * bars), 800 x 360 (common Android) and the desktop 1280 x 720:
 *
 * - small text: a visible text node under 11 px, or under 12 px outside a `[data-tag]`;
 * - small targets: a `button`, `[role=button]`, `a`, `input` or `[data-hit]` under 44 x 44 px
 *   (an allow-list with a reason per entry);
 * - primary count: more than one visible `[data-primary]`, or none where 2.4 names a primary;
 * - pulse count: more than one visible `[data-pulse]`, sampled every 250 ms;
 * - clipping: a `[data-clip-check]` (or one of {@link CLIP_SELECTORS}) whose content overflows it, or that
 *   is a whole pixel or more shorter than one line of its text (G1: WebKit squeezed the tab bar labels to
 *   14 px of 16 where Chromium squeezed the icons); and a part that sticks out of the box that should hold it
 *   ({@link CONTAINED}: a recap row cut by its panel, the selected tab scrolled out of its strip);
 * - page scroll: the UI root scrolls sideways;
 * - badges: more than 2 visible ready badges on Home.
 *
 * `strict` pages must pass: the component gallery (the shared Button, CardTile, tabs, chips) and the
 * UI-1 screens (Result, Card detail, Pause). The others report their violations as the backlog for
 * UI-2 to UI-4 (an annotation per page, and the JSON attachment), without failing, until their
 * phase flips them to strict. Mode select (item 61 P2: the Skirmish setup alone) also gets the UA-01 hit test of its 8 picker buttons.
 *
 * Runs on the dev pages (`?dev=1#components/...`, `?dev=1#screens/...`), which frame a `.ui-root`
 * at the exact viewport size.
 */
import { expect, test, type Page } from '@playwright/test';

const VIEWPORTS = ['844x390', '844x340', '800x360', '1280x720'] as const;

interface PageSpec {
  name: string;
  /** Hash after `?dev=1#`, with `{vp}` for the viewport. */
  hash: string;
  strict: boolean;
  /** 2.4 names a primary for this screen: exactly one must be visible. */
  primary: boolean;
  home?: boolean;
  /** Click this first (for example a tab) and let it settle. */
  prepare?: (page: Page) => Promise<void>;
  /** A longer test timeout (ms) for a heavy screen (the Album bakes a portrait per card). */
  timeout?: number;
}

const PAGES: PageSpec[] = [
  { name: 'components', hash: 'components/{vp}', strict: true, primary: true },
  { name: 'components-shell', hash: 'components/{vp}/shell', strict: false, primary: true },
  { name: 'result-win', hash: 'screens/result-win/mid/{vp}', strict: true, primary: true },
  { name: 'result-loss', hash: 'screens/result-loss/mid/{vp}', strict: true, primary: true },
  { name: 'result-noCapsule', hash: 'screens/result-noCapsule/mid/{vp}', strict: true, primary: true },
  // Item 55 audit 2, ui-6: a defeat with the longest tip, and a retreat; the recap may not cut a row or scroll.
  { name: 'result-heavyGap', hash: 'screens/result-heavyGap/mid/{vp}', strict: true, primary: true },
  { name: 'result-retreat', hash: 'screens/result-retreat/mid/{vp}', strict: true, primary: true },
  { name: 'card-pikeman', hash: 'screens/card-pikeman/mid/{vp}', strict: true, primary: true },
  { name: 'card-bonker', hash: 'screens/card-bonker/mid/{vp}', strict: true, primary: false },
  { name: 'pause-late', hash: 'screens/pause-late/mid/{vp}', strict: true, primary: true },
  // Home is the Battle hub (owner decision 2026-09-30, ui-plan 2.3); the War Path map is its sub-screen.
  { name: 'home', hash: 'screens/home/mid/{vp}', strict: true, primary: true, home: true },
  { name: 'home-new', hash: 'screens/home/new/{vp}', strict: true, primary: true, home: true },
  { name: 'home-maxed', hash: 'screens/home/maxed/{vp}', strict: true, primary: true, home: true },
  { name: 'home-first', hash: 'screens/home-first/mid/{vp}', strict: true, primary: true, home: true },
  { name: 'home-campaign', hash: 'screens/home-campaign/new/{vp}', strict: true, primary: true, home: true },
  { name: 'warPath', hash: 'screens/warPath/mid/{vp}', strict: true, primary: true },
  { name: 'warPath-new', hash: 'screens/warPath/new/{vp}', strict: true, primary: true },
  {
    name: 'level-preview',
    hash: 'screens/warPath/mid/{vp}',
    strict: true,
    primary: true,
    prepare: async (page) => {
      await page.click('[data-testid="level-plate"]');
    },
  },
  {
    name: 'level-locked',
    hash: 'screens/warPath/mid/{vp}',
    strict: true,
    primary: false,
    prepare: async (page) => {
      await page.click('[data-testid="wp-node-wp.bronze.l09"]');
    },
  },
  {
    // The Modes panel is the switcher's chooser (2026-10-01): a tap selects a mode, so it has no primary.
    name: 'modes',
    hash: 'screens/home/mid/{vp}',
    strict: true,
    primary: false,
    prepare: async (page) => {
      await page.click('[data-testid="home-modes"]');
    },
  },
  // The online-first Battle hub (spec 2026-10-01): every plate state, and the online mocks (dev only).
  { name: 'home-a1', hash: 'screens/home-a1/mid/{vp}', strict: true, primary: true, home: true },
  { name: 'home-a2', hash: 'screens/home-a2/mid/{vp}', strict: true, primary: true, home: true },
  { name: 'home-last', hash: 'screens/home-last/mid/{vp}', strict: true, primary: true, home: true },
  { name: 'home-quick', hash: 'screens/home-quick/mid/{vp}', strict: true, primary: true, home: true },
  { name: 'home-daily', hash: 'screens/home-daily/mid/{vp}', strict: true, primary: true, home: true },
  { name: 'home-skirmish', hash: 'screens/home-skirmish/mid/{vp}', strict: true, primary: true, home: true },
  { name: 'home-online', hash: 'screens/home-online/mid/{vp}', strict: true, primary: true, home: true },
  { name: 'home-online-search', hash: 'screens/home-online-search/mid/{vp}', strict: true, primary: false, home: true },
  { name: 'home-online-wait', hash: 'screens/home-online-wait/mid/{vp}', strict: true, primary: false, home: true },
  { name: 'home-online-noconn', hash: 'screens/home-online-noconn/mid/{vp}', strict: true, primary: false, home: true },
  { name: 'home-friend', hash: 'screens/home-friend/mid/{vp}', strict: true, primary: true, home: true },
  { name: 'room', hash: 'screens/home-room/mid/{vp}', strict: true, primary: false },
  { name: 'room-joined', hash: 'screens/home-room-joined/mid/{vp}', strict: true, primary: true },
  { name: 'join', hash: 'screens/home-join/mid/{vp}', strict: true, primary: false },
  { name: 'vs-online', hash: 'screens/vs-online/mid/{vp}', strict: true, primary: false },
  // The Ladder as online ranked play (owner decision 2026-10-07): the search (Battle is Cancel, so no
  // primary), the found player, their VS card and the Result line with the Player chip.
  { name: 'home-search', hash: 'screens/home-search/mid/{vp}', strict: true, primary: false, home: true },
  { name: 'home-found', hash: 'screens/home-found/mid/{vp}', strict: true, primary: true, home: true },
  { name: 'vs-player', hash: 'screens/vs-player/mid/{vp}', strict: true, primary: false },
  { name: 'result-player', hash: 'screens/result-player/mid/{vp}', strict: true, primary: true },
  { name: 'capsules', hash: 'screens/capsules/mid/{vp}', strict: true, primary: false },
  { name: 'capsules-sundial', hash: 'screens/capsules-sundial/mid/{vp}', strict: true, primary: false },
  { name: 'progress', hash: 'screens/progress/mid/{vp}', strict: true, primary: false },
  { name: 'result-warPath', hash: 'screens/result-warPath/mid/{vp}', strict: true, primary: true },
  // Last Base Standing's Result: the reason line and the trophy row (A2.10.1; ranked since 2026-10-03).
  { name: 'result-lastWin', hash: 'screens/result-lastWin/mid/{vp}', strict: true, primary: true },
  {
    // Home's one mode button (queue item 50) opens the Modes panel. Friend Duel's locked "coming later" card left
    // it on 2026-12-25 (item 55, ui-12), so the panel is checked as it opens.
    name: 'modes-panel',
    hash: 'screens/home/mid/{vp}',
    strict: true,
    primary: false,
    prepare: async (page) => {
      await page.click('[data-testid="home-modes"]');
    },
  },
  // Backlog (UI-3, UI-4): reported, not failed.
  { name: 'modeSelect', hash: 'screens/modeSelect/mid/{vp}', strict: false, primary: false },
  { name: 'warPlan', hash: 'screens/warPlan/mid/{vp}', strict: true, primary: false },
  { name: 'army', hash: 'screens/army/mid/{vp}', strict: true, primary: false },
  { name: 'army-new', hash: 'screens/army-first/new/{vp}', strict: true, primary: false },
  { name: 'army-maxed', hash: 'screens/army/maxed/{vp}', strict: true, primary: false },
  {
    name: 'army-selected',
    hash: 'screens/army-warn/mid/{vp}',
    strict: true,
    primary: false,
    prepare: async (page) => {
      await page.click('[data-testid="cand-mammoth_matriarch"]');
    },
  },
  {
    name: 'army-slot',
    hash: 'screens/army-warn/mid/{vp}',
    strict: true,
    primary: false,
    prepare: async (page) => {
      await page.click('[data-testid="slot-unit-0"] .ui-card');
    },
  },
  { name: 'card-mammoth', hash: 'screens/card-mammoth_matriarch/mid/{vp}', strict: true, primary: false },
  { name: 'card-power', hash: 'screens/card-meteor_shower/mid/{vp}', strict: true, primary: false },
  // Forts (A16.14.7): the Army band with the Fort group (open, locked) and a fort's card detail.
  { name: 'army-fort', hash: 'screens/army-fort/mid/{vp}', strict: true, primary: false },
  { name: 'army-fort-locked', hash: 'screens/army-fort-locked/mid/{vp}', strict: true, primary: false },
  { name: 'card-fort-tower', hash: 'screens/card-sling_perch/mid/{vp}', strict: true, primary: false },
  { name: 'card-fort-camp', hash: 'screens/card-war_camp/mid/{vp}', strict: true, primary: false },
  { name: 'card-locked', hash: 'screens/card-friar/new/{vp}', strict: true, primary: false },
  // The Card Album (owner request 2026-09-30): the long Pokedex scroll, strict from its first build.
  // Its tiles enter staggered and each portrait is baked with a synchronous PNG encode: over the default
  // 30 s on a slow software-rendered engine (CI WebKit), so it gets more time (G3).
  { name: 'collection', hash: 'screens/collection/mid/{vp}', strict: true, primary: false, timeout: 90_000 },
  { name: 'collection-new', hash: 'screens/collection/new/{vp}', strict: true, primary: false, timeout: 90_000 },
  { name: 'customize-backdrops', hash: 'screens/customize-backdrops/mid/{vp}', strict: true, primary: false },
  // Item 55 audit 2, ui-6: the selected tab at the far end of the strip scrolls into view ("Quot" was cut).
  { name: 'customize-quotes', hash: 'screens/customize-quotes/mid/{vp}', strict: true, primary: false },
  { name: 'customize', hash: 'screens/customize-troops/mid/{vp}', strict: false, primary: false },
  { name: 'settings', hash: 'screens/settings/mid/{vp}', strict: false, primary: false },
];

/**
 * Small targets that are allowed, each with its reason (ui-plan 1.3 "an explicit allow-list with a
 * reason per entry"). Matched against the element's selector path.
 */
const TARGET_ALLOW: { match: RegExp; reason: string }[] = [
  { match: /\bui-sr\b/, reason: 'visually hidden skip button for screen readers (0 x 0 on purpose)' },
  { match: /\bui-toast__text\b/, reason: 'the toast text is a secondary dismiss; the toast itself is 44 tall' },
  {
    match: /\bui-kw-chip\b/,
    reason: "a keyword or formation chip is a 28 px pill with an invisible 48 px target around it (keywordChip.css `::before`, rule 5); the Card detail shows them once a signature drop is live",
  },
];

/**
 * Text that is checked for clipping without a `data-clip-check` of its own (item 55 audit 2, ui-6): the Result's
 * recap rows and its tip, which a phone cut off at 844 x 390.
 */
const CLIP_SELECTORS = ['.result__stats li', '.result-tip__text'];

/**
 * Parts that must lie wholly inside the nearest box matching the second selector (item 55 audit 2, ui-6): a recap
 * row inside its panel (no row cut mid-line, nothing scrolled away), the tip text inside the tip, and the selected
 * tab inside its strip (a strip wider than the screen scrolls it into view; "Quot" was cut).
 */
const CONTAINED: [string, string][] = [
  ['.result__stats li', '.result__recap'],
  ['.result-tip__text', '.result-tip'],
  ['[role=tab][aria-selected=true]', '[role=tablist]'],
];

export interface Violation {
  check: 'text' | 'target' | 'primary' | 'pulse' | 'clip' | 'scroll' | 'badges';
  detail: string;
}

async function open(page: Page, hash: string, vp: string): Promise<void> {
  const [w, h] = vp.split('x').map(Number) as [number, number];
  await page.setViewportSize({ width: w + 40, height: h + 80 });
  await page.goto(`./?dev=1#${hash.replace('{vp}', vp)}`);
  await page.waitForSelector('[data-testid="ui-root"]', { timeout: 30_000 });
  await settle(page);
}

/**
 * Waits until the web fonts are in and no finite animation runs (or is about to start) and no
 * `[data-anim]` is present for 300 ms and at least 3 frames (1.3). A slow software-rendered engine
 * draws a frame every few hundred ms, so a time-only window could pass between two frames before an
 * entrance animation had even started (G6: buttons measured mid-scale in CI WebKit).
 */
async function settle(page: Page): Promise<void> {
  await page.evaluate(() => {
    const w = window as unknown as { __settledSince?: number; __settledFrames?: number };
    w.__settledSince = undefined;
    w.__settledFrames = 0;
    return document.fonts.ready.then(() => undefined);
  });
  await page.waitForFunction(
    () => {
      const w = window as unknown as { __settledSince?: number; __settledFrames?: number };
      const busy =
        document.getAnimations().some((a) => {
          const t = a.effect?.getComputedTiming();
          return (a.playState === 'running' || a.pending) && t !== undefined && t.iterations !== Infinity;
        }) || document.querySelector('[data-anim]') !== null;
      const now = performance.now();
      if (busy) {
        w.__settledSince = undefined;
        w.__settledFrames = 0;
        return false;
      }
      w.__settledSince ??= now;
      w.__settledFrames = (w.__settledFrames ?? 0) + 1;
      return now - w.__settledSince >= 300 && w.__settledFrames >= 3;
    },
    null,
    // every frame (the test's own timeout bounds the wait)
    { timeout: 60_000, polling: 'raf' },
  );
}

/** Runs the DOM checks of 1.3 inside the UI root. */
async function measure(page: Page, spec: PageSpec): Promise<Violation[]> {
  const out = await page.evaluate(
    ({ home, allow, clipSel, contained }) => {
      const root = document.querySelector<HTMLElement>('[data-testid="ui-root"]')!;
      const v: { check: string; detail: string }[] = [];
      const rootRect = root.getBoundingClientRect();
      const visible = (el: Element): boolean => {
        const r = el.getBoundingClientRect();
        if (r.width < 1 || r.height < 1) return false;
        if (r.right <= rootRect.left || r.left >= rootRect.right || r.bottom <= rootRect.top || r.top >= rootRect.bottom) return false;
        for (let x: Element | null = el; x && x !== root.parentElement; x = x.parentElement) {
          const cs = getComputedStyle(x);
          if (cs.visibility === 'hidden' || cs.display === 'none' || Number(cs.opacity) < 0.05) return false;
          if (x.classList.contains('ui-sr')) return false;
        }
        return true;
      };
      const path = (el: Element): string => {
        const parts: string[] = [];
        for (let x: Element | null = el; x && x !== root && parts.length < 4; x = x.parentElement) {
          const id = x.getAttribute('data-testid');
          parts.unshift(`${x.tagName.toLowerCase()}${id ? `[${id}]` : ''}${x.classList.length ? '.' + [...x.classList].slice(0, 2).join('.') : ''}`);
        }
        return parts.join(' > ');
      };
      // Small text
      const seen = new Set<Element>();
      const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
      for (let n = walker.nextNode(); n; n = walker.nextNode()) {
        if (!n.textContent || !n.textContent.trim()) continue;
        const el = n.parentElement;
        if (!el || seen.has(el)) continue;
        seen.add(el);
        if (!visible(el)) continue;
        if (el.closest('svg')) continue;
        const px = parseFloat(getComputedStyle(el).fontSize);
        const tag = el.closest('[data-tag]') !== null;
        // The one exception (orchestrator's ruling, docs/feedback/short-phones.md round 2; docs/decisions.md "SHORT-PHONES
        // round 3"): on a short phone an Army pool name too wide for its one line steps down to 0.88x (10.56 px), so the
        // full name shows instead of an ellipsis. Only that element, and never under 10.5 px (short-phones.spec.ts holds
        // the floor); every other text, unstepped pool names included, keeps the 11/12 px rule.
        if (px >= 10.5 && el.matches('.army-pool .army-cell--long .ui-card__name')) continue;
        if (px < 11 || (px < 12 && !tag)) v.push({ check: 'text', detail: `${px}px "${n.textContent.trim().slice(0, 24)}" at ${path(el)}` });
      }
      // Small targets
      for (const el of root.querySelectorAll('button, [role=button], a, input, [data-hit]')) {
        if (!visible(el)) continue;
        if ((el as HTMLInputElement).type === 'hidden') continue;
        const r = el.getBoundingClientRect();
        if (r.width >= 43.5 && r.height >= 43.5) continue;
        const p = path(el);
        if (allow.some((a) => new RegExp(a).test(p))) continue;
        v.push({ check: 'target', detail: `${Math.round(r.width)}x${Math.round(r.height)} at ${p}` });
      }
      // Primary count
      const primaries = [...root.querySelectorAll('[data-primary]')].filter(visible);
      if (primaries.length > 1) v.push({ check: 'primary', detail: `${primaries.length} primaries: ${primaries.map(path).join(' | ')}` });
      // Clipping: the content overflows, or the box is shorter than one line of its text (a flex parent
      // that squeezes it clips the text in one engine and not in another; G1)
      for (const el of root.querySelectorAll<HTMLElement>(['[data-clip-check]', ...clipSel].join(', '))) {
        if (!visible(el)) continue;
        const label = `"${(el.textContent ?? '').trim().slice(0, 24)}"`;
        // The same ruling's last resort (docs/feedback/short-phones.md rounds 1 and 2): a stepped pool name that still
        // does not fit its one line ends in an ellipsis, and its card's accessible label carries the full name. Only
        // a sideways overflow of that element with a visible ellipsis; short-phones.spec.ts pins the names it may hit.
        const ellipsized =
          el.matches('.army-pool .army-cell--long .ui-card__name') &&
          getComputedStyle(el).textOverflow === 'ellipsis' &&
          el.scrollHeight <= el.clientHeight + 1 &&
          (el.closest('[aria-label]')?.getAttribute('aria-label') ?? '').includes((el.textContent ?? '').trim());
        if (ellipsized) continue;
        if (el.scrollWidth > el.clientWidth + 1 || el.scrollHeight > el.clientHeight + 1) v.push({ check: 'clip', detail: `${label} ${el.scrollWidth}x${el.scrollHeight} in ${el.clientWidth}x${el.clientHeight} at ${path(el)}` });
        // the layout height (`clientHeight`, so a running scale animation does not count); an inline box or
        // a `normal` line height (font metrics) has no line to compare. `clientHeight` is whole pixels:
        // WebKit cuts the fraction off (a 12.6 px line reads 12) where Chromium rounds, so the line is
        // floored too and only a box a whole pixel short counts (G1 was 14-15 px of 16).
        const cs = getComputedStyle(el);
        if (cs.display === 'inline' || cs.lineHeight === 'normal' || !(el.textContent ?? '').trim()) continue;
        const lh = parseFloat(cs.lineHeight);
        if (lh > 0 && el.clientHeight + 0.5 < Math.floor(lh)) v.push({ check: 'clip', detail: `${label} ${el.clientHeight} px tall, one line is ${lh} px, at ${path(el)}` });
      }
      // Containment: the part lies wholly inside its box (half a pixel of slack for subpixel layout)
      for (const [partSel, boxSel] of contained) {
        for (const el of root.querySelectorAll<HTMLElement>(partSel)) {
          if (!visible(el)) continue;
          const box = el.parentElement?.closest(boxSel);
          if (!box) continue;
          const a = el.getBoundingClientRect();
          const b = box.getBoundingClientRect();
          if (a.left < b.left - 0.5 || a.right > b.right + 0.5 || a.top < b.top - 0.5 || a.bottom > b.bottom + 0.5) {
            v.push({ check: 'clip', detail: `"${(el.textContent ?? '').trim().slice(0, 24)}" sticks out of ${boxSel} at ${path(el)}` });
          }
        }
      }
      // Page scroll
      if (root.scrollWidth > root.clientWidth + 1) v.push({ check: 'scroll', detail: `root scrolls sideways: ${root.scrollWidth} > ${root.clientWidth}` });
      // Badges on Home
      if (home) {
        const badges = [...root.querySelectorAll('[data-badge="ready"]')].filter(visible);
        if (badges.length > 2) v.push({ check: 'badges', detail: `${badges.length} ready badges` });
      }
      return { v, primaries: primaries.length };
    },
    { home: !!spec.home, allow: TARGET_ALLOW.map((a) => a.match.source), clipSel: CLIP_SELECTORS, contained: CONTAINED },
  );
  const v = out.v as Violation[];
  if (spec.primary && out.primaries === 0) v.push({ check: 'primary', detail: 'no visible primary' });
  // Pulse count, sampled every 250 ms.
  for (let i = 0; i < 4; i++) {
    const n = await page.evaluate(() => {
      const root = document.querySelector('[data-testid="ui-root"]')!;
      return [...root.querySelectorAll('[data-pulse]')].filter((el) => {
        const r = el.getBoundingClientRect();
        return r.width > 0 && r.height > 0;
      }).length;
    });
    if (n > 1) {
      v.push({ check: 'pulse', detail: `${n} pulsing elements` });
      break;
    }
    await page.waitForTimeout(250);
  }
  return v;
}

for (const spec of PAGES) {
  test.describe(`budget: ${spec.name}`, () => {
    for (const vp of VIEWPORTS) {
      test(`${vp}`, async ({ page }) => {
        if (spec.timeout) test.setTimeout(spec.timeout);
        await open(page, spec.hash, vp);
        if (spec.prepare) {
          await spec.prepare(page);
          await settle(page);
        }
        const v = await measure(page, spec);
        await test.info().attach(`budget-${spec.name}-${vp}.json`, { body: JSON.stringify(v, null, 2), contentType: 'application/json' });
        if (spec.strict) {
          expect(v, v.map((x) => `${x.check}: ${x.detail}`).join('\n')).toEqual([]);
        } else {
          for (const x of v.slice(0, 20)) test.info().annotations.push({ type: `backlog ${x.check}`, description: x.detail });
          if (v.length > 20) test.info().annotations.push({ type: 'backlog', description: `${v.length - 20} more` });
        }
      });
    }
  });
}

test.describe('UA-01: every Mode select picker button can be hit', () => {
  for (const vp of VIEWPORTS) {
    test(`${vp}`, async ({ page }) => {
      await open(page, 'screens/modeSelect/mid/{vp}', vp);
      const res = await page.evaluate(() => {
        const out: { seg: string; text: string; hit: boolean; h: number; w: number }[] = [];
        for (const seg of ['skirmish-difficulty', 'skirmish-format']) {
          for (const b of document.querySelectorAll<HTMLElement>(`[data-testid="${seg}"] [role="radio"]`)) {
            b.scrollIntoView({ block: 'nearest', inline: 'nearest' });
            const r = b.getBoundingClientRect();
            const el = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
            // the height is the layout's (a parent's entrance scale is not the button's size; G6)
            out.push({ seg, text: (b.textContent ?? '').trim(), hit: !!el && (el === b || b.contains(el)), h: b.offsetHeight, w: b.offsetWidth });
          }
        }
        return out;
      });
      expect(res.length).toBe(8);
      expect(res.filter((x) => !x.hit || x.h < 44 || x.w < 44)).toEqual([]);
    });
  }
});

/**
 * Item 43 (owner report 2026-10-25): on a short landscape phone (Chrome's address bar showing, about 762 x 277)
 * Home's match plate, which stands on the screen's bottom, reached up over the top bar's currencies and settings.
 * In every plate state it must end under the bar's chips on its side, down to 250 px of height (hub.css packs it
 * tighter below 340 px).
 */
test.describe("item 43: Home's match plate stays under the top bar on short phones", () => {
  const PLATES = ['home', 'home-last', 'home-quick', 'home-daily', 'home-skirmish', 'home-search', 'home-found'] as const;
  for (const vp of ['745x250', '762x277', '800x300'] as const) {
    for (const variant of PLATES) {
      test(`${variant} ${vp}`, async ({ page }) => {
        await open(page, `screens/${variant}/mid/{vp}`, vp);
        // in px from the UI root's top (the dev page frames it under its toolbar)
        const r = await page.evaluate(() => {
          const root = document.querySelector('[data-testid="ui-root"]')!;
          const y0 = root.getBoundingClientRect().top;
          const plate = root.querySelector('[data-testid="home-opponent"]')!.getBoundingClientRect();
          let bar = 0;
          for (const e of root.querySelectorAll('.hub-top [data-testid]')) {
            const b = e.getBoundingClientRect();
            if (b.width < 8 || b.height < 8 || b.right <= plate.left || b.left >= plate.right || e.closest('.wp-caption')) continue;
            bar = Math.max(bar, b.bottom - y0);
          }
          return { top: Math.round(plate.top - y0), bar: Math.round(bar) };
        });
        expect(r.bar, 'the top bar has chips over the plate').toBeGreaterThan(0);
        expect(r.top, `the plate's top (${r.top}) must be under the top bar's chips (${r.bar})`).toBeGreaterThanOrEqual(r.bar + 2);
      });
    }
  }
  // The review of item 43: under the tab bar (as the app shows it) the Capsules stage is far shorter; the capsule must
  // not be cut at its top and its source line must stay clear of Odds and Open. A new player's empty stage too: in one
  // column under the Sundial it lost its capsule's top at every phone height, 844 x 390 included.
  for (const state of ['mid', 'new'] as const) {
    for (const vp of ['745x250', '762x277', '800x300', '844x340', '844x390'] as const) {
      test(`capsules stage ${state} ${vp}`, async ({ page }) => {
        await open(page, `screens/capsules-tab/${state}/{vp}`, vp);
        const r = await page.evaluate(() => {
          const stage = document.querySelector('.caps-stage')!.getBoundingClientRect();
          const drum = document.querySelector('.caps-stage__drum')!.getBoundingClientRect();
          const source = document.querySelector('.caps-stage__source')!.getBoundingClientRect();
          const buttons = Math.min(...[...document.querySelectorAll('.caps-stage__actions .ui-btn')].map((b) => b.getBoundingClientRect().top));
          return { drumTop: Math.round(drum.top - stage.top), sourceBottom: Math.round(source.bottom - stage.top), buttonsTop: Math.round(buttons - stage.top) };
        });
        expect(r.drumTop, 'the capsule starts inside the stage').toBeGreaterThanOrEqual(0);
        expect(r.sourceBottom, `the source line (${r.sourceBottom}) ends above the stage's buttons (${r.buttonsTop})`).toBeLessThanOrEqual(r.buttonsTop);
      });
    }
  }
});

/**
 * Item 55 P3 (REVIEW-3's notch chip): on a notched iPhone in landscape the safe area widens the bottom row's margins,
 * and the tab bar ran under the mode button (at 844 x 390 with 47 px a side the "R" of Ranked was cut). On Home the
 * tabs now take what the row leaves them; each tab and its label stay whole and clear of the mode button. Chromium
 * sets the insets, as in hud.spec.
 */
test.describe("item 55: Home's tabs stay clear of the mode button on notched phones", () => {
  for (const [vp, inset] of [
    ['812x375', 44],
    ['844x390', 47],
    ['852x393', 59],
    ['932x430', 59],
  ] as const) {
    for (const variant of ['home-last', 'home-search', 'home-found'] as const) {
      test(`${variant} ${vp} (safe area ${inset} px a side)`, async ({ page, browserName }) => {
        test.skip(browserName !== 'chromium', 'the safe-area insets are set through Chromium');
        const cdp = await page.context().newCDPSession(page);
        try {
          await cdp.send('Emulation.setSafeAreaInsetsOverride', { insets: { left: inset, right: inset, top: 0, bottom: 21 } });
        } catch {
          test.skip(true, 'this Chromium cannot set safe-area insets');
        }
        await open(page, `screens/${variant}/mid/{vp}`, vp);
        const r = await page.evaluate(() => {
          const tabs = document.querySelector('.ui-tabbar')!.getBoundingClientRect();
          const mode = document.querySelector('.hub-switch')!.getBoundingClientRect();
          const cut = [...document.querySelectorAll<HTMLElement>('.ui-tabbar__label')]
            .filter((l) => l.scrollWidth > l.clientWidth + 0.5)
            .map((l) => l.textContent ?? '');
          const tab = document.querySelector('.ui-tabbar__tab')!.getBoundingClientRect().width;
          return { gap: Math.round(mode.left - tabs.right), cut, tab: Math.round(tab) };
        });
        expect(r.gap, `the tab bar ends ${r.gap} px before the mode button`).toBeGreaterThanOrEqual(8);
        expect(r.cut, 'tab labels cut short').toEqual([]);
        expect(r.tab, 'a tab stays a full touch target').toBeGreaterThanOrEqual(64);
      });
    }
  }
});

/**
 * Item 55 P3, REVIEW round 1 FIX 1: the selected tab scrolls fully into its strip, clear of the 40 px edge fade, also
 * where the strip sits deep inside its parent (Customize > Backdrops' age strip, 293 px in) and with a notch. The
 * scroll target used to be off by the strip's own offset, so Cosmic Age stayed 19 px (79 px with the notch) past the end.
 */
test.describe('item 55: the selected tab scrolls clear of the strip edges', () => {
  const CASES = [
    { screen: 'customize-backdrops', strip: '[data-testid="cust-seg-battlefield"]', keys: ['End'] },
    { screen: 'customize-backdrops', strip: '[data-testid="cust-seg-battlefield"]', keys: ['End', 'ArrowLeft'] },
    { screen: 'customize-emotes', strip: '.ui-tabs--folder', keys: [] },
  ] as const;
  for (const inset of [0, 47]) {
    for (const c of CASES) {
      test(`${c.screen} ${c.keys.join('+') || 'opened'} 844x390${inset ? ' (notch)' : ''}`, async ({ page, browserName }) => {
        if (inset) {
          test.skip(browserName !== 'chromium', 'the safe-area insets are set through Chromium');
          const cdp = await page.context().newCDPSession(page);
          try {
            await cdp.send('Emulation.setSafeAreaInsetsOverride', { insets: { left: inset, right: inset, top: 0, bottom: 21 } });
          } catch {
            test.skip(true, 'this Chromium cannot set safe-area insets');
          }
        }
        await open(page, `screens/${c.screen}/mid/{vp}`, '844x390');
        if (c.keys.length > 0) {
          await page.locator(`${c.strip} [aria-selected="true"]`).focus();
          for (const k of c.keys) await page.keyboard.press(k);
          await settle(page);
        }
        // The smooth scroll has no Web Animation for settle() to wait on: wait until scrollLeft holds still for ten
        // frames in a row (a fixed pause could be too short on a slow CI runner).
        await page.waitForFunction(
          (sel) =>
            new Promise<boolean>((done) => {
              const box = document.querySelector<HTMLElement>(sel)!;
              let last = box.scrollLeft;
              let still = 0;
              const tick = () => {
                still = box.scrollLeft === last ? still + 1 : 0;
                last = box.scrollLeft;
                if (still >= 10) done(true);
                else requestAnimationFrame(tick);
              };
              requestAnimationFrame(tick);
            }),
          c.strip,
          { timeout: 5000 },
        );
        const r = await page.evaluate((sel) => {
          const box = document.querySelector<HTMLElement>(sel)!;
          const on = box.querySelector('[aria-selected="true"]')!.getBoundingClientRect();
          const b = box.getBoundingClientRect();
          const max = box.scrollWidth - box.clientWidth;
          return {
            name: box.querySelector('[aria-selected="true"]')!.textContent?.trim() ?? '',
            start: Math.round(on.left - b.left),
            end: Math.round(b.right - on.right),
            fadeStart: max > 1 && box.scrollLeft > 1,
            fadeEnd: max > 1 && box.scrollLeft < max - 1,
          };
        }, c.strip);
        expect(r.start, `${r.name} starts inside the strip`).toBeGreaterThanOrEqual(r.fadeStart ? 40 : 0);
        expect(r.end, `${r.name} ends inside the strip`).toBeGreaterThanOrEqual(r.fadeEnd ? 40 : 0);
      });
    }
  }
});

/**
 * Queue item 41's review (item 5): the Leaderboard's side panel keeps every line in view on short phones. The held
 * state's "Not listed" line was cut at 844 x 390; every side-panel state must now fit inside the panel, unscrolled.
 */
test.describe("item 41: the Leaderboard's side panel fits on phones", () => {
  const STATES = ['joined', 'new', 'notListed', 'under13', 'full', 'checking', 'held', 'offline', 'empty', 'season'] as const;
  for (const vp of ['844x390', '844x340', '800x360'] as const) {
    for (const state of STATES) {
      test(`${state} ${vp}`, async ({ page }) => {
        await open(page, `screens/leaderboard-${state}/mid/{vp}`, vp);
        const cut = await page.evaluate(() => {
          const side = document.querySelector('.lb-side')!;
          side.scrollTop = 0;
          const box = side.getBoundingClientRect();
          return [...side.querySelectorAll<HTMLElement>('*')]
            .filter((e) => {
              const b = e.getBoundingClientRect();
              return b.width > 0 && b.height > 0 && b.bottom > box.bottom - 1;
            })
            .map((e) => `${e.className || e.tagName}: ${e.textContent?.slice(0, 40) ?? ''}`);
        });
        expect(cut, 'side-panel lines below the panel').toEqual([]);
      });
    }
  }
});

test.describe('reduce motion replaces, never deletes (5.6)', () => {
  test('a screen entrance is a 150 ms fade, with no scale change', async ({ page }) => {
    await page.setViewportSize({ width: 884, height: 470 });
    await page.goto('./?dev=1#screens/settings/mid/844x390');
    await page.waitForSelector('[data-testid="ui-root"]');
    // Switch the gallery's save to reduce motion and replay the screen's entrance. The entrance is paused
    // and stepped through by hand every 10 ms: a sampled clock depends on the frame rate (a slow
    // software-rendered engine drew one frame in the whole fade; G3).
    const { samples, anims } = await page.evaluate(() => {
      const root = document.querySelector<HTMLElement>('[data-testid="ui-root"]')!;
      root.setAttribute('data-reduce-motion', 'true');
      const screen = root.querySelector<HTMLElement>('.ui-screen')!;
      screen.style.animation = 'none';
      void screen.offsetWidth;
      screen.style.animation = '';
      const list = screen.getAnimations();
      for (const a of list) a.pause();
      const out: { t: number; opacity: number; transform: string }[] = [];
      for (let t = 0; t <= 260; t += 10) {
        for (const a of list) a.currentTime = t;
        const cs = getComputedStyle(screen);
        out.push({ t, opacity: Number(cs.opacity), transform: cs.transform });
      }
      for (const a of list) {
        // an endless animation cannot finish; it just plays on
        try {
          a.finish();
        } catch {
          a.play();
        }
      }
      return { samples: out, anims: list.length };
    });
    // reduce motion replaces the entrance: there is one
    expect(anims).toBeGreaterThan(0);
    const faded = samples.filter((s) => s.opacity < 0.99);
    expect(faded.length).toBeGreaterThan(0);
    // The fade lasts at least 100 ms, not a 1 ms jump.
    expect(Math.max(...faded.map((s) => s.t))).toBeGreaterThanOrEqual(90);
    // No scale or offset while it fades.
    expect(samples.every((s) => s.transform === 'none' || /^matrix\(1, 0, 0, 1, 0, 0\)$/.test(s.transform))).toBe(true);
  });
});
