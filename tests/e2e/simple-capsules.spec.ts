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
  { width: 667, height: 375 },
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
    test('Capsules tab: 8 chrome with the tab bar, one Odds, whole tiles (on a phone at most 5 with a "+N")', async ({ page }) => {
      const phone = vp.height <= 480;
      const problems = watchPage(page);
      await open(page, 'capsules-tab/mid', vp);
      const r = await controlsOf(page);
      expect(r.chrome, r.chromeLabels.join(' | ')).toBeLessThanOrEqual(8);
      expect(r.chromeLabels.filter((l) => l === 'Odds')).toHaveLength(1);
      if (phone) expect(r.tiles, r.tileLabels.join(' | ')).toBeLessThanOrEqual(5);
      await expect(page.getByTestId('odds-open')).toHaveCount(0);
      // whole tiles: every shelf tile sits inside the shelf's box
      const shelf = (await page.getByTestId('tray-drums').boundingBox())!;
      for (const tile of await page.locator('[data-testid="tray-drums"] [data-tile]:visible').all()) {
        const b = (await tile.boundingBox())!;
        expect(b.x).toBeGreaterThanOrEqual(shelf.x - 1);
        expect(b.x + b.width).toBeLessThanOrEqual(shelf.x + shelf.width + 1);
      }
      const more = page.getByTestId('shelf-more');
      if (phone) {
        await expect(more).toBeVisible();
        await hitAtLeast44(more);
        await more.click();
        await expect(more).toHaveCount(0);
        // shown all, the row wraps: every tile is on screen, none off to the side
        const box = (await page.getByTestId('tray-drums').boundingBox())!;
        const tiles = await page.locator('[data-testid="tray-drums"] [data-tile]').all();
        expect(tiles.length).toBeGreaterThan(5);
        for (const tile of tiles) {
          const b = (await tile.boundingBox())!;
          expect(b.x + b.width).toBeLessThanOrEqual(box.x + box.width + 1);
        }
      } else {
        // room to wrap: no "+N", every tile shows
        await expect(more).toBeHidden();
        expect(await page.locator('[data-testid="tray-drums"] [data-tile]:visible').count()).toBeGreaterThan(5);
      }
      // the Sundial's one sentence
      await expect(page.getByTestId('sundial-status')).toHaveText(/win or lose\.$|^Next Sundial capsule/);
      expect(problems.errors).toEqual([]);
    });

    test('Progress: at most 6 chrome without the tab bar (7 with the leaderboard), Swap takes two taps in place', async ({ page }) => {
      await open(page, 'progress/mid', vp);
      let r = await controlsOf(page);
      // the Quests title (the tap to the queue rule, owner 2026-10-07), Claim, Swap, Trophy Road, Feats, Record
      expect(r.chrome, r.chromeLabels.join(' | ')).toBeLessThanOrEqual(6);
      for (const gone of ['Card Album', 'War Path stars']) expect(r.chromeLabels.join('|')).not.toContain(gone);
      await expect(page.getByTestId('quest-rule')).toHaveCount(0);
      await page.getByTestId('quest-info').click();
      await expect(page.getByTestId('toast').first()).toContainText('Up to 21 can wait');
      const swap = page.locator('[data-testid^="quest-reroll-"]').first();
      const row = page.locator('.home-quest', { has: swap });
      await expect(swap).toHaveText('Swap');
      await hitAtLeast44(swap);
      const before = { swap: (await swap.boundingBox())!, row: (await row.boundingBox())!, bar: (await row.locator('.home-quest__bar').boundingBox())! };
      await swap.click();
      await expect(swap).toContainText('Swap?');
      await expect(swap).toContainText('1 left today');
      // in place: the button, the row and the progress bar keep their size
      const after = { swap: (await swap.boundingBox())!, row: (await row.boundingBox())!, bar: (await row.locator('.home-quest__bar').boundingBox())! };
      expect(Math.round(after.swap.width)).toBe(Math.round(before.swap.width));
      expect(Math.round(after.row.height)).toBe(Math.round(before.row.height));
      expect(Math.round(after.bar.width)).toBe(Math.round(before.bar.width));
      // a tap anywhere else disarms it
      await page.locator('.prog__side').click({ position: { x: 5, y: 300 }, force: true });
      await expect(swap).toHaveText('Swap');
      // unanswered, it disarms by itself
      await swap.click();
      await expect(swap).toContainText('Swap?');
      await expect(swap).toHaveText('Swap', { timeout: 6_000 });
      await open(page, 'progress-board/mid', vp);
      r = await controlsOf(page);
      expect(r.chrome, r.chromeLabels.join(' | ')).toBeLessThanOrEqual(7);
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
