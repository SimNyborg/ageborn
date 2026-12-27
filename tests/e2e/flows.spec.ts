/**
 * The B13 end-to-end flows after boot (DESIGN B13 E2E steps 2-6). Each flow names the packages it needs
 * in `helpers.ts`; until they are wired it is skipped with that reason (Phase 1), and the integration
 * pass flips it on (Phase 2).
 *
 * 2. tutorial match 1 on autopilot (`?dev=1&autopilot=1` issues scripted commands)
 * 3. capsule 1 opens (3b: the honesty copy, the odds panel and a reload mid-animation)
 * 4. reload keeps state
 * 5. Home renders
 * 6. a Skirmish starts and ends via dev fast-forward (6a: the Quick Battle dev route until Skirmish is
 *    wired, docs/requests/wp11-e2e-hooks.md)
 *
 * Plus the visibility pause (C5 #20), which needs a running battle, and the back trap (ui-plan 2.2, U7): armed on
 * the first tap, it turns a browser back at Home into "Press back again to leave"; before any tap there is no trap
 * entry, so two reloads in a row cannot hit CI WebKit's `pushState` reload abort (ALBUM-FU,
 * `docs/reports/cloud-album-crash.md`).
 */
import { expect, test, type Page } from '@playwright/test';
import { fastForward, pastOnboarding, requireFlow, watchPage } from './helpers';

/**
 * How long `playToResult` fast-forwards before it gives up (ms). In Chromium at 4x CPU the Short War of 6a takes
 * about 22 s to its result: 5 fast-forwards of up to 2,000 ticks (9,880 in all), 3 of which first wait for the
 * battle's new sheets (5 s; the dev fast-forward awaits a hold's sheets for up to 15 s, as a battle's start does),
 * and the result 2.5 s after the end (probe 2026-10-23). CI's software-rendered WebKit, two tests at a time, once
 * needed more than the 90 s this was (2026-10-20, `[webkit]` 6a, passed on retry; also on 2026-10-18).
 */
const RESULT_WAIT_MS = 180_000;

/** Fast-forwards the battle on screen until the result screen shows; a miss says how far the battle got. */
async function playToResult(page: Page): Promise<void> {
  await expect(page.getByTestId('battle')).toBeVisible({ timeout: 30_000 });
  const run = { calls: 0, ticks: 0, idle: 0, since: Date.now() };
  try {
    await expect
      .poll(
        async () => {
          const ran = await fastForward(page, 2_000);
          expect(ran, 'window.__agebornDev.fastForward is missing (?dev=1)').toBeGreaterThanOrEqual(0);
          run.calls += 1;
          run.ticks += ran;
          if (ran === 0) run.idle += 1;
          return page.getByTestId('result').isVisible();
        },
        { timeout: RESULT_WAIT_MS, intervals: [250] },
      )
      .toBe(true);
  } catch (e) {
    const where = await page
      .evaluate(() => {
        const r = (window as unknown as { __agebornDev?: { controller: { route: { peek(): { id: string; battle?: { session: { sim: { state: { tick: number; phase: string } } } } } } } } }).__agebornDev?.controller.route.peek();
        const st = r?.battle?.session.sim.state;
        return r ? `${r.id}${st ? ` at tick ${st.tick} (${st.phase})` : ''}` : 'no dev hook';
      })
      .catch((err: unknown) => `page unreadable (${String(err)})`);
    throw new Error(`no result screen after ${Math.round((Date.now() - run.since) / 1000)} s: ${run.calls} fast-forwards ran ${run.ticks} ticks (${run.idle} ran none); route ${where}`, { cause: e });
  }
}

/** Plays onboarding match 1 on the dev autopilot and returns at its result screen. */
async function winMatch1(page: Page): Promise<void> {
  await page.goto('./?dev=1&autopilot=1');
  await playToResult(page);
  await expect(page.getByTestId('result-title')).toHaveAttribute('data-outcome', 'win');
}

test.describe('B13 flows', () => {
  test('2. tutorial match 1 on autopilot', async ({ page }) => {
    requireFlow('autopilot');
    // playToResult polls for up to RESULT_WAIT_MS; software WebGL under load needs more than the default 30 s (G3).
    test.setTimeout(RESULT_WAIT_MS + 60_000);
    const problems = watchPage(page);
    await winMatch1(page);
    expect(problems.errors).toEqual([]);
  });

  test('the battle pauses when the tab is hidden (C5 #20)', async ({ page }) => {
    requireFlow('autopilot');
    await page.goto('./?dev=1&autopilot=1');
    await expect(page.getByTestId('battle')).toBeVisible({ timeout: 30_000 });
    await page.evaluate(() => {
      Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => 'hidden' });
      document.dispatchEvent(new Event('visibilitychange'));
    });
    // the clock may still wait for the decks' unit sheets (G7); the battle starts paused once they are in
    await expect(page.getByTestId('pause')).toBeVisible({ timeout: 30_000 });
    await page.getByTestId('resume').click();
    await expect(page.getByTestId('pause')).toHaveCount(0);
  });

  test('3. capsule 1 opens', async ({ page }) => {
    requireFlow('capsule');
    test.setTimeout(RESULT_WAIT_MS + 120_000);
    await winMatch1(page);
    await page.getByTestId('next').click();
    await expect(page.getByTestId('capsule-screen')).toBeVisible({ timeout: 20_000 });
    await expect
      .poll(
        async () => {
          const skip = page.getByTestId('capsule-skip');
          // Skip leaves when the summary comes, maybe between the look and the click: forced (no wait for
          // still frames, slow in software WebGL) and bounded clicks, so none can wait forever
          if (await skip.isVisible()) await skip.click({ force: true, timeout: 10_000 }).catch(() => undefined);
          else await page.getByTestId('capsule-screen').click({ force: true, timeout: 10_000 }).catch(() => undefined);
          return page.getByTestId('capsule-summary').isVisible();
        },
        { timeout: 60_000, intervals: [300] },
      )
      .toBe(true);
    await expect(page.getByTestId('capsule-summary-item').first()).toBeVisible();
  });

  test('3b. capsule 1: honest copy, odds panel, and a reload mid-animation keeps the result (A15.3, C5 #5, #29)', async ({ page }) => {
    requireFlow('capsule');
    test.setTimeout(RESULT_WAIT_MS + 120_000);
    const problems = watchPage(page);
    await winMatch1(page);
    await page.getByTestId('next').click();
    await expect(page.getByTestId('capsule-screen')).toBeVisible({ timeout: 20_000 });
    // The first capsule is a scripted Starter Capsule and says the result is already decided.
    await expect(page.getByTestId('capsule-kind')).toContainText(/Starter Capsule/i);
    await expect(page.getByTestId('capsule-honesty')).toContainText('decided when you earned it');
    // The result was saved before the animation: a reload plays the same capsule again.
    const record = await page.evaluate(() => localStorage.getItem('ageborn.capsuleShow'));
    expect(record).not.toBeNull();
    await page.reload();
    await expect(page.getByTestId('capsule-screen')).toBeVisible({ timeout: 30_000 });
    expect(await page.evaluate(() => localStorage.getItem('ageborn.capsuleShow'))).toBe(record);
    // Odds: the honesty line, and "Set contents" for a Starter Capsule instead of bag odds.
    await page.getByTestId('capsule-pity').getByRole('button').click();
    await expect(page.getByTestId('capsule-odds-honesty')).toBeVisible();
    await expect(page.getByTestId('capsule-odds-set')).toBeVisible();
    await page.getByTestId('capsule-odds-close').click();
    await expect
      .poll(
        async () => {
          const skip = page.getByTestId('capsule-skip');
          // Skip leaves when the summary comes, maybe between the look and the click: forced (no wait for
          // still frames, slow in software WebGL) and bounded clicks, so none can wait forever
          if (await skip.isVisible()) await skip.click({ force: true, timeout: 10_000 }).catch(() => undefined);
          else await page.getByTestId('capsule-screen').click({ force: true, timeout: 10_000 }).catch(() => undefined);
          return page.getByTestId('capsule-summary').isVisible();
        },
        { timeout: 60_000, intervals: [300] },
      )
      .toBe(true);
    // Capsule 1 reveals Drum Shaman NEW (A8, C5 #5; the Spear Hunter is in the starter kit since 2026-09-29).
    await expect(page.locator('[data-testid=capsule-summary-item][data-card=drum_shaman]')).toBeVisible();
    await page.getByTestId('capsule-done').click();
    await expect(page.getByTestId('capsule-screen')).toHaveCount(0);
    expect(await page.evaluate(() => localStorage.getItem('ageborn.capsuleShow'))).toBeNull();
    expect(problems.errors).toEqual([]);
  });

  test('4. reload keeps state', async ({ page }) => {
    requireFlow('reload');
    // Winning match 1 takes about 25-30 s under software WebGL; leave room for a loaded machine (RESULT_WAIT_MS).
    test.setTimeout(RESULT_WAIT_MS + 60_000);
    await winMatch1(page);
    const before = await page.evaluate(() => Object.keys(localStorage).filter((k) => k.startsWith('ageborn.save.')).length);
    expect(before).toBeGreaterThan(0);
    await page.goto('./');
    await expect(page.getByTestId('app')).toBeVisible({ timeout: 20_000 });
    // A fresh profile starts onboarding match 1 again; a kept one does not.
    await expect(page.getByTestId('battle')).toHaveCount(0);
    const after = await page.evaluate(() => Object.keys(localStorage).filter((k) => k.startsWith('ageborn.save.')).length);
    expect(after).toBe(before);
  });

  test('5. Home renders', async ({ page }) => {
    requireFlow('home');
    // three tabs, the War Path and two page loads: a software-rendered WebKit under load needs more than
    // the default 30 s (G3)
    test.setTimeout(60_000);
    const problems = watchPage(page);
    await pastOnboarding(page);
    await expect(page.locator('[data-screen="home"]')).toBeVisible({ timeout: 20_000 });
    await expect(page.getByTestId('play')).toBeVisible();
    // A6.3, A15.13: the Sundial card "n of 34 ready" with a clock time, never a countdown (Capsules
    // tab), the War Chest bar and at most 3 quests (Progress tab; ui-plan 2.2).
    await page.getByTestId('tab-capsules').click();
    // While free capsules remain the card only says so (FTUE audit 2026-10-01 #12).
    await expect(page.getByTestId('sundial')).toContainText(/\d+ of \d+ ready|None ready yet|don't use the Sundial/);
    await page.getByTestId('tab-progress').click();
    await expect(page.getByTestId('war-chest')).toContainText('War Chest');
    await expect(page.getByTestId('quest-3')).toHaveCount(0);
    await page.getByTestId('tab-battle').click();
    // Home is the Battle hub; the War Path campaign is one tap away on its card (owner decision 2026-09-30).
    await page.getByTestId('home-campaign').click();
    await expect(page.locator('[data-screen="warPath"]')).toBeVisible();
    await page.getByTestId('back').click();
    // A reload keeps the profile past onboarding: Home again, no tutorial battle.
    await page.goto('./');
    await expect(page.locator('[data-screen="home"]')).toBeVisible({ timeout: 20_000 });
    expect(problems.errors).toEqual([]);
  });

  test('6a. a Quick Battle (Short War vs AI) starts and ends via dev fast-forward', async ({ page }) => {
    requireFlow('quickBattle');
    // playToResult polls for up to RESULT_WAIT_MS; software WebGL under load needs more than the default 30 s.
    test.setTimeout(RESULT_WAIT_MS + 60_000);
    const problems = watchPage(page);
    await page.goto('./?dev=1&autopilot=1&quick=short');
    await playToResult(page);
    await expect(page.getByTestId('result-title')).toHaveAttribute('data-outcome', /^(win|loss|draw)$/);
    // Restart at the end of a match: a new Quick Battle starts.
    await page.getByTestId('play-again').click();
    await expect(page.getByTestId('battle')).toBeVisible();
    expect(problems.errors).toEqual([]);
  });

  test('6. a Skirmish starts and ends via dev fast-forward', async ({ page }) => {
    requireFlow('skirmish');
    test.setTimeout(RESULT_WAIT_MS + 120_000);
    await pastOnboarding(page);
    await expect(page.locator('[data-screen="home"]')).toBeVisible({ timeout: 20_000 });
    // Home's Modes panel, then "All options" for the full Mode select (ui-plan 4.1).
    await page.getByTestId('home-modes').click();
    await page.getByTestId('modes-all').click();
    // The Skirmish card (`mode-skirmish`) opens its setup dialog, which starts the match. Skirmish
    // unlocks after the onboarding matches (A8), so the profile must be past them when this is wired.
    await page.getByTestId('mode-skirmish').getByTestId('skirmish-open').click();
    await expect(page.getByTestId('skirmish-setup')).toBeVisible();
    await page.getByTestId('skirmish-start').click();
    // VS (2 s, skippable) shows the AI badge, then the battle starts.
    await expect(page.locator('[data-screen="vs"]')).toBeVisible({ timeout: 20_000 });
    await playToResult(page);
    await expect(page.getByTestId('result-title')).toHaveAttribute('data-outcome', /win|loss|draw/);
    // Rewards are staged; a tap skips; Home returns to Home.
    const skip = page.getByTestId('result-skip');
    // The skip button leaves once the staging ends, so it can vanish between the check and the click.
    if (await skip.isVisible()) await skip.click({ timeout: 5_000 }).catch(() => undefined);
    await page.getByTestId('result-home').click();
    await expect(page.locator('[data-screen="home"]')).toBeVisible();
  });
});

/** The history's length and whether its current entry is the back trap (`src/ui/history.ts`). */
function historyNow(page: Page): Promise<{ length: number; trap: boolean }> {
  return page.evaluate(() => ({ length: history.length, trap: (history.state as { agebornTrap?: boolean } | null)?.agebornTrap === true }));
}

/** Taps (clicks, without touch) a spot of Home's hub with no control on it, so the tap is only a gesture. */
async function tapNothing(page: Page, touch: boolean): Promise<void> {
  const at = await page.evaluate(() => {
    const hub = document.querySelector('[data-screen="home"]');
    if (!hub) return null;
    const r = hub.getBoundingClientRect();
    for (let fy = 0.1; fy < 0.6; fy += 0.05)
      for (let fx = 0.3; fx <= 0.7; fx += 0.05) {
        const x = r.left + r.width * fx;
        const y = r.top + r.height * fy;
        if (document.elementFromPoint(x, y) === hub) return { x, y };
      }
    return null;
  });
  if (!at) throw new Error('no spot on Home without a control on it');
  if (touch) await page.touchscreen.tap(at.x, at.y);
  else await page.mouse.click(at.x, at.y);
}

test.describe('the back trap (ui-plan 2.2, U7; ALBUM-FU)', () => {
  test('after a tap, a browser back at Home shows "Press back again to leave" and stays', async ({ page, hasTouch }) => {
    requireFlow('home');
    test.setTimeout(60_000);
    const problems = watchPage(page);
    await pastOnboarding(page);
    const home = page.locator('[data-screen="home"]');
    await expect(home).toBeVisible({ timeout: 20_000 });
    // no trap entry before the first gesture
    const before = await historyNow(page);
    expect(before.trap).toBe(false);
    // the first tap arms it: one entry more; a second tap adds none
    await tapNothing(page, hasTouch);
    await expect.poll(() => historyNow(page)).toEqual({ length: before.length + 1, trap: true });
    await tapNothing(page, hasTouch);
    expect(await historyNow(page)).toEqual({ length: before.length + 1, trap: true });
    await expect(home).toBeVisible();
    await expect(page.getByTestId('meta-ui')).toHaveAttribute('data-base', 'home');
    const url = page.url();
    await page.goBack();
    // a software-rendered WebKit under load can take seconds to run the popstate (G3)
    await expect(page.getByTestId('toast').filter({ hasText: 'Press back again to leave' })).toBeVisible({ timeout: 15_000 }).catch(async (e: unknown) => {
      const state = await page
        .evaluate(() => `base ${document.querySelector<HTMLElement>('[data-testid="meta-ui"]')?.dataset['base'] ?? '?'}, dialogs ${document.querySelectorAll('[role="dialog"]').length}, state ${JSON.stringify(history.state)}, length ${history.length}`)
        .catch(() => 'page unreadable');
      throw new Error(`no leave toast after a back at Home (${state})`, { cause: e });
    });
    await expect(home).toBeVisible();
    expect(page.url()).toBe(url);
    // the trap is armed again, still one entry
    await expect.poll(() => historyNow(page)).toEqual({ length: before.length + 1, trap: true });
    expect(problems.errors).toEqual([]);
  });

  test('two reloads in a row before any tap leave the page alive (no trap entry yet; CI WebKit, ALBUM-CRASH)', async ({ page }) => {
    requireFlow('home');
    // three page loads: a software-rendered WebKit under load needs more than the default 30 s (G3)
    test.setTimeout(90_000);
    const problems = watchPage(page);
    let crashed = false;
    page.on('crash', () => {
      crashed = true;
    });
    await pastOnboarding(page);
    const home = page.locator('[data-screen="home"]');
    await expect(home).toBeVisible({ timeout: 20_000 });
    expect((await historyNow(page)).trap).toBe(false);
    for (let i = 0; i < 2; i++) {
      await page.reload();
      await expect(home).toBeVisible({ timeout: 30_000 });
    }
    expect(crashed).toBe(false);
    expect((await historyNow(page)).trap).toBe(false);
    expect(problems.errors).toEqual([]);
  });
});
