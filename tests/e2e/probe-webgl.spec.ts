/**
 * TEMPORARY probe (album-crash): which WebGL lifecycle step makes WPE WebKit abort with epoxy's "Couldn't find
 * current GLX or EGL context"? Variants: `lose` (make, draw, loseContext, drop), `drop` (make, draw, drop without
 * loseContext), `home` (Home <-> Card Album visits: the Home island's Pixi app is made and destroyed), `reload`
 * (reload the game page while its WebGL canvases are live). Removed before hand-in.
 */
import { expect, test, type Page } from '@playwright/test';
import { pastOnboarding } from './helpers';

test.describe.configure({ timeout: 600_000 });

async function home(page: Page): Promise<void> {
  await page.setViewportSize({ width: 844, height: 390 });
  await pastOnboarding(page);
  await expect(page.locator('[data-screen="home"]')).toBeVisible({ timeout: 30_000 });
}

function watch(page: Page, name: string): () => boolean {
  let crashed = false;
  page.on('crash', () => {
    crashed = true;
    console.log(`[webgl] ${name} CRASH at ${new Date().toISOString()}`);
  });
  return () => crashed;
}

for (const variant of ['lose', 'drop'] as const) {
  test(`webgl probe ${variant}`, async ({ page }) => {
    const name = `${variant} r${test.info().repeatEachIndex}`;
    const crashed = watch(page, name);
    await home(page);
    for (let round = 0; round < 20 && !crashed(); round++) {
      await page.evaluate(async (lose) => {
        for (let i = 0; i < 10; i++) {
          const c = document.createElement('canvas');
          c.width = c.height = 256;
          document.body.appendChild(c);
          const gl = c.getContext('webgl2') ?? c.getContext('webgl');
          if (!gl) return;
          gl.clearColor(Math.random(), 0.2, 0.3, 1);
          gl.clear(gl.COLOR_BUFFER_BIT);
          await new Promise((r) => requestAnimationFrame(() => r(null)));
          if (lose) gl.getExtension('WEBGL_lose_context')?.loseContext();
          c.remove();
        }
      }, variant === 'lose');
      await page.waitForTimeout(200);
    }
    console.log(`[webgl] ${name} done crashed=${crashed()}`);
    expect(crashed()).toBe(false);
  });
}

test('webgl probe home', async ({ page }) => {
  const name = `home r${test.info().repeatEachIndex}`;
  const crashed = watch(page, name);
  await home(page);
  for (let v = 0; v < 25 && !crashed(); v++) {
    await page.getByTestId('tab-progress').click();
    await page.getByTestId('progress-album').click();
    await expect(page.getByTestId('dex')).toBeVisible({ timeout: 30_000 });
    await page.waitForTimeout(1_500);
    const back = page.getByRole('button', { name: 'Back' }).first();
    if (await back.isVisible()) await back.click();
    await page.getByTestId('tab-battle').click();
    await expect(page.locator('[data-screen="home"]')).toBeVisible({ timeout: 30_000 });
    await page.waitForTimeout(2_500);
  }
  console.log(`[webgl] ${name} done crashed=${crashed()}`);
  expect(crashed()).toBe(false);
});

test('webgl probe reload', async ({ page }) => {
  const name = `reload r${test.info().repeatEachIndex}`;
  const crashed = watch(page, name);
  await home(page);
  for (let v = 0; v < 25 && !crashed(); v++) {
    await page.waitForTimeout(2_000);
    await page.reload();
    await expect(page.locator('[data-screen="home"]')).toBeVisible({ timeout: 30_000 });
  }
  console.log(`[webgl] ${name} done crashed=${crashed()}`);
  expect(crashed()).toBe(false);
});
