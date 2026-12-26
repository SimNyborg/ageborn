/**
 * The Card Album's age chips (polish-fix 3): the first jump right after the album opens lands on the tapped age.
 * The sections render lazily (`content-visibility`), and a never-drawn section counted as its 420 px placeholder,
 * so at 844 x 390 the first tap on Industrial left Medieval lit and Gunpowder at the top. A jump now lays the
 * sections out for real first (CardDex, `albumJump`), and again after a filter changes them.
 */
import { expect, test, type Page } from '@playwright/test';
import { pastOnboarding, requireFlow, watchPage } from './helpers';

/** Each age section's top relative to the sticky bar's bottom, in px. */
function sectionTops(page: Page): Promise<Record<string, number>> {
  return page.evaluate(() => {
    const bar = document.querySelector('[data-testid="dex-bar"]')!.getBoundingClientRect().bottom;
    const out: Record<string, number> = {};
    for (const s of Array.from(document.querySelectorAll<HTMLElement>('[data-dex-age]'))) out[s.dataset['dexAge']!] = Math.round(s.getBoundingClientRect().top - bar);
    return out;
  });
}

async function expectAt(page: Page, age: string): Promise<void> {
  // the smooth scroll settles: the tapped age ends right under the bar, and its chip is lit
  await expect.poll(async () => Math.abs((await sectionTops(page))[age] ?? 9999), { timeout: 5_000 }).toBeLessThanOrEqual(24);
  await expect(page.locator('.dex-chip.is-on')).toHaveAttribute('data-dex-chip', age);
}

async function openAlbum(page: Page, viewport: { width: number; height: number }): Promise<void> {
  await page.setViewportSize(viewport);
  await pastOnboarding(page);
  await expect(page.locator('[data-screen="home"]')).toBeVisible({ timeout: 20_000 });
  await page.getByTestId('tab-progress').click();
  await page.getByTestId('progress-album').click();
  await expect(page.getByTestId('dex')).toBeVisible();
}

// Two tests per size (fix-album round 3): the opening jumps, and a filter's re-measure. As one test, a boot, six jumps
// and a filter shared one 30 s budget, which a loaded CI WebKit ran out of; every check is still made.
for (const viewport of [
  { width: 844, height: 390 },
  { width: 1280, height: 720 },
]) {
  test(`the first age-chip jump after the album opens lands on that age (${viewport.width}x${viewport.height})`, async ({ page }) => {
    requireFlow('boot');
    const problems = watchPage(page);
    await openAlbum(page, viewport);
    for (const age of ['industrial', 'future', 'bronze', 'gunpowder']) {
      await page.getByTestId(`dex-chip-${age}`).click();
      await expectAt(page, age);
    }
    // the measuring pass lets go: the sections are lazy again
    await expect(page.locator('.dex.is-measuring')).toHaveCount(0);
    expect(problems.errors).toEqual([]);
  });

  test(`after a filter changes the sections, the next age-chip jump measures again and lands (${viewport.width}x${viewport.height})`, async ({ page }) => {
    requireFlow('boot');
    const problems = watchPage(page);
    await openAlbum(page, viewport);
    // a first jump measures the sections as they are
    await page.getByTestId('dex-chip-industrial').click();
    await expectAt(page, 'industrial');
    // a filter changes what the sections hold: the next jump measures again and still lands
    await page.getByTestId('dex-own').getByText('Missing').click();
    for (const age of ['cosmic', 'medieval']) {
      await page.getByTestId(`dex-chip-${age}`).click();
      await expectAt(page, age);
    }
    await expect(page.locator('.dex.is-measuring')).toHaveCount(0);
    expect(problems.errors).toEqual([]);
  });
}
