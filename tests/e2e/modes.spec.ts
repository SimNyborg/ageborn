/**
 * Ladder, Conquest and the replay viewer in the browser (DESIGN A6.3 format picker, A6.8 AI opponent,
 * A6.10 Conquest board, A7.1 AI labels, A9 #14 replay viewer), and the Ladder from Home's Battle as
 * online ranked play (owner decision 2026-10-07, A9 #21: the simulated search, the found player through
 * VS, the battle, the Result and the replay). The profile is moved past onboarding into Arena 3 with the
 * dev controller (`?dev=1&game=1`), so every mode is open.
 */
import { expect, test, type Page } from '@playwright/test';
import { fastForward, watchPage } from './helpers';
import { CONQUEST_FOLD_LIVE } from '../../src/content/conquestFold';

async function veteranHome(page: Page): Promise<void> {
  await page.goto('./?dev=1&game=1');
  await page.waitForFunction(() => !!(window as unknown as { __agebornDev?: unknown }).__agebornDev, null, { timeout: 60_000 });
  await page.evaluate(() => {
    type C = { save: { value: Record<string, unknown> & { tutorial: object; trophies: object; flags: object } }; setSave(s: unknown, o?: unknown): void; showTitle(): void };
    const c = (window as unknown as { __agebornDev: { controller: C } }).__agebornDev.controller;
    const s = c.save.value;
    const warPath = { ...(s['warPath'] as object), legacy: true };
    c.setSave(
      { ...s, warPath, matchesPlayed: 30, arenaIndex: 2, tutorial: { ...s.tutorial, step: 4 }, trophies: { ...s.trophies, current: 450, best: 450 }, flags: { ...s.flags, 'tutorial.warPlanPrompt': true } },
      { immediate: true },
    );
    c.showTitle();
  });
  await expect(page.getByTestId('play')).toBeVisible({ timeout: 20_000 });
}

/** Home's Modes panel, then a row: every row is one tap that selects its mode (item 61; no "All options"). */
async function pickMode(page: Page, id: string): Promise<void> {
  await page.getByTestId('home-modes').click();
  await page.getByTestId(`mode-${id}`).click();
  await expect(page.getByTestId('modes-sheet')).toHaveCount(0);
}

/**
 * Opens the newest replay from Profile › Last matches, its one home since item 61 (Watch replay left the Result):
 * Home, the profile, then the newest match row's replay (the row itself once it is the button, item 61 P3a).
 */
async function watchLatestReplay(page: Page): Promise<void> {
  await page.getByTestId('result-home').click();
  await page.getByTestId('home-profile').first().click();
  const play = page.locator('[data-testid^="replay-"]');
  if ((await play.count()) > 0) await play.first().click();
  else await page.locator('[data-testid^="history-"]').first().click();
}

/** The replay's Back returns to Profile, where it was opened; Profile's Back then goes Home. */
async function leaveReplayToHome(page: Page): Promise<void> {
  await expect(page.locator('[data-screen="profile"]')).toBeVisible({ timeout: 15_000 });
  await page.getByTestId('back').click();
  await expect(page.getByTestId('play')).toBeVisible({ timeout: 15_000 });
}

test.describe('modes and replays', () => {
  test('Ladder · vs AI with the war length chip, no search, then its replay', async ({ page }) => {
    test.setTimeout(180_000);
    const problems = watchPage(page);
    await veteranHome(page);
    await pickMode(page, 'ladderAi');
    // Item 61: the Ladder against a labelled AI General, shown on the plate before Battle.
    const plate = page.getByTestId('home-opponent');
    await expect(plate).toHaveAttribute('data-state', /^ladderAi/);
    await expect(plate.getByTestId('ai-badge')).toBeVisible();
    await expect(page.getByTestId('home-modes')).toContainText('vs AI');
    // Arena 3: the length chip's menu offers every ladder length (A6.3, A2.10: Short, Medium, Long, Last Base Standing).
    await page.getByTestId('home-format').click();
    const menu = page.getByTestId('home-format-menu');
    await expect(menu.getByRole('menuitemradio')).toHaveCount(4);
    await menu.getByRole('menuitemradio').first().click();
    await expect(menu).toHaveCount(0);
    await page.getByTestId('play').click();
    // No search: straight to VS, where the opponent is an AI General (A7.1). The plate may already be gone with Home
    // (WebKit got there first in R6's CI), so look for a searching plate rather than at the plate itself.
    await expect(page.locator('[data-testid="home-opponent"][data-state="ranked-search"]')).toHaveCount(0);
    await expect(page.getByTestId('vs-foe').getByTestId('ai-badge')).toBeVisible({ timeout: 10_000 });
    await expect(page.getByTestId('battle')).toBeVisible({ timeout: 30_000 });
    await expect
      .poll(
        async () => {
          await fastForward(page, 2_000);
          return page.getByTestId('result-title').count();
        },
        { timeout: 90_000, intervals: [250] },
      )
      .toBeGreaterThan(0);
    // The Result offers no replay (item 61); Profile › Last matches holds this match's (ring of 20).
    await expect(page.getByTestId('result-replay')).toHaveCount(0);
    await watchLatestReplay(page);
    await expect(page.getByTestId('replay')).toBeVisible({ timeout: 15_000 });
    await expect(page.getByTestId('replay-badge')).toBeVisible();
    const t0 = await page.getByTestId('replay-time').textContent();
    // The controls step aside while the replay plays; any key or pointer move brings them back.
    await page.keyboard.press('Shift');
    await expect(page.getByTestId('replay-controls')).not.toHaveClass(/is-idle/);
    await page.getByTestId('replay-speed-4').click({ force: true });
    await expect.poll(() => page.getByTestId('replay-time').textContent(), { timeout: 15_000 }).not.toBe(t0);
    await page.keyboard.press('Shift');
    await page.getByTestId('replay-back').click({ force: true });
    await leaveReplayToHome(page);
    expect(problems.errors).toEqual([]);
  });

  test("Ranked from Home's Battle: search, Cancel, then a found player through VS, the battle, the Result and the replay", async ({ page }) => {
    test.setTimeout(240_000);
    const problems = watchPage(page);
    await veteranHome(page);
    const plate = page.getByTestId('home-opponent');
    // Idle: online ranked play, the opponent unknown (no General, no AI chip).
    await expect(page.getByTestId('home-modes')).toContainText('Ranked');
    await expect(plate).toHaveAttribute('data-state', /^ladder/);
    await expect(plate.getByTestId('ranked-online')).toBeVisible();
    await expect(plate).toContainText('A player');
    await expect(plate.getByTestId('ai-badge')).toHaveCount(0);

    // Battle searches: the radar, the time counting up, the trophy window; Battle turns into Cancel.
    // The search ends by itself after 2-12.5 s (`searchDelayMs`), and five separate checks took longer
    // than that in CI's software-rendered WebKit (the player was found before Cancel, G3): one look at
    // the searching plate, then Cancel (once past its grace, below), then the checks. Even so, Battle to Cancel once took over 2 s
    // there: the player was found, Home left for VS under the Cancel tap ("<html> intercepts pointer
    // events", then the button was detached; review 2, 2026-10-19). So this first search runs its longest
    // (12.5 s): `Math.random` answers 0.999 until Cancel (on Home only the search delay and the sound
    // variations draw it; the match never does), and the second search below is random again.
    await page.evaluate(() => {
      const w = window as unknown as { __random?: () => number };
      w.__random = Math.random;
      Math.random = () => 0.999;
    });
    await page.getByTestId('play').click();
    await expect(plate).toHaveAttribute('data-state', 'ranked-search');
    const seen = await page.evaluate(() => {
      const p = document.querySelector('[data-testid=home-opponent]');
      const elapsed = p?.querySelector('[data-testid=online-elapsed]');
      return {
        text: p?.textContent ?? '',
        elapsed: elapsed instanceof HTMLElement && elapsed.getClientRects().length > 0 && getComputedStyle(elapsed).visibility !== 'hidden',
        window: p?.querySelector('[data-testid=ranked-window]')?.textContent ?? '',
        play: document.querySelector('[data-testid=play]')?.textContent ?? '',
      };
    });
    // Cancel stops it at once; nothing starts. A Cancel within 600 ms of the press is that press landing twice and
    // is ignored (`CANCEL_GRACE_MS`, review M S7), and in a fast Chromium the steps above took 596-694 ms (a
    // probe, 2026-10-19): Cancel waits that out.
    await page.waitForTimeout(700);
    await page.getByTestId('play').click();
    await page.evaluate(() => {
      const w = window as unknown as { __random?: () => number };
      if (w.__random) Math.random = w.__random;
    });
    expect(seen.text).toContain('Searching for an opponent');
    expect(seen.elapsed).toBe(true);
    expect(seen.window).toContain('Arena 3');
    expect(seen.play).toMatch(/cancel/i);
    await expect(plate).toHaveAttribute('data-state', /^ladder/);
    await expect(page.getByTestId('play')).toHaveText(/battle/i);

    // Search again: after a few seconds the opponent is found, a named player with the Player chip.
    await page.getByTestId('play').click();
    await expect(plate).toHaveAttribute('data-state', 'ranked-search');
    await expect(plate.getByTestId('ranked-found')).toBeVisible({ timeout: 20_000 });
    // The found card holds for FOUND_HOLD_MS (1.5 s) before VS: one look at it, as above.
    const found = await page.evaluate(() => {
      const p = document.querySelector('[data-testid=home-opponent]');
      const shown = (id: string): boolean => {
        const el = p?.querySelector(`[data-testid=${id}]`);
        return el instanceof HTMLElement && el.getClientRects().length > 0 && getComputedStyle(el).visibility !== 'hidden';
      };
      return { name: (p?.querySelector('[data-testid=ranked-name]')?.textContent ?? '').trim(), chip: shown('player-chip'), trophies: shown('ranked-trophies'), ai: p?.querySelectorAll('[data-testid=ai-badge]').length ?? -1 };
    });
    const name = found.name;
    expect(name.length).toBeGreaterThan(2);
    expect(found.chip).toBe(true);
    expect(found.trophies).toBe(true);
    expect(found.ai).toBe(0);

    // VS: the same player, the Player chip, no AI chip or "AI General".
    const foe = page.getByTestId('vs-foe');
    await expect(foe).toBeVisible({ timeout: 10_000 });
    await expect(foe).toContainText(name);
    await expect(foe.getByTestId('player-chip')).toBeVisible();
    await expect(foe.getByTestId('ai-badge')).toHaveCount(0);
    await expect(foe).not.toContainText('AI General');

    // The battle: their name on the foe panel, no AI chip.
    await expect(page.getByTestId('battle')).toBeVisible({ timeout: 30_000 });
    await expect(page.getByTestId('hud-foe')).toContainText(name.split(' ')[0]!);
    await expect(page.getByTestId('hud-ai-chip')).toHaveCount(0);
    await expect
      .poll(
        async () => {
          await fastForward(page, 2_000);
          return page.getByTestId('result-title').count();
        },
        { timeout: 120_000, intervals: [250] },
      )
      .toBeGreaterThan(0);

    // The Result: "vs <name>" with the Player chip.
    const vs = page.locator('.result__vs');
    await expect(vs).toContainText(`vs ${name}`);
    await expect(vs.getByTestId('player-chip')).toBeVisible();
    await expect(vs.getByTestId('ai-badge')).toHaveCount(0);

    // The replay (from Profile › Last matches, item 61) keeps the player's name and no AI chip.
    await watchLatestReplay(page);
    await expect(page.getByTestId('replay')).toBeVisible({ timeout: 15_000 });
    await expect(page.locator('.ab-replay-foe')).toHaveText(name);
    await expect(page.locator('.ab-replay-ai')).toHaveCount(0);
    await expect(page.getByTestId('hud-ai-chip')).toHaveCount(0);
    await page.keyboard.press('Shift');
    await page.getByTestId('replay-back').click({ force: true });
    await leaveReplayToHome(page);
    expect(problems.errors).toEqual([]);
  });

  test('the mode switcher selects Quick Battle; Battle plays it vs a labelled AI (no search)', async ({ page }) => {
    const problems = watchPage(page);
    await veteranHome(page);
    await expect(page.getByTestId('home-modes')).toContainText('Ranked');
    // Item 61: the panel lists the five modes as plain rows, with no All options and no side buttons.
    await page.getByTestId('home-modes').click();
    const rows = page.getByTestId('modes-sheet').locator('.md-card');
    await expect(rows).toHaveCount(5);
    await expect(page.getByTestId('modes-all')).toHaveCount(0);
    await page.getByTestId('mode-quick').click();
    await expect(page.getByTestId('modes-sheet')).toHaveCount(0);
    await expect(page.getByTestId('home-modes')).toContainText('Quick');
    await expect(page.getByTestId('home-opponent').getByTestId('ai-badge')).toBeVisible();
    // The difficulty is one chip with a small menu.
    await page.getByTestId('home-difficulty').click();
    await expect(page.getByTestId('home-difficulty-menu').getByRole('menuitemradio')).toHaveCount(5);
    await page.keyboard.press('Escape');
    await expect(page.getByTestId('home-difficulty-menu')).toHaveCount(0);
    await page.getByTestId('play').click();
    await expect(page.getByTestId('vs-foe').getByTestId('ai-badge')).toBeVisible({ timeout: 10_000 });
    expect(problems.errors).toEqual([]);
  });

  test('Skirmish: the first tap opens its setup, Play starts it vs an AI; afterwards Home keeps it selected', async ({ page }) => {
    const problems = watchPage(page);
    await veteranHome(page);
    await page.getByTestId('home-modes').click();
    await page.getByTestId('mode-skirmish').click();
    await expect(page.getByTestId('skirmish-setup')).toBeVisible();
    await expect(page.getByTestId('skirmish-difficulty')).toBeVisible();
    await expect(page.getByTestId('skirmish-format')).toBeVisible();
    await page.getByTestId('skirmish-start').click();
    await expect(page.getByTestId('vs-foe').getByTestId('ai-badge')).toBeVisible({ timeout: 10_000 });
    expect(problems.errors).toEqual([]);
  });

  test('the Conquest board lists AI Generals', async ({ page }) => {
    test.skip(CONQUEST_FOLD_LIVE, 'Conquest is folded into the War Path (item 55 design-8)');
    await veteranHome(page);
    await page.getByTestId('home-modes').click();
    await page.getByTestId('mode-conquest').click();
    await expect(page.getByTestId('cq-board')).toBeVisible();
    await expect(page.getByTestId('cq-gen-pip')).toBeVisible();
    expect(await page.getByTestId('cq-board').getByTestId('ai-badge').count()).toBeGreaterThan(0);
  });

  test('Conquest folded into the War Path: the Modes panel has no Conquest row', async ({ page }) => {
    test.skip(!CONQUEST_FOLD_LIVE, 'the switch is off');
    await veteranHome(page);
    await page.getByTestId('home-modes').click();
    await expect(page.getByTestId('mode-skirmish')).toBeVisible();
    await expect(page.getByTestId('mode-conquest')).toHaveCount(0);
  });
});
