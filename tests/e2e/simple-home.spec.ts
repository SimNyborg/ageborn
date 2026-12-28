/**
 * Item 61, P2 (findings 3 and 9; docs/design-history/item61/simplicity-plan.md): Home, the Modes panel and the
 * Skirmish setup stay simple. The chrome counts (`controls.ts`: buttons and other controls that are not content
 * tiles) are capped at the plan's targets on a phone in landscape (844 x 390) and on a desktop (1280 x 720), so a
 * later change that adds a button to these screens has to raise the cap on purpose. The baseline before item 61 is
 * `docs/design-history/item61/baseline.jsonl`.
 */
import { expect, test, type Page } from '@playwright/test';
import { controlsOf } from './controls';

const VPS = [
  { name: '844x390', width: 844, height: 390 },
  { name: '1280x720', width: 1280, height: 720 },
] as const;

/** A dev gallery screen with the toolbar hidden, so only the game's own controls count. */
async function open(page: Page, vp: { width: number; height: number }, hash: string): Promise<void> {
  await page.setViewportSize({ width: vp.width, height: vp.height });
  await page.goto(`./?dev=1&hold=1#screens/${hash}/fill`);
  await page.addStyleTag({ content: '[data-testid=screens-toolbar]{display:none!important}' });
  await page.locator('[data-screen]').first().waitFor({ state: 'visible', timeout: 30_000 });
  await page.waitForTimeout(1200);
}

/** Home in each mode, and the War Path card's own unlock visit: the plan's targets (baseline in the comment). */
const HOME_CAPS: { variant: string; cap: number }[] = [
  { variant: 'home/mid', cap: 17 }, // Ranked, 20
  { variant: 'home-ladderAi/mid', cap: 17 }, // new mode
  { variant: 'home-quick/mid', cap: 17 }, // 18
  { variant: 'home-daily/mid', cap: 17 }, // 19
  { variant: 'home-last/mid', cap: 17 }, // 21
  { variant: 'home-skirmish/mid', cap: 17 }, // 17
  { variant: 'home-campaign/mid', cap: 16 }, // 19 + 4 tiles: the capsule slots left Home
];

for (const vp of VPS) {
  test.describe(`simple Home at ${vp.name} (item 61)`, () => {
    for (const { variant, cap } of HOME_CAPS) {
      test(`${variant}: at most ${cap} chrome controls, no capsule slots, one Battle`, async ({ page }) => {
        await open(page, vp, variant);
        const r = await controlsOf(page);
        expect(r.chrome, r.chromeLabels.join(' | ')).toBeLessThanOrEqual(cap);
        await expect(page.getByTestId('capsule-tray')).toHaveCount(0);
        await expect(page.getByTestId('play')).toHaveCount(1);
      });
    }

    test('the Modes panel: Close and five plain rows, nothing else', async ({ page }) => {
      await open(page, vp, 'home/mid');
      await page.getByTestId('home-modes').click();
      const sheet = page.getByTestId('modes-sheet');
      await expect(sheet).toBeVisible();
      await page.waitForTimeout(600);
      const r = await controlsOf(page, '[data-testid="modes-sheet"]');
      expect(r.chrome, r.chromeLabels.join(' | ')).toBeLessThanOrEqual(6);
      await expect(sheet.locator('.md-card')).toHaveCount(5);
      await expect(page.getByTestId('modes-all')).toHaveCount(0);
      // All five rows are in view without a scroll (item 61 review), each a full-size target.
      for (const card of await sheet.locator('.md-card').all()) {
        const b = (await card.boundingBox())!;
        expect(b.y + b.height).toBeLessThanOrEqual(vp.height);
        expect(b.height).toBeGreaterThanOrEqual(44);
      }
    });

    test('the war length chip opens one small menu; Escape closes it and gives the focus back', async ({ page }) => {
      await open(page, vp, 'home/mid');
      const chip = page.getByTestId('home-format');
      await chip.click();
      const menu = page.getByTestId('home-format-menu');
      await expect(menu).toBeVisible();
      await expect(menu.getByRole('menuitemradio')).toHaveCount(4);
      // The menu sits inside the window.
      const box = (await menu.boundingBox())!;
      expect(box.x).toBeGreaterThanOrEqual(0);
      expect(box.y).toBeGreaterThanOrEqual(0);
      expect(box.x + box.width).toBeLessThanOrEqual(vp.width);
      expect(box.y + box.height).toBeLessThanOrEqual(vp.height);
      // Every row is a full-size target.
      for (const row of await menu.getByRole('menuitemradio').all()) expect((await row.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await page.keyboard.press('Escape');
      await expect(menu).toHaveCount(0);
      await expect(chip).toBeFocused();
    });
  });
}

test.describe('the Skirmish setup (item 61)', () => {
  test('1280x720: at most 11 chrome controls in the setup (baseline 14), Play in the action bar', async ({ page }) => {
    await open(page, VPS[1], 'modeSelect/mid');
    const r = await controlsOf(page, '[data-testid="skirmish-setup"]');
    expect(r.found).toBe(true);
    expect(r.chrome, r.chromeLabels.join(' | ')).toBeLessThanOrEqual(11);
    await expect(page.getByTestId('skirmish-start')).toBeVisible();
  });

  // Replaces ui-budget's UA-01 rows for the old Mode select cards: every picker button of the setup can be hit.
  for (const vp of [
    { name: '667x375', width: 667, height: 375 },
    { name: '844x390', width: 844, height: 390 },
    { name: '844x340', width: 844, height: 340 },
    { name: '800x360', width: 800, height: 360 },
    { name: '1280x720', width: 1280, height: 720 },
  ]) {
    test(`${vp.name}: every difficulty and length button can be hit, and Play is on screen`, async ({ page }) => {
      await open(page, vp, 'modeSelect/mid');
      const res = await page.evaluate(() => {
        const out: { seg: string; text: string; hit: boolean; w: number; h: number }[] = [];
        for (const seg of ['skirmish-difficulty', 'skirmish-format']) {
          for (const b of document.querySelectorAll<HTMLElement>(`[data-testid="${seg}"] [role="radio"]`)) {
            b.scrollIntoView({ block: 'nearest', inline: 'nearest' });
            const r = b.getBoundingClientRect();
            const el = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
            out.push({ seg, text: (b.textContent ?? '').trim(), hit: !!el && (el === b || b.contains(el)), w: b.offsetWidth, h: b.offsetHeight });
          }
        }
        return out;
      });
      expect(res.length).toBeGreaterThanOrEqual(8);
      // Width as well as height (item 61 review: Easy and Hard were 30 px wide).
      expect(res.filter((x) => !x.hit || x.h < 44 || x.w < 44)).toEqual([]);
      const play = (await page.getByTestId('skirmish-start').boundingBox())!;
      expect(play.y + play.height).toBeLessThanOrEqual(vp.height);
    });
  }
});
