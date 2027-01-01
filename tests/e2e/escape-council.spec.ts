/**
 * R6 leftovers review round 2, finding 1: in the app's own battle (onboarding match 2), the Escape that closes the War
 * Council must not also pause; the next Escape pauses, and one more resumes (item 5).
 */
import { expect, test } from '@playwright/test';
import { watchPage } from './helpers';

for (const vp of [
  { width: 844, height: 390 },
  { width: 1280, height: 720 },
]) {
  test(`match 2: Escape closes the Council without pausing, then pauses and resumes at ${vp.width}x${vp.height}`, async ({ page }) => {
    test.setTimeout(120_000);
    const problems = watchPage(page);
    await page.setViewportSize(vp);
    await page.goto('./?dev=1&game=1');
    await page.waitForFunction(() => (window as unknown as { __agebornDev?: unknown }).__agebornDev !== undefined, null, { timeout: 30_000 });
    await page.evaluate(() => {
      type Save = { tutorial: { step: number }; matchesPlayed: number };
      const c = (window as unknown as { __agebornDev: { controller: { save: { peek(): Save }; setSave(s: Save, o?: object): void; startOnboardingMatch(): unknown } } })
        .__agebornDev.controller;
      const s = c.save.peek();
      c.setSave({ ...s, tutorial: { ...s.tutorial, step: 2 }, matchesPlayed: 1 }, { immediate: true });
      c.startOnboardingMatch();
    });
    const council = page.getByTestId('hud-council');
    await expect(council).toBeVisible({ timeout: 60_000 });
    await council.click();
    await expect(page.getByTestId('hud-council-sheet')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.getByTestId('hud-council-sheet')).toHaveCount(0);
    await page.waitForTimeout(300);
    await expect(page.getByTestId('pause')).toHaveCount(0);
    await page.keyboard.press('Escape');
    await expect(page.getByTestId('pause')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.getByTestId('pause')).toHaveCount(0);
    expect(problems.errors).toEqual([]);
  });
}
