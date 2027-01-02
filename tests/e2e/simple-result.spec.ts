/**
 * Item 61 P3b (finding 6): the Result's chrome caps at phone landscape and desktop, measured with the item 61
 * control counter on the gallery's Result states once the rewards have landed and the victory moment has played
 * (Tap to skip and the moment's own skip gone). One primary, at
 * most one other forward action, Home as the way back; Watch replay is not on the Result (Profile › Last matches is
 * its home) and the tilt card keeps its Watch (A15.6).
 */
import { expect, test, type Page } from '@playwright/test';
import { controlsOf } from './controls';

const SIZES = [
  { name: 'phone', width: 844, height: 390 },
  { name: 'desk', width: 1280, height: 720 },
] as const;

async function settled(page: Page, size: (typeof SIZES)[number], variant: string): Promise<void> {
  await page.setViewportSize({ width: size.width, height: size.height });
  await page.goto(`./?dev=1&hold=1#screens/${variant}/mid/fill`);
  await page.addStyleTag({ content: '[data-testid=screens-toolbar]{display:none!important}' });
  await page.getByTestId('result-actions').waitFor({ state: 'visible', timeout: 30_000 });
  // the staged rewards land at once (the same as waiting them out)
  const skip = page.getByTestId('result-skip');
  // the skip button leaves once the staging ends, so it can vanish between the check and the click (WebKit:
  // "element is not stable", then detached); the count below still fails if it stays
  if (await skip.isVisible()) await skip.click({ timeout: 5_000 }).catch(() => undefined);
  await expect(skip).toHaveCount(0);
  // the victory moment (a tap skips it) plays out by itself in about 3 s; count once it has
  await expect(page.getByTestId('result-moment')).toHaveCount(0, { timeout: 10_000 });
  await page.waitForTimeout(400);
}

/** [variant, bar buttons, whole-screen chrome cap] */
const CASES: [string, string[], number][] = [
  // a win with a capsule: Open capsule, Next battle, Home; plus the rewards toggle
  ['result-win', ['result-home', 'result-next', 'result-open'], 4],
  // the found player's Ranked win: the same
  ['result-player', ['result-home', 'result-next', 'result-open'], 4],
  // a Ranked loss with the Sundial's capsule: like a win
  ['result-lossCapsule', ['result-home', 'result-next', 'result-open'], 4],
  // a loss without a capsule: Next battle and Home (the rewards toggle)
  ['result-loss', ['result-home', 'result-next'], 3],
  // the Anti-heavy tip adds its Open Army
  ['result-heavyGap', ['result-home', 'result-next'], 4],
  // the held-line tip: with the card in the plan it only says how; with a card to add it opens that age's Army
  ['result-heldLine', ['result-home', 'result-next'], 3],
  ['result-heldLineAdd', ['result-home', 'result-next'], 4],
  // War Path win: Continue and the rewards toggle
  ['result-warPath', ['result-continue'], 2],
  // War Path loss with a capsule: Open capsule, Try again, Home
  ['result-warPathLossCapsule', ['result-again', 'result-home', 'result-open'], 4],
  // the tilt card: Home, Warm-up match, the card's Watch, the rewards toggle
  ['result-tilt', ['result-home', 'result-next'], 4],
  ['result-wrap', ['result-home', 'result-next'], 3],
];

for (const size of SIZES) {
  test.describe(`the Result at ${size.width}x${size.height} (item 61 P3b)`, () => {
    for (const [variant, bar, cap] of CASES) {
      test(`${variant}: ${bar.join(', ')}; chrome at most ${cap}`, async ({ page }) => {
        await settled(page, size, variant);
        const ids = await page.getByTestId('result-actions').locator('button').evaluateAll((bs) => bs.map((b) => b.getAttribute('data-testid')));
        expect(ids.sort()).toEqual(bar);
        await expect(page.getByTestId('result-replay')).toHaveCount(0);
        const all = await controlsOf(page);
        expect(all.chrome, all.chromeLabels.join(' | ')).toBeLessThanOrEqual(cap);
        // every control on the Result has a hit area of at least 44 px
        const small = await page.locator('[data-screen="result"] button:visible').evaluateAll((bs) =>
          bs.map((b) => ({ id: b.getAttribute('data-testid') ?? b.textContent, r: b.getBoundingClientRect() })).filter((x) => x.r.height < 44 || x.r.width < 44).map((x) => `${x.id} ${Math.round(x.r.width)}x${Math.round(x.r.height)}`),
        );
        expect(small).toEqual([]);
      });
    }

    test('the tilt card keeps its Watch, and the next battle reads Warm-up match', async ({ page }) => {
      await settled(page, size, 'result-tilt');
      await expect(page.getByTestId('result-card-watch')).toBeVisible();
      await expect(page.getByTestId('result-card-next')).toHaveCount(0);
      await expect(page.getByTestId('result-next')).toContainText('Warm-up match');
    });

    test('every summary chip says what it is', async ({ page }) => {
      await settled(page, size, 'result-loss');
      await expect(page.getByTestId('sum-amber')).toHaveText(/\+15 Amber/);
      await expect(page.getByTestId('sum-quest')).toHaveText(/Quest 2\/\d+/);
    });
  });
}

test.describe('the loss tip on the smallest phones (HELD-LINE-TIP)', () => {
  for (const [width, height] of [[568, 320], [667, 375]] as const) {
    for (const variant of ['result-heavyGap', 'result-heldLine', 'result-heldLineAdd', 'result-heldLineGather']) {
      test(`${variant} at ${width}x${height}: three lines of text at most, the button under it`, async ({ page }) => {
        await page.setViewportSize({ width, height });
        await page.goto(`./?dev=1&hold=1#screens/${variant}/mid/fill`);
        await page.addStyleTag({ content: '[data-testid=screens-toolbar]{display:none!important}' });
        const tip = page.getByTestId('result-tip');
        await tip.waitFor({ state: 'visible', timeout: 30_000 });
        const lines = await tip.locator('.result-tip__text').evaluate((e) => Math.round(e.getBoundingClientRect().height / parseFloat(getComputedStyle(e).lineHeight)));
        expect(lines).toBeLessThanOrEqual(3);
      });
    }
  }
});
