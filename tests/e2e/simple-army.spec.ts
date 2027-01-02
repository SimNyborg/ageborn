/**
 * Item 61, P4 (simplicity plan; owner rule 2026-12-27: fewer buttons): caps the chrome controls of Army, Card detail
 * and the Card Album at the phone reference 844 x 390 and the desktop 1280 x 720, with the counter of
 * `controls.ts` (cards, slots and album tiles are tiles and do not count). Also checks the Army header's behaviour in
 * the real page: the stepper walks the ages, Undo appears only after a change, and More holds Who beats whom.
 *
 * Caps, from the plan's targets (Step 0 corrections applied):
 * - Army returning (a mid save): at most 14 in all, its header (age stepper, decks, Undo, Auto-fill, More) at most 8;
 * - Army on first open (before onboarding is done): at most 5, the tabs;
 * - Card detail at rest: at most 4 (Back, More stats, Upgrade, and Craft copy while copies are short); the desktop's
 *   skin options beside the stage are tiles (`data-tile`, request item61-p4-skin-options-tile), so 4 there too;
 * - a card not found yet: at most 3;
 * - the Card Album: at most 6 (tabs Cards / Skins / Feats, the age picker, Filters, Back).
 */
import { expect, test, type Page } from '@playwright/test';
import { controlsOf } from './controls';
import { watchPage } from './helpers';

const VIEWPORTS = [
  { name: '844x390', width: 844, height: 390, phone: true },
  { name: '1280x720', width: 1280, height: 720, phone: false },
] as const;

async function open(page: Page, vp: { width: number; height: number }, hash: string): Promise<void> {
  await page.setViewportSize({ width: vp.width, height: vp.height });
  // a fresh load per screen: a hash change alone does not remount the gallery's screen
  await page.goto('about:blank');
  await page.goto(`./?dev=1&hold=1#screens/${hash}/fill`);
  await page.addStyleTag({ content: '[data-testid=screens-toolbar]{display:none!important}' });
  await page.locator('[data-screen]').first().waitFor({ state: 'visible', timeout: 30_000 });
  // entrance motion and the count-ups settle
  await page.waitForTimeout(1500);
}

test.describe.configure({ timeout: 60_000 });

for (const vp of VIEWPORTS) {
  test.describe(`at ${vp.name}`, () => {
    test('Army returning: at most 14 chrome controls, the header at most 8', async ({ page }) => {
      const problems = watchPage(page);
      for (const hash of ['army/mid', 'army-warn/mid', 'army-fort/mid']) {
        await open(page, vp, hash);
        const all = await controlsOf(page);
        const head = await controlsOf(page, '.army-head');
        expect(head.found, hash).toBe(true);
        expect(all.chrome, `${hash}: ${all.chromeLabels.join(' | ')}`).toBeLessThanOrEqual(14);
        expect(head.chrome, `${hash} header: ${head.chromeLabels.join(' | ')}`).toBeLessThanOrEqual(8);
        // no Back on a tab root, no odds, and no age strip
        expect(all.chromeLabels).not.toContain('Back');
        await expect(page.locator('[data-testid^="age-tab-"]')).toHaveCount(0);
      }
      expect(problems.errors).toEqual([]);
    });

    test('Army on first open: the board, the hint and the tabs only', async ({ page }) => {
      await open(page, vp, 'army-first-open/mid');
      const all = await controlsOf(page);
      expect(all.chrome, all.chromeLabels.join(' | ')).toBeLessThanOrEqual(5);
      await expect(page.getByTestId('age-stepper')).toHaveCount(0);
      await expect(page.getByTestId('wp-board')).toBeVisible();
    });

    test('Card detail: at most 4 chrome controls at rest, a card not found yet at most 3', async ({ page }) => {
      for (const card of ['card-bonker', 'card-meteor_shower', 'card-pikeman']) {
        await open(page, vp, `${card}/mid`);
        const all = await controlsOf(page);
        // A live signature drop adds the card's rule chips (its keyword, its formation): part of the card's text, one tap
        // to its rule, not chrome to choose between. They are capped on their own.
        const rules = all.chromeLabels.filter((l) => /: tap for the rule$/.test(l)).length;
        expect(rules, `${card}: ${all.chromeLabels.join(' | ')}`).toBeLessThanOrEqual(2);
        expect(all.chrome - rules, `${card}: ${all.chromeLabels.join(' | ')}`).toBeLessThanOrEqual(4);
        await expect(page.getByTestId('card-odds')).toHaveCount(0);
      }
      await open(page, vp, 'card-unowned/mid');
      const unowned = await controlsOf(page);
      const unownedRules = unowned.chromeLabels.filter((l) => /: tap for the rule$/.test(l)).length;
      expect(unownedRules, unowned.chromeLabels.join(' | ')).toBeLessThanOrEqual(2);
      expect(unowned.chrome - unownedRules, unowned.chromeLabels.join(' | ')).toBeLessThanOrEqual(3);
      await expect(page.getByTestId('card-craft')).toHaveAttribute('data-primary', '');
      await expect(page.getByTestId('card-source-bar')).toBeVisible();
    });

    test('the Card Album: at most 6 chrome controls', async ({ page }) => {
      await open(page, vp, 'collection/mid');
      const all = await controlsOf(page);
      expect(all.chrome, all.chromeLabels.join(' | ')).toBeLessThanOrEqual(6);
      await expect(page.locator('[data-testid^="dex-chip-"]')).toHaveCount(0);
      await expect(page.getByTestId('dex-agepick')).toBeVisible();
    });
  });
}

// Review round 1 (findings 1-3): the band stays one card tall on phones, so the pool's first row is whole; the
// advisor's words and the locked Fort slot's routes fit their boxes.
const SMALL = [
  { name: '844x390', width: 844, height: 390, phone: true },
  { name: '667x375', width: 667, height: 375, phone: true },
] as const;
for (const vp of SMALL) {
  test(`at ${vp.name} the pool's first row is whole and the Fort routes sit inside their slot`, async ({ page }) => {
    await open(page, vp, 'army/mid');
    const fit = await page.evaluate(() => {
      const cell = document.querySelector('[data-testid^="cand-"]')!.closest('.army-cell')!.getBoundingClientRect();
      const box = document.querySelector('[data-testid="wp-cards"]')!.getBoundingClientRect();
      const names = [...document.querySelectorAll<HTMLElement>('.army-slot .ui-card__name')].filter((e) => e.getBoundingClientRect().width > 0);
      return { cell: Math.round(cell.bottom), box: Math.round(box.bottom), clipped: names.filter((e) => e.scrollWidth > e.clientWidth + 1).length };
    });
    expect(fit.cell, 'first pool tile bottom inside the pool').toBeLessThanOrEqual(fit.box);
    expect(fit.clipped).toBe(0);
    await open(page, vp, 'army-fort-locked/mid');
    const fort = await page.evaluate(() => {
      const r = document.querySelector('.army-slot__routes')!.getBoundingClientRect();
      const s = document.querySelector('.army-slot__routes')!.closest('.army-slot__locked')!.getBoundingClientRect();
      return r.left >= s.left - 0.5 && r.right <= s.right + 0.5 && r.top >= s.top - 0.5 && r.bottom <= s.bottom + 0.5;
    });
    expect(fort, 'Fort routes inside the slot').toBe(true);
  });
}

for (const vp of [VIEWPORTS[0], VIEWPORTS[1]]) {
  test(`at ${vp.name} the advisor's words are not clipped`, async ({ page }) => {
    await open(page, vp, 'army-warn/mid');
    const text = page.locator('.army-bandside .army-issue__text').first();
    await expect(text).toBeVisible();
    expect(await text.evaluate((e) => e.scrollHeight <= e.clientHeight + 1 && e.scrollWidth <= e.clientWidth + 1)).toBe(true);
  });
}

test('the Army header in use: the stepper walks the ages, Undo comes with a change, More holds Who beats whom', async ({ page }) => {
  const problems = watchPage(page);
  await open(page, VIEWPORTS[0], 'army-warn/mid');
  const stepper = page.getByTestId('age-stepper');
  await expect(stepper).toHaveAttribute('data-age', 'stone');
  await page.getByTestId('age-next').click();
  await expect(stepper).toHaveAttribute('data-age', 'bronze');
  await page.getByTestId('age-prev').click();
  await expect(stepper).toHaveAttribute('data-age', 'stone');
  // every arrow is a real touch target
  for (const id of ['age-prev', 'age-next', 'army-more']) {
    const b = (await page.getByTestId(id).boundingBox())!;
    expect(b.width, id).toBeGreaterThanOrEqual(44);
    expect(b.height, id).toBeGreaterThanOrEqual(44);
  }
  await expect(page.getByTestId('army-undo')).toHaveCount(0);
  await page.getByTestId('cand-mammoth_matriarch').click();
  await page.getByTestId('card-use').click();
  await expect(page.getByTestId('army-undo')).toBeVisible();
  await page.getByTestId('army-undo').click();
  await expect(page.getByTestId('army-undo')).toHaveCount(0);
  await page.getByTestId('army-more').click();
  await page.getByTestId('army-legend').click();
  await expect(page.getByTestId('army-legend-sheet')).toBeVisible();
  expect(problems.errors).toEqual([]);
});

test('the band on the smallest phone: a tap just above, below or on either edge of a slot opens that slot (SMALL-FIXES-3)', async ({ page }) => {
  await page.setViewportSize({ width: 568, height: 320 });
  await page.goto('./?dev=1#screens/army/mid/fill');
  await page.addStyleTag({ content: '[data-testid=screens-toolbar]{display:none!important}' });
  await expect(page.locator('.army-slot').first()).toBeVisible({ timeout: 30_000 });
  await page.waitForTimeout(600);
  // the troop, turret and power slots; the locked Field slot at the end lies under the Average level panel
  const misses = await page.evaluate(() =>
    [...document.querySelectorAll('.army-slot')].slice(0, 9).flatMap((e, i) => {
      const r = e.getBoundingClientRect();
      const x = r.left + r.width / 2;
      const y = r.top + r.height / 2;
      const spots: [string, number, number][] = [['centre', x, y], ['left edge', r.left + 1, y], ['right edge', r.right - 1, y], ['21 px above', x, y - 21], ['21 px below', x, y + 21]];
      return spots.filter(([, px, py]) => !e.contains(document.elementFromPoint(px, py))).map(([name]) => `slot ${i + 1}: ${name}`);
    }),
  );
  expect(misses).toEqual([]);
});
