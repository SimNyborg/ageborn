/**
 * Queue item 59: a phone browser's forced dark (Chrome on Android "auto dark", Samsung Internet's dark mode) must
 * never recolour the game. The page declares `color-scheme: only dark`; this checks the declaration and that a
 * Chromium run with forced dark draws the same pixels as a normal run.
 */
import { chromium, expect, test, type Browser } from '@playwright/test';

const SCREENS = ['home', 'modeSelect', 'profile', 'customize-general', 'warPath', 'vs-player'];
const exe = process.env['PW_CHROMIUM_PATH'];
const launch = (args: string[]) => chromium.launch({ args, ...(exe !== undefined && exe !== '' ? { executablePath: exe } : {}) });
const FORCED_DARK = ['--blink-settings=forceDarkModeEnabled=true', '--font-render-hinting=none'];

test.describe('dark mode (item 59)', () => {
  test.skip(({ browserName }) => browserName !== 'chromium', 'forced dark is a Chromium feature');

  test('the page declares only dark, in the meta tag and on :root', async ({ page }) => {
    await page.goto('./');
    await expect(page.locator('meta[name="color-scheme"]')).toHaveAttribute('content', 'only dark');
    expect(await page.evaluate(() => getComputedStyle(document.documentElement).colorScheme)).toMatch(/^(only dark|dark only)$/);
  });

  test('forced dark draws the same screens as a normal run', async ({ baseURL }) => {
    test.setTimeout(180_000);
    const shoot = async (b: Browser, s: string, scheme: 'light' | 'dark'): Promise<Buffer> => {
      const ctx = await b.newContext({ viewport: { width: 1000, height: 600 }, colorScheme: scheme, reducedMotion: 'reduce' });
      const p = await ctx.newPage();
      // An online VS starts the match by itself after VS_ONLINE_MS (2.6 s, VsScreen.tsx), and the preview then shows the
      // Result, so under load both runs shot the Result instead. Its start timer is held here, so the VS stays up.
      if (s === 'vs-player') await p.addInitScript(holdVs);
      await p.goto(`${baseURL}?dev=1#screens/${s}/mid/844x390`);
      await p.getByTestId('screens-toolbar').waitFor();
      if (s === 'vs-player') await p.locator('.vs__row').first().waitFor();
      await p.waitForTimeout(2500);
      const shot = await p.locator('[data-testid=screens-toolbar] + div').screenshot({ animations: 'disabled' });
      if (s === 'vs-player') expect(await p.locator('.vs__row').count(), 'vs-player: the VS is still up when it is shot').toBeGreaterThan(0);
      await ctx.close();
      return shot;
    };
    const normal = await launch(['--font-render-hinting=none']);
    const dark = await launch(FORCED_DARK);
    try {
      for (const s of SCREENS) {
        const a = await shoot(normal, s, 'light');
        const b = await shoot(dark, s, 'dark');
        const changed = await diffShare(normal, a, b);
        expect.soft(changed, `${s}: share of pixels forced dark changed`).toBeLessThan(0.01);
      }
    } finally {
      await normal.close();
      await dark.close();
    }
  });
});

/** Runs in the page before its scripts: a 2.6 s timer (the online VS's start, VS_ONLINE_MS) never fires. */
function holdVs(): void {
  const start = window.setTimeout.bind(window);
  window.setTimeout = ((fn: TimerHandler, ms?: number, ...args: unknown[]) => (ms === 2600 ? 0 : start(fn, ms, ...args))) as typeof window.setTimeout;
}

/** Share of pixels whose largest channel difference exceeds 32 (compared in a page, no image library needed). */
async function diffShare(b: Browser, a: Buffer, c: Buffer): Promise<number> {
  const p = await b.newPage();
  const share = await p.evaluate(async ([x, y]) => {
    const load = async (s: string) => createImageBitmap(await (await fetch(`data:image/png;base64,${s}`)).blob());
    const [i, j] = await Promise.all([load(x), load(y)]);
    const px = (im: ImageBitmap) => {
      const cv = new OffscreenCanvas(im.width, im.height);
      const g = cv.getContext('2d')!;
      g.drawImage(im, 0, 0);
      return g.getImageData(0, 0, im.width, im.height).data;
    };
    const d1 = px(i), d2 = px(j);
    if (d1.length !== d2.length) return 1;
    let n = 0;
    for (let k = 0; k < d1.length; k += 4) {
      if (Math.max(Math.abs(d1[k]! - d2[k]!), Math.abs(d1[k + 1]! - d2[k + 1]!), Math.abs(d1[k + 2]! - d2[k + 2]!)) > 32) n++;
    }
    return n / (d1.length / 4);
  }, [a.toString('base64'), c.toString('base64')] as const);
  await p.close();
  return share;
}
