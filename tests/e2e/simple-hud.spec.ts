/**
 * Item 61 P1 (fewer buttons in battle): the HUD's chrome per stage, capped at 844 x 390 and 1280 x 720, counted with
 * the same counter as the audit (`controls.ts`; tray cards are tiles). Match 1 (no stance, as shipped): 3
 * before the Age Power (pause, speed, Evolve). Match 2: 11 (the clock's schedule button, pause, speed,
 * Evolve, Council, power, base, follow, 3 stance). An offline match 3 on: the gold is a readout and the foe block
 * replaces the Scouted chip. Every pause card holds three actions. The emote wheel holds at most 11 options, none
 * under 44 px, and fits at 844 x 390, 800 x 360 and 667 x 375.
 */
import { expect, test, type Page } from '@playwright/test';
import { STAGES } from '../../src/tutorial/scripts';
import { countControls } from './controls';
import { fastForward, watchPage } from './helpers';

const SIZES = [
  { width: 844, height: 390 },
  { width: 1280, height: 720 },
] as const;

type Dev = { controller: { save: { peek(): Record<string, unknown> & { tutorial: Record<string, unknown>; flags: Record<string, boolean>; matchesPlayed: number } }; setSave(s: unknown, o: unknown): void; startOnboardingMatch(): unknown; showTitle(): void } };

async function profile(page: Page, step: number, played: number): Promise<void> {
  await page.goto('./?dev=1&game=1');
  await page.waitForFunction(() => (window as unknown as { __agebornDev?: unknown }).__agebornDev !== undefined, null, { timeout: 30_000 });
  await page.evaluate(
    ([step, played]) => {
      const c = (window as unknown as { __agebornDev: Dev }).__agebornDev.controller;
      const s = c.save.peek();
      c.setSave({ ...s, tutorial: { ...s.tutorial, step, hintsShown: { powerReady: 3 } }, matchesPlayed: Math.max(played, s.matchesPlayed), flags: { ...s.flags, 'tutorial.warPlanPrompt': true, 'tutorial.firstUpgrade': step >= 4 } }, { immediate: true });
      localStorage.setItem('ageborn.hud.powerDragHint', '1');
    },
    [step, played] as const,
  );
}

const chrome = (page: Page, root?: string) => page.evaluate(countControls, root ? { root } : null);

for (const size of SIZES) {
  test.describe(`the staged battle HUD at ${size.width}x${size.height} (item 61)`, () => {
    test.use({ viewport: size });

    test('match 1: pause, speed and Evolve (and the stance, if it starts there); the pause card has three actions', async ({ page }) => {
      test.setTimeout(180_000);
      const problems = watchPage(page);
      await page.goto('./?dev=1&game=1');
      await expect(page.getByTestId('play')).toBeVisible({ timeout: 30_000 });
      await page.getByTestId('play').click();
      await expect(page.getByTestId('hud-tray')).toBeVisible({ timeout: 40_000 });
      await page.waitForTimeout(1500);
      const r = await chrome(page, '[data-testid="hud"]');
      const stance = STAGES.stanceFromMatch <= 1 ? 3 : 0;
      // the Age Power arrives later in the match (m1.arrowStorm): 1 more then, so the cap holds only before it
      const power = await page.getByTestId('hud-power').count();
      expect(r.chrome, r.chromeLabels.join(' / ')).toBeLessThanOrEqual(3 + stance + power);
      for (const id of ['hud-emote', 'hud-council', 'hud-scouted', 'hud-foe-seen']) await expect(page.getByTestId(id), id).toHaveCount(0);
      await expect(page.locator('button.hud-mm-btn')).toHaveCount(0);
      await page.getByTestId('hud-pause').click();
      await expect(page.getByTestId('pause')).toBeVisible();
      // the card's entrance (its buttons count once they are where a tap lands)
      await expect.poll(async () => (await chrome(page, '[data-testid="pause-actions"]')).chrome, { timeout: 5000 }).toBe(3);
      const card = await chrome(page, '[data-testid="pause-actions"]');
      expect(card.chrome, card.chromeLabels.join(' / ')).toBe(3);
      expect(problems.errors).toEqual([]);
    });

    test('match 2: the camera buttons and the Council come; no emote button, no enemy cards seen', async ({ page }) => {
      test.setTimeout(180_000);
      const problems = watchPage(page);
      await profile(page, 2, 1);
      await page.evaluate(() => (window as unknown as { __agebornDev: Dev }).__agebornDev.controller.startOnboardingMatch());
      await expect(page.getByTestId('hud-tray')).toBeVisible({ timeout: 40_000 });
      expect(await fastForward(page, 600)).toBeGreaterThanOrEqual(0);
      await page.waitForTimeout(1500);
      const r = await chrome(page, '[data-testid="hud"]');
      expect(r.chrome, r.chromeLabels.join(' / ')).toBeLessThanOrEqual(11);
      await expect(page.locator('button.hud-mm-btn')).toHaveCount(2);
      await expect(page.getByTestId('hud-council')).toBeVisible();
      for (const id of ['hud-emote', 'hud-foe-seen']) await expect(page.getByTestId(id), id).toHaveCount(0);
      expect(problems.errors).toEqual([]);
    });

    test('an offline match 3 on: no gold button, the foe block instead of a Scouted chip; the wheel fits', async ({ page }) => {
      test.setTimeout(180_000);
      const problems = watchPage(page);
      await profile(page, 4, 30);
      await page.goto('./?dev=1&game=1&quick=short');
      await expect(page.getByTestId('hud-tray')).toBeVisible({ timeout: 40_000 });
      expect(await fastForward(page, 600)).toBeGreaterThanOrEqual(0);
      await page.waitForTimeout(1500);
      const r = await chrome(page, '[data-testid="hud"]');
      // clock, emotes, base, follow, foe block, pause, speed, Council, Evolve, 3 stance, power (Last Stand adds 1 while armed)
      expect(r.chrome, r.chromeLabels.join(' / ')).toBeLessThanOrEqual(14);
      expect(r.chromeLabels.some((l) => /gold/i.test(l)), 'no gold button').toBe(false);
      expect(r.chromeLabels.some((l) => /^Scouted/.test(l)), 'no Scouted chip').toBe(false);
      await expect(page.getByTestId('hud-foe-seen')).toBeVisible();
      // review FIX 4: every press on the follow button's face lands on it, not on the foe block above it
      const probes = await page.evaluate(() => {
        const f = document.querySelector('[data-testid="hud-mm-front"]')!.getBoundingClientRect();
        return [1, 3, 5, 7, 9].map((dy) => document.elementFromPoint(f.left + f.width / 2, f.top + dy)?.closest('[data-testid]')?.getAttribute('data-testid'));
      });
      expect(probes).toEqual(Array(5).fill('hud-mm-front'));
      const seenBox = await page.getByTestId('hud-foe-seen').boundingBox();
      expect(seenBox && seenBox.height >= 44 && seenBox.width >= 44, 'the foe block stays a 44 px target').toBe(true);
      // review FIX 3: the foe's name is not cut (the block grew into the room the Scouted chip left)
      const cut = await page.locator('[data-testid="hud-foe"] .hud-name-fit').evaluate((e) => e.scrollWidth > e.clientWidth + 1);
      expect(cut, 'the foe name fits').toBe(false);
      await page.getByTestId('hud-emote').click();
      await expect(page.getByTestId('hud-emote-picker')).toBeVisible();
      // the opening animation has run to its end, however slow the machine (the wheel grows, so its buttons start small)
      await expect
        .poll(() => page.getByTestId('hud-emote-picker').evaluate((e) => e.getAnimations({ subtree: true }).filter((a) => a.playState === 'running' && a.effect?.getComputedTiming().endTime !== Infinity).length), { timeout: 10_000 })
        .toBe(0);
      const w = await chrome(page, '[data-testid="hud-emote-picker"]');
      expect(w.chrome, w.chromeLabels.join(' / ')).toBeLessThanOrEqual(11);
      const small = await page.locator('[data-testid="hud-emote-picker"] button').evaluateAll((els) =>
        els.map((e) => e.getBoundingClientRect()).filter((b) => b.width < 44 || b.height < 44).map((b) => `${Math.round(b.width)}x${Math.round(b.height)}`),
      );
      expect(small, 'every wheel option is at least 44 px').toEqual([]);
      for (const vp of [
        { width: 844, height: 390 },
        { width: 800, height: 360 },
        { width: 667, height: 375 },
      ]) {
        await page.setViewportSize(vp);
        await page.waitForTimeout(500);
        const box = await page.getByTestId('hud-emote-picker').boundingBox();
        expect(box, `the wheel shows at ${vp.width}x${vp.height}`).not.toBeNull();
        expect(box!.x >= 0 && box!.y >= 0 && box!.x + box!.width <= vp.width && box!.y + box!.height <= vp.height, `the wheel fits at ${vp.width}x${vp.height}`).toBe(true);
      }
      await page.setViewportSize(size);
      await page.keyboard.press('Escape');
      await page.getByTestId('hud-pause').click();
      await expect(page.getByTestId('pause')).toBeVisible();
      // the card's entrance (its buttons count once they are where a tap lands)
      await expect.poll(async () => (await chrome(page, '[data-testid="pause-actions"]')).chrome, { timeout: 5000 }).toBe(3);
      const card = await chrome(page, '[data-testid="pause-actions"]');
      expect(card.chrome, card.chromeLabels.join(' / ')).toBe(3);
      expect(problems.errors).toEqual([]);
    });
  });
}

// R7 screens review, finding 1: the foe's age-up banner hung over the follow button for 2.6 s at every foe age-up. Its
// first fix held only in an offline battle on phones (R7's delta review), so this measures a Ranked battle too (one
// button beside the foe's block instead of two) and every size from a small phone to a laptop. The battle's own banner
// gives the place; a still copy of it, in the same parent, is measured at each size with the longest names.
const BANNER_SIZES = [
  { width: 568, height: 320 },
  { width: 667, height: 375 },
  { width: 800, height: 360 },
  { width: 844, height: 340 },
  { width: 844, height: 390 },
  { width: 932, height: 430 },
  { width: 1280, height: 720 },
  { width: 1440, height: 900 },
] as const;

for (const kind of ['a Quick Battle', 'a Ranked battle'] as const) {
  test(`the foe's age-up banner stays clear of the follow button in ${kind}`, async ({ page }) => {
    test.setTimeout(240_000);
    await page.setViewportSize({ width: 844, height: 390 });
    await profile(page, 4, 30);
    if (kind === 'a Quick Battle') await page.goto('./?dev=1&game=1&quick=short');
    else {
      await page.evaluate(() => {
        const c = (window as unknown as { __agebornDev: Dev }).__agebornDev.controller;
        const s = c.save.peek();
        // past the War Path's first steps, in an arena where Home's Battle finds a player
        c.setSave({ ...s, warPath: { ...(s['warPath'] as object), legacy: true }, trophies: { ...(s['trophies'] as object), current: 450, best: 450 }, arenaIndex: 2, flags: { ...s.flags, 'ui-seen.decks': true } }, { immediate: true });
        c.showTitle();
      });
      await page.getByTestId('play').click({ timeout: 30_000 });
    }
    await expect(page.getByTestId('hud-tray')).toBeVisible({ timeout: 60_000 });
    await expect(page.getByTestId(kind === 'a Quick Battle' ? 'hud-pause' : 'hud-live-menu')).toBeVisible();
    // a still copy of the battle's own banner, taken in the page as the banner appears: it stays only 2.6 s, less than one
    // slow frame on CI's software-GL WebKit, so a look from outside can miss it or find it gone
    await page.evaluate(() => {
      const keep = (): void => {
        const el = document.querySelector<HTMLElement>('.hud-banner-foe');
        if (!el || document.querySelector('[data-testid="still-banner"]')) return;
        const still = el.cloneNode(true) as HTMLElement;
        still.dataset['testid'] = 'still-banner';
        still.style.animation = 'none';
        el.parentElement!.append(still);
      };
      new MutationObserver(keep).observe(document, { subtree: true, childList: true });
      keep();
    });
    const still = page.getByTestId('still-banner');
    for (let i = 0; i < 20 && (await still.count()) === 0; i++) {
      await fastForward(page, 300);
      await page.waitForTimeout(60);
    }
    await expect(still, 'the foe reached a new age').toHaveCount(1);
    for (const size of BANNER_SIZES) {
      await page.setViewportSize(size);
      await page.waitForTimeout(250);
      const gaps = await page.evaluate(() => {
        const at = (sel: string): DOMRect => document.querySelector(sel)!.getBoundingClientRect();
        const still = document.querySelector('[data-testid="still-banner"]')!;
        return ['Bronze Age', 'Gunpowder Age', 'Industrial Age'].map((name) => {
          still.textContent = name;
          const b = still.getBoundingClientRect();
          const apart = (o: DOMRect) => Math.round(Math.max(o.left - b.right, b.left - o.right, o.top - b.bottom, b.top - o.bottom));
          return { name, width: Math.round(b.width), button: Math.round(at('[data-testid="hud-mm-front"]').width), follow: apart(at('[data-testid="hud-mm-front"]')), marker: apart(at('[data-testid="hud-mm-base-foe"]')), clock: apart(at('[data-testid="hud-clock"]')) };
        });
      });
      for (const g of gaps) {
        const where = `${g.name} at ${size.width}x${size.height}`;
        expect(g.width, `the banner shows: ${where}`).toBeGreaterThan(40);
        expect(g.button, `the follow button shows: ${where}`).toBeGreaterThanOrEqual(44);
        expect(g.follow, `px from the follow button: ${where}`).toBeGreaterThanOrEqual(3);
        expect(g.marker, `px from the foe's marker on the strip: ${where}`).toBeGreaterThanOrEqual(1);
        expect(g.clock, `px from the clock: ${where}`).toBeGreaterThanOrEqual(3);
      }
    }
  });
}
