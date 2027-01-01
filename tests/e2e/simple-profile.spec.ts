/**
 * Item 61 P3a (finding 16): Profile at phone landscape and desktop. Chrome at most 4 (Back, the flag, Edit, More
 * stats); the match rows are tiles, so the old per-row Watch replay buttons are checked by test id (none left); the
 * page itself does not scroll (only the match list does, inside its panel); every control keeps a 44 px hit area.
 */
import { expect, test, type Page } from '@playwright/test';
import { controlsOf } from './controls';

const VIEWPORTS = [
  { name: 'phone', width: 844, height: 390 },
  { name: 'desktop', width: 1280, height: 720 },
] as const;

async function open(page: Page, vp: { width: number; height: number }): Promise<void> {
  await page.setViewportSize(vp);
  await page.goto('./?dev=1&hold=1#screens/profile/mid/fill');
  await page.addStyleTag({ content: '[data-testid=screens-toolbar]{display:none!important}' });
  await page.locator('[data-screen="profile"]').waitFor({ state: 'visible', timeout: 30_000 });
  await page.waitForTimeout(1200);
}

for (const vp of VIEWPORTS) {
  test.describe(`Profile at ${vp.name} (item 61)`, () => {
    test('at most 4 chrome controls, rows as tiles, no per-row Watch button', async ({ page }) => {
      await open(page, vp);
      const r = await controlsOf(page);
      expect(r.chrome, r.chromeLabels.join(' | ')).toBeLessThanOrEqual(4);
      expect(r.chromeLabels).toEqual(['Back', expect.stringContaining('Flag Atlas'), 'Edit', 'More stats']);
      expect(r.tiles).toBeGreaterThanOrEqual(3);
      await expect(page.locator('[data-testid^="replay-"]')).toHaveCount(0);
      await expect(page.getByTestId('edit-name-btn')).toHaveCount(0);
    });

    test('the page does not scroll; only the match list scrolls inside its panel', async ({ page }) => {
      await open(page, vp);
      const scrollers = await page.evaluate(() =>
        [...document.querySelectorAll('*')]
          .filter((e) => e.scrollHeight > e.clientHeight + 1 && ['auto', 'scroll'].includes(getComputedStyle(e).overflowY))
          .map((e) => (e.closest('[data-testid="profile-history"]') ? 'history' : e.className.toString())),
      );
      expect(scrollers).toEqual(['history']);
      // the last of the key figures and More stats sit inside the viewport
      for (const id of ['profile-keystats', 'profile-more-toggle']) {
        const box = await page.getByTestId(id).boundingBox();
        expect(box && box.y + box.height <= vp.height, id).toBe(true);
      }
    });

    test('every control has a 44 px hit area; a row opens its replay', async ({ page }) => {
      await open(page, vp);
      const small = await page.evaluate(() =>
        [...document.querySelectorAll('[data-screen="profile"] button, [data-screen="profile"] [role="button"]')]
          .map((e) => ({ e, r: e.getBoundingClientRect() }))
          .filter(({ r }) => r.width > 0 && r.height > 0 && r.bottom > 0 && r.top < window.innerHeight)
          .filter(({ r }) => r.width < 44 || r.height < 44)
          .map(({ e, r }) => `${e.getAttribute('aria-label') ?? e.textContent?.trim()} ${Math.round(r.width)}x${Math.round(r.height)}`),
      );
      expect(small).toEqual([]);
      await expect(page.getByTestId('watch-0')).toHaveAttribute('aria-label', /^Watch replay: /);
    });

    test('Edit and More stats open one tap deeper and close again', async ({ page }) => {
      await open(page, vp);
      await page.getByTestId('profile-edit').click();
      await expect(page.getByTestId('edit-name').locator('input')).toBeVisible();
      await expect(page.getByTestId('edit-look')).toBeVisible();
      await page.keyboard.press('Escape');
      await expect(page.getByTestId('edit-name')).toHaveCount(0);
      await page.getByTestId('profile-more-toggle').click();
      await expect(page.getByTestId('profile-more').getByTestId('profile-tiers')).toBeVisible();
      await page.keyboard.press('Escape');
      await expect(page.getByTestId('profile-more')).toHaveCount(0);
    });
  });
}
