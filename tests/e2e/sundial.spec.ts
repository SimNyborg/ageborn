/**
 * The Sundial (DESIGN A6.3, A15.3, A15.13; owner request 2026-09-29, built 2026-09-30), on the dev
 * screen gallery at phone landscape (844x390) and desktop (1280x720):
 * - Home shows no Sundial mark (queue item 49: the Capsules tab in the menu opens the same place and
 *   carries the ready count) and no clock time anywhere.
 * - The Capsules tab shows the dial and one sentence (item 61): "Your next n battles each bring a capsule,
 *   win or lose." ("Full: your next ..." at the cap), or at 0 the next one as a local clock time (never a running countdown); its text changes
 *   at most once a minute.
 * - The one-time notice shows for a save that has it (save v10 sets it for saves that played), in the
 *   Capsules tab only, and closes.
 * - The odds line says "Sundial Capsules".
 */
import { expect, test, type Page } from '@playwright/test';
import { watchPage } from './helpers';

const VIEWPORTS = ['844x390', '1280x720'] as const;

async function open(page: Page, variant: string, vp: string): Promise<void> {
  const [w, h] = vp.split('x').map(Number) as [number, number];
  await page.setViewportSize({ width: w + 40, height: h + 80 });
  await page.goto(`./?dev=1#screens/${variant}/mid/${vp}`);
}

for (const vp of VIEWPORTS) {
  test.describe(`the Sundial at ${vp}`, () => {
    test('Home: no Sundial mark and no time; the Capsules tab carries the ready count and opens the Sundial', async ({ page }) => {
      const problems = watchPage(page);
      await open(page, 'home', vp);
      const tab = page.getByTestId('tab-capsules');
      await expect(tab).toBeVisible({ timeout: 30_000 });
      await expect(page.getByTestId('home-sundial')).toHaveCount(0);
      await expect(tab.locator('[data-badge="ready"]')).toHaveText(/^\d+$/);
      const home = (await page.locator('.ui-root').first().innerText()).replace(/\s+/g, ' ');
      expect(home).not.toContain('Next one');
      expect(home).not.toMatch(/\/34\b/);
      expect(home).not.toMatch(/\b\d{1,2}:\d{2}\b/);
      await tab.click();
      await expect(page.getByTestId('sundial')).toBeVisible();
      expect(problems.errors).toEqual([]);
    });

    test('Capsules tab: the dial and one sentence that is never a countdown', async ({ page }) => {
      await page.clock.install();
      await open(page, 'capsules', vp);
      const card = page.getByTestId('sundial');
      await expect(card).toBeVisible({ timeout: 30_000 });
      await expect(card.locator('svg.sundial-dial')).toBeVisible();
      const line = page.getByTestId('sundial-status');
      await expect(line).toHaveText(/^(Full: your|Your) next (\d+ battles each bring|battle brings) a capsule, win or lose\.$|^Next Sundial capsule (\S+ )?at \d{1,2}[:.]\d{2}( ?[AP]M)?\.$/);
      await expect(line).not.toHaveText(/\d+\s*[hms]\b|\d{1,2}:\d{2}:\d{2}/);
      await expect(card).not.toContainText(/of 34 ready|Next one/);
      // No text in the card changes more than once a minute: count text mutations over 3 minutes.
      await page.evaluate(() => {
        const el = document.querySelector('[data-testid="sundial"]')!;
        const w = window as unknown as { __sundialMutations: number };
        w.__sundialMutations = 0;
        new MutationObserver((list) => {
          if (list.some((m) => m.type === 'characterData' || m.type === 'childList')) w.__sundialMutations += 1;
        }).observe(el, { subtree: true, characterData: true, childList: true });
      });
      await page.clock.runFor(3 * 60_000);
      const n = await page.evaluate(() => (window as unknown as { __sundialMutations: number }).__sundialMutations);
      expect(n).toBeLessThanOrEqual(3);
    });

    test('the one-time notice sits in the Capsules tab and closes', async ({ page }) => {
      await open(page, 'capsules-sundial', vp);
      const notice = page.getByTestId('sundial-notice');
      await expect(notice).toBeVisible({ timeout: 30_000 });
      await expect(notice).toContainText('one every 5 hours, up to 34');
      await page.getByTestId('sundial-notice-close').click();
      // The preview services only log the close; the real app clears the flag (unit-tested).
      await open(page, 'capsules', vp);
      await expect(page.getByTestId('sundial')).toBeVisible({ timeout: 30_000 });
      await expect(page.getByTestId('sundial-notice')).toHaveCount(0);
    });

    test('the odds line says "Sundial Capsules"', async ({ page }) => {
      await open(page, 'capsules', vp);
      // item 61: the stage's Odds button is the tab's one Odds entry
      await page.getByTestId('odds-open-stage').click();
      await expect(page.getByTestId('odds-aeon-line')).toHaveText(/in every 200 Sundial Capsules\.$/, { timeout: 10_000 });
    });
  });
}
