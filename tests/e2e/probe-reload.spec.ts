/**
 * TEMPORARY probe (album-crash): CI's WPE WebKit aborts on the second reload of the game page, with or without
 * WebGL, workers or audio. Is it the page at all? Controls: a plain HTML page (routed), the favicon SVG, the game's
 * first screen on a fresh profile, Home reloaded, Home re-visited with goto. Removed before hand-in.
 */
import { expect, test, type Page } from '@playwright/test';
import { pastOnboarding } from './helpers';

test.describe.configure({ timeout: 300_000 });

const PLAIN = '<!doctype html><html><head><title>plain</title></head><body><h1 id="ok">plain page</h1><script>document.body.append(String(Date.now()))</script></body></html>';

async function settle(page: Page, variant: string): Promise<void> {
  if (variant === 'home' || variant === 'goto') await expect(page.locator('[data-screen="home"]')).toBeVisible({ timeout: 30_000 });
  else if (variant === 'plain') await expect(page.locator('#ok')).toBeVisible({ timeout: 30_000 });
  else await page.waitForLoadState('load');
}

for (const variant of ['plain', 'svg', 'title', 'home', 'goto'] as const) {
  test(`reload probe ${variant}`, async ({ page, baseURL }) => {
    const name = `${variant} r${test.info().repeatEachIndex}`;
    let crashed = -1;
    let i = 0;
    page.on('crash', () => {
      crashed = i;
      console.log(`[reload] ${name} CRASH on reload ${i}`);
    });
    await page.setViewportSize({ width: 844, height: 390 });
    if (variant === 'plain') {
      await page.route('**/plain.html', (r) => r.fulfill({ status: 200, contentType: 'text/html', body: PLAIN }));
      await page.goto(`${baseURL}plain.html`);
    } else if (variant === 'svg') await page.goto('./favicon.svg');
    else if (variant === 'title') await page.goto('./');
    else await pastOnboarding(page);
    await settle(page, variant);
    for (i = 1; i <= 6 && crashed < 0; i++) {
      await page.waitForTimeout(1_500);
      try {
        if (variant === 'goto') await page.goto('./');
        else await page.reload();
        await settle(page, variant);
      } catch (e) {
        console.log(`[reload] ${name} step ${i} threw ${String(e).slice(0, 100)}`);
        break;
      }
    }
    console.log(`[reload] ${name} done crashed=${crashed}`);
    expect(crashed).toBe(-1);
  });
}
