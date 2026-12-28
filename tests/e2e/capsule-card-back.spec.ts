/**
 * Item 61 (R6 flows review, finding 5): a card's tile on the capsule summary opens its Card detail, and Back from
 * there returns to the summary with its buttons, not to the screen under it. Any other way out of the card forgets the
 * summary (covered by `src/app/test/capsuleFlow.test.ts`).
 *
 * The real app (`?dev=1&game=1`), past the onboarding, with one waiting Bronze capsule of known contents.
 */
import { expect, test, type Page } from '@playwright/test';
import { pastOnboarding, watchPage } from './helpers';

async function withOneCapsule(page: Page): Promise<void> {
  await pastOnboarding(page);
  await page.evaluate(() => {
    type Save = { capsules: { pending: unknown[] } };
    const c = (window as unknown as { __agebornDev: { controller: { save: { peek(): Save }; setSave(s: Save, o?: object): void } } }).__agebornDev.controller;
    const s = c.save.peek();
    const capsule = {
      id: 'e2e-back-1',
      kind: 'win',
      tier: 'bronze',
      startTier: 'bronze',
      scriptIndex: null,
      age: null,
      contents: {
        stacks: [
          { card: 'bonker', rarity: 'common', copies: 4, isNew: false, foil: 'none', dust: 0 },
          { card: 'pebbler', rarity: 'common', copies: 3, isNew: false, foil: 'none', dust: 0 },
        ],
        amber: 20,
        dust: 0,
        skin: null,
      },
      createdAt: 0,
    };
    c.setSave({ ...s, capsules: { ...s.capsules, pending: [capsule] } }, { immediate: true });
  });
}

/** Skips the show to its summary (Skip leaves as the summary comes, so the clicks are forced and bounded). */
async function toSummary(page: Page): Promise<void> {
  await expect(page.getByTestId('capsule-screen')).toBeVisible({ timeout: 30_000 });
  await expect
    .poll(
      async () => {
        const skip = page.getByTestId('capsule-skip');
        if (await skip.isVisible()) await skip.click({ force: true, timeout: 10_000 }).catch(() => undefined);
        return page.getByTestId('capsule-summary').isVisible();
      },
      { timeout: 90_000, intervals: [300] },
    )
    .toBe(true);
}

test('Back from a card opened on the capsule summary returns to the summary, buttons and all', async ({ page }) => {
  test.setTimeout(180_000);
  const problems = watchPage(page);
  await page.setViewportSize({ width: 844, height: 390 });
  await withOneCapsule(page);
  await page.getByTestId('tab-capsules').first().click();
  await page.getByTestId('open-one').click();
  await toSummary(page);
  const tile = page.locator('[data-testid=capsule-summary-item][data-card=bonker]');
  // the tiles wake once the run of taps that skipped the show is over
  await expect(tile).toHaveAttribute('data-armed', 'true', { timeout: 10_000 });
  await tile.click();
  await expect(page.getByTestId('capsule-screen')).toHaveCount(0);
  await expect(page.locator('[data-screen=cardDetail]')).toBeVisible();
  await page.getByTestId('back').click();
  // the same summary, opened at once (no show again), with its Done
  await expect(page.getByTestId('capsule-summary')).toBeVisible({ timeout: 10_000 });
  await expect(page.getByTestId('capsule-skip')).toHaveCount(0);
  await expect(page.locator('[data-testid=capsule-summary-item][data-card=bonker]')).toBeVisible();
  await expect(page.getByTestId('capsule-done')).toBeVisible();
  await page.getByTestId('capsule-done').click();
  await expect(page.getByTestId('capsule-screen')).toHaveCount(0);
  await expect(page.getByTestId('caps-stage')).toBeVisible();
  expect(await page.evaluate(() => localStorage.getItem('ageborn.capsuleShow'))).toBeNull();
  expect(problems.errors).toEqual([]);
});
