/**
 * Item 61, package P5 (findings 7, 13, 19), on the dev screen gallery at phone landscape (844x390) and desktop
 * (1280x720): chrome caps for the Capsules tab, Progress and Settings (measured with `controls.ts`, the counter of
 * `docs/design-history/item61/baseline.jsonl`), the shelf's whole tiles, Swap's two taps, the Settings panels and
 * what Settings shows above the fold on a phone, and a 44 px hit area on every new control.
 */
import { expect, test, type Locator, type Page } from '@playwright/test';
import { controlsOf } from './controls';
import { watchPage } from './helpers';

const VIEWPORTS = [
  { width: 844, height: 390 },
  { width: 1280, height: 720 },
] as const;

async function open(page: Page, hash: string, vp: { width: number; height: number }): Promise<void> {
  await page.setViewportSize(vp);
  // a fresh query per visit, so a second hash in the same test reloads the gallery
  await page.goto(`./?dev=1&hold=1&v=${encodeURIComponent(hash)}#screens/${hash}/fill`);
  await page.addStyleTag({ content: '[data-testid=screens-toolbar]{display:none!important}' });
  await page.locator('[data-screen]').first().waitFor({ state: 'visible', timeout: 30_000 });
  await page.waitForTimeout(1200);
}

async function hitAtLeast44(l: Locator): Promise<void> {
  const b = (await l.boundingBox())!;
  expect(b.width, 'hit width').toBeGreaterThanOrEqual(44);
  expect(b.height, 'hit height').toBeGreaterThanOrEqual(44);
}

for (const vp of VIEWPORTS) {
  const size = `${vp.width}x${vp.height}`;
  test.describe(`item 61 P5 at ${size}`, () => {
    test('Capsules tab: 8 chrome with the tab bar, one Odds, at most 5 whole tiles with a "+N"', async ({ page }) => {
      const problems = watchPage(page);
      await open(page, 'capsules-tab/mid', vp);
      const r = await controlsOf(page);
      expect(r.chrome, r.chromeLabels.join(' | ')).toBeLessThanOrEqual(8);
      expect(r.chromeLabels.filter((l) => l === 'Odds')).toHaveLength(1);
      expect(r.tiles, r.tileLabels.join(' | ')).toBeLessThanOrEqual(5);
      await expect(page.getByTestId('odds-open')).toHaveCount(0);
      // whole tiles: every shelf tile sits inside the shelf's box
      const shelf = (await page.getByTestId('tray-drums').boundingBox())!;
      for (const tile of await page.locator('[data-testid="tray-drums"] [data-tile]').all()) {
        const b = (await tile.boundingBox())!;
        expect(b.x).toBeGreaterThanOrEqual(shelf.x - 1);
        expect(b.x + b.width).toBeLessThanOrEqual(shelf.x + shelf.width + 1);
      }
      const more = page.getByTestId('shelf-more');
      await expect(more).toBeVisible();
      await hitAtLeast44(more);
      await more.click();
      await expect(more).toHaveCount(0);
      expect(await page.locator('[data-testid="tray-drums"] [data-tile]').count()).toBeGreaterThan(5);
      // the Sundial's one sentence
      await expect(page.getByTestId('sundial-status')).toHaveText(/win or lose\.$|^Next capsule/);
      expect(problems.errors).toEqual([]);
    });

    test('Progress: at most 5 chrome without the tab bar (6 with the leaderboard), Swap takes two taps', async ({ page }) => {
      await open(page, 'progress/mid', vp);
      let r = await controlsOf(page);
      expect(r.chrome, r.chromeLabels.join(' | ')).toBeLessThanOrEqual(5);
      for (const gone of ['How quests arrive', 'Card Album', 'War Path stars']) expect(r.chromeLabels.join('|')).not.toContain(gone);
      await expect(page.getByTestId('quest-rule')).toBeVisible();
      const swap = page.locator('[data-testid^="quest-reroll-"]').first();
      await expect(swap).toHaveText('Swap');
      await hitAtLeast44(swap);
      await swap.click();
      await expect(swap).toHaveText('Swap? 1 left today');
      await hitAtLeast44(swap);
      // unanswered, it disarms by itself
      await expect(swap).toHaveText('Swap', { timeout: 6_000 });
      await open(page, 'progress-board/mid', vp);
      r = await controlsOf(page);
      expect(r.chrome, r.chromeLabels.join(' | ')).toBeLessThanOrEqual(6);
    });

    test('Settings: four panels (five with the leaderboard), each row in one place', async ({ page }) => {
      await open(page, 'settings/mid', vp);
      const panels = page.locator('.set-grid .ui-panel');
      await expect(panels).toHaveCount(4);
      expect(await panels.evaluateAll((ps) => ps.map((p) => p.getAttribute('data-testid')))).toEqual(['set-audio', 'set-game', 'set-save', 'set-about']);
      await expect(page.getByTestId('odds-overview')).toHaveCount(1);
      if (vp.height <= 480) {
        // the reminder (when due), Sound and the start of Game show without scrolling
        for (const id of ['backup-reminder', 'set-audio', 'set-game']) {
          const b = (await page.getByTestId(id).boundingBox())!;
          expect(b.y, id).toBeLessThan(vp.height - 60);
        }
        const speed = (await page.getByTestId('set-speed').boundingBox())!;
        expect(speed.y + speed.height).toBeLessThanOrEqual(vp.height);
      }
      await open(page, 'settings-board/mid', vp);
      await expect(page.locator('.set-grid .ui-panel')).toHaveCount(5);
      expect(await page.locator('.set-grid .ui-panel').evaluateAll((ps) => ps.map((p) => p.getAttribute('data-testid')))).toEqual([
        'set-audio',
        'set-game',
        'set-save',
        'set-board',
        'set-about',
      ]);
    });
  });
}
