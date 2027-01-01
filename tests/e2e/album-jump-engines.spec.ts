/**
 * The Card Album's age jump (the age picker since item 61; once a strip of chips) holds up when the engine scrolls differently (fix-album). WebKit left the tapped
 * age about 900 px below the bar (CI run 51796024987) while Chromium landed; each case here makes Chromium behave
 * the way an engine may, before the app loads, and the jump must still land the age right under the bar:
 *
 * - `interrupted`: a smooth scroll stops early, as WebKit's does when the layout changes under it
 * - `no-smooth-start`: a smooth scroll request never moves at all
 * - `instant`: the engine has no smooth scrolling and jumps at once
 * - `no-measure`: the measuring pass has no effect at all (no scroll anchoring either), so every target read before
 *   the landing is stale and the sections near it draw in only after the scroll
 * - `no-scrollend`: the engine has no `scrollend` event (older WebKit), so the jump falls back to watching frames
 * - `forget-sizes`: no scroll anchoring (as in WebKit), and the sizes measured during the pass are not remembered, so
 *   sections near the landing draw in again after it (review FIX 1)
 *
 * Each landing must also still hold a second later.
 *
 * Each tap and each landing is a step named after the case and the age. A tap fails after 20 s with Playwright's call
 * log (after 25 s without one where the page stops answering) and what the page was doing (`albumSteps.ts`): one CI
 * WebKit repeat of `no-scrollend` waited out the whole 90 s budget on a chip click and said neither (album-hang, still
 * open).
 */
import { expect, test, type Page } from '@playwright/test';
import { landing, tapChip, watchAlbum } from './albumSteps';
import { pastOnboarding, requireFlow, watchPage } from './helpers';

type Case = 'interrupted' | 'no-smooth-start' | 'instant' | 'no-measure' | 'no-scrollend' | 'forget-sizes';

/** Installs one engine difference into the page (runs before any app code). */
function install(page: Page, c: Case): Promise<void> {
  return page.addInitScript((mode: string) => {
    const proto = Element.prototype;
    const scrollTo = proto.scrollTo as (this: Element, o?: ScrollToOptions) => void;
    const intoView = proto.scrollIntoView as (this: Element, o?: boolean | ScrollIntoViewOptions) => void;
    const smooth = (o: unknown) => typeof o === 'object' && o !== null && (o as ScrollToOptions).behavior === 'smooth';
    // only the album's vertical scroll: any other scroll keeps the real behaviour
    const vertical = (el: Element) => el.classList.contains('ui-screen__body') || el.hasAttribute('data-dex-age');
    if (mode === 'interrupted') {
      const cut = function (this: Element, real: () => void) {
        real();
        const host = this.classList.contains('ui-screen__body') ? this : this.closest('.ui-screen__body');
        // a few frames in, the scroll is cut short where it is (what a layout change did to WebKit's)
        window.setTimeout(() => host && scrollTo.call(host, { top: host.scrollTop, behavior: 'auto' }), 60);
      };
      proto.scrollTo = function (this: Element, o?: ScrollToOptions) {
        if (smooth(o) && vertical(this)) cut.call(this, () => scrollTo.call(this, o));
        else scrollTo.call(this, o);
      } as typeof proto.scrollTo;
      proto.scrollIntoView = function (this: Element, o?: boolean | ScrollIntoViewOptions) {
        if (smooth(o) && vertical(this)) cut.call(this, () => intoView.call(this, o));
        else intoView.call(this, o);
      };
    }
    if (mode === 'no-smooth-start') {
      proto.scrollTo = function (this: Element, o?: ScrollToOptions) {
        if (!(smooth(o) && vertical(this))) scrollTo.call(this, o);
      } as typeof proto.scrollTo;
      proto.scrollIntoView = function (this: Element, o?: boolean | ScrollIntoViewOptions) {
        if (!(smooth(o) && vertical(this))) intoView.call(this, o);
      };
    }
    if (mode === 'instant') {
      proto.scrollTo = function (this: Element, o?: ScrollToOptions) {
        scrollTo.call(this, smooth(o) ? { ...o, behavior: 'auto' } : o);
      } as typeof proto.scrollTo;
      proto.scrollIntoView = function (this: Element, o?: boolean | ScrollIntoViewOptions) {
        intoView.call(this, smooth(o) ? { ...(o as ScrollIntoViewOptions), behavior: 'auto' } : o);
      };
    }
    if (mode === 'no-measure') {
      // the measuring pass has no effect at all and nothing anchors the scroll: every lazy section near the landing
      // draws in only after the scroll, and the jump must follow it there
      document.addEventListener('DOMContentLoaded', () => {
        const css = document.createElement('style');
        css.textContent = '* { overflow-anchor: none !important } .dex.is-measuring .dex-age { content-visibility: auto !important }';
        document.head.appendChild(css);
      });
    }
    if (mode === 'no-scrollend') {
      for (const p of [HTMLElement.prototype, Element.prototype, Document.prototype, Window.prototype] as object[]) {
        delete (p as { onscrollend?: unknown }).onscrollend;
      }
    }
    if (mode === 'forget-sizes') {
      document.addEventListener('DOMContentLoaded', () => {
        const css = document.createElement('style');
        css.textContent = '* { overflow-anchor: none !important } .dex.is-measuring .dex-age { contain-intrinsic-size: 420px !important }';
        document.head.appendChild(css);
      });
    }
  }, c);
}

function topOf(page: Page, age: string): Promise<number> {
  return page.evaluate((a) => {
    const bar = document.querySelector('[data-testid="dex-bar"]')!.getBoundingClientRect().bottom;
    const sec = document.querySelector<HTMLElement>(`[data-dex-age="${a}"]`)!;
    return Math.round(sec.getBoundingClientRect().top - bar);
  }, age);
}

// CI's WebKit renders in software: in the e2e probe (run 51964404122) each of these multi-jump tests took 19-29 s
// when it passed and failed only on the 30 s default budget, never on a landing. The per-jump checks keep their own
// 5 s polls; only the whole test's budget grows.
test.describe.configure({ timeout: 90_000 });

for (const c of ['interrupted', 'no-smooth-start', 'instant', 'no-measure', 'no-scrollend', 'forget-sizes'] as const) {
  test(`the age jump lands when the engine differs: ${c}`, async ({ page }) => {
    requireFlow('boot');
    const problems = watchPage(page);
    await install(page, c);
    await watchAlbum(page);
    await page.setViewportSize({ width: 844, height: 390 });
    await pastOnboarding(page);
    await expect(page.locator('[data-screen="home"]')).toBeVisible({ timeout: 20_000 });
    await page.getByTestId('tab-progress').click();
    await page.getByTestId('progress-feats').click();
    // item 61 (finding 13): the Progress tab lost its Card Album row; the Collection's Cards tab is one tap on
    await page.getByTestId('tab-cards').click();
    await expect(page.getByTestId('dex')).toBeVisible();
    for (const age of ['industrial', 'bronze', 'future']) {
      await tapChip(page, c, age);
      await landing(page, c, age, async () => {
        await expect.poll(async () => Math.abs(await topOf(page, age)), { timeout: 5_000 }).toBeLessThanOrEqual(24);
        await expect(page.getByTestId('dex-agepick-wrap')).toHaveAttribute('data-dex-in-view', age);
        // and it holds: nothing drawing in late moves it away again
        await page.waitForTimeout(1_000);
        expect(Math.abs(await topOf(page, age))).toBeLessThanOrEqual(24);
      });
    }
    await expect(page.locator('.dex.is-measuring')).toHaveCount(0);
    expect(problems.errors).toEqual([]);
  });
}
