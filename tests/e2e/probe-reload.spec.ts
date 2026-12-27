/**
 * TEMPORARY probe (album-crash): CI's WPE WebKit aborts on the second reload of the game page (fresh profile too),
 * while a plain page, the favicon and goto of the same URL never do. Which part of the page? Variants serve a changed
 * index.html, or change the requests. Removed before hand-in.
 */
import { expect, test, type Page, type Route } from '@playwright/test';

test.describe.configure({ timeout: 300_000 });

async function serveIndex(page: Page, edit: (html: string) => string): Promise<void> {
  await page.route(/\/ageborn\/(\?.*)?$/, async (r: Route) => {
    const res = await r.fetch({ headers: { ...r.request().headers(), 'if-none-match': '', 'if-modified-since': '' } });
    await r.fulfill({ response: res, body: edit(await res.text()), headers: { ...res.headers(), 'cache-control': 'no-store' } });
  });
}

const VARIANTS: Record<string, (page: Page) => Promise<void>> = {
  title: async () => {},
  nojs: (p) => serveIndex(p, (h) => h.replace(/<script type="module"[^>]*><\/script>/g, '').replace(/<link rel="modulepreload"[^>]*>/g, '')),
  nopreload: (p) => serveIndex(p, (h) => h.replace(/<link rel="modulepreload"[^>]*>/g, '')),
  indexonly: (p) => serveIndex(p, (h) => h),
  no304: (p) =>
    p.route('**/ageborn/**', async (r) => {
      const h = { ...r.request().headers() };
      delete h['if-none-match'];
      delete h['if-modified-since'];
      await r.continue({ headers: h });
    }),
  nopush: (p) => p.addInitScript('history.pushState = function () {}; history.replaceState = function () {};'),
  plainpush: (p) =>
    p.route(/\/ageborn\/(\?.*)?$/, (r) =>
      r.fulfill({ status: 200, contentType: 'text/html', body: '<!doctype html><title>p</title><h1>plain</h1><script>if (!(history.state && history.state.t)) history.pushState({ t: 1 }, "");</script>' }),
    ),
  plainpush2: (p) =>
    p.route(/\/ageborn\/(\?.*)?$/, (r) =>
      r.fulfill({ status: 200, contentType: 'text/html', body: '<!doctype html><title>p</title><h1>plain</h1><script>history.pushState({ t: 1 }, "");</script>' }),
    ),
  nocaches: (p) => p.addInitScript('try { Object.defineProperty(window, "caches", { value: undefined, configurable: true }); } catch {}'),
};

for (const [variant, setup] of Object.entries(VARIANTS)) {
  test(`reload probe ${variant}`, async ({ page }) => {
    const name = `${variant} r${test.info().repeatEachIndex}`;
    let crashed = -1;
    let i = 0;
    page.on('crash', () => {
      crashed = i;
      console.log(`[reload] ${name} CRASH on reload ${i}`);
    });
    await page.setViewportSize({ width: 844, height: 390 });
    await setup(page);
    await page.goto('./');
    await page.waitForLoadState('load');
    await page.waitForTimeout(3_000);
    for (i = 1; i <= 4 && crashed < 0; i++) {
      try {
        await page.reload();
        await page.waitForLoadState('load');
        await page.waitForTimeout(3_000);
      } catch (e) {
        console.log(`[reload] ${name} step ${i} threw ${String(e).slice(0, 100)}`);
        break;
      }
    }
    console.log(`[reload] ${name} done crashed=${crashed}`);
    expect(crashed).toBe(-1);
  });
}
