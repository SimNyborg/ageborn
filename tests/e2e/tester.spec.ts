/**
 * The test profile (`?tester=1`, owner request 2026-10-06) on a phone in landscape: pick Everything
 * unlocked, confirm, and the page reloads into Home with the full hub, without `tester=1`, ready to
 * start a Long War battle. Without the flag no dialog shows.
 */
import { expect, test, type Page } from '@playwright/test';
import { loadLog, watchPage } from './helpers';

test.use({ viewport: { width: 844, height: 390 }, hasTouch: true });

/**
 * Confirms the chosen profile, waits for the page's own reload without `tester=1` and for Home after it. It reads the
 * address, not the reload's `load` event, which a slow engine can hold back past 30 s (the CI probe of 2027-01-01,
 * WebKit, one run in three). If the reload never comes, the failure shows what the dialog says ("could not", or still
 * working); if Home never comes, it shows what the new page did since the tap.
 */
async function confirmAndReload(page: Page): Promise<void> {
  const dialog = page.getByTestId('tester-dialog');
  const log = loadLog(page);
  await dialog.getByTestId('tester-confirm').click();
  try {
    await expect
      .poll(async () => (new URL(page.url()).searchParams.has('tester') ? `no reload; the dialog says: ${await dialog.innerText({ timeout: 2000 }).catch(() => 'nothing')}` : 'reloaded'), { timeout: 60_000 })
      .toBe('reloaded');
  } catch (e) {
    // did the page ask for the new address at all, and what is still open? (the CI probe of 2027-01-02, WebKit, about one run in forty)
    throw new Error(`The page did not reload in 60 s.\n${await log.dump()}`, { cause: e });
  }
  try {
    await expect(page.getByTestId('play')).toBeVisible({ timeout: 30_000 });
  } catch (e) {
    const first = await log.dump();
    // a slow page gets there in the end, a hung one never does: say which
    const late = await page.getByTestId('play').waitFor({ state: 'visible', timeout: 20_000 }).then(() => 'Home came after all', () => 'Home never came');
    throw new Error(`Home did not show in 30 s after the reload; 20-30 s later: ${late}.\n${first}`, { cause: e });
  }
}

test.describe('test profile', () => {
  test('Everything unlocked: confirm, reload into the full Home, start a Long War', async ({ page }) => {
    test.setTimeout(120_000);
    const problems = watchPage(page);
    await page.goto('./?tester=1');
    const dialog = page.getByTestId('tester-dialog');
    await expect(dialog).toBeVisible({ timeout: 30_000 });
    await expect(dialog.getByTestId('tester-everything')).toBeVisible();
    await expect(dialog.getByTestId('tester-midGame')).toBeVisible();
    await expect(dialog.getByTestId('tester-cancel')).toBeVisible();

    await dialog.getByTestId('tester-everything').click();
    await expect(dialog.getByTestId('tester-confirm-text')).toHaveText('This replaces the progress saved in this browser. It cannot be undone.');
    await confirmAndReload(page);

    // Home after the reload: no dialog, no onboarding, the whole hub.
    await expect(page.getByTestId('tester-dialog')).toHaveCount(0);
    expect(new URL(page.url()).searchParams.has('tester')).toBe(false);
    await expect(page.getByTestId('home-modes')).toBeVisible();
    await expect(page.getByTestId('home-campaign')).toBeVisible();
    // Item 61: the capsules live on their tab, not on Home.
    await expect(page.getByTestId('capsule-tray')).toHaveCount(0);
    await expect(page.getByTestId('tab-capsules')).toBeVisible();
    // The war length is one chip with a menu: every length open.
    await page.getByTestId('home-format').click();
    const lengths = page.getByTestId('home-format-menu').getByRole('menuitemradio');
    await expect(lengths).toHaveCount(4);
    await expect(page.getByTestId('home-format-menu').locator('.is-locked')).toHaveCount(0);
    await page.keyboard.press('Escape');

    // The save is the test profile, written through the store (it survives the reload).
    const flagged = await page.evaluate(() => Object.keys(localStorage).some((k) => (localStorage.getItem(k) ?? '').includes('tester.profile')));
    expect(flagged).toBe(true);

    // Long War, then Battle: the VS screen and the battle start.
    await page.getByTestId('home-format').click();
    await page.getByTestId('home-format-full').click();
    await expect(page.getByTestId('home-format')).toContainText('Long War');
    await page.getByTestId('play').click();
    await expect(page.getByTestId('battle')).toBeVisible({ timeout: 45_000 });
    expect(problems.errors).toEqual([]);
  });

  test('without the flag no dialog shows; Cancel drops the flag and keeps the save', async ({ page }) => {
    await page.goto('./');
    await expect(page.getByTestId('app')).toBeVisible({ timeout: 30_000 });
    await expect(page.getByTestId('tester-dialog')).toHaveCount(0);
    await page.goto('./?tester=1');
    await expect(page.getByTestId('tester-dialog')).toBeVisible({ timeout: 30_000 });
    await page.getByTestId('tester-cancel').click();
    await expect(page.getByTestId('tester-dialog')).toHaveCount(0);
    expect(new URL(page.url()).searchParams.has('tester')).toBe(false);
    const flagged = await page.evaluate(() => Object.keys(localStorage).some((k) => (localStorage.getItem(k) ?? '').includes('tester.profile')));
    expect(flagged).toBe(false);
  });

  test('Customize › General on a phone: Undo and Shuffle in view, troop portraits drawn', async ({ page }) => {
    test.setTimeout(120_000);
    const problems = watchPage(page);
    await page.goto('./?tester=1');
    const dialog = page.getByTestId('tester-dialog');
    await expect(dialog).toBeVisible({ timeout: 30_000 });
    await dialog.getByTestId('tester-everything').click();
    await confirmAndReload(page);
    await page.getByTestId('tab-customize').click();
    await expect(page.getByTestId('cust-general')).toBeVisible();
    // The creator's tools sit on the preview, inside the viewport and not under the tab bar (item 61: Undo shows
    // only after a change, so a part is picked first).
    await page.locator('[data-testid="gen-grid"] [data-testid^="gen-part-"]:not(.is-on):not(.is-locked)').first().click();
    for (const id of ['gen-undo', 'gen-shuffle']) {
      const hit = await page.evaluate((tid) => {
        const el = document.querySelector(`[data-testid="${tid}"]`);
        if (!el) return false;
        const r = el.getBoundingClientRect();
        const top = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2);
        return r.bottom <= innerHeight && (top === el || el.contains(top));
      }, id);
      expect(hit, id).toBe(true);
    }
    // Portrait tab: a troop tile's picture has a real box (it measured 0 x 0 before the fix). The box is read in the
    // same poll as the element: on a slow engine the tiles' portraits arrive and sharpen while the test reads, and a
    // box read once, a call after the visibility, could name an img that had gone in between (CI's WebKit, 0 wide). A
    // tile whose picture really has no box still fails here, after the poll's time (30 s, as the test's other waits: one
    // read takes seconds on a loaded runner).
    await page.getByTestId('gen-tab-portrait').click();
    const img = page.locator('[data-testid^="portrait-"]:not([data-testid="portrait-face"]) img').first();
    await expect(img).toBeVisible({ timeout: 20_000 });
    await expect
      .poll(
        async () => {
          const box = await img.boundingBox();
          return Math.min(box?.width ?? 0, box?.height ?? 0);
        },
        { timeout: 30_000 },
      )
      .toBeGreaterThan(20);
    expect(problems.errors).toEqual([]);
  });
});
