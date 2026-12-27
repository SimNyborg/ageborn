/**
 * Item 61, package P6 (finding 10; owner rule 2026-12-27: fewer buttons, every screen as simple as possible).
 * Customize opens from the tab bar with four groups (General, Troops, Battlefield, Emotes) in place of eight tabs:
 *
 * - the chrome count (tests/e2e/controls.ts) of each group stays under its cap at 844 x 390 and 1280 x 720;
 * - no group tab and no segment tab is cut off at 844, 800 or 667 px wide, and every label shows whole;
 * - General's part tabs show whole labels (the strip scrolls; the cut side fades), Undo shows only after a change
 *   and Shuffle keeps its word;
 * - a group remembers its segment on the visit, and NEW items light the group and the segment that holds them.
 *
 * Set P6_SHOTS to a folder to keep one screenshot per group and viewport (for the owner's before-and-after page).
 */
import { expect, test, type Page } from '@playwright/test';
import { countControls } from './controls';
import { pastOnboarding, watchPage } from './helpers';

const SHOTS = process.env['P6_SHOTS'];

/** The chrome caps per group (plan P6 targets; the tab bar's five tabs included). */
const CAPS: Record<'general' | 'troops' | 'battlefield' | 'emotes', { phone: number; desk: number }> = {
  // phone: 4 groups, 7 part tabs, Shuffle, 5 tabs (Undo only after a change); desk shows more part tabs side by side
  general: { phone: 18, desk: 22 },
  troops: { phone: 9, desk: 9 },
  // Flags and Decorations: 4 groups, 4 segments, 5 tabs. Bases and Backdrops add their age row (reported).
  battlefield: { phone: 13, desk: 13 },
  emotes: { phone: 11, desk: 11 },
};

async function openCustomize(page: Page): Promise<void> {
  await pastOnboarding(page);
  await expect(page.getByTestId('play').first()).toBeVisible({ timeout: 30_000 });
  await page.getByTestId('tab-customize').first().click();
  await expect(page.getByTestId('cust-general')).toBeVisible({ timeout: 30_000 });
}

async function chrome(page: Page): Promise<{ chrome: number; labels: string[] }> {
  await page.waitForTimeout(400);
  const r = await page.evaluate(countControls, null);
  return { chrome: r.chrome, labels: r.chromeLabels };
}

/** Tabs of the strip that are cut by the viewport, or whose label does not fit its tab. */
async function clipped(page: Page, strip: string): Promise<string[]> {
  return page.evaluate((sel) => {
    const out: string[] = [];
    for (const el of document.querySelectorAll(`${sel} [role=tab]`)) {
      const r = el.getBoundingClientRect();
      const label = el.querySelector('.ui-tab__label, span:last-child');
      const cut = !!label && label.scrollWidth > label.clientWidth + 1;
      if (r.left < -0.5 || r.right > innerWidth + 0.5 || cut) out.push((el.textContent ?? '').trim());
    }
    return out;
  }, strip);
}

async function shot(page: Page, name: string): Promise<void> {
  if (SHOTS) await page.screenshot({ path: `${SHOTS}/${name}.png` });
}

for (const [vpName, vp] of [
  ['phone', { width: 844, height: 390 }],
  ['desk', { width: 1280, height: 720 }],
] as const) {
  test.describe(`Customize in four groups (${vpName})`, () => {
    test.use({ viewport: vp, hasTouch: vpName === 'phone' });

    test('each group stays under its chrome cap', async ({ page }) => {
      test.setTimeout(120_000);
      const problems = watchPage(page);
      await openCustomize(page);
      const groups = page.locator('[data-testid="cust-groups"] [role=tab]');
      await expect(groups).toHaveCount(4);
      await expect(page.getByTestId('gen-undo')).toHaveCount(0);
      await expect(page.getByTestId('gen-shuffle')).toContainText('Shuffle');
      const general = await chrome(page);
      expect(general.chrome, general.labels.join(', ')).toBeLessThanOrEqual(CAPS.general[vpName]);
      await shot(page, `general_${vpName}`);

      await page.getByTestId('group-troops').click();
      await expect(page.getByTestId('cust-troops')).toBeVisible();
      const troops = await chrome(page);
      expect(troops.chrome, troops.labels.join(', ')).toBeLessThanOrEqual(CAPS.troops[vpName]);
      await shot(page, `troops_${vpName}`);

      await page.getByTestId('group-battlefield').click();
      await expect(page.getByTestId('tab-bases')).toHaveAttribute('aria-selected', 'true');
      await shot(page, `bases_${vpName}`);
      for (const seg of ['flags', 'decorations'] as const) {
        await page.getByTestId(`tab-${seg}`).click();
        const c = await chrome(page);
        expect(c.chrome, `${seg}: ${c.labels.join(', ')}`).toBeLessThanOrEqual(CAPS.battlefield[vpName]);
      }
      await shot(page, `decorations_${vpName}`);
      await page.getByTestId('tab-backdrops').click();
      await shot(page, `backdrops_${vpName}`);

      await page.getByTestId('group-emotes').click();
      await expect(page.getByTestId('tab-emotes')).toHaveAttribute('aria-selected', 'true');
      const emotes = await chrome(page);
      expect(emotes.chrome, emotes.labels.join(', ')).toBeLessThanOrEqual(CAPS.emotes[vpName]);
      await shot(page, `emotes_${vpName}`);
      await page.getByTestId('tab-quotes').click();
      const quotes = await chrome(page);
      expect(quotes.chrome, quotes.labels.join(', ')).toBeLessThanOrEqual(CAPS.emotes[vpName]);
      await shot(page, `quotes_${vpName}`);

      // a group opens on the segment it showed last on this visit
      await page.getByTestId('group-battlefield').click();
      await expect(page.getByTestId('tab-backdrops')).toHaveAttribute('aria-selected', 'true');
      await page.getByTestId('group-emotes').click();
      await expect(page.getByTestId('tab-quotes')).toHaveAttribute('aria-selected', 'true');
      expect(problems.errors).toEqual([]);
    });
  });
}

test.describe('Customize on narrow phones', () => {
  test.use({ hasTouch: true });

  for (const vp of [
    { width: 844, height: 390 },
    { width: 800, height: 360 },
    { width: 667, height: 375 },
  ]) {
    test(`no group or segment tab is cut off at ${vp.width} x ${vp.height}`, async ({ page }) => {
      test.setTimeout(120_000);
      await page.setViewportSize(vp);
      await openCustomize(page);
      expect(await clipped(page, '[data-testid="cust-groups"]')).toEqual([]);
      for (const [group, strip] of [
        ['battlefield', '[data-testid="cust-seg-battlefield"]'],
        ['emotes', '[data-testid="cust-seg-emotes"]'],
      ] as const) {
        await page.getByTestId(`group-${group}`).click();
        await expect(page.locator(strip)).toBeVisible();
        expect(await clipped(page, strip), group).toEqual([]);
        expect(await clipped(page, '[data-testid="cust-groups"]'), group).toEqual([]);
      }
      // General's part tabs: every label shows whole inside its tab (the strip itself scrolls)
      await page.getByTestId('group-general').click();
      const cut = await page.evaluate(() =>
        [...document.querySelectorAll('[data-testid="gen-tabs"] [role=tab]')]
          .filter((el) => {
            const s = el.querySelector('span:last-child');
            return !!s && (s.scrollWidth > s.clientWidth + 1 || s.getBoundingClientRect().right > el.getBoundingClientRect().right + 0.5);
          })
          .map((el) => el.textContent ?? ''),
      );
      expect(cut).toEqual([]);
      // every group, segment and part tab keeps a hit area of at least 44 px
      const small = await page.evaluate(() =>
        [...document.querySelectorAll('[data-testid="cust-groups"] [role=tab], [data-testid="gen-tabs"] [role=tab], [data-testid="gen-shuffle"]')]
          .map((el) => ({ t: (el.textContent ?? '').trim(), r: el.getBoundingClientRect() }))
          .filter((x) => x.r.width < 44 || x.r.height < 44)
          .map((x) => `${x.t} ${Math.round(x.r.width)}x${Math.round(x.r.height)}`),
      );
      expect(small).toEqual([]);
    });
  }
});

test.describe('Customize › General: Undo after a change', () => {
  test.use({ viewport: { width: 844, height: 390 }, hasTouch: true });

  test('Undo appears after a part is picked and goes once the look is back', async ({ page }) => {
    test.setTimeout(120_000);
    await openCustomize(page);
    await expect(page.getByTestId('gen-undo')).toHaveCount(0);
    const tiles = page.locator('[data-testid="gen-grid"] [data-testid^="gen-part-"]:not(.is-on):not(.is-locked)');
    await tiles.first().click();
    await expect(page.getByTestId('gen-undo')).toBeVisible();
    await page.getByTestId('gen-undo').click();
    await expect(page.getByTestId('gen-undo')).toHaveCount(0);
  });
});
