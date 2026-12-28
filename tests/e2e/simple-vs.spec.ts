/**
 * Item 61 P3a (finding 15): VS cuts text lines only (it has no controls). Text leaves against the measuring baseline
 * (`docs/design-history/item61/baseline.jsonl`): a timed war vs AI at least 3 fewer (the crumble banner's title and
 * row, one pill), other AI VS at least 2 fewer, Ranked at least 1 fewer; and no VS has a control.
 */
import { expect, test } from '@playwright/test';
import { controlsOf } from './controls';

const VIEWPORTS = [
  { name: 'phone', width: 844, height: 390 },
  { name: 'desktop', width: 1280, height: 720 },
] as const;

/** Baseline text counts (phone, desktop) and the cut each must reach. */
const CASES = [
  { variant: 'vs-general', base: [14, 15], cut: 3 },
  { variant: 'vs-player', base: [13, 13], cut: 1 },
  { variant: 'vs-warden', base: [15, 16], cut: 2 },
  { variant: 'vs-daily', base: [18, 18], cut: 2 },
] as const;

for (const [i, vp] of VIEWPORTS.entries()) {
  test.describe(`VS text at ${vp.name} (item 61)`, () => {
    for (const c of CASES) {
      const cap = c.base[i]! - c.cut;
      test(`${c.variant}: at most ${cap} text lines, no controls, no crumble banner`, async ({ page }) => {
        await page.setViewportSize(vp);
        await page.goto(`./?dev=1&hold=1#screens/${c.variant}/mid/fill`);
        await page.addStyleTag({ content: '[data-testid=screens-toolbar]{display:none!important}' });
        await page.getByTestId('vs-foe').waitFor({ state: 'visible', timeout: 30_000 });
        await page.waitForTimeout(1500);
        const r = await controlsOf(page);
        expect(r.text).toBeLessThanOrEqual(cap);
        expect(r.chrome).toBe(0);
        await expect(page.getByTestId('vs-rope')).toHaveCount(0);
        await expect(page.locator('[data-screen="vs"]')).not.toContainText('Plan Lv');
      });
    }

    test('Ladder vs AI off the arena level names the gap', async ({ page }) => {
      await page.setViewportSize(vp);
      await page.goto('./?dev=1&hold=1#screens/vs-ladder-gapup/mid/fill');
      await page.getByTestId('vs-foe').waitFor({ state: 'visible', timeout: 30_000 });
      await expect(page.getByTestId('vs-ai-level')).toContainText(/Level \d+ · 2 above the arena/);
      await page.goto('./?dev=1&hold=1&n=2#screens/vs-ladder-gapdown/mid/fill');
      await page.getByTestId('vs-foe').waitFor({ state: 'visible', timeout: 30_000 });
      await expect(page.getByTestId('vs-ai-level')).toContainText(/Level \d+ · 1 below the arena/);
    });
  });
}
