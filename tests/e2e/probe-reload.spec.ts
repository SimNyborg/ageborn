/**
 * TEMPORARY probe (album-crash): reloading the game page at Home aborts CI's WPE WebKit content process (std::optional
 * assertion, 3 of 3 in the first webgl probe). Which part of the page does it? Each variant takes one feature away in
 * an init script, then reloads Home 12 times. Removed before hand-in.
 */
import { expect, test, type Page } from '@playwright/test';
import { pastOnboarding } from './helpers';

test.describe.configure({ timeout: 600_000 });

const INIT: Record<string, string> = {
  base: '',
  noworker: 'try { Object.defineProperty(window, "Worker", { value: undefined, configurable: true }); } catch {}',
  nowebgl: `{ const g = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (t, o) {
      return /webgl/i.test(String(t)) ? null : g.call(this, t, o); }; }`,
  noaudio: 'try { window.AudioContext = undefined; window.webkitAudioContext = undefined; } catch {}',
  lose: '',
};

async function toHome(page: Page): Promise<boolean> {
  try {
    await expect(page.locator('[data-screen="home"]')).toBeVisible({ timeout: 30_000 });
    return true;
  } catch {
    return false;
  }
}

for (const [variant, script] of Object.entries(INIT)) {
  test(`reload probe ${variant}`, async ({ page }) => {
    const name = `${variant} r${test.info().repeatEachIndex}`;
    let crashed = -1;
    let i = 0;
    page.on('crash', () => {
      crashed = i;
      console.log(`[reload] ${name} CRASH on reload ${i} at ${new Date().toISOString()}`);
    });
    if (script) await page.addInitScript(script);
    await page.setViewportSize({ width: 844, height: 390 });
    await pastOnboarding(page);
    const atHome = await toHome(page);
    console.log(`[reload] ${name} home=${atHome} canvases=${await page.locator('canvas').count()}`);
    for (i = 1; i <= 12 && crashed < 0; i++) {
      await page.waitForTimeout(2_000);
      if (variant === 'lose') {
        await page.evaluate(async () => {
          for (const c of document.querySelectorAll('canvas')) {
            const gl = (c.getContext('webgl2') ?? c.getContext('webgl')) as WebGLRenderingContext | null;
            gl?.getExtension('WEBGL_lose_context')?.loseContext();
          }
          await new Promise((r) => setTimeout(r, 500));
        });
      }
      try {
        await page.reload();
      } catch (e) {
        console.log(`[reload] ${name} reload ${i} threw ${String(e).slice(0, 120)}`);
        break;
      }
      await toHome(page);
    }
    console.log(`[reload] ${name} done crashed=${crashed}`);
    expect(crashed).toBe(-1);
  });
}
