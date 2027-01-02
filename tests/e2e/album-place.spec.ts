/**
 * R6 battle review, finding 1 (r6-leftovers item 4a): the Card Album keeps its place after a Card detail. Reached by
 * Progress > Feats > Cards, scrolled, a card opened: Back shows the Cards tab with the same card at the same height.
 */
import { expect, test } from '@playwright/test';
import { pastOnboarding, watchPage } from './helpers';

for (const vp of [
  { width: 844, height: 390 },
  { width: 1280, height: 720 },
]) {
  test(`Back from a Card detail finds the album as it was left at ${vp.width}x${vp.height}`, async ({ page }) => {
    test.setTimeout(90_000);
    const problems = watchPage(page);
    await page.setViewportSize(vp);
    await pastOnboarding(page);
    await page.getByTestId('tab-progress').first().click();
    await page.getByTestId('progress-feats').click();
    await page.getByTestId('tab-cards').click();
    await expect(page.getByTestId('dex')).toBeVisible();
    const body = page.locator('[data-screen=collection] .ui-screen__body');
    await body.evaluate((s) => {
      s.scrollTop = 1400;
    });
    await page.waitForTimeout(500);
    // The rows' heights follow the content (a live signature drop changes them), so 1,400 px may leave no whole row
    // inside the window: bring the next row's top to 130 px.
    await body.evaluate((s) => {
      const t = [...s.querySelectorAll<HTMLElement>('[data-tile]')].find((e) => e.getBoundingClientRect().top > 120);
      if (t) s.scrollTop += t.getBoundingClientRect().top - 130;
    });
    await page.waitForTimeout(500);
    const tile = await page.evaluate(() => {
      const t = [...document.querySelectorAll<HTMLElement>('[data-tile]')].find((e) => {
        const r = e.getBoundingClientRect();
        return r.top > 120 && r.bottom < innerHeight - 10;
      });
      return t ? { id: t.dataset['testid']!, top: t.getBoundingClientRect().top } : null;
    });
    expect(tile).not.toBeNull();
    await page.getByTestId(tile!.id).click();
    await expect(page.locator('[data-screen=cardDetail]')).toBeVisible();
    await page.getByTestId('back').click();
    await expect(page.getByTestId('tab-cards')).toHaveAttribute('aria-selected', 'true');
    // the same card at the same height, once the tiles' entrance has settled
    await expect
      .poll(async () => Math.abs(((await page.getByTestId(tile!.id).boundingBox())?.y ?? -999) - tile!.top), { timeout: 5_000 })
      .toBeLessThanOrEqual(4);
    expect(problems.errors).toEqual([]);
  });
}
