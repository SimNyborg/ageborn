/**
 * SHORT-PHONES: every list screen fits an iPhone held sideways in Safari (about 844 x 340 with its bars) and the
 * short Androids (800 x 360, 667 x 375). On each tab root with a list, the first row of tiles ends at least
 * {@link MARGIN} px above whatever cuts it off: the tab bar, or the scrolling box that holds the row (Army's pool). The
 * margin is there so WebKit's font metrics, a few px taller than Chromium's, cannot flip the result (R6 CI).
 *
 * Customize runs in the real game (a tab root, as a player sees it, with the tab bar), through every group and
 * segment; Army runs in the game (a new player's pool) and in the screens gallery's tab shell (a mid-game pool with a
 * full row of cards). 844 x 390 is checked too, so a short-phone rule cannot cost the reference size its fit.
 */
import { expect, test, type Page } from '@playwright/test';
import { pastOnboarding } from './helpers';

/** Least room between the first row's bottom and what cuts it off (px). */
const MARGIN = 6;
const SIZES = ['844x340', '800x360', '667x375', '844x390'] as const;

interface Fit {
  /** The first row's lowest edge (px from the top of the viewport). */
  bottom: number;
  /** Where the row is cut off: the tab bar's top or the holding scroll box's inner bottom, whichever is higher. */
  floor: number;
  tiles: number;
}

/** Measures the first row of the visible tiles matching `sel` against the tab bar and the box that scrolls them. */
function firstRow(page: Page, sel: string): Promise<Fit> {
  return page.evaluate((s) => {
    const shown = (e: Element): boolean => {
      const r = e.getBoundingClientRect();
      if (r.width < 2 || r.height < 2) return false;
      for (let x: Element | null = e; x; x = x.parentElement) {
        const cs = getComputedStyle(x);
        if (cs.display === 'none' || cs.visibility === 'hidden' || Number(cs.opacity) < 0.05) return false;
      }
      return true;
    };
    const tiles = [...document.querySelectorAll(s)].filter((e) => shown(e) && !e.closest('.ui-shell__bar'));
    if (tiles.length === 0) return { bottom: 0, floor: 0, tiles: 0 };
    const top = Math.min(...tiles.map((t) => t.getBoundingClientRect().top));
    const row = tiles.filter((t) => t.getBoundingClientRect().top < top + 6);
    const bottom = Math.max(...row.map((t) => t.getBoundingClientRect().bottom));
    let floor = innerHeight;
    const bar = document.querySelector('.ui-shell__bar .ui-tabbar');
    if (bar && shown(bar)) floor = Math.min(floor, bar.getBoundingClientRect().top);
    // the nearest box that clips the row: its padding box ends at its bottom border
    for (let x = row[0]!.parentElement; x; x = x.parentElement) {
      const cs = getComputedStyle(x);
      if (cs.overflowY !== 'visible') {
        floor = Math.min(floor, x.getBoundingClientRect().bottom - parseFloat(cs.borderBottomWidth));
        break;
      }
    }
    return {
      bottom: Math.round(bottom * 10) / 10,
      floor: Math.round(floor * 10) / 10,
      tiles: row.length,
    };
  }, sel);
}

/** Lets every finite animation run to its end (the tiles enter staggered and scaled). */
async function settle(page: Page): Promise<void> {
  await page.evaluate(() => document.fonts.ready.then(() => undefined));
  await page.waitForTimeout(200);
  for (let i = 0; i < 40; i++) {
    const busy = await page.evaluate(() => {
      let n = 0;
      for (const a of document.getAnimations()) {
        const t = a.effect?.getComputedTiming();
        if ((a.playState === 'running' || a.pending) && t && t.iterations !== Infinity) {
          try {
            a.finish();
          } catch {
            /* an endless one cannot finish */
          }
          n += 1;
        }
      }
      return n;
    });
    if (busy === 0) break;
    await page.waitForTimeout(100);
  }
  await page.waitForTimeout(150);
}

function expectFits(fit: Fit, what: string): void {
  expect(fit.tiles, `${what}: a first row of tiles shows`).toBeGreaterThan(0);
  expect(fit.bottom, `${what}: the first row ends at ${fit.bottom}, ${MARGIN} px above ${fit.floor} at the latest`).toBeLessThanOrEqual(fit.floor - MARGIN);
}

/** Army in the screens gallery's tab shell: a mid-game pool (a full row of Powers), a new player's troop rows with
 * their copies bars, and a pool with warnings and two-line names on the reference size. */
const GALLERY: { name: string; state: string; minTiles: number; copies: boolean }[] = [
  { name: 'a mid-game pool', state: 'army/mid', minTiles: 3, copies: false },
  { name: "a new player's troop rows", state: 'army-first/new', minTiles: 1, copies: true },
  { name: 'a mid-game pool with warnings', state: 'army-warn/mid', minTiles: 1, copies: true },
  { name: 'a maxed pool with many long names', state: 'army/maxed', minTiles: 1, copies: true },
];

/** The pool names that still end in an ellipsis after the step-down, of all 391 (round 2, docs/decisions.md). */
const ELLIPSIZED = ['Mammoth Matriarch', 'Overclock Engineer', 'Warhammer Sergeant'];

const COS = '.cust-panel .cos-tile';
/** Customize's groups and segments, each with its tiles: the tab to tap (a group, then a segment) and the selector. */
const CUSTOMIZE: { name: string; taps: string[]; tiles: string }[] = [
  {
    name: 'General',
    taps: ['group-general'],
    tiles: '.gen-edit button:not(.gen-tab)',
  },
  {
    name: 'Troops',
    taps: ['group-troops'],
    tiles: '[data-testid="cust-troops"] > .col-skin',
  },
  { name: 'Bases', taps: ['group-battlefield', 'tab-bases'], tiles: COS },
  { name: 'Backdrops', taps: ['tab-backdrops'], tiles: COS },
  { name: 'Flags', taps: ['tab-flags'], tiles: COS },
  { name: 'Decorations', taps: ['tab-decorations'], tiles: COS },
  { name: 'Emotes', taps: ['group-emotes', 'tab-emotes'], tiles: COS },
  { name: 'Quotes', taps: ['tab-quotes'], tiles: COS },
];

test.describe('short phones: the first row of every list clears the tab bar', () => {
  for (const vp of SIZES) {
    const [width, height] = vp.split('x').map(Number) as [number, number];

    test(`Customize, every group and segment, ${vp}`, async ({ page }) => {
      test.setTimeout(120_000);
      await page.setViewportSize({ width, height });
      await pastOnboarding(page);
      await page.getByTestId('tab-customize').click();
      await settle(page);
      for (const c of CUSTOMIZE) {
        for (const id of c.taps) {
          await page.getByTestId(id).click();
          await settle(page);
        }
        expectFits(await firstRow(page, c.tiles), `Customize > ${c.name} at ${vp}`);
      }
    });

    test(`Army, a new player's pool and the band, ${vp}`, async ({ page }) => {
      test.setTimeout(90_000);
      await page.setViewportSize({ width, height });
      await pastOnboarding(page);
      await page.getByTestId('tab-army').click();
      await settle(page);
      expectFits(await firstRow(page, '.army-pool .ui-card'), `Army's pool at ${vp}`);
      // the band's smaller slots stay whole touch targets (at 667 px the band's width, not this rule, sets them)
      if (width >= 800) {
        const slot = await page.locator('.army-slot').first().boundingBox();
        expect(Math.min(slot!.width, slot!.height), 'a band slot stays a 44 px target').toBeGreaterThanOrEqual(44);
      }
    });

    for (const g of GALLERY) {
      test(`Army, ${g.name} in the tab shell, ${vp}`, async ({ page, browserName }) => {
        test.setTimeout(90_000);
        await page.setViewportSize({ width, height });
        await page.addInitScript(() => {
          document.addEventListener('DOMContentLoaded', () => {
            const s = document.createElement('style');
            s.textContent = '[data-testid="screens-toolbar"]{display:none!important}';
            document.head.appendChild(s);
          });
        });
        await page.goto(`./?dev=1&hold=1#screens/${g.state}/fill`);
        await page.waitForSelector('[data-testid="ui-root"] .army-pool', { timeout: 60_000 });
        await settle(page);
        const fit = await firstRow(page, '.army-pool .ui-card');
        expectFits(fit, `Army's pool (${g.state}) at ${vp}`);
        expect(fit.tiles, 'a first row of several cards').toBeGreaterThanOrEqual(g.minTiles);
        // the troop rows: the whole card, copies bar included, clears the pool's edge (review r1, finding 1)
        if (g.copies) expectFits(await firstRow(page, '.army-pool .ui-card:has(.ui-copies)'), `Army's troop row (${g.state}) at ${vp}`);
        // one name line on phones: a long name steps down a size, and no name wraps to a second line
        const lines = await page.evaluate(() =>
          [...document.querySelectorAll<HTMLElement>('.army-pool .ui-card__name')]
            .filter((n) => n.getClientRects().length > 0)
            .map((n) => ({ name: n.textContent ?? '', lines: Math.round(n.getBoundingClientRect().height / parseFloat(getComputedStyle(n).lineHeight)) })),
        );
        expect(lines.length, 'the pool shows names').toBeGreaterThan(0);
        expect(lines.filter((l) => l.lines > 1), 'every pool name keeps one line').toEqual([]);
        // a stepped-down name keeps ui-budget's one exception honest: never under 10.5 px (orchestrator's ruling, round 2)
        const stepped = await page.evaluate(() =>
          [...document.querySelectorAll<HTMLElement>('.army-pool .army-cell--long .ui-card__name')]
            .filter((n) => n.getClientRects().length > 0)
            .map((n) => ({ name: n.textContent ?? '', px: parseFloat(getComputedStyle(n).fontSize) })),
        );
        expect(stepped.filter((n) => n.px < 10.5), 'no stepped-down name under 10.5 px').toEqual([]);
        // the last resort stays rare: only these names still end in an ellipsis after the step-down (Chromium, 62 px cards)
        const cut = await page.evaluate(() =>
          [...document.querySelectorAll<HTMLElement>('.army-pool .ui-card__name')]
            .filter((n) => n.getClientRects().length > 0 && n.scrollWidth > n.clientWidth + 1)
            .map((n) => (n.textContent ?? '').trim()),
        );
        // (pinned in Chromium, where the list was measured; another engine's font metrics may cut a name more or less)
        if (browserName === 'chromium') expect(cut.filter((n) => !ELLIPSIZED.includes(n)), 'no other pool name ends in an ellipsis').toEqual([]);
      });
    }
  }
});

/**
 * The smallest phone (push 4): at 568 x 320, with a notch, and with the browser's own bars showing (568 x 260), every
 * control on the main screens can be reached: it lies inside the safe area, and five points across it (the centre and
 * four inner points) land on the control itself, not on the tab bar, a panel or a line over it. The notch is checked on
 * Home, as the push asks; no phone is both this small and notched, and 844 x 390 with a notch is in overlap.spec. A control inside a box
 * that scrolls is scrolled as far towards the middle as its box allows first, as a player would. On Home every control is at least 44 px high.
 */
const SMALL: { name: string; w: number; h: number; notch?: { l: number; r: number; b: number } }[] = [
  { name: '568x320', w: 568, h: 320 },
  { name: '568x320n', w: 568, h: 320, notch: { l: 44, r: 44, b: 21 } },
  { name: '568x260', w: 568, h: 260 },
];
/** Main screens in the screens gallery (`#screens/<variant>/<state>/fill`); `home` marks Home's 44 px rule. */
const MAIN: { variant: string; state?: string; home?: boolean }[] = [
  { variant: 'home', home: true },
  { variant: 'home', state: 'new', home: true },
  { variant: 'home-campaign', home: true },
  { variant: 'home-daily', home: true },
  { variant: 'modeSelect' },
  { variant: 'army' },
  { variant: 'army-first', state: 'new' },
  { variant: 'capsules-tab' },
  { variant: 'progress' },
  { variant: 'progress-board' },
  { variant: 'leaderboard-season' },
  { variant: 'trophyRoad' },
  { variant: 'collection' },
  { variant: 'customize-general' },
  { variant: 'customize-troops' },
  { variant: 'customize-bases' },
  { variant: 'settings' },
  { variant: 'vs-angler' },
  { variant: 'result-win' },
  { variant: 'result-warPath' },
];

interface Miss {
  what: string;
  why: string;
}

/** Every control on the page that a player cannot reach, and on Home every one under 44 px high. */
function unreachable(page: Page, o: { inset: { l: number; r: number; b: number }; minH: number }): Promise<Miss[]> {
  return page.evaluate(async ({ inset, minH }) => {
    const root = document.querySelector('[data-testid="ui-root"]') ?? document.body;
    const sel = 'button, a[href], [role="button"], [role="tab"], [role="switch"], input, select, summary';
    const shown = (e: Element): boolean => {
      const r = e.getBoundingClientRect();
      if (r.width < 2 || r.height < 2) return false;
      for (let x: Element | null = e; x; x = x.parentElement) {
        const cs = getComputedStyle(x);
        if (cs.display === 'none' || cs.visibility === 'hidden' || Number(cs.opacity) < 0.05 || x.hasAttribute('inert')) return false;
      }
      return true;
    };
    const label = (e: Element): string => {
      const id = e.getAttribute('data-testid');
      const t = (e.getAttribute('aria-label') ?? e.textContent ?? '').trim().replace(/\s+/g, ' ').slice(0, 28);
      return `${e.tagName.toLowerCase()}${id ? `[${id}]` : ''} "${t}"`;
    };
    const controls = [...root.querySelectorAll(sel)].filter(
      // (a visually hidden control, such as VS's "tap anywhere" button for screen readers, is reached by its screen)
      (e) => shown(e) && !e.parentElement?.closest(sel) && !(e as HTMLButtonElement).disabled && !e.matches('.ui-sr') && !e.closest('[data-testid="screens-toolbar"]'),
    );
    const out: { what: string; why: string }[] = [];
    for (const c of controls) {
      c.scrollIntoView({ block: 'center', inline: 'center', behavior: 'instant' });
      await new Promise((r) => requestAnimationFrame(() => r(null)));
      // A control that leaves by itself (the Result's "Tap to skip" when the rewards have landed, VS's skip) may be gone by
      // now on a slow machine: its box is then 0 x 0 at the corner, and whatever lies there read as covering it (R12's CI).
      if (!c.isConnected) continue;
      const r = c.getBoundingClientRect();
      const x0 = inset.l;
      const x1 = innerWidth - inset.r;
      const y1 = innerHeight - inset.b;
      // (3 px of slack: a button's pressed-state lift may reach a hair past the edge; its face stays in)
      if (r.left < x0 - 3 || r.right > x1 + 3 || r.top < -3 || r.bottom > y1 + 3) {
        out.push({ what: label(c), why: `outside the safe area (${Math.round(r.left)},${Math.round(r.top)} to ${Math.round(r.right)},${Math.round(r.bottom)})` });
        continue;
      }
      if (r.height < minH - 0.5) out.push({ what: label(c), why: `${Math.round(r.height)} px high` });
      const pts: [number, number][] = [
        [0.5, 0.5],
        [0.2, 0.25],
        [0.8, 0.25],
        [0.2, 0.75],
        [0.8, 0.75],
      ];
      // The unlock moment's line may rest over the top of its own target (the Campaign card at 568 x 260, where no
      // free 300 x 90 px is left on Home): it carries the target's Open, and the card's lower half stays free.
      const hl = document.querySelector('.wp-unlock__hl')?.getBoundingClientRect();
      const ownTarget = !!hl && Math.abs(hl.left - r.left) < 3 && Math.abs(hl.top - r.top) < 3 && Math.abs(hl.width - r.width) < 3;
      for (const [fx, fy] of pts) {
        const hit = document.elementFromPoint(r.left + r.width * fx, r.top + r.height * fy);
        if (hit && ownTarget && hit.closest('.wp-unlock__line')?.querySelector('[data-testid="unlock-open"]')) continue;
        if (hit && hit !== c && !c.contains(hit)) {
          out.push({ what: label(c), why: `covered by ${label(hit)}` });
          break;
        }
      }
    }
    return out;
  }, o);
}

test.describe('the smallest phone: every control on the main screens can be reached (push 4)', () => {
  test.describe.configure({ mode: 'parallel' });
  for (const size of SMALL) {
    for (const spec of MAIN) {
      test(`${spec.variant}${spec.state ? `/${spec.state}` : ''} ${size.name}`, async ({ browser, browserName }) => {
        test.skip(!!size.notch && browserName !== 'chromium', 'the notch is a DevTools override (Chromium only)');
        // the notch is asked of Home; no phone is both 568 px wide and notched (notched phones start at 812 px, 844x390n)
        test.skip(!!size.notch && !spec.home, 'the notch at 568 px is checked on Home');
        const ctx = await browser.newContext({ viewport: { width: size.w, height: size.h }, isMobile: browserName === 'chromium', hasTouch: true });
        const page = await ctx.newPage();
        if (size.notch) {
          const cdp = await ctx.newCDPSession(page);
          await cdp.send('Emulation.setSafeAreaInsetsOverride', { insets: { left: size.notch.l, right: size.notch.r, top: 0, bottom: size.notch.b } });
        }
        await page.addInitScript(() => {
          document.addEventListener('DOMContentLoaded', () => {
            const s = document.createElement('style');
            s.textContent = '[data-testid="screens-toolbar"]{display:none!important}';
            document.head.appendChild(s);
          });
        });
        await page.goto(`./?dev=1&hold=1#screens/${spec.variant}/${spec.state ?? 'mid'}/fill`);
        await page.waitForSelector('[data-testid="ui-root"]', { timeout: 60_000 });
        await settle(page);
        const miss = await unreachable(page, { inset: size.notch ?? { l: 0, r: 0, b: 0 }, minH: spec.home ? 44 : 0 });
        await ctx.close();
        expect(miss.map((m) => `${m.what}: ${m.why}`), `controls out of reach on ${spec.variant} at ${size.name}`).toEqual([]);
      });
    }
  }
});
