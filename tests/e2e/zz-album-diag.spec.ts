// TEMPORARY (fix-album round 6): WebKit diagnostics for the filtered jump at 1280x720. Never merged.
import { expect, test, type Page } from '@playwright/test';
import { pastOnboarding } from './helpers';

test.describe.configure({ timeout: 120_000 });

async function sample(page: Page, age: string, ms: number): Promise<string[]> {
  return page.evaluate(
    ({ age, ms }) =>
      new Promise<string[]>((done) => {
        const out: string[] = [];
        const t0 = performance.now();
        const box = document.querySelector<HTMLElement>('[data-testid="dex"]')!;
        const sc = box.closest('.ui-screen__body') as HTMLElement;
        let prev = '';
        const tick = () => {
          const t = Math.round(performance.now() - t0);
          const bar = document.querySelector('[data-testid="dex-bar"]')!.getBoundingClientRect().bottom;
          const secs = Array.from(document.querySelectorAll<HTMLElement>('[data-dex-age]'));
          const sec = secs.find((s) => s.dataset['dexAge'] === age)!;
          const rel = Math.round(sec.getBoundingClientRect().top - bar);
          const hs = secs.map((s) => s.offsetHeight).join(',');
          const line = `st=${Math.round(sc.scrollTop)} sh=${sc.scrollHeight} rel=${rel} meas=${box.classList.contains('is-measuring') ? 1 : 0} chip=${document.querySelector<HTMLElement>('.dex-chip.is-on')?.dataset['dexChip']} hs=${hs}`;
          if (line !== prev) out.push(`${t} ${line}`);
          prev = line;
          if (performance.now() - t0 < ms) requestAnimationFrame(tick);
          else done(out);
        };
        tick();
      }),
    { age, ms },
  );
}

for (let i = 0; i < 6; i++) {
  test(`DIAG age-chip jump after a filter 1280x720 #${i}`, async ({ page }) => {
    await page.addInitScript(() => {
      const w = window as unknown as { __calls: string[] };
      w.__calls = [];
      const t0 = performance.now();
      const scrollTo = Element.prototype.scrollTo as (this: Element, o?: ScrollToOptions) => void;
      Element.prototype.scrollTo = function (this: Element, o?: ScrollToOptions) {
        if (this.classList.contains('ui-screen__body') && o && typeof o === 'object') w.__calls.push(`${Math.round(performance.now() - t0)}:${o.behavior ?? 'auto'}:${Math.round(o.top ?? 0)}`);
        scrollTo.call(this, o);
      } as typeof Element.prototype.scrollTo;
      const sc = (e: Event) => {
        const el = e.target as HTMLElement;
        if (el instanceof Element && el.classList.contains('ui-screen__body')) w.__calls.push(`${Math.round(performance.now() - t0)}:${e.type}@${Math.round(el.scrollTop)}`);
      };
      document.addEventListener('scrollend', sc, true);
    });
    await page.setViewportSize({ width: 1280, height: 720 });
    await pastOnboarding(page);
    await expect(page.locator('[data-screen="home"]')).toBeVisible({ timeout: 20_000 });
    await page.getByTestId('tab-progress').click();
    await page.getByTestId('progress-album').click();
    await expect(page.getByTestId('dex')).toBeVisible();
    await page.getByTestId('dex-chip-industrial').click();
    await sample(page, 'industrial', 3000);
    await page.getByTestId('dex-own').getByText('Missing').click();
    for (const age of ['cosmic', 'medieval']) {
      await page.evaluate(() => ((window as unknown as { __calls: string[] }).__calls = []));
      await page.getByTestId(`dex-chip-${age}`).click();
      const s = await sample(page, age, 6000);
      const calls = await page.evaluate(() => (window as unknown as { __calls: string[] }).__calls.join(' '));
      const last = s[s.length - 1] ?? '';
      const rel = Number(/rel=(-?\d+)/.exec(last)?.[1] ?? 9999);
      const tag = Math.abs(rel) > 24 ? 'DIAG MISS' : 'DIAG ok';
      console.log(`${tag} #${i} ${age} calls: ${calls}\n${s.map((l) => `  ${l}`).join('\n')}`);
    }
  });
}
