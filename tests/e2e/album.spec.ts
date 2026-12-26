/**
 * The Card Album's age chips (polish-fix 3): the first jump right after the album opens lands on the tapped age.
 * The sections render lazily (`content-visibility`), and a never-drawn section counted as its 420 px placeholder,
 * so at 844 x 390 the first tap on Industrial left Medieval lit and Gunpowder at the top. A jump now lays the
 * sections out for real first (CardDex, `albumJump`), and again after a filter changes them.
 */
import { expect, test, type Page } from '@playwright/test';
import { pastOnboarding, requireFlow, watchPage } from './helpers';

/** Each age section's top relative to the sticky bar's bottom, in px. */
function sectionTops(page: Page): Promise<Record<string, number>> {
  return page.evaluate(() => {
    const bar = document.querySelector('[data-testid="dex-bar"]')!.getBoundingClientRect().bottom;
    const out: Record<string, number> = {};
    for (const s of Array.from(document.querySelectorAll<HTMLElement>('[data-dex-age]')))
      out[s.dataset['dexAge']!] = Math.round(s.getBoundingClientRect().top - bar);
    return out;
  });
}

async function expectAt(page: Page, age: string): Promise<void> {
  // the smooth scroll settles: the tapped age ends right under the bar, and its chip is lit
  await expect.poll(async () => Math.abs((await sectionTops(page))[age] ?? 9999), { timeout: 5_000 }).toBeLessThanOrEqual(24);
  await expect(page.locator('.dex-chip.is-on')).toHaveAttribute('data-dex-chip', age);
}

/** Sections whose lazy height differs from their laid-out height by more than 2 px, as `age: lazy/real`. */
function lazyVsReal(page: Page): Promise<string[]> {
  return page.evaluate(() => {
    const box = document.querySelector<HTMLElement>('[data-testid="dex"]')!;
    const secs = Array.from(box.querySelectorAll<HTMLElement>('[data-dex-age]'));
    const lazy = secs.map((s) => s.offsetHeight);
    box.classList.add('is-measuring');
    const real = secs.map((s) => s.offsetHeight);
    box.classList.remove('is-measuring');
    return secs.flatMap((s, i) => (Math.abs(lazy[i]! - real[i]!) > 2 ? [`${s.dataset['dexAge']}: ${lazy[i]}/${real[i]}`] : []));
  });
}

async function openAlbum(page: Page, viewport: { width: number; height: number }): Promise<void> {
  await page.setViewportSize(viewport);
  await pastOnboarding(page);
  await expect(page.locator('[data-screen="home"]')).toBeVisible({ timeout: 20_000 });
  await page.getByTestId('tab-progress').click();
  await page.getByTestId('progress-album').click();
  await expect(page.getByTestId('dex')).toBeVisible();
}

// Two tests per size (fix-album round 3): the opening jumps, and a filter's re-measure. As one test, a boot, six jumps
// and a filter shared one 30 s budget, which a loaded CI WebKit ran out of; every check is still made.
// CI's WebKit renders in software: in the e2e probe (run 51964404122) each of these multi-jump tests took 19-29 s
// when it passed and failed only on the 30 s default budget, never on a landing. The per-jump checks keep their own
// 5 s polls; only the whole test's budget grows.
test.describe.configure({ timeout: 90_000 });

for (const viewport of [
  { width: 844, height: 390 },
  { width: 1280, height: 720 },
]) {
  test(`the first age-chip jump after the album opens lands on that age (${viewport.width}x${viewport.height})`, async ({ page }) => {
    requireFlow('boot');
    const problems = watchPage(page);
    await openAlbum(page, viewport);
    for (const age of ['industrial', 'future', 'bronze', 'gunpowder']) {
      await page.getByTestId(`dex-chip-${age}`).click();
      await expectAt(page, age);
    }
    // the measuring pass lets go: the sections are lazy again
    await expect(page.locator('.dex.is-measuring')).toHaveCount(0);
    expect(problems.errors).toEqual([]);
  });

  test(`after a filter changes the sections, the next age-chip jump measures again and lands (${viewport.width}x${viewport.height})`, async ({ page }) => {
    requireFlow('boot');
    const problems = watchPage(page);
    await openAlbum(page, viewport);
    // a first jump measures the sections as they are
    await page.getByTestId('dex-chip-industrial').click();
    await expectAt(page, 'industrial');
    // a filter changes what the sections hold: the next jump measures again and still lands
    await page.getByTestId('dex-own').getByText('Missing').click();
    for (const age of ['cosmic', 'medieval']) {
      await page.getByTestId(`dex-chip-${age}`).click();
      await expectAt(page, age);
      // every lazy section stands at its real height for the shown cards (round 6: a section drawn under All kept
      // that remembered size after Missing, a tile row too tall, and drawing in moved WebKit's landing 217 px)
      expect(await lazyVsReal(page)).toEqual([]);
    }
    await expect(page.locator('.dex.is-measuring')).toHaveCount(0);
    expect(problems.errors).toEqual([]);
  });
}

// Review round 3 FIX 1: the instant pre-jump's own `scrollend` was taken as "settled", and the check then replaced
// the glide with an instant scroll, so every long jump teleported. A long jump must really glide in.
test('a long age-chip jump glides in: several positions on the way, no instant scroll after the smooth one', async ({ page }) => {
  requireFlow('boot');
  const problems = watchPage(page);
  await page.addInitScript(() => {
    const w = window as unknown as { __jump: { calls: string[]; tops: number[]; frames: number[]; smoothAt: number } };
    w.__jump = { calls: [], tops: [], frames: [], smoothAt: 0 };
    const tick = (t: number) => {
      if (w.__jump.frames.length < 600) w.__jump.frames.push(t);
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
    const scrollTo = Element.prototype.scrollTo as (this: Element, o?: ScrollToOptions) => void;
    Element.prototype.scrollTo = function (this: Element, o?: ScrollToOptions) {
      if (this.classList.contains('ui-screen__body') && o && typeof o === 'object') {
        w.__jump.calls.push(`${o.behavior ?? 'auto'}:${Math.round(o.top ?? 0)}`);
        if (o.behavior === 'smooth') w.__jump.smoothAt = performance.now();
      }
      scrollTo.call(this, o);
    } as typeof Element.prototype.scrollTo;
    document.addEventListener(
      'scroll',
      (e) => {
        const t = e.target as Element;
        if (t instanceof Element && t.classList.contains('ui-screen__body')) w.__jump.tops.push(Math.round(t.scrollTop));
      },
      true,
    );
  });
  await openAlbum(page, { width: 844, height: 390 });
  await page.evaluate(() => {
    const w = window as unknown as { __jump: { calls: string[]; tops: number[]; frames: number[]; smoothAt: number } };
    w.__jump.calls = [];
    w.__jump.tops = [];
    w.__jump.frames = [];
  });
  await page.getByTestId('dex-chip-cosmic').click();
  await expectAt(page, 'cosmic');
  await expect(page.locator('.dex.is-measuring')).toHaveCount(0);
  const { calls, tops, frames, smoothAt } = await page.evaluate(
    () => (window as unknown as { __jump: { calls: string[]; tops: number[]; frames: number[]; smoothAt: number } }).__jump,
  );
  const smooth = calls.findIndex((c) => c.startsWith('smooth:'));
  expect(smooth, calls.join(' ')).toBeGreaterThanOrEqual(0);
  // nothing was off, so nothing replaced the glide with an instant scroll
  expect(calls.slice(smooth + 1), calls.join(' ')).toEqual([]);
  // the glide: at least three distinct positions from its start to the target (start, one on the way, target). The
  // page sees the scroll once per frame it draws, and the smooth scroll runs off the main thread, so a page drawing
  // only a frame or two in the glide's first 300 ms (a loaded runner) can see just its ends; there the call order
  // above is the guard. Four frames in 300 ms put at least two inside a 250 ms glide.
  const start = calls[smooth - 1]?.startsWith('auto:') ? Number(calls[smooth - 1]!.slice(5)) : 0;
  const end = Number(calls[smooth]!.slice(7));
  const between = new Set(tops.filter((t) => t >= Math.min(start, end) && t <= Math.max(start, end)));
  const drawn = frames.filter((t) => t > smoothAt && t <= smoothAt + 300).length;
  if (drawn >= 4) expect(between.size, `${tops.join(' ')} (${drawn} frames in 300 ms)`).toBeGreaterThanOrEqual(3);
  else test.info().annotations.push({ type: 'glide', description: `${drawn} frames in 300 ms: positions ${[...between].join(' ')} not checked` });
  expect(problems.errors).toEqual([]);
});
