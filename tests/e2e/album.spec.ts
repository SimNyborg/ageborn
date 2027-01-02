/**
 * The Card Album's age jumps (polish-fix 3; the age picker since item 61, once a strip of chips): the first jump right after the album opens lands on the tapped age.
 * The sections render lazily (`content-visibility`), and a never-drawn section counted as its 420 px placeholder,
 * so at 844 x 390 the first jump to Industrial left Medieval lit and Gunpowder at the top. A jump now lays the
 * sections out for real first (CardDex, `albumJump`), and again after a filter changes them.
 *
 * Each age pick and landing is a step named after the test's case and the age. A tap fails after 20 s with
 * Playwright's call log (after 25 s without one where the page stops answering) and what the page was doing
 * (`albumSteps.ts`; album-hang, a WebKit hang still open).
 */
import { expect, test, type Page } from '@playwright/test';
import { landing, tapChip, watchAlbum } from './albumSteps';
import { pastOnboarding, requireFlow, watchPage } from './helpers';
import { MERGE15_LIVE } from '../../src/content/raw/merge15';

/** The last age of the live Album: the Cosmic Age, the Future once item 15's merge is live (MERGE15 push 57). */
const LAST_AGE = MERGE15_LIVE ? 'future' : 'cosmic';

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
  // the smooth scroll settles: the picked age ends right under the bar, and the age picker names it
  await expect.poll(async () => Math.abs((await sectionTops(page))[age] ?? 9999), { timeout: 5_000 }).toBeLessThanOrEqual(24);
  await expect(page.getByTestId('dex-agepick-wrap')).toHaveAttribute('data-dex-in-view', age);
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
  await watchAlbum(page);
  await page.setViewportSize(viewport);
  await pastOnboarding(page);
  await expect(page.locator('[data-screen="home"]')).toBeVisible({ timeout: 20_000 });
  await page.getByTestId('tab-progress').click();
  await page.getByTestId('progress-feats').click();
  // item 61 (finding 13): the Progress tab lost its Card Album row; the Collection's Cards tab is one tap on
  await page.getByTestId('tab-cards').click();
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
  test(`the first age jump after the album opens lands on that age (${viewport.width}x${viewport.height})`, async ({ page }) => {
    requireFlow('boot');
    const problems = watchPage(page);
    await openAlbum(page, viewport);
    const size = `${viewport.width}x${viewport.height}`;
    for (const age of ['industrial', 'future', 'bronze', 'gunpowder']) {
      await tapChip(page, size, age);
      await landing(page, size, age, () => expectAt(page, age));
    }
    // the measuring pass lets go: the sections are lazy again
    await expect(page.locator('.dex.is-measuring')).toHaveCount(0);
    expect(problems.errors).toEqual([]);
  });

  test(`after a filter changes the sections, the next age jump measures again and lands (${viewport.width}x${viewport.height})`, async ({ page }) => {
    requireFlow('boot');
    const problems = watchPage(page);
    await openAlbum(page, viewport);
    const size = `${viewport.width}x${viewport.height}`;
    // a first jump measures the sections as they are
    await tapChip(page, size, 'industrial');
    await landing(page, size, 'industrial', () => expectAt(page, 'industrial'));
    // a filter changes what the sections hold: the next jump measures again and still lands
    // Have / Missing sits in the Filters sheet since item 61
    await page.getByTestId('dex-filters').click();
    await page.getByTestId('dex-own').getByText('Missing').click();
    await page.keyboard.press('Escape');
    await expect(page.getByTestId('dex-filter-sheet')).toHaveCount(0);
    for (const age of [LAST_AGE, 'medieval']) {
      await tapChip(page, `${size} Missing`, age);
      await landing(page, `${size} Missing`, age, () => expectAt(page, age));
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
test('a long age jump glides in: several positions on the way, no instant scroll after the smooth one', async ({ page }) => {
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
  await tapChip(page, 'glide', LAST_AGE);
  await landing(page, 'glide', LAST_AGE, () => expectAt(page, LAST_AGE));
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

// album-hang's strip-stability fix, kept for the age picker (item 61): a jump names only the picked age on its way (no
// age it passes flickers into the picker), the picker and the Filters button do not move under the finger, and a
// wheel over the album renames the picker to the age that comes into view.
test('the age picker names only the picked age during a jump, and the bar does not move under the finger', async ({ page }) => {
  requireFlow('boot');
  const problems = watchPage(page);
  // from the last tap on an age in the list: each age the picker changes to
  type Rec = { lit: string[]; last: string | undefined };
  await page.addInitScript(() => {
    const w = window as unknown as { __pick: Rec };
    const now = () => document.querySelector<HTMLElement>('[data-testid="dex-agepick-wrap"]')?.dataset['dexInView'];
    w.__pick = { lit: [], last: undefined };
    document.addEventListener(
      'click',
      (e) => {
        if (e.target instanceof Element && e.target.closest('[data-testid^="dex-age-opt-"]')) w.__pick = { lit: [], last: now() };
      },
      true,
    );
    new MutationObserver(() => {
      const on = now();
      if (on && on !== w.__pick.last) w.__pick.lit.push(on);
      w.__pick.last = on;
    }).observe(document, { subtree: true, attributes: true, attributeFilter: ['data-dex-in-view'] });
  });
  const record = () => page.evaluate(() => (window as unknown as { __pick: Rec }).__pick);
  const boxOf = (testid: string) =>
    page.evaluate((t) => {
      const r = document.querySelector(`[data-testid="${t}"]`)!.getBoundingClientRect();
      return [Math.round(r.left), Math.round(r.top), Math.round(r.width)];
    }, testid);
  await openAlbum(page, { width: 844, height: 390 });

  await tapChip(page, 'picker', 'industrial');
  await landing(page, 'picker', 'industrial', () => expectAt(page, 'industrial'));
  await page.waitForTimeout(500);
  expect((await record()).lit, 'named during the jump to Industrial').toEqual(['industrial']);
  // the bar is stuck to the top now; from here on Filters stays put whatever age the picker names
  const filters = await boxOf('dex-filters');

  // a wheel over the album (a hand: it also ends a jump still checking its landing) names Gunpowder
  await page.mouse.move(422, 300);
  await page.mouse.wheel(0, -300);
  await expect(page.getByTestId('dex-agepick-wrap')).toHaveAttribute('data-dex-in-view', 'gunpowder');

  // a long jump: only the picked age is named on the way
  await tapChip(page, 'picker', LAST_AGE);
  await landing(page, 'picker', LAST_AGE, () => expectAt(page, LAST_AGE));
  await page.waitForTimeout(500);
  expect((await record()).lit, 'named during the jump to the last age').toEqual([LAST_AGE]);
  expect(await boxOf('dex-filters'), 'Filters after the long jump').toEqual(filters);
  expect(problems.errors).toEqual([]);
});
