/**
 * The founder reward in a real browser (queue item 35; design `docs/design-history/item35-founder-reward.md` 6.4-6.6;
 * the e2e that `docs/reports/cloud-founder35.md` left open). The founder switch (`content.founder.phase`) stays off in
 * the live game, so this drives the production build's screen previews: `?dev=1&founder=1#screens/founder-*` shows
 * every screen with the switch on (`founderPreview`), the way the launch build will, and the same pages without
 * `&founder=1` are the live game's content. The unit tests (`src/ui/screens/test/founder.test.tsx`) hold the rules;
 * this proves the lazy founder pack loads in the built bundle and that each surface works and fits on screen:
 *
 * - switch off: no welcome, wall, Result step or About line, even for a save that carries a founder field;
 * - the welcome comes up over Home, fits the screen, and Play or its close button closes it;
 * - Profile's card shows the wall; at three hands Pick opens the sheet, and taking a skin closes it and the button goes;
 * - the Result step shows the hand pressed onto the wall with its looks: Wear it puts them on (hand 2), and the pick
 *   from the step shows the chosen skin where the button was (hand 3);
 * - Settings › About has the founder line.
 *
 * At 844x390 (phone landscape) and 1280x720, with no page errors.
 */
import { expect, test, type Locator, type Page } from '@playwright/test';
import { watchPage, type PageProblems } from './helpers';

const SIZES = [
  { name: 'phone', width: 844, height: 390 },
  { name: 'desk', width: 1280, height: 720 },
] as const;

/** Opens a screen preview fresh (a hash change alone keeps the page that is there), with or without the switch. */
async function open(page: Page, variant: string, founder = true): Promise<void> {
  await page.goto(`./?dev=1${founder ? '&founder=1' : ''}#screens/${variant}`);
  await page.reload();
  await page.addStyleTag({ content: '[data-testid=screens-toolbar]{display:none!important}' });
}

/** The element lies wholly inside the viewport (nothing cut off at any edge). */
async function onScreen(page: Page, el: Locator): Promise<void> {
  const box = await el.boundingBox();
  const vp = page.viewportSize()!;
  expect(box, 'element has a box').not.toBeNull();
  expect(box!.x).toBeGreaterThanOrEqual(-1);
  expect(box!.y).toBeGreaterThanOrEqual(-1);
  expect(box!.x + box!.width).toBeLessThanOrEqual(vp.width + 1);
  expect(box!.y + box!.height).toBeLessThanOrEqual(vp.height + 1);
}

/** Every visible button inside `el` has a hit area of at least 44 px. */
async function bigEnough(el: Locator): Promise<void> {
  const small = await el.locator('button:visible').evaluateAll((bs) =>
    bs.map((b) => ({ id: b.getAttribute('data-testid') ?? b.textContent, r: b.getBoundingClientRect() })).filter((x) => x.r.height < 44 || x.r.width < 44).map((x) => `${x.id} ${Math.round(x.r.width)}x${Math.round(x.r.height)}`),
  );
  expect(small).toEqual([]);
}

/** Lets the staged rewards land at once, as the other Result specs do. */
async function landRewards(page: Page): Promise<void> {
  await page.getByTestId('result-actions').waitFor({ state: 'visible', timeout: 30_000 });
  const skip = page.getByTestId('result-skip');
  // the skip button leaves once the staging ends, so it can vanish between the check and the click (WebKit:
  // "element is not stable", then detached); the count below still fails if it stays
  if (await skip.isVisible()) await skip.click({ timeout: 5_000 }).catch(() => undefined);
  await expect(skip).toHaveCount(0);
}

/** In the open pick sheet (the first skin comes chosen), chooses the second, takes it, and the sheet closes. */
async function pickASkin(page: Page): Promise<void> {
  const sheet = page.getByTestId('founder-pick');
  await expect(sheet).toBeVisible();
  const take = page.getByTestId('founder-pick-take');
  await expect(take).toBeEnabled();
  const before = await take.textContent();
  const options = page.getByTestId('founder-pick-list').locator('[data-testid^="founder-pick-"]');
  expect(await options.count()).toBeGreaterThan(1);
  await options.nth(1).click();
  // Take names the skin that is chosen
  await expect(take).not.toHaveText(before ?? '');
  await take.click();
  await expect(sheet).toHaveCount(0);
}

for (const size of SIZES) {
  test.describe(`the founder reward at ${size.width}x${size.height}`, () => {
    test.use({ viewport: { width: size.width, height: size.height } });

    // The shared watcher: page errors and console errors, minus the browser's noise while a preview navigates away
    // (each test opens two previews; WebKit reports the aborted worker and stylesheet loads, R6's CI).
    let problems: PageProblems;
    test.beforeEach(({ page }) => {
      problems = watchPage(page);
    });
    test.afterEach(() => {
      expect(problems.errors).toEqual([]);
    });

    test('with the switch off (the live game) no founder surface shows', async ({ page }) => {
      await open(page, 'founder-welcome', false);
      await expect(page.locator('[data-screen="home"]')).toBeVisible({ timeout: 30_000 });
      await expect(page.getByTestId('founder-welcome')).toHaveCount(0);

      await open(page, 'founder-profile-3', false);
      await expect(page.locator('[data-screen="profile"]')).toBeVisible({ timeout: 30_000 });
      await expect(page.getByTestId('profile-founder')).toHaveCount(0);
      await expect(page.getByTestId('founder-wall')).toHaveCount(0);

      await open(page, 'founder-settings', false);
      await expect(page.getByTestId('set-about')).toBeVisible({ timeout: 30_000 });
      await expect(page.getByTestId('about-founder')).toHaveCount(0);
    });

    test('the welcome comes up over Home, fits, and Play closes it', async ({ page }) => {
      await open(page, 'founder-welcome');
      const welcome = page.getByTestId('founder-welcome');
      await expect(welcome).toBeVisible({ timeout: 30_000 });
      await page.waitForTimeout(800); // its entrance settles
      await onScreen(page, welcome);
      await bigEnough(welcome);
      await expect(page.getByTestId('founder-welcome-close')).toBeVisible();
      await page.getByTestId('founder-welcome-play').click();
      await expect(welcome).toHaveCount(0);
      await expect(page.locator('[data-screen="home"]')).toBeVisible();
    });

    test('the welcome also closes with its close button', async ({ page }) => {
      // On short landscape screens the wall picture lies over the close button and takes its taps; the fix (one CSS
      // line in founder.css, not this package's file) is asked for in docs/requests/ship-ready-founder-welcome-close.md.
      // Until it lands this is an expected failure there, and Playwright reports it the moment it starts passing.
      test.fail(size.name === 'phone', 'docs/requests/ship-ready-founder-welcome-close.md');
      await open(page, 'founder-welcome');
      const welcome = page.getByTestId('founder-welcome');
      await expect(welcome).toBeVisible({ timeout: 30_000 });
      await page.getByTestId('founder-welcome-close').click({ timeout: 5_000 });
      await expect(welcome).toHaveCount(0);
    });

    test('Profile shows the wall, and at three hands the skin pick owns a skin', async ({ page }) => {
      await open(page, 'founder-profile-2');
      const card = page.getByTestId('profile-founder');
      await expect(card).toBeVisible({ timeout: 30_000 });
      await expect(page.getByTestId('founder-wall')).toBeVisible();
      await expect(page.getByTestId('founder-next')).toBeVisible();
      await expect(page.getByTestId('founder-pick-open')).toHaveCount(0);

      await open(page, 'founder-profile-3');
      await expect(page.getByTestId('profile-founder')).toBeVisible({ timeout: 30_000 });
      const pick = page.getByTestId('founder-pick-open');
      await pick.scrollIntoViewIfNeeded();
      await expect(pick).toBeVisible();
      await pick.click();
      await bigEnough(page.getByTestId('founder-pick'));
      await pickASkin(page);
      await expect(page.getByTestId('founder-pick-open')).toHaveCount(0);

      // the info button explains the wall
      await page.getByTestId('founder-info').click();
      await expect(page.getByTestId('founder-info-modal')).toBeVisible();
    });

    test('the Result step for hand 2: the hand, its looks, and Wear it puts them on', async ({ page }) => {
      await open(page, 'founder-result-2');
      await landRewards(page);
      const step = page.getByTestId('reward-founder-2');
      await step.scrollIntoViewIfNeeded();
      await expect(step).toBeVisible();
      await expect(page.getByTestId('reward-founder-wall')).toBeVisible();
      await expect(page.getByTestId('reward-founder-gift')).toBeVisible();
      await page.waitForTimeout(600); // the gift pops in
      const wear = page.getByTestId('reward-founder-wear');
      await expect(wear).toBeVisible();
      await wear.click();
      await expect(wear).toHaveCount(0);
      await expect(page.getByTestId('reward-founder-worn')).toBeVisible();
    });

    test('the Result step for hand 3: the pick from the step shows the chosen skin', async ({ page }) => {
      await open(page, 'founder-result-3');
      await landRewards(page);
      const step = page.getByTestId('reward-founder-3');
      await step.scrollIntoViewIfNeeded();
      await expect(step).toBeVisible();
      await page.waitForTimeout(600);
      const pick = page.getByTestId('reward-founder-pick');
      await expect(pick).toBeVisible();
      await pick.click();
      await pickASkin(page);
      await expect(page.getByTestId('reward-founder-pick')).toHaveCount(0);
      await expect(page.getByTestId('reward-founder-chosen')).toBeVisible();
    });

    test('Settings › About has the founder line', async ({ page }) => {
      await open(page, 'founder-settings');
      const line = page.getByTestId('about-founder');
      await expect(line).toBeAttached({ timeout: 30_000 });
      await line.scrollIntoViewIfNeeded();
      await expect(line).toBeVisible();
      await expect(line).not.toHaveText('');
    });
  });
}
